<?php

declare( strict_types=1 );

namespace MediaWiki\Skins\Citizen\Tests\Unit\Rest;

use MediaWiki\Config\HashConfig;
use MediaWiki\Http\HttpRequestFactory;
use MediaWiki\Http\MWHttpRequest;
use MediaWiki\Language\Language;
use MediaWiki\Skins\Citizen\Rest\WebAppManifestHandler;
use MediaWiki\Utils\UrlUtils;
use MediaWikiUnitTestCase;
use ReflectionMethod;
use RuntimeException;
use StatusValue;
use Wikimedia\ObjectCache\HashBagOStuff;
use Wikimedia\ObjectCache\WANObjectCache;

/**
 * Covers the icons built from $wgLogos. The manifest as a whole resolves titles
 * through the service container, so it is covered by the integration test of the
 * same name.
 *
 * @group Citizen
 * @covers \MediaWiki\Skins\Citizen\Rest\WebAppManifestHandler
 */
class WebAppManifestHandlerTest extends MediaWikiUnitTestCase {

	/**
	 * A real cache over an in-memory store: getWithSetCallback() is final, so
	 * a mock cannot stand in for it.
	 *
	 * The no-op asyncHandler drops WANObjectCache's pre-emptive refresh of a
	 * popular key. Without one it regenerates in line instead, which lands as
	 * an unexpected call on a request mock about once in 800 reads.
	 */
	private static function createCache(): WANObjectCache {
		return new WANObjectCache( [
			'cache' => new HashBagOStuff(),
			'asyncHandler' => static function ( callable $callback ): void {
			},
		] );
	}

	/**
	 * Build a handler that fetches $wgLogos through the given factory.
	 */
	private function createHandlerWithLogos(
		array $logos,
		HttpRequestFactory $httpRequestFactory,
		?WANObjectCache $cache = null
	): WebAppManifestHandler {
		$urlUtils = $this->createMock( UrlUtils::class );
		$urlUtils->method( 'expand' )->willReturnArgument( 0 );

		return new WebAppManifestHandler(
			new HashConfig( [ 'Logos' => $logos ] ),
			$this->createMock( Language::class ),
			$httpRequestFactory,
			$urlUtils,
			$cache ?? self::createCache(),
		);
	}

	/** A 1x1 PNG, so getimagesizefromstring() has something real to measure. */
	private static function onePixelPng(): string {
		return (string)base64_decode(
			'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='
		);
	}

	private function createLogoRequest( bool $succeeded, string $content = '' ): MWHttpRequest {
		$request = $this->createMock( MWHttpRequest::class );
		$request->method( 'execute' )->willReturn(
			$succeeded ? StatusValue::newGood() : StatusValue::newFatal( 'http-timed-out' )
		);
		$request->method( 'getStatus' )->willReturn( $succeeded ? 200 : 0 );
		$request->method( 'getContent' )->willReturn( $content );

		return $request;
	}

	/**
	 * Without a bound, each logo request inherits $wgHTTPTimeout, so a server
	 * that cannot reach its own URL holds the worker for minutes.
	 */
	public function testGetIconsFromLogosBoundsEachRequest(): void {
		$httpRequestFactory = $this->createMock( HttpRequestFactory::class );
		$httpRequestFactory->expects( $this->once() )
			->method( 'create' )
			->with(
				'/logo.png',
				$this->callback( static fn ( array $options ): bool => ( $options['timeout'] ?? 0 ) > 0
					&& ( $options['connectTimeout'] ?? 0 ) > 0 ),
				$this->anything()
			)
			->willReturn( $this->createLogoRequest( true ) );
		$handler = $this->createHandlerWithLogos( [ '1x' => '/logo.png' ], $httpRequestFactory );

		$method = new ReflectionMethod( $handler, 'getIconsFromLogos' );
		$method->invoke( $handler );
	}

