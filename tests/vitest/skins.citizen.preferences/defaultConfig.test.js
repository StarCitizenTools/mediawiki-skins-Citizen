// @vitest-environment jsdom
const mw = require( '../mocks/mw.js' );
globalThis.mw = mw;

let getDefaultConfig;

beforeAll( async () => {
	const mod = await import(
		'../../../resources/skins.citizen.preferences/defaultConfig.js'
	);
	getDefaultConfig = mod.default || mod;
} );

describe( 'defaultConfig', () => {
	it( 'should return sections with appearance and behavior', () => {
		const config = getDefaultConfig();

		expect( config.sections ).toHaveProperty( 'appearance' );
		expect( config.sections ).toHaveProperty( 'behavior' );
		expect( config.sections.appearance ).toHaveProperty( 'labelMsg' );
		expect( config.sections.behavior ).toHaveProperty( 'labelMsg' );
	} );

	it( 'should return all 8 built-in preferences', () => {
		const config = getDefaultConfig();
		const keys = Object.keys( config.preferences );

		expect( keys ).toHaveLength( 8 );
		expect( keys ).toContain( 'skin-theme' );
		expect( keys ).toContain( 'citizen-feature-custom-font-size' );
		expect( keys ).toContain( 'citizen-feature-custom-width' );
		expect( keys ).toContain( 'citizen-feature-image-dimming' );
		expect( keys ).toContain( 'citizen-feature-autohide-navigation' );
		expect( keys ).toContain( 'citizen-feature-performance-mode' );
		expect( keys ).toContain( 'citizen-feature-search-shortcut' );
		expect( keys ).toContain( 'citizen-feature-site-column-open' );
	} );

	it( 'should keep the site column preference out of the panel', () => {
		const config = getDefaultConfig();

		const pref = config.preferences[ 'citizen-feature-site-column-open' ];

		expect( pref.hidden ).toBe( true );
		expect( pref.section ).toBe( 'behavior' );
	} );

	it( 'should assign appearance prefs to appearance section', () => {
		const config = getDefaultConfig();

		expect( config.preferences[ 'skin-theme' ].section ).toBe( 'appearance' );
		expect( config.preferences[ 'citizen-feature-custom-font-size' ].section )
			.toBe( 'appearance' );
		expect( config.preferences[ 'citizen-feature-custom-width' ].section )
			.toBe( 'appearance' );
		expect( config.preferences[ 'citizen-feature-image-dimming' ].section )
			.toBe( 'appearance' );
	} );

	it( 'should assign behavior prefs to behavior section', () => {
		const config = getDefaultConfig();

		expect( config.preferences[ 'citizen-feature-autohide-navigation' ].section )
			.toBe( 'behavior' );
		expect( config.preferences[ 'citizen-feature-performance-mode' ].section )
			.toBe( 'behavior' );
		expect( config.preferences[ 'citizen-feature-search-shortcut' ].section )
			.toBe( 'behavior' );
	} );

	it( 'should offer the four built-in themes as long-form options', () => {
		const config = getDefaultConfig();

		const themeOpts = config.preferences[ 'skin-theme' ].options;
		expect( themeOpts ).toEqual( [
			{ value: 'os', labelMsg: 'citizen-theme-os-label' },
			{ value: 'day', labelMsg: 'citizen-theme-day-label' },
			{ value: 'night', labelMsg: 'citizen-theme-night-label' },
			{ value: 'black', labelMsg: 'citizen-theme-black-label' }
		] );
	} );

	it( 'should leave the theme widget to the ThemePicker', () => {
		const config = getDefaultConfig();

		const themePref = config.preferences[ 'skin-theme' ];
		expect( themePref.type ).toBe( 'radio' );
		expect( themePref.variant ).toBeUndefined();
	} );

	it( 'should label the theme pref "Theme" with no description', () => {
		const config = getDefaultConfig();

		const themePref = config.preferences[ 'skin-theme' ];
		expect( themePref.labelMsg ).toBe( 'citizen-theme-name' );
		expect( themePref.descriptionMsg ).toBeUndefined();
	} );

	it( 'should not offer the retired pure black switch', () => {
		const config = getDefaultConfig();

		expect( config.preferences ).not.toHaveProperty( 'citizen-feature-pure-black' );
	} );

	it( 'should use short-form options for switch prefs', () => {
		const config = getDefaultConfig();

		const opts = config.preferences[ 'citizen-feature-image-dimming' ].options;
		expect( opts ).toEqual( [ '0', '1' ] );
	} );

	it( 'should include type and visibilityCondition', () => {
		const config = getDefaultConfig();

		const dimming = config.preferences[ 'citizen-feature-image-dimming' ];
		expect( dimming.type ).toBe( 'switch' );
		expect( dimming.visibilityCondition ).toBe( 'dark-theme' );
	} );
} );
