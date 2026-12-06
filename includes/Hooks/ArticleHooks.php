<?php

declare( strict_types=1 );

namespace MediaWiki\Skins\Citizen\Hooks;

use MediaWiki\Config\Config;
use MediaWiki\Page\Article;
use MediaWiki\Page\Hook\ArticleParserOptionsHook;
use MediaWiki\Parser\ParserOptions;
use MediaWiki\Skins\Citizen\CollapsibleSections;
use MobileContext;

/**
 * Asks core to wrap section contents for Citizen's collapsible sections.
 *
 * Core does this for Parsoid output only, in post-processing, so the wrapped
 * HTML lands in the post-processing cache, which varies on this option and on
 * the skin. Legacy-parser output, and any render core did not wrap, is wrapped
 * by the skin at render time instead (CitizenComponentBodyContent).
 */
class ArticleHooks implements ArticleParserOptionsHook {

	public function __construct(
		private readonly Config $config,
		// @phan-suppress-next-line PhanUndeclaredTypeParameter,PhanUndeclaredTypeProperty
		private readonly ?MobileContext $mfContext
	) {
	}

	/**
	 * @inheritDoc
	 */
	public function onArticleParserOptions( Article $article, ParserOptions $popts ) {
		if ( $article->getContext()->getSkin()->getSkinName() !== 'citizen' ) {
			return;
		}

		if ( !CollapsibleSections::appliesTo( $this->config, $article->getTitle() ) ) {
			return;
		}

		// @phan-suppress-next-line PhanUndeclaredClassMethod MobileFrontend is an optional dependency
		if ( $this->mfContext !== null && $this->mfContext->shouldDisplayMobileView() ) {
			return;
		}

		$popts->setCollapsibleSections();
	}
}
