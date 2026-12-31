import { defineConfig } from 'vitest/config';
import base from './vitest.config.js';

// Files that need a real Node global scope and so cannot run under vmThreads:
// they redefine window.location, require() an ES module, or depend on globals
// being shared with the code under test. A new file with such a need fails
// loudly under vmThreads; add it here.
const FORKS_ONLY = [
	'tests/vitest/commandPalette/composables/useResultRouter.test.js',
	'tests/vitest/commandPalette/utils/formatTimestamp.test.js',
	'tests/vitest/compatLint/compatLint.test.js',
	'tests/vitest/skins.citizen.scripts/skin.test.js',
	'tests/vitest/skins.citizen.share/App.test.js'
];

const { include, ...test } = base.test;

// Faster runner for the pre-commit hook. Every test still runs with per-file
// isolation, but vmThreads creates jsdom once per worker instead of once per
// file. `npm test` and CI stay on the default pool, because V8 coverage
// reports different numbers under vmThreads.
export default defineConfig( {
	...base,
	test: {
		...test,
		projects: [
			{ test: { name: 'vm', pool: 'vmThreads', include, exclude: FORKS_ONLY } },
			{ test: { name: 'forks', pool: 'forks', include: FORKS_ONLY } }
		]
	}
} );
