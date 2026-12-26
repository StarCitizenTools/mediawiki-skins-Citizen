/**
 * Command palette mode for searching and exploring categories.
 *
 * States:
 *  - root, empty input: lists the current page's categories from
 *    mw.config.get('wgCategories'), no API call.
 *  - root, typed query: prefixsearch on the Category namespace.
 *  - drilled, empty input: first page of categorymembers of the deepest
 *    stack entry, subcategories first then pages.
 *  - drilled, typed query: members of that category, followed across a
 *    limited number of continuation pages and cached for the category,
 *    then filtered client-side by case-insensitive title startsWith.
 */
const { cdxIconTag, cdxIconArticle, cdxIconEdit } = require( '../icons.json' );
const isAbortError = require( '../utils/isAbortError.js' );
const config = require( '../config.json' );
const { defineMode } = require( '../services/defineMode.js' );

const CATEGORY_NS_ID = 14;
const CATEGORY_NS_NAME = 'Category';
// Every result is rendered as a row, so this caps both the browsed page and
// the filtered matches.
const MEMBER_RESULT_LIMIT = 50;
// Filtering looks past the first page, but a category can hold any number of
// members, so the walk stops after a fixed number of requests. 500 is the most
// the API returns to a user without the apihighlimits right.
const MEMBER_WALK_LIMIT = 500;
const MEMBER_WALK_MAX_REQUESTS = 10;

/**
 * Strip the namespace prefix from the title of a page in the Category
 * namespace. The prefix is the wiki's own name for the namespace, such as
 * `分类:` on a Simplified Chinese wiki, not necessarily `Category:`.
 *
 * @param {string} title
 * @return {string}
 */
function stripPrefix( title ) {
	return title ? title.slice( title.indexOf( ':' ) + 1 ) : '';
}

/**
 * Build a CommandPaletteItem for a category result (drillable).
 *
 * @param {string} bareTitle Title without the Category: prefix.
 * @return {Object}
 */
function adaptCategoryItem( bareTitle ) {
	// No url is set on category results: drilling, not navigation, is the
	// primary action. Setting url would render the item as an <a> tag and
	// the browser would follow it on mouse click before the Vue handler
	// could fire pushModeContext. The "view" action below restores the
	// path to the actual Category: page.
	const categoryTitle = CATEGORY_NS_NAME + ':' + bareTitle;
	return {
		id: 'citizen-command-palette-item-category-' + bareTitle,
		thumbnailIcon: cdxIconTag,
		type: 'category',
		label: bareTitle,
		value: bareTitle,
		highlightQuery: true,
		actions: [
			{
				id: 'view',
				label: mw.message( 'citizen-command-palette-action-view' ).text(),
				icon: cdxIconArticle,
				url: mw.util.getUrl( categoryTitle )
			},
			{
				id: 'edit',
				label: mw.message( 'edit' ).text(),
				icon: cdxIconEdit,
				url: mw.util.getUrl( categoryTitle, { action: 'edit' } )
			}
		]
	};
}

/**
 * Build a CommandPaletteItem for a member page (terminal).
 *
 * @param {{title: string}} apiPage
 * @return {Object}
 */
function adaptPageItem( apiPage ) {
	return {
		id: 'citizen-command-palette-item-categorymember-' + apiPage.title,
		thumbnailIcon: cdxIconArticle,
		type: 'page',
		label: apiPage.title,
		url: mw.util.getUrl( apiPage.title ),
		highlightQuery: true,
		actions: [
			{
				id: 'edit',
				label: mw.message( 'edit' ).text(),
				icon: cdxIconEdit,
				url: mw.util.getUrl( apiPage.title, { action: 'edit' } )
			}
		]
	};
}

/**
 * Filter results client-side by case-insensitive title prefix.
 *
 * @param {Array<Object>} items
 * @param {string} subQuery
 * @return {Array<Object>}
 */
function filterByPrefix( items, subQuery ) {
	if ( !subQuery ) {
		return items;
	}
	const lower = subQuery.toLowerCase();
	return items.filter( ( item ) => item.label.toLowerCase().startsWith( lower ) );
}

