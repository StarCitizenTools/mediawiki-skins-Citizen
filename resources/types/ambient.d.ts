// Globals the skin reads that no upstream package declares.

interface Window {
	// Provided by the InstantDiffs gadget when installed; absent otherwise, so
	// every read is guarded.
	instantDiffs?: { isReady?: boolean };
	// Defined by the inline script in the page head (inline.js); absent when
	// that script did not run, so every read is guarded.
	clientPrefs?: ( features?: string[] ) => void;
}

interface Navigator {
	// User-Agent Client Hints. Not in lib.dom yet and unsupported in Firefox and
	// Safari, so every read is guarded.
	userAgentData?: { platform?: string };
}
