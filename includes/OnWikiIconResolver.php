<?php

declare( strict_types=1 );

namespace MediaWiki\Skins\Citizen;

use MediaWiki\Config\Config;
use MediaWiki\ResourceLoader\CodexModule;
use MediaWiki\SpecialPage\SpecialPage;
use MediaWiki\Title\TitleFactory;
use Wikimedia\Minify\CSSMin;

/**
 * Resolves the icon an entry in a `MediaWiki:Citizen-*.json` page names into
 * a CSS `url()` value that a mask can load.
 *
 * Every on-wiki JSON page that takes icons goes through here, so each one
 * accepts the same sources, and every value comes out escaped for CSS. It is
 * built per request, for the language and text direction (`ltr` or `rtl`)
 * that Codex icons are drawn for.
 */
class OnWikiIconResolver {

	/**
	 * A pasted SVG, in any encoding. A mask never runs an SVG's scripts, so
	 * the content needs no checking beyond the escaping every value gets.
	 */
	private const SVG_DATA_URI_PATTERN = '/^data:image\/svg\+xml[;,]/';

	/** A Codex icon name, with or without the `cdxIcon` prefix. */
	private const CODEX_ICON_NAME_PATTERN = '/^[a-zA-Z][a-zA-Z0-9]*$/';

	private const CODEX_ICON_PREFIX = 'cdxIcon';

	/** Codex icons are drawn on a 20×20 grid. */
	private const CODEX_ICON_SVG_OPEN =
		'<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20">';

	/** Mirrors a drawing across the middle of the 20×20 grid. */
	private const CODEX_ICON_FLIP_OPEN = '<g transform="matrix(-1 0 0 1 20 0)">';

	public function __construct(
		private readonly TitleFactory $titleFactory,
		private readonly Config $config,
		private readonly string $langCode,
		private readonly string $dir
	) {
	}

	/**
	 * `icon` wins when it names a supported source. Otherwise `file` is used,
	 * so adding an upload is enough to replace an icon that no longer resolves.
	 *
	 * @param array $entry An entry with optional `icon` and `file` fields
	 * @return ?string A CSS `url()` value, or null when the entry names no supported source
	 */
	public function resolve( array $entry ): ?string {
		return $this->resolveIcon( self::getStringField( $entry, 'icon' ) )
			?? $this->resolveFile( self::getStringField( $entry, 'file' ) );
	}

	private function resolveIcon( ?string $icon ): ?string {
		if ( $icon === null ) {
			return null;
		}
		if ( preg_match( self::SVG_DATA_URI_PATTERN, $icon ) === 1 ) {
			// A raw line break would end the CSS string that holds the URI, and
			// a data URI reads percent-encoded control characters the same
			return CSSMin::buildUrlValue( preg_replace_callback(
				'/[\x00-\x1F\x7F]/',
				static fn ( array $match ): string => rawurlencode( $match[0] ),
				$icon
			) );
		}
		return $this->resolveCodexIcon( $icon );
	}

	/**
	 * A Codex icon, as a data URI of the drawing Codex itself shows for the
	 * language and direction.
	 */
	private function resolveCodexIcon( string $name ): ?string {
		if ( preg_match( self::CODEX_ICON_NAME_PATTERN, $name ) !== 1 ) {
			return null;
		}

		$key = str_starts_with( $name, self::CODEX_ICON_PREFIX ) ? $name : self::CODEX_ICON_PREFIX . ucfirst( $name );
		$markup = $this->getCodexIconMarkup( CodexModule::getIcons( null, $this->config )[$key] ?? null );
		if ( $markup === null ) {
			return null;
		}

		return CSSMin::buildUrlValue(
			CSSMin::encodeStringAsDataURI( self::CODEX_ICON_SVG_OPEN . $markup . '</svg>', 'image/svg+xml' )
		);
	}

	/**
	 * Picks a drawing the way Codex's CdxIcon does, so an icon here matches
	 * the one a Codex component shows in the same language and direction.
	 * The definition is one entry of core's codex-icons.json, and the result
	 * is SVG markup, or null for a shape Codex does not use.
	 */
	private function getCodexIconMarkup( mixed $definition ): ?string {
		if ( is_array( $definition ) && array_key_exists( 'langCodeMap', $definition ) ) {
			$definition = $definition['langCodeMap'][$this->langCode] ?? $definition['default'] ?? null;
		}
		if ( is_string( $definition ) ) {
			return $definition;
		}
		if ( !is_array( $definition ) ) {
			return null;
		}

		if ( !array_key_exists( 'shouldFlip', $definition ) && array_key_exists( 'rtl', $definition ) ) {
			$markup = $this->dir === 'rtl' ? $definition['rtl'] : $definition['ltr'] ?? null;
			return is_string( $markup ) ? $markup : null;
		}

		$ltr = $definition['ltr'] ?? null;
		if ( !is_string( $ltr ) ) {
			return null;
		}
		return $this->dir === 'rtl' && $this->shouldFlipCodexIcon( $definition )
			? self::CODEX_ICON_FLIP_OPEN . $ltr . '</g>'
			: $ltr;
	}

	/**
	 * Codex lets an icon's exception list override its `shouldFlip` value.
	 */
	private function shouldFlipCodexIcon( array $definition ): bool {
		$exceptions = $definition['shouldFlipExceptions'] ?? null;
		if ( is_array( $exceptions ) ) {
			return !in_array( $this->langCode, $exceptions, true );
		}
		return ( $definition['shouldFlip'] ?? false ) === true;
	}

	/**
	 * An uploaded file, through Special:Redirect so the URL keeps working when
	 * the file is reuploaded. A `File:` prefix is optional.
	 */
	private function resolveFile( ?string $file ): ?string {
		if ( $file === null ) {
			return null;
		}
		$title = $this->titleFactory->newFromText( $file, NS_FILE );
		if ( !$title || !$title->inNamespace( NS_FILE ) ) {
			return null;
		}
		return CSSMin::buildUrlValue(
			SpecialPage::getTitleFor( 'Redirect', 'file/' . $title->getDBkey() )->getLocalURL()
		);
	}

	/**
	 * @return ?string The trimmed value, or null when it is missing, empty or not a string
	 */
	private static function getStringField( array $entry, string $key ): ?string {
		$value = $entry[$key] ?? null;
		if ( !is_string( $value ) ) {
			return null;
		}
		$value = trim( $value );
		return $value === '' ? null : $value;
	}
}
