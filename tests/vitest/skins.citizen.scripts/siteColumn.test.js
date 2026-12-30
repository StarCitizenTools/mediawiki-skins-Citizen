// @vitest-environment jsdom

const { createSiteColumn, FEATURE } = require( '../../../resources/skins.citizen.scripts/siteColumn.js' );
const { stubPopovers } = require( '../mocks/popovers.js' );

const SITE_COLUMN = `
<div class="citizen-site-column citizen-header__item citizen-dropdown">
	<button popovertarget="citizen-site-column__card">Main menu</button>
	<div id="citizen-site-column__card" class="citizen-site-column__card citizen-menu__card" popover>
		<ul id="statistics" popover></ul>
	</div>
</div>`;

describe( 'createSiteColumn', () => {
	let query;
	let saved;
	let clientPrefs;
	let win;

	let onUndock;
	let restorePopovers;

	const card = () => document.getElementById( 'citizen-site-column__card' );
	const button = () => document.querySelector( '.citizen-site-column > button' );

	/**
	 * @return {string} What the menu button does, and shows
	 */
	function state() {
		const isExpanded = button().getAttribute( 'aria-expanded' );
		if ( button().getAttribute( 'popovertarget' ) === card().id && isExpanded === null ) {
			return 'popover';
		}
		const isActive = button().classList.contains( 'cdx-button--is-active' );
		return !button().hasAttribute( 'popovertarget' ) && !card().matches( ':popover-open' ) &&
			isExpanded === String( isActive ) && ( isActive ? 'docked' : 'undocked' );
	}

	function setup( { matches, value, isOpen = false } ) {
		document.body.innerHTML = SITE_COLUMN;
		if ( isOpen ) {
			card().showPopover();
		}
		saved = value;
		query = {
			matches,
			listeners: [],
			addEventListener( type, listener ) {
				this.listeners.push( listener );
			}
		};
		clientPrefs = {
			get: vi.fn( () => saved ),
			set: vi.fn( ( feature, next ) => {
				saved = next;
				return true;
			} )
		};
		win = {
			matchMedia: vi.fn().mockReturnValue( query ),
			addEventListener: vi.fn(),
			removeEventListener: vi.fn()
		};
		onUndock = vi.fn();
		createSiteColumn( { document, window: win, clientPrefs, onUndock } ).init();
	}

	function crossBreakpoint( matches ) {
		query.matches = matches;
		query.listeners.forEach( ( listener ) => listener() );
	}

	beforeEach( () => {
		restorePopovers = stubPopovers( window );
	} );

	afterEach( () => {
		restorePopovers();
		document.body.innerHTML = '';
		vi.restoreAllMocks();
	} );

	it( 'docks on load when the menu was saved as open on a wide window', () => {
		setup( { matches: true, value: '1' } );

		expect( state() ).toBe( 'docked' );
	} );

	it( 'stays closed on load when the menu was saved as closed', () => {
		setup( { matches: true, value: '0' } );

		expect( state() ).toBe( 'undocked' );
	} );

	it( 'leaves the menu a popover below the breakpoint, whatever was saved', () => {
		setup( { matches: false, value: '1' } );

		expect( state() ).toBe( 'popover' );
		expect( onUndock ).not.toHaveBeenCalled();
	} );

	it( 'keeps the button active when the menu is already open below the breakpoint', () => {
		setup( { matches: false, value: '0', isOpen: true } );

		expect( button().classList.contains( 'cdx-button--is-active' ) ).toBe( true );
	} );

	it( 'docks and saves the menu when the button is pressed on a wide window', () => {
		setup( { matches: true, value: '0' } );

		button().click();

		expect( clientPrefs.set ).toHaveBeenCalledWith( FEATURE, '1' );
		expect( state() ).toBe( 'docked' );
		expect( onUndock ).not.toHaveBeenCalled();
	} );

	it( 'closes and saves a docked menu when the button is pressed again', () => {
		setup( { matches: true, value: '1' } );

		button().click();

		expect( clientPrefs.set ).toHaveBeenCalledWith( FEATURE, '0' );
		expect( state() ).toBe( 'undocked' );
		expect( onUndock ).toHaveBeenCalled();
	} );

	it( 'closes the statistics when the docked column is hidden', () => {
		setup( { matches: true, value: '1' } );
		document.getElementById( 'statistics' ).showPopover();

		crossBreakpoint( false );

		expect( document.getElementById( 'statistics' ).matches( ':popover-open' ) ).toBe( false );
	} );

	it( 'saves nothing when the button is pressed below the breakpoint', () => {
		setup( { matches: false, value: '0' } );

		button().click();

		expect( clientPrefs.set ).not.toHaveBeenCalled();
	} );

	it( 'becomes a popover when the window narrows, and docks again when it widens', () => {
		setup( { matches: true, value: '1' } );

		crossBreakpoint( false );
		const narrow = state();
		crossBreakpoint( true );

		expect( narrow ).toBe( 'popover' );
		expect( onUndock ).toHaveBeenCalledOnce();
		expect( state() ).toBe( 'docked' );
	} );

	it( 'docks the menu when its button was pressed before the script ran', () => {
		setup( { matches: true, value: '0', isOpen: true } );

		expect( clientPrefs.set ).toHaveBeenCalledWith( FEATURE, '1' );
		expect( state() ).toBe( 'docked' );
	} );

	function pageshow( persisted ) {
		const listener = win.addEventListener.mock.calls
			.find( ( call ) => call[ 0 ] === 'pageshow' )[ 1 ];
		listener( { persisted } );
	}

	it( 'takes the saved choice again on a page restored from the back-forward cache', () => {
		setup( { matches: true, value: '1' } );
		// Another page undocked the column since this one was left.
		win.clientPrefs = vi.fn( () => {
			saved = '0';
		} );

		pageshow( true );

		expect( win.clientPrefs ).toHaveBeenCalledWith( [ FEATURE ] );
		expect( state() ).toBe( 'undocked' );
	} );

	it( 'leaves a freshly loaded page to the inline script', () => {
		setup( { matches: true, value: '1' } );
		win.clientPrefs = vi.fn();

		pageshow( false );

		expect( win.clientPrefs ).not.toHaveBeenCalled();
	} );

	it( 'does nothing when the page has no site column', () => {
		document.body.innerHTML = '';
		const prefs = { get: vi.fn(), set: vi.fn() };
		const bareWindow = { matchMedia: vi.fn(), addEventListener: vi.fn() };

		createSiteColumn( { document, window: bareWindow, clientPrefs: prefs } ).init();

		expect( bareWindow.matchMedia ).not.toHaveBeenCalled();
		expect( prefs.get ).not.toHaveBeenCalled();
	} );
} );
