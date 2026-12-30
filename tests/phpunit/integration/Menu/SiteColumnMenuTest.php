<?php

declare( strict_types=1 );

namespace MediaWiki\Skins\Citizen\Tests\Integration\Menu;

use MediaWiki\Context\DerivativeContext;
use MediaWiki\Context\RequestContext;
use MediaWiki\MainConfigNames;
use MediaWiki\Skins\Citizen\Menu\SiteColumnMenu;
use MediaWikiIntegrationTestCase;

/**
 * @group Citizen
 * @covers \MediaWiki\Skins\Citizen\Menu\SiteColumnMenu
 */
class SiteColumnMenuTest extends MediaWikiIntegrationTestCase {

	private function getSections( mixed $menu ): ?array {
		$services = $this->getServiceContainer();
		$context = new DerivativeContext( RequestContext::getMain() );
		$context->setLanguage( 'qqx' );
		return ( new SiteColumnMenu(
			[ 'menu' => $menu ],
			$context,
			$services->getTitleFactory(),
			$services->getUrlUtils(),
			$services->getLinkRenderer(),
			$services->getMainConfig()
		) )->getSections();
	}

	private static function link( string $label, string $link = 'Example' ): array {
		return [ 'label' => $label, 'link' => $link ];
	}

	public static function provideUnusableMenus(): iterable {
		yield 'missing' => [ null ];
		yield 'not a list' => [ [ 'items' => [] ] ];
		yield 'a string' => [ 'menu' ];
		yield 'no valid section' => [ [ [ 'label' => 'Empty', 'items' => [] ], 'not a section' ] ];
	}

	/**
	 * @dataProvider provideUnusableMenus
	 */
	public function testGetSectionsReturnsNullForUnusableMenu( mixed $menu ): void {
		$sections = $this->getSections( $menu );

		$this->assertNull( $sections );
	}

	public function testGetSectionsKeysSectionsLikeSidebarMenus(): void {
		$items = [ self::link( 'Example' ) ];

		$sections = $this->getSections( [
			[ 'id' => 'guides', 'label' => 'Guides', 'items' => $items ],
			[ 'labelMsg' => 'navigation', 'items' => $items ],
			[ 'label' => 'Community', 'items' => $items ],
			[ 'items' => $items ],
		] );

		$this->assertSame(
			[ 'guides', 'navigation', 'Community', 'citizen-site-column-section-3' ],
			array_keys( $sections )
		);
		$this->assertSame( 'Guides', $sections['guides']['label'] );
		$this->assertSame( '(navigation)', $sections['navigation']['label'] );
		$this->assertSame( '', $sections['citizen-site-column-section-3']['label'] );
	}

	public function testGetSectionsMergesSectionsThatShareAKey(): void {
		$sections = $this->getSections( [
			[ 'label' => 'Guides', 'items' => [ self::link( 'First' ) ] ],
			[ 'label' => 'Guides', 'items' => [ self::link( 'Second' ) ] ],
		] );

		$this->assertSame( [ 'First', 'Second' ], array_column( $sections['Guides']['items'], 'label' ) );
	}

	public static function provideInvalidSections(): iterable {
		yield 'id breaking the pattern' => [ [ 'id' => 'Guides!', 'items' => [ self::link( 'A' ) ] ] ];
		yield 'label not a string' => [ [ 'label' => 5, 'items' => [ self::link( 'A' ) ] ] ];
		yield 'items not a list' => [ [ 'label' => 'Guides', 'items' => [ 'a' => self::link( 'A' ) ] ] ];
		yield 'no items' => [ [ 'label' => 'Guides' ] ];
	}

	/**
	 * @dataProvider provideInvalidSections
	 */
	public function testGetSectionsSkipsInvalidSection( array $section ): void {
		$sections = $this->getSections( [ $section, [ 'label' => 'Kept', 'items' => [ self::link( 'A' ) ] ] ] );

		$this->assertSame( [ 'Kept' ], array_keys( $sections ) );
	}

	public static function provideKeysCoreKeeps(): iterable {
		yield 'id core keeps for its toolbox' => [ [ 'id' => 'tb' ] ];
		yield 'id core renames' => [ [ 'id' => 'actions' ] ];
		yield 'id core gives no prefix' => [ [ 'id' => 'footer-links' ] ];
		yield 'label core treats as a placeholder' => [ [ 'label' => 'TOOLBOX' ] ];
	}

