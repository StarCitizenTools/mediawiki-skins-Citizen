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
	private function getButtons( array $tabIds ): array {
		$tabs = array_map(
			static fn ( string $id ): array => [ 'id' => $id, 'array-links' => [ [ 'text' => $id ] ] ],
			$tabIds
		);
		$header = new CitizenComponentStickyHeader( new PageActions(
			[ 'is-visible' => true, 'is-sharable' => true, 'msg-citizen-share' => 'Share' ],
			$tabs
		) );
		return $header->getTemplateData()['array-icon-buttons'];
	}

	public function testButtonsAreInTheBarsOwnOrder(): void {
		$buttons = $this->getButtons( [
			'ca-addsection', 'ca-ve-edit', 'ca-edit', 'ca-history',
			'ca-view', 'ca-viewsource', 'ca-talk', 'ca-nstab-main',
		] );

		$this->assertSame( [
			'citizen-share-sticky-header',
			'ca-view-sticky-header',
			'ca-subject-sticky-header',
			'ca-history-sticky-header',
			'ca-ve-edit-sticky-header',
			'ca-edit-sticky-header',
			'ca-viewsource-sticky-header',
			'ca-addsection-sticky-header',
			'ca-talk-sticky-header',
		], array_column( $buttons, 'id' ) );
	}

	public function testOnlyActionsThePageHasGetAButton(): void {
		$buttons = $this->getButtons( [ 'ca-view' ] );

		$this->assertSame(
			[ 'citizen-share-sticky-header', 'ca-view-sticky-header' ],
			array_column( $buttons, 'id' )
		);
	}

	public function testButtonIsQuietAndOutOfTheTabOrder(): void {
		$button = $this->getButtons( [ 'ca-view' ] )[1];

		$this->assertStringContainsString( 'cdx-button--weight-quiet', $button['class'] );
		$this->assertStringContainsString( 'cdx-button--size-large', $button['class'] );
		$this->assertStringContainsString( 'cdx-button--icon-only', $button['class'] );
		$this->assertSame( [
			[ 'key' => 'tabindex', 'value' => '-1' ],
			[ 'key' => 'data-mw-citizen-click-target', 'value' => "[id='ca-view'] > a" ],
		], $button['array-attributes'] );
	}
}
