<?php

declare( strict_types=1 );

namespace MediaWiki\Skins\Citizen\Menu;

/**
 * The page actions that a toolbar can stand in for
 *
 * The dock and the sticky header repeat page actions where the originals are
 * out of reach. Both take them from here, so they offer what the page has, in
 * the page's order, and each only decides which to show and how they look.
 *
 * An action is an array of:
 * - id: id of the original
 * - target: selector of the control that a click is passed on to
 * - icon, text
 * - href, class: the original link's own, empty for a button
 * - is-selected: whether the original is the tab the reader is on
 */
class PageActions {

	public const SHARE = 'share';
	public const VIEW = 'view';
	/** The way back to the page from its talk page */
	public const SUBJECT = 'subject';
	public const HISTORY = 'history';
	/** Every editor, in the order $wgVisualEditorTabPosition gave them */
	public const EDIT = 'edit';
	public const VIEW_SOURCE = 'viewsource';
	public const ADD_SECTION = 'addsection';
	public const TALK = 'talk';

	private const TAB_IDS = [
		self::VIEW => [ 'ca-view' ],
		self::HISTORY => [ 'ca-history' ],
		self::EDIT => [ 'ca-ve-edit', 'ca-edit' ],
		self::VIEW_SOURCE => [ 'ca-viewsource' ],
		self::ADD_SECTION => [ 'ca-addsection' ],
		self::TALK => [ 'ca-talk' ],
	];

	/**
	 * @param array $pageTools Template data of CitizenComponentPageTools
	 * @param array[] $tabs Items of the views and associated pages menus
	 */
	public function __construct(
		private readonly array $pageTools,
		private readonly array $tabs
	) {
	}

	/**
	 * The actions of one kind that this page has
	 *
	 * @param string $kind One of the constants of this class
	 * @return array[]
	 */
	public function get( string $kind ): array {
		if ( $kind === self::SHARE ) {
			return $this->pageTools['is-sharable'] ? [ [
				'id' => 'citizen-share',
				'target' => '#citizen-share',
				'icon' => 'share',
				'text' => $this->pageTools['msg-citizen-share'],
				'href' => '',
				'class' => '',
				'is-selected' => false,
			] ] : [];
		}
		// The tabs are not rendered, so there is nothing to stand in for
		if ( !$this->pageTools['is-visible'] ) {
			return [];
		}
		if ( $kind === self::SUBJECT ) {
			return $this->getSubject();
		}

		$actions = [];
		foreach ( $this->tabs as $tab ) {
			if ( in_array( $tab['id'] ?? '', self::TAB_IDS[$kind], true ) && isset( $tab['array-links'][0] ) ) {
				$actions[] = $this->fromTab( $tab );
			}
		}
		return $actions;
	}

	/**
	 * The tab's id depends on the namespace
	 *
	 * @return array[]
	 */
	private function getSubject(): array {
		foreach ( $this->tabs as $tab ) {
			if ( str_starts_with( $tab['id'] ?? '', 'ca-nstab-' ) && isset( $tab['array-links'][0] ) ) {
				$action = $this->fromTab( $tab );
				if ( !$action['is-selected'] ) {
					// The tab's own icon is an arrow back on some pages
					return [ [ 'icon' => 'article' ] + $action ];
				}
			}
		}
		return [];
	}

	private function fromTab( array $tab ): array {
		$link = $tab['array-links'][0];
		$attributes = array_column( $link['array-attributes'] ?? [], 'value', 'key' );

		return [
			'id' => $tab['id'],
			// The id can hold the name of a custom namespace, with any character in it
			'target' => "[id='" . addcslashes( $tab['id'], "'\\" ) . "'] > a",
			'icon' => $link['icon'] ?? '',
			'text' => $link['text'] ?? '',
			'href' => $attributes['href'] ?? '',
			'class' => $attributes['class'] ?? '',
			'is-selected' => in_array( 'selected', explode( ' ', $tab['class'] ?? '' ), true ),
		];
	}
}
