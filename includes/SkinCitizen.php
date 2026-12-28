<?php

declare( strict_types=1 );

namespace MediaWiki\Skins\Citizen;

use BadMethodCallException;
use MediaWiki\Cache\GenderCache;
use MediaWiki\Config\Config;
use MediaWiki\Languages\LanguageConverterFactory;
use MediaWiki\Languages\LanguageNameUtils;
use MediaWiki\MainConfigNames;
use MediaWiki\MediaWikiServices;
use MediaWiki\Output\OutputPage;
use MediaWiki\Parser\ParserOutputFlags;
use MediaWiki\Permissions\PermissionManager;
use MediaWiki\Skin\SkinMustache;
use MediaWiki\Skin\SkinTemplate;
use MediaWiki\Skins\Citizen\Components\CitizenAsidePanelDeclared;
use MediaWiki\Skins\Citizen\Components\CitizenAsidePanelLastModified;
use MediaWiki\Skins\Citizen\Components\CitizenAsidePanelTableOfContents;
use MediaWiki\Skins\Citizen\Components\CitizenComponentBodyContent;
use MediaWiki\Skins\Citizen\Components\CitizenComponentFooter;
use MediaWiki\Skins\Citizen\Components\CitizenComponentMainMenu;
use MediaWiki\Skins\Citizen\Components\CitizenComponentPageAside;
use MediaWiki\Skins\Citizen\Components\CitizenComponentPageFooter;
use MediaWiki\Skins\Citizen\Components\CitizenComponentPageHeading;
use MediaWiki\Skins\Citizen\Components\CitizenComponentPageTools;
use MediaWiki\Skins\Citizen\Components\CitizenComponentSiteStats;
use MediaWiki\Skins\Citizen\Components\CitizenComponentStickyHeader;
use MediaWiki\Skins\Citizen\Components\CitizenComponentUserInfo;
use MediaWiki\Skins\Citizen\Menu\NavigationMenuTransformer;
use MediaWiki\Skins\Citizen\Menu\SiteColumnMenu;
use MediaWiki\SpecialPage\SpecialPageFactory;
use MediaWiki\Title\Title;
use MediaWiki\User\Registration\UserRegistrationLookup;
use MediaWiki\User\TempUser\TempUserConfig;
use MediaWiki\User\UserFactory;
use MediaWiki\User\UserGroupManager;
use MediaWiki\User\UserIdentityLookup;
use MediaWiki\Utils\UrlUtils;
use MobileContext;

/**
 * Skin subclass for Citizen
 * @ingroup Skins
 */
class SkinCitizen extends SkinMustache {

	private const DEFAULT_CLIENT_PREFS = [
		'skin-theme' => 'os',
		'citizen-feature-autohide-navigation' => '1',
		'citizen-feature-image-dimming' => '0',
		'citizen-feature-custom-font-size' => 'standard',
		'citizen-feature-custom-width' => 'standard',
		'citizen-feature-performance-mode' => '1',
		// Whether the site column is docked on wide windows; toggled by its button
		'citizen-feature-site-column-open' => '0',
	];

	private const OPTIONAL_FONT_MODULES = [
		'CitizenEnableCJKFonts' => 'skins.citizen.styles.fonts.cjk',
		'CitizenEnableARFonts' => 'skins.citizen.styles.fonts.ar',
	];

	/** For caching purposes */
	private ?array $languages = null;

	/**
	 * Merged notification data (count, alert state, link target) returned by
	 * NavigationMenuTransformer from Echo's navigation links. Assigned while
	 * the navigation menus are built inside parent::getTemplateData(), so the
	 * value is ready by the time this skin assembles its own template data.
	 * Null when the user has no notifications portlet.
	 *
	 * Shape: count: int, href: string, prefs-href: string, has-unread: bool,
	 * placeholder-rows: bool[]
	 */
	private ?array $notificationData = null;

	/**
	 * Sections from MediaWiki:Citizen-site-column.json, read once per request
	 * because both the sidebar and the main menu need them. False until read,
	 * null when the wiki declares no menu there.
	 *
	 * @var array<string, array{label: string, items: list<array>}>|false|null
	 */
	private array|false|null $siteColumnMenuSections = false;

