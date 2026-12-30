<?php

declare( strict_types=1 );

namespace MediaWiki\Skins\Citizen\Tests\Integration\ResourceLoader;

use Less_Exception_Compiler;
use MediaWiki\MainConfigNames;
use MediaWiki\Request\FauxRequest;
use MediaWiki\ResourceLoader\Context;
use MediaWiki\ResourceLoader\FileModule;
use MediaWiki\ResourceLoader\ResourceLoader;
use MediaWiki\Skins\Citizen\CompatSlices;
use MediaWiki\Skins\Citizen\ResourceLoader\CitizenSkinModule;
use MediaWikiIntegrationTestCase;
use Wikimedia\TestingAccessWrapper;

/**
 * Compiles every compat slice that actually exists, with $wgCitizenCompat forced on.
 *
 * A slice is a standalone LESS entry point, not a fragment of skin.less: it inherits
 * neither skin.less's imports, nor its @media wrappers, nor its url() base directory.
 * A slice that throws takes the whole skins.citizen.styles module down with it, so the
 * wiki renders with no skin CSS at all — and only for operators who turned the flag on.
 * Nothing else compiles slices: the flag defaults to false, so core's ResourcesTest
 * never sees them, and stylelint does not resolve LESS imports.
 *
 * Compiling also catches the one hazard nothing else can see: a token rule that lost
 * its layer on the way into a slice renders identically to the layered original
 * everywhere except a wiki that overrides the same token in MediaWiki:Citizen.css,
 * where the slice now silently wins.
 *
 * That hazard is narrow, and the check is scoped to match. skins.citizen.styles
 * declares root-scoped custom properties unlayered by design — common/features.less
 * and common/print.less do — and a slice preserving one of those must stay unlayered
 * too, or the layered copy loses to the base declaration and the slice quietly stops
 * applying. So the set of layered tokens is derived at run time: everything the skin
 * declares inside the layer, minus everything it declares root-scoped outside it.
 *
 * The fixture tests exist so this suite cannot pass for the wrong reason while
 * resources/compat/ holds no slices: they drive the same helpers as the real-module
 * tests and prove those helpers detect a broken slice.
 *
 * Compiling the real module reaches core: resources/variables.less imports
 * mediawiki.skin.variables.less, which pulls in core's Codex design tokens. That
 * coupling is deliberate — it catches upstream token drift (#1690) — but it means a
 * Less_Exception_Compiler here may be a core-side token removal on a newer MediaWiki
 * rather than a defect in this skin. Check the failing variable against the target
 * branch's mediawiki.skin.codex-design-tokens before debugging the slice.
 *
 * @covers \MediaWiki\Skins\Citizen\ResourceLoader\CitizenSkinModule
 * @covers \MediaWiki\Skins\Citizen\CompatSlices
 * @group Citizen
 */
class CompatSliceCompileTest extends MediaWikiIntegrationTestCase {

	private const FIXTURE_SLICE = 'resources/compat/9.9.less';

	/**
	 * A real Context is required, not a mock: compileLessString() calls
	 * $context->getResourceLoader()->getLessCompiler(), and the skin name selects the
	 * SkinLessImportPaths entry that resolves 'mediawiki.skin.variables.less', which
	 * resources/variables.less imports.
	 */
	private function newContext( ?ResourceLoader $resourceLoader = null ): Context {
		return new Context(
			$resourceLoader ?? $this->getServiceContainer()->getResourceLoader(),
			new FauxRequest( [ 'skin' => 'citizen', 'lang' => 'en' ] )
		);
	}

	/**
	 * Compiles every style file the module serves and reports what it referenced.
	 *
	 * Mirrors core's ResourcesTest::testResourceFiles().
	 *
	 * @return array{0:array<string,string>,1:string[]} [ CSS by media, missing file refs ]
	 */
	private function compile( FileModule $module, Context $context ): array {
		$css = $module->readStyleFiles( $module->getStyleFiles( $context ), $context );

		return [ $css, TestingAccessWrapper::newFromObject( $module )->missingLocalFileRefs ];
	}

	/**
	 * Compiles one style file on its own.
	 */
	private function compileOne( FileModule $module, string $path, Context $context ): string {
		return TestingAccessWrapper::newFromObject( $module )->readStyleFile( $path, $context );
	}

