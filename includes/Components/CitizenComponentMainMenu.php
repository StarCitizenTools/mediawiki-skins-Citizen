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

	/**
	 * @param array $sidebarData
	 * @param MessageLocalizer $localizer
	 * @param array<string, array{label: string, items: list<array>}> $menuSections Sections from
	 *   SiteColumnMenu::getSections(), by sidebar menu key
	 */
	public function __construct(
		private readonly array $sidebarData,
		private readonly MessageLocalizer $localizer,
		private readonly array $menuSections
	) {
	}

	public function getTemplateData(): array {
		// By the id core gives the sidebar menu that holds each one's place
		$sections = [];
		foreach ( $this->menuSections as $key => $section ) {
			$sections[Sanitizer::escapeIdForAttribute( "p-$key" )] = $section;
		}
		return [
			'data-portlets-first' => $this->getMenuData( $this->sidebarData['data-portlets-first'], $sections ),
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
		$link = $item['link'] === null ? false : [
			'text' => $isBranch ?
				$this->localizer->msg( 'citizen-site-column-menu-overview' )->text() :
				$item['label'],
			'icon' => false,
			'array-attributes' => $this->getLinkAttributes( $item ),
		];

		return [
			'item-id' => $item['id'] === null ? false : Sanitizer::escapeIdForAttribute( 'n-' . $item['id'] ),
			'text' => $item['label'],
			'is-branch' => $isBranch,
			'data-link' => $isBranch ? false : $link,
			'data-overview' => $isBranch ? $link : false,
			'array-items' => array_map(
				fn ( array $child ): array => $this->getItemData( $child ),
				$item['items']
			),
		];
	}

	/**
	 * An item with an `id` takes the tooltip and access key core gives that
	 * id, as a MediaWiki:Sidebar item does.
	 *
	 * @return list<array{key: string, value: string}>
	 */
	private function getLinkAttributes( array $item ): array {
		$attributes = $item['link'];
		if ( $item['id'] !== null ) {
			$attributes += array_filter(
				Linker::tooltipAndAccesskeyAttribs( 'n-' . $item['id'], [], null, $this->localizer ),
				static fn ( $value ): bool => is_string( $value ) && $value !== ''
			);
		}

		$list = [];
		foreach ( $attributes as $key => $value ) {
			$list[] = [ 'key' => $key, 'value' => $value ];
		}
		return $list;
	}
}
