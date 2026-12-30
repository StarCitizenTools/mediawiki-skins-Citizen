const
	{ isEscapeOwnedInside } = require( './dropdown.js' ),
	{ MOBILE_QUERY } = require( './stickyHeader.js' ),
	CARD_SELECTOR = '.citizen-menu__card[popover]',
	OVERLAYS_ID = 'mw-teleport-target';

/**
 * A menu card that opens as a popover below desktop. The browser opens and
 * dismisses it, and returns focus; what is left here is what it does not know
 * about the page.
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
	 * Leave the card closed whichever way the page opens it. The two sides of
	 * the breakpoint open it differently, and one left open by the other could
	 * not be dismissed.
	 */
	reset() {
		this.close();
		const details = this.card.previousElementSibling;
		if ( details && details.tagName === 'DETAILS' ) {
			/** @type {HTMLDetailsElement} */ ( details ).open = false;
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
		if ( this.isOpen() ) {
			this.hostOverlays();
			this.document.addEventListener( 'keydown', this.onKeydown, true );
		} else {
			this.releaseOverlays();
			this.document.removeEventListener( 'keydown', this.onKeydown, true );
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
	cards.forEach( ( card ) => card.init() );
	dismissOnBackdrop( { cards, document } );

	window.matchMedia( MOBILE_QUERY ).addEventListener( 'change', () => {
		cards.forEach( ( card ) => card.reset() );
	} );
}

module.exports = { init };