	/**
	 * Selectors declaring a layered token outside the layer.
	 *
	 * @param string $css compiled CSS of a single slice
	 * @param string[] $tokens property names from getLayeredTokens()
	 * @return string[] offending selectors
	 */
	private function findUnlayeredTokenRules( string $css, array $tokens ): array {
		$offenders = [];
		foreach ( $this->findUnlayeredRootDeclarations( $css ) as $rule ) {
			if ( array_intersect( $rule['properties'], $tokens ) !== [] ) {
				$offenders[] = $rule['selector'];
			}
		}

		return $offenders;
	}

	/**
	 * Root-scoped custom-property declarations sitting outside `@layer citizen-tokens`.
	 *
	 * @return array<int,array{selector:string,properties:string[]}>
	 */
	private function findUnlayeredRootDeclarations( string $css ): array {
		[ , $outside ] = $this->splitLayer( $this->stripComments( $css ), 'citizen-tokens' );
		$rules = [];

		// Innermost blocks only: a declaration block never contains a brace, so this
		// yields [ prelude, declarations ] pairs and skips the at-rules wrapping them.
		preg_match_all( '/([^{}]*)\{([^{}]*)\}/', $outside, $blocks, PREG_SET_ORDER );
		foreach ( $blocks as $block ) {
			$selector = trim( $block[1] );
			$isSelector = $selector !== '' && $selector[0] !== '@';
			if ( !$isSelector || !$this->isRootScoped( $selector ) ) {
				continue;
			}

			$properties = $this->findDeclaredProperties( $block[2] );
			if ( $properties !== [] ) {
				$rules[] = [ 'selector' => $selector, 'properties' => $properties ];
			}
		}

		return $rules;
	}

	/**
	 * Whether the rule applies to the root itself. A slice's generation gate also starts
	 * with `:root`, but its rule applies to the element after it.
	 */
	private function isRootScoped( string $selector ): bool {
		// The last pattern keeps `:where( :root )` in one piece for the split below
		$selector = preg_replace(
			[ '/\[[^\]]*\]/', '/:(?:not|has)\([^()]*\)/', '/(?<=\()\s+|\s+(?=\))/' ],
			'',
			$selector
		);
		foreach ( explode( ',', $selector ) as $part ) {
			$compounds = preg_split( '/[\s>+~]+/', trim( $part ) );
			if ( preg_match( '/:root\b|^html\b/', end( $compounds ) ) === 1 ) {
				return true;
			}
		}

		return false;
	}

	/**
	 * Custom properties $css declares, ignoring `var()` reads of them.
	 *
	 * A declaration name may only follow `{`, `;` or the start of the string; a read
	 * always sits after `(`, `,` or whitespace inside a value.
	 *
	 * Comments are stripped first, or the anchor turns into an escape hatch: a
	 * declaration whose nearest predecessor is the end of a block comment follows none
	 * of the three and goes unseen. That is the shape a slice author is most likely to
	 * write, since every moved rule is supposed to carry a comment naming the change
	 * it covers.
	 *
	 * @return string[]
	 */
	private function findDeclaredProperties( string $css ): array {
		preg_match_all( '/(?:^|[{;])\s*(--[\w-]+)\s*:/', $this->stripComments( $css ), $m );

		return array_values( array_unique( $m[1] ) );
	}

	/**
	 * Drops CSS block comments, which less.php passes through to the compiled output.
	 *
	 * Each is replaced with a space, never removed outright, so a comment sitting
	 * between two tokens cannot fuse them. Comment syntax inside a string or a `url()`
	 * would be mangled, but neither the skin nor a slice has cause to write
	 * one, and a CSSMin data URI cannot contain the opening sequence — `*` is not in
	 * the base64 alphabet.
	 */
	private function stripComments( string $css ): string {
		return preg_replace( '#/\*.*?\*/#s', ' ', $css );
	}

