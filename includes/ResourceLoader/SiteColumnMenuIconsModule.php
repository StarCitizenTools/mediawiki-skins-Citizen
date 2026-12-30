<?php

declare( strict_types=1 );

namespace MediaWiki\Skins\Citizen\ResourceLoader;

use MediaWiki\MediaWikiServices;
use MediaWiki\ResourceLoader\Context;
use MediaWiki\ResourceLoader\Module;
use MediaWiki\Skins\Citizen\Menu\SiteColumnMenu;
use MediaWiki\Skins\Citizen\OnWikiIconResolver;

/**
 * The icons of the menu in MediaWiki:Citizen-site-column.json.
 *
 * The menu's markup names each icon by the class SiteColumnMenu makes from
 * its sources. This stylesheet gives each class the image those sources
 * resolve to for the request's language and direction, so icons it cannot
 * resolve draw nothing. Codex icons and pasted SVGs are inlined; uploads
 * load by URL.
 *
 * Its rules set nothing but escaped images, so it keeps the default origin
 * and loads where site styles are barred, such as the login page, where the
 * menu keeps its icons.
 *
 * @internal
 */
final class SiteColumnMenuIconsModule extends Module {

	/** @inheritDoc */
	public function getType(): string {
		return self::LOAD_STYLES;
	}

	/**
	 * Requested with the wiki's own styles, which change on an edit too, so
	 * a menu edit does not make readers fetch the skin's styles again.
	 *
	 * @inheritDoc
	 */
	public function getGroup(): string {
		return self::GROUP_SITE;
	}

	/**
	 * Nothing cheaper than the stylesheet tells when an icon changes: the
	 * page's revision is not at hand, and Codex's drawings change with
	 * MediaWiki. Building it costs a cached page read, plus one read of
	 * Codex's icons when the menu names one.
	 *
	 * @inheritDoc
	 */
	public function enableModuleContentVersion(): bool {
		return true;
	}

	/**
	 * Each image is set once, as a custom property both mask properties read,
	 * so a data URI is not sent twice.
	 *
	 * @inheritDoc
	 */
	public function getStyles( Context $context ): array {
		// Startup builds this for every skin, and only Citizen draws the menu
		if ( $context->getSkin() !== 'citizen' ) {
			return [];
		}
		$sections = SiteColumnMenu::readSections( $context, $this->getConfig() );
		if ( $sections === null ) {
			return [];
		}
		$services = MediaWikiServices::getInstance();

		$resolver = new OnWikiIconResolver(
			$services->getTitleFactory(),
			$this->getConfig(),
			$context->getLanguage(),
			$context->getDirection()
		);
		$rules = [];
		foreach ( SiteColumnMenu::getIcons( $sections ) as $class => $icon ) {
			$image = $resolver->resolve( $icon );
			if ( $image !== null ) {
				$rules[] = ".$class::before{content:\"\";--citizen-menu-icon:$image}";
			}
		}
		return $rules === [] ? [] : [ 'all' => implode( "\n", $rules ) ];
	}
}
