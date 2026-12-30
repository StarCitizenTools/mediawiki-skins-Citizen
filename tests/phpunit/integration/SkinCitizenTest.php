<?php

declare( strict_types=1 );

namespace MediaWiki\Skins\Citizen\Tests\Integration;

use MediaWiki\Context\RequestContext;
use MediaWiki\MainConfigNames;
use MediaWiki\Parser\ParserOutputFlags;
use MediaWiki\Request\FauxRequest;
use MediaWiki\ResourceLoader\Module;
use MediaWiki\Skins\Citizen\CompatSlices;
use MediaWiki\Skins\Citizen\ResourceLoader\CitizenSkinModule;
use MediaWiki\Skins\Citizen\SkinCitizen;
use MediaWiki\Title\Title;
use MediaWikiIntegrationTestCase;
use Wikimedia\ObjectCache\HashBagOStuff;
use Wikimedia\ObjectCache\WANObjectCache;
use Wikimedia\Parsoid\Core\SectionMetadata;
use Wikimedia\Parsoid\Core\TOCData;
use Wikimedia\TestingAccessWrapper;

/**
 * @group Citizen
 * @group Database
 * @covers \MediaWiki\Skins\Citizen\SkinCitizen
 */
class SkinCitizenTest extends MediaWikiIntegrationTestCase {

	protected function tearDown(): void {
		// Undoes primeSliceVersions() — the cache is static and outlives the test.
		TestingAccessWrapper::newFromClass( CompatSlices::class )->versionCache = [];

		parent::tearDown();
	}

	/**
	 * Fills CompatSlices' memoized directory scan for the real skin base path.
	 *
	 * The marker has to be exercised with slices present, and resources/compat/ is the
	 * live registry: a file dropped there would move the marker the skin really ships.
	 *
	 * @param string[] $versions
	 */
	private function primeSliceVersions( array $versions ): void {
		TestingAccessWrapper::newFromClass( CompatSlices::class )->versionCache = [
			CompatSlices::getBasePath() => $versions,
		];
	}

	private function createSkinInstance(): SkinCitizen {
		return new SkinCitizen(
			$this->getServiceContainer()->getUserFactory(),
			$this->getServiceContainer()->getGenderCache(),
			$this->getServiceContainer()->getLanguageConverterFactory(),
			$this->getServiceContainer()->getLanguageNameUtils(),
			$this->getServiceContainer()->getPermissionManager(),
			$this->getServiceContainer()->getUserGroupManager(),
			$this->getServiceContainer()->getTempUserConfig(),
			$this->getServiceContainer()->getSpecialPageFactory(),
			$this->getServiceContainer()->getUserRegistrationLookup(),
			null,
			[
				'name' => 'Citizen',
			]
		);
	}

	public function testThemeColorMetaTag(): void {
		$this->overrideConfigValues( [
			'CitizenThemeColor' => '#ffaabb',
		] );

		$skin = $this->createSkinInstance();
		$out = $skin->getOutput();
		$skin->initPage( $out );

		$this->assertContains(
			[ 'theme-color', '#ffaabb' ],
			$out->getMetaTags()
		);
	}

	public function testCjkFontModuleEnabled(): void {
		$this->overrideConfigValues( [
			'CitizenEnableCJKFonts' => true,
		] );

		$skin = $this->createSkinInstance();

		$this->assertContains(
			'skins.citizen.styles.fonts.cjk',
			$skin->getOptions()['styles']
		);
	}

	public function testArFontModuleEnabled(): void {
		$this->overrideConfigValues( [
			'CitizenEnableARFonts' => true,
		] );

		$skin = $this->createSkinInstance();

		$this->assertContains(
			'skins.citizen.styles.fonts.ar',
			$skin->getOptions()['styles']
		);
	}

	public function testSkinThemeDefaultsToOs(): void {
		$skin = $this->createSkinInstance();

		$attrs = $skin->getHtmlElementAttributes();

		$this->assertStringContainsString( 'skin-theme-clientpref-os', $attrs['class'] );
	}