	/**
	 * Overrides template, styles and scripts module
	 *
	 * @inheritDoc
	 */
	public function __construct(
		private readonly UserFactory $userFactory,
		private readonly GenderCache $genderCache,
		private readonly UserIdentityLookup $userIdentityLookup,
		private readonly LanguageConverterFactory $languageConverterFactory,
		private readonly LanguageNameUtils $languageNameUtils,
		private readonly PermissionManager $permissionManager,
		private readonly UserGroupManager $userGroupManager,
		private readonly UrlUtils $urlUtils,
		private readonly TempUserConfig $tempUserConfig,
		private readonly SpecialPageFactory $specialPageFactory,
		private readonly UserRegistrationLookup $userRegistrationLookup,
		// @phan-suppress-next-line PhanUndeclaredTypeParameter,PhanUndeclaredTypeProperty
		private readonly ?MobileContext $mfContext,
		array $options = []
	) {
		if ( !isset( $options['name'] ) ) {
			$options['name'] = 'citizen';
		}

		// Add skin-specific features that only modify the $options array.
		// OutputPage modifications (HTML classes, metadata) are deferred to
		// initPage() and getHtmlElementAttributes() so that they only run
		// when Citizen is the active rendering skin. Without this separation,
		// Special:Preferences pollutes other skins' OutputPage when it
		// instantiates all registered skins to gather their configuration.
		$this->buildSkinFeatures( $options );
		parent::__construct( $options );
	}

	/**
	 * @inheritDoc
	 */
	public function initPage( OutputPage $out ): void {
		parent::initPage( $out );
		$this->addMetadata( $out, $this->getConfig() );
	}

	/**
	 * @inheritDoc
	 */
	public function getHtmlElementAttributes(): array {
		$attrs = parent::getHtmlElementAttributes();
		$config = $this->getConfig();
		$classes = [];

		// Default client preferences: on-wiki JSON defaults override the
		// built-in values.
		$defaults = self::DEFAULT_CLIENT_PREFS;
		foreach ( $this->getOnWikiDefaults() as $feature => $value ) {
			$defaults[$feature] = $value;
		}

		foreach ( $defaults as $feature => $value ) {
			$classes[] = $feature . '-clientpref-' . $value;
		}

		// Header position
		$headerPosition = $config->get( 'CitizenHeaderPosition' );
		if ( !in_array( $headerPosition, [ 'left', 'right', 'top', 'bottom' ], true ) ) {
			$headerPosition = 'left';
		}
		$classes[] = 'citizen-header-position-' . $headerPosition;

		// Header position (mobile and tablet)
		$headerPositionMobile = $config->get( 'CitizenHeaderPositionMobile' );
		if ( !in_array( $headerPositionMobile, [ 'top', 'bottom' ], true ) ) {
			$headerPositionMobile = 'bottom';
		}
		$classes[] = 'citizen-header-position-mobile-' . $headerPositionMobile;

		$attrs['class'] = trim( $attrs['class'] . ' ' . implode( ' ', $classes ) );

		// Cache-compat generation marker — travels with cached HTML so a future
		// compat slice can tell which era generated a stale page. Stamped
		// regardless of $wgCitizenCompat: absence of the attribute has to mean
		// "older than the framework", so HTML generated while the flag was off
		// must still say which generation it belongs to.
		$marker = CompatSlices::getGenerationMarker( CompatSlices::getBasePath() );
		if ( $marker !== null ) {
			$attrs[CompatSlices::GENERATION_ATTRIBUTE] = $marker;
		}

		return $attrs;
	}

	/**
	 * Ensure Citizen's own decoration runs after all SkinTemplateNavigation hooks
	 * @see T287622
	 *
	 * @param SkinTemplate $skin
	 * @param array &$content_navigation
	 */
	protected function runOnSkinTemplateNavigationHooks( SkinTemplate $skin, &$content_navigation ): void {
		parent::runOnSkinTemplateNavigationHooks( $skin, $content_navigation );
		$this->notificationData = ( new NavigationMenuTransformer( $this->specialPageFactory ) )
			->transform( $skin, $content_navigation );
	}

	/**
	 * Calls getLanguages with caching.
	 * From Vector 2022
	 */
	protected function getLanguagesCached(): array {
		if ( $this->languages === null ) {
			$this->languages = $this->getLanguages();
		}
		return $this->languages;
	}

