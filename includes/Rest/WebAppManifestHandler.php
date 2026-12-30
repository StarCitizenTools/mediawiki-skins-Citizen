<?php

declare( strict_types=1 );

namespace MediaWiki\Skins\Citizen\Rest;

use Exception;
use MediaWiki\Config\Config;
use MediaWiki\Http\HttpRequestFactory;
use MediaWiki\Language\Language;
use MediaWiki\Logger\LoggerFactory;
use MediaWiki\MainConfigNames;
use MediaWiki\Rest\Handler;
use MediaWiki\Rest\Response;
use MediaWiki\Rest\ResponseHeaders;
use MediaWiki\SpecialPage\SpecialPage;
use MediaWiki\Title\Title;
use MediaWiki\Utils\UrlUtils;
use Wikimedia\ObjectCache\WANObjectCache;

/**
 * Serves Citizen's web app manifest.
 *
 * MediaWiki 1.48 has a manifest of its own ($wgWebAppManifest, T282500), but a
 * skin cannot add to it. Members generated here follow core's where core has
 * them, so that a wiki can move its options over unchanged.
 */
class WebAppManifestHandler extends Handler {

	/** The route's path under rest.php, as registered in skin.json. */
	public const PATH = '/citizen/v0/manifest';

	private const CONTENT_TYPE = 'application/manifest+json';

	/* 1 week */
	private const CACHE_MAX_AGE = 604800;

	/**
	 * How long browsers and CDNs keep a manifest that lacks a logo. A logo may
	 * never become measurable, and without an object cache every request
	 * fetches the logos again, so this is longer than the server's own retry.
	 */
	private const CACHE_MAX_AGE_INCOMPLETE = 3600;

	/**
	 * Bounds on fetching the wiki's own logo files, in seconds.
	 *
	 * Without them each request inherits $wgHTTPTimeout, so a server that
	 * cannot reach its own URL holds the worker for minutes across the logo
	 * list. These are requests to the same server for static files, so seconds
	 * are already generous.
	 */
	private const LOGO_FETCH_TIMEOUT = 3;
	private const LOGO_FETCH_CONNECT_TIMEOUT = 1;

	/**
	 * How long a measured icon list is kept, and how long one that came out
	 * short is kept before the logos are measured again.
	 *
	 * Measuring a logo means fetching it from the wiki's own web server, so a
	 * list that lost one to a failure is worth retrying long before a complete
	 * one is.
	 */
	private const ICON_CACHE_TTL = WANObjectCache::TTL_DAY;
	private const ICON_CACHE_INCOMPLETE_TTL = 5 * WANObjectCache::TTL_MINUTE;

	/** Bumped when the shape of a cached icon list changes. */
	private const ICON_CACHE_VERSION = 1;

	/** The $wgLogos entries the manifest can carry, in the order it emits them. */
	private const LOGO_KEYS = [ '1x', '1.5x', '2x', 'icon', 'svg' ];

	/**
	 * Shortcuts used when the config declares none at all. They live here
	 * rather than in skin.json because their URLs depend on the wiki's article
	 * path, which only resolves at runtime.
	 */
	private const DEFAULT_SHORTCUT_PAGES = [ 'Search', 'Randompage', 'Recentchanges' ];

	public function __construct(
		private readonly Config $config,
		private readonly Language $contentLanguage,
		private readonly HttpRequestFactory $httpRequestFactory,
		private readonly UrlUtils $urlUtils,
		private readonly WANObjectCache $wanCache,
	) {
	}

	public function execute(): Response {
		if ( $this->config->get( 'CitizenEnableManifest' ) !== true ) {
			return $this->getResponseFactory()
				->createHttpError( 404, [ 'message' => 'Disabled by configuration' ] );
		}

		$configured = $this->getConfiguredMembers();
		$members = $this->getMembers( $configured );
		$lacksLogo = !isset( $configured['icons'] )
			&& count( $members['icons'] ?? [] ) < count( $this->getConfiguredLogos() );
		$maxAge = $lacksLogo ? self::CACHE_MAX_AGE_INCOMPLETE : self::CACHE_MAX_AGE;

		$response = $this->getResponseFactory()->createJson( $members, self::CONTENT_TYPE );
		$response->setHeader( ResponseHeaders::CACHE_CONTROL, 'public, max-age=' . $maxAge );

		return $response;
	}