	public function testRemovedThemeDefaultConfigHasNoEffect(): void {
		// $wgCitizenThemeDefault was removed in 4.0; a wiki that still sets it
		// gets the built-in default until it moves to the JSON default.
		$this->overrideConfigValues( [
			'CitizenThemeDefault' => 'dark',
		] );
		$skin = $this->createSkinInstance();

		$attrs = $skin->getHtmlElementAttributes();

		$this->assertStringContainsString( 'skin-theme-clientpref-os', $attrs['class'] );
		$this->assertStringNotContainsString( 'skin-theme-clientpref-night', $attrs['class'] );
	}

	public function testHeaderPositionMobileDefault(): void {
		$skin = $this->createSkinInstance();

		$attrs = $skin->getHtmlElementAttributes();

		$this->assertStringContainsString( 'citizen-header-position-mobile-bottom', $attrs['class'] );
	}

	public function testHeaderPositionMobileTop(): void {
		$this->overrideConfigValues( [
			'CitizenHeaderPositionMobile' => 'top',
		] );
		$skin = $this->createSkinInstance();

		$attrs = $skin->getHtmlElementAttributes();

		$this->assertStringContainsString( 'citizen-header-position-mobile-top', $attrs['class'] );
	}

	public function testHeaderPositionMobileInvalidValue(): void {
		$this->overrideConfigValues( [
			'CitizenHeaderPositionMobile' => 'left',
		] );
		$skin = $this->createSkinInstance();

		$attrs = $skin->getHtmlElementAttributes();

		$this->assertStringContainsString( 'citizen-header-position-mobile-bottom', $attrs['class'] );
	}

	/**
	 * With no slices in resources/compat/, there is no HTML generation to mark —
	 * unmarked HTML always predates any compat gate.
	 *
	 * @covers \MediaWiki\Skins\Citizen\SkinCitizen::getHtmlElementAttributes
	 */
	public function testNoGenerationMarkerWithoutSlices(): void {
		if ( glob( CompatSlices::getBasePath() . '/resources/compat/*.less' ) ) {
			$this->markTestSkipped( 'compat slices are present, so a generation marker is expected' );
		}

		$skin = $this->createSkinInstance();

		$attrs = $skin->getHtmlElementAttributes();

		$this->assertArrayNotHasKey( CompatSlices::GENERATION_ATTRIBUTE, $attrs );
		$this->assertStringNotContainsString( 'citizen-html', $attrs['class'] );
	}

	/**
	 * Every slice version is listed, oldest first, in one attribute. A gate then names
	 * its own version — which lives in the same file as the gate — so expiring a slice
	 * cannot orphan one.
	 *
	 * @covers \MediaWiki\Skins\Citizen\SkinCitizen::getHtmlElementAttributes
	 * @covers \MediaWiki\Skins\Citizen\CompatSlices
	 */
	public function testGenerationMarkerListsEverySlice(): void {
		$this->primeSliceVersions( [ '3.15', '3.18', '3.22' ] );

		$attrs = $this->createSkinInstance()->getHtmlElementAttributes();

		// Spelled out, not read from the constant: gates in shipped slices are written
		// against this exact name, so renaming it is a breaking change, not a refactor.
		$this->assertSame( '3.15 3.18 3.22', $attrs['data-mw-citizen-html'] );
	}

	/**
	 * The stamp must never be gated on $wgCitizenCompat. Absence of the attribute is
	 * what tells a gate the HTML predates the framework; if a flag-off era produced
	 * unmarked HTML too, every gate would fire against those pages the moment an
	 * operator switched the flag on — which is exactly when they are reading it.
	 *
	 * @covers \MediaWiki\Skins\Citizen\SkinCitizen::getHtmlElementAttributes
	 */
	public function testGenerationMarkerIsStampedRegardlessOfCompatFlag(): void {
		$this->primeSliceVersions( [ '3.15', '3.18' ] );

		$markers = [];
		foreach ( [ false, true ] as $enabled ) {
			$this->overrideConfigValue( 'CitizenCompat', $enabled );
			$attrs = $this->createSkinInstance()->getHtmlElementAttributes();
			$markers[] = $attrs[CompatSlices::GENERATION_ATTRIBUTE] ?? null;
		}

		$this->assertSame( [ '3.15 3.18', '3.15 3.18' ], $markers );
	}

