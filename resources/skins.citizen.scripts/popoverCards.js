const
	{ addKeyhints, isEscapeOwnedInside } = require( './dropdown.js' ),
	{ MOBILE_QUERY } = require( './stickyHeader.js' ),
	CARD_SELECTOR = '.citizen-menu__card[popover]',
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
	 * The browser leaves a card open when Tab moves on to the page behind it.
	 * On the document, as focus is not in the card when it opens.
	 *
	 * @param {FocusEvent} event
	 */
	onFocusin( event ) {
		const target = /** @type {Node} */ ( event.target );
		const isWithin = [ this.card, ...this.getButtons() ]
			.some( ( element ) => element.contains( target ) );
		if ( !isWithin ) {
			this.close();
		}
	}

	/**
	 * MediaWiki renders Codex overlays, like the watchlist popover, in one
	 * element at the end of the body, which an open card would cover: it is in
	 * the browser's top layer. The element joins it there while it is open. It
	 * goes inside the card, so that a press in an overlay is not taken for one
	 * outside the card.
	 */
	hostOverlays() {
		const overlays = this.document.getElementById( OVERLAYS_ID );
		if ( overlays ) {
			this.card.append( overlays );
			overlays.setAttribute( 'popover', 'manual' );
			overlays.showPopover();
		}
	}

	releaseOverlays() {
		const overlays = this.document.getElementById( OVERLAYS_ID );
		if ( !overlays ) {
			return;
		}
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
		if ( event.key === 'Escape' && isEscapeOwnedInside( event, this.card, this.document ) ) {
			event.preventDefault();
		}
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
			this.releaseOverlays();
			this.document.removeEventListener( 'keydown', this.onKeydown, true );
			this.document.removeEventListener( 'focusin', this.onFocusin );
		}
	}

	init() {
		this.card.addEventListener( 'toggle', () => this.onToggle() );
		this.card.addEventListener( 'click', ( event ) => {
			if ( /** @type {Element} */ ( event.target ).closest( 'a' ) ) {
				this.close();
			}
		} );
	}
}

/**
 * A press on the backdrop closes the open card and does nothing else. The
 * browser closes it on release, before the click, which would then go to
 * whatever the backdrop covered: a link, or the card's own button, which
 * would open it again. Safari on iOS before 18.3 does not close it at all.
 *
 * @param {Object} deps
 * @param {PopoverCard[]} deps.cards
 * @param {Document} deps.document
 */
function dismissOnBackdrop( { cards, document } ) {
	let isBackdropPress = false;

	document.addEventListener( 'pointerdown', ( event ) => {
		// The backdrop is a pseudo-element of the body
		isBackdropPress = event.target === document.body && cards.some( ( card ) => card.isOpen() );
	}, true );
	document.addEventListener( 'pointercancel', () => {
		isBackdropPress = false;
	}, true );
	document.addEventListener( 'pointerup', () => {
		if ( isBackdropPress ) {
			cards.forEach( ( card ) => card.close() );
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
 * Dropdown.less has the rule that both ways share.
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
	dismissOnBackdrop( { cards, document } );
	placeAtButton( { document, window } );

	const closeAll = () => cards.forEach( ( card ) => card.close() );
	// The two sides of the breakpoint open a card from different buttons
	window.matchMedia( MOBILE_QUERY ).addEventListener( 'change', closeAll );
	// Or a page restored by the back button comes back with the card open
	window.addEventListener( 'pagehide', closeAll );
}

module.exports = { init };
