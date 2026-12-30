<?php

declare( strict_types=1 );

namespace MediaWiki\Skins\Citizen\Tests\Unit\Components;

use MediaWiki\Language\MessageLocalizer;
use MediaWiki\Message\Message;
use MediaWiki\Skins\Citizen\Components\CitizenComponentFooter;
use MediaWikiUnitTestCase;

/**
 * @group Citizen
 * @group Components
 * @coversDefaultClass \MediaWiki\Skins\Citizen\Components\CitizenComponentFooter
 */
class CitizenComponentFooterTest extends MediaWikiUnitTestCase {

	/**
	 * @covers ::__construct
	 * @covers ::getTemplateData
	 */
	public function testGetTemplateData(): void {
		$localizer = $this->createMock( MessageLocalizer::class );
		$localizer->method( 'msg' )->willReturnCallback( function ( $key ) {
			return $this->createConfiguredMock( Message::class, [
				'inContentLanguage' => $this->createConfiguredMock( Message::class, [
					'parse' => "$key-mocked",
				] ),
			] );
		} );

		$component = new CitizenComponentFooter( $localizer );
		$result = $component->getTemplateData();

		$this->assertSame( 'citizen-footer-desc-mocked', $result['msg-citizen-footer-desc'] );
		$this->assertSame( 'citizen-footer-tagline-mocked', $result['msg-citizen-footer-tagline'] );
	}
}
