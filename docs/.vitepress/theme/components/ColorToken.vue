<template>
	<span class="color-token">
		<span
			:class="['color-token__swatch', `color-token__swatch--${kind}`]"
			:style="{ '--swatch': `var(${name})`, '--swatch-on': `var(${on})` }"
			aria-hidden="true"
		>
			<span
				v-for="scheme in isPalette ? ['light'] : ['light', 'dark']"
				:key="scheme"
				:style="{ colorScheme: scheme }"
			/>
		</span>
		<CopyCode :code="name" :value="`var( ${name} )`" />
	</span>
</template>

<script setup lang="ts">
import type { VNode } from "vue";
import CopyCode from "./CopyCode.vue";

const { on = "--background-color-base" } = defineProps<{
		/** Token for the background that the color is shown on. */
		on?: string;
	}>(),
	slots = defineSlots<{ default: () => VNode[] }>(),
	/* Slot text and not a prop, because the Markdown copies of the docs drop components but keep their text. */
	name = String(slots.default()[0].children),
	isPalette = /^--color-(?:neutral|primary|gray)-/.test(name),
	kind = getKind();

if (!name.startsWith("--")) {
	throw new Error(`ColorToken needs a token name in backticks, not ${name}`);
}

function getKind() {
	if (name.startsWith("--border-color-")) {
		return "border";
	}
	return isPalette || name.startsWith("--background-color-") ? "fill" : "text";
}
</script>

<style lang="less">
@import (reference) "../../../../resources/skins.citizen.tokens/primitives-codex.less";
@import (reference) "../../../../resources/skins.citizen.tokens/primitives-citizen.less";
@import (reference) "../../../../resources/skins.citizen.tokens/background-color.less";
@import (reference) "../../../../resources/skins.citizen.tokens/border-color.less";
@import (reference) "../../../../resources/skins.citizen.tokens/color.less";

/* Not .tokens-base(), because its file needs MediaWiki core to compile. */
:root {
	.tokens-primitives-codex();
	.tokens-primitives-citizen();
	.tokens-background-color();
	.tokens-border-color();
	.tokens-color();
}

.color-token {
	display: inline-flex;
	flex-wrap: wrap;
	gap: 4px 12px;
	align-items: center;
	min-width: 185px; /* Fits the name of a palette color on one line */

	@media (min-width: 640px) {
		td:first-child:nth-last-child(2) & {
			flex-wrap: nowrap;
			white-space: nowrap;
		}
	}

	&__swatch {
		display: inline-flex;
		overflow: hidden;
		border: 1px solid var(--vp-c-divider);
		border-radius: 6px;

		> span {
			display: grid;
			place-items: center;
			width: 28px;
			height: 28px;
			font-size: 13px;
			font-weight: 600;
			line-height: 1;
			background-color: var(--swatch-on);
		}

		/* A layer above the background, because some colors are see-through. */
		&--fill > span {
			background-image: linear-gradient(var(--swatch), var(--swatch));
		}

		&--text > span::before {
			color: var(--swatch);
			content: "Aa";
		}

		&--border > span::before {
			width: 16px;
			height: 16px;
			content: "";
			border: 2px solid var(--swatch);
			border-radius: 4px;
		}
	}
}
</style>
