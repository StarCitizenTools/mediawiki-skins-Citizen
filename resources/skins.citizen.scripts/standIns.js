const CLICK_TARGET_ATTRIBUTE = 'data-mw-citizen-click-target';

/**
 * The control that a stand-in stands in for.
 *
 * @param {Element} standIn
 * @param {Document} document
 * @return {HTMLElement|null}
 */
function getOriginal( standIn, document ) {
	return document.querySelector( standIn.getAttribute( CLICK_TARGET_ATTRIBUTE ) || '' );
}

/**
 * Pass a click on a stand-in to its original. The originals keep the handlers
 * that extensions and gadgets bound to them, so nothing is handled here.
 *
 * @param {MouseEvent} event
 * @param {Document} document
 */
function forwardClick( event, document ) {
	const target = /** @type {Element} */ ( event.target );
	const standIn = target.closest( `[${ CLICK_TARGET_ATTRIBUTE }]` );
	if ( !standIn ) {
		return;
	}
	// On a link, these ask the browser for a new tab, a new window or a download
	const isModified = event.ctrlKey || event.metaKey || event.shiftKey || event.altKey;
	if ( isModified && target.closest( 'a[href]' ) ) {
		return;
	}
	const original = getOriginal( standIn, document );
	if ( original ) {
		event.preventDefault();
		event.stopPropagation();
		original.click();
	}
}

module.exports = { CLICK_TARGET_ATTRIBUTE, getOriginal, forwardClick };
