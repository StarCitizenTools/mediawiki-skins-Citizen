// `alt` is deliberately absent: MediaWiki names both `alt` and `option`, and
// they are different keys, so ⌥ would advertise a key Windows and Linux lack.
const MODIFIER_GLYPHS = {
	ctrl: '⌃',
	shift: '⇧',
	option: '⌥'
};

/**
 * Show the access key of each link in a card, to readers with a pointer.
 *
 * @param {Element} card
 * @param {Object} deps
 * @param {Document} deps.document
 * @param {any} deps.window
 */
function addKeyhints( card, { document, window } ) {
	if (
		!window.matchMedia( '(hover: hover) and (pointer: fine)' ).matches ||
		!window.jQuery ||
		!window.jQuery.fn.updateTooltipAccessKeys ||
		!window.jQuery.fn.updateTooltipAccessKeys.getAccessKeyPrefix
	) {
		return;
	}

	const links = card.querySelectorAll( '.mw-list-item > a[accesskey]' );
	links.forEach( ( link ) => {
		const accessKey = link.getAttribute( 'accesskey' );
		if ( !accessKey ) {
			return;
		}
		// Dash-separated modifier names: `ctrl-option-` on a Mac,
		// `alt-shift-` elsewhere. Split before substituting so each
		// modifier gets its own cap.
		const prefix = window.jQuery.fn.updateTooltipAccessKeys.getAccessKeyPrefix();
		const tokens = prefix.split( '-' ).filter( Boolean ).concat( accessKey );
		const keys = document.createElement( 'span' );
		keys.classList.add( 'citizen-keyboard-hint-keys' );
		// Browsers already expose the access key to assistive technology
		keys.setAttribute( 'aria-hidden', 'true' );
		tokens.forEach( ( token ) => {
			const keyhint = document.createElement( 'kbd' );
			keyhint.classList.add( 'citizen-keyboard-hint-key' );
			keyhint.innerText = MODIFIER_GLYPHS[ token ] || token;
			keys.append( keyhint );
		} );
		// Before the label: MediaWiki's watch-ajax.js writes the new label
		// into the link's last span. KeyboardHint.less shows the hint last.
		link.prepend( keys );
	} );
}

module.exports = { addKeyhints };
