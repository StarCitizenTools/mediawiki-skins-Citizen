// @vitest-environment jsdom

const { mount, shallowMount, flushPromises } = require( '@vue/test-utils' );
const { reactive } = require( 'vue' );
const mw = require( '../mocks/mw.js' );
const { setCodexStubs } = require( '../mocks/codex.js' );
globalThis.mw = mw;

let toggleSwitchCount = 0;

// Stub Codex components before loading App.vue
setCodexStubs( {
	CdxField: {
		name: 'CdxField',
		template: '<fieldset :id="id" class="cdx-field citizen-preferences-group"><div class="cdx-label"><slot name="label" /></div><div class="cdx-label__description"><slot name="description" /></div><slot /></fieldset>',
		props: [ 'id', 'isFieldset' ]
	},
	CdxIcon: {
		name: 'CdxIcon',
		template: '<span class="cdx-icon"></span>',
		props: [ 'icon' ]
	},
	CdxRadio: {
		name: 'CdxRadio',
		template: '<div class="cdx-radio"><input type="radio" /><slot /></div>',
		props: [ 'modelValue', 'inputValue', 'name' ],
		emits: [ 'update:modelValue' ]
	},
	CdxSelect: {
		name: 'CdxSelect',
		template: '<select class="cdx-select"></select>',
		props: [ 'menuItems', 'selected' ],
		emits: [ 'update:selected' ]
	},
	CdxToggleSwitch: {
		name: 'CdxToggleSwitch',
		// Modelled on the real component: the label targets an id Codex
		// generates, class and style land on the root, and every other
		// attribute lands on the input, where an `id` replaces the generated
		// one and leaves the label pointing at nothing.
		inheritAttrs: false,
		props: [ 'modelValue', 'alignSwitch' ],
		emits: [ 'update:modelValue' ],
		data: () => ( { inputId: `cdx-toggle-switch-${ ++toggleSwitchCount }` } ),
		computed: {
			inputAttrs() {
				const attrs = { id: this.inputId };
				for ( const [ key, value ] of Object.entries( this.$attrs ) ) {
					if ( key !== 'class' && key !== 'style' ) {
						attrs[ key ] = value;
					}
				}
				return attrs;
			}
		},
		template: '<span class="cdx-toggle-switch" :class="$attrs.class" :style="$attrs.style"><input type="checkbox" v-bind="inputAttrs" /><label class="cdx-label" :for="inputId"><span class="cdx-label__label__text"><slot /></span><span class="cdx-label__description"><slot name="description" /></span></label></span>'
	}
} );

// Mock getComputedStyle to return fake CSS custom property values and a
// resolved color-scheme (which useVisibility's dark-theme condition reads).
let mockColorScheme = 'light';
const originalGetComputedStyle = globalThis.getComputedStyle;
globalThis.getComputedStyle = vi.fn( () => ( {
	colorScheme: mockColorScheme,
	getPropertyValue: vi.fn( ( prop ) => {
		if ( prop === '--color-surface-0' ) {
			return '#ffffff';
		}
		if ( prop === '--color-base' ) {
			return '#000000';
		}
		return '';
	} )
} ) );

// jsdom does not provide matchMedia; stub it so useVisibility's onMounted works
globalThis.matchMedia = vi.fn( () => ( {
	matches: false,
	addEventListener: vi.fn(),
	removeEventListener: vi.fn()
} ) );

let App;

const getDefaultConfig = require( '../../../resources/skins.citizen.preferences/defaultConfig.js' );
const { normalizeConfig } = require( '../../../resources/skins.citizen.preferences/configRegistry.js' );
const BASE_CONFIG = normalizeConfig( getDefaultConfig() );

/**
 * Build a normalized default config for testing.
 * Returns a deep clone of the cached base config so tests can mutate safely.
 *
 * @return {Object}
 */
function getTestConfig() {
	return JSON.parse( JSON.stringify( BASE_CONFIG ) );
}

/**
 * Set up document.documentElement.className with the given clientpref classes.
 *
 * @param {string[]} prefClasses Array of full clientpref class strings
 */
function setClassList( prefClasses ) {
	document.documentElement.className = prefClasses.join( ' ' );
}

/**
 * Internal helper that mounts App with the given mount function.
 *
 * @param {Function} mountFn mount or shallowMount from @vue/test-utils
 * @param {string[]} prefClasses Array of full clientpref class strings
 * @param {Object} [configOverride] Optional config to inject instead of default
 * @return {import('@vue/test-utils').VueWrapper}
 */
