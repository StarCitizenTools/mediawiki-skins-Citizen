/**
 * Open the main menu's groups as panels.
 *
 * Every level of the menu is in the page as nested lists, shown inline
 * without JavaScript. With it, the styles hide each group's panel from first
 * paint, and this script turns the group's label into the button that shows
 * it. With a mouse on a wide window a panel opens as a popover beside the
 * column, or beside the panel that holds its group, on a click or once the
 * pointer rests on the button. Otherwise it takes the place of the level it
 * opened from, with a button back. Arrow keys move focus within a level.
 * A column opened over the page opens the panels down to the page being
 * viewed.
 *
 * The open levels form a path, outermost first. Opening a group closes any
 * level open beside it or inside that.
 */

const { LAYER_CLASS, isInOpenCombobox, hasOpenPopover } = require( './escapeLayers.js' );

// Mirrors @min-width-breakpoint-desktop. Narrower, or by touch, panels open in place.
const FLYOUT_QUERY = '(min-width: 1120px) and (hover: hover) and (pointer: fine)';
// Long enough for a pointer passing over a row not to open it, short enough to feel immediate
const HOVER_OPEN_DELAY = 100;
const HOVER_CLOSE_DELAY = 1000;
// How long a switch to another group waits while the pointer heads for the open panel
const AIM_DELAY = 150;

const BRANCH_CLASS = 'citizen-menu__branch';
const LABEL_CLASS = 'citizen-menu__branch-label';
const PANEL_CLASS = 'citizen-menu__panel';
const HEADER_CLASS = 'citizen-menu__panel-header';
const BACK_CLASS = 'citizen-menu__panel-back';
const TITLE_CLASS = 'citizen-menu__panel-title';
const ICON_CLASS = 'citizen-menu__icon';
const ITEM_SELECTOR = 'a[href], button';
const OPEN_CLASS = 'citizen-menu__branch--open';
// On an open group whose panel shows a group open inside it in its place
const BEHIND_CLASS = 'citizen-menu__branch--behind';
// On the menu, and its section that holds the group, while a panel takes the menu's place
const MENU_BEHIND_CLASS = 'citizen-main-menu--behind';
const SECTION_BEHIND_CLASS = 'citizen-menu--behind';
// On the menu while it slides in from the side the reader moves toward
const SLIDE_FORWARD_CLASS = 'citizen-main-menu--slide-forward';
const SLIDE_BACK_CLASS = 'citizen-main-menu--slide-back';

/**
 * @typedef {{ x: number, y: number }} Point
 */

/**
 * @param {Point} a
 * @param {Point} b
 * @param {Point} c
 * @return {number} Positive on one side of the line from a to b, negative on the other
 */
function cross( a, b, c ) {
	return ( b.x - a.x ) * ( c.y - a.y ) - ( b.y - a.y ) * ( c.x - a.x );
}

/**
 * @param {Point} point
 * @param {Point} a
 * @param {Point} b
 * @param {Point} c
 * @return {boolean}
 */
function isInTriangle( point, a, b, c ) {
	const sides = [ cross( a, b, point ), cross( b, c, point ), cross( c, a, point ) ];
	return !( sides.some( ( side ) => side < 0 ) && sides.some( ( side ) => side > 0 ) );
}

/**
 * @param {Object} deps
 * @param {Document} deps.document
 * @param {Window} deps.window
 * @param {{ msg: function( string, ...string ): string }} deps.mw
 * @return {{ init: function(): void, closeAll: function(): void }}
 */