	/**
	 * The marker and the slices must be derived from one directory: a gate ships inside
	 * a slice the module serves and matches on the attribute the skin stamps. If the two
	 * base paths ever diverge, gates load with no marker to match (or the reverse) and
	 * every gate in the window breaks at once, silently.
	 *
	 * @covers \MediaWiki\Skins\Citizen\CompatSlices
	 * @covers \MediaWiki\Skins\Citizen\ResourceLoader\CitizenSkinModule
	 */
	public function testMarkerBasePathMatchesTheModuleServingSlices(): void {
		$module = $this->getServiceContainer()->getResourceLoader()
			->getModule( 'skins.citizen.styles' );
		$this->assertInstanceOf( CitizenSkinModule::class, $module );

		$moduleBasePath = TestingAccessWrapper::newFromObject( $module )->localBasePath;

		$this->assertSame(
			realpath( CompatSlices::getBasePath() ),
			realpath( $moduleBasePath ),
			'the marker is derived from a different directory than the one slices are served from'
		);
	}

	public function testCollapsibleSectionsBodyClass(): void {
		$title = Title::newFromText( 'CollapsibleSectionsTest' );
		RequestContext::resetMain();
		RequestContext::getMain()->setTitle( $title );

		$this->overrideConfigValues( [
			'CitizenEnableCollapsibleSections' => true,
		] );

		$skin = $this->createSkinInstance();

		$this->assertContains(
			'citizen-sections-enabled',
			$skin->getOptions()['bodyClasses']
		);
	}

	/**
	 * A Parsoid page with one section, as core renders it before any
	 * collapsible-sections wrapping.
	 */
	private const PARSOID_SECTION_HTML = '<div class="mw-parser-output">'
		. '<section data-mw-section-id="0"><p>Lead</p></section>'
		. '<section data-mw-section-id="1"><div class="mw-heading mw-heading2"><h2 id="Foo">Foo</h2></div>'
		. '<p>Bar</p></section></div>';

	/**
	 * @covers \MediaWiki\Skins\Citizen\SkinCitizen::getTemplateData
	 */
	public function testBodyContentIsLeftAloneWhenCoreWrappedTheSections(): void {
		$this->overrideConfigValue( 'CitizenEnableCollapsibleSections', true );
		$skin = $this->createSkinForRequest( Title::newFromText( 'SectionsWrapTest' ) );
		$out = $skin->getOutput();
		$out->addHTML( self::PARSOID_SECTION_HTML );
		$out->getMetadata()->setOutputFlag( ParserOutputFlags::COLLAPSIBLE_SECTIONS );

		$html = $skin->getTemplateData()['data-body-content']['html-body-content'];

		$this->assertStringContainsString( self::PARSOID_SECTION_HTML, $html );
		$this->assertStringNotContainsString( 'citizen-section-body', $html );
	}

	/**
	 * @covers \MediaWiki\Skins\Citizen\SkinCitizen::getTemplateData
	 */
	public function testBodyContentIsWrappedWhenCoreDidNotWrapTheSections(): void {
		$this->overrideConfigValue( 'CitizenEnableCollapsibleSections', true );
		$skin = $this->createSkinForRequest( Title::newFromText( 'SectionsWrapTest' ) );
		$skin->getOutput()->addHTML( self::PARSOID_SECTION_HTML );

		$html = $skin->getTemplateData()['data-body-content']['html-body-content'];

		$this->assertStringContainsString( '<div class="citizen-section-body"><p>Bar</p></div>', $html );
	}

