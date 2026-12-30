<?php

declare( strict_types=1 );

namespace MediaWiki\Skins\Citizen\Tests\Integration\Templates;

use DOMDocument;
use DOMXPath;
use MediaWiki\Context\DerivativeContext;
use MediaWiki\Context\RequestContext;
use MediaWiki\Html\TemplateParser;
use MediaWiki\Skins\Citizen\Components\CitizenComponentMainMenu;
use MediaWikiIntegrationTestCase;
use Wikimedia\ObjectCache\HashBagOStuff;

/**
 * Renders MainMenu.mustache with its partials for a menu from
 * MediaWiki:Citizen-site-column.json, whose sections arrive as empty sidebar
 * menus that hooks may have added items to.
 *
 * An integration test for the same reason as PageAsideRenderTest:
 * TemplateParser reads MediaWikiServices for cache-key material.
 *
 * @group Citizen
 * @group Templates
 * @covers \MediaWiki\Skins\Citizen\Components\CitizenComponentMainMenu
 */
class MainMenuRenderTest extends MediaWikiIntegrationTestCase {

	/**
	 * A sidebar menu as core's SkinComponentMenu shapes it.
	 */
	private static function portlet( string $key, string $htmlItems = '' ): array {
		return [
			'id' => "p-$key",
			'class' => "mw-portlet mw-portlet-$key" . ( $htmlItems === '' ? ' emptyPortlet' : '' ),
			'label' => $key,
			'html-items' => $htmlItems,
		];
	}

	private static function item( string $label, ?string $href, array $children = [], array $extra = [] ): array {
		return $extra + [
			'id' => null,
			'label' => $label,
			'link' => $href === null ? null : [ 'href' => $href ],
			'page' => $href !== null && str_starts_with( $href, '/wiki/' ) ? substr( $href, 6 ) : null,
			'icon' => null,
			'items' => $children,
		];
	}

	private static function icon( string $name ): array {
		return [ 'icon' => [ 'class' => "citizen-menu__icon--$name", 'icon' => $name, 'file' => null ] ];
	}

	private function render( string $currentPage = '' ): DOMXPath {
		$sections = [
			'guides' => [ 'label' => 'Guides', 'items' => [
				self::item( 'Items', '/wiki/Items', [
					self::item( 'Weapons', null, [ self::item( 'Rifles', '/wiki/Rifles' ) ] ),
					self::item( 'Armor', '/wiki/Armor', [], self::icon( 'armor' ) ),
				], [ 'id' => 'items' ] + self::icon( 'items' ) ),
				self::item( 'Crafting <b>', '/wiki/Crafting' ),
			] ],
			'citizen-site-column-section-1' => [ 'label' => '', 'items' => [
				self::item( 'Discord', 'https://discord.example/' ),
			] ],
		];
		$sidebar = [
			'data-portlets-first' => self::portlet(
				'guides',
				'<li id="t-upload" class="mw-list-item"><a href="/wiki/Special:Upload">Upload file</a></li>'
			),
			'array-portlets-rest' => [
				self::portlet( 'citizen-site-column-section-1' ),
				self::portlet( 'extension', '<li id="n-extension" class="mw-list-item"><a href="/x">X</a></li>' ),
			],
		];
		$context = new DerivativeContext( RequestContext::getMain() );
		$context->setLanguage( 'qqx' );

		$parser = new TemplateParser( __DIR__ . '/../../../../templates', new HashBagOStuff() );
		$parser->enableRecursivePartials( true );
		$html = $parser->processTemplate(
			'MainMenu',
			( new CitizenComponentMainMenu( $sidebar, $context, $sections, $currentPage ) )->getTemplateData()
		);

		$doc = new DOMDocument();
		libxml_use_internal_errors( true );
		$doc->loadHTML( '<?xml encoding="utf-8"?>' . $html, LIBXML_HTML_NOIMPLIED | LIBXML_HTML_NODEFDTD );
		libxml_clear_errors();
		return new DOMXPath( $doc );
	}

	public function testSectionTakesItsLabelAndDropsTheEmptyMarker(): void {
		$xpath = $this->render();

		$menu = $xpath->query( '//div[@id="p-guides"]' )->item( 0 );

		$heading = $xpath->query( './div[@class="citizen-menu__heading"]', $menu )->item( 0 );
		$this->assertSame( 'Guides', trim( $heading->textContent ) );
		$this->assertSame( 'group', $menu->getAttribute( 'role' ) );
		$this->assertSame( 'Guides', $menu->getAttribute( 'aria-label' ) );
		$this->assertStringNotContainsString( 'emptyPortlet', $menu->getAttribute( 'class' ) );
	}

	public function testMenuIsOneLandmarkHoweverManySectionsItHas(): void {
		$xpath = $this->render();

		$landmarks = $xpath->query( '//nav' );

		$this->assertSame( 1, $landmarks->length );
		$this->assertSame( 'citizen-main-menu', $landmarks->item( 0 )->getAttribute( 'id' ) );
	}

