// @vitest-environment jsdom

const fs = require( 'fs' );
const path = require( 'path' );
const { mount } = require( '@vue/test-utils' );
const mw = require( '../../mocks/mw.js' );
const { setCodexStubs } = require( '../../mocks/codex.js' );
globalThis.mw = mw;

setCodexStubs( {
	CdxButton: {
		name: 'CdxButton',
		template: '<button><slot></slot></button>'
	},
	CdxIcon: {
		name: 'CdxIcon',
		template: '<span class="cdx-icon"></span>',
		props: [ 'icon', 'size' ]
	},
	CdxSearchResultTitle: {
		name: 'CdxSearchResultTitle',
		template: '<span class="cdx-search-result-title">{{ title }}</span>',
		props: [ 'title', 'searchQuery' ]
	},
	CdxThumbnail: {
		name: 'CdxThumbnail',
		template: '<div class="cdx-thumbnail"></div>',
		props: [ 'thumbnail', 'placeholderIcon' ]
	}
} );

const COMPONENTS_DIR = path.resolve(
	__dirname,
	'../../../../resources/skins.citizen.commandPalette/components'
);

let CommandPaletteListItem;

function readVueStyle( fileName ) {
	const source = fs.readFileSync( path.join( COMPONENTS_DIR, fileName ), 'utf8' );
	const match = source.match( /<style[^>]*>([\s\S]*?)<\/style>/ );
	return match ? match[ 1 ] : '';
}

function mountUserRow( propsOverrides = {} ) {
	return mount( CommandPaletteListItem, {
		props: {
			id: 'citizen-command-palette-item-user-42',
			type: 'user',
			label: 'José García',
			url: '/wiki/User:Jose_Garcia',
			compact: true,
			highlighted: true,
			metadata: [ { label: '1500', icon: 'edit' } ],
			actions: [
				{ id: 'talk', label: 'Talk', icon: 'talk', url: '/wiki/User_talk:Jose_Garcia' },
				{ id: 'contributions', label: 'Contributions', icon: 'contribs', url: '/wiki/Special:Contributions/Jose_Garcia' }
			],
			...propsOverrides
		}
	} );
}

beforeAll( async () => {
	const mod = await import(
		'../../../../resources/skins.citizen.commandPalette/components/CommandPaletteListItem.vue'
	);
	CommandPaletteListItem = mod.default;
} );

describe( 'CommandPaletteListItem action overlap', () => {
	it( 'keeps highlighted actions in the row flow so they cannot cover the edit-count badge', () => {
		const itemStyles = readVueStyle( 'CommandPaletteListItem.vue' );
		const contentStyles = readVueStyle( 'CommandPaletteListItemContent.vue' );
		const actionStyles = readVueStyle( 'CommandPaletteListItemActions.vue' );

		// Absolute actions sit on the same trailing edge as the metadata badge.
		// A single auto-highlighted user result then hides the edit count.
		expect( actionStyles ).not.toMatch( /position:\s*absolute/ );
		expect( itemStyles ).toMatch( /\.citizen-command-palette-list-item\s*\{[^}]*display:\s*flex/ );
		expect( contentStyles ).toMatch( /&__content\s*\{[^}]*flex:\s*1/ );
		expect( actionStyles ).toMatch( /&--visible\s*\{[^}]*grid-template-columns:\s*1fr/ );
	} );

	it( 'still shows the edit count and both user actions on a highlighted row', () => {
		const wrapper = mountUserRow();

		expect( wrapper.find( '.citizen-command-palette-list-item__metadata__item__label' ).text() ).toBe( '1500' );
		expect( wrapper.find( '.citizen-command-palette-list-item__actions--visible' ).exists() ).toBe( true );
		expect( wrapper.findAll( '.citizen-command-palette-list-item__action' ) ).toHaveLength( 2 );
		expect( wrapper.find( '.citizen-command-palette-list-item__text__label' ).text() ).toContain( 'José García' );
	} );

	it( 'keeps a recent user row with a third dismiss action from covering metadata', () => {
		const wrapper = mountUserRow( {
			label: 'مستخدم تجريبي',
			metadata: [ { label: '0', icon: 'edit' } ],
			actions: [
				{ id: 'talk', label: 'Talk', icon: 'talk', url: '/wiki/User_talk:X' },
				{ id: 'contributions', label: 'Contributions', icon: 'contribs', url: '/wiki/Special:Contributions/X' },
				{ id: 'dismiss', label: 'Dismiss', icon: 'trash' }
			]
		} );

		expect( wrapper.find( '.citizen-command-palette-list-item__metadata__item__label' ).text() ).toBe( '0' );
		expect( wrapper.findAll( '.citizen-command-palette-list-item__action' ) ).toHaveLength( 3 );
	} );

	it( 'does not reserve action space when the row has no metadata', () => {
		const wrapper = mountUserRow( {
			highlighted: false,
			metadata: [],
			actions: []
		} );

		expect( wrapper.find( '.citizen-command-palette-list-item__metadata__item' ).exists() ).toBe( false );
		expect( wrapper.find( '.citizen-command-palette-list-item__actions' ).exists() ).toBe( false );
	} );
} );