	/**
	 * Custom properties the skin declares inside `@layer citizen-tokens` and never
	 * root-scoped outside it.
	 *
	 * @return string[]
	 */
	private function getLayeredTokens( Context $context ): array {
		$css = $this->compileBaseFile( 'skins.citizen.tokens', 'tokens.less', $context )
			. $this->compileBaseFile( 'skins.citizen.styles', 'skin.less', $context );
		[ $inside ] = $this->splitLayer( $this->stripComments( $css ), 'citizen-tokens' );
		$unlayered = array_column( $this->findUnlayeredRootDeclarations( $css ), 'properties' );

		return array_values( array_diff(
			$this->findDeclaredProperties( $inside ),
			array_merge( ...$unlayered )
		) );
	}

	private function compileBaseFile( string $moduleName, string $file, Context $context ): string {
		$module = $this->getServiceContainer()->getResourceLoader()->getModule( $moduleName );
		$this->assertInstanceOf( FileModule::class, $module, "$moduleName must be registered" );

		return $this->compileOne( $module, "resources/$moduleName/$file", $context );
	}

	/**
	 * Splits every `@layer <name> { … }` block out of $css, braces balanced.
	 *
	 * @return array{0:string,1:string} [ concatenated layer bodies, everything else ]
	 */
	private function splitLayer( string $css, string $name ): array {
		$inside = '';
		$pattern = '/@layer\s+' . preg_quote( $name, '/' ) . '\s*\{/';
		while ( preg_match( $pattern, $css, $m, PREG_OFFSET_CAPTURE ) === 1 ) {
			$start = $m[0][1];
			$body = $start + strlen( $m[0][0] );
			$cursor = $body;
			$depth = 1;
			$length = strlen( $css );
			while ( $cursor < $length && $depth > 0 ) {
				if ( $css[$cursor] === '{' ) {
					$depth++;
				} elseif ( $css[$cursor] === '}' ) {
					$depth--;
				}
				$cursor++;
			}
			// $cursor sits past the closing brace; the body stops one character short.
			$inside .= substr( $css, $body, max( 0, $cursor - 1 - $body ) ) . "\n";
			$css = substr( $css, 0, $start ) . substr( $css, $cursor );
		}

		return [ $inside, $css ];
	}

	/**
	 * @return string[]
	 */
	private function findOffendersInSlice( string $less ): array {
		$this->overrideConfigValue( 'CitizenCompat', true );
		[ $module, $context ] = $this->newFixture( $less );

		return $this->findUnlayeredTokenRules(
			$this->compileOne( $module, self::FIXTURE_SLICE, $context ),
			$this->getLayeredTokens( $this->newContext() )
		);
	}

	/**
	 * A throwaway skin tree whose only slice is $sliceBody, and a context that can
	 * compile it.
	 *
	 * Fixtures are built at runtime rather than committed: a deliberately broken
	 * .less file under tests/ would fail `npm run lint:styles`, and a file under
	 * resources/compat/ would add a version to the generation marker.
	 *
	 * The context needs a ResourceLoader of its own. From MediaWiki 1.48 a style
	 * file's URL comes from the loader's remoteBasePaths, and a file outside every
	 * mapped directory throws; the service maps only the install and extension
	 * directories, never a temp directory. Older versions ignore the option and use
	 * the module's remoteBasePath instead.
	 *
	 * @return array{0:CitizenSkinModule,1:Context}
	 */
	private function newFixture( string $sliceBody ): array {
		$dir = $this->getNewTempDirectory();
		mkdir( "$dir/resources/compat", 0777, true );
		mkdir( "$dir/resources/skins.citizen.styles", 0777, true );
		file_put_contents(
			"$dir/resources/skins.citizen.styles/skin.less",
			"@color-base: #000;\n.citizen-base { color: @color-base; }\n"
		);
		file_put_contents( "$dir/" . self::FIXTURE_SLICE, $sliceBody );

		$module = new CitizenSkinModule( [
			// Mirrors skin.json. An empty array is NOT list-mode, because
			// range( 0, -1 ) is [ 0, -1 ]; it falls through to
			// DEFAULT_FEATURES_SPECIFIED, which enables `toc`, which adds
			// lessMessages, which needs a database-backed MessageBlobStore.
			'features' => [ 'toc' => false ],
			'styles' => [ 'resources/skins.citizen.styles/skin.less' ],
			'localBasePath' => $dir,
			'remoteBasePath' => '/w/skins/Citizen',
		] );
		$config = $this->getServiceContainer()->getMainConfig();
		$module->setConfig( $config );

		$resourceLoader = new ResourceLoader( $config, null, null, [
			'remoteBasePaths' => [
				$dir => '/w/skins/Citizen',
				// SkinModule's default features serve stylesheets from core.
				MW_INSTALL_PATH => $config->get( MainConfigNames::ResourceBasePath ),
			],
		] );

		return [ $module, $this->newContext( $resourceLoader ) ];
	}

