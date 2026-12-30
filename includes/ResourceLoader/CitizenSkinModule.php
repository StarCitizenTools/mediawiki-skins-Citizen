<?php

declare( strict_types=1 );

namespace MediaWiki\Skins\Citizen\ResourceLoader;

use MediaWiki\ResourceLoader\Context;
use MediaWiki\ResourceLoader\SkinModule;
use MediaWiki\Skins\Citizen\CompatSlices;

/**
 * The module behind skins.citizen.styles. Passes the configuration that the
 * styles depend on to LESS, and splices in cache-compat slices while
 * $wgCitizenCompat is enabled. Slices ride the EXISTING module name because
 * old cached HTML only references module names that existed when it was
 * generated — a new module could never reach stale pages render-blocking.
 *
 * @see resources/compat/README.md
 */
class CitizenSkinModule extends SkinModule {

	/**
	 * @return string[] slice paths relative to the skin directory, oldest first
	 */
	private function getCompatStyleFiles(): array {
		if ( !$this->getConfig()->get( 'CitizenCompat' ) ) {
			return [];
		}

		return CompatSlices::getSliceStyleFiles( $this->localBasePath );
	}

	/**
	 * @inheritDoc
	 */
	public function getStyleFiles( Context $context ) {
		$styles = parent::getStyleFiles( $context );
		foreach ( $this->getCompatStyleFiles() as $file ) {
			// Appended last so newer compat wins cascade ties over base styles
			$styles['all'][] = $file;
		}

		return $styles;
	}

	/**
	 * @inheritDoc
	 */
	protected function getLessVars( Context $context ) {
		$classes = array_merge(
			(array)$this->getConfig()->get( 'CitizenOverflowNowrapClasses' ),
			// The skin itself does not float these two on phones
			array_diff(
				(array)$this->getConfig()->get( 'CitizenOverflowInheritedClasses' ),
				[ 'floatleft', 'floatright' ]
			)
		);
		$selector = '';
		foreach ( $classes as $class ) {
			// Anything else could break the compilation of the whole module
			if ( is_string( $class ) && preg_match( '/^[a-z_][\w-]*$/iD', $class ) ) {
				$selector .= ":not( .$class )";
			}
		}

		return parent::getLessVars( $context ) + [ 'citizen-overflow-not-stacked' => "~'$selector'" ];
	}

	/**
	 * @inheritDoc
	 */
	public function getDefinitionSummary( Context $context ) {
		$summary = parent::getDefinitionSummary( $context );
		$summary[] = [ 'citizenCompatSlices' => $this->getCompatStyleFiles() ];

		return $summary;
	}
}
