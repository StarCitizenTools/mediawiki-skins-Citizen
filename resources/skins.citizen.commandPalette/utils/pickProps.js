/**
 * Keep only the entries of `item` that `component` declares as props. Vue
 * renders any other bound key as an HTML attribute on the root element.
 *
 * @param {Object} item
 * @param {Object} component A component with object-style `props`
 * @return {Object}
 */
function pickProps( item, component ) {
	const picked = {};
	Object.keys( component.props ).forEach( ( name ) => {
		if ( name in item ) {
			picked[ name ] = item[ name ];
		}
	} );
	return picked;
}

module.exports = pickProps;
