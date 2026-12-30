/**
 * Dock the site column on wide windows.
 *
 * From the docking breakpoint up, the menu button docks the site column
 * beside the header instead of opening it over the page, and the choice is
 * kept as a client preference, which inline.js applies before the next page
 * paints. Below the breakpoint, and without this script, the column is a
 * popover that the button opens, and nothing is saved.
 */
const FEATURE = 'citizen-feature-site-column-open';
// Mirrors @min-width-breakpoint-site-column-dock in variables.less.
const DOCK_QUERY = '(min-width: 1400px)';

/**
 * @typedef {Object} ClientPrefs
 * @property {function( string ): (string|boolean)} get
 * @property {function( string, string ): boolean} set
 */

/**
 * @param {Object} deps
 * @param {Document} deps.document
 * @param {Window} deps.window
 * @param {ClientPrefs} deps.clientPrefs
 * @param {function(): void} deps.onUndock Runs when a docked column is hidden
 * @return {{ init: function(): void }}
 */
function createSiteColumn( { document, window, clientPrefs, onUndock } ) {
	function init() {
		const card = document.getElementById( 'citizen-site-column__card' );
		const button = document.querySelector( '[popovertarget="citizen-site-column__card"]' );
		if ( !card || !button ) {
			return;
		}
		const wide = window.matchMedia( DOCK_QUERY );
		let wasDocked = false;
		const isSavedOpen = () => clientPrefs.get( FEATURE ) === '1';

		// The CSS docks the column from the class on <html>. A popover cannot be
		// docked: it is above the page and closes on a press outside it. So a
		// wide window never opens it, and the button's state is kept by hand.
		const sync = () => {
			const docked = wide.matches && isSavedOpen();
			if ( wide.matches ) {
				card.hidePopover();
				button.removeAttribute( 'popovertarget' );
				button.setAttribute( 'aria-expanded', String( docked ) );
			} else {
				button.setAttribute( 'popovertarget', card.id );
				button.removeAttribute( 'aria-expanded' );
			}
			button.classList.toggle( 'cdx-button--is-active', docked || card.matches( ':popover-open' ) );
			if ( wasDocked && !docked ) {
				onUndock();
				// A popover in the column, like the statistics, stays open while
				// hidden with it, and would be back when it docks again
				card.querySelectorAll( '[popover]' ).forEach( ( popover ) => {
					/** @type {HTMLElement} */ ( popover ).hidePopover();
				} );
			}
			wasDocked = docked;
		};

		button.addEventListener( 'click', () => {
			if ( wide.matches ) {
				clientPrefs.set( FEATURE, isSavedOpen() ? '0' : '1' );
				sync();
			}
		} );
		wide.addEventListener( 'change', sync );
		// A page restored from the back-forward cache keeps the <html> class and
		// button state it was left with, though another page may have changed
		// the choice since: take it from storage again, as inline.js does on load.
		window.addEventListener( 'pageshow', ( event ) => {
			if ( !event.persisted ) {
				return;
			}
			const restore = window.clientPrefs;
			if ( typeof restore === 'function' ) {
				restore( [ FEATURE ] );
			}
			sync();
		} );
		// Open already means the button was pressed before this script ran,
		// which on a wide window asks for the menu to dock.
		if ( wide.matches && card.matches( ':popover-open' ) && !isSavedOpen() ) {
			clientPrefs.set( FEATURE, '1' );
		}
		sync();
	}

	return { init };
}

module.exports = {
	createSiteColumn,
	FEATURE
};