/**
 * Returns the current page's categories from MediaWiki config.
 *
 * @return {Array<Object>}
 */
function getCurrentPageCategoryItems() {
	const cats = mw.config.get( 'wgCategories' ) || [];
	return cats.map( adaptCategoryItem );
}

/**
 * Split raw categorymembers into subcategory items followed by page items.
 *
 * Continuation pages arrive in sort-key order, so the split has to happen
 * after every page is collected. Splitting each response on its own would
 * put a later subcategory behind an earlier page.
 *
 * @param {Array<{ns: number, title: string}>} members
 * @return {Array<Object>}
 */
function adaptMembers( members ) {
	const subcats = [];
	const pages = [];
	members.forEach( ( m ) => {
		if ( m.ns === CATEGORY_NS_ID ) {
			subcats.push( adaptCategoryItem( stripPrefix( m.title ) ) );
		} else {
			pages.push( adaptPageItem( m ) );
		}
	} );
	return subcats.concat( pages );
}

/**
 * Factory for the category mode.
 *
 * @param {typeof mw.Api} ApiConstructor mw.Api constructor.
 * @return {Object}
 */
function createCategoryMode( ApiConstructor ) {
	// Full member lists keyed by bare category title. Filtering reads this
	// so each keystroke does not re-walk the category. A failed or partial
	// walk is not stored, so the next filter retries.
	/** @type {Map<string, Array<Object>>} */
	const fullMemberCache = new Map();
	/** @type {Map<string, Promise<Array<Object>>>} */
	const fullMemberInflight = new Map();

	async function searchCategories( subQuery, signal ) {
		const api = new ApiConstructor();
		try {
			const data = await api.get( {
				action: 'query',
				format: 'json',
				list: 'prefixsearch',
				pssearch: subQuery,
				psnamespace: CATEGORY_NS_ID,
				pslimit: 10,
				maxage: config.wgSearchSuggestCacheExpiry,
				smaxage: config.wgSearchSuggestCacheExpiry
			}, { signal } );

			const hits = data?.query?.prefixsearch || [];
			return hits.map( ( hit ) => adaptCategoryItem( stripPrefix( hit.title ) ) );
		} catch ( error ) {
			if ( isAbortError( error ) ) {
				return [];
			}
			mw.log.error( '[commandPalette] Category prefixsearch failed:', error );
			return [];
		}
	}

	/**
	 * @param {string} bareTitle
	 * @param {AbortSignal|undefined} signal
	 * @param {number} limit
	 * @param {string} [cmcontinue]
	 * @return {Promise<Object>}
	 */
	async function requestMembers( bareTitle, signal, limit, cmcontinue ) {
		const api = new ApiConstructor();
		const params = {
			action: 'query',
			format: 'json',
			list: 'categorymembers',
			cmtitle: CATEGORY_NS_NAME + ':' + bareTitle,
			cmtype: 'subcat|page',
			cmlimit: limit,
			maxage: config.wgSearchSuggestCacheExpiry,
			smaxage: config.wgSearchSuggestCacheExpiry
		};
		if ( cmcontinue ) {
			params.cmcontinue = cmcontinue;
		}
		return api.get( params, signal ? { signal } : {} );
	}

	async function fetchMembers( bareTitle, signal ) {
		try {
			const data = await requestMembers( bareTitle, signal, MEMBER_RESULT_LIMIT );
			return adaptMembers( data?.query?.categorymembers || [] );
		} catch ( error ) {
			if ( isAbortError( error ) ) {
				return [];
			}
			mw.log.error( '[commandPalette] Category members fetch failed:', error );
			return [];
		}
	}

	/**
	 * Walk the categorymembers continuation pages of one category, up to
	 * MEMBER_WALK_MAX_REQUESTS.
	 *
	 * The walk is shared across keystrokes and is not tied to a single
	 * query's abort signal: the palette aborts the previous getResults on
	 * each keystroke, and restarting a multi-page walk would keep a large
	 * category from ever finishing while the user is still typing.
	 *
	 * @param {string} bareTitle
	 * @return {Promise<Array<Object>>}
	 */
	async function fetchAllMembers( bareTitle ) {
		const raw = [];
		let cmcontinue;

		for ( let i = 0; i < MEMBER_WALK_MAX_REQUESTS; i++ ) {
			const data = await requestMembers(
				bareTitle, undefined, MEMBER_WALK_LIMIT, cmcontinue
			);
			const batch = data?.query?.categorymembers || [];
			batch.forEach( ( member ) => {
				raw.push( member );
			} );
			cmcontinue = data?.continue?.cmcontinue;
			if ( !cmcontinue ) {
				break;
			}
		}

		return adaptMembers( raw );
	}

	/**
	 * @param {string} bareTitle
	 * @return {Promise<Array<Object>>}
	 */
	function loadAllMembers( bareTitle ) {
		const cached = fullMemberCache.get( bareTitle );
		if ( cached ) {
			return Promise.resolve( cached );
		}

		let pending = fullMemberInflight.get( bareTitle );
		if ( !pending ) {
			pending = fetchAllMembers( bareTitle ).then( ( items ) => {
				fullMemberCache.set( bareTitle, items );
				return items;
			} ).finally( () => {
				fullMemberInflight.delete( bareTitle );
			} );
			fullMemberInflight.set( bareTitle, pending );
		}
		return pending;
	}

	async function getResults( subQuery, signal, _tokens, modeContext ) {
		const context = Array.isArray( modeContext ) ? modeContext : [];
		const drilled = context.length > 0 ? context[ context.length - 1 ] : null;

		if ( !drilled ) {
			if ( !subQuery ) {
				return getCurrentPageCategoryItems();
			}
			return await searchCategories( subQuery, signal );
		}

		if ( !subQuery ) {
			return await fetchMembers( drilled.title, signal );
		}

		try {
			if ( signal && signal.aborted ) {
				return [];
			}
			const members = await loadAllMembers( drilled.title );
			if ( signal && signal.aborted ) {
				return [];
			}
			return filterByPrefix( members, subQuery ).slice( 0, MEMBER_RESULT_LIMIT );
		} catch ( error ) {
			if ( isAbortError( error ) ) {
				return [];
			}
			mw.log.error( '[commandPalette] Category members fetch failed:', error );
			return [];
		}
	}

	function onResultSelect( item ) {
		if ( item.type === 'category' ) {
			return { action: 'pushModeContext', payload: { title: item.value } };
		}
		if ( item.url ) {
			return { action: 'navigate', payload: item.url };
		}
		return { action: 'none' };
	}

	function headerLabel( modeContext ) {
		// At root (empty stack) return null so the header falls back to
		// the more action-oriented placeholder. The breadcrumb only adds
		// value once the user has drilled in.
		if ( !modeContext || modeContext.length === 0 ) {
			return null;
		}
		const root = mw.message( 'citizen-command-palette-mode-category-breadcrumb-root' ).text();
		const segments = [ root ].concat( modeContext.map( ( c ) => c.title ) );
		return segments.join( ' / ' );
	}

	return defineMode( {
		id: 'category',
		triggers: [ '/cat:', '#' ],
		label: mw.message( 'citizen-command-palette-command-category-label' ).text(),
		description: mw.message( 'citizen-command-palette-command-category-description' ).text(),
		placeholder: mw.message( 'citizen-command-palette-mode-category-placeholder' ).text(),
		icon: cdxIconTag,
		compactResults: true,
		emptyState: {
			title: mw.message( 'citizen-command-palette-mode-category-empty-title' ).text(),
			description: mw.message( 'citizen-command-palette-mode-category-empty-description' ).text(),
			icon: cdxIconTag
		},
		noResults() {
			return {
				title: mw.message( 'citizen-command-palette-mode-category-noresults-title' ).text(),
				description: mw.message( 'citizen-command-palette-mode-category-noresults-description' ).text(),
				icon: cdxIconTag
			};
		},
		help: {
			description: 'citizen-command-palette-mode-category-description-help'
		},
		getResults,
		onResultSelect,
		headerLabel
	} );
}

module.exports = createCategoryMode;
