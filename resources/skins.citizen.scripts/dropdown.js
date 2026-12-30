/**
 * Enhance dropdown menus
 * Based on Vector
 */
const
	DROPDOWN_CONTAINER_SELECTOR = '.citizen-dropdown',
	DROPDOWN_DETAILS_SELECTOR = '.citizen-dropdown-details',
	DROPDOWN_SUMMARY_SELECTOR = '.citizen-dropdown-summary',
	DROPDOWN_TARGET_SELECTOR = '.citizen-menu__card',
	// Set by siteColumn.js on the docked site column, which closes only from its own button
	DROPDOWN_PERSISTENT_CLASS = 'citizen-dropdown-details--persistent',
	// On an open layer inside a card that closes on Escape itself, such as a main menu panel
	DROPDOWN_LAYER_CLASS = 'citizen-dropdown-layer',
	ESCAPE_OWNER_SELECTOR = `details[open], .${ DROPDOWN_LAYER_CLASS }`,
	// Both are rendered only while a popover is open
	CODEX_POPOVER_SELECTOR = '.cdx-popover__backdrop, .cdx-popover';

/**
 * Whether Escape belongs to an expanded combobox the target is in.
 * `role="combobox"` is what marks a control that owns Escape: the table of
 * contents and notification toggles carry aria-expanded without handling
 * any key.
 *
 * @param {EventTarget|null} target
 * @return {boolean}
 */
function isInOpenCombobox( target ) {
	const element = /** @type {Element|null} */ ( target );
	return !!element && typeof element.closest === 'function' &&
		!!element.closest( '[role="combobox"][aria-expanded="true"]' );
}

/**
 * Whether Escape belongs to something open in a card rather than to the card,
 * so that one press closes one layer. That is an expanded combobox, a
 * disclosure or other layer in the card, or a Codex popover, like the
 * watchlist popover, which closes itself. Checked in the card rather than from
 * focus: Safari leaves focus on the body after a click on a summary.
 *
 * @param {KeyboardEvent} event
 * @param {Element} card
 * @param {Document} document
 * @return {boolean}
 */
function isEscapeOwnedInside( event, card, document ) {
	return isInOpenCombobox( event.target ) ||
		!!card.querySelector( ESCAPE_OWNER_SELECTOR ) ||
		!!document.querySelector( CODEX_POPOVER_SELECTOR );
}

// `alt` is deliberately absent: MediaWiki names both `alt` and `option`, and
// they are different keys, so ⌥ would advertise a key Windows and Linux lack.
const MODIFIER_GLYPHS = {
	ctrl: '⌃',
	shift: '⇧',
	option: '⌥'
};

/**
 * Represents a Dropdown menu with enhanced functionality.
 * Handles dismissing the menu when clicking outside,
 * pressing the ESCAPE key, losing focus, or clicking on links.
 */
class Dropdown {
	constructor( { details, summary, target, window, document, isPointerDevice } ) {
		this.details = details;
		this.summary = summary;
		this.target = target;
		this.window = window;
		this.document = document;
		this.isPointerDevice = isPointerDevice;
		this.dismissOnEscape = this.dismissOnEscape.bind( this );
		this.dismissIfExternalEventTarget = this.dismissIfExternalEventTarget.bind( this );
		this.dismissOnLinkClick = this.dismissOnLinkClick.bind( this );
		this.dismissOnBeforeUnload = this.dismiss.bind( this );
		this.onDetailsToggle = this.onDetailsToggle.bind( this );
	}

	dismiss() {
		if ( this.details && this.details.open &&
			!this.details.classList.contains( DROPDOWN_PERSISTENT_CLASS ) ) {
			this.details.open = false;
		}
	}

	/**
	 * Dismiss the target when ESCAPE is pressed.
	 *
	 * Must stay bound on capture: a nested control stops Escape on keydown, and
	 * by keyup has already collapsed, so the expanded state this reads is only
	 * available before it runs. A Codex popover closes from a document
	 * listener, which runs after this one too.
	 *
	 * @param {KeyboardEvent} event
	 */
	dismissOnEscape( event ) {
		if ( event.key !== 'Escape' ) {
			return;
		}
		if ( isEscapeOwnedInside( event, this.target, this.document ) ) {
			return;
		}
		const hasFocusInside = this.target.contains( this.document.activeElement );
		this.dismiss();
		if ( hasFocusInside && !this.details.open ) {
			this.summary.focus();
		}
	}

	/**
	 * Dismiss the target when event is outside the target and summary.
	 *
	 * MediaWiki renders Codex popovers at the end of the body, so one opened
	 * from the card, like the watchlist popover, is outside it but belongs to it.
	 * So does the backdrop Codex wraps it in, which covers the page when the
	 * popover is a bottom sheet: a tap there closes only the popover.
	 *
	 * @param {Event} event
	 */
	dismissIfExternalEventTarget( event ) {
		const target = /** @type {Element|null} */ ( event.target );
		const inPopover = !!target && typeof target.closest === 'function' &&
			!!target.closest( CODEX_POPOVER_SELECTOR );
		if ( !inPopover && !this.target.contains( target ) && !this.summary.contains( target ) ) {
			this.dismiss();
		}
	}

	/**
	 * Dismiss the target on clicks to links and link children elements.
	 *
	 * @param {Event} event
	 */
	dismissOnLinkClick( event ) {
		const eventTarget = /** @type {Element|null} */ ( event.target );
		if ( eventTarget && eventTarget.closest( 'a' ) ) {
			this.dismiss();
		}
	}

