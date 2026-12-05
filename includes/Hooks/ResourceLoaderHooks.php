<?php

declare( strict_types=1 );

namespace MediaWiki\Skins\Citizen\Hooks;

use MediaWiki\Config\Config;
use MediaWiki\MainConfigNames;
use MediaWiki\MediaWikiServices;
use MediaWiki\Registration\ExtensionRegistry;
use MediaWiki\ResourceLoader as RL;
use MediaWiki\Skins\Citizen\OnWikiJsonReader;
use MediaWiki\Skins\Citizen\PreferencesConfigProvider;
use MediaWiki\Skins\Citizen\ShareConfigProvider;

/**
 * Hooks to run relating to the resource loader
 */
class ResourceLoaderHooks {

	/**
	 * Passes config variables to skins.citizen.scripts ResourceLoader module.
	 * @param RL\Context $context
	 * @param Config $config
	 * @return array
	 */
	public static function getCitizenResourceLoaderConfig(
		RL\Context $context,
		Config $config
	) {
		return [
			'wgCitizenEnablePreferences' => $config->get( 'CitizenEnablePreferences' ),
			'wgCitizenOverflowInheritedClasses' => $config->get( 'CitizenOverflowInheritedClasses' ),
			'wgCitizenOverflowNowrapClasses' => $config->get( 'CitizenOverflowNowrapClasses' ),
			'wgCitizenShareMode' => $config->get( 'CitizenShareMode' ),
		];
	}

	/**
	 * Passes config variables to skins.citizen.preferences ResourceLoader module.
	 *
	 * citizen-v4-remove — this callback only ships the deprecated
	 * $wgCitizenThemeDefault; delete it and skin.json's config.json
	 * virtual file entry at the 4.0 flip.
	 *
	 * @param RL\Context $context
	 * @param Config $config
	 * @return array
	 */
	public static function getCitizenPreferencesResourceLoaderConfig(
		RL\Context $context,
		Config $config
	) {
		return [
			'wgCitizenThemeDefault' => $config->get( 'CitizenThemeDefault' ),
		];
	}

	/**
	 * Passes config variables to skins.citizen.commandPalette ResourceLoader module.
	 * @param RL\Context $context
	 * @param Config $config
	 * @return array
	 */
	public static function getCitizenCommandPaletteResourceLoaderConfig(
		RL\Context $context,
		Config $config
	) {
		$extensionRegistry = ExtensionRegistry::getInstance();

		return [
			'isBucketEnabled' => $extensionRegistry->isLoaded( 'Bucket' ) && defined( 'NS_BUCKET' ),
			// Bucket's schemas live on pages in NS_BUCKET, which is where
			// the palette mode reads them from.
			'bucketNamespaceId' => defined( 'NS_BUCKET' ) ? NS_BUCKET : null,
			'isSemanticMediaWikiEnabled' => $extensionRegistry->isLoaded( 'SemanticMediaWiki' ),
			'relatedArticlesAllowedNamespaces' => $extensionRegistry->isLoaded( 'RelatedArticles' ) ?
				self::getRelatedArticlesAllowedNamespaces( $config ) :
				[],
			'wgSearchSuggestCacheExpiry' => $config->get( MainConfigNames::SearchSuggestCacheExpiry )
		];
	}

	/**
	 * Namespaces where RelatedArticles shows related pages. Its REL1_43 branch
	 * has no setting for this and covers only the main namespace. Later
	 * branches resolve a false setting to $wgContentNamespaces on registration,
	 * so the setting is always a list.
	 *
	 * @param Config $config
	 * @return int[]
	 */
	private static function getRelatedArticlesAllowedNamespaces( Config $config ): array {
		if ( !$config->has( 'RelatedArticlesFooterAllowedNamespaces' ) ) {
			return [ NS_MAIN ];
		}
		return array_values( array_map(
			'intval',
			(array)$config->get( 'RelatedArticlesFooterAllowedNamespaces' )
		) );
	}

	/**
	 * Lists every registered special page with every name it answers to, for
	 * the command palette's action mode and for telling when two links open
	 * the same special page.
	 *
	 * Each entry is the canonical name when the page has no other, or else
	 * [ canonical name, local name, ...other aliases ]. The local name is the
	 * one the wiki redirects every other name to. Names come from the special
	 * page registry rather than the siteinfo alias table, which omits pages
	 * that declare no aliases. An alias another page has claimed opens that
	 * page, so it is not listed as a name of this one.
	 *
	 * This runs on every startup module build, so it must not construct special
	 * pages (getPage(), isListed(), getDescription()).
	 *
	 * @param RL\Context $context
	 * @param Config $config
	 * @return array<string|string[]>
	 */
	public static function getCitizenCommandPaletteSpecialPages(
		RL\Context $context,
		Config $config
	): array {
		$services = MediaWikiServices::getInstance();
		$factory = $services->getSpecialPageFactory();
		$aliases = $services->getContentLanguage()->getSpecialPageAliases();
		$pages = [];
		foreach ( $factory->getNames() as $name ) {
			// array_keys() turns a numeric page name into an int
			$name = (string)$name;
			$names = array_values( array_filter(
				$aliases[$name] ?? [],
				static fn ( string $alias ): bool => (string)$factory->resolveAlias( $alias )[0] === $name
			) );
			$pages[] = $names === [] || $names === [ $name ] ? $name : [ $name, ...$names ];
		}
		return $pages;
	}

	/**
	 * Passes config variables to skins.citizen.share ResourceLoader module.
	 * @param RL\Context $context
	 * @param Config $config
	 * @return array{services: array, urlShortener: array{available: bool, qrAvailable: bool}}
	 */
	public static function getCitizenShareResourceLoaderConfig(
		RL\Context $context,
		Config $config
	): array {
		$mwServices = MediaWikiServices::getInstance();
		$provider = new ShareConfigProvider(
			new OnWikiJsonReader(
				$mwServices->getRevisionLookup(),
				$mwServices->getTitleFactory()
			),
			$mwServices->getUrlUtils()
		);

		$extensionRegistry = ExtensionRegistry::getInstance();
		$urlShortenerLoaded = $extensionRegistry->isLoaded( 'UrlShortener' );
		$qrAvailable = $urlShortenerLoaded
			&& $config->has( 'UrlShortenerEnableQrCode' )
			&& (bool)$config->get( 'UrlShortenerEnableQrCode' );

		return [
			'services' => $provider->getServiceOptions() ?? [],
			'urlShortener' => [
				'available' => $urlShortenerLoaded,
				'qrAvailable' => $qrAvailable,
			],
		];
	}

	/**
	 * Return on-wiki preferences overrides with pre-resolved message texts.
	 *
	 * @param RL\Context $context
	 * @param Config $config
	 * @return array{overrides: ?array, messages: \stdClass|array<string, string>}
	 */
	public static function getCitizenPreferencesOverrides(
		RL\Context $context,
		Config $config
	): array {
		$services = MediaWikiServices::getInstance();
		$provider = new PreferencesConfigProvider(
			new OnWikiJsonReader(
				$services->getRevisionLookup(),
				$services->getTitleFactory()
			),
			$context
		);
		// False positive: Context::getLanguage() only returns a code that passed
		// isValidBuiltInCode(), which taint-check cannot see.
		// @phan-suppress-next-line SecurityCheck-SQLInjection
		return $provider->getOverrides( $context->getLanguage() );
	}
}
