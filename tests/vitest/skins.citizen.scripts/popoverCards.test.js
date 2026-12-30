// @vitest-environment jsdom
/* global document */

const { init } = require( '../../../resources/skins.citizen.scripts/popoverCards.js' );

const FIXTURE = `
<div class="citizen-dropdown">
	<button popovertarget="card"><span id="icon"></span></button>
	<details class="citizen-dropdown-details" open></details>
	<div id="card" class="citizen-menu__card" popover>
		<a id="link" href="#section"><span>Section</span></a>
		<p id="text">Text</p>
	</div>
</div>
<main id="outside"></main>
<div id="mw-teleport-target"></div>`;

const card = () => document.getElementById( 'card' );
const overlays = () => document.getElementById( 'mw-teleport-target' );

/**
 * jsdom has no popovers, so give the two elements that become one the parts
 * the script calls.
 */
const stubPopovers = () => {
	const open = new WeakSet();
	const proto = window.HTMLElement.prototype;
	const matches = window.Element.prototype.matches;
	proto.showPopover = function () {
		open.add( this );
		this.dispatchEvent( new window.Event( 'toggle' ) );
	};
	proto.hidePopover = function () {
		open.delete( this );
		this.dispatchEvent( new window.Event( 'toggle' ) );
	};
	vi.spyOn( window.Element.prototype, 'matches' ).mockImplementation( function ( selector ) {
		return selector === ':popover-open' ? open.has( this ) : matches.call( this, selector );
	} );
};

describe( 'popoverCards', () => {
	let onBreakpoint;

	beforeEach( () => {
		document.body.innerHTML = FIXTURE;
		stubPopovers();
		init( {
			document,
			window: {
				matchMedia: () => ( { addEventListener: ( _type, listener ) => {
					onBreakpoint = listener;
				} } )
			}
		} );
	} );

	afterEach( () => {
		if ( card().matches( ':popover-open' ) ) {
			card().hidePopover();
		}
		delete window.HTMLElement.prototype.showPopover;
		delete window.HTMLElement.prototype.hidePopover;
		vi.restoreAllMocks();
	} );

	it( 'closes when a link in the card is followed', () => {
		card().showPopover();

		document.querySelector( '#link span' ).click();

		expect( card().matches( ':popover-open' ) ).toBe( false );
	} );

	it( 'stays open on a press that is not on a link', () => {
		card().showPopover();

		document.getElementById( 'text' ).click();

		expect( card().matches( ':popover-open' ) ).toBe( true );
	} );

	it( 'closes both ways of opening the card when the layout changes', () => {
		card().showPopover();

		onBreakpoint();

		expect( card().matches( ':popover-open' ) ).toBe( false );
		expect( document.querySelector( 'details' ).open ).toBe( false );
	} );

	it( 'holds the overlays of MediaWiki while it is open', () => {
		card().showPopover();

		expect( overlays().parentElement ).toBe( card() );
		expect( overlays().getAttribute( 'popover' ) ).toBe( 'manual' );
	} );

	it( 'puts the overlays back when it closes', () => {
		card().showPopover();

		card().hidePopover();

		expect( overlays().parentElement ).toBe( document.body );
		expect( overlays().hasAttribute( 'popover' ) ).toBe( false );
	} );

	it( 'does not leave the overlays hidden when something else moved them out', () => {
		card().showPopover();
		document.body.append( overlays() );

		card().hidePopover();

		expect( overlays().hasAttribute( 'popover' ) ).toBe( false );
	} );

	it( 'opens on a page with no overlays', () => {
		overlays().remove();

		expect( () => card().showPopover() ).not.toThrow();
	} );

	describe( 'on Escape', () => {
		const pressEscape = () => {
			const event = new window.KeyboardEvent( 'keydown', { key: 'Escape', bubbles: true, cancelable: true } );
			document.body.dispatchEvent( event );
			return event;
		};

		it( 'leaves the card open while a Codex popover is', () => {
			card().showPopover();
			overlays().innerHTML = '<div class="cdx-popover"></div>';

			expect( pressEscape().defaultPrevented ).toBe( true );
		} );

		it( 'lets the browser close the card otherwise', () => {
			card().showPopover();

			expect( pressEscape().defaultPrevented ).toBe( false );
		} );

		it( 'does nothing while the card is closed', () => {
			overlays().innerHTML = '<div class="cdx-popover"></div>';

			expect( pressEscape().defaultPrevented ).toBe( false );
		} );
	} );

	describe( 'on a press', () => {
		const fire = ( target, type, detail = 1 ) => {
			const event = new window.MouseEvent( type, { bubbles: true, cancelable: true, detail } );
			target.dispatchEvent( event );
			return event;
		};

		it( 'on the backdrop, closes the card before the click', () => {
			card().showPopover();

			fire( document.body, 'pointerdown' );
			fire( document.body, 'pointerup' );

			expect( card().matches( ':popover-open' ) ).toBe( false );
		} );

		it( 'on the backdrop, keeps the click from what it covered', () => {
			const onClick = vi.fn();
			document.getElementById( 'outside' ).addEventListener( 'click', onClick );
			card().showPopover();
			fire( document.body, 'pointerdown' );
			fire( document.body, 'pointerup' );

			const click = fire( document.getElementById( 'outside' ), 'click' );

			expect( click.defaultPrevented ).toBe( true );
			expect( onClick ).not.toHaveBeenCalled();
		} );

		it( 'on something above the backdrop, leaves the click alone', () => {
			card().showPopover();
			fire( document.getElementById( 'outside' ), 'pointerdown' );

			const click = fire( document.getElementById( 'outside' ), 'click' );

			expect( click.defaultPrevented ).toBe( false );
		} );

		it( 'on the page while no card is open, leaves the click alone', () => {
			fire( document.body, 'pointerdown' );

			const click = fire( document.body, 'click' );

			expect( click.defaultPrevented ).toBe( false );
		} );

		it( 'on the backdrop that gave no click, leaves a later one from the keyboard alone', () => {
			card().showPopover();
			fire( document.body, 'pointerdown' );
			fire( document.body, 'pointerup' );

			const click = fire( document.getElementById( 'outside' ), 'click', 0 );

			expect( click.defaultPrevented ).toBe( false );
		} );
	} );
} );
