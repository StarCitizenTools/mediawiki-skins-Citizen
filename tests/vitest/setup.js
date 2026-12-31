/**
 * Vitest setup file.
 *
 * Registers a custom require extension for .mustache files (loads real
 * template content). Virtual ResourceLoader modules that don't exist on disk
 * are stubbed in resolveHook.cjs.
 */

const Module = require( 'module' );
const fs = require( 'fs' );

// Register .mustache as a loadable extension — read actual template content.
Module._extensions[ '.mustache' ] = function ( mod, filename ) {
	mod.exports = fs.readFileSync( filename, 'utf8' );
};