	public function testRealModuleAndEverySliceCompile(): void {
		$this->overrideConfigValue( 'CitizenCompat', true );
		$module = $this->getServiceContainer()->getResourceLoader()
			->getModule( 'skins.citizen.styles' );
		$this->assertInstanceOf( CitizenSkinModule::class, $module );
		$context = $this->newContext();
		$basePath = TestingAccessWrapper::newFromObject( $module )->localBasePath;

		$served = [];
		foreach ( $module->getStyleFiles( $context ) as $files ) {
			foreach ( $files as $file ) {
				$served[] = (string)$file;
			}
		}
		[ $css, $missing ] = $this->compile( $module, $context );

		// Guards against this test silently exercising the flag-off path forever.
		$this->assertTrue(
			$module->getConfig()->get( 'CitizenCompat' ),
			'the config override must reach the registered module'
		);
		foreach ( CompatSlices::getSliceStyleFiles( $basePath ) as $slice ) {
			$this->assertContains( $slice, $served, "compat slice $slice must be served" );
		}
		$this->assertSame( [], $missing, 'styles must not reference missing local files' );
		$this->assertNotSame( '', implode( '', $css ), 'module must produce CSS' );
	}

	public function testEverySliceKeepsTokenRulesInsideTheLayer(): void {
		$this->overrideConfigValue( 'CitizenCompat', true );
		$module = $this->getServiceContainer()->getResourceLoader()
			->getModule( 'skins.citizen.styles' );
		$this->assertInstanceOf( CitizenSkinModule::class, $module );
		$context = $this->newContext();
		$basePath = TestingAccessWrapper::newFromObject( $module )->localBasePath;
		$tokens = $this->getLayeredTokens( $context );

		$offenders = [];
		foreach ( CompatSlices::getSliceStyleFiles( $basePath ) as $slice ) {
			$css = $this->compileOne( $module, $slice, $context );
			foreach ( $this->findUnlayeredTokenRules( $css, $tokens ) as $selector ) {
				$offenders[] = "$slice: $selector";
			}
		}

		$this->assertSame(
			[],
			$offenders,
			'a token rule must stay inside @layer citizen-tokens, '
				. 'or it overrides MediaWiki:Citizen.css'
		);
	}

	/**
	 * The narrowing is the whole point of the check, so it gets asserted directly:
	 * an empty or over-broad set would leave the slice scan useless in one
	 * direction or wrong in the other, and neither shows up in the scan's own result.
	 */
	public function testLayeredTokensExcludeUnlayeredBaseProperties(): void {
		$this->overrideConfigValue( 'CitizenCompat', true );

		$tokens = $this->getLayeredTokens( $this->newContext() );

		$this->assertContains(
			'--color-surface-1',
			$tokens,
			'skins.citizen.tokens declares it only in the layer'
		);
		$this->assertContains(
			'--space-md',
			$tokens,
			'skins.citizen.styles declares it only in the layer'
		);
		$this->assertNotContains(
			'--width-layout',
			$tokens,
			'common/features.less also declares it unlayered'
		);
		$this->assertNotContains(
			'--backdrop-filter-frosted-glass',
			$tokens,
			'common/features.less also declares it unlayered'
		);
	}

	public function testHarnessDetectsUnlayeredTokenRuleInSlice(): void {
		$less = ":root.skin-theme-clientpref-night { --color-surface-1: #111; }\n";

		$offenders = $this->findOffendersInSlice( $less );

		$this->assertSame( [ ':root.skin-theme-clientpref-night' ], $offenders );
	}

	public function testHarnessAcceptsLayeredTokenRuleInSlice(): void {
		$less = "@layer citizen-tokens {\n"
			. "\t:root.skin-theme-clientpref-night { --color-surface-1: #111; }\n"
			. "}\n"
			// Reading a token is not declaring one, and this rule is not root-scoped.
			. ".citizen-compat { color: var( --color-surface-1 ); }\n";

		$offenders = $this->findOffendersInSlice( $less );

		$this->assertSame( [], $offenders );
	}

