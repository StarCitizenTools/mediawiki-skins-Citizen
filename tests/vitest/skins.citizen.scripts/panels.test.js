// @vitest-environment jsdom

const mw = require( '../mocks/mw.js' );
globalThis.mw = mw;

const { createPanels } = require( '../../../resources/skins.citizen.scripts/panels.js' );

const HOOK = 'citizen.panels.register';

const LASTMOD = `
	<div id="citizen-panel-lastmod" class="citizen-panel citizen-panel--lastmod" data-order="10">
		<div id="citizen-panel-lastmod-heading" class="citizen-panel__heading">Last modified</div>
		<div class="citizen-panel__body"></div>
	</div>`;

const TOC = `
	<nav id="citizen-toc" class="citizen-toc citizen-panel citizen-panel--toc" data-order="20" aria-labelledby="citizen-panel-toc-heading">
		<div id="citizen-panel-toc-heading" class="citizen-panel__heading">Contents</div>
		<button type="button" class="citizen-toc-button" popovertarget="mw-panel-toc">Contents</button>
		<div id="mw-panel-toc" class="citizen-panel__body citizen-toc-card citizen-menu__card"></div>
	</nav>`;

const ASIDE = `
<aside class="citizen-page-aside" aria-label="Page column">${ LASTMOD }
	<div class="citizen-page-aside__sticky">${ TOC }
	</div>
</aside>`;

const SITE_COLUMN = '<div class="citizen-site-column__panels"></div>';

/**
 * @param {string} html
 * @return {Function} the register function the hook delivered
 */
function initWith( html ) {
	document.body.innerHTML = html;
	createPanels( { document, mw } ).init();
	let register;
	mw.hook( HOOK ).add( ( data ) => {
		register = data.register;
	} );
	return register;
}

const panelIds = () => Array.from( document.querySelector( '.citizen-page-aside' ).children ).map( ( el ) => el.id );