	/**
	 * @covers \MediaWiki\Skins\Citizen\SkinCitizen::getTemplateData
	 */
	public function testPortletsWithoutCoreMessagesUseLocalizedLabels(): void {
		$skin = $this->createSkinForRequest( Title::newFromText( 'PortletLabelsTest' ) );

		$portlets = $skin->getTemplateData()['data-portlets'];

		$this->assertSame(
			$skin->msg( 'citizen-page-associated-pages' )->text(),
			$portlets['data-associated-pages']['label']
		);
		$this->assertSame(
			$skin->msg( 'citizen-preferences-section-appearance' )->text(),
			$portlets['data-user-interface-preferences']['label']
		);
	}

	/**
	 * Core gives page info items no label, so an item it adds without a matching
	 * citizen-page-info-* message renders an empty one.
	 *
	 * @covers \MediaWiki\Skins\Citizen\SkinCitizen::getTemplateData
	 * @covers \MediaWiki\Skins\Citizen\Components\CitizenComponentPageFooter
	 */
	public function testPageInfoItemsFromCoreHaveLabels(): void {
		// Extensions can add items of their own, which Citizen has no messages for.
		$this->clearHook( 'SkinAddFooterLinks' );
		$this->clearHook( 'SkinTemplateNavigation::Universal' );
		$skin = $this->createSkinForRequest( Title::newFromText( 'PageInfoLabelsTest' ) );
		$skin->getOutput()->getMetadata()->setOutputFlag( ParserOutputFlags::USE_PARSOID );

		$items = $skin->getTemplateData()['data-page-footer']['array-items'];

		$labels = array_column( $items, 'label', 'name' );
		$this->assertArrayHasKey( 'renderedwith', $labels );
		$this->assertNotContains( '', $labels );
	}

	/**
	 * @covers \MediaWiki\Skins\Citizen\SkinCitizen::getTemplateData
	 */
	public function testUserPageLinkIsOnlyInTheUserInfo(): void {
		$skin = $this->createSkinForRequest( Title::makeTitle( NS_MAIN, 'UserPageLinkTest' ) );
		RequestContext::getMain()->setUser( $this->getTestUser()->getUser() );
		// Core sets the logged-in state here, on its way to rendering the page
		TestingAccessWrapper::newFromObject( $skin )->setupTemplateContext();

		$data = $skin->getTemplateData();

		$this->assertStringContainsString(
			'pt-userpage-2',
			$data['data-user-info']['data-user-page']['html-items']
		);
		$this->assertStringContainsString( 'pt-mytalk', $data['data-portlets']['data-user-menu']['html-items'] );
		$this->assertStringNotContainsString( 'pt-userpage', $data['data-portlets']['data-user-menu']['html-items'] );
	}

	public static function providePreferencesSettings(): iterable {
		yield 'enabled' => [ true ];
		yield 'disabled' => [ false ];
	}

	/**
	 * @covers \MediaWiki\Skins\Citizen\SkinCitizen::getTemplateData
	 * @dataProvider providePreferencesSettings
	 */
	public function testHeaderHasThePreferencesButtonOnlyWithThePanel( bool $enabled ): void {
		$this->overrideConfigValue( 'CitizenEnablePreferences', $enabled );
		$skin = $this->createSkinForRequest( Title::makeTitle( NS_MAIN, 'PreferencesButtonTest' ) );
		$templateParser = TestingAccessWrapper::newFromObject( $skin )->getTemplateParser();

		$html = $templateParser->processTemplate( 'Header', $skin->getTemplateData() );

		$this->assertStringContainsString( 'citizen-userMenu', $html );
		$this->assertSame( $enabled, str_contains( $html, 'citizen-preferences' ) );
	}

	/**
	 * A skin rendering $title for $queryParams, with a last-modified timestamp on the
	 * output, so Last modified always has content: what the tests below observe is
	 * whether that flow panel is joined by anything that opens the column.
	 */
	private function createSkinForRequest( Title $title, array $queryParams = [] ): SkinCitizen {
		RequestContext::resetMain();
		$context = RequestContext::getMain();
		$context->setTitle( $title );
		$context->setRequest( new FauxRequest( $queryParams ) );
		// What core's last-modified component reads, and the only reason the
		// aside has a panel with content here.
		$context->getOutput()->getMetadata()->setRevisionTimestamp( '20240315100000' );

		// Through the factory so the skin carries its skin.json options (menus,
		// templates, messages), which getTemplateData() needs and a bare
		// constructor call does not supply.
		$skin = $this->getServiceContainer()->getSkinFactory()->makeSkin( 'citizen' );
		$this->assertInstanceOf( SkinCitizen::class, $skin );

		return $skin;
	}

