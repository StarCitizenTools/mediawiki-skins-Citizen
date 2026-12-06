<?php

declare( strict_types=1 );

namespace MediaWiki\Skins\Citizen;

use MediaWiki\Config\Config;
use MediaWiki\Title\Title;

/**
 * Which pages get Citizen's collapsible sections.
 *
 * Shared by the ArticleParserOptions hook, which asks core to wrap Parsoid
 * section contents during post-processing, and the skin, which wraps the rest
 * at render time. MobileFrontend's mobile view is left to the callers: it
 * formats sections itself.
 */
final class CollapsibleSections {

	public static function appliesTo( Config $config, Title $title ): bool {
		return $config->get( 'CitizenEnableCollapsibleSections' ) !== false
			&& $title->canExist()
			&& !$title->isMainPage()
			&& $title->isContentPage()
			&& $title->getContentModel() === CONTENT_MODEL_WIKITEXT;
	}
}
