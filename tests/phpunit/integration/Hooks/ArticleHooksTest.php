<?php

declare( strict_types=1 );

namespace MediaWiki\Skins\Citizen\Tests\Integration\Hooks;

use MediaWiki\Config\HashConfig;
use MediaWiki\Context\RequestContext;
use MediaWiki\MainConfigNames;
use MediaWiki\Page\Article;
use MediaWiki\Parser\ParserOptions;
use MediaWiki\Skins\Citizen\Hooks\ArticleHooks;
use MediaWiki\Title\Title;
use MediaWikiIntegrationTestCase;

/**
 * @group Citizen
 * @group Database
 * @covers \MediaWiki\Skins\Citizen\Hooks\ArticleHooks
 * @covers \MediaWiki\Skins\Citizen\CollapsibleSections
 */
class ArticleHooksTest extends MediaWikiIntegrationTestCase {

	/**
	 * Run the hook for an article view and return the parser options it saw.
	 */
	private function runHook(
		Title $title,
		string $skinName = 'citizen',
		array $config = []
	): ParserOptions {
		$context = new RequestContext();
		$context->setTitle( $title );
		$context->setSkin( $this->getServiceContainer()->getSkinFactory()->makeSkin( $skinName ) );
		$parserOptions = ParserOptions::newFromAnon();
		$hooks = new ArticleHooks(
			new HashConfig( $config + [ 'CitizenEnableCollapsibleSections' => true ] ),
			null
		);

		$hooks->onArticleParserOptions( Article::newFromTitle( $title, $context ), $parserOptions );

		return $parserOptions;
	}

	public function testAsksCoreToWrapSectionsOnAContentPage(): void {
		$parserOptions = $this->runHook( Title::newFromText( 'ArticleHooksTest' ) );

		$this->assertTrue( $parserOptions->getCollapsibleSections() );
	}

	public function testLeavesOtherSkinsAlone(): void {
		$parserOptions = $this->runHook( Title::newFromText( 'ArticleHooksTest' ), 'fallback' );

		$this->assertFalse( $parserOptions->getCollapsibleSections() );
	}

	public function testLeavesTheOptionsAloneWhenSectionsAreDisabled(): void {
		$parserOptions = $this->runHook(
			Title::newFromText( 'ArticleHooksTest' ),
			'citizen',
			[ 'CitizenEnableCollapsibleSections' => false ]
		);

		$this->assertFalse( $parserOptions->getCollapsibleSections() );
	}

	public function testSkipsTheMainPage(): void {
		$parserOptions = $this->runHook( Title::newMainPage() );

		$this->assertFalse( $parserOptions->getCollapsibleSections() );
	}

	public function testSkipsPagesOutsideContentNamespaces(): void {
		$parserOptions = $this->runHook( Title::makeTitle( NS_TALK, 'ArticleHooksTest' ) );

		$this->assertFalse( $parserOptions->getCollapsibleSections() );
	}

	public function testSkipsPagesThatAreNotWikitext(): void {
		$this->overrideConfigValue(
			MainConfigNames::NamespaceContentModels,
			[ NS_MAIN => CONTENT_MODEL_JSON ]
		);

		$parserOptions = $this->runHook( Title::newFromText( 'ArticleHooksTest' ) );

		$this->assertFalse( $parserOptions->getCollapsibleSections() );
	}
}
