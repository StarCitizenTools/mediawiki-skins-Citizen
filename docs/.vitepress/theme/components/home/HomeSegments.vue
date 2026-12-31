<template>
	<div class="segments" role="group" :aria-label="label">
		<button
			v-for="option in options"
			:key="option.id"
			type="button"
			:aria-pressed="option.id === selected"
			@click="emit('select', option.id)"
		>
			{{ option.label }}
		</button>
	</div>
</template>

<script setup lang="ts" generic="T extends string">
defineProps<{ label: string; options: { id: T; label: string }[]; selected: T }>();

const emit = defineEmits<{ select: [id: T] }>();
</script>

<style scoped lang="less">
.segments {
	display: inline-flex;
	padding: 4px;
	border-radius: 26px;
	background: var(--vp-c-gray-3);
}

button {
	min-height: 40px;
	padding: 0 18px;
	border-radius: 20px;
	color: var(--vp-c-text-2);
	font-size: 14px;
	font-weight: 600;

	&[aria-pressed="true"] {
		background: var(--vp-c-bg);
		color: var(--vp-c-text-1);
	}
}
</style>
