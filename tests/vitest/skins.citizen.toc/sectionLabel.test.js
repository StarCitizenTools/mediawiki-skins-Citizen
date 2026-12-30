// @vitest-environment jsdom
/* global document */

const { createSectionLabel } = require( '../../../resources/skins.citizen.toc/sectionLabel.js' );

const FIXTURE = `
<nav id="citizen-toc" class="citizen-toc citizen-dropdown citizen-page-aside__panel citizen-page-aside__panel--toc">
	<div id="citizen-page-aside-toc-heading" class="citizen-page-aside__heading">Contents</div>
	<div id="mw-panel-toc" popover class="citizen-page-aside__body citizen-toc-card citizen-menu__card">
		<div class="citizen-menu__card-content">
			<ul id="mw-panel-toc-list" class="citizen-toc-list">
				<li id="toc-History" class="citizen-toc-list-item"><a><span class="citizen-toc-heading">History</span></a></li>
				<li id="toc-Care" class="citizen-toc-list-item"><a><span class="citizen-toc-heading">Care</span></a></li>
				<li id="toc-Health" class="citizen-toc-list-item"><a><span class="citizen-toc-heading">Health</span></a></li>
			</ul>
		</div>
	</div>
</nav>
<div class="citizen-dock">
	<button type="button" class="citizen-dock__toc" popovertarget="mw-panel-toc">
		<span class="citizen-ui-icon mw-ui-icon-wikimedia-listBullet"></span>
		<span class="screen-reader-text">Contents</span>
	</button>
</div>`;

const win = ( reduced = false ) => ( {
	matchMedia: () => ( { matches: reduced } )
} );

const control = () => document.querySelector( '.citizen-dock__toc' );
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

		expect( control().querySelector( '.screen-reader-text' ).textContent ).toBe( 'Contents' );
	} );

	it( 'names the control by its label and the section it shows, not one that is leaving', () => {
		const label = createSectionLabel( { document, window: win() } );
		label.init();
		label.update( 'toc-History' );

		label.update( 'toc-Care' );

		const named = lines().filter( ( line ) => !line.closest( '[aria-hidden="true"]' ) );
		expect( lines() ).toHaveLength( 2 );
		expect( named.map( ( line ) => line.textContent ) ).toEqual( [ 'Care' ] );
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
		expect( control().classList.contains( 'citizen-toc--tracking' ) ).toBe( true );
	} );

	it( 'falls back to no value in the lead, where there is no section yet', () => {
		const label = createSectionLabel( { document, window: win() } );
		label.init();
		label.update( 'toc-Care' );

		label.update( null );

		expect( track().textContent ).toBe( '' );
		expect( control().classList.contains( 'citizen-toc--tracking' ) ).toBe( false );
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
		expect( control().classList.contains( 'citizen-toc--tracking' ) ).toBe( true );
	} );

	it( 'clears the value when the card marks nothing', () => {
		const label = createSectionLabel( { document, window: win() } );
		label.init();
		label.update( 'toc-Care' );

		label.syncFromCard();

		expect( track().textContent ).toBe( '' );
		expect( control().classList.contains( 'citizen-toc--tracking' ) ).toBe( false );
	} );

	it( 'ignores a repeat of the section already shown', () => {
		const label = createSectionLabel( { document, window: win() } );
		label.init();
		label.update( 'toc-Care' );

		label.update( 'toc-Care' );

		expect( lines() ).toHaveLength( 1 );
	} );
} );
