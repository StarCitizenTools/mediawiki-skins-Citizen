<?php

declare( strict_types=1 );

namespace MediaWiki\Skins\Citizen\Menu;

use MediaWiki\Config\Config;
use MediaWiki\Language\MessageLocalizer;
use MediaWiki\Linker\LinkRenderer;
use MediaWiki\MainConfigNames;
use MediaWiki\Skins\Citizen\Components\CitizenAsidePanelDeclared;
use MediaWiki\Title\TitleFactory;
use MediaWiki\Utils\UrlUtils;

/**
 * The main menu a wiki declares under `menu` in MediaWiki:Citizen-site-column.json,
 * which takes the place of MediaWiki:Sidebar's menus.
 *
 * Each section is keyed the way MediaWiki:Sidebar keys a menu, so the hooks
 * and settings that find a sidebar menu by name find a section too. Labels
 * and links are taken as typed; only `labelMsg` looks up a message, so a
 * menu costs no message lookups a wiki didn't ask for.
 *
 * @internal
 */
final class SiteColumnMenu {

	/** Page under the MediaWiki namespace holding the declaration. */
	public const PAGE_NAME = 'Citizen-site-column.json';

	/**
	 * Sidebar keys core keeps for its own menus. A section under one would not
	 * be drawn, or would take the id of a menu core draws elsewhere: core
	 * treats the upper-case keys as placeholders, gives `actions` and
	 * `user-menu` the ids of `cactions` and `personal`, and gives keys
	 * starting with `footer` no `p-` prefix.
	 */
	private const RESERVED_KEYS = [
		'SEARCH', 'TOOLBOX', 'LANGUAGES', 'tb', 'lang', 'actions', 'cactions', 'user-menu', 'personal',
		'namespaces', 'views', 'variants', 'associated-pages', 'notifications', 'user-interface-preferences',
		'user-page',
	];

	/** How deep items nest below a section. Deeper items are drawn at this depth. */
	private const MAX_DEPTH = 3;

	public function __construct(
		private readonly array $config,
		private readonly MessageLocalizer $localizer,
		private readonly TitleFactory $titleFactory,
		private readonly UrlUtils $urlUtils,
		private readonly LinkRenderer $linkRenderer,
		private readonly Config $mainConfig
	) {
	}

	/**
	 * A section or item with an invalid field is skipped, and the others
	 * still apply. Sections that share a key are merged, as MediaWiki:Sidebar
	 * merges repeated headings.
	 *
	 * @return ?array<string, array{label: string, items: list<array>}> Sections by
	 *   sidebar menu key, or null when the page declares no usable menu
	 */
	public function getSections(): ?array {
		$entries = $this->config['menu'] ?? null;
		if ( !is_array( $entries ) || !array_is_list( $entries ) ) {
			return null;
		}

		$sections = [];
		foreach ( $entries as $index => $entry ) {
			$section = is_array( $entry ) ? $this->parseSection( $entry, $index ) : null;
			if ( $section === null ) {
				continue;
			}
			[ $key, $label, $items ] = $section;
			if ( isset( $sections[$key] ) ) {
				$sections[$key]['items'] = array_merge( $sections[$key]['items'], $items );
			} else {
				$sections[$key] = [ 'label' => $label, 'items' => $items ];
			}
		}
		return $sections === [] ? null : $sections;
	}

	/**
	 * A section without a label is drawn without a heading. Its key is its
	 * `id`, else its label's message key or text, the way MediaWiki:Sidebar
	 * keys a heading. Without either, or when core keeps that key for one of
	 * its own menus, the key is made from the section's position.
	 *
	 * @return ?array{0: string, 1: string, 2: list<array>} Key, label and items
	 */
	private function parseSection( array $entry, int $index ): ?array {
		$id = $this->getId( $entry );
		$labelMsg = self::getString( $entry, 'labelMsg' );
		$label = self::getString( $entry, 'label' );
		$entries = $entry['items'] ?? null;
		if ( $id === false || $labelMsg === false || $label === false ||
			!is_array( $entries ) || !array_is_list( $entries )
		) {
			return null;
		}

		$items = $this->parseItems( $entries, 1 );
		if ( $items === [] ) {
			return null;
		}

		$key = $id ?? $labelMsg ?? $label;
		if ( $key === null || in_array( $key, self::RESERVED_KEYS, true ) ||
			str_starts_with( $key, 'footer' )
		) {
			$key = "citizen-site-column-section-$index";
		}
		$text = $labelMsg !== null ? $this->localizer->msg( $labelMsg )->text() : $label ?? '';
		return [ $key, $text, $items ];
	}

