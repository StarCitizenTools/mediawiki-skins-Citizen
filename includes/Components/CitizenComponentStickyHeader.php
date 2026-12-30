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

	/**
	 * Creates array of Button components in the sticky header
	 */
	private function getIconButtons(): array {
		$iconButtons = [];
		foreach ( self::ACTIONS as $kind ) {
			foreach ( $this->pageActions->get( $kind ) as $action ) {
				$button = new CitizenComponentButton(
					icon: $action['icon'],
					id: ( $kind === PageActions::SUBJECT ? 'ca-subject' : $action['id'] ) . '-sticky-header',
					attributes: [
						'tabindex' => '-1',
						'data-mw-citizen-click-target' => $action['target'],
					],
					weight: 'quiet',
					size: 'large',
					iconOnly: true,
				);
				$iconButtons[] = $button->getTemplateData();
			}
		}
		return $iconButtons;
	}

	public function getTemplateData(): array {
		return [
			'array-icon-buttons' => $this->getIconButtons()
		];
	}
}