	public function testGetIconsFromLogosDropsALogoItCannotFetch(): void {
		$httpRequestFactory = $this->createMock( HttpRequestFactory::class );
		$httpRequestFactory->method( 'create' )->willReturn( $this->createLogoRequest( false ) );
		$handler = $this->createHandlerWithLogos( [ '1x' => '/logo.png' ], $httpRequestFactory );

		$method = new ReflectionMethod( $handler, 'getIconsFromLogos' );

		$this->assertSame( [], $method->invoke( $handler ) );
	}

	/**
	 * @return iterable<string, array{string}>
	 */
	public static function provideSvgLogoPaths(): iterable {
		yield 'plain' => [ '/logo.svg' ];
		// Extensions are not case sensitive, and a logo path may carry a
		// cache-busting query string or a fragment.
		yield 'uppercase extension' => [ '/logo.SVG' ];
		yield 'query string' => [ '/logo.svg?ver=2' ];
		yield 'fragment' => [ '/logo.svg#icon' ];
	}

	/**
	 * Nothing about an SVG has to be measured, so fetching one is pure cost.
	 *
	 * @dataProvider provideSvgLogoPaths
	 */
	public function testGetIconsFromLogosDoesNotFetchAnSvg( string $logoPath ): void {
		$httpRequestFactory = $this->createMock( HttpRequestFactory::class );
		$httpRequestFactory->expects( $this->never() )->method( 'create' );
		$handler = $this->createHandlerWithLogos( [ 'svg' => $logoPath ], $httpRequestFactory );

		$method = new ReflectionMethod( $handler, 'getIconsFromLogos' );

		$this->assertSame(
			[ [ 'src' => $logoPath, 'sizes' => 'any', 'type' => 'image/svg+xml' ] ],
			$method->invoke( $handler )
		);
	}

	/**
	 * The extension is what marks an SVG, not the last three characters of the
	 * path — otherwise a raster logo would be advertised as a scalable one.
	 */
	public function testGetIconsFromLogosMeasuresAPathMerelyEndingInSvg(): void {
		$httpRequestFactory = $this->createMock( HttpRequestFactory::class );
		$httpRequestFactory->expects( $this->once() )
			->method( 'create' )
			->willReturn( $this->createLogoRequest( true, self::onePixelPng() ) );
		$handler = $this->createHandlerWithLogos( [ '1x' => '/logosvg' ], $httpRequestFactory );

		$method = new ReflectionMethod( $handler, 'getIconsFromLogos' );

		$this->assertSame(
			[ [ 'src' => '/logosvg', 'sizes' => '1x1', 'type' => 'image/png' ] ],
			$method->invoke( $handler )
		);
	}

	/**
	 * Measuring a logo means fetching it from the wiki's own web server, so an
	 * uncached manifest response must not pay for the list a second time.
	 */
	public function testGetIconsFromLogosMeasuresEachLogoOnce(): void {
		$clock = 1000.0;
		$cache = self::createCache();
		$cache->setMockTime( $clock );
		$httpRequestFactory = $this->createMock( HttpRequestFactory::class );
		$httpRequestFactory->expects( $this->once() )
			->method( 'create' )
			->willReturn( $this->createLogoRequest( true, self::onePixelPng() ) );
		$handler = $this->createHandlerWithLogos( [ '1x' => '/logo.png' ], $httpRequestFactory, $cache );

		$method = new ReflectionMethod( $handler, 'getIconsFromLogos' );
		$first = $method->invoke( $handler );
		$clock += 3600;

		$this->assertSame( $first, $method->invoke( $handler ) );
	}

	/**
	 * A logo the server could not reach is missing from the manifest until the
	 * cached list expires, so a list that came out short must be measured again
	 * long before a complete one would be.
	 */
	public function testGetIconsFromLogosRetriesAnIncompleteListSooner(): void {
		$clock = 1000.0;
		$cache = self::createCache();
		$cache->setMockTime( $clock );
		$httpRequestFactory = $this->createMock( HttpRequestFactory::class );
		$httpRequestFactory->expects( $this->exactly( 2 ) )
			->method( 'create' )
			->willReturn( $this->createLogoRequest( false ) );
		$handler = $this->createHandlerWithLogos( [ '1x' => '/logo.png' ], $httpRequestFactory, $cache );
		$method = new ReflectionMethod( $handler, 'getIconsFromLogos' );

		$method->invoke( $handler );
		$clock += 3600;

		$this->assertSame( [], $method->invoke( $handler ) );
	}