function createMainMenu( { document, window, mw } ) {
	/** @type {HTMLElement[]} */
	const path = [];
	// The pointer's last few positions, oldest first
	/** @type {Point[]} */
	const trail = [];
	/** @type {HTMLElement} */
	let menu;
	/** @type {MediaQueryList} */
	let flyoutQuery;
	// Whether the open panels are popovers
	let isFlyout = false;
	// Whether the pointer resting on its button opened the outermost, so leaving closes them
	let isHoverOpened = false;
	// Whether the open panels are those opened for the page being viewed, untouched by the reader
	let isOpenedForPage = false;
	let panelCount = 0;
	/** @type {ReturnType<typeof setTimeout>|undefined} */
	let openTimer;
	/** @type {ReturnType<typeof setTimeout>|undefined} */
	let closeTimer;

	/**
	 * @param {HTMLElement} branch
	 * @return {HTMLElement}
	 */
	function buttonOf( branch ) {
		return /** @type {HTMLElement} */ ( branch.querySelector( `:scope > .${ LABEL_CLASS }` ) );
	}

	/**
	 * @param {HTMLElement} branch
	 * @return {HTMLElement}
	 */
	function panelOf( branch ) {
		return /** @type {HTMLElement} */ ( branch.querySelector( `:scope > .${ PANEL_CLASS }` ) );
	}

	/**
	 * @param {HTMLElement} branch
	 * @return {HTMLElement|null}
	 */
	function parentOf( branch ) {
		const parent = /** @type {HTMLElement} */ ( branch.parentElement ).closest( `.${ BRANCH_CLASS }` );
		return /** @type {HTMLElement|null} */ ( parent );
	}

	/**
	 * @return {boolean} Whether a panel would open as a popover
	 */
	function canFlyout() {
		return flyoutQuery.matches && typeof menu.showPopover === 'function';
	}

	/**
	 * While a level is open, the column leaves Escape to this script. Panels
	 * opened for the page being viewed were not asked for, so until the reader
	 * opens or closes one, Escape closes the column with them.
	 */
	function syncLayer() {
		menu.classList.toggle( LAYER_CLASS, path.length > 0 && !isOpenedForPage );
	}

	/**
	 * Swap the label of a group with a panel for the button that opens it.
	 *
	 * @param {HTMLElement} branch
	 */
	function upgrade( branch ) {
		const label = branch.querySelector( `:scope > .${ LABEL_CLASS }` );
		const panel = branch.querySelector( `:scope > .${ PANEL_CLASS }` );
		if ( !label || !panel ) {
			return;
		}
		const button = document.createElement( 'button' );
		button.type = 'button';
		button.className = label.className;
		button.append( ...Array.from( label.childNodes ) );
		panel.id = `citizen-main-menu-panel-${ ++panelCount }`;
		button.setAttribute( 'aria-controls', panel.id );
		button.setAttribute( 'aria-expanded', 'false' );
		label.replaceWith( button );
	}

	/**
	 * Built when the panel first takes a level's place: a button back to that
	 * level, and the group's name, which takes focus from the hidden button. A
	 * popover hides it, as its button stays in view.
	 *
	 * @param {HTMLElement} branch
	 */
	function addHeader( branch ) {
		const panel = panelOf( branch );
		if ( panel.querySelector( `:scope > .${ HEADER_CLASS }` ) ) {
			return;
		}
		const button = buttonOf( branch );
		const parent = parentOf( branch );
		const backName = parent ?
			buttonOf( parent ).textContent || '' :
			mw.msg( 'citizen-site-column-menu-main' );

		const back = document.createElement( 'button' );
		back.type = 'button';
		back.className = BACK_CLASS;
		back.textContent = backName;
		back.setAttribute( 'aria-label', mw.msg( 'citizen-site-column-menu-back', backName ) );

		const title = document.createElement( 'div' );
		title.className = TITLE_CLASS;
		title.classList.add( ...Array.from( button.classList ).filter(
			( className ) => className.startsWith( ICON_CLASS )
		) );
		title.tabIndex = -1;
		title.textContent = button.textContent;

		const header = document.createElement( 'div' );
		header.className = HEADER_CLASS;
		header.append( back, title );
		panel.prepend( header );
	}

	/**
	 * Put each open popover beside the column, or beside the panel it opened
	 * from, with its first row level with its button, inside the window. The
	 * first goes on the side away from the window's edge, and the next
	 * follows it there unless it would not fit.
	 */
	function place() {
		// Everything is measured before any panel moves, so placing them costs one layout
		const levels = path.map( ( branch ) => {
			const panel = panelOf( branch );
			const style = window.getComputedStyle( panel );
			const margin = parseFloat( style.marginTop ) || 0;
			return {
				panel,
				margin,
				// From the margin's edge, which `top` sets, down to the first row
				inset: margin + ( parseFloat( style.borderTopWidth ) || 0 ) +
					( parseFloat( style.paddingTop ) || 0 ),
				width: panel.offsetWidth,
				height: panel.offsetHeight,
				top: panel.getBoundingClientRect().top,
				row: buttonOf( branch ).getBoundingClientRect().top
			};
		} );
		const viewport = document.documentElement;
		/** @type {{ left: number, right: number }} */
		let beside = ( menu.closest( '.citizen-menu__card' ) || menu ).getBoundingClientRect();
		let isPast = beside.left <= viewport.clientWidth - beside.right;
		// How far the panel holding the next level's button moves down
		let shift = 0;
		levels.forEach( ( level ) => {
			const width = level.width + level.margin * 2;
			const roomPast = viewport.clientWidth - beside.right;
			if ( ( isPast ? roomPast : beside.left ) < width ) {
				isPast = roomPast >= beside.left;
			}
			const left = isPast ? beside.right : beside.left - width;
			const top = Math.max( 0, Math.min(
				level.row + shift - level.inset,
				viewport.clientHeight - level.height - level.margin * 2
			) );
			level.panel.style.left = `${ left }px`;
			level.panel.style.top = `${ top }px`;
			shift = top + level.margin - level.top;
			beside = { left: left + level.margin, right: left + level.margin + level.width };
		} );
	}

	/**
	 * Whether the pointer is moving toward a panel: from where it was a few
	 * moves ago into the triangle that point makes with the panel's near edge.
	 *
	 * @param {HTMLElement} panel
	 * @return {boolean}
	 */
	function isHeadingFor( panel ) {
		const from = trail[ 0 ];
		const to = trail[ trail.length - 1 ];
		if ( !from || ( from.x === to.x && from.y === to.y ) ) {
			return false;
		}
		const box = panel.getBoundingClientRect();
		const x = from.x < box.left ? box.left : box.right;
		return isInTriangle( to, from, { x, y: box.top }, { x, y: box.bottom } );
	}

	function cancelHoverClose() {
		clearTimeout( closeTimer );
		closeTimer = undefined;
	}

	function scheduleHoverClose() {
		if ( closeTimer === undefined ) {
			closeTimer = setTimeout( closeAll, HOVER_CLOSE_DELAY );
		}
	}

	/**
	 * Close the innermost open level.
	 *
	 * @return {HTMLElement} the group it belonged to
	 */
	function closeLevel() {
		// Nor does a group the pointer was about to switch to open later
		clearTimeout( openTimer );
		const branch = /** @type {HTMLElement} */ ( path.pop() );
		const panel = panelOf( branch );
		const parent = path[ path.length - 1 ];
		branch.classList.remove( OPEN_CLASS, BEHIND_CLASS );
		buttonOf( branch ).setAttribute( 'aria-expanded', 'false' );
		if ( isFlyout ) {
			// Hides the popover too
			panel.removeAttribute( 'popover' );
			panel.style.removeProperty( 'left' );
			panel.style.removeProperty( 'top' );
		} else if ( parent ) {
			parent.classList.remove( BEHIND_CLASS );
		} else {
			menu.classList.remove( MENU_BEHIND_CLASS );
			const section = branch.closest( `.${ SECTION_BEHIND_CLASS }` );
			if ( section ) {
				section.classList.remove( SECTION_BEHIND_CLASS );
			}
		}

		if ( path.length === 0 ) {
			isFlyout = false;
			isHoverOpened = false;
			isOpenedForPage = false;
			cancelHoverClose();
			unbindWhileOpen();
		}
		syncLayer();
		return branch;
	}

	function closeAll() {
		// Nor does a panel the pointer was about to open open later
		clearTimeout( openTimer );
		closeInside( null );
	}

	/**
	 * @param {HTMLElement|null} level The group whose panel stays open, or null for none
	 */
	function closeInside( level ) {
		while ( path.length > 0 && path[ path.length - 1 ] !== level ) {
			closeLevel();
		}
	}

	/**
	 * @param {HTMLElement} branch
	 * @param {Object} [options]
	 * @param {boolean} [options.isHover] Whether the pointer resting on its button opens it
	 * @param {boolean} [options.takesFocus] Whether a panel that hides its button
	 *  takes focus in its place, as it does when the reader opens it
	 * @param {string} [options.pointerType] What pressed its button, if a pointer did
	 */
	function open( branch, { isHover = false, takesFocus = true, pointerType = '' } = {} ) {
		clearTimeout( openTimer );
		cancelHoverClose();
		const parent = parentOf( branch );
		closeInside( parent );
		const panel = panelOf( branch );

		if ( path.length === 0 ) {
			// A finger opens in place, even on a screen that also has a mouse
			isFlyout = canFlyout() && pointerType !== 'touch';
			isHoverOpened = isFlyout && isHover;
			bindWhileOpen();
		}
		path.push( branch );
		branch.classList.add( OPEN_CLASS );
		buttonOf( branch ).setAttribute( 'aria-expanded', 'true' );
		syncLayer();

		if ( isFlyout ) {
			panel.setAttribute( 'popover', 'manual' );
			panel.showPopover();
			place();
			return;
		}
		addHeader( branch );
		if ( parent ) {
			parent.classList.add( BEHIND_CLASS );
		} else {
			menu.classList.add( MENU_BEHIND_CLASS );
			const section = branch.closest( '.citizen-menu' );
			if ( section ) {
				section.classList.add( SECTION_BEHIND_CLASS );
			}
			menu.scrollTop = 0;
		}
		// The panel hides the button that opened it
		if ( takesFocus ) {
			/** @type {HTMLElement} */ ( panel.querySelector( `.${ TITLE_CLASS }` ) ).focus();
		}
	}

	/**
	 * Open the panels down to the page being viewed, in place, so a column
	 * opened over the page shows where the reader is. Beside the column they
	 * would cover more of the page, so there, as in a docked column, the
	 * groups that hold the page are only marked.
	 */
	function openCurrent() {
		const current = menu.querySelector( 'a[aria-current="page"]' );
		/** @type {HTMLElement[]} */
		const branches = [];
		let branch = current && /** @type {HTMLElement|null} */ ( current.closest( `.${ BRANCH_CLASS }` ) );
		while ( branch ) {
			branches.unshift( branch );
			branch = parentOf( branch );
		}
		if ( branches.length > 0 && !canFlyout() ) {
			branches.forEach( ( level ) => open( level, { takesFocus: false } ) );
			isOpenedForPage = true;
			syncLayer();
		}
	}

	/**
	 * @param {MouseEvent} event
	 */
	function onClick( event ) {
		isOpenedForPage = false;
		syncLayer();
		const target = /** @type {Element} */ ( event.target );
		if ( target.closest( `.${ BACK_CLASS }` ) ) {
			buttonOf( closeLevel() ).focus();
			slide( SLIDE_BACK_CLASS );
			return;
		}
		const button = target.closest( `button.${ LABEL_CLASS }` );
		const branch = button && /** @type {HTMLElement} */ ( button.parentElement );
		if ( !branch ) {
			return;
		}
		const wasHoverOpened = isHoverOpened;
		// A click keeps open the panels the pointer opened
		isHoverOpened = false;
		cancelHoverClose();
		if ( !branch.classList.contains( OPEN_CLASS ) ) {
			open( branch, { pointerType: /** @type {PointerEvent} */ ( event ).pointerType } );
			if ( !isFlyout ) {
				slide( SLIDE_FORWARD_CLASS );
			}
		} else if ( !wasHoverOpened ) {
			closeInside( parentOf( branch ) );
		}
	}

	/**
	 * Escape closes one level, and gives focus back to its button if it was
	 * in the level. A panel open in place covers nothing, so only a press from
	 * the site column closes it.
	 *
	 * @param {KeyboardEvent} event
	 */
	function onEscape( event ) {
		const target = /** @type {Element} */ ( event.target );
		if ( event.key !== 'Escape' || isInOpenCombobox( target ) ) {
			return;
		}
		const column = menu.closest( '.citizen-site-column' ) || menu;
		if ( !isFlyout && !column.contains( target ) && target !== document.body ) {
			return;
		}
		// The browser closes the column, with these, or what is open over them
		if ( isOpenedForPage || hasOpenPopover( menu.closest( '.citizen-menu__card' ) || menu ) ) {
			return;
		}
		const branch = path[ path.length - 1 ];
		const hadFocus = branch.contains( document.activeElement );
		const isInPlace = !isFlyout;
		closeLevel();
		if ( hadFocus ) {
			buttonOf( branch ).focus();
		}
		if ( isInPlace ) {
			slide( SLIDE_BACK_CLASS );
		}
	}

	/**
	 * Slide the menu in as a level opens in place or closes, so the reader
	 * sees which way they went: the styles animate it while it has the class.
	 * Panels the menu opens by itself, as the column opens, do not slide.
	 *
	 * @param {string} className
	 */
	function slide( className ) {
		menu.classList.remove( SLIDE_FORWARD_CLASS, SLIDE_BACK_CLASS );
		menu.classList.add( className );
	}

	/**
	 * @param {Event} event
	 */
	function onPointerdown( event ) {
		if ( isFlyout && !menu.contains( /** @type {Node} */ ( event.target ) ) ) {
			closeAll();
		}
	}

	/**
	 * @param {FocusEvent} event
	 */
	function onFocusout( event ) {
		const next = /** @type {Node|null} */ ( event.relatedTarget );
		if ( isFlyout && next && !menu.contains( next ) ) {
			closeAll();
		}
	}

	/**
	 * Focus in a panel the pointer opened keeps it open, as a click does, so
	 * the pointer leaving does not close it under the reader.
	 *
	 * @param {FocusEvent} event
	 */
	function onFocusin( event ) {
		const target = /** @type {Node} */ ( event.target );
		if ( isHoverOpened && panelOf( path[ 0 ] ).contains( target ) ) {
			isHoverOpened = false;
			cancelHoverClose();
		}
	}

	/**
	 * A panel that opened one way does not carry over to the other. Focus in
	 * it goes back to the button that opened the first, which stays in view.
	 */
	function onFlyoutChange() {
		const first = path[ 0 ];
		const hadFocus = first && panelOf( first ).contains( document.activeElement );
		closeAll();
		if ( hadFocus ) {
			buttonOf( first ).focus();
		}
	}

	/**
	 * Open the group the pointer is over, if its panel would be a popover:
	 * after a moment's rest when no group beside it is open, and at once when
	 * one is, unless the pointer is heading for that one's panel. Then it
	 * waits until the pointer stops or turns.
	 *
	 * @param {HTMLElement} branch
	 */
	function hoverOpen( branch ) {
		const parent = parentOf( branch );
		if ( branch.classList.contains( OPEN_CLASS ) || !canFlyout() || ( parent && !isFlyout ) ) {
			return;
		}
		const beside = path[ parent ? path.indexOf( parent ) + 1 : 0 ];
		if ( !beside ) {
			openTimer = setTimeout( () => open( branch, { isHover: true } ), HOVER_OPEN_DELAY );
		} else if ( isHeadingFor( panelOf( beside ) ) ) {
			const at = trail[ trail.length - 1 ];
			// Moving on from the button clears this, so the pointer is still over it
			openTimer = setTimeout( () => {
				if ( trail[ trail.length - 1 ] === at ) {
					open( branch, { isHover: true } );
				} else {
					hoverOpen( branch );
				}
			}, AIM_DELAY );
		} else {
			open( branch, { isHover: true } );
		}
	}

	/**
	 * The pointer opens the group it is over, and leaving the panels it
	 * opened closes them after a delay.
	 *
	 * @param {PointerEvent} event
	 */
	function onPointerover( event ) {
		if ( event.pointerType !== 'mouse' ) {
			return;
		}
		// It comes before the move that brought the pointer here
		track( event );
		const target = /** @type {Element} */ ( event.target );
		if ( isFlyout && path[ 0 ].contains( target ) ) {
			cancelHoverClose();
		} else if ( isHoverOpened ) {
			scheduleHoverClose();
		}
		clearTimeout( openTimer );
		const button = target.closest( `button.${ LABEL_CLASS }` );
		if ( button ) {
			hoverOpen( /** @type {HTMLElement} */ ( button.parentElement ) );
		}
	}

	/**
	 * @param {PointerEvent} event
	 */
	function track( event ) {
		const last = trail[ trail.length - 1 ];
		if ( event.pointerType !== 'mouse' || ( last && last.x === event.clientX && last.y === event.clientY ) ) {
			return;
		}
		trail.push( { x: event.clientX, y: event.clientY } );
		if ( trail.length > 3 ) {
			trail.shift();
		}
	}

	/**
	 * @param {PointerEvent} event
	 */
	function onPointerleave( event ) {
		if ( event.pointerType !== 'mouse' ) {
			return;
		}
		clearTimeout( openTimer );
		if ( isHoverOpened ) {
			scheduleHoverClose();
		}
	}

	/**
	 * A popover's buttons scroll with the panel that holds them, but the
	 * innermost holds no open group's button.
	 *
	 * @param {Event} event
	 */
	function onScroll( event ) {
		if ( event.target !== panelOf( path[ path.length - 1 ] ) ) {
			place();
		}
	}

	/**
	 * @param {Element} element
	 * @return {HTMLElement} the innermost panel that holds it, or the menu
	 */
	function levelOf( element ) {
		return /** @type {HTMLElement} */ ( element.closest( `.${ PANEL_CLASS }` ) || menu );
	}

	/**
	 * The links and buttons a level shows, with its name, in order. A popover
	 * hides its header.
	 *
	 * @param {HTMLElement} level
	 * @return {HTMLElement[]}
	 */
	function entriesOf( level ) {
		const isPopover = level.hasAttribute( 'popover' );
		const entries = /** @type {HTMLElement[]} */ (
			Array.from( level.querySelectorAll( `${ ITEM_SELECTOR }, .${ TITLE_CLASS }` ) )
		);
		return entries.filter( ( entry ) => levelOf( entry ) === level &&
			!( isPopover && entry.closest( `.${ HEADER_CLASS }` ) ) );
	}

	/**
	 * @param {HTMLElement} entry
	 * @return {boolean} Whether it is a link or button, not a level's name
	 */
	function isItem( entry ) {
		return entry.matches( ITEM_SELECTOR );
	}

	/**
	 * Arrow keys move focus within the level that has it, from an item or the
	 * level's name, and never open or close one: up and down to the previous
	 * and next item, Home and End to the first and last. Down, or the arrow
	 * that points at it, moves from the button of a popover into it.
	 *
	 * @param {KeyboardEvent} event
	 */
	function onKeydown( event ) {
		const target = /** @type {HTMLElement} */ ( event.target );
		if (
			event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
			!( target.matches( ITEM_SELECTOR ) || target.classList.contains( TITLE_CLASS ) )
		) {
			return;
		}
		const branch = /** @type {HTMLElement} */ ( target.parentElement );
		let next;
		if ( isFlyout && path.includes( branch ) && target === buttonOf( branch ) &&
			( event.key === 'ArrowDown' || event.key === towardPanelOf( branch ) )
		) {
			next = entriesOf( panelOf( branch ) ).find( isItem );
		} else {
			// The level's name sits between its button back and its list
			const entries = entriesOf( levelOf( target ) );
			const position = entries.indexOf( target );
			const items = entries.filter( isItem );
			switch ( event.key ) {
				case 'ArrowUp':
					next = entries.slice( 0, Math.max( position, 0 ) ).filter( isItem ).pop();
					break;
				case 'ArrowDown':
					next = entries.slice( position + 1 ).find( isItem );
					break;
				case 'Home':
					next = items[ 0 ];
					break;
				case 'End':
					next = items[ items.length - 1 ];
					break;
			}
		}
		if ( next ) {
			event.preventDefault();
			next.focus();
		}
	}

	/**
	 * @param {HTMLElement} branch An open group whose panel is a popover
	 * @return {string} The arrow key that points from its button at its panel
	 */
	function towardPanelOf( branch ) {
		const panel = panelOf( branch ).getBoundingClientRect();
		return panel.left < buttonOf( branch ).getBoundingClientRect().left ? 'ArrowLeft' : 'ArrowRight';
	}

	/**
	 * Popovers need placing as the window or the menu changes, and the
	 * pointer's moves to tell where it heads.
	 */
	function bindWhileOpen() {
		window.addEventListener( 'keydown', onEscape );
		if ( isFlyout ) {
			window.addEventListener( 'resize', place );
			document.addEventListener( 'pointerdown', onPointerdown );
			menu.addEventListener( 'pointermove', track, { passive: true } );
			// Captured, as scrolling does not bubble
			menu.addEventListener( 'scroll', onScroll, { passive: true, capture: true } );
		}
	}

	function unbindWhileOpen() {
		window.removeEventListener( 'keydown', onEscape );
		window.removeEventListener( 'resize', place );
		document.removeEventListener( 'pointerdown', onPointerdown );
		menu.removeEventListener( 'pointermove', track );
		menu.removeEventListener( 'scroll', onScroll, { capture: true } );
		trail.length = 0;
	}

	function init() {
		const found = /** @type {HTMLElement|null} */ ( document.querySelector( '.citizen-main-menu' ) );
		const branches = found ? found.querySelectorAll( `.${ BRANCH_CLASS }` ) : [];
		if ( !found || branches.length === 0 ) {
			return;
		}
		menu = found;
		branches.forEach( ( branch ) => upgrade( /** @type {HTMLElement} */ ( branch ) ) );
		flyoutQuery = window.matchMedia( FLYOUT_QUERY );

		menu.addEventListener( 'click', onClick );
		menu.addEventListener( 'animationend', ( event ) => {
			if ( event.target === menu ) {
				menu.classList.remove( SLIDE_FORWARD_CLASS, SLIDE_BACK_CLASS );
			}
		} );
		menu.addEventListener( 'keydown', onKeydown );
		menu.addEventListener( 'focusin', onFocusin );
		menu.addEventListener( 'focusout', onFocusout );
		menu.addEventListener( 'pointerover', onPointerover );
		menu.addEventListener( 'pointerleave', onPointerleave );
		flyoutQuery.addEventListener( 'change', onFlyoutChange );
		// Nor does one stay open behind a closed column, or in a page kept for going back
		const card = menu.closest( '.citizen-menu__card' );
		if ( card ) {
			card.addEventListener( 'toggle', () => {
				if ( card.matches( ':popover-open' ) ) {
					openCurrent();
				} else {
					closeAll();
				}
			} );
			// Opened before this script ran
			if ( card.matches( ':popover-open' ) ) {
				openCurrent();
			}
		}
		window.addEventListener( 'pagehide', closeAll );
	}

	return { init, closeAll };
}

module.exports = {
	createMainMenu
};
