const LOADING_CLASS = 'citizen-loading';

// A navigation that never leaves the page, such as a file download, can end
// without firing any event, so the bar needs an upper bound.
const MAX_DURATION_MS = 10000;

/**
 * Page load progress bar for the installed app, which has no browser UI to show
 * that a page is loading. Browser tabs have their own indicator, and only the
 * browser reliably knows when a navigation was stopped.
 *
 * @param {Object} deps
 * @param {Document} deps.document
 * @param {Window & { navigation?: EventTarget }} deps.window
 * @return {Object}
 */
function createLoadingIndicator( { document, window } ) {
	/** @type {number|undefined} */
	let timeout;

	function hide() {
		window.clearTimeout( timeout );
		document.documentElement.classList.remove( LOADING_CLASS );
	}

	function show() {
		// Checked on each navigation because the browser can move an open page
		// between a tab and the app window without reloading it
		if ( !window.matchMedia( '(display-mode: standalone)' ).matches ) {
			return;
		}

		window.clearTimeout( timeout );
		document.documentElement.classList.add( LOADING_CLASS );
		timeout = window.setTimeout( hide, MAX_DURATION_MS );
	}

	function init() {
		window.addEventListener( 'beforeunload', show );
		// Without this, a page restored from the back/forward cache still shows the bar
		window.addEventListener( 'pagehide', hide );
		if ( window.navigation ) {
			window.navigation.addEventListener( 'navigateerror', hide );
		}
	}

	return { init };
}

module.exports = { createLoadingIndicator };
