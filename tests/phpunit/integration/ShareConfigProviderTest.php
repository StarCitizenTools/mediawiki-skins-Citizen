<?php

declare( strict_types=1 );

namespace MediaWiki\Skins\Citizen\Tests\Integration;

use MediaWiki\Skins\Citizen\OnWikiIconResolver;
use MediaWiki\Skins\Citizen\OnWikiJsonReader;
use MediaWiki\Skins\Citizen\ShareConfigProvider;
use MediaWikiIntegrationTestCase;

/**
 * @group Citizen
 * @group Database
 * @covers \MediaWiki\Skins\Citizen\ShareConfigProvider
 */
class ShareConfigProviderTest extends MediaWikiIntegrationTestCase {

	private function createProvider(): ShareConfigProvider {
		$services = $this->getServiceContainer();
		return new ShareConfigProvider(
			new OnWikiJsonReader(
				$services->getRevisionLookup(),
				$services->getTitleFactory()
			),
			$services->getUrlUtils(),
			new OnWikiIconResolver( $services->getTitleFactory(), $services->getMainConfig(), 'en', 'ltr' )
		);
	}

	public function testGetServiceOptionsReturnsNullWhenPageMissing(): void {
		$provider = $this->createProvider();

		$result = $provider->getServiceOptions();

		$this->assertNull( $result );
	}

	public function testGetServiceOptionsReturnsNullForInvalidJson(): void {
		$this->editPage( 'Citizen-share-services.json', '<<<not json>>>', '', NS_MEDIAWIKI );

		$provider = $this->createProvider();

		$result = $provider->getServiceOptions();

		$this->assertNull( $result );
	}

	public function testGetServiceOptionsReturnsArrayWhenRootIsArray(): void {
		$json = '[{"label":"X","url":"https://x.com/intent/post?text={{title}}%20{{url}}","color":"#000000"}]';
		$this->editPage( 'Citizen-share-services.json', $json, '', NS_MEDIAWIKI );

		$provider = $this->createProvider();

		$result = $provider->getServiceOptions();

		$this->assertIsArray( $result );
		$this->assertCount( 1, $result );
		$this->assertSame( 'X', $result[0]['label'] );
	}

	public function testGetServiceOptionsReturnsArrayWhenRootHasServicesKey(): void {
		$json = '{"services":[{"label":"Facebook",'
			. '"url":"https://www.facebook.com/sharer/sharer.php?u={{url}}","color":"#0865FE"}]}';
		$this->editPage( 'Citizen-share-services.json', $json, '', NS_MEDIAWIKI );

		$provider = $this->createProvider();

		$result = $provider->getServiceOptions();

		$this->assertIsArray( $result );
		$this->assertCount( 1, $result );
		$this->assertSame( 'Facebook', $result[0]['label'] );
	}

	public function testGetServiceOptionsFiltersNonArrayEntries(): void {
		$json = '[{"label":"Mastodon","url":"https://mastodon.social/share?text={{title}}%20{{url}}"},'
			. 'true,123,"bad",null]';
		$this->editPage( 'Citizen-share-services.json', $json, '', NS_MEDIAWIKI );

		$provider = $this->createProvider();

		$result = $provider->getServiceOptions();

		$this->assertIsArray( $result );
		$this->assertCount( 1, $result );
		$this->assertSame( 'Mastodon', $result[0]['label'] );
	}

	public function testGetServiceOptionsDropsJavaScriptUrls(): void {
		$json = '[{"label":"Safe","url":"https://example.com/share?u={{url}}"},'
			. '{"label":"Evil","url":"javascript:alert(1)"},'
			. '{"label":"NoUrl"},'
			. '{"label":"NumberUrl","url":123}]';
		$this->editPage( 'Citizen-share-services.json', $json, '', NS_MEDIAWIKI );

		$provider = $this->createProvider();

		$result = $provider->getServiceOptions();

		$this->assertIsArray( $result );
		$this->assertCount( 1, $result );
		$this->assertSame( 'Safe', $result[0]['label'] );
	}

	public function testSanitizeServicesAppliesProtocolAllowList(): void {
		$provider = $this->createProvider();

		$result = $provider->sanitizeServices( [
			[ 'label' => 'Https', 'url' => 'https://example.com/' ],
			[ 'label' => 'Http', 'url' => 'http://example.com/' ],
			[ 'label' => 'Mailto', 'url' => 'mailto:share@example.com' ],
			[ 'label' => 'Js', 'url' => 'javascript:alert(1)' ],
			[ 'label' => 'Data', 'url' => 'data:text/html,<script>1</script>' ],
		] );

		$labels = array_column( $result, 'label' );
		$this->assertContains( 'Https', $labels );
		$this->assertContains( 'Http', $labels );
		$this->assertContains( 'Mailto', $labels );
		$this->assertNotContains( 'Js', $labels );
		$this->assertNotContains( 'Data', $labels );
	}

	public function testSanitizeServicesKeepsOnlyTheFieldsThePanelReads(): void {
		$service = [
			'name' => 'example',
			'label' => 'Example',
			'url' => 'https://example.com/',
			'color' => '#000000',
			'open_in_modal' => true,
			'iconImage' => 'url(https://example.com/injected.svg)',
			'unknown' => 'dropped',
		];
		$provider = $this->createProvider();

		$result = $provider->sanitizeServices( [ $service ] );

		$this->assertSame(
			[ 'name', 'label', 'url', 'color', 'open_in_modal' ],
			array_keys( $result[0] )
		);
	}

	public function testSanitizeServicesResolvesIconsIntoIconImage(): void {
		$dataUri = 'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=';
		$provider = $this->createProvider();

		$result = $provider->sanitizeServices( [
			[ 'label' => 'Pasted', 'url' => 'https://example.com/', 'icon' => $dataUri ],
			[ 'label' => 'Uploaded', 'url' => 'https://example.com/', 'file' => 'Example.svg' ],
			[ 'label' => 'None', 'url' => 'https://example.com/' ],
		] );

		$this->assertSame( "url($dataUri)", $result[0]['iconImage'] );
		$this->assertStringEndsWith( '/Special:Redirect/file/Example.svg)', $result[1]['iconImage'] );
		$this->assertArrayNotHasKey( 'iconImage', $result[2] );
	}

	public static function provideLegacyIcons(): iterable {
		yield 'external URL' => [ 'https://example.com/icon.svg', 'url(https://example.com/icon.svg)' ];
		yield 'url() wrapper with quotes' => [
			' url( "https://example.com/a.svg" ) ',
			'url(https://example.com/a.svg)',
		];
		yield 'url() wrapper without quotes' => [ 'URL(https://example.com/b.svg)', 'url(https://example.com/b.svg)' ];
		yield 'quote in the URL' => [ 'https://example.com/a"b.svg', 'url("https://example.com/a\\"b.svg")' ];
		yield 'empty url() wrapper' => [ 'url("")', null ];
	}

	/**
	 * @dataProvider provideLegacyIcons
	 */
	public function testSanitizeServicesPassesLegacyIconsThrough( string $icon, ?string $expected ): void {
		$provider = $this->createProvider();

		$result = $provider->sanitizeServices( [
			[ 'label' => 'Legacy', 'url' => 'https://example.com/', 'icon' => $icon, 'file' => 'Example.svg' ],
		] );

		$this->assertSame( $expected, $result[0]['iconImage'] ?? null );
	}
}
