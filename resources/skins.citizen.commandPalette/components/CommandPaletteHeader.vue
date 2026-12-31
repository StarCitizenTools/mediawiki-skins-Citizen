<template>
	<div
		class="citizen-command-palette-header"
		:class="{ 'citizen-command-palette-header--mode-active': showBack }"
	>
		<transition name="citizen-command-palette-header-back">
			<cdx-button
				v-if="showBack"
				class="citizen-command-palette-header__back"
				weight="quiet"
				icon-only
				:aria-label="$i18n( 'citizen-command-palette-back' ).text()"
				@click="onBackClick"
			>
				<cdx-icon
					:icon="cdxIconArrowPrevious"
					size="small"
				></cdx-icon>
			</cdx-button>
		</transition>
		<div class="citizen-command-palette-header__input-area">
			<cdx-button
				v-if="!showBack"
				class="citizen-command-palette-header__close citizen-cdx-button--size-large"
				weight="quiet"
				icon-only
				:aria-label="$i18n( 'citizen-command-palette-keyhint-close' ).text()"
				@click="$emit( 'close' )"
			>
				<cdx-icon :icon="cdxIconArrowPrevious"></cdx-icon>
			</cdx-button>
			<cdx-icon
				class="citizen-command-palette-header__icon"
				:icon="currentIcon"
			></cdx-icon>
			<cdx-info-chip
				v-for="( token, index ) in tokens"
				v-show="!activeMode || token.modeId === activeMode.id"
				:key="token.id"
				class="citizen-command-palette-header__chip"
				:class="{
					'citizen-command-palette-header__chip--selected': index === selectedTokenIndex,
					[ 'citizen-command-palette-header__chip--' + token.variant ]: token.variant
				}"
				@click="$emit( 'select-token', index )"
			>
				{{ token.label }}
			</cdx-info-chip>
			<!--
				CdxTextInput sets `inheritAttrs: false` so these land on the
				real <input>, not the wrapper. That input is the combobox: focus
				stays on it while the arrow keys move `aria-activedescendant`
				through the listbox, which is what lets a screen reader announce
				the highlighted result.
			-->
			<cdx-text-input
				ref="searchInputRef"
				:model-value="freeText"
				class="citizen-command-palette-header__input"
				input-type="search"
				role="combobox"
				aria-autocomplete="list"
				:aria-label="currentPlaceholder"
				aria-controls="citizen-command-palette-listbox"
				:aria-expanded="expanded"
				:aria-activedescendant="activeDescendantId || undefined"
				:clearable="true"
				:placeholder="currentPlaceholder"
				@update:model-value="$emit( 'update:freeText', $event )"
			></cdx-text-input>
		</div>
		<div
			v-if="showPending || activationQueued"
			class="citizen-command-palette-header__progress-indicator citizen-loading"
		></div>
	</div>
</template>

<script>
const { defineComponent, ref, computed } = require( 'vue' );
const { CdxButton, CdxInfoChip, CdxTextInput, CdxIcon } = require( '../../../codex.js' );
const { cdxIconArrowPrevious, cdxIconHelp, cdxIconSearch } = require( '../icons.json' );

// @vue/component
module.exports = exports = defineComponent( {
	name: 'CommandPaletteHeader',
	components: {
		CdxButton,
		CdxInfoChip,
		CdxTextInput,
		CdxIcon
	},
	props: {
		tokens: {
			type: Array,
			default: () => []
		},
		freeText: {
			type: String,
			default: ''
		},
		selectedTokenIndex: {
			type: Number,
			default: -1
		},
		showPending: {
			type: Boolean,
			default: false
		},
		// A held Enter waiting on results. Separate from showPending, which is
		// delayed by design and never rises at all on the undebounced path.
		activationQueued: {
			type: Boolean,
			default: false
		},
		activeMode: {
			type: Object,
			default: null
		},
		activeModeContext: {
			type: Array,
			default: () => []
		},
		helpVisible: {
			type: Boolean,
			default: false
		},
		/** Whether the listbox is showing results, for `aria-expanded`. */
		expanded: {
			type: Boolean,
			default: false
		},
		/** Id of the highlighted option, or null when nothing is highlighted. */
		activeDescendantId: {
			type: String,
			default: null
		}
	},
	emits: [ 'update:freeText', 'select-token', 'exit-mode', 'close-help', 'close' ],
	setup( props, { expose, emit } ) {
		const searchInputRef = ref( null );

		const showBack = computed( () => Boolean( props.activeMode ) || props.helpVisible );

		const currentIcon = computed( () => {
			if ( props.helpVisible ) {
				return cdxIconHelp;
			}
			if ( props.activeMode && props.activeMode.icon ) {
				return props.activeMode.icon;
			}
			return cdxIconSearch;
		} );

		const currentPlaceholder = computed( () => {
			if ( props.activeMode && typeof props.activeMode.headerLabel === 'function' ) {
				const label = props.activeMode.headerLabel( props.activeModeContext );
				if ( label ) {
					return label;
				}
			}
			if ( props.activeMode && props.activeMode.placeholder ) {
				return props.activeMode.placeholder;
			}
			return mw.message( 'searchsuggest-search' ).text();
		} );

		const getInputElement = () => searchInputRef.value?.$el?.querySelector( 'input' ) || null;

		const focus = () => {
			getInputElement()?.focus();
		};

		// Help is layered on top of the active mode, so the back button
		// closes help first; the underlying mode's back affordance reappears
		// once help dismisses. Focus returns to the input either way: leaving
		// a mode unmounts the button, which would drop focus to the page body.
		const onBackClick = () => {
			if ( props.helpVisible ) {
				emit( 'close-help' );
			} else {
				emit( 'exit-mode' );
			}
			focus();
		};

		expose( {
			focus,
			getInputElement
		} );

		return {
			searchInputRef,
			showBack,
			currentIcon,
			currentPlaceholder,
			onBackClick,
			cdxIconArrowPrevious
		};
	}
} );
</script>

