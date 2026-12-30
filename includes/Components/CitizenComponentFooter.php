<?php

declare( strict_types=1 );

namespace MediaWiki\Skins\Citizen\Components;

use MediaWiki\Language\MessageLocalizer;

/**
 * CitizenComponentFooter component
 */
class CitizenComponentFooter implements CitizenComponent {

	public function __construct(
		private readonly MessageLocalizer $localizer
	) {
	}

	public function getTemplateData(): array {
		return [
			'msg-citizen-footer-desc' => $this->localizer
				->msg( 'citizen-footer-desc' )->inContentLanguage()->parse(),
			'msg-citizen-footer-tagline' => $this->localizer
				->msg( 'citizen-footer-tagline' )->inContentLanguage()->parse(),
		];
	}
}