	/**
	 * The short retry must still be a cached window, not a bypass: an
	 * unreachable logo that is measured again on every request is the defect
	 * this memo exists to remove.
	 */
	public function testGetIconsFromLogosCachesAnIncompleteListBriefly(): void {
		$clock = 1000.0;
		$cache = self::createCache();
		$cache->setMockTime( $clock );
		$httpRequestFactory = $this->createMock( HttpRequestFactory::class );
		$httpRequestFactory->expects( $this->once() )
			->method( 'create' )
			->willReturn( $this->createLogoRequest( false ) );
		$handler = $this->createHandlerWithLogos( [ '1x' => '/logo.png' ], $httpRequestFactory, $cache );
		$method = new ReflectionMethod( $handler, 'getIconsFromLogos' );

		$method->invoke( $handler );
		$clock += 60;

		$this->assertSame( [], $method->invoke( $handler ) );
	}

	/**
	 * A server slow to answer for its own logos is the one that can least
	 * afford to measure them again, so how long measuring took must not shorten
	 * how long the result is kept.
	 */
	public function testGetIconsFromLogosKeepsASlowlyMeasuredList(): void {
		$clock = 1000.0;
		$cache = self::createCache();
		$cache->setMockTime( $clock );
		$httpRequestFactory = $this->createMock( HttpRequestFactory::class );
		$httpRequestFactory->expects( $this->once() )
			->method( 'create' )
			->willReturnCallback( function () use ( &$clock ): MWHttpRequest {
				// Over WANObjectCache's MAX_READ_LAG of 7s, past which it cuts
				// the entry to TTL_LAGGED (30s).
				$clock += 10;
				return $this->createLogoRequest( true, self::onePixelPng() );
			} );
		$handler = $this->createHandlerWithLogos( [ '1x' => '/logo.png' ], $httpRequestFactory, $cache );
		$method = new ReflectionMethod( $handler, 'getIconsFromLogos' );

		$first = $method->invoke( $handler );
		$clock += 3600;

		$this->assertSame( $first, $method->invoke( $handler ) );
	}

	/**
	 * The cached list is keyed on the logos it was built from, so editing
	 * $wgLogos takes effect without a purge.
	 */
	public function testGetIconsFromLogosRemeasuresWhenTheLogosChange(): void {
		$cache = self::createCache();
		$httpRequestFactory = $this->createMock( HttpRequestFactory::class );
		$httpRequestFactory->expects( $this->exactly( 2 ) )
			->method( 'create' )
			->willReturn( $this->createLogoRequest( true, self::onePixelPng() ) );

		foreach ( [ '/old.png', '/new.png' ] as $logoPath ) {
			$handler = $this->createHandlerWithLogos( [ '1x' => $logoPath ], $httpRequestFactory, $cache );
			$method = new ReflectionMethod( $handler, 'getIconsFromLogos' );

			$this->assertSame(
				[ [ 'src' => $logoPath, 'sizes' => '1x1', 'type' => 'image/png' ] ],
				$method->invoke( $handler )
			);
		}
	}

	/**
	 * $wgLogos carries entries the manifest has no use for, and 'wordmark' is
	 * an array rather than a path — neither may reach the fetch loop.
	 */
	public function testGetIconsFromLogosIgnoresLogosItCannotUse(): void {
		$httpRequestFactory = $this->createMock( HttpRequestFactory::class );
		$httpRequestFactory->expects( $this->never() )->method( 'create' );
		$handler = $this->createHandlerWithLogos( [
			'1x' => '/logo.svg',
			'wordmark' => [ 'src' => '/wordmark.svg', 'width' => 135, 'height' => 20 ],
			'icon' => '/icon.svg',
		], $httpRequestFactory );

		$method = new ReflectionMethod( $handler, 'getIconsFromLogos' );

		$this->assertSame( [
			[ 'src' => '/logo.svg', 'sizes' => 'any', 'type' => 'image/svg+xml' ],
			[ 'src' => '/icon.svg', 'sizes' => 'any', 'type' => 'image/svg+xml' ],
		], $method->invoke( $handler ) );
	}

