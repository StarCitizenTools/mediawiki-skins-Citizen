<?php

declare( strict_types=1 );

namespace MediaWiki\Skins\Citizen\Components;

use MediaWiki\Skins\Citizen\Menu\PageActions;

/**
 * CitizenComponentStickyHeader component
 */
class CitizenComponentStickyHeader implements CitizenComponent {

	private const ACTIONS = [
		PageActions::SHARE,
		PageActions::VIEW,
		PageActions::SUBJECT,
		PageActions::HISTORY,
		PageActions::EDIT,
		PageActions::VIEW_SOURCE,
		PageActions::ADD_SECTION,
		PageActions::TALK,
	];

	public function __construct(
		private readonly PageActions $pageActions
	) {
	}

	public function getTemplateData(): array {
		return [ 'array-actions' => array_merge( ...array_map( $this->pageActions->get( ... ), self::ACTIONS ) ) ];
	}
}
