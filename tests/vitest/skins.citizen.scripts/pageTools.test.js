// @vitest-environment jsdom
/* global document */

const { createPageTools } = require( '../../../resources/skins.citizen.scripts/pageTools.js' );

const TABS = `
	<div id="p-views" class="citizen-menu mw-portlet mw-portlet-views" role="group" aria-label="Views">
		<div class="citizen-menu__heading">Views</div>
		<div class="citizen-menu__content">
			<ul class="citizen-menu__content-list">
				<li id="ca-view" class="mw-list-item"><a href="/wiki/Foo" class="citizen-cdx-button--size-large cdx-button cdx-button--fake-button cdx-button--fake-button--enabled cdx-button--weight-quiet">Read</a></li>
				<li id="ca-ve-edit" class="mw-list-item"><a href="#" class="cdx-button cdx-button--weight-quiet">Edit</a></li>
				<li id="ca-history" class="mw-list-item"><a href="#" class="citizen-cdx-button--size-large cdx-button cdx-button--fake-button cdx-button--fake-button--enabled cdx-button--weight-quiet cdx-button--icon-only">View history</a></li>
			</ul>
		</div>
	</div>
	<div id="p-associated-pages" class="citizen-menu mw-portlet" role="group" aria-label="Associated">
		<div class="citizen-menu__content">
			<ul class="citizen-menu__content-list">
				<li id="ca-talk" class="mw-list-item"><a href="#" class="new citizen-cdx-button--size-large cdx-button cdx-button--fake-button cdx-button--fake-button--enabled cdx-button--weight-quiet cdx-button--icon-only">Discussion</a></li>
			</ul>
		</div>
	</div>
`;

const MORE = `
	<div id="citizen-page-more-dropdown">
		<div id="citizen-page-actions-more__card" class="citizen-menu__card">
			<div class="citizen-menu__card-content">
				<div id="p-cactions"><ul class="citizen-menu__content-list"><li id="ca-move"></li></ul></div>
			</div>
		</div>
	</div>`;

const DOCK = '<div class="citizen-dock"><a data-mw-citizen-click-target="[id=\'ca-ve-edit\'] > a"></a></div>';

const BAR = `
<div class="citizen-page-actions">
	<div class="citizen-page-actions__tabs">${ TABS }</div>${ MORE }
</div>${ DOCK }`;

// Full-page caches keep serving markup from before the tabs wrapper existed.
const CACHED_BAR = `
<div class="citizen-page-actions">${ TABS }${ MORE }
</div>${ DOCK }`;

function makeWindow( matches ) {
	return {
		matchMedia: () => ( { matches, addEventListener: () => {} } ),
		MutationObserver: class {
			observe() {}
			disconnect() {}
		}
	};
}

const card = () => document.querySelector( '#citizen-page-actions-more__card .citizen-menu__card-content' );
const barIds = () => Array.from(
	document.querySelectorAll( '.citizen-page-actions > [id], .citizen-page-actions__tabs > [id]' )
).map( ( n ) => n.id );
const cardViewIds = () => Array.from( card().querySelectorAll( 'li' ) ).map( ( n ) => n.id );

