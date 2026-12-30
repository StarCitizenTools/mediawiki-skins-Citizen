/**
 * The client-side registry of panels, in the page column and the site column.
 *
 * Fires `citizen.panels.register` once with `{ register }`. A registration
 * builds the same chrome the server renders for its own panels — root,
 * heading and body as direct children in that order — and returns the body
 * for the caller to fill. The page column is server-rendered only on pages
 * that have a table of contents, so for a panel there `register()` returns null
 * anywhere else — silently for a valid definition, with a warning for a
 * malformed one, so a mistake shows up on whatever page its author tests on.
 */

const HOOK = 'citizen.panels.register';
const COLUMNS = {
	page: '.citizen-page-aside',
	site: '.citizen-site-column__panels'
};
const ID_PREFIX = 'citizen-panel-';
const ID_PATTERN = /^[a-z][a-z0-9-]*$/;
const DEFAULT_ORDER = 100;
const STICKY_CLASS = 'citizen-page-aside__sticky';
const PLACEMENTS = [ 'flow', 'sticky' ];

/**
 * @typedef {Object} PanelDefinition
 * @property {string} id Lowercase letters, digits and hyphens, starting with a letter
 * @property {string} label Plain-text heading
 * @property {'page'|'site'} [column] The column it goes in, the page's by default
 * @property {'flow'|'sticky'} [placement] In the page column, scrolls with the page (default)
 *  or rides in the sticky block
 * @property {number} [order] Position within its zone; the built-ins are 10 (flow) and 20
 *  (sticky), default 100
 */

/**
 * @param {Object} deps
 * @param {Document} deps.document
 * @param {Object} deps.mw
 * @return {{ init: () => void }}
 */
function createPanels( { document, mw } ) {
	/**
	 * Before the first sibling with a greater order. A flow panel also stops at
	 * the sticky block, whatever its order, so nothing lands under it.
	 *
	 * @param {Element} zone
	 * @param {HTMLElement} panel
	 * @param {number} order
	 */
	function insertByOrder( zone, panel, order ) {
		const next = Array.from( zone.children ).find(
			( child ) => child.classList.contains( STICKY_CLASS ) ||
				Number( child.getAttribute( 'data-order' ) ) > order
		);
		zone.insertBefore( panel, next || null );
	}

	/**
	 * @param {string} message
	 * @return {null}
	 */
	function refuse( message ) {
		mw.log.warn( `${ HOOK }: ${ message }` );
		return null;
	}

	/**
	 * @param {PanelDefinition} definition
	 * @return {HTMLElement|null} The panel's empty body, or null when there is none to fill
	 */
	function register( definition ) {
		if ( !definition || typeof definition !== 'object' || Array.isArray( definition ) ) {
			return refuse( 'expected an object, got ' + typeof definition );
		}
		const { id, label, column = 'page', placement = 'flow', order = DEFAULT_ORDER } = definition;
		if ( typeof id !== 'string' || !ID_PATTERN.test( id ) ) {
			return refuse( 'id must be lowercase letters, digits and hyphens, starting with a letter' );
		}
		if ( typeof label !== 'string' || label.trim() === '' ) {
			return refuse( 'label must be a non-empty string (' + id + ')' );
		}
		if ( typeof order !== 'number' || !Number.isFinite( order ) ) {
			return refuse( 'order must be a finite number (' + id + ')' );
		}
		if ( !PLACEMENTS.includes( placement ) ) {
			return refuse( 'placement must be "flow" or "sticky" (' + id + ')' );
		}
		if ( !Object.keys( COLUMNS ).includes( column ) ) {
			return refuse( 'column must be "page" or "site" (' + id + ')' );
		}
		const isSticky = column === 'page' && placement === 'sticky';
		const zone = document.querySelector( isSticky ? '.' + STICKY_CLASS : COLUMNS[ column ] );
		if ( !zone ) {
			return null;
		}
		// By the heading, because Contents carries its id only there
		if ( document.getElementById( ID_PREFIX + id + '-heading' ) ) {
			return refuse( 'a panel with id "' + id + '" already exists' );
		}

		const panel = document.createElement( 'div' );
		panel.id = ID_PREFIX + id;
		panel.className = 'citizen-panel citizen-panel--' + id;
		panel.dataset.order = String( order );

		const heading = document.createElement( 'div' );
		heading.id = ID_PREFIX + id + '-heading';
		heading.className = 'citizen-panel__heading';
		heading.textContent = label;

		const body = document.createElement( 'div' );
		body.className = 'citizen-panel__body';

		panel.append( heading, body );
		insertByOrder( zone, panel, order );
		return body;
	}

	function init() {
		mw.hook( HOOK ).fire( { register } );
	}

	return { init };
}

module.exports = { createPanels };
