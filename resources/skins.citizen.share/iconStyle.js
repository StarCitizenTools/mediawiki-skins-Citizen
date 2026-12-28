/**
 * CSS-mask style helper for the share panel's per-service tile icons.
 *
 * Each share tile shows the service's brand icon in white over the
 * brand-coloured background. The server resolves the service's icon into
 * `iconImage`, a CSS `url()` value it has already escaped (see
 * ShareConfigProvider), and it is rendered via CSS `mask-image` so a single
 * white background flood can colour any icon.
 *
 * Kept out of App.vue so the component can stay focused on dialog state.
 */

/**
 * Build the inline-style object for a service tile's masked icon.
 *
 * Returns `undefined` when the service has no icon — callers should
 * skip rendering the icon element entirely in that case.
 *
 * @param {{ iconImage?: string }} service
 * @return {Object|undefined}
 */
function getShareIconMaskStyle( service ) {
	const image = service.iconImage;
	if ( !image ) {
		return undefined;
	}
	return {
		backgroundColor: '#fff',
		maskImage: image,
		WebkitMaskImage: image,
		maskSize: 'contain',
		maskRepeat: 'no-repeat',
		maskPosition: 'center',
		WebkitMaskSize: 'contain',
		WebkitMaskRepeat: 'no-repeat',
		WebkitMaskPosition: 'center'
	};
}

module.exports = { getShareIconMaskStyle };