function doMount( mountFn, prefClasses, configOverride ) {
	setClassList( prefClasses );
	const config = configOverride || getTestConfig();
	// Wrap in reactive() so computed() in App.vue tracks mutations
	const reactiveConfig = reactive( config );
	return mountFn( App, {
		global: {
			provide: {
				preferencesConfig: reactiveConfig,
				themeDefault: 'os'
			}
		}
	} );
}

/**
 * Full mount — renders child components. Use when tests need
 * findComponent/findAllComponents on child component instances.
 *
 * @param {string[]} prefClasses
 * @param {Object} [configOverride]
 * @return {import('@vue/test-utils').VueWrapper}
 */
function mountApp( prefClasses, configOverride ) {
	return doMount( mount, prefClasses, configOverride );
}

/**
 * Shallow mount — stubs child components. Faster for tests that
 * only query DOM structure (classes, attributes, text).
 *
 * @param {string[]} prefClasses
 * @param {Object} [configOverride]
 * @return {import('@vue/test-utils').VueWrapper}
 */
function shallowMountApp( prefClasses, configOverride ) {
	return doMount( shallowMount, prefClasses, configOverride );
}

/**
 * Find the segmented track rendering one preference. Two of them are on
 * the panel, so the component name alone does not identify one.
 *
 * @param {import('@vue/test-utils').VueWrapper} wrapper
 * @param {string} featureName
 * @return {import('@vue/test-utils').VueWrapper}
 */
function findTrack( wrapper, featureName ) {
	return wrapper.findAllComponents( { name: 'SegmentedPicker' } ).find(
		( c ) => c.props( 'featureName' ) === featureName
	);
}

/**
 * Default set of all preference classes representing a typical page state.
 */
const ALL_PREF_CLASSES = [
	'skin-theme-clientpref-os',
	'citizen-feature-custom-font-size-clientpref-standard',
	'citizen-feature-custom-width-clientpref-standard',
	'citizen-feature-image-dimming-clientpref-0',
	'citizen-feature-autohide-navigation-clientpref-0',
	'citizen-feature-performance-mode-clientpref-0',
	'citizen-feature-search-shortcut-clientpref-1'
];

beforeAll( async () => {
	const mod = await import( '../../../resources/skins.citizen.preferences/App.vue' );
	App = mod.default;
} );

afterEach( () => {
	document.documentElement.className = '';
	mockColorScheme = 'light';
	vi.clearAllMocks();
} );

afterAll( () => {
	globalThis.getComputedStyle = originalGetComputedStyle;
} );

