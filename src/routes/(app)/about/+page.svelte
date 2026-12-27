<script lang="ts">
	import { expedition } from '#lib/stores/expedition.svelte';
</script>

<svelte:head>
	<title>{expedition.dict.about.title} | PathWise</title>
</svelte:head>

<div class="mx-auto max-w-[900px] space-y-6">
	<section class="border-b-2 border-outline pb-5">
		<span class="pw-mono inline-block bg-secondary px-2.5 py-1 text-xs uppercase text-on-secondary">
			ABOUT // YOUNG EXPLORERS NETWORK
		</span>
		<h1 class="pw-display mt-3 text-5xl text-on-surface sm:text-6xl">
			{expedition.dict.about.title.toUpperCase()}
		</h1>
		<p class="mt-2 text-sm text-on-surface-muted">{expedition.dict.about.subtitle}</p>
	</section>

	<article class="pw-card space-y-6 p-6">
		<div>
			<h2 class="pw-display text-3xl text-on-surface">
				01 // {expedition.dict.about.sectionMissionTitle.toUpperCase()}
			</h2>
			<p class="mt-2 text-sm leading-relaxed text-on-surface-muted">
				{expedition.dict.about.sectionMissionBody}
			</p>
		</div>

		<div class="border-t-2 border-outline pt-5">
			<h2 class="pw-display text-3xl text-on-surface">
				02 // {expedition.dict.about.sectionGlobalTitle.toUpperCase()}
			</h2>
			<p class="mt-2 text-sm leading-relaxed text-on-surface-muted">
				{expedition.dict.about.sectionGlobalBody}
			</p>
		</div>

		<div class="border-t-2 border-outline pt-5">
			<h2 class="pw-display text-3xl text-on-surface">
				03 // {expedition.dict.about.sectionEngineTitle.toUpperCase()}
			</h2>
			<p class="mt-2 text-sm leading-relaxed text-on-surface-muted">
				{expedition.dict.about.sectionEngineBody}
			</p>
			<div
				class="pw-mono mt-3 border-2 border-outline bg-accent p-3 text-xs font-bold text-on-accent"
			>
				SCORE = (INTEREST * 0.35) + (TIME * 0.25) + (PROGRESS * 0.25) + (COMMUNITY * 0.15)
			</div>
		</div>
	</article>

	<div class="flex flex-wrap gap-3">
		<a href="/dashboard" class="pw-btn pw-btn-primary text-xs">DASHBOARD</a>
		<a href="/explore" class="pw-btn pw-btn-secondary text-xs">EXPLORE MISSIONS</a>
	</div>
</div>
