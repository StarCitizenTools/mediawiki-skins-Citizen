<?php

declare( strict_types=1 );

namespace MediaWiki\Skins\Citizen\Components;

use Locale;
use MediaWiki\Config\Config;
use MediaWiki\Language\Language;
use MediaWiki\Language\MessageLocalizer;
use MediaWiki\Languages\LanguageNameUtils;
use MediaWiki\MainConfigNames;
use MediaWiki\SiteStats\SiteStats;
use NumberFormatter;
use RuntimeException;
use ValueError;

/**
 * CitizenComponentSiteStats component
 * FIXME: Need unit test
 */
class CitizenComponentSiteStats implements CitizenComponent {

	private const SITESTATS_ICON_MAP = [
		'articles' => 'article',
		'images' => 'image',
		'users' => 'userAvatar',
		'edits' => 'edit'
	];

	/**
	 * ICU's UNUM_DECIMAL_COMPACT_SHORT, which NumberFormatter accepts on every PHP
	 * version but only declares as NumberFormatter::DECIMAL_COMPACT_SHORT from PHP 8.4.
	 */
	private const DECIMAL_COMPACT_SHORT = 14;

	private ?NumberFormatter $fmt = null;

	public function __construct(
		private readonly Config $config,
		private readonly MessageLocalizer $localizer,
		private readonly Language $lang,
		private readonly LanguageNameUtils $langNameUtils
	) {
	}

	private function createNumberFormatter( string $locale ): ?NumberFormatter {
		try {
			return new NumberFormatter( $locale, self::DECIMAL_COMPACT_SHORT );
		} catch ( ValueError ) {
			// Value Errors are thrown since php8.4 for invalid locales (T376711)
			return null;
		}
	}

	private function getNumberFormatter(): NumberFormatter {
		if ( $this->fmt ) {
			return $this->fmt;
		}

		$locale = $this->lang->getCode();

		if ( !(
			$this->config->get( MainConfigNames::TranslateNumerals )
			&& $this->langNameUtils->isValidCode( $locale )
		) ) {
			// POSIX system default locale
			$locale = Locale::getDefault();
		}

		$fmt = $this->createNumberFormatter( $locale );

		if ( !$fmt ) {
			$fallbacks = $this->lang->getFallbackLanguages();
			foreach ( $fallbacks as $fallbackCode ) {
				$fmt = $this->createNumberFormatter( $fallbackCode );
				if ( $fmt ) {
					break;
				}
			}
			if ( !$fmt ) {
				throw new RuntimeException(
					'Could not instance NumberFormatter for ' . $locale . ' and all fallbacks'
				);
			}
		}

		$fmt->setAttribute( NumberFormatter::ROUNDING_MODE, NumberFormatter::ROUND_DOWN );
		$fmt->setAttribute( NumberFormatter::MAX_FRACTION_DIGITS, 1 );

		$this->fmt = $fmt;

		return $this->fmt;
	}

	public function getTemplateData(): array {
		if ( !$this->config->get( 'CitizenEnableDrawerSiteStats' ) ) {
			return [];
		}

		$items = [];
		$counts = [];

		foreach ( self::SITESTATS_ICON_MAP as $key => $icon ) {
			$count = SiteStats::$key();

			// A zero stat is left out: shown, it reads as a broken count rather than as nothing.
			if ( !$count ) {
				continue;
			}

			$counts[] = $count;
			$items[] = [
				'id' => $key,
				'icon' => $icon,
				'value' => $this->lang->formatNum( $count ),
				'label' => $this->localizer->msg( "citizen-sitestats-$key-label" )->text(),
			];
		}

		if ( !$items ) {
			return [];
		}

		// The first stat, the article count unless the wiki has none yet, stands in for the rest
		$summary = $items[0];
		$summary['value'] = (string)$this->getNumberFormatter()->format( $counts[0] );

		return [
			'msg-statistics' => $this->localizer->msg( 'statistics' )->text(),
			'data-summary' => $summary,
			'array-sitestats-items' => $items
		];
	}
}
