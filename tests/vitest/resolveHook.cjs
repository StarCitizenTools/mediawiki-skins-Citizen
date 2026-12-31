/**
 * Redirects virtual ResourceLoader modules to mocks for native require().
 *
 * Preloaded into every worker with `--require` (see vitest.config.js) rather
 * than imported from setup.js: under the vmThreads pool, setup files run
 * inside a VM context where require( 'module' ) returns Vitest's stand-in, so
 * patching it there has no effect on resolution.
 */

const Module = require( 'module' );
const path = require( 'path' );

// Redirect virtual ResourceLoader modules and template paths that don't
// resolve correctly outside MediaWiki's ResourceLoader environment.
const originalResolveFilename = Module._resolveFilename;
const TEMPLATES_DIR = path.resolve( __dirname, '../../templates' );
Module._resolveFilename = function ( request, parent, ...rest ) {
	// Virtual ResourceLoader modules with bare names (no relative path),
	// addressed by their module name from any consumer.
	if ( request === 'mediawiki.page.ready' ) {
		return path.resolve( __dirname, 'mocks/mediawikiPageReady.js' );
	}
	if ( parent && parent.filename &&
		parent.filename.includes( 'skins.citizen.scripts' ) ) {
		if ( request === './config.json' ) {
			return path.resolve( __dirname, 'mocks/config.js' );
		}
	}
	if ( parent && parent.filename &&
		parent.filename.includes( 'skins.citizen.toc' ) ) {
		if ( request === './tableOfContentsConfig.json' ) {
			return path.resolve( __dirname, 'mocks/tableOfContentsConfig.js' );
		}
		// Redirect template requires to the real templates at the project root.
		// ResourceLoader packages these from templates/ but the module's
		// relative path (./templates/Foo.mustache) would resolve to a
		// non-existent subdirectory inside resources/skins.citizen.toc/.
		const templateMatch = request.match( /^\.\/templates\/(.+\.mustache)$/ );
		if ( templateMatch ) {
			return path.resolve( TEMPLATES_DIR, templateMatch[ 1 ] );
		}
	}
	if ( parent && parent.filename &&
		parent.filename.includes( 'skins.citizen.preferences' ) ) {
		if ( request === './overrides.json' ) {
			return path.resolve( __dirname, 'mocks/preferencesOverrides.js' );
		}
		if ( request === './icons.json' ) {
			return path.resolve( __dirname, 'mocks/preferencesIcons.js' );
		}
		// Stub .vue imports from non-Vue JS files (e.g. init.js).
		// Vue SFCs go through Vite's plugin pipeline and don't hit this path.
		if ( request === './App.vue' ) {
			return path.resolve( __dirname, 'mocks/AppStub.js' );
		}
	}
	if ( parent && parent.filename &&
		parent.filename.includes( 'skins.citizen.share' ) ) {
		if ( request === './icons.json' ) {
			return path.resolve( __dirname, 'mocks/shareIcons.js' );
		}
	}
	if ( parent && parent.filename &&
		parent.filename.includes( 'skins.citizen.notifications' ) ) {
		if ( request === './icons.json' || request === '../icons.json' ) {
			return path.resolve( __dirname, 'mocks/notificationsIcons.js' );
		}
	}
	if ( parent && parent.filename &&
		parent.filename.includes( 'skins.citizen.commandPalette' ) ) {
		if ( request === './config.json' || request === '../config.json' ) {
			return path.resolve( __dirname, 'mocks/commandPaletteConfig.js' );
		}
		if ( request === './icons.json' || request === '../icons.json' ) {
			return path.resolve( __dirname, 'mocks/commandPaletteIcons.js' );
		}
		if ( request === './specialPages.json' || request === '../specialPages.json' ) {
			return path.resolve( __dirname, 'mocks/commandPaletteSpecialPages.js' );
		}
		// Stub .vue imports from non-Vue JS files (e.g. init.js).
		// Vue SFCs go through Vite's plugin pipeline and don't hit this path.
		if ( request === './App.vue' || request === './components/App.vue' ) {
			return path.resolve( __dirname, 'mocks/AppStub.js' );
		}
	}
	// ResourceLoader synthesises `codex.js` inside a CodexModule from its
	// `codexComponents` list; it has no on-disk counterpart for Node to find.
	if ( parent && parent.filename &&
		parent.filename.includes( path.join( 'resources', 'skins.citizen.' ) ) &&
		request.endsWith( '/codex.js' ) ) {
		return path.resolve( __dirname, 'mocks/codex.js' );
	}
	return originalResolveFilename.call( this, request, parent, ...rest );
};