describe( 'createPanels', () => {
	beforeEach( () => {
		mw.hook( HOOK )._reset();
		mw.log.warn.mockClear();
	} );

	afterEach( () => {
		document.body.innerHTML = '';
	} );

	it( 'fires the hook once with an object exposing register', () => {
		document.body.innerHTML = ASIDE;

		createPanels( { document, mw } ).init();

		const hook = mw.hook( HOOK );
		expect( hook.fire ).toHaveBeenCalledTimes( 1 );
		expect( typeof hook.fire.mock.calls[ 0 ][ 0 ].register ).toBe( 'function' );
	} );

	it( 'fires the hook even when the page has no aside', () => {
		document.body.innerHTML = '<div id="content"></div>';

		createPanels( { document, mw } ).init();

		expect( mw.hook( HOOK ).fire ).toHaveBeenCalledTimes( 1 );
	} );

	it( 'builds the panel chrome and returns its body', () => {
		const register = initWith( ASIDE );

		const body = register( { id: 'recent-changes', label: 'Recent changes', order: 15 } );

		const root = document.getElementById( 'citizen-panel-recent-changes' );
		expect( root.tagName ).toBe( 'DIV' );
		expect( root.className ).toBe( 'citizen-panel citizen-panel--recent-changes' );
		expect( root.dataset.order ).toBe( '15' );
		expect( root.children.length ).toBe( 2 );
		const [ heading, actualBody ] = root.children;
		expect( heading.tagName ).toBe( 'DIV' );
		expect( heading.id ).toBe( 'citizen-panel-recent-changes-heading' );
		expect( heading.className ).toBe( 'citizen-panel__heading' );
		expect( heading.textContent ).toBe( 'Recent changes' );
		expect( actualBody ).toBe( body );
		expect( body.tagName ).toBe( 'DIV' );
		expect( body.className ).toBe( 'citizen-panel__body' );
		expect( body.children.length ).toBe( 0 );
		expect( mw.log.warn ).not.toHaveBeenCalled();
	} );

	it( 'sets the label as text, never markup', () => {
		const register = initWith( ASIDE );

		register( { id: 'x', label: '<b>Bold</b>' } );

		const heading = document.getElementById( 'citizen-panel-x-heading' );
		expect( heading.textContent ).toBe( '<b>Bold</b>' );
		expect( heading.children.length ).toBe( 0 );
	} );

	it( 'places flow panels by order but never past the sticky block', () => {
		const register = initWith( ASIDE );

		register( { id: 'after', label: 'After' } );
		register( { id: 'early', label: 'Early', order: 5 } );
		register( { id: 'huge', label: 'Huge', order: 500 } );

		expect( panelIds() ).toEqual( [
			'citizen-panel-early',
			'citizen-panel-lastmod',
			'citizen-panel-after',
			'citizen-panel-huge',
			''
		] );
		expect( document.querySelector( '.citizen-page-aside__sticky' ) ).toBe( document.querySelector( '.citizen-page-aside' ).lastElementChild );
		expect( document.getElementById( 'citizen-panel-after' ).dataset.order ).toBe( '100' );
	} );

	it( 'places an explicit flow panel exactly like an omitted placement', () => {
		const register = initWith( ASIDE );

		const body = register( { id: 'notes', label: 'Notes', placement: 'flow' } );

		expect( body.parentElement.parentElement ).toBe( document.querySelector( '.citizen-page-aside' ) );
		expect( panelIds() ).toEqual( [ 'citizen-panel-lastmod', 'citizen-panel-notes', '' ] );
		expect( document.querySelector( '.citizen-page-aside__sticky' ).children.length ).toBe( 1 );
		expect( mw.log.warn ).not.toHaveBeenCalled();
	} );

	it( 'places sticky panels by order inside the sticky block', () => {
		const register = initWith( ASIDE );

		register( { id: 'top', label: 'Top', placement: 'sticky', order: 10 } );
		register( { id: 'bottom', label: 'Bottom', placement: 'sticky' } );

		const block = document.querySelector( '.citizen-page-aside__sticky' );
		expect( Array.from( block.children ).map( ( el ) => el.id ) ).toEqual( [ 'citizen-panel-top', 'citizen-toc', 'citizen-panel-bottom' ] );
		expect( panelIds() ).toEqual( [ 'citizen-panel-lastmod', '' ] );
	} );

	it( 'keeps registration order for equal orders and places before the first greater', () => {
		const register = initWith( ASIDE );

		register( { id: 'first', label: 'First', order: 15 } );
		register( { id: 'second', label: 'Second', order: 15 } );
		register( { id: 'early', label: 'Early', order: 5 } );

		expect( panelIds() ).toEqual( [
			'citizen-panel-early',
			'citizen-panel-lastmod',
			'citizen-panel-first',
			'citizen-panel-second',
			''
		] );
	} );

	it( 'returns null without warning when the page has no aside', () => {
		const register = initWith( '<div id="content"></div>' );

		expect( register( { id: 'x', label: 'X' } ) ).toBeNull();
		expect( mw.log.warn ).not.toHaveBeenCalled();
	} );

	it( 'still warns about a malformed definition when the page has no aside', () => {
		const register = initWith( '<div id="content"></div>' );

		const result = register( { id: 'Bad', label: 'X' } );

		expect( result ).toBeNull();
		expect( mw.log.warn ).toHaveBeenCalledTimes( 1 );
		expect( mw.log.warn.mock.calls[ 0 ][ 0 ] ).toMatch( /^citizen\.panels\.register: / );
	} );

	it.each( [
		[ 'a non-object', 'nope' ],
		[ 'an array', [ 'x', 'X' ] ],
		[ 'an uppercase id', { id: 'Recent', label: 'X' } ],
		[ 'an id starting with a digit', { id: '1x', label: 'X' } ],
		[ 'an empty id', { id: '', label: 'X' } ],
		[ 'a missing label', { id: 'x' } ],
		[ 'a blank label', { id: 'x', label: '   ' } ],
		[ 'a NaN order', { id: 'x', label: 'X', order: NaN } ],
		[ 'a string order', { id: 'x', label: 'X', order: '15' } ],
		[ 'an unknown placement', { id: 'x', label: 'X', placement: 'pinned' } ],
		[ 'an unknown column', { id: 'x', label: 'X', column: 'aside' } ],
		[ 'an inherited name as the column', { id: 'x', label: 'X', column: 'toString' } ]
	] )( 'refuses %s with one warning and adds nothing', ( _name, definition ) => {
		const register = initWith( ASIDE );

		const result = register( definition );

		expect( result ).toBeNull();
		expect( mw.log.warn ).toHaveBeenCalledTimes( 1 );
		expect( mw.log.warn.mock.calls[ 0 ][ 0 ] ).toMatch( /^citizen\.panels\.register: / );
		expect( panelIds() ).toEqual( [ 'citizen-panel-lastmod', '' ] );
		expect( document.querySelectorAll( '.citizen-panel' ).length ).toBe( 2 );
	} );

	it( 'refuses a duplicate id, including a built-in one', () => {
		const register = initWith( ASIDE );

		register( { id: 'x', label: 'X' } );
		mw.log.warn.mockClear();

		expect( register( { id: 'x', label: 'Again' } ) ).toBeNull();
		expect( register( { id: 'lastmod', label: 'Again' } ) ).toBeNull();
		expect( register( { id: 'toc', label: 'Again' } ) ).toBeNull();
		expect( mw.log.warn ).toHaveBeenCalledTimes( 3 );
		expect( mw.log.warn.mock.calls[ 0 ][ 0 ] ).toContain( '"x"' );
		expect( document.querySelectorAll( '.citizen-panel--x' ).length ).toBe( 1 );
		expect( document.querySelectorAll( '#citizen-panel-toc-heading' ).length ).toBe( 1 );
	} );

	it( 'delivers register to a late subscriber', () => {
		document.body.innerHTML = ASIDE;
		createPanels( { document, mw } ).init();

		let received;
		mw.hook( HOOK ).add( ( data ) => {
			received = data;
		} );

		expect( typeof received.register ).toBe( 'function' );
	} );

	describe( 'the site column', () => {
		const sitePanelIds = () => Array.from(
			document.querySelector( '.citizen-site-column__panels' ).children
		).map( ( el ) => el.id );

		it( 'builds the same chrome there', () => {
			const register = initWith( ASIDE + SITE_COLUMN );

			const body = register( { id: 'online', label: 'Online', column: 'site' } );

			const root = document.getElementById( 'citizen-panel-online' );
			expect( root.className ).toBe( 'citizen-panel citizen-panel--online' );
			expect( root.children[ 0 ].id ).toBe( 'citizen-panel-online-heading' );
			expect( root.children[ 0 ].className ).toBe( 'citizen-panel__heading' );
			expect( root.children[ 1 ] ).toBe( body );
			expect( body.className ).toBe( 'citizen-panel__body' );
			expect( panelIds() ).toEqual( [ 'citizen-panel-lastmod', '' ] );
		} );

		it( 'places panels by order, whatever their placement', () => {
			const register = initWith( SITE_COLUMN );

			register( { id: 'last', label: 'Last', column: 'site' } );
			register( { id: 'middle', label: 'Middle', column: 'site', order: 50 } );
			register( { id: 'first', label: 'First', column: 'site', order: 10, placement: 'sticky' } );

			expect( sitePanelIds() ).toEqual( [
				'citizen-panel-first',
				'citizen-panel-middle',
				'citizen-panel-last'
			] );
			expect( document.querySelector( '.citizen-page-aside__sticky' ) ).toBeNull();
		} );

		it( 'refuses an id the other column has', () => {
			const register = initWith( ASIDE + SITE_COLUMN );

			expect( register( { id: 'toc', label: 'Contents', column: 'site' } ) ).toBeNull();
			expect( register( { id: 'lastmod', label: 'Again', column: 'site' } ) ).toBeNull();
			expect( mw.log.warn ).toHaveBeenCalledTimes( 2 );
		} );
	} );
} );
