const {
	isMacPlatform,
	isLetterPressed,
	isAltGraphChar,
	isAccessKeyChord
} = require( './keyboardLayout.js' );

const SEARCH_SHORTCUT = 'citizen-feature-search-shortcut';

/**
 * @param {Document} document
 * @return {boolean}
 */
function isSlashEnabled( document ) {
	return !document.documentElement.classList.contains( SEARCH_SHORTCUT + '-clientpref-0' );
}

/**
 * Check if the element is a HTML form element or content editable.
 * Used to gate keyboard shortcuts so typing in an input does not
 * accidentally open the command palette.
 *
 * @param {HTMLElement} element
 * @return {boolean}
 */
function isFormField( element ) {
	if ( !( element instanceof HTMLElement ) ) {
		return false;
	}
	const name = element.nodeName.toLowerCase();
	const type = ( element.getAttribute( 'type' ) || '' ).toLowerCase();
	return ( name === 'select' ||
        name === 'textarea' ||
        ( name === 'input' && type !== 'submit' && type !== 'reset' && type !== 'checkbox' && type !== 'radio' ) ||
        element.isContentEditable );
}

/**
 * The chords that open the command palette.
 *
 * A flat list rather than a branching chain, so each entry sees the untouched
 * event and adding one cannot change what another matches.
 *
 * @type {Array<function( KeyboardEvent, boolean, Document ): boolean>}
 */
const OPEN_SHORTCUTS = [
	// "/". A bare Ctrl or Command means a chord, but AltGr types "/" on some
	// layouts and Windows delivers that as Ctrl+Alt.
	( event, isMac, document ) => event.key === '/' && isSlashEnabled( document ) &&
		!event.metaKey &&
		( !event.ctrlKey || isAltGraphChar( event, isMac ) ),

	// Ctrl+K, or Command+K on a Mac. Any further modifier makes it someone
	// else's chord — Ctrl+Shift+K opens the browser console.
	( event ) => ( event.ctrlKey || event.metaKey ) &&
		!event.altKey &&
		!event.shiftKey &&
		isLetterPressed( event, 'k' ),

	// "F" is the access key MediaWiki assigns to search; its modifiers are
	// platform-dependent.
	( event, isMac ) => isAccessKeyChord( event, isMac ) && isLetterPressed( event, 'f' )
];

/**
 * Bind keyboard shortcuts that open the command palette.
 *
 * @param {Window} window
 * @param {Document} document
 * @param {Function} triggerOpen
 * @return {void}
 */
function bindOpenOnSlash( window, document, triggerOpen ) {
	const isMac = isMacPlatform( window.navigator );

	const onExpandOnSlash = ( /** @type {KeyboardEvent} */ event ) => {
		const isKeyPressed = OPEN_SHORTCUTS.some( ( match ) => match( event, isMac, document ) );
		if ( isKeyPressed && !isFormField( event.target ) ) {
			// Firefox quickfind would otherwise intercept "/"
			event.preventDefault();
			triggerOpen();
		}
	};

	window.addEventListener( 'keydown', onExpandOnSlash, true );
}

/**
 * Bind external `.citizen-search-trigger` links (with optional
 * `data-citizen-search-prefill`) to open the palette with optional
 * prefill text.
 *
 * @param {Document} document
 * @param {Function} triggerOpen
 * @return {void}
 */
function bindSearchTrigger( document, triggerOpen ) {
	document.querySelectorAll( '.citizen-search-trigger' ).forEach( ( trigger ) => {
		const handleOpen = () => {
			triggerOpen( trigger.dataset.citizenSearchPrefill || null );
		};

		trigger.addEventListener( 'click', handleOpen );

		trigger.addEventListener( 'keydown', ( /** @type {KeyboardEvent} */ event ) => {
			// Keydown bubbles up from a focused descendant, such as a link or a
			// form field, which needs Enter and Space for itself.
			if ( event.target !== trigger ) {
				return;
			}
			// `key`, not `code`: the numpad Enter key reports code 'NumpadEnter'.
			if ( event.key === 'Enter' || event.key === ' ' ) {
				event.preventDefault();
				handleOpen();
			}
		} );
	} );
}

/**
 * Initializes the search functionality (keyboard shortcuts and
 * auxiliary triggers). The command palette itself is owned by
 * `commandPalette.js`; this module just routes user intent to it.
 *
 * @param {Object} deps
 * @param {Window} deps.window
 * @param {Document} deps.document
 * @param {Function} deps.triggerOpen
 * @param {{add: Function}} [deps.preferencesChanged]
 * @return {void}
 */
function initSearch( { window, document, triggerOpen, preferencesChanged } ) {
	bindOpenOnSlash( window, document, triggerOpen );
	bindSearchTrigger( document, triggerOpen );

	const button = document.getElementById( 'citizen-search-button' );
	const withShortcut = button?.title;
	const syncHint = () => {
		if ( button && withShortcut ) {
			// The button text is the localized title without the shortcut hint.
			button.title = isSlashEnabled( document ) ? withShortcut : button.textContent.trim();
		}
	};
	syncHint();
	if ( preferencesChanged ) {
		preferencesChanged.add( syncHint );
		window.addEventListener( 'pageshow', ( event ) => {
			if ( event.persisted ) {
				// A different page may have changed the shortcut since this one was cached.
				window.clientPrefs?.( [ SEARCH_SHORTCUT ] );
				syncHint();
			}
		} );
	}
}

module.exports = {
	init: initSearch
};
