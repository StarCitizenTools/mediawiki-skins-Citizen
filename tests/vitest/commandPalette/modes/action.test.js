// @vitest-environment jsdom

const mw = require( '../../mocks/mw.js' );
globalThis.mw = mw;

const createActionCommand = require(
	'../../../../resources/skins.citizen.commandPalette/modes/action.js'
);

describe( 'action mode', () => {
	let mode;
	let documentRef;

	beforeEach( () => {
		documentRef = {
			getElementById: vi.fn( () => null )
		};

		mode = createActionCommand( documentRef, [] );
	} );

	describe( 'mode definition', () => {
		it( 'should have correct id and triggers', () => {
			expect( mode.id ).toBe( 'action' );
			expect( mode.triggers ).toEqual( [ '/action:', '>' ] );
		} );

		it( 'should return navigate action for items with url', async () => {
			const result = await mode.onResultSelect( { url: '/wiki/Special:RecentChanges' } );

			expect( result ).toEqual( { action: 'navigate', payload: '/wiki/Special:RecentChanges' } );
		} );

		it( 'should return none action for items without url', async () => {
			const result = await mode.onResultSelect( {} );

			expect( result ).toEqual( { action: 'none' } );
		} );
	} );

	describe( 'special pages via getResults', () => {
		it( 'should list a page that has no alias under its canonical name', async () => {
			mode = createActionCommand( documentRef, [ 'Pinyinconvert' ] );

			const results = await mode.getResults( '' );

			expect( results ).toHaveLength( 1 );
			expect( results[ 0 ] ).toMatchObject( {
				label: 'Pinyinconvert',
				url: '/wiki/Special:Pinyinconvert'
			} );
		} );

		it( 'should label a page with its alias, replacing underscores with spaces', async () => {
			mode = createActionCommand( documentRef, [ [ 'Recentchanges', 'Recent_changes' ] ] );

			const results = await mode.getResults( '' );

			expect( results[ 0 ].label ).toBe( 'Recent changes' );
		} );

		it( 'should link a page by its local name, which its other names redirect to', async () => {
			mode = createActionCommand( documentRef, [ [ 'Listfiles', 'ListFiles', 'ImageList' ] ] );

			const results = await mode.getResults( '' );

			expect( results[ 0 ].url ).toBe( '/wiki/Special:ListFiles' );
		} );

		it( 'should sort special pages by label', async () => {
			mode = createActionCommand( documentRef, [
				'Watchlist',
				[ 'Allpages', 'All_pages' ],
				'Log'
			] );

			const results = await mode.getResults( '' );

			expect( results.map( ( r ) => r.label ) ).toEqual( [ 'All pages', 'Log', 'Watchlist' ] );
		} );

		it( 'should adapt special page items with correct shape', async () => {
			mode = createActionCommand( documentRef, [ [ 'Recentchanges', 'RecentChanges' ] ] );

			const results = await mode.getResults( '' );

			expect( results[ 0 ] ).toMatchObject( {
				id: 'special-recentchanges',
				type: 'special-page',
				label: 'RecentChanges',
				url: '/wiki/Special:RecentChanges',
				value: '/action:Recentchanges',
				highlightQuery: true
			} );
		} );
	} );

	describe( 'fetchMenuItems via getResults', () => {
		// A menu link as the skin renders it. The hint is what keyhints.js adds.
		const HINT = '<span class="citizen-keyboard-hint-keys" aria-hidden="true"><kbd class="citizen-keyboard-hint-key">⌃</kbd><kbd class="citizen-keyboard-hint-key">e</kbd></span>';
		const ICON = '<span class="citizen-ui-icon mw-ui-icon-edit mw-ui-icon-wikimedia-edit"></span>';
		const EDIT_ITEM = `<li id="ca-edit"><a href="/wiki/edit" title="Edit this page [e]" accesskey="e">${ ICON }<span>Edit</span></a></li>`;

		function renderViews( items ) {
			document.body.innerHTML = `
				<div id="p-views" class="citizen-menu">
					<div class="citizen-menu__heading">Views</div>
					<div class="citizen-menu__content">
						<ul class="citizen-menu__content-list">${ items }</ul>
					</div>
				</div>`;
		}

		beforeEach( () => {
			mode = createActionCommand( document, [] );
		} );

		it( 'should extract menu items from portlets', async () => {
			renderViews( EDIT_ITEM );

			const results = await mode.getResults( '' );

			expect( results ).toHaveLength( 1 );
			expect( results[ 0 ] ).toMatchObject( {
				type: 'menu-item',
				id: 'ca-edit-command-palette-item',
				label: 'Edit',
				url: '/wiki/edit'
			} );
		} );

		it( 'should label a link by its text, not by the key hint before it', async () => {
			renderViews( `<li id="ca-edit"><a href="/wiki/edit" accesskey="e">${ HINT }${ ICON }<span>Edit</span></a></li>` );

			const results = await mode.getResults( '' );

			expect( results.map( ( r ) => r.label ) ).toEqual( [ 'Edit' ] );
		} );

		it( 'should carry the portlet heading as the item metadata', async () => {
			renderViews( EDIT_ITEM );

			const results = await mode.getResults( '' );

			expect( results[ 0 ].metadata ).toEqual( [ { label: 'Views' } ] );
		} );

		it( 'should omit metadata when the portlet has no heading', async () => {
			renderViews( EDIT_ITEM );
			document.querySelector( '.citizen-menu__heading' ).remove();

			const results = await mode.getResults( '' );

			expect( results[ 0 ].metadata ).toBeUndefined();
		} );

		it( 'should list the account links from the user info', async () => {
			document.body.innerHTML = `
				<div id="citizen-user-account" class="citizen-userInfo-account">
					<ul><li id="pt-login"><a href="/wiki/Special:UserLogin"><span>Log in</span></a></li></ul>
				</div>`;

			const results = await mode.getResults( '' );

			expect( results ).toHaveLength( 1 );
			expect( results[ 0 ] ).toMatchObject( {
				type: 'menu-item',
				id: 'pt-login-command-palette-item',
				label: 'Log in',
				searchName: 'login'
			} );
		} );

		it( 'should deduplicate menu items by URL', async () => {
			renderViews( `${ EDIT_ITEM }<li id="ca-edit-dup"><a href="/wiki/edit"><span>Edit Again</span></a></li>` );

			const results = await mode.getResults( '' );

			expect( results.map( ( r ) => r.label ) ).toEqual( [ 'Edit' ] );
		} );

		it( 'should strip keyboard shortcut hints from title attribute', async () => {
			renderViews( EDIT_ITEM );

			const results = await mode.getResults( '' );

			expect( results[ 0 ].description ).toBe( 'Edit this page' );
		} );

		it( 'should skip links without a label element', async () => {
			renderViews( `<li id="ca-icon-only"><a href="/wiki/icon-only" accesskey="i">${ HINT }${ ICON }</a></li>${ EDIT_ITEM }` );

			const results = await mode.getResults( '' );

			expect( results.map( ( r ) => r.label ) ).toEqual( [ 'Edit' ] );
		} );

		it( 'should cache menu items across calls', async () => {
			renderViews( EDIT_ITEM );
			const getElementById = vi.spyOn( document, 'getElementById' );

			await mode.getResults( '' );
			await mode.getResults( '' );

			expect( getElementById ).toHaveBeenCalledTimes( 6 );
			getElementById.mockRestore();
		} );
	} );

	describe( 'filtering', () => {
		it( 'should filter results by label match', async () => {
			mode = createActionCommand( documentRef, [
				[ 'Recentchanges', 'Recent_changes' ],
				[ 'Allpages', 'All_pages' ],
				'Log'
			] );

			const results = await mode.getResults( 'log' );

			expect( results ).toHaveLength( 1 );
			expect( results[ 0 ].label ).toBe( 'Log' );
		} );

		it( 'should match the canonical name when the label is localized', async () => {
			mode = createActionCommand( documentRef, [
				[ 'Recentchanges', '最近更改' ],
				[ 'Allpages', '所有页面' ]
			] );

			const results = await mode.getResults( 'recentchanges' );

			expect( results.map( ( r ) => r.label ) ).toEqual( [ '最近更改' ] );
		} );

		it( 'should return all items when subQuery is empty', async () => {
			mode = createActionCommand( documentRef, [ 'A', 'B' ] );

			const results = await mode.getResults( '' );

			expect( results ).toHaveLength( 2 );
		} );
	} );
} );
