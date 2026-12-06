<?php

declare( strict_types=1 );

namespace MediaWiki\Skins\Citizen\Tests\Unit;

use MediaWiki\Skins\Citizen\SkinCitizen;
use MediaWikiUnitTestCase;
use ReflectionMethod;

/**
 * @group Citizen
 * @coversDefaultClass \MediaWiki\Skins\Citizen\SkinCitizen
 */
class SkinCitizenFooterPortletsTest extends MediaWikiUnitTestCase {

	private function invokeNormalize( array $data, bool $isIcons, string $id ): array {
		$method = new ReflectionMethod( SkinCitizen::class, 'normalizeFooterMenu' );
		return $method->invoke( null, $data, $isIcons, $id );
	}

	private function invokeNormalizePortlets( array &$parentData ): void {
		$method = new ReflectionMethod( SkinCitizen::class, 'normalizeFooterPortlets' );
		$method->invokeArgs( null, [ &$parentData ] );
	}

	/**
	 * @covers ::normalizeFooterMenu
	 */
	public function testNormalizeProducesCanonicalShape(): void {
		$data = [
			'id' => 'p-footer-places',
			'class' => 'mw-portlet mw-portlet-footer-places',
			'array-items' => [
				[ 'id' => 'footer-places-privacy', 'html' => '<a>Privacy</a>' ],
			],
		];

		$result = $this->invokeNormalize( $data, false, 'footer-places' );

		$this->assertSame( 'footer-places', $result['id'] );
		$this->assertNull( $result['className'] );
		$this->assertCount( 1, $result['array-items'] );
		$this->assertSame( 'footer-places-privacy', $result['array-items'][0]['id'] );
		$this->assertArrayNotHasKey( 'class', $result );
	}

	/**
	 * @covers ::normalizeFooterMenu
	 */
	public function testNormalizeIconsSetsNoprintClassName(): void {
		$result = $this->invokeNormalize( [ 'array-items' => [] ], true, 'footer-icons' );

		$this->assertSame( 'noprint', $result['className'] );
	}

	/**
	 * @covers ::normalizeFooterMenu
	 */
	public function testNormalizeDefaultsArrayItemsWhenKeyAbsentInHelperIsolation(): void {
		$result = $this->invokeNormalize( [], false, 'footer-info' );

		$this->assertSame( [], $result['array-items'] );
	}

	/**
	 * @covers ::normalizeFooterPortlets
	 */
	public function testPortletsAreNormalized(): void {
		$parentData = [
			'data-portlets' => [
				'data-footer-places' => [
					'id' => 'p-footer-places',
					'class' => 'mw-portlet mw-portlet-footer-places',
					'array-items' => [
						[ 'id' => 'footer-places-privacy', 'html' => '<a>Privacy</a>' ],
					],
				],
				'data-footer-info' => [
					'id' => 'p-footer-info',
					'array-items' => [
						[ 'id' => 'footer-info-lastmod', 'html' => 'modified' ],
					],
				],
				'data-footer-icons' => [
					'id' => 'p-footer-icons',
					'array-items' => [
						[ 'id' => 'footer-poweredbyico', 'html' => '<img>' ],
					],
				],
			],
		];

		$this->invokeNormalizePortlets( $parentData );

		$portlets = $parentData['data-portlets'];
		$this->assertSame( 'footer-places', $portlets['data-footer-places']['id'] );
		$this->assertNull( $portlets['data-footer-places']['className'] );
		$this->assertSame(
			'footer-places-privacy',
			$portlets['data-footer-places']['array-items'][0]['id']
		);
		$this->assertSame( 'footer-info', $portlets['data-footer-info']['id'] );
		$this->assertSame( 'noprint', $portlets['data-footer-icons']['className'] );
		$this->assertSame(
			'footer-poweredbyico',
			$portlets['data-footer-icons']['array-items'][0]['id']
		);
	}

	/**
	 * @covers ::normalizeFooterPortlets
	 */
	public function testEmptyPortletBecomesEmptyArray(): void {
		$parentData = [
			'data-portlets' => [
				'data-footer-places' => [ 'id' => 'p-footer-places', 'array-items' => [] ],
			],
		];

		$this->invokeNormalizePortlets( $parentData );

		$this->assertSame( [], $parentData['data-portlets']['data-footer-places'] );
		$this->assertSame( [], $parentData['data-portlets']['data-footer-info'] );
		$this->assertSame( [], $parentData['data-portlets']['data-footer-icons'] );
	}

	/**
	 * @covers ::normalizeFooterPortlets
	 */
	public function testMissingDataPortletsKeyIsCreated(): void {
		$parentData = [];

		$this->invokeNormalizePortlets( $parentData );

		$this->assertSame( [], $parentData['data-portlets']['data-footer-places'] );
	}
}
