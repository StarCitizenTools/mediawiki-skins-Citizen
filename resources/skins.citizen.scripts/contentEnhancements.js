const ANNIVERSARY_CLASS = 'citizen-user-regdate-anniversary';

/**
 * @param {Object} deps
 * @param {Document} deps.document
 * @return {Object}
 */
function createContentEnhancements( { document } ) {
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

			if (
				anniversary.getMonth() !== today.getMonth() ||
				anniversary.getDate() !== today.getDate()
			) {
				return;
			}

			const cake = document.createElement( 'span' );
			cake.textContent = ' 🎂';
			cake.classList.add( ANNIVERSARY_CLASS );
			cake.setAttribute( 'aria-label', 'anniversary' );
			date.insertAdjacentElement( 'beforeend', cake );
		} );
	}

	return { init };
}

module.exports = { createContentEnhancements };