	/**
	 * Gives the page an outline, so the sticky Contents panel has content.
	 */
	private function addOutline( SkinCitizen $skin ): void {
		$skin->getOutput()->setTOCData( new TOCData( new SectionMetadata(
			tocLevel: 1,
			hLevel: 2,
			line: 'History',
			number: '1',
			index: '1',
			anchor: 'History',
			linkAnchor: 'History'
		) ) );
	}

	/**
	 * Writes the declaration page. The test runner turns database messages off,
	 * which disables the MessageCache read the skin uses; production has them on.
	 */
	private function declarePanels( array $panels ): void {
		$this->overrideConfigValue( MainConfigNames::UseDatabaseMessages, true );
		$this->editPage( 'MediaWiki:Citizen-page-aside.json', json_encode( [ 'panels' => $panels ] ) );
	}

	/**
	 * @return string[] Ids of the panels in the aside's sticky zone
	 */
	private function stickyPanelIds( array $data ): array {
		return array_column( $data['data-page-aside']['array-sticky-panels'], 'panel-id' );
	}

	/**
	 * @return string[] The classes getTemplateData() added to the body, which
	 *   OutputPage only merges with the rest when it builds the head element.
	 */
	private function getAddedBodyClasses( SkinCitizen $skin ): array {
		return TestingAccessWrapper::newFromObject( $skin->getOutput() )->mAdditionalBodyClasses;
	}

	/**
	 * The main page is its own layout in Citizen, so it never opens a second column —
	 * not even for a panel that does have content.
	 *
	 * @covers \MediaWiki\Skins\Citizen\SkinCitizen::getTemplateData
	 */
	public function testAsideIsNotRenderedOnTheMainPageView(): void {
		$skin = $this->createSkinForRequest( Title::newMainPage() );
		$this->addOutline( $skin );

		$data = $skin->getTemplateData();

		$this->assertFalse( $data['aside-enabled'] );
		$this->assertNotContains( 'citizen-page-aside-enabled', $this->getAddedBodyClasses( $skin ) );
	}

	/**
	 * The counterpart of the gate above: the same panel content on an ordinary title
	 * still opens the page column.
	 *
	 * @covers \MediaWiki\Skins\Citizen\SkinCitizen::getTemplateData
	 */
	public function testAsideIsRenderedOnAnOrdinaryPageWithAnOutline(): void {
		$skin = $this->createSkinForRequest( Title::newFromText( 'PageAsideGateTest' ) );
		$this->addOutline( $skin );

		$data = $skin->getTemplateData();

		$this->assertTrue( $data['aside-enabled'] );
		$this->assertContains( 'citizen-page-aside-enabled', $this->getAddedBodyClasses( $skin ) );
	}

	/**
	 * The gate keys on the main page *view*, the same scope the main-page layout
	 * itself uses; history and the other actions are ordinary pages.
	 *
	 * @covers \MediaWiki\Skins\Citizen\SkinCitizen::getTemplateData
	 */
	public function testAsideIsRenderedOnANonViewActionOfTheMainPage(): void {
		$skin = $this->createSkinForRequest( Title::newMainPage(), [ 'action' => 'history' ] );
		$this->addOutline( $skin );

		$data = $skin->getTemplateData();

		$this->assertTrue( $data['aside-enabled'] );
	}

	/**
	 * @covers \MediaWiki\Skins\Citizen\SkinCitizen::getTemplateData
	 */
	public function testBackToTopLinkIsRenderedWithoutAnOutline(): void {
		$skin = $this->createSkinForRequest( Title::newFromText( 'BackToTopTest' ) );

		$data = $skin->getTemplateData();

		$this->assertTrue( $data['data-dock']['has-back-to-top'] );
	}

