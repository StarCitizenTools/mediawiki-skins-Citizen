// @vitest-environment jsdom

const mw = require( '../mocks/mw.js' );
const portlets = require( '../../../resources/skins.citizen.scripts/portlets.js' );

// The markup of core's mw.util.addPortlet()
const portlet = ( id, label = '' ) => `
<div id="${ id }" class="mw-portlet mw-portlet-${ id } emptyPortlet mw-portlet-js">${ label }<div><ul></ul></div></div>`;

describe( 'portlets', () => {
	function init( html ) {
		document.body.innerHTML = html;
		portlets.init( { document, mw } );
	}

	afterEach( () => mw.hook( 'util.addPortlet' )._reset() );

	it( 'makes a group with a label one of the skin\'s menus', () => {
		init( portlet( 'p-maps', '<label>Maps &lt;b&gt;</label>' ) );

		const group = document.getElementById( 'p-maps' );
		expect( group.classList.contains( 'citizen-menu' ) ).toBe( true );
		expect( group.getAttribute( 'role' ) ).toBe( 'group' );
		expect( group.getAttribute( 'aria-label' ) ).toBe( 'Maps <b>' );
		expect( group.querySelector( '.citizen-menu__heading' ).textContent ).toBe( 'Maps <b>' );
		expect( group.querySelector( 'ul' ).className ).toBe( 'citizen-menu__content-list' );
	} );

	it( 'gives a group without a label no heading and no role', () => {
		init( portlet( 'p-maps' ) );

		const group = document.getElementById( 'p-maps' );
		expect( group.classList.contains( 'citizen-menu' ) ).toBe( true );
		expect( group.hasAttribute( 'role' ) ).toBe( false );
		expect( group.querySelector( '.citizen-menu__heading' ) ).toBeNull();
	} );

	it( 'takes in every group from before it ran, and each one added later', () => {
		init( portlet( 'p-one' ) + portlet( 'p-two' ) );
		document.body.insertAdjacentHTML( 'beforeend', portlet( 'p-late' ) );

		mw.hook( 'util.addPortlet' ).fire( document.getElementById( 'p-late' ) );

		expect( Array.from( document.querySelectorAll( '.citizen-menu' ) ).map( ( { id } ) => id ) )
			.toEqual( [ 'p-one', 'p-two', 'p-late' ] );
	} );
} );