describe( 'App', () => {
	describe( 'sections', () => {
		it( 'should render section headings', () => {
			const wrapper = shallowMountApp( ALL_PREF_CLASSES );

			const headings = wrapper.findAll( '.citizen-preferences-section__heading' );

			expect( headings ).toHaveLength( 2 );
			// mw.message mock returns the key as text
			expect( headings[ 0 ].text() ).toBe( 'citizen-preferences-section-appearance' );
			expect( headings[ 1 ].text() ).toBe( 'citizen-preferences-section-behavior' );
		} );

		it( 'should hide sections with no preferences assigned', () => {
			const config = getTestConfig();
			// Remove all preferences that belong to 'behavior' section
			for ( const [ key, pref ] of Object.entries( config.preferences ) ) {
				if ( pref.section === 'behavior' ) {
					delete config.preferences[ key ];
				}
			}

			const wrapper = shallowMountApp( ALL_PREF_CLASSES, config );

			const headings = wrapper.findAll( '.citizen-preferences-section__heading' );

			expect( headings ).toHaveLength( 1 );
			expect( headings[ 0 ].text() ).toBe( 'citizen-preferences-section-appearance' );
		} );

		it( 'should group preferences under correct sections', () => {
			const wrapper = shallowMountApp( ALL_PREF_CLASSES );

			const sections = wrapper.findAll( '.citizen-preferences-section' );

			// Appearance section: skin-theme, custom-font-size, custom-width, image-dimming
			const appearanceGroups = sections[ 0 ].findAll( '.citizen-preferences-group' );
			expect( appearanceGroups ).toHaveLength( 4 );

			// Behavior section: autohide-navigation, performance-mode, search-shortcut
			const behaviorGroups = sections[ 1 ].findAll( '.citizen-preferences-group' );
			expect( behaviorGroups ).toHaveLength( 3 );
		} );
	} );

	describe( 'rendering', () => {
		it( 'should render preference groups for all active preferences', () => {
			const wrapper = shallowMountApp( ALL_PREF_CLASSES );

			const groups = wrapper.findAll( '.citizen-preferences-group' );

			expect( groups ).toHaveLength( 7 );
		} );

		it( 'should hide conditionally invisible groups via v-show', () => {
			// matchMedia defaults to matches:false, so dark-theme (image-dimming)
			// and tablet-viewport (autohide-navigation) are hidden.
			const wrapper = shallowMountApp( ALL_PREF_CLASSES );

			const imageDimming = wrapper.find(
				'#skin-client-prefs-citizen-feature-image-dimming'
			);

			expect( imageDimming.attributes( 'style' ) ).toContain( 'display: none' );
		} );

		it( 'should render all config preferences regardless of classList', () => {
			// Even with no clientpref classes, all preferences should render
			const wrapper = shallowMountApp( [] );

			const groups = wrapper.findAll( '.citizen-preferences-group' );

			expect( groups ).toHaveLength( 7 );
		} );

		it( 'should point each switch label at its input', () => {
			const wrapper = mountApp( ALL_PREF_CLASSES );
			const switches = wrapper.findAll( '.cdx-toggle-switch' );

			expect( switches.length ).toBeGreaterThan( 0 );
			switches.forEach( ( toggle ) => {
				expect( toggle.find( 'label' ).attributes( 'for' ) )
					.toBe( toggle.find( 'input' ).attributes( 'id' ) );
			} );
		} );

		it( 'should keep the preference id on the group around a switch', () => {
			const wrapper = mountApp( ALL_PREF_CLASSES );

			const group = wrapper.find( '#skin-client-prefs-citizen-feature-performance-mode' );

			expect( group.element.tagName ).not.toBe( 'INPUT' );
			expect( group.find( '.cdx-toggle-switch' ).exists() ).toBe( true );
		} );

		it( 'should render CdxToggleSwitch for switch-type preferences', async () => {
			// Enable matchMedia so tablet-viewport condition passes for autohide-navigation
			const savedMatchMedia = globalThis.matchMedia;
			globalThis.matchMedia = vi.fn( () => ( {
				matches: true,
				addEventListener: vi.fn(),
				removeEventListener: vi.fn()
			} ) );

			// Use night theme so dark-theme condition passes for image-dimming
			const nightClasses = ALL_PREF_CLASSES.map( ( cls ) =>
				cls.replace( 'skin-theme-clientpref-os', 'skin-theme-clientpref-night' )
			);

			const wrapper = mountApp( nightClasses );
			// useVisibility sets reactive refs in onMounted from matchMedia;
			// Vue needs a tick to flush the DOM update from those ref changes.
			await flushPromises();

			const switches = wrapper.findAllComponents( { name: 'CdxToggleSwitch' } );

			// image-dimming (dark-theme), autohide-navigation (tablet-viewport)
			// plus performance-mode and search-shortcut (always) are switches
			expect( switches ).toHaveLength( 4 );

			globalThis.matchMedia = savedMatchMedia;
		} );

		it( 'should render no RadioGroup now that nothing built in is a radio', () => {
			const wrapper = mountApp( ALL_PREF_CLASSES );

			const radioGroups = wrapper.findAllComponents( { name: 'RadioGroup' } );

			expect( radioGroups ).toHaveLength( 0 );
		} );

		it( 'should render SegmentedPicker for segmented-type preferences', () => {
			const wrapper = mountApp( ALL_PREF_CLASSES );

			const pickers = wrapper.findAllComponents( { name: 'SegmentedPicker' } );

			// custom-font-size and custom-width are segmented
			expect( pickers ).toHaveLength( 2 );
		} );

		it( 'should name the current theme in the label row instead of a description', () => {
			const wrapper = mountApp( ALL_PREF_CLASSES );

			const group = wrapper.find( '#skin-client-prefs-skin-theme' );

			expect( group.find( '.citizen-preferences-group__readout' ).text() )
				.toBe( 'citizen-theme-os-label' );
			expect( group.find( '.cdx-label__description' ).text() ).toBe( '' );
		} );

		it( 'should not repeat the theme in the label row when an override makes it a select', () => {
			const config = getTestConfig();
			config.preferences[ 'skin-theme' ].type = 'select';

			const wrapper = mountApp( ALL_PREF_CLASSES, config );

			const group = wrapper.find( '#skin-client-prefs-skin-theme' );
			expect( group.findComponent( { name: 'CdxSelect' } ).exists() ).toBe( true );
			expect( group.find( '.citizen-preferences-group__readout' ).exists() ).toBe( false );
		} );

		it( 'should render no CdxSelect now that nothing built in is a select', () => {
			const wrapper = mountApp( ALL_PREF_CLASSES );

			const selects = wrapper.findAllComponents( { name: 'CdxSelect' } );

			expect( selects ).toHaveLength( 0 );
		} );
	} );

	describe( 'theme picker', () => {
		it( 'should render ThemePicker for skin-theme', () => {
			const wrapper = mountApp( ALL_PREF_CLASSES );

			expect( wrapper.findAllComponents( { name: 'ThemePicker' } ) ).toHaveLength( 1 );
			expect( wrapper.findAllComponents( { name: 'RadioGroup' } ) ).toHaveLength( 0 );
		} );

		it( 'should render a custom radio pref as RadioGroup, not ThemePicker', () => {
			// `radio` is a general preference type: a wiki can register a
			// custom radio pref that is not the theme picker. Only skin-theme
			// should route through ThemePicker; everything else uses RadioGroup.
			const config = getTestConfig();
			config.preferences[ 'test-radio' ] = {
				section: 'appearance',
				type: 'radio',
				options: [
					{ value: 'a', label: 'A' },
					{ value: 'b', label: 'B' },
					{ value: 'c', label: 'C' }
				],
				label: 'Test Radio',
				visibilityCondition: 'always'
			};

			const wrapper = mountApp( ALL_PREF_CLASSES, config );

			// Only skin-theme routes through ThemePicker.
			expect( wrapper.findAllComponents( { name: 'ThemePicker' } ) ).toHaveLength( 1 );
			// The custom radio pref falls through to RadioGroup.
			const radioGroups = wrapper.findAllComponents( { name: 'RadioGroup' } );
			expect( radioGroups ).toHaveLength( 1 );
			expect( radioGroups[ 0 ].props( 'featureName' ) ).toBe( 'test-radio' );
		} );

		it( 'should preview the black theme as a chip wearing its theme class', () => {
			// The ThemePicker paints the real theme: each chip wears the bare
			// .skin-theme-clientpref-<value> class.
			const wrapper = mountApp( ALL_PREF_CLASSES );

			expect( wrapper.find( '.skin-theme-clientpref-black' ).exists() ).toBe( true );
		} );

		describe( 'unregistered active theme', () => {
			it( 'shows a synthetic, selected card for an unregistered theme', () => {
				const classes = ALL_PREF_CLASSES.map( ( cls ) =>
					cls.replace( 'skin-theme-clientpref-os', 'skin-theme-clientpref-ocean' ) );

				const wrapper = mountApp( classes );

				const picker = wrapper.findComponent( { name: 'ThemePicker' } );
				const oceanOption = picker.props( 'options' ).find( ( o ) => o.value === 'ocean' );
				expect( oceanOption ).toEqual( { value: 'ocean', label: 'Ocean' } );
				expect( picker.props( 'modelValue' ) ).toBe( 'ocean' );
			} );

			it( 'adds no synthetic card when the active theme is registered', () => {
				const wrapper = mountApp( ALL_PREF_CLASSES );

				const picker = wrapper.findComponent( { name: 'ThemePicker' } );
				expect( picker.props( 'options' ).map( ( o ) => o.value ) )
					.toEqual( [ 'os', 'day', 'night', 'black' ] );
			} );

			it( 'does not duplicate the card when the theme is registered at runtime', async () => {
				const config = reactive( getTestConfig() );
				const classes = ALL_PREF_CLASSES.map( ( cls ) =>
					cls.replace( 'skin-theme-clientpref-os', 'skin-theme-clientpref-ocean' ) );
				const wrapper = mountApp( classes, config );

				// A synthetic 'ocean' card is showing; register a real 'ocean'
				// option after mount — the dedupe guard must collapse the two.
				config.preferences[ 'skin-theme' ].options.push( { value: 'ocean', label: 'Ocean' } );
				await wrapper.vm.$nextTick();

				const picker = wrapper.findComponent( { name: 'ThemePicker' } );
				const oceanOptions = picker.props( 'options' ).filter( ( o ) => o.value === 'ocean' );
				expect( oceanOptions ).toHaveLength( 1 );
			} );
		} );
	} );

	describe( 'initialization', () => {
		it( 'should initialize values from classList', () => {
			const classes = ALL_PREF_CLASSES.map( ( cls ) =>
				cls.replace( 'skin-theme-clientpref-os', 'skin-theme-clientpref-night' )
					.replace(
						'citizen-feature-custom-font-size-clientpref-standard',
						'citizen-feature-custom-font-size-clientpref-large'
					)
			);
			const wrapper = mountApp( classes );

			const themePicker = wrapper.findComponent( { name: 'ThemePicker' } );
			const fontPicker = findTrack( wrapper, 'citizen-feature-custom-font-size' );

			expect( themePicker.props( 'modelValue' ) ).toBe( 'night' );
			expect( fontPicker.props( 'modelValue' ) ).toBe( 'large' );
		} );
	} );

	describe( 'setValue', () => {
		/**
		 * Find the CdxToggleSwitch inside the preference group with this id.
		 *
		 * @param {import('@vue/test-utils').VueWrapper} wrapper
		 * @param {string} id
		 * @return {import('@vue/test-utils').VueWrapper}
		 */
		function findToggleById( wrapper, id ) {
			return wrapper.find( `#${ id }` ).findComponent( { name: 'CdxToggleSwitch' } );
		}

		it( 'shows the active shortcut on cached pages even if the site default changed', async () => {
			const config = getTestConfig();
			config.preferences[ 'citizen-feature-search-shortcut' ].default = '0';

			const wrapper = mountApp( [], config );
			const toggle = findToggleById(
				wrapper, 'skin-client-prefs-citizen-feature-search-shortcut'
			);
			expect( toggle.props( 'modelValue' ) ).toBe( true );

			toggle.vm.$emit( 'update:modelValue', false );
			await wrapper.vm.$nextTick();

			expect( toggle.props( 'modelValue' ) ).toBe( false );
			expect( mw.storage.set ).toHaveBeenCalledWith(
				'mwclientpreferences', expect.stringContaining( 'citizen-feature-search-shortcut-clientpref-0' )
			);
		} );

		it( 'reflects the restored shortcut on a cached page without saving it again', async () => {
			const wrapper = mountApp( ALL_PREF_CLASSES );
			const toggle = findToggleById(
				wrapper, 'skin-client-prefs-citizen-feature-search-shortcut'
			);

			setClassList( [ 'citizen-feature-search-shortcut-clientpref-0' ] );
			window.dispatchEvent( new window.PageTransitionEvent( 'pageshow', { persisted: true } ) );
			await wrapper.vm.$nextTick();

			expect( toggle.props( 'modelValue' ) ).toBe( false );
			expect( mw.storage.set ).not.toHaveBeenCalled();
			wrapper.unmount();
		} );

		it( 'should call clientPrefs.set when a value changes', async () => {
			const wrapper = mountApp( ALL_PREF_CLASSES );

			const toggle = findToggleById(
				wrapper, 'skin-client-prefs-citizen-feature-performance-mode'
			);
			toggle.vm.$emit( 'update:modelValue', true );
			await wrapper.vm.$nextTick();

			// The polyfill set method modifies document.documentElement.classList
			// and calls mw.storage.set — verify the class was updated
			expect( document.documentElement.classList.contains(
				'citizen-feature-performance-mode-clientpref-1'
			) ).toBe( true );
		} );

		it( 'should dispatch resize event when a value changes', async () => {
			const resizeSpy = vi.fn();
			window.addEventListener( 'resize', resizeSpy );

			const wrapper = mountApp( ALL_PREF_CLASSES );

			const toggle = findToggleById(
				wrapper, 'skin-client-prefs-citizen-feature-performance-mode'
			);
			toggle.vm.$emit( 'update:modelValue', true );
			await wrapper.vm.$nextTick();

			expect( resizeSpy ).toHaveBeenCalled();

			window.removeEventListener( 'resize', resizeSpy );
		} );

		it( 'should fire citizen.preferences.changed hook when a value changes', async () => {
			const wrapper = mountApp( ALL_PREF_CLASSES );

			const toggle = findToggleById(
				wrapper, 'skin-client-prefs-citizen-feature-performance-mode'
			);
			toggle.vm.$emit( 'update:modelValue', true );
			await wrapper.vm.$nextTick();

			const hook = mw.hook( 'citizen.preferences.changed' );
			expect( hook.fire ).toHaveBeenCalledWith(
				'citizen-feature-performance-mode', '1'
			);
		} );

		it( 'should show dark-theme preference when theme changes to night', async () => {
			// image-dimming has dark-theme visibility condition;
			// with a light resolved color-scheme it is hidden via v-show.
			const wrapper = mountApp( ALL_PREF_CLASSES );

			const imageDimming = wrapper.find(
				'#skin-client-prefs-citizen-feature-image-dimming'
			);

			expect( imageDimming.attributes( 'style' ) ).toContain( 'display: none' );

			// Changing the theme swaps the root class, so the computed
			// color-scheme resolves to dark and dark-theme conditions show.
			mockColorScheme = 'dark';
			const themePicker = wrapper.findComponent( { name: 'ThemePicker' } );
			themePicker.vm.$emit( 'update:modelValue', 'night' );
			await wrapper.vm.$nextTick();

			expect( imageDimming.attributes( 'style' ) ).not.toContain( 'display: none' );
		} );
	} );

	describe( 'resolveLabel integration', () => {
		it( 'should use labelMsg keys from config for preference headings', () => {
			shallowMountApp( ALL_PREF_CLASSES );

			// mw.message is called with the labelMsg from the config
			const calls = mw.message.mock.calls;
			const themeNameCall = calls.find(
				( args ) => args[ 0 ] === 'citizen-theme-name'
			);

			expect( themeNameCall ).toBeTruthy();
		} );

		it( 'should use descriptionMsg keys from config for descriptions', () => {
			shallowMountApp( ALL_PREF_CLASSES );

			const calls = mw.message.mock.calls;
			const descriptionCall = calls.find(
				( args ) => args[ 0 ] === 'citizen-feature-image-dimming-description'
			);

			expect( descriptionCall ).toBeTruthy();
		} );

		it( 'should use labelMsg keys from config for option labels', () => {
			shallowMountApp( ALL_PREF_CLASSES );

			const calls = mw.message.mock.calls;
			const optionCall = calls.find(
				( args ) => args[ 0 ] === 'citizen-theme-os-label'
			);

			expect( optionCall ).toBeTruthy();
		} );
	} );

	describe( 'dynamic registration', () => {
		it( 'should render a dynamically added preference', async () => {
			const config = reactive( getTestConfig() );
			const wrapper = shallowMountApp( ALL_PREF_CLASSES, config );

			// Dynamically add a new preference
			config.sections[ 'dynamic' ] = { label: 'Dynamic Section' };
			config.preferences[ 'my-dynamic-feature' ] = {
				section: 'dynamic',
				options: [ { value: '0' }, { value: '1' } ],
				type: 'switch',
				labelMsg: 'my-dynamic-feature-name'
			};
			await wrapper.vm.$nextTick();

			const headings = wrapper.findAll( '.citizen-preferences-section__heading' );
			const dynamicHeading = headings.find( ( h ) => h.text() === 'Dynamic Section' );

			expect( dynamicHeading ).toBeTruthy();
		} );

		it( 'should render a dynamically added section with preferences', async () => {
			const config = reactive( getTestConfig() );
			const wrapper = shallowMountApp( ALL_PREF_CLASSES, config );

			config.sections[ 'gadget' ] = { label: 'Gadgets' };
			config.preferences[ 'gadget-toggle' ] = {
				section: 'gadget',
				options: [ { value: '0' }, { value: '1' } ],
				type: 'switch',
				label: 'My Gadget'
			};
			await wrapper.vm.$nextTick();

			const groups = wrapper.findAll( '.citizen-preferences-group' );

			expect( groups ).toHaveLength( 8 );
		} );
	} );

	describe( 'default values', () => {
		/**
		 * Build a config containing an extra switch pref carrying a default.
		 *
		 * @param {string|undefined} defaultValue
		 * @return {Object}
		 */
		function configWithDefault( defaultValue ) {
			const config = getTestConfig();
			config.preferences[ 'gadget-toggle' ] = {
				section: 'behavior',
				options: [ { value: '0' }, { value: '1' } ],
				type: 'switch',
				default: defaultValue,
				label: 'My Gadget',
				visibilityCondition: 'always'
			};
			return config;
		}

		/**
		 * @param {import('@vue/test-utils').VueWrapper} wrapper
		 * @return {import('@vue/test-utils').VueWrapper|undefined}
		 */
		function findGadgetToggle( wrapper ) {
			return wrapper
				.find( '#skin-client-prefs-gadget-toggle' )
				.findComponent( { name: 'CdxToggleSwitch' } );
		}

		it( 'should fall back to the declared default when no value is stored', () => {
			const wrapper = mountApp( ALL_PREF_CLASSES, configWithDefault( '1' ) );

			expect( findGadgetToggle( wrapper ).props( 'modelValue' ) ).toBe( true );
		} );

		it( 'should prefer the stored value over the declared default', () => {
			const wrapper = mountApp(
				[ ...ALL_PREF_CLASSES, 'gadget-toggle-clientpref-0' ],
				configWithDefault( '1' )
			);

			expect( findGadgetToggle( wrapper ).props( 'modelValue' ) ).toBe( false );
		} );

		it( 'should ignore a default that is not among the options', () => {
			const wrapper = mountApp( ALL_PREF_CLASSES, configWithDefault( '2' ) );

			expect( findGadgetToggle( wrapper ).props( 'modelValue' ) ).toBe( false );
		} );

		it( 'should apply the default to dynamically registered preferences', async () => {
			const config = reactive( getTestConfig() );
			const wrapper = mountApp( ALL_PREF_CLASSES, config );

			config.sections[ 'gadget' ] = { label: 'Gadgets' };
			config.preferences[ 'gadget-toggle' ] = {
				section: 'gadget',
				options: [ { value: '0' }, { value: '1' } ],
				type: 'switch',
				default: '1',
				label: 'My Gadget'
			};
			await wrapper.vm.$nextTick();

			expect( findGadgetToggle( wrapper ).props( 'modelValue' ) ).toBe( true );
		} );
	} );

	describe( 'hidden preferences', () => {
		it( 'should not render a control for a hidden preference', () => {
			const config = getTestConfig();
			config.preferences[ 'skin-theme' ].hidden = true;

			const wrapper = shallowMountApp( ALL_PREF_CLASSES, config );

			expect(
				wrapper.find( '#skin-client-prefs-skin-theme' ).exists()
			).toBe( false );
			// The other appearance prefs still render.
			expect( wrapper.findAll( '.citizen-preferences-group' ) ).toHaveLength( 6 );
		} );

		it( 'should hide a section whose preferences are all hidden', () => {
			const config = getTestConfig();
			for ( const pref of Object.values( config.preferences ) ) {
				if ( pref.section === 'behavior' ) {
					pref.hidden = true;
				}
			}

			const wrapper = shallowMountApp( ALL_PREF_CLASSES, config );

			const headings = wrapper.findAll( '.citizen-preferences-section__heading' );
			expect( headings ).toHaveLength( 1 );
			expect( headings[ 0 ].text() ).toBe( 'citizen-preferences-section-appearance' );
		} );

		it( 'should keep dark-theme visibility working when skin-theme is hidden', () => {
			// Hiding only filters the rendered list — the theme value still
			// seeds the model that dark-theme visibility conditions read.
			const config = getTestConfig();
			config.preferences[ 'skin-theme' ].hidden = true;
			const classes = ALL_PREF_CLASSES.map( ( cls ) =>
				cls.replace( 'skin-theme-clientpref-os', 'skin-theme-clientpref-night' )
			);
			mockColorScheme = 'dark';

			const wrapper = shallowMountApp( classes, config );

			// The theme control itself is gone...
			expect(
				wrapper.find( '#skin-client-prefs-skin-theme' ).exists()
			).toBe( false );
			// ...but a dark-theme-conditioned pref stays rendered and visible.
			// v-show omits the style attribute entirely while shown, so
			// normalize before asserting.
			const imageDimming = wrapper.find(
				'#skin-client-prefs-citizen-feature-image-dimming'
			);
			expect( imageDimming.exists() ).toBe( true );
			expect( imageDimming.attributes( 'style' ) || '' )
				.not.toContain( 'display: none' );
		} );
	} );
} );
