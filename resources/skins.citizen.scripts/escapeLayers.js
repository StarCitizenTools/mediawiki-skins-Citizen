/**
 * Whose Escape it is, when more than one thing it could close is open.
 */
const
	// On an open layer in a card that closes on Escape itself, such as a main menu panel
	LAYER_CLASS = 'citizen-escape-layer',
	// Both are rendered only while a popover is open
	CODEX_POPOVER_SELECTOR = '.cdx-popover__backdrop, .cdx-popover';

/**
 * Whether Escape belongs to an expanded combobox the target is in.
 * `role="combobox"` is what marks a control that owns Escape: the table of
 * contents and notification toggles carry aria-expanded without handling
 * any key.
 *
 * @param {EventTarget|null} target
 * @return {boolean}
 */
function isInOpenCombobox( target ) {
	const element = /** @type {Element|null} */ ( target );
	return !!element && typeof element.closest === 'function' &&
		!!element.closest( '[role="combobox"][aria-expanded="true"]' );
}

/**
 * Whether Escape belongs to something open in a card rather than to the card,
 * so that one press closes one layer. That is an expanded combobox, a layer
 * in the card, or a Codex popover, like the watchlist popover, which closes
 * itself. Checked in the card rather than from focus, which can be elsewhere.
 *
 * @param {KeyboardEvent} event
 * @param {Element} card
 * @param {Document} document
 * @return {boolean}
 */
function isEscapeOwnedInside( event, card, document ) {
	return isInOpenCombobox( event.target ) ||
		!!card.querySelector( `.${ LAYER_CLASS }` ) ||
		!!document.querySelector( CODEX_POPOVER_SELECTOR );
}

/**
 * Whether a popover that the browser closes on Escape is open in an element,
 * like the site statistics in the site column. It was opened last, so the
 * press is for it.
 *
 * @param {Element} element
 * @return {boolean}
 */
function hasOpenPopover( element ) {
	return Array.from( element.querySelectorAll( '[popover]:not( [popover="manual"] )' ) )
		.some( ( popover ) => popover.matches( ':popover-open' ) );
}

module.exports = { LAYER_CLASS, isInOpenCombobox, isEscapeOwnedInside, hasOpenPopover };
