<?php

declare( strict_types=1 );

namespace MediaWiki\Skins\Citizen\Tests\Unit;

use MediaWiki\Skins\Citizen\Rest\WebAppManifestHandler;
use MediaWiki\Skins\Citizen\SkinCitizen;
use MediaWikiUnitTestCase;
use ReflectionClass;
use ReflectionNamedType;

/**
 * Guards the positional contract between skin.json's service lists and the
 * constructors they feed. ObjectFactory passes services by position, so
 * inserting a name anywhere but the end — or adding a constructor parameter
 * without its service — hands the wrong object to the wrong parameter. Every
 * service parameter is typed, so that throws a TypeError at construction; but
 * nothing else in the suite constructs these through skin.json, so the
 * TypeError would first surface on a real request — a page view for the skin
 * (Special:Preferences among them, which instantiates every registered skin
 * and so goes down with it), or the web app manifest for its REST handler.
 *
 * @group Citizen
 * @coversNothing
 */
class SkinJsonServiceWiringTest extends MediaWikiUnitTestCase {

	/**
	 * Services whose name does not match their class's short name.
	 */
	private const SERVICE_CLASS_ALIASES = [
		'MobileFrontend.Context' => 'MobileContext',
		'ContentLanguage' => 'Language',
		'MainWANObjectCache' => 'WANObjectCache',
		'MainConfig' => 'Config',
	];

	private function readSkinJson(): array {
		return json_decode(
			file_get_contents( dirname( __DIR__, 3 ) . '/skin.json' ),
			true,
			512,
			JSON_THROW_ON_ERROR
		);
	}

	/**
	 * @return string[] Constructor parameter type short names, in order
	 */
	private function getConstructorParameterTypes( string $class ): array {
		$constructor = ( new ReflectionClass( $class ) )->getConstructor();
		$types = [];

		foreach ( $constructor->getParameters() as $parameter ) {
			$type = $parameter->getType();
			if ( !( $type instanceof ReflectionNamedType ) || $type->isBuiltin() ) {
				// The trailing $options array; services stop here.
				break;
			}
			$parts = explode( '\\', $type->getName() );
			$types[] = end( $parts );
		}

		return $types;
	}

	/**
	 * @param string[] $declared
	 * @return string[]
	 */
	private function toClassShortNames( array $declared ): array {
		return array_map(
			static fn ( string $service ): string => self::SERVICE_CLASS_ALIASES[$service] ?? $service,
			$declared
		);
	}

	public function testServiceOrderMatchesConstructorParameterOrder(): void {
		$spec = $this->readSkinJson()['ValidSkinNames']['citizen'];
		$declared = array_merge( $spec['services'], $spec['optional_services'] ?? [] );

		$this->assertSame(
			$this->toClassShortNames( $declared ),
			$this->getConstructorParameterTypes( SkinCitizen::class ),
			'skin.json service order must match SkinCitizen constructor parameter order'
		);
	}

	private function getManifestRoute(): array {
		$routes = array_column( $this->readSkinJson()['RestRoutes'], null, 'class' );

		return $routes[WebAppManifestHandler::class];
	}

	public function testManifestRouteServiceOrderMatchesConstructorParameterOrder(): void {
		$route = $this->getManifestRoute();

		$this->assertSame(
			$this->toClassShortNames( $route['services'] ),
			$this->getConstructorParameterTypes( WebAppManifestHandler::class ),
			'skin.json service order must match WebAppManifestHandler constructor parameter order'
		);
	}

	/**
	 * Pages link to the constant, while MediaWiki serves the path in skin.json.
	 */
	public function testManifestRoutePathMatchesTheLinkedPath(): void {
		$this->assertSame( WebAppManifestHandler::PATH, $this->getManifestRoute()['path'] );
	}
}
