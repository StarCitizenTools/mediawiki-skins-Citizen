<?php

declare( strict_types=1 );

namespace MediaWiki\Skins\Citizen\Tests\Integration\ResourceLoader;

use MediaWiki\Request\FauxRequest;
use MediaWiki\ResourceLoader\Context;
use MediaWiki\ResourceLoader\FileModule;
use MediaWikiIntegrationTestCase;

/**
 * Codex's LESS tokens compile to CSS variables with a light mode fallback, so a token
 * that Citizen doesn't declare looks right until the page is dark or has a wiki's
 * colors. A failure here usually means that core has updated Codex.
 *
 * @coversNothing
 * @group Citizen
 */
class CodexTokensTest extends MediaWikiIntegrationTestCase {

	public function testDeclaresEveryCodexVariable(): void {
		$codex = file_get_contents(
			MW_INSTALL_PATH . '/resources/lib/codex-design-tokens/theme-wikimedia-ui.less'
		);
		preg_match_all( '/var\(\s*(--[\w-]+)/', $codex, $used );

		preg_match_all( '/(?<=[{;\s])(--[\w-]+)\s*:/', $this->compileTokens(), $declared );

		$this->assertNotSame( [], $used[1], 'Codex must have CSS variables' );
		$this->assertSame( [], array_values( array_diff( $used[1], $declared[1] ) ) );
	}

	private function compileTokens(): string {
		$resourceLoader = $this->getServiceContainer()->getResourceLoader();
		$context = new Context( $resourceLoader, new FauxRequest( [ 'skin' => 'citizen', 'lang' => 'en' ] ) );
		$module = $resourceLoader->getModule( 'skins.citizen.tokens' );
		$this->assertInstanceOf( FileModule::class, $module );

		return implode( '', $module->readStyleFiles( $module->getStyleFiles( $context ), $context ) );
	}
}
