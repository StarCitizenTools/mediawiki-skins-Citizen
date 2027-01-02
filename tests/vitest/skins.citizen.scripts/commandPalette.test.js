// @vitest-environment jsdom

const mw = require( '../mocks/mw.js' );
const { createCommandPalette } = require( '../../../resources/skins.citizen.scripts/commandPalette.js' );
const { stubPopovers } = require( '../mocks/popovers.js' );

const FIXTURE = `
<button id="citizen-search-button" popovertarget="citizen-search__card">Search</button>
<div id="citizen-search__card" class="citizen-menu__card" popover></div>
<div id="menu" class="citizen-menu__card" popover></div>
`;

describe( 'createCommandPalette', () => {
	let resolveLoad;
	let rejectLoad;
	let mockOpen;
	let mockFocus;
	let mockClose;
	let mockInitApp;
	let restorePopovers;

	const searchButton = () => document.getElementById( 'citizen-search-button' );
	const isShownOpen = () => searchButton().getAttribute( 'aria-expanded' ) === 'true' &&
		searchButton().classList.contains( 'cdx-button--is-active' );

	beforeEach( () => {
		restorePopovers = stubPopovers( window );
		document.body.innerHTML = FIXTURE;
		mw.loader.load.mockClear();
		mw.loader.using.mockReset();

		mockOpen = vi.fn();
		mockClose = vi.fn();
		mockFocus = vi.fn();
		mockInitApp = vi.fn().mockReturnValue( {
			open: mockOpen,
			focus: mockFocus,
			close: mockClose
		} );
		// `mw.loader.using` resolves with a `req` function that returns the
		// loaded module's exports. Mirrors the real MediaWiki API contract
		// and matches the SMW-mode-load pattern in palette init.js.
		const req = vi.fn().mockReturnValue( { initApp: mockInitApp } );
		const usingPromise = new Promise( ( resolve, reject ) => {
			resolveLoad = () => resolve( req );
			rejectLoad = reject;
		} );
		mw.loader.using.mockReturnValue( usingPromise );

		mw.notify = vi.fn();
	} );

	afterEach( () => {
		restorePopovers();
		vi.useRealTimers();
		document.body.innerHTML = '';
	} );

	it( 'triggerOpen from idle calls mw.loader.using and shows the button as open', () => {
		const cp = createCommandPalette( { document, mw } );
		cp.init();

		cp.triggerOpen();

		expect( mw.loader.using ).toHaveBeenCalledWith( 'skins.citizen.commandPalette' );
		expect( isShownOpen() ).toBe( true );
	} );

	it( 'on resolve, creates an overlay, mounts the palette, and opens it', async () => {
		const cp = createCommandPalette( { document, mw } );
		cp.init();
		cp.triggerOpen();

		resolveLoad();
		await new Promise( ( r ) => setTimeout( r, 0 ) );

		const overlay = document.getElementById( 'citizen-command-palette-overlay' );
		expect( overlay ).not.toBeNull();
		// Exact match: initApp only reads `onClose`; prefill is delivered
		// via `open()` and must not creep back into the mount options.
		expect( mockInitApp ).toHaveBeenCalledWith( overlay, {
			onClose: expect.any( Function )
		} );
		expect( mockOpen ).toHaveBeenCalledWith( null );
	} );

	it( 'forwards prefill text from triggerOpen through to palette.open', async () => {
		const cp = createCommandPalette( { document, mw } );
		cp.init();
		cp.triggerOpen( 'hello world' );

		resolveLoad();
		await new Promise( ( r ) => setTimeout( r, 0 ) );

		expect( mockOpen ).toHaveBeenCalledWith( 'hello world' );
	} );

	it( 'on reject, surfaces an mw.notify toast and shows the button as closed', async () => {
		const cp = createCommandPalette( { document, mw } );
		cp.init();
		cp.triggerOpen();

		rejectLoad( new Error( 'load failed' ) );
		await new Promise( ( r ) => setTimeout( r, 0 ) );

		expect( isShownOpen() ).toBe( false );
		expect( mw.notify ).toHaveBeenCalledWith(
			expect.any( String ),
			expect.objectContaining( { type: 'error' } )
		);
	} );

	it( 'times out after 10s and surfaces an mw.notify toast', async () => {
		vi.useFakeTimers();
		const cp = createCommandPalette( { document, mw } );
		cp.init();
		cp.triggerOpen();

		await vi.advanceTimersByTimeAsync( 10001 );

		expect( mw.notify ).toHaveBeenCalledWith(
			expect.any( String ),
			expect.objectContaining( { type: 'error' } )
		);
	} );

	it( 'on close from inside Vue, shows the button as closed without snapping the wrapper to display:none', async () => {
		const cp = createCommandPalette( { document, mw } );
		cp.init();
		cp.triggerOpen();
		resolveLoad();
		await new Promise( ( r ) => setTimeout( r, 0 ) );

		expect( isShownOpen() ).toBe( true );

		// Simulate Vue's close path firing the onClose callback.
		const onCloseArg = mockInitApp.mock.calls[ 0 ][ 1 ].onClose;
		onCloseArg();

		const overlay = document.getElementById( 'citizen-command-palette-overlay' );
		expect( isShownOpen() ).toBe( false );
		// Wrapper stays unhidden so Vue's <Transition> leave animation
		// can play to completion before the inner DOM is removed by v-if.
		expect( overlay.hidden ).toBe( false );
	} );

	it( 're-trigger after mounted skips the loader and calls paletteApp.open', async () => {
		const cp = createCommandPalette( { document, mw } );
		cp.init();
		cp.triggerOpen();
		resolveLoad();
		await new Promise( ( r ) => setTimeout( r, 0 ) );

		// Simulate Vue's close path.
		mockInitApp.mock.calls[ 0 ][ 1 ].onClose();

		mw.loader.using.mockClear();
		cp.triggerOpen( 'second' );

		expect( mw.loader.using ).not.toHaveBeenCalled();
		expect( mockOpen ).toHaveBeenCalledWith( 'second' );
	} );

	it( 'a repeat trigger on an open palette restores focus without resetting it', async () => {
		const cp = createCommandPalette( { document, mw } );
		cp.init();
		cp.triggerOpen();
		resolveLoad();
		await new Promise( ( r ) => setTimeout( r, 0 ) );
		mockOpen.mockClear();

		cp.triggerOpen();

		expect( mockOpen ).not.toHaveBeenCalled();
		expect( mockFocus ).toHaveBeenCalled();
	} );

	it( 'a repeat trigger carrying a prefill still replaces the query', async () => {
		const cp = createCommandPalette( { document, mw } );
		cp.init();
		cp.triggerOpen();
		resolveLoad();
		await new Promise( ( r ) => setTimeout( r, 0 ) );
		mockOpen.mockClear();

		cp.triggerOpen( 'Ship:' );

		expect( mockOpen ).toHaveBeenCalledWith( 'Ship:' );
		expect( mockFocus ).not.toHaveBeenCalled();
	} );

	it( 'closing returns focus to the search trigger when nothing had it', async () => {
		const cp = createCommandPalette( { document, mw } );
		cp.init();
		cp.triggerOpen();
		resolveLoad();
		await new Promise( ( r ) => setTimeout( r, 0 ) );
		document.body.focus();

		mockInitApp.mock.calls[ 0 ][ 1 ].onClose();

		expect( document.activeElement.id ).toBe( 'citizen-search-button' );
	} );

	it.each( [
		[ 'the element that had it before opening', '<a id="target" href="#">link</a>', 'target' ],
		[ 'the search trigger when that element is gone', '<a id="target" href="#" data-remove>link</a>', 'citizen-search-button' ]
	] )( 'closing returns focus to %s', async ( _name, html, expected ) => {
		document.body.insertAdjacentHTML( 'beforeend', html );
		const target = document.getElementById( 'target' );
		const cp = createCommandPalette( { document, mw } );
		cp.init();
		target.focus();
		cp.triggerOpen();
		resolveLoad();
		await new Promise( ( r ) => setTimeout( r, 0 ) );
		target.blur();
		if ( target.hasAttribute( 'data-remove' ) ) {
			target.remove();
		}

		mockInitApp.mock.calls[ 0 ][ 1 ].onClose();

		expect( document.activeElement.id ).toBe( expected );
	} );

	it( 'a repeat trigger on an open palette keeps the original focus target', async () => {
		document.body.insertAdjacentHTML( 'beforeend', '<a id="target" href="#">link</a><input id="inside">' );
		const cp = createCommandPalette( { document, mw } );
		cp.init();
		document.getElementById( 'target' ).focus();
		cp.triggerOpen();
		resolveLoad();
		await new Promise( ( r ) => setTimeout( r, 0 ) );
		document.getElementById( 'inside' ).focus();
		cp.triggerOpen( 'Ship:' );

		mockInitApp.mock.calls[ 0 ][ 1 ].onClose();

		expect( document.activeElement.id ).toBe( 'target' );
	} );

	it( 'cp.close() from mounted state delegates to paletteApp.close', async () => {
		const cp = createCommandPalette( { document, mw } );
		cp.init();
		cp.triggerOpen();
		resolveLoad();
		await new Promise( ( r ) => setTimeout( r, 0 ) );

		cp.close();

		expect( mockClose ).toHaveBeenCalled();
	} );

	it( 'Esc during loading marks the trigger cancelled, mounts silently on resolve', async () => {
		const cp = createCommandPalette( { document, mw } );
		cp.init();
		cp.triggerOpen();

		expect( isShownOpen() ).toBe( true );

		document.dispatchEvent( new KeyboardEvent( 'keydown', { key: 'Escape' } ) );
		expect( isShownOpen() ).toBe( false );

		// Bundle keeps loading; on resolve the palette mounts but does
		// not auto-open. Subsequent triggerOpen reuses the mounted instance.
		resolveLoad();
		await new Promise( ( r ) => setTimeout( r, 0 ) );

		expect( mockInitApp ).toHaveBeenCalled();
		expect( mockOpen ).not.toHaveBeenCalled();

		// Re-trigger after cancellation: this time it actually opens.
		cp.triggerOpen( 'after-cancel' );
		expect( mockOpen ).toHaveBeenCalledWith( 'after-cancel' );
	} );

	it( 'Esc during loading suppresses the failure toast if load later rejects', async () => {
		const cp = createCommandPalette( { document, mw } );
		cp.init();
		cp.triggerOpen();

		document.dispatchEvent( new KeyboardEvent( 'keydown', { key: 'Escape' } ) );

		rejectLoad( new Error( 'load failed' ) );
		await new Promise( ( r ) => setTimeout( r, 0 ) );

		// User already dismissed — no surprise toast.
		expect( mw.notify ).not.toHaveBeenCalled();
	} );

	it( 'hover on the button starts the module load via intent prefetch', () => {
		const cp = createCommandPalette( { document, mw } );
		cp.init();

		const button = searchButton();
		button.dispatchEvent( new Event( 'pointerenter' ) );

		expect( mw.loader.using ).toHaveBeenCalledWith( 'skins.citizen.commandPalette' );
	} );

	it( 'hover prefetch mounts the palette at idle without opening it', async () => {
		const cp = createCommandPalette( { document, mw } );
		cp.init();

		const button = searchButton();
		button.dispatchEvent( new Event( 'pointerenter' ) );
		resolveLoad();
		await new Promise( ( r ) => setTimeout( r, 0 ) );

		// Shared mock runs the idle callback immediately.
		expect( mockInitApp ).toHaveBeenCalled();
		expect( mockOpen ).not.toHaveBeenCalled();
		expect( isShownOpen() ).toBe( false );
	} );

	it( 'click after an idle mount opens without another loader round-trip', async () => {
		const cp = createCommandPalette( { document, mw } );
		cp.init();

		const button = searchButton();
		button.dispatchEvent( new Event( 'pointerenter' ) );
		resolveLoad();
		await new Promise( ( r ) => setTimeout( r, 0 ) );
		mw.loader.using.mockClear();

		button.dispatchEvent( new MouseEvent( 'click', { bubbles: true, cancelable: true } ) );

		expect( mw.loader.using ).not.toHaveBeenCalled();
		expect( mockOpen ).toHaveBeenCalledWith( null );
	} );

	it( 'touchstart prefetch loads the module but does not idle-mount', async () => {
		const cp = createCommandPalette( { document, mw } );
		cp.init();

		const button = searchButton();
		button.dispatchEvent( new Event( 'touchstart' ) );
		resolveLoad();
		await new Promise( ( r ) => setTimeout( r, 0 ) );

		expect( mw.loader.using ).toHaveBeenCalledWith( 'skins.citizen.commandPalette' );
		expect( mockInitApp ).not.toHaveBeenCalled();
	} );

	it( 'mounting via the click path disarms the leftover intent listeners', async () => {
		const cp = createCommandPalette( { document, mw } );
		cp.init();

		// Open via click with no prior hover — the intent listeners are
		// still armed when the mount completes.
		const button = searchButton();
		button.dispatchEvent( new MouseEvent( 'click', { bubbles: true, cancelable: true } ) );
		resolveLoad();
		await new Promise( ( r ) => setTimeout( r, 0 ) );
		mw.loader.using.mockClear();

		button.dispatchEvent( new Event( 'pointerenter' ) );

		expect( mw.loader.using ).not.toHaveBeenCalled();
	} );

	it( 'click before the idle callback fires wins; the idle callback no-ops', async () => {
		let idleCallback = null;
		mw.requestIdleCallback.mockImplementationOnce( ( fn ) => {
			idleCallback = fn;
		} );
		const cp = createCommandPalette( { document, mw } );
		cp.init();

		const button = searchButton();
		button.dispatchEvent( new Event( 'pointerenter' ) );
		resolveLoad();
		await new Promise( ( r ) => setTimeout( r, 0 ) );

		// Idle callback captured but not yet run — the user clicks first.
		button.dispatchEvent( new MouseEvent( 'click', { bubbles: true, cancelable: true } ) );
		await new Promise( ( r ) => setTimeout( r, 0 ) );
		expect( mockOpen ).toHaveBeenCalledWith( null );

		idleCallback();

		expect( mockInitApp ).toHaveBeenCalledTimes( 1 );
		expect( mockOpen ).toHaveBeenCalledTimes( 1 );
	} );

	it( 'opens from a click on the button', () => {
		createCommandPalette( { document, mw } ).init();

		searchButton().click();

		expect( mw.loader.using ).toHaveBeenCalledWith( 'skins.citizen.commandPalette' );
	} );

	it( 'takes the place of the search form', () => {
		createCommandPalette( { document, mw } ).init();

		expect( document.getElementById( 'citizen-search__card' ) ).toBeNull();
		expect( searchButton().hasAttribute( 'popovertarget' ) ).toBe( false );
		expect( isShownOpen() ).toBe( false );
	} );

	it( 'closes an open menu when it opens', () => {
		const cp = createCommandPalette( { document, mw } );
		cp.init();
		const menu = document.getElementById( 'menu' );
		menu.showPopover();

		cp.triggerOpen();

		expect( menu.matches( ':popover-open' ) ).toBe( false );
	} );
} );
