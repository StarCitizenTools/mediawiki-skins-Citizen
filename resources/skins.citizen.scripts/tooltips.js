/**
 * Show the title of an icon-only button as a tooltip, once the pointer rests
 * on it and on keyboard focus. The browser shows it late, and never on focus.
 *
 * The tooltip is a popover, so it is above the header and open menus. Buttons
 * whose menu is open or docked are left to the browser, and so are all of them
 * in a browser that cannot place the tooltip from the styles.
 */
const SELECTOR = ':is( .cdx-button--icon-only, .citizen-page-actions__tabs .citizen-page-actions__icon-tab )[title]:not( .cdx-button--is-active )';
const HOVER_DELAY = 400;
// Mirrors position-anchor in Tooltip.less
const ANCHOR_NAME = '--citizen-tooltip';

/**
 * @param {Object} deps
 * @param {Document} deps.document
 * @param {Window & typeof globalThis} deps.window
 * @return {{ init: function(): void }}
 */
function createTooltips( { document, window } ) {
	const tooltip = document.createElement( 'div' );
	const shortcut = document.createElement( 'kbd' );
	// Only their data changes: a node added to the page has the browser match the
	// styles of the whole page again, which takes long on a long article
	const labelText = document.createTextNode( '' );
	const shortcutText = document.createTextNode( '' );
	let title = '';
	/** @type {HTMLElement|null} */
	let button = null;
	/** @type {number|undefined} */
	let timer;

	function hide() {
		window.clearTimeout( timer );
		if ( button ) {
			// Another script may have given it a new one since
			if ( !button.title ) {
				button.title = title;
			}
			button.style.removeProperty( 'anchor-name' );
			button = null;
			tooltip.hidePopover();
		}
	}

	/**
	 * @param {HTMLElement} target
	 */
	function show( target ) {
		hide();
		button = target;
		title = target.title;
		const name = ( target.textContent || '' ).trim();
		// A shortcut follows the button's name in brackets, as in "Search [/]"
		const key = title.startsWith( `${ name } [` ) && title.endsWith( ']' ) ?
			title.slice( name.length + 2, -1 ) :
			'';
		labelText.data = key ? name : title;
		shortcutText.data = key;
		target.style.setProperty( 'anchor-name', ANCHOR_NAME );
		tooltip.showPopover();
	}

	/**
	 * @param {Event} event
	 * @return {HTMLElement|null}
	 */
	function buttonAt( event ) {
		return /** @type {Element} */ ( event.target ).closest( SELECTOR );
	}

	/**
	 * Focus keeps its tooltip: the pointer can be over something else only
	 * because the page scrolled under it.
	 */
	function onPointerleave() {
		window.clearTimeout( timer );
		if ( button && !button.matches( ':focus-visible' ) ) {
			hide();
		}
	}

	/**
	 * @param {PointerEvent} event
	 */
	function onPointerover( event ) {
		if ( button && button.contains( /** @type {Node} */ ( event.target ) ) ) {
			// Or the browser shows its own as well
			button.removeAttribute( 'title' );
			return;
		}
		onPointerleave();
		const target = buttonAt( event );
		if ( target && event.pointerType === 'mouse' ) {
			timer = window.setTimeout( () => {
				show( target );
				target.removeAttribute( 'title' );
			}, HOVER_DELAY );
		}
	}

	function init() {
		if ( !window.CSS.supports( 'position-area', 'block-end' ) ) {
			return;
		}
		tooltip.className = 'citizen-tooltip';
		tooltip.popover = 'manual';
		// Screen readers already have the title from the button
		tooltip.setAttribute( 'aria-hidden', 'true' );
		shortcut.className = 'citizen-keyboard-hint-key';
		shortcut.append( shortcutText );
		tooltip.append( labelText, shortcut );
		document.body.append( tooltip );

		document.addEventListener( 'pointerover', onPointerover );
		// Out of the window
		document.documentElement.addEventListener( 'pointerleave', onPointerleave );
		document.addEventListener( 'focusin', ( event ) => {
			const target = buttonAt( event );
			if ( target && target.matches( ':focus-visible' ) ) {
				show( target );
			}
		} );
		[ 'focusout', 'pointerdown', 'keydown' ].forEach( ( type ) => {
			document.addEventListener( type, hide );
		} );
	}

	return { init };
}

module.exports = { createTooltips };
