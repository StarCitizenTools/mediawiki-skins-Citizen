// @vitest-environment jsdom
/* global document, window, MouseEvent */

const { StickyHeader } = require( '../../../resources/skins.citizen.scripts/stickyHeader.js' );
const { stubPopovers } = require( '../mocks/popovers.js' );

/**
 * Build a minimal sticky header DOM with fake buttons and click targets.
 *
 * @return {{ stickyHeader: HTMLElement, realTarget: HTMLElement }}
 */
function buildStickyHeaderDom() {
	document.body.innerHTML = `
		<div id="citizen-sticky-header">
			<button class="cdx-button" data-mw-citizen-click-target="#real-target">
				<span></span>
			</button>
			<button class="cdx-button" data-mw-citizen-click-target="#orphan-target">
				<span></span>
			</button>
		</div>
		<button id="real-target" title="Edit"><span>Edit page</span></button>
	`;

	return {
		stickyHeader: document.getElementById( 'citizen-sticky-header' ),
		realTarget: document.getElementById( 'real-target' )
	};
}

/**
 * Add a page menu and the bar's button for it.
 *
 * @param {HTMLElement} stickyHeader
 * @return {HTMLElement} the menu's card
 */
function buildMenuDom( stickyHeader ) {
	stickyHeader.insertAdjacentHTML( 'beforeend', '<button popovertarget="menu"><span id="menu-icon"></span></button>' );
	document.body.insertAdjacentHTML( 'beforeend', '<div id="menu" popover></div>' );
	return document.getElementById( 'menu' );
}

/**
 * Create a StickyHeader instance using real jsdom document.
 *
 * @param {HTMLElement} stickyHeaderElement
 * @param {Object} [overrides] constructor dep overrides
 * @return {StickyHeader}
 */
function createStickyHeader( stickyHeaderElement, overrides = {} ) {
	return new StickyHeader( {
		stickyHeaderElement,
		document,
		requestIdleCallback: ( callback ) => callback(),
		...overrides
	} );
}

let restorePopovers;

beforeEach( () => {
	restorePopovers = stubPopovers( window );
	vi.stubGlobal( 'matchMedia', vi.fn( () => ( { matches: false } ) ) );
} );

afterEach( () => {
	restorePopovers();
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
	document.body.innerHTML = '';
	document.body.className = '';
	document.documentElement.style.cssText = '';
} );

