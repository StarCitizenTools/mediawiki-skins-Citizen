<template>
	<div class="home">
		<header class="hero home-width">
			<a v-if="isMain" class="hero__news" :href="withBase('/changelogs/')">
				Citizen {{ data.version }} is out
				<span class="vpi-arrow-right" aria-hidden="true"></span>
			</a>
			<h1>Citizen is a modern MediaWiki skin with power tools built in.</h1>
			<div class="hero__actions">
				<VPButton size="big" href="/guide/installation" text="Get started" />
				<a class="more" :href="withBase(showcaseLink.link)" :target="showcaseLink.target">
					See the showcase
				</a>
			</div>
		</header>

		<HomeDemo />

		<section v-if="isMain" class="block">
			<div class="home-width heading">
				<div>
					<h2>What wikis do with it</h2>
					<p>These wikis all use Citizen, each customized in its own way.</p>
				</div>
				<a class="more" :href="withBase(showcaseLink.link)">
					See all {{ showcase.length }} wikis
				</a>
			</div>
			<HomeWikis />
		</section>

		<section class="block home-width">
			<h2>What are you here to do?</h2>
			<div class="tasks">
				<div v-for="task in TASKS" :key="task.title">
					<h3>{{ task.title }}</h3>
					<p>{{ task.text }}</p>
					<ul>
						<li v-for="[label, href] in task.links" :key="href">
							<a :href="withBase(href)">{{ label }}</a>
						</li>
					</ul>
				</div>
			</div>
		</section>

		<section class="install">
			<div class="home-width install__columns">
				<div>
					<h2>Add it to your wiki</h2>
					<p>
						Citizen works out of the box. It needs MediaWiki {{ data.mediaWiki }} or
						later; older wikis can use
						<a :href="withBase('/guide/installation')">an earlier release</a>.
					</p>
					<VPButton size="big" href="/guide/installation" text="Read the install guide" />
				</div>
				<!-- index.md fills this from the installation page. -->
				<div class="install__steps vp-doc"><slot /></div>
			</div>
		</section>
	</div>
</template>

<script setup lang="ts">
import { useData, withBase } from "vitepress";
import { VPButton } from "vitepress/theme";
import { data } from "../../data/home.data.ts";
import { data as showcase } from "../../data/showcase.data.ts";
import HomeDemo from "./HomeDemo.vue";
import HomeWikis from "./HomeWikis.vue";

const TASKS = [
		{
			title: "Set it up",
			text: "Get Citizen running and keep it current.",
			links: [
				["Installation", "/guide/installation"],
				["Skin settings", "/config/"],
				["Extensions and gadgets", "/config/extensions"],
				["Upgrading", "/guide/upgrading"],
			],
		},
		{
			title: "Make it yours",
			text: "Change the colors, fonts and layout.",
			links: [
				["Theming", "/customization/theming"],
				["Recipes", "/customization/recipes"],
				["Colors", "/reference/colors"],
				["Classes", "/reference/classes"],
			],
		},
		{
			title: "Build on it",
			text: "Add panels, commands and options.",
			links: [
				["Command palette", "/features/command-palette"],
				["Panels", "/features/panels"],
				["Hooks", "/reference/hooks"],
				["Contribute", "/contribute/"],
			],
		},
	],
	{ docsVersion, showcaseLink } = useData().theme.value,
	/**
	 * Older docs keep their homepage, long after their release was news. They have
	 * no showcase either, see SHOWCASE_LINK in config.ts.
	 */
	isMain = docsVersion === "main";
</script>

<style scoped lang="less">
.home {
	line-height: 1.6;

	:deep(.home-width) {
		box-sizing: border-box;
		width: 100%;
		max-width: 1200px;
		margin-inline: auto;
		padding-inline: 24px;
	}
}

h1,
h2 {
	font-weight: 600;
	text-wrap: balance;
}

h1 {
	max-width: 24ch;
	font-size: clamp(28px, 3.4vw, 44px);
	letter-spacing: -0.03em;
	line-height: 1.15;
}

h2 {
	font-size: clamp(28px, 3.6vw, 44px);
	letter-spacing: -0.03em;
	line-height: 1.12;
}

.hero {
	display: flex;
	flex-direction: column;
	gap: 24px;
	padding-block: clamp(40px, 5vw, 72px) clamp(36px, 4vw, 56px);

	&__news {
		display: inline-flex;
		align-items: center;
		align-self: start;
		gap: 6px;
		// Tall enough to tap, without pushing the headline away.
		min-height: 44px;
		margin-block: -12px -24px;
		color: var(--vp-c-brand-1);
		font-size: 14px;
		font-weight: 600;

		&:hover {
			color: var(--vp-c-brand-2);
		}
	}

	&__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 12px 24px;
	}
}

.more {
	display: inline-flex;
	align-items: center;
	min-height: 44px;
	color: var(--vp-c-brand-1);
	font-weight: 600;
}

.block {
	display: flex;
	flex-direction: column;
	gap: 32px;
	padding-top: clamp(72px, 9vw, 128px);
}

.heading {
	display: flex;
	flex-wrap: wrap;
	align-items: end;
	justify-content: space-between;
	gap: 12px 48px;

	p {
		margin-top: 12px;
	}
}

.tasks {
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr));
	gap: 40px;

	h3 {
		font-size: 20px;
		font-weight: 600;
	}

	ul {
		margin-top: 12px;
	}

	li {
		border-top: 1px solid var(--vp-c-divider);
	}

	a {
		display: flex;
		align-items: center;
		min-height: 48px;
		font-weight: 500;

		&:hover {
			color: var(--vp-c-brand-1);
		}
	}
}

.install {
	margin-top: clamp(56px, 8vw, 104px);
	padding-block: clamp(48px, 7vw, 88px);
	border-top: 1px solid var(--vp-c-divider);
	background: var(--vp-c-bg-soft);

	&__columns {
		display: grid;
		gap: 40px;
	}

	h2 + p {
		max-width: 38ch;
		margin-block: 16px;

		a {
			color: var(--vp-c-brand-1);
			font-weight: 500;
		}
	}

	&__steps {
		// The band has the color code blocks normally have.
		--vp-code-block-bg: var(--vp-c-bg);
		--vp-code-tab-bg: var(--vp-c-bg);

		min-width: 0;

		:deep(.plugin-tabs) {
			margin-top: 0;
		}
	}
}

@media (min-width: 860px) {
	.install__columns {
		grid-template-columns: 5fr 7fr;
	}
}
</style>
