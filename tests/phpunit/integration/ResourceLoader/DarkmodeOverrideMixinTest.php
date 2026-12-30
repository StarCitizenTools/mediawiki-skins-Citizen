<?php

declare( strict_types=1 );

namespace MediaWiki\Skins\Citizen\Tests\Integration\ResourceLoader;

use MediaWiki\Registration\ExtensionRegistry;
use MediaWiki\Request\FauxRequest;
use MediaWiki\ResourceLoader\Context;
use MediaWiki\ResourceLoader\FileModule;
use MediaWikiIntegrationTestCase;

/**
 * resources/mediawiki.less/mediawiki.mixins.less replaces core's file for every module
 * compiled for Citizen, so an import that stops resolving breaks core and extension
 * styles too. Only MediaWiki's own compiler can check it: the npm one resolves imports
 * and nested at-rules differently.
 *
 * @coversNothing
 * @group Citizen
 */
class DarkmodeOverrideMixinTest extends MediaWikiIntegrationTestCase {

	private const DARK_QUERY = '@supports ( top: 0 ) {} @container style( --citizen-color-scheme: #000 )';

	private function compile( string $less ): string {
		$importPaths = ExtensionRegistry::getInstance()->getAttribute( 'SkinLessImportPaths' );
		$css = $this->getServiceContainer()->getResourceLoader()
			->getLessCompiler( [], [ $importPaths['citizen'] ] )
			->parse( "@import 'mediawiki.mixins.less';\n$less" )
			->getCss();

		return $this->normalize( $css );
	}

	private function normalize( string $css ): string {
		$css = preg_replace( '#/\*.*?\*/#s', '', $css );
		$css = preg_replace( '/\s+/', ' ', $css );

		$css = preg_replace( '/ ?([{}();:]) ?/', '$1', $css );

		// less.php leaves an empty rule where a mixin call was the only content
		return preg_replace( '/(?<=[{}])[^{}@]+\{\}/', '', $css );
	}

	/**
	 * @dataProvider provideDarkRules
	 */
	public function testAppliesRulesInEveryDarkTheme( string $expected ): void {
		$less = '.citizen-a { .citizen-b { .darkmode-override( { top: 0; } ); } }';

		$css = $this->compile( $less );

		$this->assertStringContainsString( $this->normalize( $expected ), $css );
	}

	public static function provideDarkRules(): iterable {
		yield 'Dark, from core' => [
			'@media screen { html.skin-theme-clientpref-night .citizen-a .citizen-b { top: 0; } }'
		];
		yield 'Automatic, from core' => [
			'html.skin-theme-clientpref-os .citizen-a .citizen-b { top: 0; } }'
		];
		yield 'Black' => [
			'@media screen { html.skin-theme-clientpref-black .citizen-a .citizen-b { top: 0; } }'
		];
		yield 'any theme with a dark color-scheme' => [
			self::DARK_QUERY . ' { html[class] .citizen-a .citizen-b { top: 0; } }'
		];
	}

	public function testKeepsMediaConditionAroundTheCall(): void {
		$less = '@media ( max-width: 9px ) { .citizen-a { .darkmode-override( { top: 0; } ); } }';

		$css = $this->compile( $less );

		$this->assertStringContainsString(
			$this->normalize(
				'@media (max-width: 9px) { ' . self::DARK_QUERY . ' { html[class] .citizen-a { top: 0; } } }'
			),
			$css
		);
	}

	public function testKeepsMediaConditionInsideTheRules(): void {
		$less = '.citizen-a { .darkmode-override( { @media ( max-width: 9px ) { top: 0; } } ); }';

		$css = $this->compile( $less );

		$this->assertStringContainsString(
			$this->normalize(
				self::DARK_QUERY . ' { @media (max-width: 9px) { html[class] .citizen-a { top: 0; } } }'
			),
			$css
		);
	}

	public function testTokenModuleDefinesTheQueriedProperty(): void {
		$resourceLoader = $this->getServiceContainer()->getResourceLoader();
		$module = $resourceLoader->getModule( 'skins.citizen.tokens' );
		$this->assertInstanceOf( FileModule::class, $module );
		$context = new Context( $resourceLoader, new FauxRequest( [ 'skin' => 'citizen', 'lang' => 'en' ] ) );

		$styles = $module->readStyleFiles( $module->getStyleFiles( $context ), $context );
		$css = $this->normalize( implode( '', $styles ) );

		$this->assertStringContainsString( "@property --citizen-color-scheme{syntax:'<color>';", $css );
		$this->assertStringContainsString( '--citizen-color-scheme:light-dark(#fff, #000);', $css );
	}
}
