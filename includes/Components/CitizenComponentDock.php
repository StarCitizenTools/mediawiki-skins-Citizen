<?php

declare( strict_types=1 );

namespace MediaWiki\Skins\Citizen\Components;

use MediaWiki\Skins\Citizen\Menu\PageActions;

/**
 * CitizenComponentDock component
 *
 * The toolbar fixed to the bottom of the viewport below desktop.
 */
class CitizenComponentDock implements CitizenComponent {

	public const START_TOC = 'toc';
	public const START_BACK_TO_TOP = 'back-to-top';

	/**
	 * @param string|null $startControl One of the START_* constants, or null for none
	 * @param array $pageTools Template data of CitizenComponentPageTools
	 * @param PageActions $pageActions
	 */
	public function __construct(
		private readonly ?string $startControl,
		private readonly array $pageTools,
		private readonly PageActions $pageActions
	) {
	}

	public function getTemplateData(): array {
		$share = $this->pageActions->get( PageActions::SHARE );
		// The editor that is already open needs no way in
		$edit = array_values( array_filter(
			$this->pageActions->get( PageActions::EDIT ),
			static fn ( array $action ): bool => !$action['is-selected']
		) );

		return [
			'has-toc' => $this->startControl === self::START_TOC,
			'has-back-to-top' => $this->startControl === self::START_BACK_TO_TOP,
			'has-actions' => $share !== []
				|| $edit !== []
				|| $this->pageTools['has-languages']
				|| $this->pageTools['has-overflow'],
			'array-share' => $share,
			'has-edit' => $edit !== [],
			'array-edit' => $edit,
		];
	}
}
