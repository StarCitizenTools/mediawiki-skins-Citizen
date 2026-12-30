// @vitest-environment jsdom

const { createPreferences } = require( '../../../resources/skins.citizen.scripts/preferences.js' );
const { stubPopovers } = require( '../mocks/popovers.js' );

const FIXTURE = `
<div class="citizen-preferences-dropdown">
	<button popovertarget="citizen-preferences-dropdown__card">Preferences</button>
	<div id="citizen-preferences-dropdown__card" class="citizen-menu__card" popover>
		<div class="citizen-menu__card-content">
			<div id="citizen-preferences-content" class="citizen-preferences">
				<div class="citizen-preferences-skeleton" role="status" aria-busy="true" aria-live="polite">
					<div class="citizen-preferences-skeleton__heading"></div>
					<div class="citizen-preferences-skeleton__row">
						<div class="citizen-preferences-skeleton__label"></div>
						<div class="citizen-preferences-skeleton__description"></div>
					</div>
				</div>
				<div class="citizen-preferences-error" role="alert" hidden>
					<p class="citizen-preferences-error__message">Couldn't load.</p>
					<button class="cdx-button citizen-preferences-error__retry" type="button">Retry</button>
				</div>
			</div>
		</div>
	</div>
</div>
`;

describe( 'createPreferences', () => {
	let mw;
	let resolveLoad;
	let rejectLoad;
	let restorePopovers;

	beforeEach( () => {
		document.body.innerHTML = FIXTURE;
		restorePopovers = stubPopovers( window );
		const usingPromise = new Promise( ( resolve, reject ) => {
			resolveLoad = resolve;
			rejectLoad = reject;
		} );
		mw = {
			loader: {
				load: vi.fn(),
				using: vi.fn().mockReturnValue( usingPromise )
			}
		};
	} );

	afterEach( () => {
		restorePopovers();
		document.body.innerHTML = '';
		vi.useRealTimers();
		vi.restoreAllMocks();
	} );

	const getButton = () => document.querySelector( '[popovertarget]' );

	function setupAndOpen() {
		createPreferences( { document, mw } ).init();
		const card = document.getElementById( 'citizen-preferences-dropdown__card' );
		card.showPopover();
		return card;
	}

	describe( 'init', () => {
		it( 'no-ops when the menu is missing', () => {
			document.body.innerHTML = '';

			expect( () => {
				createPreferences( { document, mw } ).init();
			} ).not.toThrow();
		} );

		it( 'no-ops when the content element is missing', () => {
			document.getElementById( 'citizen-preferences-content' ).remove();

			expect( () => {
				createPreferences( { document, mw } ).init();
			} ).not.toThrow();
		} );

		it( 'no-ops when the button is missing', () => {
			getButton().remove();

			expect( () => {
				createPreferences( { document, mw } ).init();
			} ).not.toThrow();
		} );
	} );

	describe( 'intent prefetch', () => {
		it( 'fires mw.loader.load on pointerenter', () => {
			createPreferences( { document, mw } ).init();
			const button = getButton();

			button.dispatchEvent( new Event( 'pointerenter' ) );

			expect( mw.loader.load ).toHaveBeenCalledWith( 'skins.citizen.preferences' );
			expect( mw.loader.load ).toHaveBeenCalledTimes( 1 );
		} );

		it( 'fires mw.loader.load on focus', () => {
			createPreferences( { document, mw } ).init();
			const button = getButton();

			button.dispatchEvent( new Event( 'focus' ) );

			expect( mw.loader.load ).toHaveBeenCalledTimes( 1 );
		} );

		it( 'fires mw.loader.load on touchstart', () => {
			createPreferences( { document, mw } ).init();
			const button = getButton();

			button.dispatchEvent( new Event( 'touchstart' ) );

			expect( mw.loader.load ).toHaveBeenCalledTimes( 1 );
		} );

		it( 'prefetches at most once across multiple intent events', () => {
			createPreferences( { document, mw } ).init();
			const button = getButton();

			button.dispatchEvent( new Event( 'pointerenter' ) );
			button.dispatchEvent( new Event( 'focus' ) );
			button.dispatchEvent( new Event( 'touchstart' ) );

			expect( mw.loader.load ).toHaveBeenCalledTimes( 1 );
		} );
	} );

	describe( 'toggle handler', () => {
		it( 'calls mw.loader.using when the menu opens', async () => {
			setupAndOpen();

			expect( mw.loader.using ).toHaveBeenCalledWith( 'skins.citizen.preferences' );
		} );

		it( 'does not call mw.loader.using when the menu closes', async () => {
			createPreferences( { document, mw } ).init();
			const card = document.getElementById( 'citizen-preferences-dropdown__card' );

			card.dispatchEvent( new Event( 'toggle' ) );

			expect( mw.loader.using ).not.toHaveBeenCalled();
		} );

		it( 'shows the skeleton initially', async () => {
			setupAndOpen();

			const skeletonEl = document.querySelector( '.citizen-preferences-skeleton' );
			const errorEl = document.querySelector( '.citizen-preferences-error' );
			expect( skeletonEl.hidden ).toBe( false );
			expect( errorEl.hidden ).toBe( true );
		} );

		it( 'does not call mw.loader.using again while a load is in flight', () => {
			const card = setupAndOpen();

			// Re-open while the original using() promise is still pending.
			card.hidePopover();
			card.showPopover();

			expect( mw.loader.using.mock.calls.filter( ( [ name ] ) => name !== 'vue' ) ).toHaveLength( 1 );
		} );
	} );

	describe( 'failure recovery', () => {
		it( 'swaps skeleton for error when mw.loader.using rejects', async () => {
			setupAndOpen();
			rejectLoad( new Error( 'network' ) );
			await new Promise( ( resolve ) => setTimeout( resolve, 0 ) );

			const skeletonEl = document.querySelector( '.citizen-preferences-skeleton' );
			const errorEl = document.querySelector( '.citizen-preferences-error' );
			expect( skeletonEl.hidden ).toBe( true );
			expect( errorEl.hidden ).toBe( false );
		} );

		it( 'retry button re-invokes the load and re-shows the skeleton', async () => {
			setupAndOpen();
			rejectLoad( new Error( 'network' ) );
			await new Promise( ( resolve ) => setTimeout( resolve, 0 ) );

			// Reset using() to a fresh pending promise for the retry call,
			// and reset the call counter so we measure the retry alone.
			mw.loader.using.mockClear();
			mw.loader.using.mockReturnValue( new Promise( () => {} ) );

			const retryBtn = document.querySelector( '.citizen-preferences-error__retry' );
			retryBtn.click();

			expect( mw.loader.using.mock.calls.filter( ( [ name ] ) => name !== 'vue' ) ).toHaveLength( 1 );
			const skeletonEl = document.querySelector( '.citizen-preferences-skeleton' );
			const errorEl = document.querySelector( '.citizen-preferences-error' );
			expect( skeletonEl.hidden ).toBe( false );
			expect( errorEl.hidden ).toBe( true );
		} );
	} );

	describe( 'success path', () => {
		it( 'does not show the error state after a successful resolve', async () => {
			// Vue mount replaces children in production; we just verify that
			// our code does not show the error state on a successful resolve.
			setupAndOpen();
			resolveLoad();
			await new Promise( ( resolve ) => setTimeout( resolve, 0 ) );

			const errorEl = document.querySelector( '.citizen-preferences-error' );
			expect( errorEl.hidden ).toBe( true );
		} );

		it( 'short-circuits subsequent toggles after a successful load', async () => {
			const card = setupAndOpen();
			resolveLoad();
			await new Promise( ( resolve ) => setTimeout( resolve, 0 ) );
			mw.loader.using.mockClear();

			card.hidePopover();
			card.showPopover();

			expect( mw.loader.using ).not.toHaveBeenCalled();
		} );
	} );
} );