	/**
	 * @inheritDoc
	 */
	public function getTemplateData(): array {
		$parentData = parent::getTemplateData();
		self::normalizeFooterPortlets( $parentData );

		$config = $this->getConfig();
		$localizer = $this->getContext();
		$lang = $this->getLanguage();
		$out = $this->getOutput();
		$title = $this->getTitle();
		$user = $this->getUser();

		[ $sidebar, $pageToolsMenu ] = $this->extractPageToolsFromSidebar(
			$parentData['data-portlets-sidebar']
		);

		// Scope matches the .citizen-is-mainpage main-page styles.
		// skin.mustache renders the page header after the content on the main
		// page so its bottom placement holds from the first streamed paint.
		$isMainPageView = $title->isMainPage() && $this->getActionName() === 'view';

		// Held in a variable because two decisions need it: the aside renders it
		// as a panel, and the scroll spy is queued only when it has sections.
		$tocPanel = new CitizenAsidePanelTableOfContents(
			$parentData['data-toc'] ?? [],
			$localizer,
			$config
		);
		// Captured before the loop below runs the panel's getTemplateData(),
		// which decorates the section list in place. Asking afterwards reads
		// mutated state and only happens to give the same answer.
		$tocHasContent = $tocPanel->hasContent();

		$components = [
			'data-footer' => new CitizenComponentFooter(
				$localizer,
				[
					'data-footer-places' => $parentData['data-portlets']['data-footer-places'] ?? [],
					'data-footer-icons' => $parentData['data-portlets']['data-footer-icons'] ?? [],
				]
			),
			'data-main-menu' => new CitizenComponentMainMenu(
				$sidebar,
				$localizer,
				$this->getSiteColumnMenuSections() ?? []
			),
			'data-page-footer' => new CitizenComponentPageFooter(
				$localizer,
				$parentData['data-portlets']['data-footer-info'] ?? []
			),
			'data-page-heading' => new CitizenComponentPageHeading(
				$this->userFactory,
				$this->genderCache,
				$this->userIdentityLookup,
				$this->userRegistrationLookup,
				$this->languageConverterFactory,
				$lang,
				$localizer,
				$out,
				$title,
				$parentData['html-title-heading']
			),
			// Built-ins first: the container keeps the first panel with an id.
			'data-page-aside' => new CitizenComponentPageAside( [
				new CitizenAsidePanelLastModified(
					$localizer,
					$title,
					$parentData['data-last-modified']
				),
				$tocPanel,
				// The main page never renders the aside, so it skips the read.
				...( $isMainPageView ? [] : $this->getDeclaredAsidePanels() ),
			] ),
			'data-page-tools' => new CitizenComponentPageTools(
				$config,
				$localizer,
				$title,
				$user,
				$this->permissionManager,
				count( $this->getLanguagesCached() ),
				$pageToolsMenu,
				// These portlets can be unindexed
				$parentData['data-portlets']['data-languages'] ?? [],
				$parentData['data-portlets']['data-variants'] ?? []
			),
			'data-site-stats' => new CitizenComponentSiteStats(
				$config,
				$localizer,
				$lang,
				$this->languageNameUtils
			),
			'data-user-info' => new CitizenComponentUserInfo(
				$this->userGroupManager,
				$lang,
				$localizer,
				$user,
				$this->userRegistrationLookup,
				$this->tempUserConfig,
				$parentData['data-portlets']['data-user-page']
			),
			'data-sticky-header' => new CitizenComponentStickyHeader(
				visualEditorTabPositionFirst: $this->isVisualEditorTabPositionFirst(
					$parentData['data-portlets']['data-views']
				),
				enableShare: $config->get( 'CitizenEnableShare' ) && $title->exists() && $title->isContentPage()
			),
			'data-body-content' => new CitizenComponentBodyContent(
				$parentData['html-body-content'],
				$this->shouldMakeSections( $config, $title )
			),
		];

		foreach ( $components as $key => $component ) {
			$parentData[$key] = $component->getTemplateData();
		}

		// The outline panel returns core's data enriched, nested under its own
		// `data-toc` key in the aside's panel entries. Removed so core's un-enriched
		// copy cannot survive at root, where a future partial opening
		// `{{#data-toc}}` outside `{{#is-toc}}` would silently render it in
		// place of the enriched one.
		unset( $parentData['data-toc'] );

		// TODO: Pass tagline through the component instead of reaching across template data
		$parentData['data-sticky-header']['html-sticky-header-tagline'] =
			$this->prepareStickyHeaderTagline( $parentData['data-page-heading']['html-tagline'] );

		// TODO: Pass the home icon through the component instead of injecting into logos data
		$parentData['data-logos']['icon-home'] = 'home';

		// Returned by NavigationMenuTransformer while the navigation menus were
		// built (inside parent::getTemplateData above). Drives the
		// notifications dropdown in Header.mustache.
		$parentData['data-notifications'] = $this->notificationData;

		$parentData['is-mainpage'] = $isMainPageView;

		// Core has no message for the associated-pages menu, so SkinComponentMenu
		// falls back to the raw menu name (T252727) and the heading reads
		// "associated-pages". Nobody saw that while the heading was
		// screen-reader-only in the bar; it is a visible row heading once the
		// menu moves into the overflow card. Matched on the fallback rather than
		// set outright, so a message added upstream would win.
		if ( ( $parentData['data-portlets']['data-associated-pages']['label'] ?? null ) === 'associated-pages' ) {
			$parentData['data-portlets']['data-associated-pages']['label'] =
				$this->msg( 'citizen-page-associated-pages' )->text();
		}

		// The column is worth its width only when something in it stays in
		// view: a column of flow panels alone is blank below the first screen.
		// The main page is a single-column layout of its own.
		// Core's static page-Main_Page class also lands on any page titled
		// Main_Page, which is an ordinary page once the main page is localised.
		if ( $isMainPageView ) {
			$out->addBodyClasses( 'citizen-is-mainpage' );
		}

		$parentData['aside-enabled'] = !$isMainPageView
			&& $parentData['data-page-aside']['has-sticky-panels'];

		if ( $parentData['aside-enabled'] ) {
			// This body class depends on template data so it can't move to
			// getHtmlElementAttributes(). Safe here because getTemplateData()
			// only runs for the active rendering skin.
			$out->addBodyClasses( 'citizen-page-aside-enabled' );

			if ( $tocHasContent ) {
				$out->addModules( [ 'skins.citizen.toc' ] );
			}
		}

		return $parentData;
	}

