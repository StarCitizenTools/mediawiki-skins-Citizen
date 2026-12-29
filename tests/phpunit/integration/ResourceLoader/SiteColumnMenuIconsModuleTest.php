<?php

declare( strict_types=1 );

namespace MediaWiki\Skins\Citizen\Tests\Integration\ResourceLoader;

use MediaWiki\MainConfigNames;
use MediaWiki\Request\FauxRequest;
use MediaWiki\ResourceLoader\Context;
use MediaWiki\Skins\Citizen\ResourceLoader\SiteColumnMenuIconsModule;
use MediaWikiIntegrationTestCase;

/**
 * @group Citizen
 * @group Database
 * @covers \MediaWiki\Skins\Citizen\ResourceLoader\SiteColumnMenuIconsModule
 */
class SiteColumnMenuIconsModuleTest extends MediaWikiIntegrationTestCase {

	/** One rule, giving a class its image */
	private const RULE_PATTERN =
		'/^\.citizen-menu__icon--[0-9a-f]{8}::before\{content:"";--citizen-menu-icon:url\(.+\)\}$/m';

	protected function setUp(): void {
		parent::setUp();
		// The test runner turns database messages off, which disables the
		// MessageCache read the module shares with the skin
		$this->overrideConfigValue( MainConfigNames::UseDatabaseMessages, true );
	}

	private function declareItems( array $items ): void {
		$this->editPage( 'MediaWiki:Citizen-site-column.json', json_encode( [ 'menu' => [
			[ 'label' => 'Section', 'items' => $items ],
		] ] ) );
	}

	private function newModule(): SiteColumnMenuIconsModule {
		$module = new SiteColumnMenuIconsModule();
		$module->setName( 'skins.citizen.menuIcons' );
		$module->setConfig( $this->getServiceContainer()->getMainConfig() );
		return $module;
	}

	private function newContext( string $lang = 'en', string $skin = 'citizen' ): Context {
		return new Context(
			$this->getServiceContainer()->getResourceLoader(),
			new FauxRequest( [ 'skin' => $skin, 'lang' => $lang ] )
		);
	}

	private function getCss( string $lang = 'en' ): string {
		return $this->newModule()->getStyles( $this->newContext( $lang ) )['all'] ?? '';
	}

	public function testGivesEachIconOneRule(): void {
		$this->declareItems( [
			[ 'label' => 'Home', 'link' => 'Home', 'icon' => 'home' ],
			[ 'label' => 'Also home', 'link' => 'Also home', 'icon' => 'home' ],
			[ 'label' => 'Upload', 'link' => 'Upload', 'file' => 'Menu icon.svg' ],
		] );

		$css = $this->getCss();

		$this->assertSame( 2, preg_match_all( self::RULE_PATTERN, $css ) );
		$this->assertStringContainsString( 'url(/', $css );
		$this->assertStringContainsString( 'Special:Redirect/file/Menu_icon.svg', $css );
	}

	public function testLeavesOutAnIconThatDoesNotResolve(): void {
		$this->declareItems( [
			[ 'label' => 'Unknown', 'link' => 'Unknown', 'icon' => 'noSuchCodexIcon' ],
			[ 'label' => 'Home', 'link' => 'Home', 'icon' => 'home' ],
		] );

		$css = $this->getCss();

		$this->assertSame( 1, preg_match_all( self::RULE_PATTERN, $css ) );
	}

	public function testKeepsAPastedSvgInsideItsRule(): void {
		$this->declareItems( [
			[
				'label' => 'Breakout',
				'link' => 'Breakout',
				'icon' => "data:image/svg+xml,<svg/>\n)}body{display:none}x{",
			],
		] );

		$css = $this->getCss();

		$this->assertSame( 1, preg_match_all( self::RULE_PATTERN, $css ) );
		$this->assertStringNotContainsString( "\n", $css );
	}

	public function testHasNoStylesForAnotherSkin(): void {
		$this->declareItems( [ [ 'label' => 'Home', 'link' => 'Home', 'icon' => 'home' ] ] );

		$styles = $this->newModule()->getStyles( $this->newContext( 'en', 'fallback' ) );

		$this->assertSame( [], $styles );
	}

	public function testHasNoStylesWithoutAMenu(): void {
		$styles = $this->newModule()->getStyles( $this->newContext() );

		$this->assertSame( [], $styles );
	}

	public function testDrawsIconsForTheRequestsDirection(): void {
		$this->declareItems( [ [ 'label' => 'Next', 'link' => 'Next', 'icon' => 'next' ] ] );

		$ltr = $this->getCss( 'en' );
		$rtl = $this->getCss( 'ar' );

		$this->assertNotSame( $ltr, $rtl );
	}

	public function testVersionChangesWithAnIcon(): void {
		$this->declareItems( [ [ 'label' => 'Home', 'link' => 'Home', 'icon' => 'home' ] ] );
		$before = $this->newModule()->getVersionHash( $this->newContext() );
		$this->declareItems( [ [ 'label' => 'Home', 'link' => 'Home', 'icon' => 'search' ] ] );

		$after = $this->newModule()->getVersionHash( $this->newContext() );

		$this->assertNotSame( $before, $after );
	}
}
