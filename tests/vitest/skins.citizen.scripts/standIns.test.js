// @vitest-environment jsdom
/* global document */

const { forwardClick } = require( '../../../resources/skins.citizen.scripts/standIns.js' );

const FIXTURE = `
<ul><li id="ca-edit"><a href="#original">Edit</a></li></ul>
<div id="toolbar">
	<a id="link" href="#stand-in" data-mw-citizen-click-target="[id='ca-edit'] > a"><span id="icon"></span></a>
	<button id="button" data-mw-citizen-click-target="[id='ca-edit'] > a"></button>
	<a id="orphan" href="#stand-in" data-mw-citizen-click-target="#missing"></a>
	<button id="plain"></button>
</div>`;

describe( 'standIns', () => {
	let onOriginalClick;

	beforeEach( () => {
		document.body.innerHTML = FIXTURE;
		onOriginalClick = vi.fn();
		document.querySelector( '#ca-edit a' ).addEventListener( 'click', onOriginalClick );
		document.getElementById( 'toolbar' )
			.addEventListener( 'click', ( event ) => forwardClick( event, document ) );
	} );

	const click = ( id, options = {} ) => {
		const event = new window.MouseEvent( 'click', { bubbles: true, cancelable: true, ...options } );
		document.getElementById( id ).dispatchEvent( event );
		return event;
	};

	it.each( [ 'icon', 'button' ] )( 'passes a click on the %s to the original', ( id ) => {
		const event = click( id );

		expect( onOriginalClick ).toHaveBeenCalledTimes( 1 );
		expect( event.defaultPrevented ).toBe( true );
	} );

	it.each( [ 'ctrlKey', 'metaKey', 'shiftKey', 'altKey' ] )( 'leaves a click on a link with %s to the browser', ( key ) => {
		const event = click( 'icon', { [ key ]: true } );

		expect( onOriginalClick ).not.toHaveBeenCalled();
		expect( event.defaultPrevented ).toBe( false );
	} );

	it( 'passes on a click with a modifier when the browser has nothing to open', () => {
		click( 'button', { ctrlKey: true } );

		expect( onOriginalClick ).toHaveBeenCalledTimes( 1 );
	} );

	it.each( [ 'orphan', 'plain' ] )( 'leaves a click on %s, which has no original, alone', ( id ) => {
		const event = click( id );

		expect( onOriginalClick ).not.toHaveBeenCalled();
		expect( event.defaultPrevented ).toBe( false );
	} );
} );