<style lang="less">
@import 'mediawiki.skin.variables.less';
@import '../../mixins.less';

.citizen-command-palette-header {
	--citizen-command-palette-back-button-size: 24px;
	position: relative;
	/* 8px from CdxTextInput */
	padding: var( --space-sm ) calc( var( --citizen-command-palette-side-padding ) - @spacing-50 );
	transition-timing-function: var( --transition-timing-function-ease );
	transition-duration: var( --transition-duration-base );
	transition-property: padding-inline-start;
	.mixin-citizen-font-styles( 'body' );

	&--mode-active {
		padding-inline-start: calc( var( --citizen-command-palette-side-padding ) - @spacing-50 + var( --citizen-command-palette-back-button-size ) );
	}

	&__back {
		position: absolute;
		inset-block: 0;
		inset-inline-start: calc( var( --citizen-command-palette-side-padding ) - @spacing-50 );
		min-width: var( --citizen-command-palette-back-button-size );
		margin-block: auto;
	}

	// Takes the place of the search icon where there may be no Esc key to close
	// the palette with. An arrow, as an X would look like the clear button.
	&__close {
		// Taller than the input, so keep it from making the header taller
		margin-block: -4px;

		// Outranks the display that the button size class sets
		.citizen-command-palette-header &.cdx-button {
			@media ( hover: hover ) and ( pointer: fine ) {
				display: none;
			}
		}
	}

	&-back-enter-active,
	&-back-leave-active {
		transition-timing-function: var( --transition-timing-function-ease );
		transition-duration: var( --transition-duration-base );
		transition-property: opacity, transform;
	}

	&-back-enter-from,
	&-back-leave-to {
		opacity: 0;
		transform: translateX( -25% );
	}

	&__chip {
		flex-shrink: 0;
		font-weight: var( --font-weight-medium );
		background-color: var( --background-color-interactive );
		border: var( --border-base );
		border-radius: var( --border-radius-base );

		&--outlined {
			background-color: transparent;
			border-style: dashed;
		}

		&--selected {
			background-color: transparent;
			border-color: var( --border-color-subtle );
		}
	}

	&__input-area {
		display: flex;
		flex-grow: 1;
		flex-wrap: nowrap;
		gap: @spacing-25;
		align-items: center;
	}

	&__icon {
		flex-shrink: 0;
		transition-timing-function: var( --transition-timing-function-ease );
		transition-duration: var( --transition-duration-base );
		transition-property: opacity, transform;

		&.cdx-icon {
			width: 40px;
			color: @color-placeholder;
		}

		.citizen-command-palette-header__close + & {
			@media not all and ( hover: hover ) and ( pointer: fine ) {
				display: none;
			}
		}
	}

	&__input {
		flex-grow: 1;
		min-width: 0;

		.cdx-text-input__input {
			padding-block: 0;
			padding-inline-start: 0;
			outline: 0 !important;
			background-color: transparent !important;
			border: 0 !important;
			/* Let the container handles the states */
			box-shadow: none !important;
		}
	}

	&__progress-indicator {
		position: absolute;
		right: 0;
		bottom: 0;
		left: 0;
	}
}
</style>
