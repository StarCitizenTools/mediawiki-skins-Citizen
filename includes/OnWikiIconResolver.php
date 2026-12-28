<?php

declare( strict_types=1 );

namespace MediaWiki\Skins\Citizen;

use MediaWiki\SpecialPage\SpecialPage;
use MediaWiki\Title\TitleFactory;
use Wikimedia\Minify\CSSMin;

/**
 * Resolves the icon an entry in a `MediaWiki:Citizen-*.json` page names into
 * a CSS `url()` value that a mask can load.
 *
 * Every on-wiki JSON page that takes icons goes through here, so each one
 * accepts the same sources, and every value comes out escaped for CSS.
 */
class OnWikiIconResolver {

	/**
	 * A pasted SVG, in any encoding. A mask never runs an SVG's scripts, so
	 * the content needs no checking beyond the escaping every value gets.
	 */
	private const SVG_DATA_URI_PATTERN = '/^data:image\/svg\+xml[;,]/';

	public function __construct(
		private readonly TitleFactory $titleFactory
	) {
	}

	/**
	 * `icon` wins whenever it is set, even when it names no supported source,
	 * so a wiki never sees a different icon from the one it chose.
	 *
	 * @param array $entry An entry with optional `icon` and `file` fields
	 * @return ?string A CSS `url()` value, or null when the entry names no supported source
	 */
	public function resolve( array $entry ): ?string {
		$icon = self::getStringField( $entry, 'icon' );
		if ( $icon !== null ) {
			return preg_match( self::SVG_DATA_URI_PATTERN, $icon ) === 1 ? CSSMin::buildUrlValue( $icon ) : null;
		}

		$file = self::getStringField( $entry, 'file' );
		return $file === null ? null : $this->resolveFile( $file );
	}

	/**
	 * An uploaded file, through Special:Redirect so the URL keeps working when
	 * the file is reuploaded. A `File:` prefix is optional.
	 */
	private function resolveFile( string $file ): ?string {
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
