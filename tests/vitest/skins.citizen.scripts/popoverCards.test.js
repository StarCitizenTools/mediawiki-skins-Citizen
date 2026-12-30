// @vitest-environment jsdom
/* global document */

const { init } = require( '../../../resources/skins.citizen.scripts/popoverCards.js' );
const { stubPopovers } = require( '../mocks/popovers.js' );

const FIXTURE = `
<button id="other-button" popovertarget="card"></button>
<div class="citizen-dropdown">
	<button id="button" popovertarget="card"><span id="icon"></span></button>
	<div id="card" class="citizen-menu__card" popover>
		<a id="link" href="#section"><span>Section</span></a>
		<p id="text">Text</p>
		<ul id="inner" class="citizen-siteStats__list" popover></ul>
	</div>
</div>
<main id="outside"><a id="next" href="#next"></a></main>
<div id="mw-teleport-target"></div>`;

const card = () => document.getElementById( 'card' );
const overlays = () => document.getElementById( 'mw-teleport-target' );

describe( 'popoverCards', () => {
	let onBreakpoint, canAnchor, pageListeners, restorePopovers;

	const start = () => init( {
		document,
		window: {
			CSS: { supports: () => canAnchor },
			innerHeight: 800,
			getComputedStyle: ( element ) => window.getComputedStyle( element ),
			addEventListener: ( type, listener ) => {
				pageListeners[ type ] = listener;
			},
			matchMedia: () => ( { matches: false, addEventListener: ( _type, listener ) => {
				onBreakpoint = listener;
			} } )
		}
	} );

	beforeEach( () => {
		document.body.innerHTML = FIXTURE;
		restorePopovers = stubPopovers( window );
		canAnchor = true;
		pageListeners = {};
		start();
	} );

	afterEach( () => {
		document.querySelectorAll( '[popover]' ).forEach( ( popover ) => popover.hidePopover() );
		restorePopovers();
		vi.restoreAllMocks();
	} );

	it( 'takes over a card that was open before the script ran', () => {
		document.body.innerHTML = FIXTURE;
		card().showPopover();

		start();

		expect( document.getElementById( 'button' ).classList.contains( 'cdx-button--is-active' ) ).toBe( true );
		expect( overlays().parentElement ).toBe( card() );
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

	it( 'closes when the layout changes', () => {
		card().showPopover();

		onBreakpoint();

		expect( card().matches( ':popover-open' ) ).toBe( false );
	} );

	it( 'closes when the page is left', () => {
		card().showPopover();

		pageListeners.pagehide();

		expect( card().matches( ':popover-open' ) ).toBe( false );
	} );

	it( 'shows every button that opens it as active while it is open', () => {
		const active = () => Array.from( document.querySelectorAll( '.cdx-button--is-active' ) ).map( ( button ) => button.id );

		card().showPopover();
		const whileOpen = active();
		card().hidePopover();

		expect( whileOpen ).toEqual( [ 'other-button', 'button' ] );
		expect( active() ).toEqual( [] );
	} );

	describe( 'when focus moves', () => {
		const focus = ( id ) => document.getElementById( id )
			.dispatchEvent( new window.FocusEvent( 'focusin', { bubbles: true } ) );

		beforeEach( () => {
			card().showPopover();
		} );

		it( 'closes when it goes to the page', () => {
			focus( 'next' );

			expect( card().matches( ':popover-open' ) ).toBe( false );
		} );

		it.each( [ 'link', 'button', 'other-button', 'mw-teleport-target' ] )( 'stays open when it goes to %s', ( id ) => {
			focus( id );

			expect( card().matches( ':popover-open' ) ).toBe( true );
		} );
	} );

	describe( 'placing the card at its button', () => {
		let buttonBox;

		const placement = () => [ '--citizen-popover-top', '--citizen-popover-end' ]
			.map( ( name ) => card().style.getPropertyValue( name ) );
		const open = () => {
			document.getElementById( 'icon' ).click();
			card().showPopover();
		};

		beforeEach( () => {
			buttonBox = { top: 10, bottom: 40, left: 300, right: 340 };
			card().style.marginTop = '8px';
			vi.spyOn( document.getElementById( 'button' ), 'getBoundingClientRect' ).mockImplementation( () => buttonBox );
			vi.spyOn( document.documentElement, 'clientWidth', 'get' ).mockReturnValue( 1000 );
			vi.spyOn( card(), 'offsetHeight', 'get' ).mockImplementation(
				() => card().matches( ':popover-open' ) ? 200 : 0
			);
		} );

		it( 'is left to browsers that can anchor it', () => {
			open();

			expect( placement() ).toEqual( [ '', '' ] );
		} );

		describe( 'in other browsers', () => {
			beforeEach( () => {
				canAnchor = false;
				start();
			} );

			it( 'puts it below the button, at its end', () => {
				open();

				expect( placement() ).toEqual( [ '40px', '660px' ] );
			} );

			it( 'measures from the left in a right-to-left page', () => {
				card().style.direction = 'rtl';

				open();

				expect( placement() ).toEqual( [ '40px', '300px' ] );
			} );

			it( 'puts it above the button when there is no room below', () => {
				buttonBox = { ...buttonBox, top: 700, bottom: 730 };

				open();

				expect( placement()[ 0 ] ).toBe( '484px' );
			} );

			it( 'keeps it below when there is no room above either', () => {
				buttonBox = { ...buttonBox, top: 100, bottom: 790 };

				open();

				expect( placement()[ 0 ] ).toBe( '790px' );
			} );

			it( 'follows the button while it is open', () => {
				open();
				buttonBox = { ...buttonBox, top: -20, bottom: 10 };

				document.dispatchEvent( new window.Event( 'scroll' ) );

				expect( placement()[ 0 ] ).toBe( '10px' );
			} );

			it( 'does not follow it while it is closed', () => {
				open();
				card().hidePopover();
				buttonBox = { ...buttonBox, top: -20, bottom: 10 };

				document.dispatchEvent( new window.Event( 'scroll' ) );

				expect( placement()[ 0 ] ).toBe( '40px' );
			} );
		} );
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

	it( 'puts the overlays back before it has closed, so that they can take focus', () => {
		card().showPopover();
		let parent;
		card().addEventListener( 'beforetoggle', () => {
			parent = overlays().parentElement;
		} );

		card().hidePopover();

		expect( parent ).toBe( document.body );
	} );

	it( 'keeps the overlays while a card in it opens and closes', () => {
		const inner = document.getElementById( 'inner' );
		card().showPopover();

		inner.showPopover();
		const parent = overlays().parentElement;
		inner.hidePopover();

		expect( parent ).toBe( card() );
		expect( overlays().parentElement ).toBe( card() );
		expect( overlays().getAttribute( 'popover' ) ).toBe( 'manual' );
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
		const pressEscape = ( target = document.body ) => {
			const event = new window.KeyboardEvent( 'keydown', { key: 'Escape', bubbles: true, cancelable: true } );
			target.dispatchEvent( event );
			return event;
		};

		it( 'leaves the card open while a Codex popover is', () => {
			card().showPopover();
			overlays().innerHTML = '<div class="cdx-popover"></div>';

			expect( pressEscape().defaultPrevented ).toBe( true );
		} );

		it.each( [
			[ 'an expanded combobox has focus', '<input role="combobox" aria-expanded="true">' ],
			[ 'a layer in it that closes itself is open', '<input><div class="citizen-escape-layer"></div>' ]
		] )( 'leaves the card open while %s', ( _, html ) => {
			document.getElementById( 'text' ).innerHTML = html;
			card().showPopover();

			expect( pressEscape( document.querySelector( '#text input' ) ).defaultPrevented ).toBe( true );
		} );

		it.each( [
			[ 'a combobox is collapsed', '<input role="combobox" aria-expanded="false">' ],
			[ 'what is expanded is not a combobox', '<button aria-expanded="true"></button>' ]
		] )( 'lets the browser close the card while %s', ( _, html ) => {
			document.getElementById( 'text' ).innerHTML = html;
			card().showPopover();

			expect( pressEscape( document.querySelector( '#text > *' ) ).defaultPrevented ).toBe( false );
		} );

		it( 'leaves a popover in the card to the browser, also over a layer that closes itself', () => {
			document.getElementById( 'text' ).innerHTML = '<div class="citizen-escape-layer"></div>';
			card().showPopover();
			document.getElementById( 'inner' ).showPopover();

			expect( pressEscape().defaultPrevented ).toBe( false );
		} );

		it.each( [
			[ 'the button that opened the card when focus was in it', 'link', 'button' ],
			[ 'nothing when focus was not in it', null, '' ]
		] )( 'gives focus to %s', ( _, focused, expected ) => {
			// jsdom does not know that it is open, and focuses nothing in it
			card().style.display = 'block';
			document.getElementById( 'button' ).click();
			card().showPopover();
			if ( focused ) {
				document.getElementById( focused ).focus();
			}
			pressEscape();

			card().hidePopover();

			expect( document.activeElement.id ).toBe( expected );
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

		it( 'on the page beside a card without a backdrop, closes the card', () => {
			card().showPopover();

			fire( document.getElementById( 'outside' ), 'pointerdown' );
			fire( document.getElementById( 'outside' ), 'pointerup' );

			expect( card().matches( ':popover-open' ) ).toBe( false );
		} );

		it( 'in the card or on its button, leaves the card to the browser', () => {
			card().showPopover();

			[ card().querySelector( 'a' ), document.querySelector( '[popovertarget]' ) ].forEach( ( target ) => {
				fire( target, 'pointerdown' );
				fire( target, 'pointerup' );
			} );

			expect( card().matches( ':popover-open' ) ).toBe( true );
		} );

		it( 'that turns into a scroll, leaves the card open', () => {
			card().showPopover();

			fire( document.getElementById( 'outside' ), 'pointerdown' );
			fire( document.getElementById( 'outside' ), 'pointercancel' );
			fire( document.getElementById( 'outside' ), 'pointerup' );

			expect( card().matches( ':popover-open' ) ).toBe( true );
		} );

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
