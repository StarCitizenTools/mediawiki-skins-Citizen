<?php

declare( strict_types=1 );

namespace MediaWiki\Skins\Citizen\Tests\Unit\Components;

use MediaWiki\Config\HashConfig;
use MediaWiki\Language\Language;
use MediaWiki\Language\MessageLocalizer;
use MediaWiki\Languages\LanguageNameUtils;
use MediaWiki\Skins\Citizen\Components\CitizenComponentSiteStats;
use MediaWikiUnitTestCase;

/**
 * The counts come from SiteStats, which reads the database, so only the
 * switched-off path is reachable from a unit test.
 *
 * @group Citizen
 * @group Components
 * @coversDefaultClass \MediaWiki\Skins\Citizen\Components\CitizenComponentSiteStats
 */
class CitizenComponentSiteStatsTest extends MediaWikiUnitTestCase {
	/**
	 * @covers ::getTemplateData
	 */
	public function testGetTemplateDataWhenDisabled(): void {
		$component = new CitizenComponentSiteStats(
			new HashConfig( [ 'CitizenEnableDrawerSiteStats' => false ] ),
			$this->createMock( MessageLocalizer::class ),
			$this->createMock( Language::class ),
			$this->createMock( LanguageNameUtils::class )
		);

		$data = $component->getTemplateData();

		$this->assertSame( [], $data );
	}
}
