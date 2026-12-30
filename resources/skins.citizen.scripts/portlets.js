/**
 * Make a group of links from `mw.util.addPortlet()` one of the skin's menus,
 * with the classes, role and name that Menu.mustache gives those.
 *
 * @param {Element} portlet
 */
function adoptPortlet( portlet ) {
	portlet.classList.add( 'citizen-menu' );
	portlet.querySelector( 'ul' )?.classList.add( 'citizen-menu__content-list' );
	// Only a label comes before the list's wrapper
	const heading = portlet.querySelector( ':scope > :not( :last-child )' );
	if ( heading ) {
		heading.classList.add( 'citizen-menu__heading' );
		portlet.setAttribute( 'role', 'group' );
		portlet.setAttribute( 'aria-label', heading.textContent );
	}
}

/**
 * @param {Object} deps
 * @param {Document} deps.document
 * @param {Object} deps.mw
 */
function init( { document, mw } ) {
	// The hook repeats only the last group added before this
	document.querySelectorAll( '.mw-portlet-js' ).forEach( adoptPortlet );
	mw.hook( 'util.addPortlet' ).add( adoptPortlet );
}

module.exports = { init };
