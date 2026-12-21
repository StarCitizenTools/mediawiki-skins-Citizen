const ANNIVERSARY_CLASS = 'citizen-user-regdate-anniversary';

/**
 * @param {Object} deps
 * @param {Document} deps.document
 * @param {Object} deps.mw
 * @return {Object}
 */
function createContentEnhancements( { document, mw } ) {
	/**
	 * @return {void}
	 */
	function init() {
		addUserAnniversary();
	}

	/**
	 * Append cake emoji to user registration date if it's the user's anniversary
	 *
	 * @return {void}
	 */
	function addUserAnniversary() {
		document.querySelectorAll( '.citizen-user-regdate' ).forEach( ( date ) => {
			if ( date.querySelector( `.${ ANNIVERSARY_CLASS }` ) ) {
				return;
			}
			const timestamp = date.getAttribute( 'datetime' );
			const anniversary = new Date( timestamp );
			const today = new Date();
			// In a common year, February 29 rolls over to March 1
			const celebrated = new Date( anniversary );
			celebrated.setFullYear( today.getFullYear() );

			if (
				anniversary.getFullYear() >= today.getFullYear() ||
				celebrated.getMonth() !== today.getMonth() ||
				celebrated.getDate() !== today.getDate()
			) {
				return;
			}

			const cake = document.createElement( 'span' );
			cake.textContent = ' 🎂';
			cake.classList.add( ANNIVERSARY_CLASS );
			// aria-label is ignored on a span that has no role
			cake.setAttribute( 'role', 'img' );
			cake.setAttribute( 'aria-label', mw.message( 'citizen-user-regdate-anniversary' ).text() );
			date.insertAdjacentElement( 'beforeend', cake );
		} );
	}

	return { init };
}

module.exports = { createContentEnhancements };
