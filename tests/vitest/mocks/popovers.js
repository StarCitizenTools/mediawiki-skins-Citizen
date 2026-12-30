/**
 * jsdom has no popovers. Give elements the parts of them that the skin's
 * scripts call, until the returned function is called.
 *
 * @param {any} window
 * @return {Function}
 */
function stubPopovers( window ) {
	const open = new WeakSet();
	const element = window.HTMLElement.prototype;
	const button = window.HTMLButtonElement.prototype;
	const originalMatches = window.Element.prototype.matches;
	const toggle = ( popover, isOpen ) => {
		if ( open.has( popover ) === isOpen ) {
			return;
		}
		const newState = isOpen ? 'open' : 'closed';
		popover.dispatchEvent( Object.assign( new window.Event( 'beforetoggle' ), { newState } ) );
		open[ isOpen ? 'add' : 'delete' ]( popover );
		popover.dispatchEvent( new window.Event( 'toggle' ) );
	};

	element.showPopover = function () {
		toggle( this, true );
	};
	element.hidePopover = function () {
		toggle( this, false );
	};
	Object.defineProperty( button, 'popoverTargetElement', {
		configurable: true,
		get() {
			return this.ownerDocument.getElementById( this.getAttribute( 'popovertarget' ) );
		}
	} );
	window.Element.prototype.matches = function ( selector ) {
		return selector === ':popover-open' ? open.has( this ) : originalMatches.call( this, selector );
	};

	return () => {
		delete element.showPopover;
		delete element.hidePopover;
		delete button.popoverTargetElement;
		window.Element.prototype.matches = originalMatches;
	};
}

module.exports = { stubPopovers };
