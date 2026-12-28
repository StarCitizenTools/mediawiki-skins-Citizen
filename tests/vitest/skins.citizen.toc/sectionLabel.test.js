// @vitest-environment jsdom
/* global document */

const { createSectionLabel } = require( '../../../resources/skins.citizen.toc/sectionLabel.js' );

const FIXTURE = `
<nav id="citizen-toc" class="citizen-toc citizen-dropdown citizen-page-aside__panel citizen-page-aside__panel--toc">
	<div id="citizen-page-aside-toc-heading" class="citizen-page-aside__heading">Contents</div>
	<details class="citizen-dropdown-details">
		<summary class="citizen-dropdown-summary">
			<span class="citizen-ui-icon mw-ui-icon-wikimedia-listBullet"></span>
			<span>Contents</span>
		</summary>
	</details>
	<div id="mw-panel-toc" class="citizen-page-aside__body citizen-toc-card citizen-menu__card">
		<div class="citizen-menu__card-content">
			<ul id="mw-panel-toc-list" class="citizen-toc-list">
				<li id="toc-History" class="citizen-toc-list-item"><a><span class="citizen-toc-heading">History</span></a></li>
				<li id="toc-Care" class="citizen-toc-list-item"><a><span class="citizen-toc-heading">Care</span></a></li>
				<li id="toc-Health" class="citizen-toc-list-item"><a><span class="citizen-toc-heading">Health</span></a></li>
			</ul>
		</div>
	</div>
</nav>`;

const win = ( reduced = false ) => ( {
	matchMedia: () => ( { matches: reduced } )
} );

const toc = () => document.getElementById( 'citizen-toc' );
const track = () => document.querySelector( '.citizen-toc-current__track' );
const lines = () => Array.from( document.querySelectorAll( '.citizen-toc-current__line' ) );

