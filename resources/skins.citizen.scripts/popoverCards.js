const
	{ hasOpenPopover, isEscapeOwnedInside } = require( './escapeLayers.js' ),
	{ addKeyhints } = require( './keyhints.js' ),
	{ MOBILE_QUERY } = require( './stickyHeader.js' ),
	// The site statistics open in a card, the site column, which stays open under them
	CARD_SELECTOR = '.citizen-menu__card[popover], .citizen-siteStats__list[popover]',
	OVERLAYS_ID = 'mw-teleport-target',
	BUTTON_ACTIVE_CLASS = 'cdx-button--is-active';

/**
 * A menu card that opens as a popover. The browser opens and dismisses it, and
 * returns focus; what is left here is what it does not know about the page.
 */
class PopoverCard {
	/**
	 * @param {Object} deps
	 * @param {HTMLElement} deps.card
	 * @param {Document} deps.document
	 */
	constructor( { card, document } ) {
		this.card = card;
		this.document = document;
		this.isHost = false;
		/** @type {HTMLElement|null} */
		this.opener = null;
		this.isFocusLost = false;
		this.onKeydown = this.onKeydown.bind( this );
		this.onFocusin = this.onFocusin.bind( this );
	}

	/**
	 * @return {boolean}
	 */
	isOpen() {
		return this.card.matches( ':popover-open' );
	}

	close() {
		if ( this.isOpen() ) {
			this.card.hidePopover();
		}
	}

	/**
	 * @return {Element[]} every button that opens the card
	 */
	getButtons() {
		return Array.from( this.document.querySelectorAll( `[popovertarget="${ this.card.id }"]` ) );
	}

	/**
	 * @param {Node} node
	 * @return {boolean} whether the node is in the card or in a button that opens it
	 */
	owns( node ) {
		return this.card.contains( node ) ||
			this.getButtons().some( ( button ) => button.contains( node ) );
	}

	/**
	 * The browser leaves a card open when Tab moves on to the page behind it.
	 * On the document, as focus is not in the card when it opens.
	 *
	 * @param {FocusEvent} event
	 */
	onFocusin( event ) {
		if ( !this.owns( /** @type {Node} */ ( event.target ) ) ) {
			this.close();
		}
	}

	/**
	 * MediaWiki renders Codex overlays, like the watchlist popover, in one
	 * element at the end of the body, which an open card would cover: it is in
	 * the browser's top layer. The element joins it there while it is open. It
	 * goes inside the card, so that a press in an overlay is not taken for one
	 * outside the card. A card that opens in another leaves it where it is.
	 */
	hostOverlays() {
		const overlays = this.document.getElementById( OVERLAYS_ID );
		if ( overlays && !overlays.hasAttribute( 'popover' ) ) {
			this.isHost = true;
			this.card.append( overlays );
			overlays.setAttribute( 'popover', 'manual' );
			overlays.showPopover();
		}
	}

	releaseOverlays() {
		const overlays = this.document.getElementById( OVERLAYS_ID );
		if ( !overlays || !this.isHost ) {
			return;
		}
		this.isHost = false;
		// Even when something else has moved it out: the attribute alone hides it
		overlays.removeAttribute( 'popover' );
		if ( this.card.contains( overlays ) ) {
			this.document.body.append( overlays );
		}
	}

	/**
	 * Preventing the default keeps the card open. On the document, as focus can
	 * be on the body after a press in an overlay.
	 *
	 * @param {KeyboardEvent} event
	 */
	onKeydown( event ) {
		// The browser closes a popover open in the card first
		if ( event.key !== 'Escape' || hasOpenPopover( this.card ) ) {
			return;
		}
		if ( isEscapeOwnedInside( event, this.card, this.document ) ) {
			event.preventDefault();
		} else {
			this.isFocusLost = this.card.contains( this.document.activeElement );
		}
	}

	/**
	 * After Escape, the browser gives focus back to what had it when the card
	 * opened. In Safari that is not the button, which a press does not focus.
	 */
	returnFocus() {
		const { activeElement, body } = this.document;
		if ( this.isFocusLost && this.opener &&
			( activeElement === body || this.card.contains( activeElement ) )
		) {
			this.opener.focus();
		}
		this.isFocusLost = false;
	}

	onToggle() {
		const isOpen = this.isOpen();
		this.getButtons().forEach( ( button ) => {
			button.classList.toggle( BUTTON_ACTIVE_CLASS, isOpen );
		} );
		if ( isOpen ) {
			this.hostOverlays();
			this.document.addEventListener( 'keydown', this.onKeydown, true );
			this.document.addEventListener( 'focusin', this.onFocusin );
		} else {
			this.document.removeEventListener( 'keydown', this.onKeydown, true );
			this.document.removeEventListener( 'focusin', this.onFocusin );
			this.returnFocus();
		}
	}