	/**
	 * A malformed URL or a misconfigured proxy throws rather than answering,
	 * which must leave the rest of the list intact.
	 */
	public function testGetIconsFromLogosDropsALogoWhoseFetchThrows(): void {
		$httpRequestFactory = $this->createMock( HttpRequestFactory::class );
		$httpRequestFactory->method( 'create' )
			->willThrowException( new RuntimeException( 'Invalid reverseProxy configured' ) );
		$handler = $this->createHandlerWithLogos(
			[ '1x' => '/logo.png', 'icon' => '/icon.svg' ],
			$httpRequestFactory
		);

		$method = new ReflectionMethod( $handler, 'getIconsFromLogos' );

		$this->assertSame(
			[ [ 'src' => '/icon.svg', 'sizes' => 'any', 'type' => 'image/svg+xml' ] ],
			$method->invoke( $handler )
		);
	}

	/**
	 * $wgLogos is site config, so a value of the wrong shape under a key the
	 * manifest does use must be skipped rather than stringified into a src.
	 */
	public function testGetIconsFromLogosSkipsALogoThatIsNotAPath(): void {
		$httpRequestFactory = $this->createMock( HttpRequestFactory::class );
		$httpRequestFactory->expects( $this->never() )->method( 'create' );
		$handler = $this->createHandlerWithLogos( [
			'1x' => [ 'src' => '/logo.svg', 'width' => 135, 'height' => 20 ],
			'icon' => '/icon.svg',
		], $httpRequestFactory );

		$method = new ReflectionMethod( $handler, 'getIconsFromLogos' );

		$this->assertSame(
			[ [ 'src' => '/icon.svg', 'sizes' => 'any', 'type' => 'image/svg+xml' ] ],
			$method->invoke( $handler )
		);
	}

	/**
	 * The manifest's icon order is Citizen's, not whatever order $wgLogos
	 * happens to declare its keys in.
	 */
	public function testGetIconsFromLogosEmitsAFixedOrder(): void {
		$httpRequestFactory = $this->createMock( HttpRequestFactory::class );
		$httpRequestFactory->expects( $this->never() )->method( 'create' );
		$handler = $this->createHandlerWithLogos( [
			'icon' => '/icon.svg',
			'svg' => '/scalable.svg',
			'1x' => '/one.svg',
		], $httpRequestFactory );

		$method = new ReflectionMethod( $handler, 'getIconsFromLogos' );

		$this->assertSame(
			[ '/one.svg', '/icon.svg', '/scalable.svg' ],
			array_column( $method->invoke( $handler ), 'src' )
		);
	}

	/**
	 * The key covers only the logos the manifest can carry, so editing one it
	 * cannot use must not throw the measured list away.
	 */
	public function testGetIconsFromLogosKeepsTheListWhenAnUnusedLogoChanges(): void {
		$cache = self::createCache();
		$httpRequestFactory = $this->createMock( HttpRequestFactory::class );
		$httpRequestFactory->expects( $this->once() )
			->method( 'create' )
			->willReturn( $this->createLogoRequest( true, self::onePixelPng() ) );

		$logoSets = [
			[ '1x' => '/logo.png' ],
			[ '1x' => '/logo.png', 'wordmark' => [ 'src' => '/wordmark.svg', 'width' => 135, 'height' => 20 ] ],
		];
		foreach ( $logoSets as $logos ) {
			$handler = $this->createHandlerWithLogos( $logos, $httpRequestFactory, $cache );
			$method = new ReflectionMethod( $handler, 'getIconsFromLogos' );

			$this->assertSame(
				[ [ 'src' => '/logo.png', 'sizes' => '1x1', 'type' => 'image/png' ] ],
				$method->invoke( $handler )
			);
		}
	}
}
