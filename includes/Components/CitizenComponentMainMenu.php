<?php

declare( strict_types=1 );

namespace MediaWiki\Skins\Citizen\Components;

use MediaWiki\Language\MessageLocalizer;
use MediaWiki\Linker\Linker;
use MediaWiki\Parser\Sanitizer;

/**
 * CitizenComponentMainMenu component
 *
 * Sections from MediaWiki:Citizen-site-column.json arrive as empty sidebar
 * menus under their keys (see SkinCitizen::addToSidebar()). Each is drawn from
 * its section, followed by any items that hooks added to the menu, such as
 * the upload link.
 */
class CitizenComponentMainMenu implements CitizenComponent {

	private const ICON_CLASS = 'citizen-menu__icon';

	/**
	 * @param array $sidebarData
	 * @param MessageLocalizer $localizer
	 * @param array<string, array{label: string, items: list<array>}> $menuSections Sections from
	 *   SiteColumnMenu::getSections(), by sidebar menu key
	 * @param string $currentPage The page being viewed, by prefixed DB key
	 */
	public function __construct(
		private readonly array $sidebarData,
		private readonly MessageLocalizer $localizer,
		private readonly array $menuSections,
		private readonly string $currentPage
	) {
	}

	public function getTemplateData(): array {
		// By the id core gives the sidebar menu that holds each one's place
		$sections = [];
		foreach ( $this->menuSections as $key => $section ) {
			$sections[Sanitizer::escapeIdForAttribute( "p-$key" )] = $section;
		}
		$first = $this->sidebarData['data-portlets-first'];
		return [
			// None when the sidebar only had the toolbox, which is in the page tools
			'data-portlets-first' => $first === null ? null : $this->getMenuData( $first, $sections ),
			'array-portlets-rest' => array_map(
				fn ( array $data ): array => $this->getMenuData( $data, $sections ),
				$this->sidebarData[ 'array-portlets-rest' ]
			)
		];
	}

	/**
	 * @param array $portlet
	 * @param array<string, array{label: string, items: list<array>}> $sections By portlet id
	 */
	private function getMenuData( array $portlet, array $sections ): array {
		$section = $sections[$portlet['id'] ?? ''] ?? null;
		if ( $section !== null ) {
			$portlet = [
				// Core's template engine counts an empty string as true
				'label' => $section['label'] === '' ? false : $section['label'],
				'class' => str_replace( ' emptyPortlet', '', $portlet['class'] ?? '' ),
				'array-tree-items' => array_map(
					fn ( array $item ): array => $this->getItemData( $item ),
					$section['items']
				),
			] + $portlet;
		}
		return ( new CitizenComponentMenu( $portlet ) )->getTemplateData();
	}

	/**
	 * Every key is set on every item, because Mustache looks a missing key up
	 * in the enclosing item and a nested item would take its parent's values.
	 * Absent values are false, which core's template engine treats as empty
	 * where it treats an empty string as set.
	 */
	private function getItemData( array $item ): array {
		$isBranch = $item['items'] !== [];
		// SiteColumnMenuIconsModule draws the icon before the element with these classes
		$iconClass = $item['icon'] === null ? null : self::ICON_CLASS . ' ' . $item['icon']['class'];
		$hasLink = $item['link'] !== null;

		return [
			'item-id' => $item['id'] === null ? false : Sanitizer::escapeIdForAttribute( 'n-' . $item['id'] ),
			'text' => $item['label'],
			'icon-class' => $iconClass ?? false,
			'is-branch' => $isBranch,
			'holds-current-page' => $isBranch && $this->holdsCurrentPage( $item ),
			'data-link' => !$isBranch && $hasLink ? $this->getLinkData( $item, $item['label'], $iconClass ) : false,
			'data-overview' => $isBranch && $hasLink ? $this->getLinkData(
				$item,
				$this->localizer->msg( 'citizen-site-column-menu-overview' )->text(),
				null
			) : false,
			'array-items' => array_map(
				fn ( array $child ): array => $this->getItemData( $child ),
				$item['items']
			),
		];
	}

	/**
	 * Matches the page whatever the action, so its history or edit form still
	 * shows where it sits in the menu.
	 */
	private function isCurrentPage( array $item ): bool {
		return $item['page'] === $this->currentPage;
	}

	private function holdsCurrentPage( array $item ): bool {
		if ( $this->isCurrentPage( $item ) ) {
			return true;
		}
		foreach ( $item['items'] as $child ) {
			if ( $this->holdsCurrentPage( $child ) ) {
				return true;
			}
		}
		return false;
	}

	/**
	 * An item with an `id` takes the tooltip and access key core gives that
	 * id, as a MediaWiki:Sidebar item does.
	 */
	private function getLinkData( array $item, string $text, ?string $class ): array {
		$attributes = $item['link'];
		if ( $item['id'] !== null ) {
			$attributes += array_filter(
				Linker::tooltipAndAccesskeyAttribs( 'n-' . $item['id'], [], null, $this->localizer ),
				static fn ( $value ): bool => is_string( $value ) && $value !== ''
			);
		}
		if ( $class !== null ) {
			$attributes['class'] = $class;
		}
		if ( $this->isCurrentPage( $item ) ) {
			$attributes['aria-current'] = 'page';
		}

		$list = [];
		foreach ( $attributes as $key => $value ) {
			$list[] = [ 'key' => $key, 'value' => $value ];
		}
		return [ 'text' => $text, 'icon' => false, 'array-attributes' => $list ];
	}
}
