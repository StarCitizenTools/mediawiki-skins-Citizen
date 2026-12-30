<?php

declare( strict_types=1 );

namespace MediaWiki\Skins\Citizen\Tests\Integration;

use MediaWiki\Config\Config;
use MediaWiki\Config\HashConfig;
use MediaWiki\MainConfigNames;
use MediaWiki\ResourceLoader\CodexModule;
use MediaWiki\Skins\Citizen\OnWikiIconResolver;
use MediaWikiIntegrationTestCase;

/**
 * @group Citizen
 * @covers \MediaWiki\Skins\Citizen\OnWikiIconResolver
 */
class OnWikiIconResolverTest extends MediaWikiIntegrationTestCase {

	private const SVG_DATA_URI = 'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=';

	private const FLIP_OPEN = '<g transform="matrix(-1 0 0 1 20 0)">';

	private function createResolver(
		string $langCode = 'en', string $dir = 'ltr', ?Config $config = null
	): OnWikiIconResolver {
		$services = $this->getServiceContainer();
		return new OnWikiIconResolver(
			$services->getTitleFactory(), $config ?? $services->getMainConfig(), $langCode, $dir
		);
	}

	/**
	 * @return string The SVG markup inside a Codex icon's CSS url() value
	 */
	private static function decodeCodexIcon( string $image ): string {
		self::assertMatchesRegularExpression( '/^url\("data:image\/svg\+xml,.*"\)$/', $image );
		$dataUri = stripcslashes( substr( $image, strlen( 'url("' ), -strlen( '")' ) ) );
		return rawurldecode( substr( $dataUri, strlen( 'data:image/svg+xml,' ) ) );
	}

	/**
	 * Every icon shape Codex supports, served from a fixture through
	 * $wgCodexDevelopmentDir, so these tests don't depend on which icons
	 * the bundled codex-icons.json happens to contain.
	 */
	private function createFixtureConfig(): Config {
		$dir = $this->getNewTempDirectory();
		mkdir( "$dir/packages/codex-icons/dist", 0777, true );
		file_put_contents( "$dir/packages/codex-icons/dist/codex-icons.json", json_encode( [
			'cdxIconPlain' => '<path d="M0 0"/>',
			'cdxIconMirrored' => [ 'ltr' => '<path d="M1 1"/>', 'shouldFlip' => true ],
			'cdxIconMirroredExcept' => [
				'ltr' => '<path d="M2 2"/>',
				'shouldFlip' => true,
				'shouldFlipExceptions' => [ 'he' ],
			],
			'cdxIconNeverMirrored' => [ 'ltr' => '<path d="M3 3"/>', 'shouldFlip' => false ],
			'cdxIconByDir' => [ 'ltr' => '<path d="M4 4"/>', 'rtl' => '<path d="M5 5"/>' ],
			'cdxIconByLang' => [
				'langCodeMap' => [
					'de' => '<path d="M6 6"/>',
					'ar' => [ 'ltr' => '<path d="M7 7"/>', 'shouldFlip' => true ],
				],
				'default' => '<path d="M8 8"/>',
			],
		] ) );
		return new HashConfig( [ MainConfigNames::CodexDevelopmentDir => $dir ] );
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
		yield 'line breaks, percent-encoded so they stay in the string' => [
			"data:image/svg+xml,<svg>\n)}body{display:none}\r\f</svg>",
			'url("data:image/svg+xml,<svg>%0A)}body{display:none}%0D%0C</svg>")',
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
		yield 'unknown Codex icon' => [ 'notACodexIcon' ];
		yield 'Codex-like name with a dash' => [ 'arrow-next' ];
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
		yield 'unsupported icon' => [ [ 'icon' => 'https://example.com/icon.svg', 'file' => 'Example icon.svg' ] ];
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

	public function testResolveReturnsNullWithoutIconOrFile(): void {
		$resolver = $this->createResolver();

		$image = $resolver->resolve( [ 'label' => 'Example' ] );

		$this->assertNull( $image );
	}

	public static function provideCodexIconNames(): iterable {
		yield 'short name' => [ 'message' ];
		yield 'full name' => [ 'cdxIconMessage' ];
	}

	/**
	 * @dataProvider provideCodexIconNames
	 */
	public function testResolveDrawsCodexIcon( string $name ): void {
		$resolver = $this->createResolver();
		$config = $this->getServiceContainer()->getMainConfig();

		$svg = self::decodeCodexIcon( $resolver->resolve( [ 'icon' => $name ] ) );

		$this->assertStringStartsWith( '<svg xmlns="http://www.w3.org/2000/svg"', $svg );
		$this->assertStringContainsString( CodexModule::getIcons( null, $config )['cdxIconMessage'], $svg );
	}

	public static function provideCodexIconShapes(): iterable {
		yield 'plain' => [ 'plain', 'ar', 'rtl', '<path d="M0 0"/>', false ];
		yield 'mirrored, left-to-right' => [ 'mirrored', 'en', 'ltr', '<path d="M1 1"/>', false ];
		yield 'mirrored, right-to-left' => [ 'mirrored', 'ar', 'rtl', '<path d="M1 1"/>', true ];
		yield 'mirrored except in the language' => [ 'mirroredExcept', 'he', 'rtl', '<path d="M2 2"/>', false ];
		yield 'mirrored outside the exceptions' => [ 'mirroredExcept', 'ar', 'rtl', '<path d="M2 2"/>', true ];
		yield 'shouldFlip set to false' => [ 'neverMirrored', 'ar', 'rtl', '<path d="M3 3"/>', false ];
		yield 'drawing for left-to-right' => [ 'byDir', 'en', 'ltr', '<path d="M4 4"/>', false ];
		yield 'drawing for right-to-left' => [ 'byDir', 'ar', 'rtl', '<path d="M5 5"/>', false ];
		yield 'drawing for a language' => [ 'byLang', 'de', 'ltr', '<path d="M6 6"/>', false ];
		yield 'mirrored drawing for a language' => [ 'byLang', 'ar', 'rtl', '<path d="M7 7"/>', true ];
		yield 'default drawing' => [ 'byLang', 'fr', 'ltr', '<path d="M8 8"/>', false ];
	}

	/**
	 * @dataProvider provideCodexIconShapes
	 */
	public function testResolvePicksCodexIconDrawingLikeCodex(
		string $name, string $langCode, string $dir, string $drawing, bool $mirrored
	): void {
		$resolver = $this->createResolver( $langCode, $dir, $this->createFixtureConfig() );

		$svg = self::decodeCodexIcon( $resolver->resolve( [ 'icon' => $name ] ) );

		$this->assertStringContainsString( $drawing, $svg );
		$this->assertSame( $mirrored, str_contains( $svg, self::FLIP_OPEN ) );
	}
}