	/**
	 * Extracts the page tools menu from the sidebar and returns both.
	 * From Vector 2022
	 *
	 * @return array [ $sidebar, $pageToolsMenu ]
	 */
	private function extractPageToolsFromSidebar( array $sidebar ): array {
		$restPortlets = $sidebar[ 'array-portlets-rest' ] ?? [];
		$pageToolsMenu = [];
		$toolboxMenuIndex = array_search(
			CitizenComponentPageTools::TOOLBOX_ID,
			array_column(
				$restPortlets,
				'id'
			)
		);

		if ( $toolboxMenuIndex !== false ) {
			$pageToolsMenu = array_splice( $restPortlets, $toolboxMenuIndex, 1 );
			$sidebar['array-portlets-rest'] = $restPortlets;
		}

		return [ $sidebar, $pageToolsMenu ];
	}

	/**
	 * Check whether Visual Editor Tab Position is first
	 * From Vector 2022
	 */
	private function isVisualEditorTabPositionFirst( array $dataViews ): bool {
		foreach ( $dataViews[ 'array-items' ] as $item ) {
			if ( $item[ 'name' ] === 've-edit' ) {
				return true;
			}
			if ( $item[ 'name' ] === 'edit' ) {
				return false;
			}
		}
		return false;
	}

	/**
	 * Whether the skin should wrap the sections itself at render time
	 */
	private function shouldMakeSections( Config $config, Title $title ): bool {
		if ( !CollapsibleSections::appliesTo( $config, $title ) ) {
			return false;
		}

		// Core already wrapped the section contents in post-processing, at
		// ArticleHooks' request; that HTML comes from the post-processing cache.
		if ( $this->getOutput()->getOutputFlag( ParserOutputFlags::COLLAPSIBLE_SECTIONS ) ) {
			return false;
		}

		// If MF is installed, check if page is in mobile view and let MF do the formatting
		// @phan-suppress-next-line PhanUndeclaredClassMethod MobileFrontend is an optional dependency
		return $this->mfContext === null || !$this->mfContext->shouldDisplayMobileView();
	}

	/**
	 * Per-preference defaults from MediaWiki:Citizen-preferences.json.
	 *
	 * @return array<string, string> feature name => default value
	 */
	private function getOnWikiDefaults(): array {
		$data = $this->readOnWikiJsonPerView( PreferencesConfigProvider::PAGE_NAME );
		return $data === null ? [] : PreferencesConfigProvider::extractDefaults( $data );
	}