	/**
	 * The table of contents carries its own link back to the top.
	 *
	 * @covers \MediaWiki\Skins\Citizen\SkinCitizen::getTemplateData
	 */
	public function testBackToTopLinkIsNotRenderedWithAnOutline(): void {
		$skin = $this->createSkinForRequest( Title::newFromText( 'BackToTopTest' ) );
		$this->addOutline( $skin );

		$data = $skin->getTemplateData();

		$this->assertFalse( $data['data-dock']['has-back-to-top'] );
	}

	/**
	 * @covers \MediaWiki\Skins\Citizen\SkinCitizen::getTemplateData
	 */
	public function testBackToTopLinkIsNotRenderedOnTheMainPageView(): void {
		$skin = $this->createSkinForRequest( Title::newMainPage() );

		$data = $skin->getTemplateData();

		$this->assertFalse( $data['data-dock']['has-back-to-top'] );
	}

	/**
	 * @covers \MediaWiki\Skins\Citizen\SkinCitizen::getTemplateData
	 */
	public function testBackToTopLinkIsNotRenderedOnTheEditForm(): void {
		$skin = $this->createSkinForRequest( Title::newFromText( 'BackToTopTest' ), [ 'action' => 'edit' ] );

		$data = $skin->getTemplateData();

		$this->assertFalse( $data['data-dock']['has-back-to-top'] );
	}

	/**
	 * Last modified has content on almost every page, and a column of flow panels
	 * is blank below the first screen, so it does not open the column on its own.
	 *
	 * @covers \MediaWiki\Skins\Citizen\SkinCitizen::getTemplateData
	 */
	public function testATimestampAloneDoesNotOpenTheAside(): void {
		$skin = $this->createSkinForRequest( Title::newFromText( 'PageAsideGateTest' ) );

		$data = $skin->getTemplateData();

		$this->assertFalse( $data['aside-enabled'] );
		$this->assertNotContains( 'citizen-page-aside-enabled', $this->getAddedBodyClasses( $skin ) );
	}

	/**
	 * @covers \MediaWiki\Skins\Citizen\SkinCitizen::getTemplateData
	 */
	public function testADeclaredStickyPanelOpensTheAsideWhereItsModuleLoads(): void {
		$this->declarePanels( [
			'mygadget-notes' => [ 'module' => 'site', 'label' => 'Notes', 'placement' => 'sticky' ],
		] );
		$skin = $this->createSkinForRequest( Title::newFromText( 'PageAsideGateTest' ) );
		$skin->getOutput()->addModules( 'site' );

		$data = $skin->getTemplateData();

		$this->assertTrue( $data['aside-enabled'] );
		$this->assertSame( [ 'mygadget-notes' ], $this->stickyPanelIds( $data ) );
		// The module fills the panel; the outline's script has nothing to do here.
		$this->assertNotContains( 'skins.citizen.toc', $skin->getOutput()->getModules() );
	}

	/**
	 * @covers \MediaWiki\Skins\Citizen\SkinCitizen::getTemplateData
	 */
	public function testADeclaredPanelIsAbsentWhereItsModuleDoesNotLoad(): void {
		$this->declarePanels( [
			'mygadget-notes' => [ 'module' => 'site', 'label' => 'Notes', 'placement' => 'sticky' ],
		] );
		$skin = $this->createSkinForRequest( Title::newFromText( 'PageAsideGateTest' ) );
		$this->addOutline( $skin );

		$data = $skin->getTemplateData();

		$this->assertSame( [ 'toc' ], $this->stickyPanelIds( $data ) );
	}

