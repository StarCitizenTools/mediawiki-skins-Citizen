<?php

declare( strict_types=1 );

namespace MediaWiki\Skins\Citizen\Tests\Unit\Menu;

use MediaWiki\Skins\Citizen\Menu\PageActions;
use MediaWikiUnitTestCase;

/**
 * @group Citizen
 * @covers \MediaWiki\Skins\Citizen\Menu\PageActions
 */
class PageActionsTest extends MediaWikiUnitTestCase {

	private const PAGE_TOOLS = [
		'is-visible' => true,
		'is-sharable' => true,
		'msg-citizen-share' => 'Share this page',
	];

	private static function tab( string $id, string $class = 'mw-list-item' ): array {
		return [
			'id' => $id,
			'class' => $class,
			'array-links' => [ [
				'text' => "Text of $id",
				'icon' => "icon-of-$id",
				'array-attributes' => [
					[ 'key' => 'href', 'value' => "/$id" ],
					[ 'key' => 'class', 'value' => 'cdx-button' ],
				],
			] ],
		];
	}

	public function testATabIsDescribedByItsLink(): void {
		$actions = new PageActions( self::PAGE_TOOLS, [ self::tab( 'ca-view' ), self::tab( 'ca-history' ) ] );

		$history = $actions->get( PageActions::HISTORY );

		$this->assertSame( [ [
			'id' => 'ca-history',
			'target' => "[id='ca-history'] > a",
			'icon' => 'icon-of-ca-history',
			'text' => 'Text of ca-history',
			'href' => '/ca-history',
			'class' => 'cdx-button',
			'is-selected' => false,
		] ], $history );
	}

	public function testATabThePageLacksGivesNoAction(): void {
		$actions = new PageActions( self::PAGE_TOOLS, [ self::tab( 'ca-view' ) ] );

		$this->assertSame( [], $actions->get( PageActions::VIEW_SOURCE ) );
	}

	/**
	 * @dataProvider provideEditors
	 */
	public function testEditorsKeepThePagesOrder( array $ids ): void {
		$actions = new PageActions( self::PAGE_TOOLS, array_map( [ self::class, 'tab' ], $ids ) );

		$edit = $actions->get( PageActions::EDIT );

		$this->assertSame( $ids, array_column( $edit, 'id' ) );
	}

	public static function provideEditors(): array {
		return [
			'visual first' => [ [ 'ca-ve-edit', 'ca-edit' ] ],
			'source first' => [ [ 'ca-edit', 'ca-ve-edit' ] ],
			'source only' => [ [ 'ca-edit' ] ],
		];
	}

	public function testSubjectIsTheTabOfAnyNamespace(): void {
		$actions = new PageActions(
			self::PAGE_TOOLS,
			[ self::tab( 'ca-nstab-user' ), self::tab( 'ca-talk', 'selected' ) ]
		);

		$subject = $actions->get( PageActions::SUBJECT );

		$this->assertSame( [ 'ca-nstab-user' => 'article' ], array_column( $subject, 'icon', 'id' ) );
	}

	public function testTargetIsAValidSelectorForAnyNamespaceName(): void {
		$actions = new PageActions( self::PAGE_TOOLS, [ self::tab( "ca-nstab-l'atelier" ) ] );

		$subject = $actions->get( PageActions::SUBJECT );

		$this->assertSame( [ "[id='ca-nstab-l\\'atelier'] > a" ], array_column( $subject, 'target' ) );
	}

	public function testThereIsNoWayToTheSubjectFromTheSubject(): void {
		$actions = new PageActions(
			self::PAGE_TOOLS,
			[ self::tab( 'ca-nstab-main', 'selected' ), self::tab( 'ca-talk' ) ]
		);

		$this->assertSame( [], $actions->get( PageActions::SUBJECT ) );
	}

	public function testHiddenTabsLeaveOnlyShare(): void {
		$actions = new PageActions(
			[ 'is-visible' => false ] + self::PAGE_TOOLS,
			[ self::tab( 'ca-edit' ), self::tab( 'ca-nstab-main' ) ]
		);

		$this->assertSame( [], $actions->get( PageActions::EDIT ) );
		$this->assertSame( [], $actions->get( PageActions::SUBJECT ) );
		$this->assertSame( [ 'Share this page' ], array_column( $actions->get( PageActions::SHARE ), 'text' ) );
	}

	public function testAPageThatCannotBeSharedHasNoShare(): void {
		$actions = new PageActions( [ 'is-sharable' => false ] + self::PAGE_TOOLS, [] );

		$this->assertSame( [], $actions->get( PageActions::SHARE ) );
	}
}