	/**
	 * A menu in MediaWiki:Citizen-site-column.json takes the place of
	 * MediaWiki:Sidebar's, so the sidebar is built without MediaWiki:Sidebar
	 * when there is one. placeSiteColumnMenuSections() adds its sections.
	 * Core caches what this builds per reader language, so adding or removing
	 * the menu reaches other languages as their caches expire.
	 *
	 * @inheritDoc
	 */
	public function addToSidebar( &$bar, $message ) {
		if ( $message !== 'sidebar' || $this->getSiteColumnMenuSections() === null ) {
			parent::addToSidebar( $bar, $message );
		}
	}

	/**
	 * Each section of MediaWiki:Citizen-site-column.json becomes a sidebar menu
	 * under its key, first and in order, holding anything a hook added under
	 * that key. Hooks and settings that find a sidebar menu by name, such as
	 * $wgCitizenGlobalToolsPortlet, find a section that way, and
	 * CitizenComponentMainMenu draws the section's items in its place.
	 *
	 * This runs after core's sidebar cache, which is kept per reader language
	 * but cleared only for the content language when the page is edited, so
	 * the sections are always those whose items are drawn.
	 *
	 * @internal For SkinHooks::onSidebarBeforeOutput()
	 * @param array &$sidebar
	 */
	public function placeSiteColumnMenuSections( array &$sidebar ): void {
		$sections = $this->getSiteColumnMenuSections();
		if ( $sections === null ) {
			return;
		}
		$placed = [];
		foreach ( array_keys( $sections ) as $key ) {
			$placed[$key] = $sidebar[$key] ?? [];
			unset( $sidebar[$key] );
		}
		$sidebar = $placed + $sidebar;
	}

	/**
	 * @return ?array<string, array{label: string, items: list<array>}>
	 */
	private function getSiteColumnMenuSections(): ?array {
		if ( $this->siteColumnMenuSections === false ) {
			$data = $this->readOnWikiJsonPerView( SiteColumnMenu::PAGE_NAME );
			$services = MediaWikiServices::getInstance();
			$this->siteColumnMenuSections = $data === null ? null : ( new SiteColumnMenu(
				$data,
				$this->getContext(),
				$services->getTitleFactory(),
				$this->urlUtils,
				$services->getLinkRenderer(),
				$this->getConfig()
			) )->getSections();
		}
		return $this->siteColumnMenuSections;
	}

	/**
	 * Panels the wiki declares in MediaWiki:Citizen-page-aside.json.
	 *
	 * A declared panel counts as having content when its module is loaded.
	 * Gadgets queues a gadget's module in BeforePageDisplay, after checking
	 * every condition the gadget sets, and core runs that hook before the
	 * skin renders — so by now the list is final. The filter also drops
	 * modules this page disallows by origin (site scripts on restricted
	 * special pages, safemode) and modules ResourceLoader does not know.
	 *
	 * @return CitizenAsidePanelDeclared[]
	 */
	private function getDeclaredAsidePanels(): array {
		$data = $this->readOnWikiJsonPerView( CitizenAsidePanelDeclared::PAGE_NAME );
		if ( $data === null ) {
			return [];
		}
		return CitizenAsidePanelDeclared::fromConfig(
			$data,
			$this->getOutput()->getModules( true ),
			$this->getContext()
		);
	}

	/**
	 * A JSON page under the MediaWiki namespace, for a read on every page view.
	 *
	 * Read through MessageCache, which serves NS_MEDIAWIKI pages from its
	 * individual-page cache (APCu → WAN → DB), so the steady-state cost is a
	 * local-server-cache (APCu) lookup — measured ~44µs per request, and
	 * ~1ms on a wiki with no local server cache configured, where every
	 * view falls through to the WAN cache. Web edits invalidate promptly;
	 * an edit made from the CLI reaches php-fpm workers on the next local
	 * server cache cycle (or a restart). Never OnWikiJsonReader here: it
	 * reads the latest revision from the database every time.
	 *
	 * @param string $pageName Title text under the MediaWiki namespace
	 * @return ?array Null when the page is missing, empty or not a JSON object
	 */
	private function readOnWikiJsonPerView( string $pageName ): ?array {
		$services = MediaWikiServices::getInstance();
		$messageCache = $services->getMessageCache();
		// A disabled cache means the wiki is not serving MediaWiki-namespace
		// content at all ($wgUseDatabaseMessages off, or a load failure), so
		// there is no on-wiki page to honour. Asking anyway would also trip a
		// deprecation inside core: the individual-page cache key is built from
		// the main cache's hash, which a disabled cache never has.
		if ( $messageCache->isDisabled() ) {
			return null;
		}

		$text = $messageCache->getMsgFromNamespace(
			$pageName,
			$services->getContentLanguage()->getCode()
		);
		if ( !is_string( $text ) || $text === '' ) {
			return null;
		}
		$data = json_decode( $text, true );
		return is_array( $data ) ? $data : null;
	}

