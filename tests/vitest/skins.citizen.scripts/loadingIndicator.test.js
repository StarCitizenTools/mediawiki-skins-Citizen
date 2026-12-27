// @vitest-environment jsdom
/* global document */

const { createLoadingIndicator } = require( '../../../resources/skins.citizen.scripts/loadingIndicator.js' );

describe( 'createLoadingIndicator', () => {
	/**
	 * A window stand-in, so listeners do not leak between tests.
	 *
	 * @param {Object} options
	 * @param {string} options.displayMode
	 * @param {boolean} [options.hasNavigation]
	 * @return {EventTarget}
	 */
	function createWindow( { displayMode, hasNavigation = true } ) {
		return Object.assign( new EventTarget(), {
			matchMedia: ( query ) => ( { matches: query === `(display-mode: ${ displayMode })` } ),
			setTimeout: ( ...args ) => setTimeout( ...args ),
			clearTimeout: ( id ) => clearTimeout( id ),
			navigation: hasNavigation ? new EventTarget() : undefined
		} );
	}

	const isLoading = () => document.documentElement.classList.contains( 'citizen-loading' );

	beforeEach( () => {
		vi.useFakeTimers();
	} );

	afterEach( () => {
		vi.useRealTimers();
		document.documentElement.classList.remove( 'citizen-loading' );
	} );

	it( 'should stay hidden in a browser tab', () => {
		const window = createWindow( { displayMode: 'browser' } );
		createLoadingIndicator( { document, window } ).init();

		window.dispatchEvent( new Event( 'beforeunload' ) );

		expect( isLoading() ).toBe( false );
	} );

	it( 'should show in the installed app when a navigation starts', () => {
		const window = createWindow( { displayMode: 'standalone' } );
		createLoadingIndicator( { document, window } ).init();

		window.dispatchEvent( new Event( 'beforeunload' ) );

		expect( isLoading() ).toBe( true );
	} );

	it( 'should show after an open tab is moved into the installed app', () => {
		const window = createWindow( { displayMode: 'browser' } );
		createLoadingIndicator( { document, window } ).init();
		window.matchMedia = createWindow( { displayMode: 'standalone' } ).matchMedia;

		window.dispatchEvent( new Event( 'beforeunload' ) );

		expect( isLoading() ).toBe( true );
	} );

	it( 'should stay hidden after an app page is moved into a browser tab', () => {
		const window = createWindow( { displayMode: 'standalone' } );
		createLoadingIndicator( { document, window } ).init();
		window.matchMedia = createWindow( { displayMode: 'browser' } ).matchMedia;

		window.dispatchEvent( new Event( 'beforeunload' ) );

		expect( isLoading() ).toBe( false );
	} );

	it( 'should hide when the page is left', () => {
		const window = createWindow( { displayMode: 'standalone' } );
		createLoadingIndicator( { document, window } ).init();
		window.dispatchEvent( new Event( 'beforeunload' ) );

		window.dispatchEvent( new Event( 'pagehide' ) );

		expect( isLoading() ).toBe( false );
	} );

	it( 'should hide when the browser reports a canceled navigation', () => {
		const window = createWindow( { displayMode: 'standalone' } );
		createLoadingIndicator( { document, window } ).init();
		window.dispatchEvent( new Event( 'beforeunload' ) );

		window.navigation.dispatchEvent( new Event( 'navigateerror' ) );

		expect( isLoading() ).toBe( false );
	} );

	it( 'should hide after 10 seconds when no event reports the end', () => {
		const window = createWindow( { displayMode: 'standalone', hasNavigation: false } );
		createLoadingIndicator( { document, window } ).init();
		window.dispatchEvent( new Event( 'beforeunload' ) );

		vi.advanceTimersByTime( 9999 );
		const beforeLimit = isLoading();
		vi.advanceTimersByTime( 1 );

		expect( beforeLimit ).toBe( true );
		expect( isLoading() ).toBe( false );
	} );

	it( 'should restart the limit when another navigation starts', () => {
		const window = createWindow( { displayMode: 'standalone' } );
		createLoadingIndicator( { document, window } ).init();
		window.dispatchEvent( new Event( 'beforeunload' ) );
		vi.advanceTimersByTime( 6000 );

		window.dispatchEvent( new Event( 'beforeunload' ) );
		vi.advanceTimersByTime( 6000 );

		expect( isLoading() ).toBe( true );
	} );
} );
