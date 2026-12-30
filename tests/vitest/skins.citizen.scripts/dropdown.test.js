const { JSDOM } = require( 'jsdom' );
const {
	Dropdown,
	initDropdown,
	DROPDOWN_PERSISTENT_CLASS,
	DROPDOWN_LAYER_CLASS
} = require( '../../../resources/skins.citizen.scripts/dropdown.js' );

describe( 'Dropdown', () => {
	const POPOVER_HTML = '<div class="cdx-popover__backdrop">' +
		'<div class="cdx-popover"><button>Close</button></div></div>';

	let details;
	let summary;
	let target;
	let win;
	let doc;

	beforeEach( () => {
		details = {
			open: false,
			classList: { contains: vi.fn().mockReturnValue( false ) },
			addEventListener: vi.fn(),
			removeEventListener: vi.fn()
		};
		summary = {
			contains: vi.fn().mockReturnValue( false ),
			focus: vi.fn()
		};
		target = {
			contains: vi.fn().mockReturnValue( false ),
			addEventListener: vi.fn(),
			removeEventListener: vi.fn(),
			querySelector: vi.fn().mockReturnValue( null ),
			querySelectorAll: vi.fn().mockReturnValue( [] )
		};
		win = {
			addEventListener: vi.fn(),
			removeEventListener: vi.fn(),
			jQuery: {
				fn: {
					updateTooltipAccessKeys: {
						getAccessKeyPrefix: vi.fn().mockReturnValue( 'ctrl-' )
					}
				}
			}
		};
		doc = {
			activeElement: null,
			querySelector: vi.fn().mockReturnValue( null ),
			createElement: vi.fn().mockReturnValue( {
				classList: { add: vi.fn() },
				innerText: ''
			} )
		};
	} );

	afterEach( () => {
		vi.restoreAllMocks();
	} );

	function create( overrides = {} ) {
		return new Dropdown( {
			details,
			summary,
			target,
			window: win,
			document: doc,
			isPointerDevice: true,
			...overrides
		} );
	}

	describe( 'dismiss', () => {
		it( 'should close details when open', () => {
			const dropdown = create();
			details.open = true;

			dropdown.dismiss();

			expect( details.open ).toBe( false );
		} );

		it( 'should keep a persistent dropdown open', () => {
			const dropdown = create();
			details.open = true;
			details.classList.contains.mockImplementation( ( name ) => name === DROPDOWN_PERSISTENT_CLASS );

			dropdown.dismiss();

			expect( details.open ).toBe( true );
		} );

		it( 'should no-op when details is already closed', () => {
			const dropdown = create();
			details.open = false;

			dropdown.dismiss();

			expect( details.open ).toBe( false );
		} );
	} );

	describe( 'init', () => {
		it( 'should register toggle listener on details', () => {
			const dropdown = create();

			dropdown.init();

			expect( details.addEventListener ).toHaveBeenCalledWith(
				'toggle',
				expect.any( Function )
			);
		} );

		it( 'should register beforeunload listener on window', () => {
			const dropdown = create();

			dropdown.init();

			expect( win.addEventListener ).toHaveBeenCalledWith(
				'beforeunload',
				expect.any( Function )
			);
		} );
	} );

	describe( 'dismissOnEscape', () => {
		it( 'should dismiss on Escape key', () => {
			const dropdown = create();
			dropdown.init();
			details.open = true;

			const toggleHandler = details.addEventListener.mock.calls
				.find( ( call ) => call[ 0 ] === 'toggle' )[ 1 ];
			toggleHandler();

			const keydownHandler = win.addEventListener.mock.calls
				.find( ( call ) => call[ 0 ] === 'keydown' )[ 1 ];
			keydownHandler( { key: 'Escape', target: null } );

			expect( details.open ).toBe( false );
		} );

		it( 'should not dismiss when a nested control has something expanded', () => {
			const dropdown = create();
			dropdown.init();
			details.open = true;

			const toggleHandler = details.addEventListener.mock.calls
				.find( ( call ) => call[ 0 ] === 'toggle' )[ 1 ];
			toggleHandler();

			// A Codex select handle whose menu is open. The capture-phase
			// listener sees this before the control collapses it.
			const handle = { closest: vi.fn( () => ( {} ) ) };

			const keydownHandler = win.addEventListener.mock.calls
				.find( ( call ) => call[ 0 ] === 'keydown' )[ 1 ];
			keydownHandler( { key: 'Escape', target: handle } );

			expect( handle.closest ).toHaveBeenCalledWith(
				'[role="combobox"][aria-expanded="true"]'
			);
			expect( details.open ).toBe( true );
		} );

		it( 'should dismiss when the expanded element is not a combobox', () => {
			const dropdown = create();
			dropdown.init();
			details.open = true;

			const toggleHandler = details.addEventListener.mock.calls
				.find( ( call ) => call[ 0 ] === 'toggle' )[ 1 ];
			toggleHandler();

			// A table-of-contents section toggle: carries aria-expanded but
			// handles no keys, so Escape still belongs to the dropdown.
			const tocToggle = {
				closest: vi.fn( ( selector ) => selector.includes( 'combobox' ) ? null : {} )
			};

			const keydownHandler = win.addEventListener.mock.calls
				.find( ( call ) => call[ 0 ] === 'keydown' )[ 1 ];
			keydownHandler( { key: 'Escape', target: tocToggle } );

			expect( details.open ).toBe( false );
		} );

		it( 'should dismiss when a nested control is collapsed', () => {
			const dropdown = create();
			dropdown.init();
			details.open = true;

			const toggleHandler = details.addEventListener.mock.calls
				.find( ( call ) => call[ 0 ] === 'toggle' )[ 1 ];
			toggleHandler();

			const handle = { closest: vi.fn( () => null ) };

			const keydownHandler = win.addEventListener.mock.calls
				.find( ( call ) => call[ 0 ] === 'keydown' )[ 1 ];
			keydownHandler( { key: 'Escape', target: handle } );

			expect( details.open ).toBe( false );
		} );

		it.each( [
			[ 'a disclosure', '<details open><summary>More</summary></details>' ],
			[ 'another layer', `<div class="${ DROPDOWN_LAYER_CLASS }"></div>` ]
		] )( 'should leave Escape to %s open inside its card, wherever focus is', ( _, html ) => {
			const dropdown = create();
			dropdown.init();
			details.open = true;
			const toggleHandler = details.addEventListener.mock.calls
				.find( ( call ) => call[ 0 ] === 'toggle' )[ 1 ];
			toggleHandler();
			const card = new JSDOM( html ).window.document.body;
			target.querySelector.mockImplementation( ( selector ) => card.querySelector( selector ) );

			const keydownHandler = win.addEventListener.mock.calls
				.find( ( call ) => call[ 0 ] === 'keydown' )[ 1 ];
			keydownHandler( { key: 'Escape', target: null } );

			expect( details.open ).toBe( true );
		} );


		it( 'should leave Escape to an open Codex popover', () => {
			const dropdown = create();
			dropdown.init();
			details.open = true;
			const toggleHandler = details.addEventListener.mock.calls
				.find( ( call ) => call[ 0 ] === 'toggle' )[ 1 ];
			toggleHandler();
			const page = new JSDOM( POPOVER_HTML ).window.document;
			doc.querySelector.mockImplementation( ( selector ) => page.querySelector( selector ) );

			const keydownHandler = win.addEventListener.mock.calls
				.find( ( call ) => call[ 0 ] === 'keydown' )[ 1 ];
			keydownHandler( { key: 'Escape', target: null } );

			expect( details.open ).toBe( true );
		} );

		it( 'should not dismiss on other keys', () => {
			const dropdown = create();
			dropdown.init();
			details.open = true;

			const toggleHandler = details.addEventListener.mock.calls
				.find( ( call ) => call[ 0 ] === 'toggle' )[ 1 ];
			toggleHandler();

			const keydownHandler = win.addEventListener.mock.calls
				.find( ( call ) => call[ 0 ] === 'keydown' )[ 1 ];
			keydownHandler( { key: 'Enter', target: null } );

			expect( details.open ).toBe( true );
		} );

		it( 'should restore focus to summary when focus was inside target', () => {
			const dropdown = create();
			dropdown.init();
			details.open = true;

			const toggleHandler = details.addEventListener.mock.calls
				.find( ( call ) => call[ 0 ] === 'toggle' )[ 1 ];
			toggleHandler();

			const focusedLink = {};
			doc.activeElement = focusedLink;
			target.contains.mockImplementation( ( el ) => el === focusedLink );

			const keydownHandler = win.addEventListener.mock.calls
				.find( ( call ) => call[ 0 ] === 'keydown' )[ 1 ];
			keydownHandler( { key: 'Escape', target: null } );

			expect( details.open ).toBe( false );
			expect( summary.focus ).toHaveBeenCalledTimes( 1 );
		} );

		it( 'should not restore focus to summary when focus was outside dropdown', () => {
			const dropdown = create();
			dropdown.init();
			details.open = true;

			const toggleHandler = details.addEventListener.mock.calls
				.find( ( call ) => call[ 0 ] === 'toggle' )[ 1 ];
			toggleHandler();

			doc.activeElement = {};

			const keydownHandler = win.addEventListener.mock.calls
				.find( ( call ) => call[ 0 ] === 'keydown' )[ 1 ];
			keydownHandler( { key: 'Escape', target: null } );

			expect( details.open ).toBe( false );
			expect( summary.focus ).not.toHaveBeenCalled();
		} );
	} );

	describe( 'dismissIfExternalEventTarget', () => {
		it( 'should dismiss when click is outside target and summary', () => {
			const dropdown = create();
			dropdown.init();
			details.open = true;

			const toggleHandler = details.addEventListener.mock.calls
				.find( ( call ) => call[ 0 ] === 'toggle' )[ 1 ];
			toggleHandler();

			target.contains.mockReturnValue( false );
			summary.contains.mockReturnValue( false );

			const mousedownHandler = win.addEventListener.mock.calls
				.find( ( call ) => call[ 0 ] === 'mousedown' )[ 1 ];
			mousedownHandler( { target: {} } );

			expect( details.open ).toBe( false );
		} );

		it( 'should not dismiss when click is inside target', () => {
			const dropdown = create();
			dropdown.init();
			details.open = true;

			const toggleHandler = details.addEventListener.mock.calls
				.find( ( call ) => call[ 0 ] === 'toggle' )[ 1 ];
			toggleHandler();

			target.contains.mockReturnValue( true );

			const mousedownHandler = win.addEventListener.mock.calls
				.find( ( call ) => call[ 0 ] === 'mousedown' )[ 1 ];
			mousedownHandler( { target: {} } );

			expect( details.open ).toBe( true );
		} );

		it( 'should not dismiss when click is inside summary', () => {
			const dropdown = create();
			dropdown.init();
			details.open = true;

			const toggleHandler = details.addEventListener.mock.calls
				.find( ( call ) => call[ 0 ] === 'toggle' )[ 1 ];
			toggleHandler();

			summary.contains.mockReturnValue( true );

			const mousedownHandler = win.addEventListener.mock.calls
				.find( ( call ) => call[ 0 ] === 'mousedown' )[ 1 ];
			mousedownHandler( { target: {} } );

			expect( details.open ).toBe( true );
		} );

		// The watchlist popover, opened from a menu item but rendered at the
		// end of the body.
		it.each( [
			[ 'mousedown', 'a Codex popover', '.cdx-popover button' ],
			[ 'touchstart', 'a Codex popover', '.cdx-popover button' ],
			[ 'focusin', 'a Codex popover', '.cdx-popover button' ],
			[ 'mousedown', 'the backdrop of a Codex popover', '.cdx-popover__backdrop' ],
			[ 'touchstart', 'the backdrop of a Codex popover', '.cdx-popover__backdrop' ]
		] )( 'should not dismiss on %s in %s', ( type, _, selector ) => {
			const dropdown = create();
			dropdown.init();
			details.open = true;
			const toggleHandler = details.addEventListener.mock.calls
				.find( ( call ) => call[ 0 ] === 'toggle' )[ 1 ];
			toggleHandler();
			const page = new JSDOM( POPOVER_HTML ).window.document;

			const handler = win.addEventListener.mock.calls
				.find( ( call ) => call[ 0 ] === type )[ 1 ];
			handler( { target: page.querySelector( selector ) } );

			expect( details.open ).toBe( true );
		} );
	} );

	describe( 'dismissOnLinkClick', () => {
		it( 'should dismiss when clicking a link', () => {
			const dropdown = create();
			dropdown.init();
			details.open = true;

			const toggleHandler = details.addEventListener.mock.calls
				.find( ( call ) => call[ 0 ] === 'toggle' )[ 1 ];
			toggleHandler();

			const clickHandler = target.addEventListener.mock.calls
				.find( ( call ) => call[ 0 ] === 'click' )[ 1 ];
			clickHandler( { target: { closest: vi.fn().mockReturnValue( {} ) } } );

			expect( details.open ).toBe( false );
		} );

		it( 'should not dismiss when clicking a non-link element', () => {
			const dropdown = create();
			dropdown.init();
			details.open = true;

			const toggleHandler = details.addEventListener.mock.calls
				.find( ( call ) => call[ 0 ] === 'toggle' )[ 1 ];
			toggleHandler();

			const clickHandler = target.addEventListener.mock.calls
				.find( ( call ) => call[ 0 ] === 'click' )[ 1 ];
			clickHandler( { target: { closest: vi.fn().mockReturnValue( null ) } } );

			expect( details.open ).toBe( true );
		} );
	} );

	describe( 'bind/unbind', () => {
		it( 'should not bind listeners while persistent, since it never dismisses', () => {
			const dropdown = create();
			dropdown.init();
			details.open = true;
			details.classList.contains.mockImplementation( ( name ) => name === DROPDOWN_PERSISTENT_CLASS );

			const toggleHandler = details.addEventListener.mock.calls
				.find( ( call ) => call[ 0 ] === 'toggle' )[ 1 ];
			toggleHandler();

			expect( win.addEventListener ).not.toHaveBeenCalledWith(
				'mousedown', expect.any( Function )
			);
		} );

		it( 'should close disclosures inside its card when it closes', () => {
			const dropdown = create();
			dropdown.init();
			const inner = { open: true };
			target.querySelectorAll.mockImplementation(
				( selector ) => selector === 'details[open]' ? [ inner ] : []
			);
			details.open = false;

			const toggleHandler = details.addEventListener.mock.calls
				.find( ( call ) => call[ 0 ] === 'toggle' )[ 1 ];
			toggleHandler();

			expect( inner.open ).toBe( false );
		} );

		it( 'should bind listeners when details opens', () => {
			const dropdown = create();
			dropdown.init();
			details.open = true;

			const toggleHandler = details.addEventListener.mock.calls
				.find( ( call ) => call[ 0 ] === 'toggle' )[ 1 ];
			toggleHandler();

			expect( target.addEventListener ).toHaveBeenCalledWith(
				'click', expect.any( Function )
			);
			expect( win.addEventListener ).toHaveBeenCalledWith(
				'mousedown', expect.any( Function )
			);
			expect( win.addEventListener ).toHaveBeenCalledWith(
				'keydown', expect.any( Function ), true
			);
		} );

		it( 'should unbind listeners when details closes', () => {
			const dropdown = create();
			dropdown.init();

			// Open then close
			details.open = true;
			const toggleHandler = details.addEventListener.mock.calls
				.find( ( call ) => call[ 0 ] === 'toggle' )[ 1 ];
			toggleHandler();

			details.open = false;
			toggleHandler();

			expect( target.removeEventListener ).toHaveBeenCalledWith(
				'click', expect.any( Function )
			);
			expect( win.removeEventListener ).toHaveBeenCalledWith(
				'mousedown', expect.any( Function )
			);
			expect( win.removeEventListener ).toHaveBeenCalledWith(
				'keydown', expect.any( Function ), true
			);
		} );
	} );

	describe( 'destroy', () => {
		it( 'should remove the toggle and beforeunload listeners', () => {
			const dropdown = create();
			dropdown.init();

			dropdown.destroy();

			expect( details.removeEventListener ).toHaveBeenCalledWith(
				'toggle', expect.any( Function )
			);
			expect( win.removeEventListener ).toHaveBeenCalledWith(
				'beforeunload', expect.any( Function )
			);
		} );

		it( 'should unbind dismissal listeners when destroyed while open', () => {
			const dropdown = create();
			dropdown.init();
			details.open = true;
			const toggleHandler = details.addEventListener.mock.calls
				.find( ( call ) => call[ 0 ] === 'toggle' )[ 1 ];
			toggleHandler();

			dropdown.destroy();

			expect( win.removeEventListener ).toHaveBeenCalledWith(
				'keydown', expect.any( Function ), true
			);
			expect( target.removeEventListener ).toHaveBeenCalledWith(
				'click', expect.any( Function )
			);
		} );
	} );

	describe( 'initDropdown', () => {
		function buildContainer( parts ) {
			return {
				querySelector: vi.fn( ( selector ) => parts[ selector ] || null )
			};
		}

		it( 'should create and init a Dropdown for a complete container', () => {
			const container = buildContainer( {
				'.citizen-dropdown-details': details,
				'.citizen-dropdown-summary': summary,
				'.citizen-menu__card': target
			} );

			const dropdown = initDropdown( container, {
				window: win, document: doc, isPointerDevice: true
			} );

			expect( dropdown ).toBeInstanceOf( Dropdown );
			expect( details.addEventListener ).toHaveBeenCalledWith(
				'toggle', expect.any( Function )
			);
		} );

		it( 'should return null when the container is missing a part', () => {
			const container = buildContainer( {
				'.citizen-dropdown-details': details
			} );

			const dropdown = initDropdown( container, {
				window: win, document: doc, isPointerDevice: true
			} );

			expect( dropdown ).toBeNull();
		} );
	} );

	describe( 'addKeyhint', () => {
		it( 'should skip keyhints for non-pointer devices', () => {
			const dropdown = create( { isPointerDevice: false } );

			dropdown.init();

			expect( target.querySelectorAll ).not.toHaveBeenCalled();
		} );

		it( 'should skip keyhints when jQuery is not available', () => {
			const dropdown = create( { window: { ...win, jQuery: undefined } } );

			dropdown.init();

			expect( target.querySelectorAll ).not.toHaveBeenCalled();
		} );

		it( 'should skip keyhints when getAccessKeyPrefix is not available', () => {
			const dropdown = create( {
				window: {
					...win,
					jQuery: { fn: { updateTooltipAccessKeys: {} } }
				}
			} );

			dropdown.init();

			expect( target.querySelectorAll ).not.toHaveBeenCalled();
		} );

		it( 'should create one kbd element per modifier and the access key', () => {
			const link = {
				getAttribute: vi.fn().mockReturnValue( 'e' ),
				prepend: vi.fn(),
				querySelector: vi.fn().mockReturnValue( null )
			};
			target.querySelectorAll.mockReturnValue( [ link ] );
			const made = [];
			doc.createElement.mockImplementation( ( tag ) => {
				const el = { tag, classList: { add: vi.fn() }, setAttribute: vi.fn(), innerText: '', append: vi.fn() };
				made.push( el );
				return el;
			} );

			const dropdown = create();
			dropdown.init();

			const wrapper = made.find( ( el ) => el.tag === 'span' );
			const keys = made.filter( ( el ) => el.tag === 'kbd' );
			expect( wrapper.classList.add ).toHaveBeenCalledWith( 'citizen-keyboard-hint-keys' );
			expect( keys.map( ( el ) => el.innerText ) ).toEqual( [ '⌃', 'e' ] );
			expect( keys[ 0 ].classList.add ).toHaveBeenCalledWith( 'citizen-keyboard-hint-key' );
			expect( link.prepend ).toHaveBeenCalledWith( wrapper );
		} );

		it( 'should leave the label as the last span, where MediaWiki updates it', () => {
			const { document } = new JSDOM( `
				<ul id="menu">
					<li class="mw-list-item" id="ca-watch">
						<a href="#" accesskey="w"><span class="citizen-ui-icon"></span><span>Watch</span></a>
					</li>
				</ul>` ).window;
			const link = document.querySelector( '#ca-watch > a' );
			const dropdown = create( { target: document.getElementById( 'menu' ), document } );
			dropdown.init();

			// As updateWatchLinkAttributes() in MediaWiki's watch-ajax.js does
			link.lastElementChild.textContent = 'Unwatch';

			expect( link.textContent.trim() ).toBe( 'Unwatch' );
			expect( link.querySelector( '.citizen-ui-icon' ) ).not.toBeNull();
			expect( link.querySelectorAll( '.citizen-keyboard-hint-key' ) ).toHaveLength( 2 );
			expect( link.querySelector( '.citizen-keyboard-hint-keys' ).getAttribute( 'aria-hidden' ) ).toBe( 'true' );
		} );

		it( 'should not render a hint for a link with an empty accesskey', () => {
			const link = {
				getAttribute: vi.fn().mockReturnValue( '' ),
				prepend: vi.fn(),
				querySelector: vi.fn().mockReturnValue( null )
			};
			target.querySelectorAll.mockReturnValue( [ link ] );

			const dropdown = create();
			dropdown.init();

			expect( link.prepend ).not.toHaveBeenCalled();
		} );

		it( 'should not add a second hint to a link that already has one', () => {
			const link = {
				getAttribute: vi.fn().mockReturnValue( 'e' ),
				prepend: vi.fn(),
				querySelector: vi.fn().mockReturnValue( {} )
			};
			target.querySelectorAll.mockReturnValue( [ link ] );

			const dropdown = create();
			dropdown.init();

			expect( link.prepend ).not.toHaveBeenCalled();
		} );
	} );
} );