	/** @inheritDoc */
	public function needsWriteAccess() {
		return false;
	}

	/**
	 * The configured members, over the ones Citizen generates.
	 */
	private function getMembers( array $configured ): array {
		$members = $configured + [
			'name' => $this->config->get( MainConfigNames::Sitename ),
			'lang' => $this->contentLanguage->toBcp47Code(),
			'dir' => $this->contentLanguage->getDir(),
			'start_url' => Title::newMainPage()->getLocalURL(),
			'scope' => $this->getScope(),
			'display' => 'standalone',
			'orientation' => 'natural',
		];
		// Outside the array above because building them is not free.
		$members['icons'] ??= $this->getIconsFromLogos();
		$members['shortcuts'] ??= $this->getDefaultShortcuts();

		return array_filter(
			$members,
			static fn ( mixed $value ): bool => $value !== [] && $value !== false
		);
	}

	/**
	 * The options that carry a value. Empty strings and an empty icon list are
	 * how the defaults in skin.json say "not set"; any other empty list, or
	 * false, is a choice to leave the member out.
	 */
	private function getConfiguredMembers(): array {
		$members = array_filter(
			$this->config->get( 'CitizenManifestOptions' ),
			static fn ( mixed $value ): bool => $value !== null && $value !== ''
		);
		if ( in_array( $members['icons'] ?? null, [ [], false ], true ) ) {
			unset( $members['icons'] );
		}

		return self::reindexLists( $members );
	}

	/**
	 * Drop the keys from the lists in the manifest. PHP encodes an array with
	 * gaps or string keys as a JSON object, which browsers ignore there.
	 */
	private static function reindexLists( array $members ): array {
		foreach ( [ 'icons', 'shortcuts', 'screenshots' ] as $key ) {
			if ( is_array( $members[$key] ?? null ) ) {
				$members[$key] = array_map(
					// Shortcuts carry an icon list of their own.
					static fn ( mixed $entry ): mixed => is_array( $entry ) ? self::reindexLists( $entry ) : $entry,
					array_values( $members[$key] )
				);
			}
		}

		return $members;
	}

	/**
	 * The directory that contains both $wgScriptPath and $wgArticlePath.
	 *
	 * Without it, browsers derive the scope from start_url, which leaves
	 * index.php URLs outside the installed app.
	 */
	private function getScope(): string {
		$articlePath = $this->config->get( MainConfigNames::ArticlePath );
		$articleDirectories = explode( '/', (string)strstr( $articlePath, '$1', true ) );
		// The part after the last slash is not a directory
		array_pop( $articleDirectories );

		$scope = '';
		foreach ( explode( '/', $this->config->get( MainConfigNames::ScriptPath ) ) as $i => $directory ) {
			if ( $directory !== ( $articleDirectories[$i] ?? null ) ) {
				break;
			}
			$scope .= $directory . '/';
		}

		// An article path that carries a domain has no directory in common.
		return $scope === '' ? '/' : $scope;
	}

	/**
	 * Get icons from wgLogos
	 *
	 * The key hashes the logos the list was built from, so a $wgLogos edit
	 * misses the old entry rather than needing a purge.
	 */
	private function getIconsFromLogos(): array {
		$logos = $this->getConfiguredLogos();
		if ( $logos === [] ) {
			return [];
		}

		$cache = $this->wanCache;

		return $cache->getWithSetCallback(
			$cache->makeKey(
				'citizen-manifest-icons',
				self::ICON_CACHE_VERSION,
				hash( 'sha256', serialize( $logos ) )
			),
			self::ICON_CACHE_TTL,
			function ( $oldValue, &$ttl, array &$setOpts ) use ( $logos ) {
				// No replica read here, so no lag to declare. Left unsaid,
				// WANObjectCache reads how long the fetches took as staleness
				// and keeps the list for thirty seconds.
				$setOpts['since'] = INF;

				$icons = $this->buildIcons( $logos );
				if ( count( $icons ) < count( $logos ) ) {
					$ttl = self::ICON_CACHE_INCOMPLETE_TTL;
				}
				return $icons;
			}
		);
	}