	/**
	 * @dataProvider provideKeysCoreKeeps
	 */
	public function testGetSectionsKeysSectionByPositionWhenCoreKeepsItsKey( array $section ): void {
		$sections = $this->getSections( [
			[ 'label' => 'First', 'items' => [ self::link( 'A' ) ] ],
			$section + [ 'items' => [ self::link( 'B' ) ] ],
		] );

		$this->assertSame( [ 'First', 'citizen-site-column-section-1' ], array_keys( $sections ) );
	}

	public function testGetSectionsTakesLabelsAsTypedOrFromMessages(): void {
		$sections = $this->getSections( [ [ 'label' => 'Section', 'items' => [
			[ 'label' => 'Typed', 'link' => 'Example' ],
			[ 'labelMsg' => 'mainpage-description', 'label' => 'Ignored', 'link' => 'Example' ],
		] ] ] );

		$items = $sections['Section']['items'];
		$this->assertSame( 'Typed', $items[0]['label'] );
		$this->assertSame( '(mainpage-description)', $items[1]['label'] );
	}

	public static function provideInvalidItems(): iterable {
		yield 'no label' => [ [ 'link' => 'Example' ] ];
		yield 'no link and no children' => [ [ 'label' => 'Lonely' ] ];
		yield 'link resolving to nothing' => [ [ 'label' => 'Broken', 'link' => '[[' ] ];
		yield 'id breaking the pattern' => [ [ 'label' => 'Bad id', 'id' => 'Bad Id', 'link' => 'Example' ] ];
		yield 'link not a string' => [ [ 'label' => 'Bad', 'link' => [ 'Example' ] ] ];
		yield 'children not a list' => [ [ 'label' => 'Bad', 'link' => 'Example', 'items' => 'x' ] ];
		yield 'icon not a string' => [ [ 'label' => 'Bad', 'link' => 'Example', 'icon' => [ 'home' ] ] ];
		yield 'file not a string' => [ [ 'label' => 'Bad', 'link' => 'Example', 'file' => 5 ] ];
	}

	/**
	 * @dataProvider provideInvalidItems
	 */
	public function testGetSectionsSkipsInvalidItem( array $item ): void {
		$sections = $this->getSections( [ [ 'label' => 'Section', 'items' => [ $item, self::link( 'Kept' ) ] ] ] );

		$this->assertSame( [ 'Kept' ], array_column( $sections['Section']['items'], 'label' ) );
	}

	public function testGetSectionsKeepsABranchWithoutALink(): void {
		$sections = $this->getSections( [ [ 'label' => 'Section', 'items' => [
			[ 'label' => 'Group', 'items' => [ self::link( 'Child' ) ] ],
		] ] ] );

		$branch = $sections['Section']['items'][0];
		$this->assertNull( $branch['link'] );
		$this->assertSame( [ 'Child' ], array_column( $branch['items'], 'label' ) );
	}

	public function testGetSectionsDrawsItemsBelowTheThirdLevelAsSiblings(): void {
		$sections = $this->getSections( [ [ 'label' => 'Section', 'items' => [
			[ 'label' => 'Level 1', 'items' => [
				[ 'label' => 'Level 2', 'items' => [
					[ 'label' => 'Level 3', 'link' => 'Three', 'items' => [
						[ 'label' => 'Level 4', 'link' => 'Four', 'items' => [ self::link( 'Level 5', 'Five' ) ] ],
					] ],
					[ 'label' => 'Group at level 3', 'items' => [ self::link( 'Kept from group', 'Kept' ) ] ],
				] ],
			] ],
		] ] ] );

		$level3 = $sections['Section']['items'][0]['items'][0]['items'];
		$this->assertSame(
			[ 'Level 3', 'Level 4', 'Level 5', 'Kept from group' ],
			array_column( $level3, 'label' )
		);
		$this->assertSame( [], $level3[0]['items'] );
	}