	public function testBranchListsItsOwnPageFirstThenItsChildren(): void {
		$xpath = $this->render();

		$branch = $xpath->query( '//li[@id="n-items"]' )->item( 0 );
		$entries = $xpath->query(
			'./div[@class="citizen-menu__panel"]/ul[@class="citizen-menu__branch-list"]/li',
			$branch
		);

		$label = $xpath->query( './span[contains(@class, "citizen-menu__branch-label")]', $branch )->item( 0 );
		$this->assertSame( 'Items', $label->textContent );
		$this->assertSame( 3, $entries->length );
		$overview = $xpath->query( './a', $entries->item( 0 ) )->item( 0 );
		$this->assertSame( '/wiki/Items', $overview->getAttribute( 'href' ) );
		$this->assertSame( '(citizen-site-column-menu-overview)', $overview->textContent );
		$this->assertStringContainsString( 'citizen-menu__branch', $entries->item( 1 )->getAttribute( 'class' ) );
		$armor = $xpath->query( './a', $entries->item( 2 ) )->item( 0 );
		$this->assertSame( '/wiki/Armor', $armor->getAttribute( 'href' ) );
	}

	public function testIconsGoBesideTheLabelTheyBelongTo(): void {
		$xpath = $this->render();

		$label = $xpath->query( '//li[@id="n-items"]/span' )->item( 0 );
		$overview = $xpath->query( '//li[@id="n-items"]//li[contains(@class, "citizen-menu__overview")]/a' )->item( 0 );
		$armor = $xpath->query( '//a[@href="/wiki/Armor"]' )->item( 0 );
		$rifles = $xpath->query( '//a[@href="/wiki/Rifles"]' )->item( 0 );

		$this->assertSame(
			'citizen-menu__branch-label citizen-menu__icon citizen-menu__icon--items',
			$label->getAttribute( 'class' )
		);
		$this->assertFalse( $overview->hasAttribute( 'class' ) );
		$this->assertSame( 'citizen-menu__icon citizen-menu__icon--armor', $armor->getAttribute( 'class' ) );
		$this->assertFalse( $rifles->hasAttribute( 'class' ) );
	}

	public static function provideCurrentPages(): iterable {
		yield 'a link in a nested branch' => [ 'Rifles', [ '/wiki/Rifles' ], [ 'Items', 'Weapons' ] ];
		yield 'a branch\'s own page' => [ 'Items', [ '/wiki/Items' ], [ 'Items' ] ];
		yield 'a page the menu does not link' => [ 'Elsewhere', [], [] ];
	}

	/**
	 * @dataProvider provideCurrentPages
	 */
	public function testMarksTheCurrentPageAndEachBranchHoldingIt(
		string $currentPage,
		array $expectedLinks,
		array $expectedBranches
	): void {
		$xpath = $this->render( $currentPage );

		$links = $xpath->query( '//a[@aria-current="page"]' );
		$branches = $xpath->query(
			'//li[contains(@class, "citizen-menu__branch--current")]' .
				'/span[contains(@class, "citizen-menu__branch-label")]'
		);

		$this->assertSame( $expectedLinks, array_map(
			static fn ( $link ) => $link->getAttribute( 'href' ),
			iterator_to_array( $links )
		) );
		$this->assertSame( $expectedBranches, array_map(
			static fn ( $label ) => $label->textContent,
			iterator_to_array( $branches )
		) );
	}

	public function testNestedItemsNeverTakeTheirParentsId(): void {
		$xpath = $this->render();

		$ids = $xpath->query( '//div[@id="p-guides"]//li[@id]' );

		$this->assertSame( [ 'n-items', 't-upload' ], array_map(
			static fn ( $li ) => $li->getAttribute( 'id' ),
			iterator_to_array( $ids )
		) );
	}

	public function testItemsHooksAddedFollowTheSectionsItems(): void {
		$xpath = $this->render();

		$top = $xpath->query( '//div[@id="p-guides"]//ul[@class="citizen-menu__content-list"]/li' );

		$this->assertSame( 3, $top->length );
		$this->assertSame( 't-upload', $top->item( 2 )->getAttribute( 'id' ) );
	}

	public function testLabelsAreEscaped(): void {
		$xpath = $this->render();

		$link = $xpath->query( '//a[@href="/wiki/Crafting"]' )->item( 0 );

		$this->assertSame( 'Crafting <b>', $link->textContent );
		$this->assertSame( 0, $xpath->query( '//a[@href="/wiki/Crafting"]//b' )->length );
	}

	public function testSectionWithoutALabelHasNoHeading(): void {
		$xpath = $this->render();

		$menu = $xpath->query( '//div[@id="p-citizen-site-column-section-1"]' )->item( 0 );

		$this->assertFalse( $menu->hasAttribute( 'aria-label' ) );
		$this->assertFalse( $menu->hasAttribute( 'role' ) );
		$this->assertSame( 0, $xpath->query( './div[@class="citizen-menu__heading"]', $menu )->length );
		$this->assertSame( 1, $xpath->query( './/a[@href="https://discord.example/"]', $menu )->length );
	}

	public function testOtherSidebarMenusAreDrawnAsBefore(): void {
		$xpath = $this->render();

		$menu = $xpath->query( '//div[@id="p-extension"]' )->item( 0 );

		$heading = $xpath->query( './div[@class="citizen-menu__heading"]', $menu )->item( 0 );
		$this->assertSame( 'extension', trim( $heading->textContent ) );
		$this->assertSame( 1, $xpath->query( './/li[@id="n-extension"]', $menu )->length );
	}
}
