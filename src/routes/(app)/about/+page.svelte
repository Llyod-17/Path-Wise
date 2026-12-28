<script lang="ts">
	import { CITIES, COUNTRIES } from '#lib/data/geography';
	import { audio } from '#lib/stores/audio.svelte';
	import { expedition } from '#lib/stores/expedition.svelte';
	import { animateShowcaseHero } from '#lib/utils/motion';
	import { ArrowUpRight } from 'lucide-svelte';
	import { onMount } from 'svelte';

	let rootEl: HTMLElement | null = null;

	onMount(() => {
		if (!rootEl) return;
		const ctx = animateShowcaseHero(rootEl);
		return () => ctx?.revert();
	});
</script>

<svelte:head>
	<title>{expedition.dict.about.title} | PathWise</title>
</svelte:head>

<div class="mx-auto max-w-[1100px] space-y-8" bind:this={rootEl}>
	<section
		data-stagger
		class="relative flex flex-col gap-5 border-b-2 border-outline pb-7 md:flex-row md:items-end md:justify-between"
	>
		<div>
			<span data-sticker class="pw-sticker bg-surface-dark text-accent">
				ABOUT // YOUNG EXPLORERS NETWORK
			</span>
			<h1 class="pw-display-xl mt-3 text-on-surface">
				{expedition.dict.about.title.toUpperCase()}
			</h1>
			<p class="mt-2 max-w-2xl text-sm text-on-surface-muted">{expedition.dict.about.subtitle}</p>
		</div>
	</section>

	<!-- ARCHITECTURAL SCALE STRIP -->
	<section
		data-stagger
		class="pw-card grid grid-cols-2 divide-y-2 divide-outline sm:grid-cols-4 sm:divide-x-2 sm:divide-y-0"
	>
		<div class="p-4">
			<div class="pw-mono text-[10px] uppercase text-on-surface-muted">
				{expedition.locale === 'id' ? 'WILAYAH & NEGARA' : 'REGIONS & COUNTRIES'}
			</div>
			<div class="pw-display mt-1 text-5xl text-on-surface">
				{String(COUNTRIES.length).padStart(2, '0')}
			</div>
		</div>
		<div class="p-4">
			<div class="pw-mono text-[10px] uppercase text-on-surface-muted">
				{expedition.locale === 'id' ? 'KOTA INSPIRASI' : 'CITY NODES'}
			</div>
			<div class="pw-display mt-1 text-5xl text-secondary">
				{String(CITIES.length).padStart(2, '0')}
			</div>
		</div>
		<div class="p-4">
			<div class="pw-mono text-[10px] uppercase text-on-surface-muted">
				{expedition.locale === 'id' ? 'TOTAL MISI' : 'TOTAL MISSIONS'}
			</div>
			<div class="pw-display mt-1 text-5xl text-on-surface">
				{String(expedition.totalMissionsCount).padStart(2, '0')}
			</div>
		</div>
		<div class="p-4">
			<div class="pw-mono text-[10px] uppercase text-on-surface-muted">
				{expedition.locale === 'id' ? 'MAKSIMAL POIN' : 'MAX POINTS'}
			</div>
			<div class="pw-display mt-1 text-5xl text-primary">
				{expedition.maxTotalPoints.toLocaleString('en-US')}
			</div>
		</div>
	</section>

	<article data-stagger class="pw-crop-frame pw-card-shadow overflow-hidden">
		<div class="pw-halftone border-b-2 border-outline bg-surface px-6 py-3">
			<span class="pw-mono text-xs font-bold uppercase text-secondary">
				FIELD MANIFESTO // EDITION 2026
			</span>
		</div>

		<div class="space-y-6 p-6 sm:p-8">
			<div>
				<h2 class="pw-display text-3xl text-on-surface sm:text-4xl">
					01 // {expedition.dict.about.sectionMissionTitle.toUpperCase()}
				</h2>
				<p class="mt-2 text-sm leading-relaxed text-on-surface-muted">
					{expedition.dict.about.sectionMissionBody}
				</p>
			</div>

			<div class="border-t-2 border-outline pt-6">
				<h2 class="pw-display text-3xl text-on-surface sm:text-4xl">
					02 // {expedition.dict.about.sectionGlobalTitle.toUpperCase()}
				</h2>
				<p class="mt-2 text-sm leading-relaxed text-on-surface-muted">
					{expedition.dict.about.sectionGlobalBody}
				</p>
			</div>

			<div class="border-t-2 border-outline pt-6">
				<h2 class="pw-display text-3xl text-on-surface sm:text-4xl">
					03 // {expedition.dict.about.sectionEngineTitle.toUpperCase()}
				</h2>
				<p class="mt-2 text-sm leading-relaxed text-on-surface-muted">
					{expedition.dict.about.sectionEngineBody}
				</p>
				<div
					class="pw-mono mt-4 border-2 border-outline bg-accent p-4 text-xs font-bold text-on-accent"
				>
					SCORE = (INTEREST * 0.35) + (TIME * 0.25) + (PROGRESS * 0.25) + (COMMUNITY * 0.15)
				</div>
			</div>
		</div>
	</article>

	<div class="flex flex-wrap gap-3">
		<a href="/dashboard" onclick={() => audio.tap()} class="pw-btn pw-btn-primary text-xs">
			<span>{expedition.dict.nav.dashboard}</span>
			<ArrowUpRight class="h-4 w-4" aria-hidden="true" />
		</a>
		<a href="/countries" onclick={() => audio.tap()} class="pw-btn pw-btn-secondary text-xs">
			<span>{expedition.dict.nav.countries}</span>
			<ArrowUpRight class="h-4 w-4" aria-hidden="true" />
		</a>
		<a href="/explore" onclick={() => audio.tap()} class="pw-btn pw-btn-secondary text-xs">
			<span>{expedition.dict.nav.explore}</span>
			<ArrowUpRight class="h-4 w-4" aria-hidden="true" />
		</a>
	</div>
</div>
