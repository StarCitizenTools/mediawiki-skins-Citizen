<?php

declare( strict_types=1 );

namespace MediaWiki\Skins\Citizen\Tests\Unit\Components;

use MediaWiki\Skins\Citizen\Components\CitizenComponentStickyHeader;
use MediaWiki\Skins\Citizen\Menu\PageActions;
use MediaWikiUnitTestCase;

/**
 * @group Citizen
 * @group Components
 * @covers \MediaWiki\Skins\Citizen\Components\CitizenComponentStickyHeader
 */
class CitizenComponentStickyHeaderTest extends MediaWikiUnitTestCase {

	/**
	 * @param string[] $tabIds
	 * @return array[]
	 */
	private function getActions( array $tabIds ): array {
		$tabs = array_map(
			static fn ( string $id ): array => [ 'id' => $id, 'array-links' => [ [ 'text' => $id ] ] ],
			$tabIds
		);
		$header = new CitizenComponentStickyHeader( new PageActions(
			[ 'is-visible' => true, 'is-sharable' => true, 'msg-citizen-share' => 'Share' ],
			$tabs
		) );
		return $header->getTemplateData()['array-actions'];
	}

	public function testActionsAreInTheBarsOwnOrder(): void {
		$actions = $this->getActions( [
			'ca-addsection', 'ca-ve-edit', 'ca-edit', 'ca-history',
			'ca-view', 'ca-viewsource', 'ca-talk', 'ca-nstab-main',
		] );

		$this->assertSame( [
			'citizen-share',
			'ca-view',
			'ca-subject',
			'ca-history',
			'ca-ve-edit',
			'ca-edit',
			'ca-viewsource',
			'ca-addsection',
			'ca-talk',
		], array_column( $actions, 'id' ) );
	}

	public function testOnlyActionsThePageHasAreShown(): void {
		$actions = $this->getActions( [ 'ca-view' ] );

		$this->assertSame(
			[ 'citizen-share', 'ca-view' ],
			array_column( $actions, 'id' )
		);
	}
}