	init() {
		this.card.addEventListener( 'toggle', () => this.onToggle() );
		// Before the card closes rather than after: the command palette opens in
		// the overlays, and would lose focus if they moved once it is open
		this.card.addEventListener( 'beforetoggle', ( event ) => {
			if ( /** @type {ToggleEvent} */ ( event ).newState === 'closed' ) {
				this.releaseOverlays();
			}
		} );
		this.getButtons().forEach( ( button ) => {
			button.addEventListener( 'click', () => {
				this.opener = /** @type {HTMLElement} */ ( button );
			} );
		} );
		// Opened before this script ran
		if ( this.isOpen() ) {
			this.onToggle();
		}
		this.card.addEventListener( 'click', ( event ) => {
			if ( /** @type {Element} */ ( event.target ).closest( 'a' ) ) {
				this.close();
			}
		} );
	}
}

/**
 * Close the open card on a press outside it. Browsers do this too, except
 * Safari on iOS before 18.3.
 *
 * A press on the backdrop does nothing else. The card closes on release, before
 * the click, which would then go to whatever the backdrop covered: a link, or
 * the card's own button, which would open it again.
 *
 * @param {Object} deps
 * @param {PopoverCard[]} deps.cards
 * @param {Document} deps.document
 */
function dismissOnPress( { cards, document } ) {
	/** @type {PopoverCard|undefined} */
	let pressedOutside;
	let isBackdropPress = false;

	document.addEventListener( 'pointerdown', ( event ) => {
		const target = /** @type {Node} */ ( event.target );
		pressedOutside = cards.find( ( card ) => card.isOpen() && !card.owns( target ) );
		// The backdrop is a pseudo-element of the body
		isBackdropPress = !!pressedOutside && target === document.body;
	}, true );
	document.addEventListener( 'pointercancel', () => {
		pressedOutside = undefined;
		isBackdropPress = false;
	}, true );
	document.addEventListener( 'pointerup', () => {
		if ( pressedOutside ) {
			pressedOutside.close();
			pressedOutside = undefined;
		}
	}, true );
	document.addEventListener( 'click', ( event ) => {
		// A click from the keyboard has no detail, and no press before it
		if ( isBackdropPress && event.detail !== 0 ) {
			event.preventDefault();
			event.stopPropagation();
		}
		isBackdropPress = false;
	}, true );
}

/**
 * Keep an open card at its button in browsers that cannot anchor it there.
 * Dropdown.less and Sitestats.less have the rules that both ways share.
 *
 * @param {Object} deps
 * @param {Document} deps.document
 * @param {any} deps.window
 */
function placeAtButton( { document, window } ) {
	if ( window.CSS.supports( 'position-area', 'bottom' ) ) {
		return;
	}
	/** @type {HTMLButtonElement|null} */
	let button = null;

	const place = () => {
		const card = /** @type {HTMLElement|null} */ ( button && button.popoverTargetElement );
		if ( !button || !card ) {
			return;
		}
		const { top, bottom, left, right } = button.getBoundingClientRect();
		const { direction, marginTop } = window.getComputedStyle( card );
		// The card has no height until it is open
		const height = card.offsetHeight + 2 * parseFloat( marginTop );
		const isAbove = bottom + height > window.innerHeight && top >= height;
		const end = direction === 'rtl' ? left : document.documentElement.clientWidth - right;
		card.style.setProperty( '--citizen-popover-top', `${ isAbove ? top - height : bottom }px` );
		card.style.setProperty( '--citizen-popover-end', `${ end }px` );
	};
	const placeIfOpen = () => {
		if ( button && button.popoverTargetElement?.matches( ':popover-open' ) ) {
			place();
		}
	};

	document.addEventListener( 'click', ( event ) => {
		const pressed = /** @type {Element} */ ( event.target ).closest( 'button[popovertarget]' );
		if ( pressed ) {
			button = /** @type {HTMLButtonElement} */ ( pressed );
			place();
		}
	}, true );
	document.addEventListener( 'toggle', placeIfOpen, true );
	document.addEventListener( 'scroll', placeIfOpen, { capture: true, passive: true } );
	window.addEventListener( 'resize', placeIfOpen );
}

/**
 * @param {Object} deps
 * @param {Document} deps.document
 * @param {Window} deps.window
 */
function init( { document, window } ) {
	const cards = Array.from( document.querySelectorAll( CARD_SELECTOR ) )
		.map( ( card ) => new PopoverCard( {
			card: /** @type {HTMLElement} */ ( card ),
			document
		} ) );
	cards.forEach( ( card ) => {
		card.init();
		addKeyhints( card.card, { document, window } );
	} );
	dismissOnPress( { cards, document } );
	placeAtButton( { document, window } );

	const closeAll = () => closeCards( document );
	// The two sides of the breakpoint open a card from different buttons
	window.matchMedia( MOBILE_QUERY ).addEventListener( 'change', closeAll );
	// Or a page restored by the back button comes back with the card open
	window.addEventListener( 'pagehide', closeAll );
}

/**
 * Close whichever card is open.
 *
 * @param {Document} document
 */
function closeCards( document ) {
	document.querySelectorAll( CARD_SELECTOR ).forEach( ( card ) => {
		/** @type {HTMLElement} */ ( card ).hidePopover();
	} );
}

module.exports = { init, closeCards };
