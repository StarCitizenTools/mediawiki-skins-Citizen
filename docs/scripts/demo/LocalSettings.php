<?php

declare( strict_types=1 );

// Settings for the throwaway wiki that record.js records the homepage demo from.

$wgSitename = 'Cylinderpedia';
// Shared with the command line, so that the web server notices the edits made there.
$wgMainCacheType = CACHE_DB;
$wgLogos = [ 'icon' => "$wgScriptPath/skins/Citizen/docs/src/public/img/layout.svg" ];
$wgFooterIcons = [];

// The browser's own share sheet would hide Citizen's panel.
$wgCitizenShareMode = 'panel';
// The recording has no site root for a service worker or a manifest to belong to.
$wgCitizenEnableManifest = false;
// A new wiki has nothing worth counting.
$wgCitizenEnableSiteColumnStats = false;
// It would ask for other bundles on a later visit than the ones recorded.
$wgResourceLoaderStorageEnabled = false;
// Lets the wiki show SVG files without an image converter.
$wgFileExtensions[] = 'svg';
$wgSVGNativeRendering = true;