	/**
	 * Unbind event listeners for the dropdown menu.
	 */
	unbind() {
		this.target.removeEventListener( 'click', this.dismissOnLinkClick );
		this.window.removeEventListener( 'mousedown', this.dismissIfExternalEventTarget );
		this.window.removeEventListener( 'touchstart', this.dismissIfExternalEventTarget );
		this.window.removeEventListener( 'focusin', this.dismissIfExternalEventTarget );
		this.window.removeEventListener( 'keydown', this.dismissOnEscape, true );
	}

	/**
	 * Bind event listeners for the dropdown menu.
	 */
	bind() {
		this.target.addEventListener( 'click', this.dismissOnLinkClick );
		this.window.addEventListener( 'mousedown', this.dismissIfExternalEventTarget );
		this.window.addEventListener( 'touchstart', this.dismissIfExternalEventTarget, { passive: true } );
		this.window.addEventListener( 'focusin', this.dismissIfExternalEventTarget );
		this.window.addEventListener( 'keydown', this.dismissOnEscape, true );
	}

	/**
	 * Remove all listeners so the instance can be discarded,
	 * e.g. when a cloned menu is rebuilt.
	 */
	destroy() {
		// Safe when nothing is bound — removeEventListener no-ops
		// on unknown handlers.
		this.unbind();
		this.details.removeEventListener( 'toggle', this.onDetailsToggle );
		this.window.removeEventListener( 'beforeunload', this.dismissOnBeforeUnload );
	}

	onDetailsToggle() {
		// A persistent dropdown never dismisses, so it needs no listeners.
		if ( this.details.open && !this.details.classList.contains( DROPDOWN_PERSISTENT_CLASS ) ) {
			this.bind();
		} else {
			this.unbind();
		}
		// Disclosures in the card close with it, so it reopens without them.
		if ( !this.details.open ) {
			this.target.querySelectorAll( 'details[open]' ).forEach( ( disclosure ) => {
				/** @type {HTMLDetailsElement} */ ( disclosure ).open = false;
			} );
		}
	}

	addKeyhint() {
		if ( !this.isPointerDevice ) {
			return;
		}
		if (
			!this.window.jQuery ||
			!this.window.jQuery.fn.updateTooltipAccessKeys ||
			!this.window.jQuery.fn.updateTooltipAccessKeys.getAccessKeyPrefix
		) {
			return;
		}

		const links = this.target.querySelectorAll( '.mw-list-item > a[accesskey]' );
		links.forEach( ( link ) => {
			// Idempotent — a subtree cloned from an initialized menu
			// already carries hints.
			if ( link.querySelector( '.citizen-keyboard-hint-key' ) ) {
				return;
			}

			const accessKey = link.getAttribute( 'accesskey' );
			if ( !accessKey ) {
				return;
			}
			// Dash-separated modifier names: `ctrl-option-` on a Mac,
			// `alt-shift-` elsewhere. Split before substituting so each
			// modifier gets its own cap.
			const prefix = this.window.jQuery.fn.updateTooltipAccessKeys.getAccessKeyPrefix();
			const tokens = prefix.split( '-' ).filter( Boolean ).concat( accessKey );
			const keys = this.document.createElement( 'span' );
			keys.classList.add( 'citizen-keyboard-hint-keys' );
			// Browsers already expose the access key to assistive technology
			keys.setAttribute( 'aria-hidden', 'true' );
			tokens.forEach( ( token ) => {
				const keyhint = this.document.createElement( 'kbd' );
				keyhint.classList.add( 'citizen-keyboard-hint-key' );
				keyhint.innerText = MODIFIER_GLYPHS[ token ] || token;
				keys.append( keyhint );
			} );
			// Before the label: MediaWiki's watch-ajax.js writes the new label
			// into the link's last span. KeyboardHint.less shows the hint last.
			link.prepend( keys );
		} );
	}

	init() {
		this.details.addEventListener( 'toggle', this.onDetailsToggle );
		// T295085: Close all dropdown menus when page is unloaded to prevent them
		// from being open when navigating back to a page.
		this.window.addEventListener( 'beforeunload', this.dismissOnBeforeUnload );
		this.addKeyhint();
	}
}

/**
 * Enhance a single dropdown container.
 *
 * @param {Element} container
 * @param {Object} deps
 * @param {Window} deps.window
 * @param {Document} deps.document
 * @param {boolean} deps.isPointerDevice
 * @return {Dropdown|null} the initialized dropdown, or null when the
 *  container is missing its details, summary, or card
 */
function initDropdown( container, { window, document, isPointerDevice } ) {
	const
		details = container.querySelector( DROPDOWN_DETAILS_SELECTOR ),
		summary = container.querySelector( DROPDOWN_SUMMARY_SELECTOR ),
		target = container.querySelector( DROPDOWN_TARGET_SELECTOR );

	if ( !( details && summary && target ) ) {
		return null;
	}

	const dropdown = new Dropdown( {
		details, summary, target, window, document, isPointerDevice
	} );
	dropdown.init();
	return dropdown;
}

/**
 * @param {Object} params
 * @param {Document} params.document
 * @param {Window} params.window
 */
function init( { document, window } ) {
	const isPointerDevice = window.matchMedia( '(hover: hover) and (pointer: fine)' ).matches;

	document.querySelectorAll( DROPDOWN_CONTAINER_SELECTOR ).forEach( ( container ) => {
		initDropdown( container, { window, document, isPointerDevice } );
	} );
}

module.exports = {
	init,
	initDropdown,
	Dropdown,
	DROPDOWN_PERSISTENT_CLASS,
	DROPDOWN_LAYER_CLASS,
	isInOpenCombobox,
	isEscapeOwnedInside
};
