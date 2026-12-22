<template>
	<div v-for="(release, index) of changelogs" :key="release.tag_name">
		<h2 :id="index === 0 ? 'latest' : release.tag_name">
			<a :href="withBase(`/changelogs/${release.tag_name}`)">
				{{ release.tag_name.substring(1) }}
			</a>
			<Badge v-if="index === 0" type="tip" text="Latest" />
			<a
				class="header-anchor"
				:href="index === 0 ? '#latest' : `#${release.tag_name}`"
				:aria-label="`Permalink to &quot;${release.tag_name}&quot;`"
			/>
		</h2>
		<time :datetime="release.published_at!">
			{{ dateFormatter.format(new Date(release.published_at!)) }}
		</time>
		<div v-html="release.listHtml ?? release.html" />
		<ContributorList :contributors="release.contributors" />
	</div>
</template>

<script setup lang="ts">
import { withBase } from "vitepress";
import { data as changelogs } from "../data/changelogs.data.ts";
import ContributorList from "./ContributorList.vue";

const dateFormatter = new Intl.DateTimeFormat("en", {
	dateStyle: "medium",
});
</script>

<style lang="less" scoped>
h2 {
	margin-bottom: 0;
	display: flex;
	align-items: center;
	gap: 0.5rem;
}

time {
	font-size: 0.875rem;
	color: var(--vp-c-text-2);
}
</style>
