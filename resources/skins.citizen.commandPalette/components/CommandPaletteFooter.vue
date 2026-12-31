<template>
	<div class="citizen-command-palette__footer">
		<command-palette-keyboard-hints :hints="hints"></command-palette-keyboard-hints>
	</div>
</template>

<script>
const { defineComponent } = require( 'vue' );
const CommandPaletteKeyboardHints = require( './CommandPaletteKeyboardHints.vue' );

// @vue/component
module.exports = exports = defineComponent( {
	name: 'CommandPaletteFooter',
	components: {
		CommandPaletteKeyboardHints
	},
	props: {
		hints: {
			type: Array,
			required: true
		}
	}
} );
</script>

<style lang="less">
@import 'mediawiki.skin.variables.less';

.citizen-command-palette__footer {
	display: none;
	justify-content: flex-end;
	padding: var( --space-sm ) var( --citizen-command-palette-side-padding );
	color: var( --color-subtle );
	border-top: var( --border-subtle );

	// Same condition as the keyboard hints, which are all it holds
	@media ( hover: hover ) and ( pointer: fine ) {
		display: flex;
	}
}
</style>
