<?php

declare( strict_types=1 );

namespace MediaWiki\Skins\Citizen\Components;

use MediaWiki\Language\MessageLocalizer;

/**
 * CitizenComponentPageFooter component
 *
 * Consumes $parentData['data-portlets']['data-footer-info'], normalized
 * by SkinCitizen::normalizeFooterPortlets().
 */
class CitizenComponentPageFooter implements CitizenComponent {

	public function __construct(
		private readonly MessageLocalizer $localizer,
		private readonly array $footerData
	) {
	}

	public function getTemplateData(): array {
		$footerData = $this->footerData;

		if ( !isset( $footerData['array-items'] ) ) {
			return $footerData;
		}

		foreach ( $footerData['array-items'] as &$item ) {
			$name = $item['name'] ?? '';
			$msg = $this->localizer->msg( 'citizen-page-info-' . $name );
			$item['label'] = $msg->exists() ? $msg->text() : ( $item['label'] ?? '' );
		}

		return $footerData;
	}
}
