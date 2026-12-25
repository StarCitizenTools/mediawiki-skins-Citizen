const pickProps = require( '../../../../resources/skins.citizen.commandPalette/utils/pickProps.js' );

describe( 'pickProps', () => {
	it( 'keeps only declared props', () => {
		const component = { props: { id: String, label: String } };

		expect( pickProps( { id: 'a', detail: {} }, component ) ).toEqual( { id: 'a' } );
	} );
} );