	/**
	 * @return list<array>
	 */
	private function parseItems( array $entries, int $depth ): array {
		$items = [];
		foreach ( $entries as $entry ) {
			if ( is_array( $entry ) ) {
				array_push( $items, ...$this->parseItem( $entry, $depth ) );
			}
		}
		return $items;
	}

	/**
	 * An item with children needs no link, and without one it only groups
	 * them. Children below the deepest level are drawn as the item's
	 * siblings, so no link is lost.
	 *
	 * @return list<array> The item, followed by its children when they are too deep to nest
	 */
	private function parseItem( array $entry, int $depth ): array {
		$id = $this->getId( $entry );
		$labelMsg = self::getString( $entry, 'labelMsg' );
		$label = self::getString( $entry, 'label' );
		$linkText = self::getString( $entry, 'link' );
		$entries = $entry['items'] ?? [];
		if ( $id === false || $labelMsg === false || $label === false || $linkText === false ||
			( $labelMsg ?? $label ) === null || !is_array( $entries ) || !array_is_list( $entries )
		) {
			return [];
		}

		$link = null;
		if ( $linkText !== null ) {
			$link = $this->resolveLink( $linkText );
			if ( $link === null ) {
				return [];
			}
		}

		$children = $this->parseItems( $entries, $depth + 1 );
		$isDeepest = $depth >= self::MAX_DEPTH;
		if ( $link === null && ( $isDeepest || $children === [] ) ) {
			return $children;
		}

		$item = [
			'id' => $id,
			'label' => $labelMsg !== null ? $this->localizer->msg( $labelMsg )->text() : $label,
			'link' => $link,
			'items' => $isDeepest ? [] : $children,
		];
		return $isDeepest ? [ $item, ...$children ] : [ $item ];
	}

	/**
	 * Resolves a link the way MediaWiki:Sidebar does, minus its message
	 * lookups: a URL with a protocol the wiki allows, else a page title.
	 *
	 * @return ?array<string, string> Link attributes, or null for a link that resolves to nothing
	 */
	private function resolveLink( string $link ): ?array {
		if ( preg_match( '/^(?i:' . $this->urlUtils->validProtocols() . ')/', $link ) ) {
			$attributes = [ 'href' => $link ];
			$rel = $this->linkRenderer->getExternalLinkRel( $link );
			if ( $rel !== null ) {
				$attributes['rel'] = $rel;
			}
			$target = $this->mainConfig->get( MainConfigNames::ExternalLinkTarget );
			if ( $target ) {
				$attributes['target'] = $target;
			}
			return $attributes;
		}

		$title = $this->titleFactory->newFromText( $link );
		return $title ? [ 'href' => $title->fixSpecialName()->getLinkURL() ] : null;
	}

	/**
	 * @return string|false|null The id, false for one that breaks the pattern, null when absent
	 */
	private function getId( array $entry ): string|false|null {
		$id = self::getString( $entry, 'id' );
		return is_string( $id ) && preg_match( CitizenAsidePanelDeclared::ID_PATTERN, $id ) !== 1 ? false : $id;
	}

	/**
	 * @return string|false|null The trimmed value, false for a value that isn't a
	 *   string, null when absent or blank
	 */
	private static function getString( array $entry, string $key ): string|false|null {
		if ( !array_key_exists( $key, $entry ) ) {
			return null;
		}
		$value = $entry[$key];
		if ( !is_string( $value ) ) {
			return false;
		}
		$value = trim( $value );
		return $value === '' ? null : $value;
	}
}
