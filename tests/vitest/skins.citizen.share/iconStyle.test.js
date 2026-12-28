const { getShareIconMaskStyle } = require( '../../../resources/skins.citizen.share/iconStyle.js' );

describe( 'getShareIconMaskStyle', () => {
	it( 'returns undefined when the service has no icon', () => {
		const service = { label: 'Example' };

		const style = getShareIconMaskStyle( service );

		expect( style ).toBeUndefined();
	} );

	it( 'masks the tile with the CSS image the server resolved', () => {
		const service = { iconImage: 'url(/wiki/Special:Redirect/file/Example.svg)' };

		const style = getShareIconMaskStyle( service );

		expect( style.maskImage ).toBe( 'url(/wiki/Special:Redirect/file/Example.svg)' );
		expect( style.WebkitMaskImage ).toBe( style.maskImage );
		expect( style.backgroundColor ).toBe( '#fff' );
	} );
} );
