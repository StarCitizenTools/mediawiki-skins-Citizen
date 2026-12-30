// @vitest-environment jsdom

const { createMainMenu } = require( '../../../resources/skins.citizen.scripts/mainMenu.js' );
const { LAYER_CLASS } = require( '../../../resources/skins.citizen.scripts/escapeLayers.js' );
const { stubPopovers } = require( '../mocks/popovers.js' );

const MENU = `
<div class="citizen-site-column">
	<button id="menu-button" popovertarget="card">Menu</button>
	<div id="card" class="citizen-site-column__card citizen-menu__card">
		<section class="citizen-main-menu">
			<nav id="p-database" class="citizen-menu">
				<div class="citizen-menu__heading">Database</div>
				<div class="citizen-menu__content">
					<ul class="citizen-menu__content-list">
						<li class="mw-list-item"><a href="/wiki/Home">Home</a></li>
						<li class="mw-list-item citizen-menu__branch">
							<span class="citizen-menu__branch-label citizen-menu__icon citizen-menu__icon--abc">Items</span>
							<div class="citizen-menu__panel">
								<ul class="citizen-menu__branch-list">
									<li class="mw-list-item citizen-menu__overview"><a href="/wiki/Items">Overview</a></li>
									<li class="mw-list-item citizen-menu__branch">
										<span class="citizen-menu__branch-label">Weapons</span>
										<div class="citizen-menu__panel">
											<ul class="citizen-menu__branch-list">
												<li class="mw-list-item"><a href="/wiki/Rifles">Rifles</a></li>
											</ul>
										</div>
									</li>
									<li class="mw-list-item citizen-menu__branch">
										<span class="citizen-menu__branch-label">Armor</span>
										<div class="citizen-menu__panel">
											<ul class="citizen-menu__branch-list">
												<li class="mw-list-item"><a href="/wiki/Helmets">Helmets</a></li>
											</ul>
										</div>
									</li>
								</ul>
							</div>
						</li>
						<li class="mw-list-item citizen-menu__branch">
							<span class="citizen-menu__branch-label">Locations</span>
							<div class="citizen-menu__panel">
								<ul class="citizen-menu__branch-list">
									<li class="mw-list-item"><a href="/wiki/Arcadia">Arcadia</a></li>
								</ul>
							</div>
						</li>
					</ul>
				</div>
			</nav>
		</section>
		<ul id="statistics" popover></ul>
	</div>
</div>
<a id="outside" href="/wiki/Elsewhere">Elsewhere</a>
<input id="search" role="combobox" aria-expanded="true">`;

