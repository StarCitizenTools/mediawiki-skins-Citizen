// @vitest-environment jsdom

const { addKeyhints } = require( '../../../resources/skins.citizen.scripts/keyhints.js' );

const CARD = `
<ul id="card">
	<li class="mw-list-item"><a id="watch" href="#" accesskey="w"><span class="citizen-ui-icon"></span><span>Watch</span></a></li>
	<li class="mw-list-item"><a id="empty" href="#" accesskey=""><span>Empty</span></a></li>
</ul>`;

describe( 'addKeyhints', () => {
	const hints = ( id = 'card' ) => Array.from( document.getElementById( id )
		.querySelectorAll( '.citizen-keyboard-hint-key' ) ).map( ( key ) => key.innerText );

	function add( { hasPointer = true, jQuery = {
		fn: { updateTooltipAccessKeys: { getAccessKeyPrefix: () => 'ctrl-option-' } }
	} } = {} ) {
		document.body.innerHTML = CARD;
		addKeyhints( document.getElementById( 'card' ), {
			document,
			window: { matchMedia: () => ( { matches: hasPointer } ), jQuery }
		} );
	}

	it( 'shows a key for each modifier and the access key, hidden from screen readers', () => {
		add();

		expect( hints( 'watch' ) ).toEqual( [ '⌃', '⌥', 'w' ] );
		expect( document.querySelector( '.citizen-keyboard-hint-keys' ).getAttribute( 'aria-hidden' ) ).toBe( 'true' );
	} );

	it.each( [
		[ 'on a device without a pointer', { hasPointer: false } ],
		[ 'without jQuery', { jQuery: null } ],
		[ 'when MediaWiki does not give the modifiers', { jQuery: { fn: { updateTooltipAccessKeys: {} } } } ]
	] )( 'shows none %s', ( _, options ) => {
		add( options );

		expect( hints() ).toEqual( [] );
	} );

	it( 'shows none for an empty access key', () => {
		add();

		expect( hints( 'empty' ) ).toEqual( [] );
	} );

	it( 'leaves the label as the last span, where MediaWiki updates it', () => {
		add();
		const link = document.getElementById( 'watch' );

		// As updateWatchLinkAttributes() in MediaWiki's watch-ajax.js does
		link.lastElementChild.textContent = 'Unwatch';

		expect( link.textContent.trim() ).toBe( 'Unwatch' );
		expect( link.querySelector( '.citizen-ui-icon' ) ).not.toBeNull();
		expect( hints( 'watch' ) ).toHaveLength( 3 );
	} );
} );