	/**
	 * Restricted special pages and safemode keep site scripts off the page after
	 * Gadgets has queued them, so a frame there would never be filled.
	 *
	 * @covers \MediaWiki\Skins\Citizen\SkinCitizen::getTemplateData
	 */
	public function testADeclaredPanelIsAbsentWhereThePageDisallowsItsModule(): void {
		$this->declarePanels( [
			'mygadget-notes' => [ 'module' => 'site', 'label' => 'Notes', 'placement' => 'sticky' ],
		] );
		$skin = $this->createSkinForRequest( Title::newFromText( 'PageAsideGateTest' ) );
		$out = $skin->getOutput();
		$out->addModules( 'site' );
		$out->reduceAllowedModules( Module::TYPE_SCRIPTS, Module::ORIGIN_CORE_INDIVIDUAL );

		$data = $skin->getTemplateData();

		$this->assertFalse( $data['aside-enabled'] );
		$this->assertSame( [], $this->stickyPanelIds( $data ) );
	}

	/**
	 * @covers \MediaWiki\Skins\Citizen\SkinCitizen::getTemplateData
	 */
	public function testTheMainPageViewDoesNotReadDeclarations(): void {
		$this->declarePanels( [
			'mygadget-notes' => [ 'module' => 'site', 'label' => 'Notes', 'placement' => 'sticky' ],
		] );
		$skin = $this->createSkinForRequest( Title::newMainPage() );
		$skin->getOutput()->addModules( 'site' );

		$data = $skin->getTemplateData();

		$this->assertSame( [], $this->stickyPanelIds( $data ) );
	}

	/**
	 * @covers \MediaWiki\Skins\Citizen\SkinCitizen::getTemplateData
	 */
	public function testADeclaredFlowPanelDoesNotOpenTheAsideOnItsOwn(): void {
		$this->declarePanels( [
			'mygadget-notes' => [ 'module' => 'site', 'label' => 'Notes' ],
		] );
		$skin = $this->createSkinForRequest( Title::newFromText( 'PageAsideGateTest' ) );
		$skin->getOutput()->addModules( 'site' );

		$data = $skin->getTemplateData();

		$this->assertFalse( $data['aside-enabled'] );
		$this->assertContains(
			'mygadget-notes',
			array_column( $data['data-page-aside']['array-flow-panels'], 'panel-id' )
		);
	}

	public function testSiteColumnMenuSectionsTakeTheSidebarMenusPlaces(): void {
		// The test runner turns database messages off, as declarePanels() notes
		$this->overrideConfigValue( MainConfigNames::UseDatabaseMessages, true );
		$this->editPage( 'MediaWiki:Citizen-site-column.json', json_encode( [ 'menu' => [
			[ 'id' => 'guides', 'label' => 'Guides', 'items' => [ [ 'label' => 'Example', 'link' => 'Example' ] ] ],
		] ] ) );
		$skin = $this->createSkinForRequest( Title::newMainPage() );

		$sidebar = $skin->buildSidebar();
		$menu = $skin->getTemplateData()['data-main-menu'];

		$this->assertArrayHasKey( 'guides', $sidebar );
		$this->assertArrayNotHasKey( 'navigation', $sidebar );
		$this->assertSame( 'p-guides', $menu['data-portlets-first']['id'] );
		$this->assertSame( [ 'Example' ], array_column( $menu['data-portlets-first']['array-tree-items'], 'text' ) );
	}

	public function testSiteColumnMenuMarksThePageBeingViewed(): void {
		$this->overrideConfigValue( MainConfigNames::UseDatabaseMessages, true );
		$this->editPage( 'MediaWiki:Citizen-site-column.json', json_encode( [ 'menu' => [
			[ 'label' => 'Guides', 'items' => [
				[ 'label' => 'Here', 'link' => 'Menu current page' ],
				[ 'label' => 'There', 'link' => 'Elsewhere' ],
			] ],
		] ] ) );
		$skin = $this->createSkinForRequest( Title::newFromText( 'Menu current page' ) );

		$items = $skin->getTemplateData()['data-main-menu']['data-portlets-first']['array-tree-items'];

		$current = array_map(
			static fn ( array $item ): bool => in_array(
				[ 'key' => 'aria-current', 'value' => 'page' ],
				$item['data-link']['array-attributes'],
				true
			),
			$items
		);
		$this->assertSame( [ true, false ], $current );
	}

