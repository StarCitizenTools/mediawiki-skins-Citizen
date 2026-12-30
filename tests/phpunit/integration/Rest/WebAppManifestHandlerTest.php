<?php

declare( strict_types=1 );

namespace MediaWiki\Skins\Citizen\Tests\Integration\Rest;

use MediaWiki\MainConfigNames;
use MediaWiki\Rest\ResponseInterface;
use MediaWiki\Skins\Citizen\Rest\WebAppManifestHandler;
use MediaWiki\Tests\Rest\Handler\HandlerIntegrationTestTrait;
use MediaWikiIntegrationTestCase;
use MockHttpTrait;

/**
 * Requests go through the REST router, so these also cover the route in
 * skin.json. Measuring logos is covered by the unit test of the same name.
 *
 * @group Citizen
 * @covers \MediaWiki\Skins\Citizen\Rest\WebAppManifestHandler
 */
class WebAppManifestHandlerTest extends MediaWikiIntegrationTestCase {
	use HandlerIntegrationTestTrait;
	use MockHttpTrait;

	protected function setUp(): void {
		parent::setUp();

		$this->overrideConfigValues( [
			MainConfigNames::Sitename => 'Test Wiki',
			MainConfigNames::LanguageCode => 'en',
			MainConfigNames::ArticlePath => '/wiki/$1',
			MainConfigNames::ScriptPath => '/w',
			MainConfigNames::Logos => [ 'icon' => '/icon.svg' ],
			'CitizenEnableManifest' => true,
			'CitizenManifestOptions' => [],
		] );
	}

	private function fetchManifest(): ResponseInterface {
		$restPath = $this->getConfVar( MainConfigNames::RestPath );

		return $this->execute( [ 'path' => $restPath . WebAppManifestHandler::PATH ] );
	}

	private function fetchMembers( array $manifestOptions = [] ): array {
		$this->overrideConfigValue( 'CitizenManifestOptions', $manifestOptions );

		return json_decode( (string)$this->fetchManifest()->getBody(), true );
	}

	public function testGeneratesManifestFromSiteConfiguration(): void {
		$members = $this->fetchMembers();

		$this->assertEquals(
			[
				'name' => 'Test Wiki',
				'lang' => 'en',
				'dir' => 'ltr',
				'start_url' => '/wiki/Main_Page',
				'scope' => '/',
				'display' => 'standalone',
				'orientation' => 'natural',
				'icons' => [ [ 'src' => '/icon.svg', 'sizes' => 'any', 'type' => 'image/svg+xml' ] ],
				'shortcuts' => [
					[ 'name' => 'Search', 'url' => '/wiki/Special:Search' ],
					[ 'name' => 'Random', 'url' => '/wiki/Special:Random' ],
					[ 'name' => 'RecentChanges', 'url' => '/wiki/Special:RecentChanges' ],
				],
			],
			$members
		);
	}

	public function testDeclaresContentLanguageAsBcp47WithItsDirection(): void {
		$this->overrideConfigValue( MainConfigNames::LanguageCode, 'ku-arab' );

		$members = $this->fetchMembers();

		$this->assertSame( 'ku-Arab', $members['lang'] );
		$this->assertSame( 'rtl', $members['dir'] );
	}

	/**
	 * @return iterable<string, array{string, string, string}>
	 */
	public static function provideScopes(): iterable {
		yield 'short URLs beside the script path' => [ '/wiki/$1', '/w', '/' ];
		yield 'URLs through index.php' => [ '/w/index.php?title=$1', '/w', '/w/' ];
		yield 'wiki in a subdirectory' => [ '/mywiki/wiki/$1', '/mywiki/w', '/mywiki/' ];
		yield 'scripts at the domain root' => [ '/index.php/$1', '', '/' ];
		yield 'article path with a domain' => [ 'https://example.org/wiki/$1', '/w', '/' ];
	}

	/**
	 * @dataProvider provideScopes
	 */
	public function testScopeCoversArticleAndScriptPaths(
		string $articlePath,
		string $scriptPath,
		string $expected
	): void {
		$this->overrideConfigValues( [
			MainConfigNames::ArticlePath => $articlePath,
			MainConfigNames::ScriptPath => $scriptPath,
		] );

		$this->assertSame( $expected, $this->fetchMembers()['scope'] );
	}

	public function testOptionReplacesGeneratedMember(): void {
		$members = $this->fetchMembers( [ 'name' => 'Test App', 'display' => 'minimal-ui' ] );

		$this->assertSame( 'Test App', $members['name'] );
		$this->assertSame( 'minimal-ui', $members['display'] );
	}

