// @vitest-environment jsdom

const { mount } = require( '@vue/test-utils' );
const mw = require( '../../mocks/mw.js' );
const { setCodexStubs } = require( '../../mocks/codex.js' );
globalThis.mw = mw;

// CdxTextInput sets `inheritAttrs: false` so that ARIA attributes land on the
// real <input> rather than the wrapper. The stub has to do the same, or these
// tests would pass against markup a screen reader never sees.
setCodexStubs( {
	CdxButton: {
		name: 'CdxButton',
		template: '<button><slot></slot></button>'
	},
	CdxInfoChip: {
		name: 'CdxInfoChip',
		template: '<div class="cdx-info-chip-stub"><slot></slot></div>'
	},
	CdxIcon: {
		name: 'CdxIcon',
		template: '<span class="cdx-icon-stub"></span>',
		props: [ 'icon', 'size' ]
	},
	CdxTextInput: {
		name: 'CdxTextInput',
		inheritAttrs: false,
		props: [ 'modelValue', 'inputType', 'clearable', 'placeholder' ],
		template: '<div class="cdx-text-input-stub"><input v-bind="$attrs"></div>'
	}
} );

let CommandPaletteHeader;

function mountHeader( props = {} ) {
	return mount( CommandPaletteHeader, {
		props: {
			tokens: [],
			freeText: '',
			...props
		},
		global: {
			mocks: { $i18n: ( key ) => ( { text: () => key } ) }
		}
	} );
}

beforeAll( async () => {
	CommandPaletteHeader = (
		await import( '../../../../resources/skins.citizen.commandPalette/components/CommandPaletteHeader.vue' )
	).default;
} );

describe( 'CommandPaletteHeader combobox wiring', () => {
	it( 'marks the input as a combobox controlling the listbox', () => {
		const wrapper = mountHeader();

		const input = wrapper.get( 'input' );
		expect( input.attributes( 'role' ) ).toBe( 'combobox' );
		expect( input.attributes( 'aria-autocomplete' ) ).toBe( 'list' );
		expect( input.attributes( 'aria-controls' ) ).toBe( 'citizen-command-palette-listbox' );
	} );

	it( 'reflects whether results are showing in aria-expanded', () => {
		expect( mountHeader( { expanded: false } ).get( 'input' ).attributes( 'aria-expanded' ) )
			.toBe( 'false' );
		expect( mountHeader( { expanded: true } ).get( 'input' ).attributes( 'aria-expanded' ) )
			.toBe( 'true' );
	} );

	it( 'points aria-activedescendant at the highlighted option', () => {
		const wrapper = mountHeader( { activeDescendantId: 'citizen-command-palette-item-page-Foo' } );

		expect( wrapper.get( 'input' ).attributes( 'aria-activedescendant' ) )
			.toBe( 'citizen-command-palette-item-page-Foo' );
	} );

	it( 'omits aria-activedescendant when nothing is highlighted', () => {
		// An empty or stringified value ("[object Object]" from an unwrapped
		// ref) resolves to no element, which is worse than omitting it.
		const wrapper = mountHeader( { activeDescendantId: null } );

		expect( wrapper.get( 'input' ).attributes( 'aria-activedescendant' ) ).toBeUndefined();
	} );
} );

describe( 'CommandPaletteHeader back button', () => {
	it.each( [
		[ 'leaving a mode', { activeMode: { id: 'user' } }, 'exit-mode' ],
		[ 'closing help', { helpVisible: true }, 'close-help' ]
	] )( 'returns focus to the input after %s', async ( _label, props, emitted ) => {
		const wrapper = mountHeader( props );
		const focus = vi.spyOn( wrapper.get( 'input' ).element, 'focus' );

		await wrapper.get( 'button' ).trigger( 'click' );

		expect( wrapper.emitted( emitted ) ).toHaveLength( 1 );
		expect( focus ).toHaveBeenCalled();
	} );
} );

describe( 'CommandPaletteHeader close button', () => {
	it( 'asks to close the palette from the main search', async () => {
		const wrapper = mountHeader();

		await wrapper.get( '.citizen-command-palette-header__close' ).trigger( 'click' );

		expect( wrapper.emitted( 'close' ) ).toHaveLength( 1 );
	} );

	it.each( [
		[ 'a mode is active', { activeMode: { id: 'user' } } ],
		[ 'help is showing', { helpVisible: true } ]
	] )( 'gives way to the back button while %s', ( _label, props ) => {
		const wrapper = mountHeader( props );

		expect( wrapper.find( '.citizen-command-palette-header__close' ).exists() ).toBe( false );
		expect( wrapper.find( '.citizen-command-palette-header__back' ).exists() ).toBe( true );
	} );
} );

describe( 'CommandPaletteHeader placeholder', () => {
	it( 'keeps the mode\'s own placeholder while the help overlay describes it', () => {
		const wrapper = mountHeader( {
			helpVisible: true,
			activeMode: { id: 'category', placeholder: 'Search categories' }
		} );

		expect( wrapper.get( 'input' ).attributes( 'aria-label' ) ).toBe( 'Search categories' );
	} );

	it( 'names help mode\'s search', () => {
		const wrapper = mountHeader( { activeMode: { id: 'help', placeholder: 'Search modes' } } );

		expect( wrapper.get( 'input' ).attributes( 'aria-label' ) ).toBe( 'Search modes' );
	} );
} );