	/**
	 * The commented shape is the common one, not an exotic one: every moved rule is
	 * supposed to open with a comment naming the change it covers, and less.php passes
	 * that comment straight through into the compiled CSS. If the scan anchors on the
	 * character before the property name, the comment hides the declaration and the
	 * slice walks through the layer check untouched.
	 */
	public function testHarnessDetectsUnlayeredTokenRuleBehindComment(): void {
		$less = ":root.skin-theme-clientpref-night {\n"
			. "\t/* Covers: theme rework (#1234) */\n"
			. "\t--color-surface-1: #111;\n"
			. "}\n";

		$offenders = $this->findOffendersInSlice( $less );

		$this->assertSame( [ ':root.skin-theme-clientpref-night' ], $offenders );
	}

	/**
	 * The common/features.less shape: a root-scoped custom property whose source was
	 * never layered. Wrapping it in @layer citizen-tokens would make the slice lose to
	 * the unlayered base declaration and stop applying, so the check must let it pass.
	 */
	public function testHarnessAcceptsUnlayeredFeatureRuleInSlice(): void {
		$less = ":root.citizen-feature-custom-width-clientpref-standard { --width-layout: 1080px; }\n"
			. ":root.citizen-feature-performance-mode-clientpref-1 {\n"
			. "\t--backdrop-filter-frosted-glass: none;\n"
			. "\t--opacity-glass: 1;\n"
			. "}\n";

		$offenders = $this->findOffendersInSlice( $less );

		$this->assertSame( [], $offenders );
	}

	public function testHarnessAcceptsGatedComponentRuleInSlice(): void {
		$less = ":root:not( [ data-mw-citizen-html~='9.9' ] ) .citizen-section-heading { --size-icon: 1rem; }\n";

		$offenders = $this->findOffendersInSlice( $less );

		$this->assertSame( [], $offenders );
	}

	public function testHarnessDetectsPaddedRootSelectorInSlice(): void {
		$less = ":where( :root ) { --size-icon: 1rem; }\n";

		$offenders = $this->findOffendersInSlice( $less );

		$this->assertCount( 1, $offenders );
	}

	public function testHarnessDetectsGatedRootRuleInSlice(): void {
		$less = ":root:not( [ data-mw-citizen-html~='9.9' ] ) { --size-icon: 1rem; }\n";

		$offenders = $this->findOffendersInSlice( $less );

		$this->assertCount( 1, $offenders );
	}

	public function testSliceDoesNotInheritSkinLessScope(): void {
		$this->overrideConfigValue( 'CitizenCompat', true );
		[ $module, $context ] = $this->newFixture( ".citizen-compat { color: @color-base; }\n" );

		$this->expectException( Less_Exception_Compiler::class );

		$this->compile( $module, $context );
	}

	public function testHarnessDetectsUndefinedMixinInSlice(): void {
		$this->overrideConfigValue( 'CitizenCompat', true );
		[ $module, $context ] = $this->newFixture( ".citizen-compat { .no-such-mixin(); }\n" );

		$this->expectException( Less_Exception_Compiler::class );

		$this->compile( $module, $context );
	}

	public function testHarnessDetectsMissingAssetInSlice(): void {
		$this->overrideConfigValue( 'CitizenCompat', true );
		[ $module, $context ] = $this->newFixture(
			".citizen-compat { background-image: url( nope.svg ); }\n"
		);

		[ , $missing ] = $this->compile( $module, $context );

		$this->assertCount( 1, $missing );
		$this->assertStringEndsWith( '/resources/compat/nope.svg', $missing[0] );
	}

	public function testHarnessAcceptsCleanSlice(): void {
		$this->overrideConfigValue( 'CitizenCompat', true );
		[ $module, $context ] = $this->newFixture(
			":root:not( [ data-mw-citizen-html~='9.9' ] ) .citizen-compat { color: #000; }\n"
		);

		[ $css, $missing ] = $this->compile( $module, $context );

		$this->assertSame( [], $missing );
		$this->assertStringContainsString( '.citizen-compat', implode( '', $css ) );
	}
}