	/**
	 * Prepare the tagline for the sticky header
	 * Replace <a> elements with <span> elements because
	 * you can't nest <a> elements in <a> elements
	 */
	private static function prepareStickyHeaderTagline( string $tagline ): string {
		return preg_replace(
			[ '/<a\b[^>]*>/i', '/<\/a\s*>/i' ],
			[ '<span>', '</span>' ],
			$tagline
		) ?? $tagline;
	}

	/**
	 * Set up skin features that modify the constructor $options array.
	 * Only bodyClasses and styles belong here — OutputPage modifications
	 * are handled by initPage() and getHtmlElementAttributes().
	 */
	private function buildSkinFeatures( array &$options ): void {
		$config = $this->getConfig();
		$title = $this->getOutput()->getTitle();

		if ( $title !== null ) {
			// Collapsible sections
			if (
				$config->get( 'CitizenEnableCollapsibleSections' ) === true &&
				$title->isContentPage()
			) {
				$options['bodyClasses'][] = 'citizen-sections-enabled';
			}
		}

		foreach ( self::OPTIONAL_FONT_MODULES as $configKey => $module ) {
			if ( $config->get( $configKey ) === true ) {
				$options['styles'][] = $module;
			}
		}
	}

	/**
	 * Adds metadata to the output page (theme-color and manifest)
	 */
	private function addMetadata( OutputPage $out, Config $config ): void {
		$out->addMeta( 'theme-color', $config->get( 'CitizenThemeColor' ) );

		if (
			$config->get( 'CitizenEnableManifest' ) !== true ||
			$config->get( MainConfigNames::GroupPermissions )['*']['read'] !== true
		) {
			return;
		}

		try {
			$href = $this->urlUtils->expand( wfAppendQuery( wfScript( 'api' ),
					[ 'action' => 'appmanifest' ] ), PROTO_RELATIVE );
		} catch ( BadMethodCallException ) {
			$href = '';
		}

		$out->addLink( [
			'rel' => 'manifest',
			'href' => $href,
		] );
	}

	/**
	 * Normalize a footer menu data array to the canonical Citizen shape that
	 * Footer.mustache consumes.
	 *
	 * Portlet output (SkinComponentMenu via getPortletData) carries the
	 * portlet's own id and 'class' and never sets 'className'; the template
	 * wants the footer's DOM id and a 'className' instead.
	 *
	 * @param array $data Source menu data (must include 'array-items' to be usable)
	 * @param bool $isIcons True for footer-icons (toggles 'noprint' className)
	 * @param string $id Canonical DOM id (e.g. 'footer-places')
	 * @return array Canonical Citizen footer menu shape
	 */
	private static function normalizeFooterMenu( array $data, bool $isIcons, string $id ): array {
		return [
			'id' => $id,
			'className' => $isIcons ? 'noprint' : null,
			'array-items' => $data['array-items'] ?? [],
		];
	}

	/**
	 * Normalize $parentData['data-portlets']['data-footer-{places,info,icons}']
	 * for Citizen's footer templates. Citizen declares the footer menus in its
	 * skin options, so core fills these portlets and skips the separate
	 * data-footer component. An empty menu becomes [] so Mustache skips its
	 * <nav>.
	 *
	 * @param array &$parentData The full parent template data array
	 */
	private static function normalizeFooterPortlets( array &$parentData ): void {
		if ( !isset( $parentData['data-portlets'] ) || !is_array( $parentData['data-portlets'] ) ) {
			$parentData['data-portlets'] = [];
		}

		$menus = [
			[ 'data-footer-places', false, 'footer-places' ],
			[ 'data-footer-info', false, 'footer-info' ],
			[ 'data-footer-icons', true, 'footer-icons' ],
		];

		foreach ( $menus as [ $portletKey, $isIcons, $id ] ) {
			$portlet = $parentData['data-portlets'][ $portletKey ] ?? null;
			$parentData['data-portlets'][ $portletKey ] = empty( $portlet['array-items'] )
				? []
				: self::normalizeFooterMenu( $portlet, $isIcons, $id );
		}
	}

}
