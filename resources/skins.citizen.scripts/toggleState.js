/**
 * Set the state of a button that collapses something. Its title says what a
 * press does, which the button's name and state do not.
 *
 * Listed in the packageFiles of skins.citizen.scripts and skins.citizen.toc,
 * which both need its messages.
 *
 * @param {Element} toggle
 * @param {boolean} isExpanded
 * @param {Object} mw
 */
function setToggleState( toggle, isExpanded, mw ) {
	toggle.setAttribute( 'aria-expanded', String( isExpanded ) );
	toggle.setAttribute( 'title', mw.msg( isExpanded ? 'collapsible-collapse' : 'collapsible-expand' ) );
}

module.exports = { setToggleState };