describe( 'StickyHeader', () => {
	describe( 'handleClick', () => {
		it( 'should delegate click to real target and call preventDefault + stopPropagation', () => {
			const { stickyHeader, realTarget } = buildStickyHeaderDom();
			const header = createStickyHeader( stickyHeader );
			header.bind();
			const targetClickSpy = vi.fn();
			realTarget.addEventListener( 'click', targetClickSpy );
			const fakeButton = stickyHeader.querySelector( '[data-mw-citizen-click-target="#real-target"]' );
			const event = new MouseEvent( 'click', { bubbles: true } );
			const preventDefaultSpy = vi.spyOn( event, 'preventDefault' );
			const stopPropagationSpy = vi.spyOn( event, 'stopPropagation' );

			fakeButton.dispatchEvent( event );

			expect( preventDefaultSpy ).toHaveBeenCalled();
			expect( stopPropagationSpy ).toHaveBeenCalled();
			expect( targetClickSpy ).toHaveBeenCalled();
		} );

		it( 'should do nothing when clicked element has no data-mw-citizen-click-target', () => {
			const { stickyHeader } = buildStickyHeaderDom();
			const header = createStickyHeader( stickyHeader );
			header.bind();
			const plainButton = document.createElement( 'button' );
			plainButton.classList.add( 'cdx-button' );
			stickyHeader.appendChild( plainButton );
			const event = new MouseEvent( 'click', { bubbles: true } );
			const preventDefaultSpy = vi.spyOn( event, 'preventDefault' );

			plainButton.dispatchEvent( event );

			expect( preventDefaultSpy ).not.toHaveBeenCalled();
		} );

		it( 'should do nothing when click target selector matches no element', () => {
			const { stickyHeader } = buildStickyHeaderDom();
			const header = createStickyHeader( stickyHeader );
			header.bind();
			const orphanButton = stickyHeader.querySelector( '[data-mw-citizen-click-target="#orphan-target"]' );
			const event = new MouseEvent( 'click', { bubbles: true } );
			const preventDefaultSpy = vi.spyOn( event, 'preventDefault' );

			orphanButton.dispatchEvent( event );

			expect( preventDefaultSpy ).not.toHaveBeenCalled();
		} );
	} );

	describe( 'show', () => {
		it( 'should add visible class and set CSS variable', () => {
			const { stickyHeader } = buildStickyHeaderDom();
			const header = createStickyHeader( stickyHeader );
			stickyHeader.getBoundingClientRect = vi.fn( () => ( {
				height: 64, top: 0, bottom: 64, left: 0, right: 100, width: 100, x: 0, y: 0
			} ) );

			header.show();

			expect( document.body.classList.contains( 'citizen-sticky-header-visible' ) ).toBe( true );
			expect( document.documentElement.style.getPropertyValue( '--height-sticky-header' ) ).toBe( '64px' );
		} );

		it( 'should not rewrite the CSS variable when the height is unchanged', () => {
			const { stickyHeader } = buildStickyHeaderDom();
			const header = createStickyHeader( stickyHeader );
			stickyHeader.getBoundingClientRect = vi.fn( () => ( {
				height: 64, top: 0, bottom: 64, left: 0, right: 100, width: 100, x: 0, y: 0
			} ) );
			const setPropertySpy = vi.spyOn( document.documentElement.style, 'setProperty' );

			header.show();
			header.hide();
			header.show();

			expect( setPropertySpy ).toHaveBeenCalledTimes( 1 );
		} );

		it( 'should bind click listener on show', () => {
			const { stickyHeader } = buildStickyHeaderDom();
			const header = createStickyHeader( stickyHeader );
			stickyHeader.getBoundingClientRect = vi.fn( () => ( {
				height: 64, top: 0, bottom: 64, left: 0, right: 100, width: 100, x: 0, y: 0
			} ) );
			const realTarget = document.getElementById( 'real-target' );
			const targetClickSpy = vi.fn();
			realTarget.addEventListener( 'click', targetClickSpy );

			header.show();
			const fakeButton = stickyHeader.querySelector( '[data-mw-citizen-click-target="#real-target"]' );
			fakeButton.dispatchEvent( new MouseEvent( 'click', { bubbles: true } ) );

			expect( targetClickSpy ).toHaveBeenCalled();
		} );
	} );

	describe( 'hide', () => {
		it( 'should remove visible class and keep the height variable in place', () => {
			const { stickyHeader } = buildStickyHeaderDom();
			const header = createStickyHeader( stickyHeader );
			stickyHeader.getBoundingClientRect = vi.fn( () => ( {
				height: 64, top: 0, bottom: 64, left: 0, right: 100, width: 100, x: 0, y: 0
			} ) );
			header.show();

			header.hide();

			expect( document.body.classList.contains( 'citizen-sticky-header-visible' ) ).toBe( false );
			expect( document.documentElement.style.getPropertyValue( '--height-sticky-header' ) ).toBe( '64px' );
		} );

		it( 'should unbind click listener on hide', () => {
			const { stickyHeader } = buildStickyHeaderDom();
			const header = createStickyHeader( stickyHeader );
			stickyHeader.getBoundingClientRect = vi.fn( () => ( {
				height: 64, top: 0, bottom: 64, left: 0, right: 100, width: 100, x: 0, y: 0
			} ) );
			header.show();
			const realTarget = document.getElementById( 'real-target' );
			const targetClickSpy = vi.fn();
			realTarget.addEventListener( 'click', targetClickSpy );

			header.hide();
			const fakeButton = stickyHeader.querySelector( '[data-mw-citizen-click-target="#real-target"]' );
			fakeButton.dispatchEvent( new MouseEvent( 'click', { bubbles: true } ) );

			expect( targetClickSpy ).not.toHaveBeenCalled();
		} );

	} );

	describe( 'the page menus it shares', () => {
		it.each( [ 'show', 'hide' ] )( 'should close an open one on %s', ( method ) => {
			const { stickyHeader } = buildStickyHeaderDom();
			const card = buildMenuDom( stickyHeader );
			const header = createStickyHeader( stickyHeader );
			card.showPopover();

			header[ method ]();

			expect( card.matches( ':popover-open' ) ).toBe( false );
		} );

		it( 'should not fail when the page has no such menu', () => {
			const { stickyHeader } = buildStickyHeaderDom();
			buildMenuDom( stickyHeader ).remove();
			const header = createStickyHeader( stickyHeader );

			expect( () => header.show() ).not.toThrow();
		} );

		it( 'should keep focus off its menu buttons, and only those', () => {
			const { stickyHeader } = buildStickyHeaderDom();
			buildMenuDom( stickyHeader );
			createStickyHeader( stickyHeader ).init();
			const press = ( selector ) => {
				const event = new MouseEvent( 'mousedown', { bubbles: true, cancelable: true } );
				document.querySelector( selector ).dispatchEvent( event );
				return event.defaultPrevented;
			};

			const onMenu = press( '#menu-icon' );
			const onOther = press( '[data-mw-citizen-click-target="#real-target"]' );

			expect( onMenu ).toBe( true );
			expect( onOther ).toBe( false );
		} );
	} );

	describe( 'initFakeButtons', () => {
		it( 'should copy attributes to valid buttons, remove orphaned buttons, and add class', () => {
			const { stickyHeader } = buildStickyHeaderDom();
			const header = createStickyHeader( stickyHeader );

			header.initFakeButtons();

			// Valid fake button should have copied attributes and the extra class
			const validButton = stickyHeader.querySelector( '[data-mw-citizen-click-target="#real-target"]' );
			expect( validButton ).not.toBeNull();
			expect( validButton.getAttribute( 'title' ) ).toBe( 'Edit' );
			expect( validButton.lastElementChild.textContent ).toBe( 'Edit page' );
			expect( validButton.classList.contains( 'citizen-sticky-header-fake-button' ) ).toBe( true );

			// Orphan fake button should have been removed
			const orphanButton = stickyHeader.querySelector( '[data-mw-citizen-click-target="#orphan-target"]' );
			expect( orphanButton ).toBeNull();
		} );
	} );

	describe( 'init', () => {
		it( 'should pre-measure the bar height into the CSS variable at idle', () => {
			const { stickyHeader } = buildStickyHeaderDom();
			stickyHeader.getBoundingClientRect = vi.fn( () => ( {
				height: 64, top: 0, bottom: 64, left: 0, right: 100, width: 100, x: 0, y: 0
			} ) );
			const header = createStickyHeader( stickyHeader );

			header.init();

			expect( document.documentElement.style.getPropertyValue( '--height-sticky-header' ) ).toBe( '64px' );
		} );

		it( 'should make the first show() skip the variable write', () => {
			const { stickyHeader } = buildStickyHeaderDom();
			stickyHeader.getBoundingClientRect = vi.fn( () => ( {
				height: 64, top: 0, bottom: 64, left: 0, right: 100, width: 100, x: 0, y: 0
			} ) );
			const header = createStickyHeader( stickyHeader );
			const setPropertySpy = vi.spyOn( document.documentElement.style, 'setProperty' );

			header.init();
			header.show();

			expect( setPropertySpy ).toHaveBeenCalledTimes( 1 );
			expect( document.body.classList.contains( 'citizen-sticky-header-visible' ) ).toBe( true );
		} );

		it( 'should write a changed height on the next show()', () => {
			const { stickyHeader } = buildStickyHeaderDom();
			let height = 64;
			stickyHeader.getBoundingClientRect = vi.fn( () => ( {
				height, top: 0, bottom: height, left: 0, right: 100, width: 100, x: 0, y: 0
			} ) );
			const header = createStickyHeader( stickyHeader );
			header.init();

			height = 72;
			header.show();

			expect( document.documentElement.style.getPropertyValue( '--height-sticky-header' ) ).toBe( '72px' );
		} );
	} );
} );