describe( 'pageTools', () => {
	beforeEach( () => {
		document.body.innerHTML = BAR;
	} );

	it( 'leaves the bar alone above tablet', () => {
		const tools = createPageTools( { document, window: makeWindow( false ) } );

		tools.init();

		expect( barIds() ).toEqual( [ 'p-views', 'p-associated-pages', 'citizen-page-more-dropdown' ] );
		expect( cardViewIds() ).toEqual( [ 'ca-move' ] );
	} );

	it( 'keeps only what the dock stands in for in the bar below desktop', () => {
		const tools = createPageTools( { document, window: makeWindow( true ) } );

		tools.init();

		const remaining = Array.from(
			document.querySelectorAll( '#p-views .citizen-menu__content-list > li' )
		).map( ( n ) => n.id );
		expect( remaining ).toEqual( [ 'ca-ve-edit' ] );
	} );

	it( 'moves the displaced views and the associated pages into the card', () => {
		const tools = createPageTools( { document, window: makeWindow( true ) } );

		tools.init();

		expect( cardViewIds() ).toEqual( [ 'ca-view', 'ca-history', 'ca-talk', 'ca-move' ] );
		expect( document.getElementById( 'p-associated-pages' ).closest( '.citizen-menu__card' ) ).not.toBeNull();
	} );

	it( 'moves the associated pages out of a cached bar without the tabs wrapper', () => {
		document.body.innerHTML = CACHED_BAR;
		const tools = createPageTools( { document, window: makeWindow( true ) } );

		tools.init();

		expect( document.getElementById( 'p-associated-pages' ).closest( '.citizen-menu__card' ) ).not.toBeNull();
	} );

	it( 'gives the displaced views the portlet chrome, without repeating its id', () => {
		const tools = createPageTools( { document, window: makeWindow( true ) } );

		tools.init();

		const shell = document.getElementById( 'ca-view' ).closest( '.citizen-menu' );
		expect( shell.id ).toBe( '' );
		expect( shell.getAttribute( 'role' ) ).toBe( 'group' );
		expect( shell.getAttribute( 'aria-label' ) ).toBe( 'Views' );
		expect( shell.querySelector( '.citizen-menu__heading' ).textContent.trim() ).toBe( 'Views' );
		expect( document.querySelectorAll( '#p-views' ) ).toHaveLength( 1 );
	} );

	it( 'puts everything back in its original order on the way to desktop', () => {
		const query = { matches: true, addEventListener: () => {} };
		const tools = createPageTools( {
			document,
			window: { matchMedia: () => query, MutationObserver: class {
				observe() {}
			} }
		} );
		tools.init();

		query.matches = false;
		tools.sync();

		expect( barIds() ).toEqual( [ 'p-views', 'p-associated-pages', 'citizen-page-more-dropdown' ] );
		const views = Array.from(
			document.querySelectorAll( '#p-views .citizen-menu__content-list > li' )
		).map( ( n ) => n.id );
		expect( views ).toEqual( [ 'ca-view', 'ca-ve-edit', 'ca-history' ] );
		expect( cardViewIds() ).toEqual( [ 'ca-move' ] );
	} );

	it( 'builds no shell when the dock has the only view', () => {
		document.getElementById( 'ca-view' ).remove();
		document.getElementById( 'ca-history' ).remove();
		const tools = createPageTools( { document, window: makeWindow( true ) } );

		tools.init();

		expect( card().querySelector( '.mw-portlet-views' ) ).toBeNull();
	} );

	it( 'sends a tab added after the split into the card, not the bar', async () => {
		// A real observer: the whole point of this path is that it fires on a
		// mutation the skin did not make.
		const tools = createPageTools( {
			document,
			window: { matchMedia: () => ( { matches: true, addEventListener: () => {} } ), MutationObserver }
		} );
		tools.init();

		// what mw.util.addPortletLink does, reduced to its effect
		const late = document.createElement( 'li' );
		late.id = 'ca-gadget';
		late.className = 'mw-list-item';
		late.innerHTML = '<a href="#"><span>Gadget tab</span></a>';
		document.querySelector( '#p-views .citizen-menu__content-list' ).appendChild( late );
		await new Promise( ( resolve ) => setTimeout( resolve, 0 ) );

		expect( document.getElementById( 'ca-gadget' ).closest( '.citizen-menu__card' ) ).not.toBeNull();
		const inBar = Array.from(
			document.querySelectorAll( '#p-views .citizen-menu__content-list > li' )
		).map( ( n ) => n.id );
		expect( inBar ).toEqual( [ 'ca-ve-edit' ] );
	} );

	it( 'sends a late tab that the dock has no button for into the card', async () => {
		const tools = createPageTools( {
			document,
			window: { matchMedia: () => ( { matches: true, addEventListener: () => {} } ), MutationObserver }
		} );
		tools.init();

		const late = document.createElement( 'li' );
		late.id = 'ca-edit';
		document.querySelector( '#p-views .citizen-menu__content-list' ).appendChild( late );
		await new Promise( ( resolve ) => setTimeout( resolve, 0 ) );

		expect( cardViewIds() ).toContain( 'ca-edit' );
	} );

	it( 'takes the button chrome off the rows it moves into the card', () => {
		const tools = createPageTools( { document, window: makeWindow( true ) } );

		tools.init();

		const moved = [ ...card().querySelectorAll( 'li > a' ) ]
			.filter( ( a ) => a.closest( 'li' ).id !== 'ca-move' );
		expect( moved.length ).toBeGreaterThan( 0 );
		moved.forEach( ( a ) => {
			expect( a.className ).not.toMatch( /cdx-button/ );
		} );
		// classes the decorator did not add are left alone
		expect( document.querySelector( '#ca-talk > a' ).classList.contains( 'new' ) ).toBe( true );
	} );

	it( 'leaves the button chrome on what stays in the bar', () => {
		const tools = createPageTools( { document, window: makeWindow( true ) } );

		tools.init();

		expect( document.querySelector( '#ca-ve-edit > a' ).className ).toMatch( /cdx-button/ );
	} );

	it( 'puts the button chrome back on the way to desktop', () => {
		const query = { matches: true, addEventListener: () => {} };
		const tools = createPageTools( {
			document,
			window: { matchMedia: () => query, MutationObserver: class {
				observe() {}
			} }
		} );
		const original = document.querySelector( '#ca-history > a' ).className;
		tools.init();

		query.matches = false;
		tools.sync();

		expect( document.querySelector( '#ca-history > a' ).className ).toBe( original );
		expect( document.querySelector( '#ca-talk > a' ).className ).toMatch( /^new / );
	} );

	it( 'survives a viewport with no matchMedia', () => {
		const tools = createPageTools( { document, window: {} } );

		expect( () => tools.init() ).not.toThrow();
		expect( barIds() ).toEqual( [ 'p-views', 'p-associated-pages', 'citizen-page-more-dropdown' ] );
	} );
} );
