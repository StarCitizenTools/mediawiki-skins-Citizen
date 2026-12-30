const
	STICKY_HEADER_ID = 'citizen-sticky-header',
	STICKY_HEADER_VISIBLE_CLASS = 'citizen-sticky-header-visible',
	// Kept in step with @max-width-breakpoint-tablet, which is core's
	// @min-width-breakpoint-desktop less the 0.02px it reserves for the seam.
	MOBILE_QUERY = '( max-width: 1119.98px )';

const { forwardClick, getOriginal } = require( './standIns.js' );

/**
 * Copies attribute from an element to another.
 *
 * @param {Element} from
 * @param {Element} to
 * @param {string} attribute
 */
function copyAttribute( from, to, attribute ) {
	const fromAttr = from.getAttribute( attribute );
	if ( fromAttr ) {
		to.setAttribute( attribute, fromAttr );
	}
}

/**
 * Copies button attributes from an element to another.
 *
 * @param {Element} from
 * @param {Element} to
 */
function copyButtonAttributes( from, to ) {
	copyAttribute( from, to, 'title' );
	// Copy button labels
	if ( to.lastElementChild && from.lastElementChild ) {
		to.lastElementChild.textContent = from.lastElementChild.textContent || '';
	}
}

/**
 * Manages the sticky header behavior including show/hide,
 * fake button click delegation, and the page menus it opens.
 */
class StickyHeader {
	constructor( { stickyHeaderElement, document, requestIdleCallback } ) {
		this.stickyHeaderElement = stickyHeaderElement;
		this.document = document;
		this.requestIdleCallback = requestIdleCallback;
		this.lastHeight = null;
		this.handleClick = this.handleClick.bind( this );
	}

	/**
	 * Update the sticky header height CSS variable, used by other sticky
	 * elements. Root-scoped writes recalc the whole document, so skip
	 * writes when the measured height is unchanged.
	 *
	 * @param {number} value
	 */
	setCSSVariable( value ) {
		if ( value === this.lastHeight ) {
			return;
		}
		this.lastHeight = value;
		this.document.documentElement.style.setProperty( '--height-sticky-header', `${ value }px` );
	}

	/**
	 * Handle click on a fake button.
	 *
	 * @param {MouseEvent} event
	 */
	handleClick( event ) {
		forwardClick( event, this.document );
	}

	/**
	 * Unbind event listeners from sticky header.
	 */
	unbind() {
		this.stickyHeaderElement.removeEventListener( 'click', this.handleClick );
	}

	/**
	 * Bind event listeners to sticky header.
	 */
	bind() {
		this.stickyHeaderElement.addEventListener( 'click', this.handleClick );
	}

	/**
	 * Close the menus that the bar shares with the page. The bar comes and goes
	 * with the button that a menu was opened from, here or in the page.
	 */
	closeMenus() {
		this.stickyHeaderElement.querySelectorAll( '[popovertarget]' ).forEach( ( button ) => {
			const card = /** @type {HTMLElement|null} */ (
				/** @type {HTMLButtonElement} */ ( button ).popoverTargetElement
			);
			card?.hidePopover();
		} );
	}

	/**
	 * Show the sticky header.
	 */
	show() {
		this.closeMenus();
		this.document.body.classList.add( STICKY_HEADER_VISIBLE_CLASS );
		this.setCSSVariable( this.stickyHeaderElement.getBoundingClientRect().height );
		this.bind();
	}

	/**
	 * Hide the sticky header. The height variable stays — visibility is
	 * gated by the body class.
	 */
	hide() {
		this.closeMenus();
		this.document.body.classList.remove( STICKY_HEADER_VISIBLE_CLASS );
		this.unbind();
	}

	/**
	 * Initialize fake buttons in sticky header.
	 */
	initFakeButtons() {
		const fakeButtons = this.stickyHeaderElement.querySelectorAll( '.cdx-button[data-mw-citizen-click-target]' );

		fakeButtons.forEach( ( fakeButton ) => {
			const target = getOriginal( fakeButton, this.document );

			if ( !target ) {
				fakeButton.remove();
				return;
			}

			copyButtonAttributes( target, fakeButton );
			fakeButton.classList.add( 'citizen-sticky-header-fake-button' );
		} );
	}

	/**
	 * Initialize sticky header.
	 */
	init() {
		this.initFakeButtons();
		// Keeps focus out of the bar, which is hidden from assistive technology:
		// a menu gives focus back to the button that had it when it closes.
		this.stickyHeaderElement.addEventListener( 'mousedown', ( event ) => {
			if ( /** @type {Element} */ ( event.target ).closest( '[popovertarget]' ) ) {
				event.preventDefault();
			}
		} );
		// Pre-measure at idle: the hidden bar is laid out and measurable,
		// and the tree-wide recalc of the first variable write happens off
		// the scroll path.
		this.requestIdleCallback( () => {
			this.setCSSVariable( this.stickyHeaderElement.getBoundingClientRect().height );
		} );
	}
}

module.exports = {
	MOBILE_QUERY,
	STICKY_HEADER_ID,
	STICKY_HEADER_VISIBLE_CLASS,
	StickyHeader
};
