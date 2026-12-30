const { PreferencesConfig } = require( './types.js' );

/**
 * Built-in default preferences configuration.
 * Uses the same schema as admin overrides from MediaWiki:Citizen-preferences.json.
 *
 * @return {PreferencesConfig} Default config with sections and preferences
 */
function getDefaultConfig() {
	return {
		sections: {
			appearance: { labelMsg: 'citizen-preferences-section-appearance' },
			behavior: { labelMsg: 'citizen-preferences-section-behavior' }
		},
		preferences: {
			'skin-theme': {
				section: 'appearance',
				options: [
					{ value: 'os', labelMsg: 'citizen-theme-os-label' },
					{ value: 'day', labelMsg: 'citizen-theme-day-label' },
					{ value: 'night', labelMsg: 'citizen-theme-night-label' },
					{ value: 'black', labelMsg: 'citizen-theme-black-label' }
				],
				// The panel draws skin-theme with ThemePicker; a radio type
				// keeps it out of the select and segmented widgets, which
				// the panel checks first.
				type: 'radio',
				labelMsg: 'citizen-theme-name',
				visibilityCondition: 'always'
			},
			'citizen-feature-custom-font-size': {
				section: 'appearance',
				options: [
					{ value: 'small', labelMsg: 'citizen-feature-custom-font-size-small-label' },
					{ value: 'standard', labelMsg: 'citizen-feature-custom-font-size-standard-label' },
					{ value: 'large', labelMsg: 'citizen-feature-custom-font-size-large-label' },
					{ value: 'xlarge', labelMsg: 'citizen-feature-custom-font-size-xlarge-label' }
				],
				type: 'segmented',
				variant: 'font-size',
				labelMsg: 'citizen-feature-custom-font-size-name',
				visibilityCondition: 'always'
			},
			'citizen-feature-custom-width': {
				section: 'appearance',
				options: [
					{ value: 'standard', labelMsg: 'citizen-feature-custom-width-standard-label' },
					{ value: 'wide', labelMsg: 'citizen-feature-custom-width-wide-label' },
					{ value: 'full', labelMsg: 'citizen-feature-custom-width-full-label' }
				],
				type: 'segmented',
				variant: 'width',
				labelMsg: 'citizen-feature-custom-width-name',
				visibilityCondition: 'always'
			},
			// Switch preferences use short-form options (strings).
			// normalizeConfig() converts these to { value: '0' } / { value: '1' }.
			'citizen-feature-image-dimming': {
				section: 'appearance',
				options: [ '0', '1' ],
				type: 'switch',
				labelMsg: 'citizen-feature-image-dimming-name',
				descriptionMsg: 'citizen-feature-image-dimming-description',
				visibilityCondition: 'dark-theme'
			},
			'citizen-feature-autohide-navigation': {
				section: 'behavior',
				options: [ '0', '1' ],
				type: 'switch',
				labelMsg: 'citizen-feature-autohide-navigation-name',
				descriptionMsg: 'citizen-feature-autohide-navigation-description',
				visibilityCondition: 'tablet-viewport'
			},
			'citizen-feature-performance-mode': {
				section: 'behavior',
				options: [ '0', '1' ],
				type: 'switch',
				labelMsg: 'citizen-feature-performance-mode-name',
				descriptionMsg: 'citizen-feature-performance-mode-description',
				visibilityCondition: 'always'
			},
			'citizen-feature-search-shortcut': {
				section: 'behavior',
				options: [ '0', '1' ],
				type: 'switch',
				default: '1',
				labelMsg: 'citizen-feature-search-shortcut-name',
				descriptionMsg: 'citizen-feature-search-shortcut-description',
				visibilityCondition: 'always'
			},
			// The site column's menu button sets this, so the panel leaves it out;
			// it is here so that a wiki can give it a default.
			'citizen-feature-site-column-open': {
				section: 'behavior',
				options: [ '0', '1' ],
				type: 'switch',
				hidden: true
			}
		}
	};
}

module.exports = getDefaultConfig;
