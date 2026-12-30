// @vitest-environment jsdom

const { createTooltips } = require( '../../../resources/skins.citizen.scripts/tooltips.js' );
const { stubPopovers } = require( '../mocks/popovers.js' );

const FIXTURE = `
<button id="menu" class="cdx-button--icon-only" title="Main menu"><span id="icon"></span></button>
<button id="open" class="cdx-button--icon-only cdx-button--is-active" title="Personal menu"></button>
<button id="search" class="cdx-button--icon-only" title="Search [/]"><span>Search</span></button>
<a id="edit" class="cdx-button--icon-only" title="Edit section: Plan [draft]"><span>Edit</span></a>
<button id="labelled" title="Edit this page">Edit</button>
<nav class="citizen-page-actions__tabs"><a id="tab" class="citizen-page-actions__icon-tab" title="Past revisions"><span>History</span></a></nav>
<div class="citizen-menu__card"><a id="row" class="citizen-page-actions__icon-tab" title="Past revisions"><span>History</span></a></div>`;

describe( 'createTooltips', () => {
	let restorePopovers;
	let listeners;
	let canAnchor;

	const get = ( id ) => document.getElementById( id );
	const shown = () => {
		const tooltip = document.querySelector( '.citizen-tooltip' );
		return tooltip.matches( ':popover-open' ) ? tooltip.textContent : null;
	};

	function point( id, pointerType = 'mouse' ) {
		get( id ).dispatchEvent(
			Object.assign( new Event( 'pointerover', { bubbles: true } ), { pointerType } )
		);
	}

	function rest( id, pointerType ) {
		point( id, pointerType );
		vi.advanceTimersByTime( 1000 );
	}

	beforeEach( () => {
		vi.useFakeTimers();
		restorePopovers = stubPopovers( window );
		document.body.innerHTML = FIXTURE;
		listeners = new AbortController();
		const { addEventListener } = document;
		vi.spyOn( document, 'addEventListener' ).mockImplementation( ( type, listener ) => {
			addEventListener.call( document, type, listener, { signal: listeners.signal } );
		} );
		canAnchor = true;
		window.CSS = { supports: () => canAnchor };
		createTooltips( { document, window } ).init();
	} );

	afterEach( () => {
		listeners.abort();
		vi.restoreAllMocks();
		vi.useRealTimers();
		restorePopovers();
		delete window.CSS;
	} );

	it( 'shows the title once the pointer rests on the button, in place of the browser', () => {
		point( 'icon' );
		const atOnce = shown();
		vi.advanceTimersByTime( 1000 );

		expect( atOnce ).toBe( null );
		expect( shown() ).toBe( 'Main menu' );
		expect( get( 'menu' ).title ).toBe( '' );
	} );

	it( 'shows the title of an icon-only page tab, but not once the tab is a row in a menu', () => {
		rest( 'tab' );
		const forTab = shown();
		rest( 'row' );

		expect( forTab ).toBe( 'Past revisions' );
		expect( shown() ).toBe( null );
	} );

	it( 'shows a shortcut in the title as a key, only for the button that has one', () => {
		const key = document.querySelector( '.citizen-tooltip kbd' );
		rest( 'search' );
		const forSearch = [ shown(), key.textContent ];
		rest( 'menu' );

		expect( forSearch ).toEqual( [ 'Search/', '/' ] );
		expect( key.textContent ).toBe( '' );
		expect( get( 'search' ).title ).toBe( 'Search [/]' );
	} );

	it( 'shows other text in brackets as it is', () => {
		rest( 'edit' );

		expect( shown() ).toBe( 'Edit section: Plan [draft]' );
		expect( document.querySelector( '.citizen-tooltip kbd' ).textContent ).toBe( '' );
	} );

	it.each( [ [ 'hides', 1000 ], [ 'shows nothing later', 100 ] ] )( '%s when the pointer leaves the window', ( _, delay ) => {
		point( 'menu' );
		vi.advanceTimersByTime( delay );

		document.documentElement.dispatchEvent( new Event( 'pointerleave' ) );
		vi.advanceTimersByTime( 1000 );

		expect( shown() ).toBe( null );
	} );

	it( 'gives the title back when the pointer leaves', () => {
		rest( 'menu' );

		point( 'labelled' );

		expect( shown() ).toBe( null );
		expect( get( 'menu' ).title ).toBe( 'Main menu' );
	} );

	it( 'keeps a title that another script set meanwhile', () => {
		rest( 'menu' );
		get( 'menu' ).title = 'Close menu';

		point( 'labelled' );

		expect( get( 'menu' ).title ).toBe( 'Close menu' );
	} );

	it.each( [
		[ 'a button with a visible label', 'labelled', 'mouse' ],
		[ 'a button whose menu is open', 'open', 'mouse' ],
		[ 'a touch', 'menu', 'touch' ]
	] )( 'shows nothing for %s', ( _, id, pointerType ) => {
		rest( id, pointerType );

		expect( shown() ).toBe( null );
	} );

	it( 'shows the title at once on keyboard focus, and leaves it to screen readers', () => {
		get( 'menu' ).focus();

		expect( shown() ).toBe( 'Main menu' );
		expect( get( 'menu' ).title ).toBe( 'Main menu' );
	} );

	it( 'keeps the tooltip of the focused button when the page scrolls under the pointer', () => {
		get( 'menu' ).focus();

		point( 'labelled' );

		expect( shown() ).toBe( 'Main menu' );
	} );

	it( 'takes the place of the browser when the pointer comes to the focused button', () => {
		get( 'menu' ).focus();

		point( 'icon' );

		expect( shown() ).toBe( 'Main menu' );
		expect( get( 'menu' ).title ).toBe( '' );
	} );

	it.each( [ 'focusout', 'pointerdown', 'keydown' ] )( 'hides on %s', ( type ) => {
		rest( 'menu' );

		get( 'menu' ).dispatchEvent( new Event( type, { bubbles: true } ) );

		expect( shown() ).toBe( null );
	} );

	it( 'shows nothing when the button is pressed before the delay is over', () => {
		point( 'menu' );
		get( 'menu' ).dispatchEvent( new Event( 'pointerdown', { bubbles: true } ) );
		vi.advanceTimersByTime( 1000 );

		expect( shown() ).toBe( null );
	} );

	it( 'leaves the titles to a browser that cannot place the tooltip', () => {
		listeners.abort();
		document.body.innerHTML = FIXTURE;
		canAnchor = false;

		createTooltips( { document, window } ).init();
		get( 'menu' ).focus();

		expect( document.querySelector( '.citizen-tooltip' ) ).toBe( null );
		expect( get( 'menu' ).title ).toBe( 'Main menu' );
	} );
} );