describe( 'sectionLabel', () => {
	beforeEach( () => {
		document.body.innerHTML = FIXTURE;
		// jsdom does no layout, so every element reports no client rects —
		// the very signal the label uses for "not rendered". Declare the
		// fixture rendered by default; tests for the hidden case opt out.
		vi.spyOn( window.Element.prototype, 'getClientRects' ).mockReturnValue( [ {} ] );
	} );

	afterEach( () => {
		vi.restoreAllMocks();
	} );

	it( 'gives the control a value slot without disturbing its label', () => {
		const label = createSectionLabel( { document, window: win() } );

		expect( label.init() ).toBe( true );

		const summary = document.querySelector( '.citizen-dropdown-summary' );
		// A span here would be caught by the rule that screen-reader-onlys the
		// "Contents" label beside it.
		expect( document.querySelector( '.citizen-toc-current' ).tagName ).toBe( 'DIV' );
		expect( summary.querySelector( '.citizen-toc-current' ).getAttribute( 'aria-hidden' ) ).toBe( 'true' );
		expect( summary.textContent ).toContain( 'Contents' );
	} );

	it( 'does nothing on a page with no contents control', () => {
		document.body.innerHTML = '<div></div>';
		const label = createSectionLabel( { document, window: win() } );

		expect( label.init() ).toBe( false );
		expect( () => label.update( 'toc-History' ) ).not.toThrow();
	} );

	it( 'shows the section and marks the control as tracking', () => {
		const label = createSectionLabel( { document, window: win() } );
		label.init();

		label.update( 'toc-Care' );

		expect( track().textContent ).toBe( 'Care' );
		expect( toc().classList.contains( 'citizen-toc--tracking' ) ).toBe( true );
	} );

	it( 'falls back to no value in the lead, where there is no section yet', () => {
		const label = createSectionLabel( { document, window: win() } );
		label.init();
		label.update( 'toc-Care' );

		label.update( null );

		expect( track().textContent ).toBe( '' );
		expect( toc().classList.contains( 'citizen-toc--tracking' ) ).toBe( false );
	} );

	it( 'pushes the arriving label the way the reader is travelling', () => {
		const label = createSectionLabel( { document, window: win() } );
		label.init();
		label.update( 'toc-History' );

		label.update( 'toc-Health' );

		const [ leaving, entering ] = lines();
		expect( leaving.classList.contains( 'is-leaving-above' ) ).toBe( true );
		expect( entering.classList.contains( 'is-entering-below' ) ).toBe( true );
	} );

	it( 'reverses the push when the reader scrolls back up', () => {
		const label = createSectionLabel( { document, window: win() } );
		label.init();
		label.update( 'toc-Health' );

		label.update( 'toc-History' );

		const [ leaving, entering ] = lines();
		expect( leaving.classList.contains( 'is-leaving-below' ) ).toBe( true );
		expect( entering.classList.contains( 'is-entering-above' ) ).toBe( true );
	} );

	it( 'swaps without animating under reduced motion', () => {
		const label = createSectionLabel( { document, window: win( true ) } );
		label.init();
		label.update( 'toc-History' );

		label.update( 'toc-Care' );

		expect( lines() ).toHaveLength( 1 );
		expect( lines()[ 0 ].className ).toBe( 'citizen-toc-current__line' );
		expect( track().textContent ).toBe( 'Care' );
	} );

	it( 'takes the leaving label out once its animation ends', () => {
		const label = createSectionLabel( { document, window: win() } );
		label.init();
		label.update( 'toc-History' );
		label.update( 'toc-Care' );
		const leaving = lines().find( ( l ) => l.classList.contains( 'is-leaving' ) );

		leaving.dispatchEvent( new window.Event( 'animationend' ) );

		expect( lines() ).toHaveLength( 1 );
		expect( track().textContent ).toBe( 'Care' );
	} );

	it( 'takes the leaving label out at once when the track is not rendered', () => {
		// Above the tablet breakpoint the control is display:none, so no
		// animation runs and animationend never fires. Left to that event,
		// one stale line accumulated per section change for the life of the page.
		const label = createSectionLabel( { document, window: win() } );
		label.init();
		track().getClientRects = () => [];

		label.update( 'toc-History' );
		label.update( 'toc-Care' );
		label.update( 'toc-Health' );

		expect( lines() ).toHaveLength( 1 );
		expect( track().textContent ).toBe( 'Health' );
	} );

	it( 'takes the leaving label out if its animation is cancelled', () => {
		const label = createSectionLabel( { document, window: win() } );
		label.init();
		label.update( 'toc-History' );
		label.update( 'toc-Care' );
		const leaving = lines().find( ( l ) => l.classList.contains( 'is-leaving' ) );

		leaving.dispatchEvent( new window.Event( 'animationcancel' ) );

		expect( lines() ).toHaveLength( 1 );
		expect( track().textContent ).toBe( 'Care' );
	} );

	it( 'follows the row the card marks active, whoever activated it', () => {
		const label = createSectionLabel( { document, window: win() } );
		label.init();
		// what a hash load or a post-VisualEditor rebuild leaves behind: the
		// card marked, with no scroll event to follow
		document.getElementById( 'toc-Health' ).classList.add( 'citizen-toc-list-item--active' );

		label.syncFromCard();

		expect( track().textContent ).toBe( 'Health' );
		expect( toc().classList.contains( 'citizen-toc--tracking' ) ).toBe( true );
	} );

	it( 'clears the value when the card marks nothing', () => {
		const label = createSectionLabel( { document, window: win() } );
		label.init();
		label.update( 'toc-Care' );

		label.syncFromCard();

		expect( track().textContent ).toBe( '' );
		expect( toc().classList.contains( 'citizen-toc--tracking' ) ).toBe( false );
	} );

	describe( 'beside the page actions', () => {
		// The observer and the computed bounds are the browser's; jsdom has
		// neither, so the window supplies both and the test drives the resize.
		const withBounds = ( bounds ) => {
			let onResize;
			return {
				...win(),
				ResizeObserver: class {
					constructor( callback ) {
						onResize = callback;
					}

					observe() {}
				},
				getComputedStyle: () => bounds,
				resize: () => onResize()
			};
		};

		beforeEach( () => {
			document.body.innerHTML = FIXTURE + '<div class="citizen-page-actions"></div>';
		} );

		it( 'keeps the glyph while there is no room to name the section', () => {
			const w = withBounds( { minInlineSize: '56px', maxInlineSize: '22px' } );
			const label = createSectionLabel( { document, window: w } );
			label.init();
			w.resize();

			label.update( 'toc-Care' );

			expect( toc().classList.contains( 'citizen-toc--tracking' ) ).toBe( false );
			expect( track().textContent ).toBe( 'Care' );
		} );

		it( 'gives the glyph back when the room shrinks', () => {
			const bounds = { minInlineSize: '56px', maxInlineSize: '120px' };
			const w = withBounds( bounds );
			const label = createSectionLabel( { document, window: w } );
			label.init();
			w.resize();
			label.update( 'toc-Care' );

			bounds.maxInlineSize = '22px';
			w.resize();

			expect( toc().classList.contains( 'citizen-toc--tracking' ) ).toBe( false );
		} );

		it( 'names the section again once the room comes back', () => {
			const bounds = { minInlineSize: '56px', maxInlineSize: '22px' };
			const w = withBounds( bounds );
			const label = createSectionLabel( { document, window: w } );
			label.init();
			w.resize();
			label.update( 'toc-Health' );

			bounds.maxInlineSize = '120px';
			w.resize();

			expect( toc().classList.contains( 'citizen-toc--tracking' ) ).toBe( true );
			expect( track().textContent ).toBe( 'Health' );
		} );

		it( 'stays the glyph in the lead when the room comes back', () => {
			const bounds = { minInlineSize: '56px', maxInlineSize: '22px' };
			const w = withBounds( bounds );
			const label = createSectionLabel( { document, window: w } );
			label.init();
			w.resize();

			bounds.maxInlineSize = '120px';
			w.resize();

			expect( toc().classList.contains( 'citizen-toc--tracking' ) ).toBe( false );
		} );
	} );

	it( 'ignores a repeat of the section already shown', () => {
		const label = createSectionLabel( { document, window: win() } );
		label.init();
		label.update( 'toc-Care' );

		label.update( 'toc-Care' );

		expect( lines() ).toHaveLength( 1 );
	} );
} );
