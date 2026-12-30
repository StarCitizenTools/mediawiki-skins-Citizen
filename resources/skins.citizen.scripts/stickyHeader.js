const
	STICKY_HEADER_ID = 'citizen-sticky-header',
	STICKY_HEADER_VISIBLE_CLASS = 'citizen-sticky-header-visible',
	// Kept in step with @max-width-breakpoint-tablet, which is core's
	// @min-width-breakpoint-desktop less the 0.02px it reserves for the seam.
	MOBILE_QUERY = '( max-width: 1119.98px )';

const { CLICK_TARGET_ATTRIBUTE, forwardClick, getOriginal } = require( './standIns.js' );

/**
 * Manages the sticky header behavior including show/hide,
 * its stand-in buttons, and the page menus it opens.
 */
class StickyHeader {
	constructor( { stickyHeaderElement, document, requestIdleCallback } ) {
		this.stickyHeaderElement = stickyHeaderElement;
		this.document = document;
		this.requestIdleCallback = requestIdleCallback;
		this.lastHeight = null;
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
	}

	/**
	 * Hide the sticky header. The height variable stays — visibility is
	 * gated by the body class.
	 */
	hide() {
		this.closeMenus();
		this.document.body.classList.remove( STICKY_HEADER_VISIBLE_CLASS );
	}

	/**
	 * Initialize sticky header.
	 */
	init() {
		// A script, like VisualEditor's, may have removed a tab since the page was made
		this.stickyHeaderElement.querySelectorAll( `[${ CLICK_TARGET_ATTRIBUTE }]` ).forEach( ( button ) => {
			if ( !getOriginal( button, this.document ) ) {
				button.remove();
			}
		} );
		this.stickyHeaderElement.addEventListener( 'click', ( event ) => {
			forwardClick( event, this.document );
		} );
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
