/**
 * Dock the site column on wide windows.
 *
 * From the docking breakpoint up, the menu button docks the site column
 * beside the header instead of opening it over the page, and the choice is
 * kept as a client preference, which inline.js applies before the next page
 * paints. Below the breakpoint the button is a plain dropdown toggle and
 * nothing is saved.
 */
const { Dropdown, DROPDOWN_PERSISTENT_CLASS } = require( './dropdown.js' );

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
 * @return {{ init: function(): void }}
 */
function createSiteColumn( { document, window, clientPrefs } ) {
	/**
	 * The statistics in the column's foot open a list, dismissed like a dropdown.
	 */
	function initSiteStats() {
		const stats = /** @type {HTMLDetailsElement|null} */ (
			document.querySelector( '.citizen-site-column .citizen-siteStats' )
		);
		const summary = stats && stats.querySelector( '.citizen-siteStats__summary' );
		const list = stats && stats.querySelector( '.citizen-siteStats__list' );
		if ( !stats || !summary || !list ) {
			return;
		}
		const dropdown = new Dropdown( {
			details: stats,
			summary,
			target: list,
			window,
			document,
			isPointerDevice: false
		} );
		dropdown.init();
	}

	function init() {
		const details = /** @type {HTMLDetailsElement|null} */ (
			document.querySelector( '.citizen-site-column .citizen-dropdown-details' )
		);
		const summary = details && details.querySelector( '.citizen-dropdown-summary' );
		if ( !details || !summary ) {
			return;
		}
		const wide = window.matchMedia( DOCK_QUERY );
		const isSavedOpen = () => clientPrefs.get( FEATURE ) === '1';

		// The CSS docks the menu from the class on <html>. Keeping <details>
		// in step makes the button read as expanded while the menu is docked.
		const sync = () => {
			const docked = wide.matches && isSavedOpen();
			details.classList.toggle( DROPDOWN_PERSISTENT_CLASS, docked );
			if ( wide.matches ) {
				details.open = docked;
			}
		};

		summary.addEventListener( 'click', ( event ) => {
			if ( !wide.matches ) {
				return;
			}
			event.preventDefault();
			clientPrefs.set( FEATURE, isSavedOpen() ? '0' : '1' );
			sync();
		} );
		wide.addEventListener( 'change', () => {
			// Below the breakpoint the menu starts closed, whatever was saved.
			if ( !wide.matches ) {
				details.open = false;
			}
			sync();
		} );
		// A page restored from the back-forward cache keeps the <html> class and
		// <details> state it was left with, though another page may have changed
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
		if ( wide.matches && details.open && !isSavedOpen() ) {
			clientPrefs.set( FEATURE, '1' );
		}
		sync();
		initSiteStats();
	}

	return { init };
}

module.exports = {
	createSiteColumn,
	FEATURE
};
