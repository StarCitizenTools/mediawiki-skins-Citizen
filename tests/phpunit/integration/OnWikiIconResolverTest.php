<?php

declare( strict_types=1 );

namespace MediaWiki\Skins\Citizen\Tests\Integration;

use MediaWiki\Skins\Citizen\OnWikiIconResolver;
use MediaWikiIntegrationTestCase;

/**
 * @group Citizen
 * @covers \MediaWiki\Skins\Citizen\OnWikiIconResolver
 */
class OnWikiIconResolverTest extends MediaWikiIntegrationTestCase {

	private const SVG_DATA_URI = 'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=';

	private function createResolver(): OnWikiIconResolver {
		return new OnWikiIconResolver( $this->getServiceContainer()->getTitleFactory() );
	}

	public static function provideSvgDataUris(): iterable {
		yield 'base64' => [ self::SVG_DATA_URI, 'url(' . self::SVG_DATA_URI . ')' ];
		yield 'base64 with a charset' => [
			'data:image/svg+xml;charset=utf-8;base64,PHN2Zz48L3N2Zz4=',
			'url(data:image/svg+xml;charset=utf-8;base64,PHN2Zz48L3N2Zz4=)',
		];
		yield 'percent-encoded' => [
			'data:image/svg+xml,%3Csvg%3E%3C/svg%3E',
			'url(data:image/svg+xml,%3Csvg%3E%3C/svg%3E)',
		];
		yield 'raw markup, escaped for CSS' => [
			'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg"/>',
			'url("data:image/svg+xml,<svg xmlns=\"http://www.w3.org/2000/svg\"/>")',
		];
	}

	/**
	 * @dataProvider provideSvgDataUris
	 */
	public function testResolveAcceptsSvgDataUri( string $dataUri, string $expected ): void {
		$resolver = $this->createResolver();

		$image = $resolver->resolve( [ 'icon' => '  ' . $dataUri . ' ' ] );

		$this->assertSame( $expected, $image );
	}

	public static function provideUnsupportedIcons(): iterable {
		yield 'external URL' => [ 'https://example.com/icon.svg' ];
		yield 'url() wrapper' => [ 'url("' . self::SVG_DATA_URI . '")' ];
		yield 'PNG data URI' => [ 'data:image/png;base64,iVBORw0KGgo=' ];
		yield 'not a string' => [ 123 ];
	}

	/**
	 * @dataProvider provideUnsupportedIcons
	 */
	public function testResolveRejectsUnsupportedIcon( mixed $icon ): void {
		$resolver = $this->createResolver();

		$image = $resolver->resolve( [ 'icon' => $icon ] );

		$this->assertNull( $image );
	}

	public static function provideFileEntries(): iterable {
		yield 'bare name' => [ [ 'file' => 'Example icon.svg' ] ];
		yield 'with File: prefix' => [ [ 'file' => 'File:Example icon.svg' ] ];
		yield 'blank icon' => [ [ 'icon' => ' ', 'file' => 'Example icon.svg' ] ];
	}

	/**
	 * @dataProvider provideFileEntries
	 */
	public function testResolveLoadsFileThroughRedirect( array $entry ): void {
		$resolver = $this->createResolver();

		$image = $resolver->resolve( $entry );

		$this->assertStringStartsWith( 'url(', $image );
		$this->assertStringEndsWith( '/Special:Redirect/file/Example_icon.svg)', $image );
	}

	public function testResolveRejectsInvalidFileName(): void {
		$resolver = $this->createResolver();

		$image = $resolver->resolve( [ 'file' => 'Bad<name>.svg' ] );

		$this->assertNull( $image );
	}

	public function testResolvePrefersIconOverFile(): void {
		$resolver = $this->createResolver();

		$image = $resolver->resolve( [ 'icon' => self::SVG_DATA_URI, 'file' => 'Example.svg' ] );

		$this->assertSame( 'url(' . self::SVG_DATA_URI . ')', $image );
	}

	public function testResolveKeepsAnUnsupportedIconOverAFile(): void {
		$resolver = $this->createResolver();

		$image = $resolver->resolve( [ 'icon' => 'https://example.com/icon.svg', 'file' => 'Example.svg' ] );

		$this->assertNull( $image );
	}

	public function testResolveReturnsNullWithoutIconOrFile(): void {
		$resolver = $this->createResolver();

		$image = $resolver->resolve( [ 'label' => 'Example' ] );

		$this->assertNull( $image );
	}
}
