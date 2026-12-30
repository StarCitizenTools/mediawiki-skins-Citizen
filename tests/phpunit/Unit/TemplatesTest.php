<?php

declare( strict_types=1 );

namespace MediaWiki\Skins\Citizen\Tests\Unit;

use MediaWikiUnitTestCase;

/**
 * Guards the names that templates share with each other and with skin.json. A
 * broken one is silent: the button opens nothing, the icon is blank, or the
 * text is missing.
 *
 * @group Citizen
 * @group Templates
 * @coversNothing
 */
class TemplatesTest extends MediaWikiUnitTestCase {

	private const SKIN_DIR = __DIR__ . '/../../..';

	private const ICON_PATTERN = '/mw-ui-icon-wikimedia-([A-Za-z]+)/';

	/**
	 * Every template, without its comments
	 */
	private static function getTemplates(): string {
		$source = implode( "\n", array_map( 'file_get_contents', glob( self::SKIN_DIR . '/templates/*.mustache' ) ) );
		return preg_replace( '/\{\{!.*?\}\}/s', '', $source );
	}

	/**
	 * @return string[] What the pattern's group matched
	 */
	private static function findAll( string $pattern, string $source ): array {
		preg_match_all( $pattern, $source, $matches );
		return $matches[1];
	}

	private static function getSkinJson(): array {
		return json_decode( file_get_contents( self::SKIN_DIR . '/skin.json' ), true, 512, JSON_THROW_ON_ERROR );
	}

	public function testEveryPopoverTargetIsOnePopover(): void {
		$templates = self::getTemplates();
		$counts = array_count_values(
			self::findAll( '/<[a-z][^>]*\sid="([^"]+)"[^>]*\spopover[\s>]/', $templates )
		);

		$targets = self::findAll( '/\spopovertarget="([^"]+)"/', $templates );

		$this->assertNotSame( [], $targets );
		$this->assertSame( [], array_filter(
			$targets,
			static fn ( string $id ): bool => ( $counts[$id] ?? 0 ) !== 1
		) );
	}

	public function testEveryIconIsDeclared(): void {
		$icons = self::findAll( self::ICON_PATTERN, self::getTemplates() );

		$declared = self::getSkinJson()['ResourceModules']['skins.citizen.icons']['icons'];
		$ownIcons = self::findAll(
			self::ICON_PATTERN,
			file_get_contents( self::SKIN_DIR . '/resources/skins.citizen.styles/icons.less' )
		);

		$this->assertNotSame( [], $icons );
		$this->assertSame( [], array_diff( $icons, $declared, $ownIcons ) );
	}

	/**
	 * A message comes from the skin's options, or from the component that
	 * gives the template its data.
	 */
	public function testMessagesAreDeclaredAndUsed(): void {
		$used = self::findAll( '/\{\{\{?msg-([a-z-]+)\}/', self::getTemplates() );
		$components = implode( "\n", array_map(
			'file_get_contents',
			glob( self::SKIN_DIR . '/includes/Components/*.php' )
		) );

		$declared = self::getSkinJson()['ValidSkinNames']['citizen']['args'][0]['messages'];
		$fromComponents = self::findAll( "/'msg-([a-z-]+)' =>/", $components );

		$this->assertNotSame( [], $used );
		$this->assertSame( [], array_diff( $used, $declared, $fromComponents ) );
		$this->assertSame( [], array_diff( $declared, $used ) );
	}
}
