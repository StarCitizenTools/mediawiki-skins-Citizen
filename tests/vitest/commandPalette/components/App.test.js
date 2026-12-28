// @vitest-environment jsdom

const { shallowMount } = require( '@vue/test-utils' );
const { nextTick } = require( 'vue' );
const mw = require( '../../mocks/mw.js' );
const { setCodexStubs } = require( '../../mocks/codex.js' );
globalThis.mw = mw;

setCodexStubs( {} );

let App;

const HeaderStub = {
	name: 'CommandPaletteHeader',
	props: [ 'tokens', 'freeText', 'activeMode' ],
	emits: [ 'update:freeText', 'exit-mode' ],
	template: '<div></div>',
	// Opening focuses the input through the header's exposed API.
	methods: {
		focus() {},
		getInputElement: () => null
	}
};

function mountApp( provide = {} ) {
	const noResults = { getResults: () => Promise.resolve( [] ) };
	return shallowMount( App, {
		global: {
			mocks: { $i18n: ( key ) => ( { text: () => key } ) },
			stubs: { CommandPaletteHeader: HeaderStub },
			provide: {
				providers: [],
				recentItemsService: null,
				resultDecorator: { queryActions: () => ( { lead: [], trail: [] } ) },
				recentItemsProvider: noResults,
				relatedArticlesProvider: noResults,
				findModeByTrigger: () => null,
				findModeByQuery: () => null,
				getTokenPatterns: () => [],
				getHandler: () => null,
				previewService: {
					isAvailable: () => false,
					processContext: () => {},
					triggerForAnchor: () => {},
					onReady: () => {}
				},
				...provide
			}
		}
	} );
}

beforeAll( async () => {
	App = ( await import( '../../../../resources/skins.citizen.commandPalette/components/App.vue' ) ).default;
} );

describe( 'App', () => {
	it( 'lets the palette itself hold focus, so a click on a part that takes none keeps it inside', async () => {
		const wrapper = mountApp();

		wrapper.vm.open();
		await nextTick();

		expect( wrapper.get( '.citizen-command-palette' ).attributes( 'tabindex' ) ).toBe( '-1' );
	} );

	it( 'clears what was typed in a mode when the back button leaves it', async () => {
		const mode = { id: 'smw', getResults: () => Promise.resolve( [] ) };
		const wrapper = mountApp( {
			findModeByQuery: ( query ) => query.startsWith( '/smw:' ) ? { mode, trigger: '/smw:' } : null,
			getTokenPatterns: () => [ {
				modeId: 'smw',
				activeIn: 'smw',
				match: ( text ) => text.startsWith( '[[City]]' ) ? { label: 'City', raw: '[[City]]' } : null
			} ]
		} );
		wrapper.vm.open( '/smw:' );
		await nextTick();
		const header = wrapper.getComponent( HeaderStub );
		header.vm.$emit( 'update:freeText', '[[City]]Berlin' );
		await nextTick();
		expect( header.props() ).toMatchObject( {
			activeMode: { id: 'smw' },
			tokens: [ { label: 'City' } ],
			freeText: 'Berlin'
		} );

		header.vm.$emit( 'exit-mode' );
		await nextTick();

		expect( header.props() ).toMatchObject( { activeMode: null, tokens: [], freeText: '' } );
	} );
} );
