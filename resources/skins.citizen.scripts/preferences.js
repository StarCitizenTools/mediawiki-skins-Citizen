const MODULE = 'skins.citizen.preferences';
const { bindIntentPrefetch } = require( './intentPrefetch.js' );
const { usingWithVue } = require( './vueBatch.js' );

/**
 * @param {Object} deps
 * @param {Document} deps.document
 * @param {Object} deps.mw
 * @return {Object}
 */
function createPreferences( { document, mw } ) {
	/**
	 * Wire intent prefetching, lazy loading, and failure recovery for the
	 * preferences dropdown. The skeleton and error markup are server-rendered
	 * inside #citizen-preferences-content; Vue's mount() replaces them when
	 * the module finishes loading.
	 *
	 * @return {void}
	 */
	function init() {
		const card = document.getElementById( 'citizen-preferences-dropdown__card' );
		const button = document.querySelector( '[popovertarget="citizen-preferences-dropdown__card"]' );
		const contentEl = document.getElementById( 'citizen-preferences-content' );
		if ( !card || !button || !contentEl ) {
			return;
		}

		const skeletonEl = contentEl.querySelector( '.citizen-preferences-skeleton' );
		const errorEl = contentEl.querySelector( '.citizen-preferences-error' );
		const retryBtn = errorEl ?
			errorEl.querySelector( '.citizen-preferences-error__retry' ) :
			null;

		let loading = false;
		let mounted = false;

		function showSkeleton() {
			if ( errorEl ) {
				errorEl.hidden = true;
			}
			if ( skeletonEl ) {
				skeletonEl.hidden = false;
				skeletonEl.setAttribute( 'aria-busy', 'true' );
			}
		}

		function showError() {
			if ( skeletonEl ) {
				skeletonEl.setAttribute( 'aria-busy', 'false' );
				skeletonEl.hidden = true;
			}
			if ( errorEl ) {
				errorEl.hidden = false;
			}
		}

		const cancelPrefetch = bindIntentPrefetch( button, MODULE, mw, { vue: true } );

		function load() {
			if ( mounted || loading ) {
				return;
			}
			loading = true;
			showSkeleton();

			usingWithVue( MODULE, mw ).then(
				() => {
					mounted = true;
					loading = false;
					cancelPrefetch();
				},
				() => {
					showError();
					loading = false;
				}
			);
		}

		card.addEventListener( 'toggle', () => {
			if ( card.matches( ':popover-open' ) ) {
				load();
			}
		} );

		if ( retryBtn ) {
			retryBtn.addEventListener( 'click', load );
		}
	}

	return { init };
}

module.exports = { createPreferences };
