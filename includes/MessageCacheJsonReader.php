<?php

declare( strict_types=1 );

namespace MediaWiki\Skins\Citizen;

use MediaWiki\Language\MessageCache;
use MediaWiki\MediaWikiServices;

/**
 * Reads a JSON page under the MediaWiki namespace, for a read on every page
 * view or ResourceLoader request.
 *
 * Read through MessageCache, which serves NS_MEDIAWIKI pages from its
 * individual-page cache (APCu → WAN → DB), so the steady-state cost is a
 * local-server-cache (APCu) lookup — measured ~44µs per request, and
 * ~1ms on a wiki with no local server cache configured, where every
 * read falls through to the WAN cache. Web edits invalidate promptly;
 * an edit made from the CLI reaches php-fpm workers on the next local
 * server cache cycle (or a restart). OnWikiJsonReader is the one for a
 * rare read: it reads the latest revision from the database every time.
 */
final class MessageCacheJsonReader {

	public function __construct(
		private readonly MessageCache $messageCache,
		private readonly string $contentLanguageCode
	) {
	}

	public static function newFromServices(): self {
		$services = MediaWikiServices::getInstance();
		return new self(
			$services->getMessageCache(),
			$services->getContentLanguage()->getCode()
		);
	}

	/**
	 * @param string $pageName Title text under the MediaWiki namespace
	 * @return ?array Null when the page is missing, empty or not a JSON object
	 */
	public function read( string $pageName ): ?array {
		// A disabled cache means the wiki is not serving MediaWiki-namespace
		// content at all ($wgUseDatabaseMessages off, or a load failure), so
		// there is no on-wiki page to honour. Asking anyway would also trip a
		// deprecation inside core: the individual-page cache key is built from
		// the main cache's hash, which a disabled cache never has.
		if ( $this->messageCache->isDisabled() ) {
			return null;
		}

		$text = $this->messageCache->getMsgFromNamespace( $pageName, $this->contentLanguageCode );
		if ( !is_string( $text ) || $text === '' ) {
			return null;
		}
		$data = json_decode( $text, true );
		return is_array( $data ) ? $data : null;
	}
}