	public function testGetSectionsResolvesPageTitles(): void {
		$sections = $this->getSections( [ [ 'label' => 'Section', 'items' => [
			self::link( 'Page', 'Some page' ),
			self::link( 'Special', 'Special:Recentchanges' ),
		] ] ] );

		$items = $sections['Section']['items'];
		$this->assertStringEndsWith( '/Some_page', $items[0]['link']['href'] );
		$this->assertStringEndsWith( '/Special:RecentChanges', $items[1]['link']['href'] );
		$this->assertSame( [ 'href' ], array_keys( $items[0]['link'] ) );
	}

	public function testGetSectionsNamesThePageEachTitleLinkOpens(): void {
		$sections = $this->getSections( [ [ 'label' => 'Section', 'items' => [
			self::link( 'Page', 'Some page#Part' ),
			self::link( 'Special', 'Special:Recentchanges' ),
			self::link( 'External', 'https://example.org/' ),
			[ 'label' => 'Group', 'items' => [ self::link( 'Child' ) ] ],
		] ] ] );

		$this->assertSame(
			[ 'Some_page', 'Special:RecentChanges', null, null ],
			array_column( $sections['Section']['items'], 'page' )
		);
	}

	public function testGetSectionsGivesExternalLinksTheSidebarsAttributes(): void {
		$this->overrideConfigValues( [
			MainConfigNames::NoFollowLinks => true,
			MainConfigNames::NoFollowDomainExceptions => [ 'trusted.example' ],
			MainConfigNames::ExternalLinkTarget => '_blank',
		] );

		$sections = $this->getSections( [ [ 'label' => 'Section', 'items' => [
			self::link( 'External', 'https://other.example/' ),
			self::link( 'Trusted', 'https://trusted.example/' ),
		] ] ] );

		$items = $sections['Section']['items'];
		$this->assertSame(
			[ 'href' => 'https://other.example/', 'rel' => 'nofollow', 'target' => '_blank' ],
			$items[0]['link']
		);
		$this->assertSame( [ 'href' => 'https://trusted.example/', 'target' => '_blank' ], $items[1]['link'] );
	}

	public function testGetSectionsKeepsAValidId(): void {
		$sections = $this->getSections( [ [ 'label' => 'Section', 'items' => [
			[ 'id' => 'mainpage-description', 'label' => 'Main page', 'link' => 'Main Page' ],
		] ] ] );

		$this->assertSame( 'mainpage-description', $sections['Section']['items'][0]['id'] );
	}

	public function testGetSectionsNamesEachIconByAClassItsSourcesShare(): void {
		$sections = $this->getSections( [ [ 'label' => 'Section', 'items' => [
			[ 'label' => 'A', 'link' => 'A', 'icon' => 'home' ],
			[ 'label' => 'B', 'link' => 'B', 'icon' => ' home ' ],
			[ 'label' => 'C', 'link' => 'C', 'icon' => 'home', 'file' => 'Home.svg' ],
			self::link( 'No icon' ),
		] ] ] );

		[ $a, $b, $c, $none ] = $sections['Section']['items'];
		$this->assertMatchesRegularExpression( '/^citizen-menu__icon--[0-9a-f]{8}$/', $a['icon']['class'] );
		$this->assertSame( [ 'icon' => 'home', 'file' => null ], array_diff_key( $a['icon'], [ 'class' => true ] ) );
		$this->assertSame( $a['icon']['class'], $b['icon']['class'] );
		$this->assertNotSame( $a['icon']['class'], $c['icon']['class'] );
		$this->assertNull( $none['icon'] );
	}

	public function testGetIconsListsEachIconOnceAtAnyDepth(): void {
		$sections = $this->getSections( [ [ 'label' => 'Section', 'items' => [
			[ 'label' => 'Group', 'icon' => 'folder', 'items' => [
				[ 'label' => 'Child', 'link' => 'Child', 'icon' => 'home' ],
			] ],
			[ 'label' => 'Again', 'link' => 'Again', 'icon' => 'home' ],
		] ] ] );

		$icons = SiteColumnMenu::getIcons( $sections );

		$this->assertSame( [ 'folder', 'home' ], array_column( $icons, 'icon' ) );
		$this->assertSame( array_keys( $icons ), array_column( $icons, 'class' ) );
	}
}
