<?php

declare( strict_types=1 );

namespace MediaWiki\Skins\Citizen\Tests\Unit;

use MediaWiki\Config\HashConfig;
use MediaWiki\Skins\Citizen\PreviewChannel;
use MediaWikiUnitTestCase;

/**
 * @group Citizen
 * @covers \MediaWiki\Skins\Citizen\PreviewChannel
 */
class PreviewChannelTest extends MediaWikiUnitTestCase {

	/**
	 * @return iterable<string, array{?string, ?string, mixed, bool}>
	 */
	public static function providePrecedence(): iterable {
		// [ urlVal, cookieVal, CitizenPreview, expected ]
		yield 'all defaults → stable' => [ null, null, 0, false ];
		yield 'config targets the current cycle' => [ null, null, 5, true ];
		yield 'config accepts a numeric string' => [ null, null, '5', true ];
		yield 'config for a shipped major is inert' => [ null, null, 4, false ];
		yield 'config for a future cycle is inert' => [ null, null, 6, false ];
		yield 'boolean true config is inert' => [ null, null, true, false ];
		yield 'cookie opts out over config off' => [ null, '0', 0, false ];
		yield 'cookie opts in over config off' => [ null, '5', 0, true ];
		yield 'cookie opts out over config on' => [ null, '0', 5, false ];
		yield 'legacy cookie value 1 is inert' => [ null, '1', 0, false ];
		yield 'shipped-major cookie falls through to config' => [ null, '4', 5, true ];
		yield 'url opts in over everything' => [ '5', '0', 0, true ];
		yield 'url opts out over everything' => [ '0', '5', 5, false ];
		yield 'shipped-major url falls through to cookie' => [ '4', '0', 5, false ];
		yield 'garbage url falls through to cookie' => [ 'x', '0', 5, false ];
		yield 'empty url falls through to config' => [ '', null, 5, true ];
	}

	/**
	 * @dataProvider providePrecedence
	 */
	public function testIsPreview(
		?string $urlVal,
		?string $cookieVal,
		mixed $configVal,
		bool $expected
	): void {
		$config = new HashConfig( [
			'CitizenPreview' => $configVal,
		] );

		$actual = PreviewChannel::isPreview( $urlVal, $cookieVal, $config );

		$this->assertSame( $expected, $actual );
	}

	/**
	 * @return iterable<string, array{?string, bool}>
	 */
	public static function provideExplicitValues(): iterable {
		yield 'target major is explicit' => [ '5', true ];
		yield 'zero is explicit' => [ '0', true ];
		yield 'shipped major is not explicit' => [ '4', false ];
		yield 'other number is not explicit' => [ '6', false ];
		yield 'empty string is not explicit' => [ '', false ];
		yield 'null is not explicit' => [ null, false ];
	}

	/**
	 * @dataProvider provideExplicitValues
	 */
	public function testIsExplicitValue( ?string $raw, bool $expected ): void {
		$this->assertSame( $expected, PreviewChannel::isExplicitValue( $raw ) );
	}

	public function testConstants(): void {
		$this->assertSame( 5, PreviewChannel::TARGET_MAJOR );
		$this->assertSame( 'citizenpreview', PreviewChannel::REQUEST_KEY );
		$this->assertSame( 'citizen-v5', PreviewChannel::HTML_CLASS );
		$this->assertSame( 'citizen-v4', PreviewChannel::CURRENT_HTML_CLASS );
	}
}
