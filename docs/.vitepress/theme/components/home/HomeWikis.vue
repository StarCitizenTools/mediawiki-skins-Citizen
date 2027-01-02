<template>
	<div v-if="current" class="wikis">
		<div class="wikis__names" role="group" aria-label="Wikis that use Citizen">
			<button
				v-for="wiki in wikis"
				:key="wiki.url"
				type="button"
				:aria-pressed="wiki.url === current.url"
				@click="current = wiki"
				@pointermove="point($event, wiki)"
				@pointerleave="passBy"
			>
				{{ wiki.name }}
				<span v-if="wiki.articles">{{ formatArticleCount(wiki.articles) }}</span>
			</button>
		</div>
		<a class="wikis__shot" :href="current.url" :aria-label="`Visit ${current.name}`">
			<img
				v-if="!missing.has(shotOf(current))"
				:src="isPicked ? shotOf(current) : undefined"
				:width="current.shotW"
				:height="current.shotH"
				:alt="`The ${current.name} home page`"
				loading="lazy"
				@error="skipShot"
			/>
			<span v-else class="wikis__monogram" aria-hidden="true">
				{{ monogramFor(current.name) }}
			</span>
		</a>
	</div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, reactive, ref } from "vue";
import { SHOWCASE_MEDIA_BASE } from "../../../constants.ts";
import { data } from "../../data/showcase.data.ts";
import {
	formatArticleCount,
	monogramFor,
	type ShowcaseEntry,
	shuffled,
} from "../../utils/showcase.ts";

/** The wiki Citizen was made for, which is always in the list. */
const ALWAYS = "https://starcitizen.tools",
	/** How many names fit beside the screenshot. */
	SHOWN = 10,
	candidates = data.filter((entry) => entry.shot),
	always = candidates.filter((entry) => entry.url === ALWAYS),
	others = candidates.filter((entry) => entry.url !== ALWAYS),
	wikis = ref([...always, ...others].slice(0, SHOWN)),
	current = ref(wikis.value[0]),
	/** The screenshot waits for this, to not load one that is then swapped out. */
	isPicked = ref(false),
	/** Screenshots that are gone, as they are in a tab left open during a refresh. */
	missing = reactive(new Set<string>());

function shotOf({ shot }: ShowcaseEntry): string {
	return `${SHOWCASE_MEDIA_BASE}/${shot}`;
}

/** Asks the image which one it was, since another wiki may be up by now. */
function skipShot({ target }: Event) {
	missing.add((target as HTMLImageElement).src);
}

// A new pick on each visit, so that every wiki in the showcase gets a turn. Only
// once mounted, because the page's HTML is the same for everyone.
onMounted(() => {
	wikis.value = shuffled([...always, ...shuffled(others)].slice(0, SHOWN));
	[current.value] = wikis.value;
	isPicked.value = true;
});

let pointing: ReturnType<typeof setTimeout> | undefined;

/** Shows a wiki once the mouse rests on its name, not while it crosses it. */
function point(event: PointerEvent, wiki: ShowcaseEntry) {
	if (event.pointerType === "mouse") {
		clearTimeout(pointing);
		pointing = setTimeout(() => {
			current.value = wiki;
		}, 120);
	}
}

function passBy() {
	clearTimeout(pointing);
}

onBeforeUnmount(passBy);
</script>

<style scoped lang="less">
.wikis {
	display: flex;
	flex-direction: column-reverse;
	gap: 20px;

	&__names {
		display: flex;
		gap: 8px;
		overflow-x: auto;
		padding: 4px 24px 12px;
		scrollbar-width: none;
	}

	button {
		flex: none;
		min-height: 44px;
		padding: 0 18px;
		border: 1px solid var(--vp-c-divider);
		border-radius: 22px;
		font-size: 15px;
		font-weight: 600;

		&[aria-pressed="true"] {
			border-color: var(--vp-c-brand-3);
			background: var(--vp-c-brand-3);
			color: #fff;
		}

		span {
			display: none;
		}
	}

	&__shot {
		min-width: 0;
		margin: 0 24px;
	}

	img {
		width: 100%;
		outline: 1px solid var(--vp-c-divider);
		border-radius: 12px;
		aspect-ratio: 16 / 10;
		object-fit: cover;
		object-position: top left;
	}

	&__monogram {
		display: grid;
		place-items: center;
		border-radius: 12px;
		background: var(--vp-c-bg-soft);
		color: var(--vp-c-text-2);
		font-size: 64px;
		font-weight: 600;
		aspect-ratio: 16 / 10;
	}
}

// Without touch, there may be no way to scroll the names sideways.
@media (min-width: 640px) {
	.wikis__names {
		flex-wrap: wrap;
	}
}

@media (min-width: 1040px) {
	.wikis {
		display: grid;
		grid-template-columns: 392px minmax(0, 1fr);
		gap: 40px;
		padding-left: max(24px, calc((100vw - 1152px) / 2));

		&__names {
			flex-flow: column nowrap;
			gap: 0;
			padding: 0;
		}

		button {
			display: flex;
			align-items: center;
			justify-content: space-between;
			min-height: 54px;
			padding: 0;
			border-width: 0 0 1px;
			border-radius: 0;
			font-size: 20px;
			text-align: left;

			&[aria-pressed="true"] {
				border-color: var(--vp-c-brand-1);
				background: none;
				color: var(--vp-c-brand-1);
			}

			span {
				display: block;
				color: var(--vp-c-text-2);
				font-size: 14px;
				font-weight: 400;
			}
		}

		&__shot {
			margin: 0;
		}

		img,
		&__monogram {
			border-radius: 12px 0 0 12px;
		}
	}
}
</style>
