// @vitest-environment jsdom

const { createSiteColumn, FEATURE } = require( '../../../resources/skins.citizen.scripts/siteColumn.js' );
const { DROPDOWN_PERSISTENT_CLASS: PERSISTENT_CLASS } = require( '../../../resources/skins.citizen.scripts/dropdown.js' );

const SITE_COLUMN = `
<div class="citizen-site-column citizen-header__item citizen-dropdown">
	<details class="citizen-dropdown-details">
		<summary class="citizen-dropdown-summary">Main menu</summary>
	</details>
	<div id="citizen-site-column__card" class="citizen-site-column__card citizen-menu__card">
		<div class="citizen-site-column__footer">
			<details class="citizen-siteStats">
				<summary class="citizen-siteStats__summary">1.2K articles</summary>
				<ul class="citizen-siteStats__list"><li>1,284 articles</li></ul>
			</details>
		</div>
	</div>
</div>`;

describe( 'createSiteColumn', () => {
	let query;
	let saved;
	let clientPrefs;
	let win;

	function details() {
		return document.querySelector( '.citizen-site-column .citizen-dropdown-details' );
	}

	function summary() {
		return document.querySelector( '.citizen-site-column .citizen-dropdown-summary' );
	}

	function setup( { matches, value, html = SITE_COLUMN } ) {
		document.body.innerHTML = html;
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
		createSiteColumn( { document, window: win, clientPrefs } ).init();
	}

	function crossBreakpoint( matches ) {
		query.matches = matches;
		query.listeners.forEach( ( listener ) => listener() );
	}

	function clickSummary() {
		const event = new MouseEvent( 'click', { bubbles: true, cancelable: true } );
		summary().dispatchEvent( event );
		return event;
	}

	afterEach( () => {
		document.body.innerHTML = '';
		vi.restoreAllMocks();
	} );

	it( 'docks on load when the menu was saved as open on a wide window', () => {
		setup( { matches: true, value: '1' } );

		expect( details().open ).toBe( true );
		expect( details().classList.contains( PERSISTENT_CLASS ) ).toBe( true );
	} );

	it( 'stays closed on load when the menu was saved as closed', () => {
		setup( { matches: true, value: '0' } );

		expect( details().open ).toBe( false );
		expect( details().classList.contains( PERSISTENT_CLASS ) ).toBe( false );
	} );

	it( 'ignores the saved state below the breakpoint', () => {
		setup( { matches: false, value: '1' } );

		expect( details().open ).toBe( false );
		expect( details().classList.contains( PERSISTENT_CLASS ) ).toBe( false );
	} );

	it( 'docks and saves the menu when the button is pressed on a wide window', () => {
		setup( { matches: true, value: '0' } );

		const event = clickSummary();

		expect( event.defaultPrevented ).toBe( true );
		expect( clientPrefs.set ).toHaveBeenCalledWith( FEATURE, '1' );
		expect( details().open ).toBe( true );
		expect( details().classList.contains( PERSISTENT_CLASS ) ).toBe( true );
	} );

	it( 'closes and saves a docked menu when the button is pressed again', () => {
		setup( { matches: true, value: '1' } );

		clickSummary();

		expect( clientPrefs.set ).toHaveBeenCalledWith( FEATURE, '0' );
		expect( details().open ).toBe( false );
		expect( details().classList.contains( PERSISTENT_CLASS ) ).toBe( false );
	} );

	it( 'leaves the button as a plain toggle below the breakpoint', () => {
		setup( { matches: false, value: '0' } );

		const event = clickSummary();

		expect( event.defaultPrevented ).toBe( false );
		expect( clientPrefs.set ).not.toHaveBeenCalled();
	} );

	it( 'closes the docked menu when the window narrows, and docks it again when it widens', () => {
		setup( { matches: true, value: '1' } );

		crossBreakpoint( false );
		const narrowOpen = details().open;
		const narrowPersistent = details().classList.contains( PERSISTENT_CLASS );
		crossBreakpoint( true );

		expect( narrowOpen ).toBe( false );
		expect( narrowPersistent ).toBe( false );
		expect( details().open ).toBe( true );
		expect( details().classList.contains( PERSISTENT_CLASS ) ).toBe( true );
	} );

	it( 'docks the menu when its button was pressed before the script ran', () => {
		setup( {
			matches: true,
			value: '0',
			html: SITE_COLUMN.replace( '<details class="citizen-dropdown-details">', '<details class="citizen-dropdown-details" open>' )
		} );

		expect( clientPrefs.set ).toHaveBeenCalledWith( FEATURE, '1' );
		expect( details().open ).toBe( true );
		expect( details().classList.contains( PERSISTENT_CLASS ) ).toBe( true );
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
		expect( details().open ).toBe( false );
		expect( details().classList.contains( PERSISTENT_CLASS ) ).toBe( false );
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