	/**
	 * The logos the manifest can carry, in the order it emits them.
	 *
	 * @return string[]
	 */
	private function getConfiguredLogos(): array {
		$logos = $this->config->get( MainConfigNames::Logos );
		if ( !is_array( $logos ) ) {
			return [];
		}

		$configured = [];
		foreach ( self::LOGO_KEYS as $logoKey ) {
			// $wgLogos also carries array-shaped entries such as wordmark.
			if ( isset( $logos[$logoKey] ) && is_string( $logos[$logoKey] ) ) {
				$configured[$logoKey] = $logos[$logoKey];
			}
		}
		return $configured;
	}

	/**
	 * Turn configured logos into manifest icon entries.
	 *
	 * A logo yields one entry or none, so a list shorter than the logos it was
	 * built from means something could not be measured.
	 *
	 * @param string[] $logos
	 * @return array[]
	 */
	private function buildIcons( array $logos ): array {
		$logger = LoggerFactory::getInstance( 'Citizen' );

		$icons = [];

		foreach ( $logos as $logoPath ) {
			if ( self::isSvgPath( $logoPath ) ) {
				// An SVG fits any size, and getimagesizefromstring() cannot
				// read one anyway, so fetching it would discard the bytes.
				$icons[] = [
					'src' => $logoPath,
					'sizes' => 'any',
					'type' => 'image/svg+xml',
				];
				continue;
			}

			$logoUrl = '';
			try {
				$logoUrl = $this->urlUtils->expand( $logoPath, PROTO_CURRENT ) ?? '';
				$request = $this->httpRequestFactory->create( $logoUrl, [
					'timeout' => self::LOGO_FETCH_TIMEOUT,
					'connectTimeout' => self::LOGO_FETCH_CONNECT_TIMEOUT,
				], __METHOD__ );
				$status = $request->execute();
				if ( $status->isOK() ) {
					$logoContent = $request->getContent();
				} else {
					$logoContent = '';
					$logger->warning(
						'Could not fetch logo {logo} for the webapp manifest, HTTP {code}',
						[ 'logo' => $logoUrl, 'code' => $request->getStatus() ]
					);
				}
			} catch ( Exception $e ) {
				$logoContent = '';
				$logger->warning(
					'Could not fetch logo {logo} for the webapp manifest: {exception}',
					[ 'logo' => $logoUrl, 'exception' => $e->getMessage() ]
				);
			}

			$logoSize = $logoContent !== '' ? getimagesizefromstring( $logoContent ) : false;
			// Nothing measurable, so there are no sizes to declare.
			if ( $logoSize === false ) {
				continue;
			}

			$icons[] = [
				'src' => $logoPath,
				'sizes' => $logoSize[0] . 'x' . $logoSize[1],
				'type' => $logoSize['mime'],
			];
		}

		return $icons;
	}

	/**
	 * Whether a logo path points at an SVG.
	 */
	private static function isSvgPath( string $logoPath ): bool {
		// A query string or fragment is not part of the extension.
		$path = substr( $logoPath, 0, strcspn( $logoPath, '?#' ) );
		return str_ends_with( strtolower( $path ), '.svg' );
	}

	/**
	 * Citizen's own shortcuts, resolved against this wiki's article path
	 */
	private function getDefaultShortcuts(): array {
		return array_map( static function ( $specialPage ) {
			$title = SpecialPage::getSafeTitleFor( $specialPage );
			return [
				'name' => $title->getBaseText(),
				'url' => $title->getLocalURL()
			];
		}, self::DEFAULT_SHORTCUT_PAGES );
	}
}
