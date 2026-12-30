<?php

declare( strict_types=1 );

namespace MediaWiki\Skins\Citizen\Tests\Unit\Components;

use MediaWiki\Skins\Citizen\Components\CitizenComponentDock;
use MediaWiki\Skins\Citizen\Menu\PageActions;
use MediaWikiUnitTestCase;

/**
 * @group Citizen
 * @group Components
 * @covers \MediaWiki\Skins\Citizen\Components\CitizenComponentDock
 */
class CitizenComponentDockTest extends MediaWikiUnitTestCase {

	private const NO_TOOLS = [
		'is-visible' => true,
		'is-sharable' => false,
		'has-languages' => false,
		'has-overflow' => false,
		'msg-citizen-share' => 'Share this page',
	];

	private function getData( array $pageTools = [], array $tabs = [], ?string $startControl = null ): array {
		$pageTools += self::NO_TOOLS;
		$dock = new CitizenComponentDock( $startControl, $pageTools, new PageActions( $pageTools, $tabs ) );
		return $dock->getTemplateData();
	}

	private function tab( string $id, string $class = '' ): array {
		return [ 'id' => $id, 'class' => $class, 'array-links' => [ [ 'text' => $id ] ] ];
	}

	/**
	 * @dataProvider provideStartControl
	 */
	public function testStartControl( ?string $control, bool $hasToc, bool $hasBackToTop ): void {
		$data = $this->getData( startControl: $control );

		$this->assertSame( $hasToc, $data['has-toc'] );
		$this->assertSame( $hasBackToTop, $data['has-back-to-top'] );
	}

	public static function provideStartControl(): array {
		return [
			'contents' => [ CitizenComponentDock::START_TOC, true, false ],
			'back to top' => [ CitizenComponentDock::START_BACK_TO_TOP, false, true ],
			'neither' => [ null, false, false ],
		];
	}

	public function testTheEditorAlreadyOpenIsLeftOut(): void {
		$data = $this->getData( tabs: [ $this->tab( 'ca-ve-edit', 'selected' ), $this->tab( 'ca-edit' ) ] );

		$this->assertSame( [ 'ca-edit' ], array_column( $data['array-edit'], 'id' ) );
		$this->assertTrue( $data['has-edit'] );
		$this->assertTrue( $data['has-actions'] );
	}

	public function testAPageWithNothingToOfferHasNoActions(): void {
		$data = $this->getData( tabs: [ $this->tab( 'ca-view' ), $this->tab( 'ca-edit', 'selected' ) ] );

		$this->assertFalse( $data['has-edit'] );
		$this->assertFalse( $data['has-actions'] );
	}

	/**
	 * @dataProvider provideTool
	 */
	public function testAnyToolGivesTheDockItsActions( string $tool ): void {
		$data = $this->getData( [ $tool => true ] );

		$this->assertTrue( $data['has-actions'] );
	}

	public static function provideTool(): array {
		return [ [ 'is-sharable' ], [ 'has-languages' ], [ 'has-overflow' ] ];
	}
}