describe( 'createMainMenu', () => {
	let query;
	let added;
	let restorePopovers = () => {};

	const column = () => document.getElementById( 'card' );

	const mw = {
		msg: ( key, ...params ) => params.length > 0 ? `(${ key }: ${ params.join( ', ' ) })` : `(${ key })`
	};

	function setup( { matches = true, popover = true, current = null, isColumnOpen = false } = {} ) {
		document.body.innerHTML = MENU;
		if ( current ) {
			document.querySelector( `a[href="/wiki/${ current }"]` ).setAttribute( 'aria-current', 'page' );
		}
		query = {
			matches,
			listeners: [],
			addEventListener( type, listener ) {
				this.listeners.push( listener );
			}
		};
		vi.spyOn( window, 'matchMedia' ).mockReturnValue( query );
		if ( popover ) {
			restorePopovers = stubPopovers( window );
		}
		if ( isColumnOpen ) {
			column().showPopover();
		}
		createMainMenu( { document, window, mw } ).init();
	}

	function button( name ) {
		return Array.from( document.querySelectorAll( 'button.citizen-menu__branch-label' ) )
			.find( ( candidate ) => candidate.textContent === name );
	}

	function branch( name ) {
		return button( name ).parentElement;
	}

	function panel( name ) {
		return document.getElementById( button( name ).getAttribute( 'aria-controls' ) );
	}

	function openNames() {
		return Array.from( document.querySelectorAll( '.citizen-menu__branch--open' ) )
			.map( ( open ) => open.firstElementChild.textContent );
	}

	function press( key, target = document.activeElement, options = {} ) {
		const event = new KeyboardEvent( 'keydown', { key, bubbles: true, cancelable: true, ...options } );
		target.dispatchEvent( event );
		return event;
	}

	function item( name ) {
		return Array.from( document.querySelectorAll( '.citizen-main-menu a, .citizen-main-menu button' ) )
			.find( ( candidate ) => candidate.textContent === name );
	}

	function placeColumn( column ) {
		Object.defineProperty( document.documentElement, 'clientWidth', { configurable: true, value: 1000 } );
		Object.defineProperty( document.documentElement, 'clientHeight', { configurable: true, value: 800 } );
		vi.spyOn( document.querySelector( '.citizen-menu__card' ), 'getBoundingClientRect' )
			.mockReturnValue( { ...column, top: 0, bottom: 800 } );
	}

	function pointer( type, target, init = {} ) {
		target.dispatchEvent( new PointerEvent( type, {
			pointerType: 'mouse',
			bubbles: type !== 'pointerleave',
			...init
		} ) );
	}

	function movePointer( target, ...points ) {
		points.forEach( ( [ clientX, clientY ] ) => pointer( 'pointermove', target, { clientX, clientY } ) );
	}

	beforeEach( () => {
		// Listeners left on the window or document would answer events from later tests
		added = [];
		[ window, document ].forEach( ( target ) => {
			const add = target.addEventListener.bind( target );
			vi.spyOn( target, 'addEventListener' ).mockImplementation( ( type, listener, options ) => {
				added.push( { target, type, listener, options } );
				add( type, listener, options );
			} );
		} );
	} );

	afterEach( () => {
		added.forEach( ( { target, type, listener, options } ) => {
			target.removeEventListener( type, listener, options );
		} );
		restorePopovers();
		restorePopovers = () => {};
		// placeColumn() shadows the window's size
		delete document.documentElement.clientWidth;
		delete document.documentElement.clientHeight;
		vi.restoreAllMocks();
		vi.useRealTimers();
	} );

	describe( 'buttons', () => {
		it( 'turns each group label into a closed button that controls its panel', () => {
			setup();

			const items = button( 'Items' );

			expect( document.querySelector( 'span.citizen-menu__branch-label' ) ).toBeNull();
			expect( items.getAttribute( 'type' ) ).toBe( 'button' );
			expect( items.getAttribute( 'aria-expanded' ) ).toBe( 'false' );
			expect( items.nextElementSibling ).toBe( panel( 'Items' ) );
			expect( items.className ).toBe( 'citizen-menu__branch-label citizen-menu__icon citizen-menu__icon--abc' );
		} );

		it( 'heads a panel in place with a button back and its group\'s name and icon', () => {
			setup( { matches: false } );

			button( 'Items' ).click();

			const title = panel( 'Items' ).querySelector( '.citizen-menu__panel-title' );
			expect( title.textContent ).toBe( 'Items' );
			expect( title.className ).toBe( 'citizen-menu__panel-title citizen-menu__icon citizen-menu__icon--abc' );
			expect( panel( 'Items' ).querySelector( '.citizen-menu__panel-back' ) ).not.toBeNull();
		} );

		it( 'gives a popover no header, as its button stays in view', () => {
			setup();

			button( 'Items' ).click();

			expect( panel( 'Items' ).querySelector( '.citizen-menu__panel-header' ) ).toBeNull();
		} );
	} );

	describe( 'beside the column', () => {
		it( 'opens a top-level panel as a popover and leaves focus on its button', () => {
			setup();
			button( 'Items' ).focus();

			button( 'Items' ).click();

			expect( panel( 'Items' ).getAttribute( 'popover' ) ).toBe( 'manual' );
			expect( panel( 'Items' ).matches( ':popover-open' ) ).toBe( true );
			expect( button( 'Items' ).getAttribute( 'aria-expanded' ) ).toBe( 'true' );
			expect( document.activeElement ).toBe( button( 'Items' ) );
		} );

		it.each( [
			[ 'past its end when the column is at the window\'s start', { left: 0, right: 240 }, '240px' ],
			[ 'before its start when the column is at the window\'s end', { left: 760, right: 1000 }, '484px' ]
		] )( 'puts the panel %s, its first row level with its button', ( _, column, left ) => {
			setup();
			placeColumn( column );
			vi.spyOn( button( 'Items' ), 'getBoundingClientRect' ).mockReturnValue( { top: 300 } );
			panel( 'Items' ).style.cssText = 'margin: 8px; border: 1px solid; padding: 6px';
			Object.defineProperty( panel( 'Items' ), 'offsetWidth', { value: 260 } );
			Object.defineProperty( panel( 'Items' ), 'offsetHeight', { value: 200 } );

			button( 'Items' ).click();

			expect( panel( 'Items' ).style.left ).toBe( left );
			expect( panel( 'Items' ).style.top ).toBe( '285px' );
		} );

		it( 'slides nothing', () => {
			setup();

			button( 'Items' ).click();

			expect( document.querySelector( '.citizen-main-menu' ).className ).not.toContain( 'slide' );
		} );

		it( 'opens a group inside a popover as a popover of its own, leaving the first as it was', () => {
			setup();
			button( 'Items' ).click();

			button( 'Weapons' ).click();

			expect( openNames() ).toEqual( [ 'Items', 'Weapons' ] );
			expect( panel( 'Weapons' ).getAttribute( 'popover' ) ).toBe( 'manual' );
			expect( branch( 'Items' ).classList.contains( 'citizen-menu__branch--behind' ) ).toBe( false );
			expect( panel( 'Weapons' ).querySelector( '.citizen-menu__panel-header' ) ).toBeNull();
		} );

		it.each( [
			[ 'beside it, on the same side', { left: 0, right: 240 }, 260, '500px' ],
			[ 'on the other side when the same side has no room', { left: 0, right: 300 }, 500, '40px' ]
		] )( 'puts a popover opened from a popover %s', ( _, column, firstWidth, left ) => {
			setup();
			placeColumn( column );
			vi.spyOn( button( 'Weapons' ), 'getBoundingClientRect' ).mockReturnValue( { top: 340 } );
			[ 'Items', 'Weapons' ].forEach( ( name ) => {
				panel( name ).style.cssText = 'margin: 0; border: 0; padding: 0';
			} );
			Object.defineProperty( panel( 'Items' ), 'offsetWidth', { value: firstWidth } );
			Object.defineProperty( panel( 'Weapons' ), 'offsetWidth', { value: 260 } );
			button( 'Items' ).click();

			button( 'Weapons' ).click();

			expect( panel( 'Weapons' ).style.left ).toBe( left );
			expect( panel( 'Weapons' ).style.top ).toBe( '340px' );
		} );

		it( 'closes the popover beside a group that opens', () => {
			setup();
			button( 'Items' ).click();
			button( 'Weapons' ).click();

			button( 'Armor' ).click();

			expect( openNames() ).toEqual( [ 'Items', 'Armor' ] );
			expect( panel( 'Weapons' ).hasAttribute( 'popover' ) ).toBe( false );
		} );

		it( 'closes the panel when its button is clicked again', () => {
			setup();
			button( 'Items' ).click();
			button( 'Weapons' ).click();

			button( 'Items' ).click();

			expect( openNames() ).toEqual( [] );
			expect( panel( 'Items' ).hasAttribute( 'popover' ) ).toBe( false );
		} );

		it( 'closes the open panel when another top-level group opens', () => {
			setup();
			button( 'Items' ).click();

			button( 'Locations' ).click();

			expect( openNames() ).toEqual( [ 'Locations' ] );
		} );

		it( 'closes when the pointer is pressed outside the menu', () => {
			setup();
			button( 'Items' ).click();

			document.getElementById( 'outside' ).dispatchEvent( new PointerEvent( 'pointerdown', { bubbles: true } ) );

			expect( openNames() ).toEqual( [] );
		} );

		it( 'closes when focus leaves the menu', () => {
			setup();
			button( 'Items' ).click();
			button( 'Items' ).focus();

			document.getElementById( 'outside' ).focus();

			expect( openNames() ).toEqual( [] );
		} );
	} );

	describe( 'in place', () => {
		it.each( [
			[ 'on a narrow window or by touch', { matches: false } ],
			[ 'where popovers are not supported', { popover: false } ]
		] )( 'takes the menu\'s place %s, and focus moves to its name', ( _, options ) => {
			setup( options );

			button( 'Items' ).click();

			expect( panel( 'Items' ).hasAttribute( 'popover' ) ).toBe( false );
			expect( document.querySelector( '.citizen-main-menu' ).classList.contains( 'citizen-main-menu--behind' ) )
				.toBe( true );
			expect( document.getElementById( 'p-database' ).classList.contains( 'citizen-menu--behind' ) ).toBe( true );
			expect( document.activeElement ).toBe( panel( 'Items' ).querySelector( '.citizen-menu__panel-title' ) );
			expect( panel( 'Items' ).querySelector( '.citizen-menu__panel-back' ).getAttribute( 'aria-label' ) )
				.toBe( '(citizen-site-column-menu-back: (citizen-site-column-menu-main))' );
		} );

		it( 'takes the menu\'s place when a finger taps on a screen that also has a mouse', () => {
			setup();

			button( 'Items' ).dispatchEvent( new PointerEvent( 'click', { pointerType: 'touch', bubbles: true } ) );
			button( 'Weapons' ).click();

			expect( openNames() ).toEqual( [ 'Items', 'Weapons' ] );
			expect( panel( 'Items' ).hasAttribute( 'popover' ) ).toBe( false );
			expect( panel( 'Weapons' ).hasAttribute( 'popover' ) ).toBe( false );
		} );

		it.each( [
			[ 'from the end as a panel opens', () => {}, 'citizen-main-menu--slide-forward' ],
			[ 'from the start going back', () => panel( 'Items' ).querySelector( '.citizen-menu__panel-back' ).click(), 'citizen-main-menu--slide-back' ],
			[ 'from the start on Escape', () => press( 'Escape' ), 'citizen-main-menu--slide-back' ]
		] )( 'slides the menu in %s', ( _, act, expected ) => {
			setup( { matches: false } );
			button( 'Items' ).click();

			act();

			const menu = document.querySelector( '.citizen-main-menu' );
			expect( Array.from( menu.classList ).filter( ( name ) => name.includes( 'slide' ) ) ).toEqual( [ expected ] );
		} );

		it( 'stops sliding once the animation ends', () => {
			setup( { matches: false } );
			button( 'Items' ).click();
			const menu = document.querySelector( '.citizen-main-menu' );

			menu.dispatchEvent( new Event( 'animationend' ) );

			expect( menu.className ).not.toContain( 'slide' );
		} );

		it( 'gives the menu its place back when the panel closes', () => {
			setup( { matches: false } );
			button( 'Items' ).click();

			panel( 'Items' ).querySelector( '.citizen-menu__panel-back' ).click();

			expect( document.querySelector( '.citizen-main-menu--behind, .citizen-menu--behind' ) ).toBeNull();
			expect( document.activeElement ).toBe( button( 'Items' ) );
		} );
	} );

	describe( 'groups inside a panel in place', () => {
		it( 'opens one in the panel\'s place, with a button back', () => {
			setup( { matches: false } );
			button( 'Items' ).click();

			button( 'Weapons' ).click();

			expect( openNames() ).toEqual( [ 'Items', 'Weapons' ] );
			expect( branch( 'Items' ).classList.contains( 'citizen-menu__branch--behind' ) ).toBe( true );
			expect( document.activeElement ).toBe( panel( 'Weapons' ).querySelector( '.citizen-menu__panel-title' ) );
			expect( panel( 'Weapons' ).querySelector( '.citizen-menu__panel-back' ).getAttribute( 'aria-label' ) )
				.toBe( '(citizen-site-column-menu-back: Items)' );
		} );

		it( 'goes back a level and gives focus to the button that opened it', () => {
			setup( { matches: false } );
			button( 'Items' ).click();
			button( 'Weapons' ).click();

			panel( 'Weapons' ).querySelector( '.citizen-menu__panel-back' ).click();

			expect( openNames() ).toEqual( [ 'Items' ] );
			expect( branch( 'Items' ).classList.contains( 'citizen-menu__branch--behind' ) ).toBe( false );
			expect( document.activeElement ).toBe( button( 'Weapons' ) );
		} );
	} );

	describe( 'Escape', () => {
		it( 'closes the innermost popover first', () => {
			setup();
			button( 'Items' ).click();
			button( 'Weapons' ).click();

			press( 'Escape', document.body );

			expect( openNames() ).toEqual( [ 'Items' ] );
		} );

		it( 'closes one level at a time, giving focus back to each level\'s button', () => {
			setup( { matches: false } );
			button( 'Items' ).click();
			button( 'Weapons' ).click();

			press( 'Escape' );
			const afterFirst = { open: openNames(), focus: document.activeElement };
			press( 'Escape' );

			expect( afterFirst ).toEqual( { open: [ 'Items' ], focus: button( 'Weapons' ) } );
			expect( openNames() ).toEqual( [] );
			expect( document.activeElement ).toBe( button( 'Items' ) );
		} );

		it( 'closes a panel beside the column from anywhere, leaving focus where it is', () => {
			setup();
			button( 'Items' ).click();
			document.getElementById( 'outside' ).focus();

			press( 'Escape' );

			expect( openNames() ).toEqual( [] );
			expect( document.activeElement ).toBe( document.getElementById( 'outside' ) );
		} );

		it( 'closes a level while the column it is in is an open popover', () => {
			setup( { matches: false } );
			column().setAttribute( 'popover', '' );
			column().showPopover();
			button( 'Items' ).click();

			press( 'Escape', document.body );

			expect( openNames() ).toEqual( [] );
			expect( column().matches( ':popover-open' ) ).toBe( true );
		} );

		it( 'leaves the levels open while a popover over them is, which the browser closes', () => {
			setup( { matches: false } );
			button( 'Items' ).click();
			document.getElementById( 'statistics' ).showPopover();

			press( 'Escape', document.body );

			expect( openNames() ).toEqual( [ 'Items' ] );
		} );

		it( 'leaves a panel open in place to a press from outside the column', () => {
			setup( { matches: false } );
			button( 'Items' ).click();

			press( 'Escape', document.getElementById( 'outside' ) );

			expect( openNames() ).toEqual( [ 'Items' ] );
		} );

		it( 'leaves closed a group the pointer was about to switch to', () => {
			vi.useFakeTimers();
			setup();
			const menu = document.querySelector( '.citizen-main-menu' );
			vi.spyOn( panel( 'Items' ), 'getBoundingClientRect' )
				.mockReturnValue( { left: 240, right: 500, top: 0, bottom: 800 } );
			pointer( 'pointerover', button( 'Items' ) );
			vi.advanceTimersByTime( 100 );
			movePointer( menu, [ 100, 100 ] );
			pointer( 'pointerover', button( 'Locations' ), { clientX: 150, clientY: 110 } );

			press( 'Escape', document.body );
			vi.advanceTimersByTime( 1000 );

			expect( openNames() ).toEqual( [] );
		} );

		it( 'leaves the key to an expanded combobox', () => {
			setup();
			button( 'Items' ).click();

			press( 'Escape', document.getElementById( 'search' ) );

			expect( openNames() ).toEqual( [ 'Items' ] );
		} );
	} );

	describe( 'arrow keys', () => {
		it.each( [
			[ 'ArrowDown', 'Home', 'Items' ],
			[ 'ArrowDown', 'Items', 'Locations' ],
			[ 'ArrowDown', 'Locations', 'Locations' ],
			[ 'ArrowUp', 'Locations', 'Items' ],
			[ 'ArrowUp', 'Home', 'Home' ],
			[ 'Home', 'Locations', 'Home' ],
			[ 'End', 'Home', 'Locations' ]
		] )( 'move %s from %s to %s among the column\'s items, skipping closed panels', ( key, from, to ) => {
			setup();
			item( from ).focus();

			press( key );

			expect( document.activeElement ).toBe( item( to ) );
		} );

		it.each( [
			[ 'ArrowDown', 'title', 'Overview' ],
			[ 'ArrowUp', 'title', '(citizen-site-column-menu-main)' ],
			[ 'ArrowDown', 'Overview', 'Weapons' ],
			[ 'ArrowDown', 'Weapons', 'Armor' ],
			[ 'ArrowDown', 'Armor', 'Armor' ],
			[ 'Home', 'Armor', '(citizen-site-column-menu-main)' ],
			[ 'End', '(citizen-site-column-menu-main)', 'Armor' ]
		] )( 'move %s from %s to %s within an open panel', ( key, from, to ) => {
			setup( { matches: false } );
			button( 'Items' ).click();
			if ( from !== 'title' ) {
				item( from ).focus();
			}

			press( key );

			expect( document.activeElement ).toBe( item( to ) );
		} );

		// jsdom will not focus anything in a popover, so these watch for the call
		it.each( [
			[ 'ArrowDown', 'past its button', 300 ],
			[ 'ArrowRight', 'past its button', 300 ],
			[ 'ArrowLeft', 'before its button', -300 ]
		] )( 'move %s from the button of a popover %s into it', ( key, _, panelLeft ) => {
			setup();
			vi.spyOn( panel( 'Items' ), 'getBoundingClientRect' ).mockReturnValue( { left: panelLeft } );
			button( 'Items' ).click();
			button( 'Items' ).focus();
			const focus = vi.spyOn( item( 'Overview' ), 'focus' );

			press( key );

			expect( focus ).toHaveBeenCalled();
		} );

		it( 'move from the button of a popover inside a popover into it', () => {
			setup();
			button( 'Items' ).click();
			button( 'Weapons' ).click();
			const focus = vi.spyOn( item( 'Rifles' ), 'focus' );

			press( 'ArrowRight', button( 'Weapons' ) );

			expect( focus ).toHaveBeenCalled();
		} );

		it( 'leave out a popover\'s button back', () => {
			setup();
			button( 'Items' ).click();
			const focus = vi.spyOn( item( 'Overview' ), 'focus' );

			press( 'Home', button( 'Weapons' ) );

			expect( focus ).toHaveBeenCalled();
		} );

		it( 'open nothing', () => {
			setup();
			button( 'Items' ).focus();

			press( 'ArrowRight' );

			expect( openNames() ).toEqual( [] );
			expect( document.activeElement ).toBe( button( 'Items' ) );
		} );

		it( 'leave a key pressed with a modifier alone', () => {
			setup();
			item( 'Locations' ).focus();

			const event = press( 'Home', document.activeElement, { shiftKey: true } );

			expect( event.defaultPrevented ).toBe( false );
			expect( document.activeElement ).toBe( item( 'Locations' ) );
		} );
	} );

	describe( 'pointer', () => {
		it( 'opens a panel once the pointer rests on its button, and closes it after the pointer leaves', () => {
			vi.useFakeTimers();
			setup();
			const menu = document.querySelector( '.citizen-main-menu' );

			pointer( 'pointerover', button( 'Items' ) );
			vi.advanceTimersByTime( 99 );
			const beforeDelay = openNames();
			vi.advanceTimersByTime( 1 );
			const afterDelay = openNames();
			pointer( 'pointerleave', menu );
			vi.advanceTimersByTime( 999 );
			const beforeClose = openNames();
			vi.advanceTimersByTime( 1 );

			expect( beforeDelay ).toEqual( [] );
			expect( afterDelay ).toEqual( [ 'Items' ] );
			expect( beforeClose ).toEqual( [ 'Items' ] );
			expect( openNames() ).toEqual( [] );
		} );

		it( 'keeps the panel open while the pointer is over it', () => {
			vi.useFakeTimers();
			setup();
			pointer( 'pointerover', button( 'Items' ) );
			vi.advanceTimersByTime( 100 );
			pointer( 'pointerleave', document.querySelector( '.citizen-main-menu' ) );

			pointer( 'pointerover', panel( 'Items' ).querySelector( 'a' ) );
			vi.advanceTimersByTime( 5000 );

			expect( openNames() ).toEqual( [ 'Items' ] );
		} );

		it( 'keeps a panel the pointer opened once its button is clicked', () => {
			vi.useFakeTimers();
			setup();
			pointer( 'pointerover', button( 'Items' ) );
			vi.advanceTimersByTime( 100 );

			button( 'Items' ).click();
			pointer( 'pointerleave', document.querySelector( '.citizen-main-menu' ) );
			vi.advanceTimersByTime( 5000 );

			expect( openNames() ).toEqual( [ 'Items' ] );
		} );

		it( 'keeps a panel the pointer opened once focus moves into it', () => {
			vi.useFakeTimers();
			setup();
			pointer( 'pointerover', button( 'Items' ) );
			vi.advanceTimersByTime( 100 );

			// A popover cannot take focus in jsdom
			panel( 'Items' ).querySelector( 'a' ).dispatchEvent( new FocusEvent( 'focusin', { bubbles: true } ) );
			pointer( 'pointerleave', document.querySelector( '.citizen-main-menu' ) );
			vi.advanceTimersByTime( 5000 );

			expect( openNames() ).toEqual( [ 'Items' ] );
		} );

		it( 'switches at once to another group while one beside it is open', () => {
			vi.useFakeTimers();
			setup();
			pointer( 'pointerover', button( 'Items' ) );
			vi.advanceTimersByTime( 100 );

			pointer( 'pointerover', button( 'Locations' ) );

			expect( openNames() ).toEqual( [ 'Locations' ] );
		} );

		it( 'opens a group inside a popover once the pointer rests on it', () => {
			vi.useFakeTimers();
			setup();
			pointer( 'pointerover', button( 'Items' ) );
			vi.advanceTimersByTime( 100 );

			pointer( 'pointerover', button( 'Weapons' ) );
			vi.advanceTimersByTime( 100 );

			expect( openNames() ).toEqual( [ 'Items', 'Weapons' ] );
		} );

		it( 'waits to switch while the pointer heads for the open panel, and switches once it stops', () => {
			vi.useFakeTimers();
			setup();
			const menu = document.querySelector( '.citizen-main-menu' );
			vi.spyOn( panel( 'Items' ), 'getBoundingClientRect' )
				.mockReturnValue( { left: 240, right: 500, top: 0, bottom: 800 } );
			pointer( 'pointerover', button( 'Items' ) );
			vi.advanceTimersByTime( 100 );

			movePointer( menu, [ 100, 100 ] );
			pointer( 'pointerover', button( 'Locations' ), { clientX: 150, clientY: 110 } );
			const heading = openNames();
			movePointer( menu, [ 200, 115 ] );
			vi.advanceTimersByTime( 150 );
			const stillHeading = openNames();
			vi.advanceTimersByTime( 150 );

			expect( heading ).toEqual( [ 'Items' ] );
			expect( stillHeading ).toEqual( [ 'Items' ] );
			expect( openNames() ).toEqual( [ 'Locations' ] );
		} );

		it( 'switches once the pointer turns away from the open panel', () => {
			vi.useFakeTimers();
			setup();
			const menu = document.querySelector( '.citizen-main-menu' );
			vi.spyOn( panel( 'Items' ), 'getBoundingClientRect' )
				.mockReturnValue( { left: 240, right: 500, top: 0, bottom: 800 } );
			pointer( 'pointerover', button( 'Items' ) );
			vi.advanceTimersByTime( 100 );
			movePointer( menu, [ 100, 100 ] );
			pointer( 'pointerover', button( 'Locations' ), { clientX: 150, clientY: 110 } );

			movePointer( menu, [ 150, 200 ], [ 150, 300 ] );
			vi.advanceTimersByTime( 150 );

			expect( openNames() ).toEqual( [ 'Locations' ] );
		} );

		it( 'opens nothing in place', () => {
			vi.useFakeTimers();
			setup( { matches: false } );

			pointer( 'pointerover', button( 'Items' ) );
			vi.advanceTimersByTime( 5000 );

			expect( openNames() ).toEqual( [] );
		} );
	} );

	describe( 'the column', () => {
		it( 'is left Escape while a level is open', () => {
			setup();
			const menu = document.querySelector( '.citizen-main-menu' );

			button( 'Items' ).click();
			const whileOpen = menu.classList.contains( LAYER_CLASS );
			button( 'Items' ).click();

			expect( whileOpen ).toBe( true );
			expect( menu.classList.contains( LAYER_CLASS ) ).toBe( false );
		} );
	} );

	describe( 'the page being viewed', () => {
		it( 'opens the panels down to it in place when the column opens over the page, leaving focus', () => {
			setup( { matches: false, current: 'Rifles' } );
			document.getElementById( 'menu-button' ).focus();

			column().showPopover();

			expect( openNames() ).toEqual( [ 'Items', 'Weapons' ] );
			expect( document.activeElement ).toBe( document.getElementById( 'menu-button' ) );
		} );

		it( 'opens the panels when the column was open before the script ran', () => {
			setup( { matches: false, current: 'Rifles', isColumnOpen: true } );

			expect( openNames() ).toEqual( [ 'Items', 'Weapons' ] );
		} );

		it( 'opens the panel of a group whose own page it is', () => {
			setup( { matches: false, current: 'Items' } );

			column().showPopover();

			expect( openNames() ).toEqual( [ 'Items' ] );
		} );

		it( 'leaves Escape to the column while only those panels are open', () => {
			setup( { matches: false, current: 'Rifles' } );
			document.getElementById( 'menu-button' ).focus();
			column().showPopover();

			press( 'Escape' );

			const menu = document.querySelector( '.citizen-main-menu' );
			expect( menu.classList.contains( LAYER_CLASS ) ).toBe( false );
			expect( openNames() ).toEqual( [ 'Items', 'Weapons' ] );
		} );

		it( 'steps back with Escape once the reader has opened or closed a panel', () => {
			setup( { matches: false, current: 'Rifles' } );
			column().showPopover();
			panel( 'Weapons' ).querySelector( '.citizen-menu__panel-back' ).click();

			press( 'Escape', button( 'Weapons' ) );

			expect( openNames() ).toEqual( [] );
			expect( column().matches( ':popover-open' ) ).toBe( true );
		} );

		it.each( [
			[ 'beside the column', { current: 'Rifles' } ],
			[ 'when no group holds it', { matches: false, current: 'Home' } ],
			[ 'when the menu does not link it', { matches: false } ]
		] )( 'opens nothing %s', ( _, options ) => {
			setup( options );

			column().showPopover();

			expect( openNames() ).toEqual( [] );
		} );
	} );

	describe( 'closing everything', () => {
		it( 'closes panels with the column', () => {
			setup();
			column().showPopover();
			button( 'Items' ).click();

			column().hidePopover();

			expect( openNames() ).toEqual( [] );
		} );

		it( 'leaves closed a panel the pointer was about to open when the column closes', () => {
			vi.useFakeTimers();
			setup();
			column().showPopover();
			pointer( 'pointerover', button( 'Items' ) );

			column().hidePopover();
			vi.advanceTimersByTime( 1000 );

			expect( openNames() ).toEqual( [] );
		} );

		it( 'closes panels when the window changes between beside and in place', () => {
			setup();
			button( 'Items' ).click();

			query.listeners.forEach( ( listener ) => listener() );

			expect( openNames() ).toEqual( [] );
		} );

		it( 'gives focus in a closing panel back to the button that opened the first', () => {
			setup( { matches: false } );
			button( 'Items' ).click();
			button( 'Weapons' ).click();

			query.listeners.forEach( ( listener ) => listener() );

			expect( document.activeElement ).toBe( button( 'Items' ) );
		} );
	} );
} );
