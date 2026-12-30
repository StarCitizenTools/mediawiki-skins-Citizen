<template>
	<div
		v-if="actions && actions.length > 0"
		class="citizen-command-palette-list-item__actions"
		:class="{ 'citizen-command-palette-list-item__actions--visible': highlighted }"
	>
		<div class="citizen-command-palette-list-item__actions-inner">
			<component
				:is="action.url ? 'a' : 'cdx-button'"
				v-for="action in actions"
				:key="action.id"
				:ref="( el ) => setButtonRef( el, action.id )"
				class="citizen-command-palette-list-item__action"
				v-bind="getButtonAttributes( action )"
				@click="handleActionClick( action, $event )"
			>
				<cdx-icon
					:icon="action.icon"
					size="small"
					class="citizen-command-palette-list-item__action__icon"
				></cdx-icon>
			</component>
		</div>
	</div>
</template>

<script>
const { defineComponent, ref, onBeforeUpdate, nextTick } = require( 'vue' );
const { CdxIcon, CdxButton } = require( '../../../codex.js' );

// @vue/component
module.exports = exports = defineComponent( {
	name: 'CommandPaletteListItemActions',
	components: {
		CdxIcon,
		CdxButton
	},
	props: {
		actions: {
			type: Array,
			default: () => []
		},
		highlighted: {
			type: Boolean,
			default: false
		},
		itemId: {
			type: String,
			required: true
		}
	},
	emits: [ 'action' ],
	setup( props, { emit, expose } ) {
		const buttonRefs = ref( {} );

		const getButtonAttributes = ( action ) => {
			const isLink = !!action.url;
			const attributes = {
				'aria-label': action.label,
				tabindex: -1
			};

			if ( isLink ) {
				attributes.class = {
					'cdx-button cdx-button--fake-button cdx-button--fake-button--enabled cdx-button--weight-quiet cdx-button--icon-only': true
				};
				attributes.href = action.url;
			} else {
				attributes.weight = 'quiet';
			}

			return attributes;
		};

		// Reset refs before update
		onBeforeUpdate( () => {
			for ( const key in buttonRefs.value ) {
				delete buttonRefs.value[ key ];
			}
		} );

		const setButtonRef = ( el, actionId ) => {
			if ( el ) {
				buttonRefs.value[ actionId ] = el;
			}
		};

		const focusButtonAtIndex = ( index ) => {
			if ( index < 0 || index >= props.actions.length ) {
				return;
			}
			const actionId = props.actions[ index ].id;
			const button = buttonRefs.value[ actionId ];
			nextTick( () => {
				if ( button && button.$el ) {
					button.$el.focus();
				} else if ( button && typeof button.focus === 'function' ) {
					button.focus();
				}
			} );
		};

		const clickButtonAtIndex = ( index ) => {
			if ( index < 0 || index >= props.actions.length ) {
				return;
			}
			const actionId = props.actions[ index ].id;
			const button = buttonRefs.value[ actionId ];
			if ( button && button.$el ) {
				button.$el.click();
			} else if ( button && typeof button.click === 'function' ) {
				button.click();
			}
		};

		const onActionClick = ( action ) => {
			let actionType = 'event';
			if ( action.id === 'dismiss' ) {
				actionType = 'dismiss';
			} else if ( action.url ) {
				actionType = 'navigate';
			}

			/** @type {import('../types.js').CommandPaletteActionEvent} */
			const payload = {
				type: actionType,
				itemId: props.itemId, // Include parent item ID
				actionId: action.id,
				url: action.url
			};
			emit( 'action', payload );
		};

		const handleActionClick = ( action, event ) => {
			event.stopPropagation();
			if ( !action.url ) {
				event.preventDefault();
			}
			onActionClick( action );
		};

		expose( {
			focusFirstButton: () => focusButtonAtIndex( 0 ),
			focusButtonAtIndex,
			clickButtonAtIndex
		} );

		return {
			getButtonAttributes,
			setButtonRef,
			handleActionClick
		};
	}
} );
</script>

<style lang="less">
.citizen-command-palette-list-item {
	// Animating the track from 0fr to 1fr opens the space for the buttons at the
	// same pace as they appear, so the metadata and the buttons slide together.
	// While it opens, the buttons extend past the row's edge, where the row clips
	// them.
	&__actions {
		display: grid;
		flex-shrink: 0;
		grid-template-columns: 0fr;
		pointer-events: none;
		opacity: 0;
		transition-timing-function: var( --transition-timing-function-ease-out );
		transition-duration: var( --transition-duration-base );
		// The row's highlight goes at once, so buttons that faded out would be
		// left behind as a ghost. Only the space they took up animates away.
		transition-property: none;

		@media ( prefers-reduced-motion: no-preference ) {
			transition-property: grid-template-columns, margin-inline-start;
		}

		&--visible {
			grid-template-columns: 1fr;
			// Pulls the buttons over the content's end padding, so they sit as
			// close to the metadata as they do to each other.
			margin-inline-start: calc( var( --space-xxs ) - var( --citizen-command-palette-side-padding ) );
			pointer-events: auto;
			opacity: 1;
			transition-property: opacity;

			@media ( prefers-reduced-motion: no-preference ) {
				transition-property: opacity, grid-template-columns, margin-inline-start;
			}
		}
	}

	&__actions-inner {
		display: flex;
		gap: var( --space-xxs );
		align-items: center;
		min-width: 0;

		// Padding on the box itself would keep the track from closing fully.
		&::after {
			flex-shrink: 0;
			width: calc( var( --citizen-command-palette-side-padding ) - var( --space-xxs ) );
			content: '';
		}
	}

	&__action {
		border-radius: var( --border-radius-base );

		// The Codex link styles somehow override the icon padding, so we need to reset it.
		// Original selector: a:where(:not([role='button'])) .cdx-icon:not(.cdx-thumbnail__placeholder__icon--vue):last-child
		a&.cdx-button .cdx-icon {
			padding: 0;
		}
	}
}
</style>