	public function testSiteColumnMenuSectionsFollowThePagePastTheSidebarCache(): void {
		$this->overrideConfigValues( [
			MainConfigNames::UseDatabaseMessages => true,
			MainConfigNames::EnableSidebarCache => true,
		] );
		$this->setService( 'MainWANObjectCache', new WANObjectCache( [ 'cache' => new HashBagOStuff() ] ) );
		$menu = [ [ 'id' => 'guides', 'label' => 'Guides', 'items' => [ [ 'label' => 'A', 'link' => 'A' ] ] ] ];
		$this->editPage( 'MediaWiki:Citizen-site-column.json', json_encode( [ 'menu' => $menu ] ) );
		// Caches the sidebar for a language whose cache an edit in the content language leaves alone
		$this->createSkinForRequest( Title::newMainPage(), [ 'uselang' => 'de' ] )->buildSidebar();
		$menu[] = [ 'id' => 'community', 'label' => 'Community', 'items' => [ [ 'label' => 'B', 'link' => 'B' ] ] ];
		$this->editPage( 'MediaWiki:Citizen-site-column.json', json_encode( [ 'menu' => $menu ] ) );

		$sidebar = $this->createSkinForRequest( Title::newMainPage(), [ 'uselang' => 'de' ] )->buildSidebar();

		$this->assertSame( [ 'guides', 'community' ], array_slice( array_keys( $sidebar ), 0, 2 ) );
	}

	public function testSidebarKeepsItsMenusWithoutASiteColumnMenu(): void {
		$skin = $this->createSkinForRequest( Title::newMainPage() );

		$sidebar = $skin->buildSidebar();

		$this->assertArrayHasKey( 'navigation', $sidebar );
	}

	public static function provideSidebarsWithAToolbox(): iterable {
		$menus = "* navigation\n** mainpage|mainpage\n* help\n** helppage|help";
		yield 'last, where core adds it' => [ $menus, [ 'p-navigation', 'p-help' ] ];
		yield 'first' => [ "* TOOLBOX\n$menus", [ 'p-navigation', 'p-help' ] ];
		yield 'in an empty sidebar' => [ '', [] ];
	}

	/**
	 * @dataProvider provideSidebarsWithAToolbox
	 */
	public function testToolboxIsInThePageToolsWhereverTheSidebarHasIt( string $sidebar, array $mainMenuIds ): void {
		$this->overrideConfigValue( MainConfigNames::UseDatabaseMessages, true );
		$this->editPage( 'MediaWiki:Sidebar', $sidebar );
		$skin = $this->createSkinForRequest( Title::newFromText( 'Toolbox test' ) );

		$data = $skin->getTemplateData();

		$mainMenu = $data['data-main-menu'];
		$this->assertSame( [ 'p-tb' ], array_column( $data['data-page-tools']['data-article-tools'], 'id' ) );
		$this->assertSame(
			$mainMenuIds,
			array_column( [ $mainMenu['data-portlets-first'] ?? [], ...$mainMenu['array-portlets-rest'] ], 'id' )
		);
	}

	public static function provideSiteColumnMenuIcons(): iterable {
		yield 'an item with an icon' => [ [ 'icon' => 'home' ], true ];
		yield 'no item with an icon' => [ [], false ];
	}

	/**
	 * @dataProvider provideSiteColumnMenuIcons
	 */
	public function testSiteColumnMenuIconStylesLoadOnlyForAMenuWithIcons( array $icon, bool $expected ): void {
		$this->overrideConfigValue( MainConfigNames::UseDatabaseMessages, true );
		$this->editPage( 'MediaWiki:Citizen-site-column.json', json_encode( [ 'menu' => [
			[ 'label' => 'Guides', 'items' => [ [ 'label' => 'Example', 'link' => 'Example' ] + $icon ] ],
		] ] ) );
		$skin = $this->createSkinForRequest( Title::newMainPage() );

		$skin->getTemplateData();

		$this->assertSame(
			$expected,
			in_array( 'skins.citizen.menuIcons', $skin->getOutput()->getModuleStyles(), true )
		);
	}
}