	public function testOptionReplacesGeneratedList(): void {
		$icons = [ [ 'src' => '/app.png', 'sizes' => '192x192', 'type' => 'image/png' ] ];
		$shortcuts = [ [ 'name' => 'Guides', 'url' => '/wiki/Project:Guides' ] ];

		$members = $this->fetchMembers( [ 'icons' => $icons, 'shortcuts' => $shortcuts ] );

		$this->assertSame( $icons, $members['icons'] );
		$this->assertSame( $shortcuts, $members['shortcuts'] );
	}

	public function testOptionAddsAnyMember(): void {
		$members = $this->fetchMembers( [ 'categories' => [ 'education' ] ] );

		$this->assertSame( [ 'education' ], $members['categories'] );
	}

	/**
	 * The defaults in skin.json hold empty values for these.
	 */
	public function testEmptyOptionsCountAsUnset(): void {
		$members = $this->fetchMembers( [ 'short_name' => '', 'name' => '', 'icons' => [] ] );

		$this->assertArrayNotHasKey( 'short_name', $members );
		$this->assertSame( 'Test Wiki', $members['name'] );
		$this->assertSame( '/icon.svg', $members['icons'][0]['src'] );
	}

	/**
	 * @return iterable<string, array{mixed}>
	 */
	public static function provideValuesThatOmitAMember(): iterable {
		yield 'empty list' => [ [] ];
		yield 'false' => [ false ];
	}

	/**
	 * @dataProvider provideValuesThatOmitAMember
	 */
	public function testOptionOmitsShortcuts( mixed $value ): void {
		$members = $this->fetchMembers( [ 'shortcuts' => $value ] );

		$this->assertArrayNotHasKey( 'shortcuts', $members );
	}

	public function testFalseIconsFallBackToLogos(): void {
		$members = $this->fetchMembers( [ 'icons' => false ] );

		$this->assertSame( '/icon.svg', $members['icons'][0]['src'] );
	}

	/**
	 * PHP encodes an array with gaps or string keys as a JSON object, which
	 * browsers ignore where the manifest calls for a list.
	 */
	public function testListsAreSentAsJsonListsWhateverTheirKeys(): void {
		$image = [ 'src' => '/app.png', 'sizes' => '192x192' ];
		$shortcut = [ 'name' => 'Guides', 'url' => '/wiki/Project:Guides', 'icons' => [ 'small' => $image ] ];

		$members = $this->fetchMembers( [
			'icons' => [ 'small' => $image ],
			'shortcuts' => [ 1 => $shortcut ],
			'screenshots' => [ 'desktop' => $image ],
		] );

		$this->assertSame( [ $image ], $members['icons'] );
		$this->assertSame( [ [ 'icons' => [ $image ] ] + $shortcut ], array_map(
			static fn ( array $entry ): array => [ 'icons' => $entry['icons'] ] + $entry,
			$members['shortcuts']
		) );
		$this->assertSame( [ $image ], $members['screenshots'] );
	}

	public function testOmitsIconsWithoutLogos(): void {
		$this->overrideConfigValue( MainConfigNames::Logos, false );

		$this->assertArrayNotHasKey( 'icons', $this->fetchMembers() );
	}

	public function testIsNotFoundWhenDisabled(): void {
		$this->overrideConfigValue( 'CitizenEnableManifest', false );

		$this->assertSame( 404, $this->fetchManifest()->getStatusCode() );
	}

	public function testIsPubliclyCacheableManifestJson(): void {
		$response = $this->fetchManifest();

		$this->assertSame( 'application/manifest+json', $response->getHeaderLine( 'Content-Type' ) );
		$this->assertSame( 'public, max-age=604800', $response->getHeaderLine( 'Cache-Control' ) );
	}

	/**
	 * Browsers and CDNs keep the response, so one that lacks a logo has to
	 * expire long before a complete one, or the logo stays missing for a week.
	 */
	public function testExpiresSoonWhenALogoCouldNotBeMeasured(): void {
		$this->installMockHttp( $this->makeFakeHttpRequest( '', 404 ) );
		$this->overrideConfigValue( MainConfigNames::Logos, [ '1x' => '/missing.png', 'icon' => '/icon.svg' ] );

		$response = $this->fetchManifest();

		$this->assertSame( 'public, max-age=3600', $response->getHeaderLine( 'Cache-Control' ) );
	}

	public function testConfiguredIconsKeepTheLongExpiryWhateverTheLogos(): void {
		$this->overrideConfigValues( [
			MainConfigNames::Logos => [ '1x' => '/missing.png' ],
			'CitizenManifestOptions' => [ 'icons' => [ [ 'src' => '/app.png', 'sizes' => '192x192' ] ] ],
		] );

		$response = $this->fetchManifest();

		$this->assertSame( 'public, max-age=604800', $response->getHeaderLine( 'Cache-Control' ) );
	}
}
