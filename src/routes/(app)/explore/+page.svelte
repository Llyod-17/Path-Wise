<script lang="ts">
	import MissionTicket from '#lib/components/domain/MissionTicket.svelte';
	import { loc } from '#lib/i18n';
	import { audio } from '#lib/stores/audio.svelte';
	import { expedition } from '#lib/stores/expedition.svelte';
	import type { MissionCategory, MissionLevel } from '#lib/types/domain';
	import { animateShowcaseHero } from '#lib/utils/motion';
	import { ArrowUpRight, Search } from 'lucide-svelte';
	import { onMount } from 'svelte';
	import { flip } from 'svelte/animate';

	let rootEl: HTMLElement | null = null;

	let searchQuery = $state('');
	let categoryFilter = $state<'all' | MissionCategory>('all');
	let levelFilter = $state<'all' | MissionLevel>('all');
	let maxDuration = $state<number>(0);
	let statusFilter = $state<'all' | 'open' | 'completed'>('all');
	let sortBy = $state<'adaptive' | 'fastest' | 'points'>('adaptive');

	const categoryTabs: Array<'all' | MissionCategory> = [
		'all',
		'technology',
		'language',
		'leadership'
	];
	const levelTabs: Array<'all' | MissionLevel> = ['all', 'beginner', 'intermediate'];
	const durationTabs = [0, 15, 30, 45, 60];

	let featured = $derived(expedition.recommendedMissions[0] ?? expedition.rankedMissions[0]);

	let filteredMissions = $derived.by(() => {
		const q = searchQuery.trim().toLowerCase();
		const list = expedition.rankedMissions.filter((item) => {
			if (categoryFilter !== 'all' && item.mission.category !== categoryFilter) return false;
			if (levelFilter !== 'all' && item.mission.level !== levelFilter) return false;
			if (maxDuration > 0 && item.mission.durationMinutes > maxDuration) return false;
			if (statusFilter === 'completed' && !item.completed) return false;
			if (statusFilter === 'open' && item.completed) return false;
			if (q) {
				const hay = [
					item.mission.code,
					item.mission.title.id,
					item.mission.title.en,
					item.mission.summary.id,
					item.mission.summary.en,
					item.mission.globalContext.cityLabel.id,
					item.mission.globalContext.cityLabel.en
				]
					.join(' ')
					.toLowerCase();
				if (!hay.includes(q)) return false;
			}
			return true;
		});

		if (sortBy === 'fastest') {
			return [...list].sort((a, b) => a.mission.durationMinutes - b.mission.durationMinutes);
		}
		if (sortBy === 'points') {
			return [...list].sort((a, b) => b.mission.points - a.mission.points);
		}
		return list;
	});

	function resetFilters() {
		audio.tap();
		searchQuery = '';
		categoryFilter = 'all';
		levelFilter = 'all';
		maxDuration = 0;
		statusFilter = 'all';
		sortBy = 'adaptive';
	}

	onMount(() => {
		if (!rootEl) return;
		const ctx = animateShowcaseHero(rootEl);
		return () => ctx?.revert();
	});
</script>

<svelte:head>
	<title>PathWise — Mission Archive | Explore</title>
</svelte:head>

<div class="space-y-8" bind:this={rootEl}>
	<!-- 1:1 STITCH MISSION ARCHIVE HERO -->
	<section
		data-stagger
		class="flex flex-col gap-4 border-b-2 border-outline pb-6 md:flex-row md:items-end md:justify-between"
	>
		<div>
			<span
				class="pw-mono inline-block bg-secondary px-2.5 py-1 text-xs uppercase text-on-secondary"
			>
				EXPEDITION DATABASE // 001
			</span>
			<h1 class="pw-display mt-3 text-[54px] leading-[0.92] text-on-surface sm:text-[74px]">
				{#if expedition.locale === 'id'}
					TEMUKAN <span
						data-hero-highlight
						class="inline-block bg-surface-dark px-2.5 text-primary"
					>
						MISI BERIKUTNYA.
					</span>
				{:else}
					FIND YOUR NEXT <span
						data-hero-highlight
						class="inline-block bg-surface-dark px-2.5 text-primary"
					>
						MISSION.
					</span>
				{/if}
			</h1>
			<p class="mt-2 max-w-xl text-sm text-on-surface-muted">{expedition.dict.explore.subtitle}</p>
		</div>

		<div class="text-left md:text-right">
			<span class="pw-mono text-[11px] uppercase text-on-surface-muted">INDEXED MISSIONS</span>
			<div class="pw-display text-6xl leading-none text-on-surface">
				0{expedition.totalMissionsCount}
			</div>
			<span class="pw-mono text-xs uppercase text-secondary">6 REGIONS · 3 TRACKS</span>
		</div>
	</section>

	<!-- 1:1 STITCH FILTER PANEL -->
	<section class="pw-card space-y-4 p-5" aria-label="Mission filters">
		<div class="grid grid-cols-1 gap-4 md:grid-cols-12">
			<div class="md:col-span-6">
				<label
					for="archive-search"
					class="pw-mono block text-[11px] uppercase text-on-surface-muted"
				>
					SEARCH ARCHIVE
				</label>
				<div class="relative mt-1">
					<Search
						class="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-on-surface-muted"
						aria-hidden="true"
					/>
					<input
						id="archive-search"
						type="search"
						bind:value={searchQuery}
						placeholder={expedition.dict.explore.searchPlaceholder}
						class="pw-input pl-9"
					/>
				</div>
			</div>

			<div class="md:col-span-3">
				<label for="archive-sort" class="pw-mono block text-[11px] uppercase text-on-surface-muted">
					SORT DISPATCHES
				</label>
				<select id="archive-sort" bind:value={sortBy} class="pw-input mt-1">
					<option value="adaptive">SORT: RECOMMENDED</option>
					<option value="fastest">SORT: SHORTEST DURATION</option>
					<option value="points">SORT: HIGHEST POINTS</option>
				</select>
			</div>

			<div class="flex items-end justify-between gap-2 md:col-span-3 md:justify-end">
				<span class="pw-mono text-xs uppercase text-secondary">
					SHOWING {filteredMissions.length} OF {expedition.totalMissionsCount}
				</span>
				<button
					type="button"
					onclick={resetFilters}
					class="pw-mono text-xs font-bold uppercase text-on-surface underline underline-offset-4"
				>
					RESET FILTERS
				</button>
			</div>
		</div>

		<div class="grid grid-cols-1 gap-4 border-t border-outline-subtle pt-4 md:grid-cols-4">
			<div>
				<span class="pw-mono block text-[10px] uppercase text-on-surface-muted">CATEGORY</span>
				<div class="mt-1.5 flex flex-wrap gap-1.5">
					{#each categoryTabs as tab (tab)}
						<button
							type="button"
							onclick={() => {
								audio.tap();
								categoryFilter = tab;
							}}
							class="pw-mono border border-outline px-2 py-1 text-[11px] font-bold uppercase {categoryFilter ===
							tab
								? 'bg-accent text-on-accent'
								: 'bg-surface-card text-on-surface hover:bg-surface-muted'}"
						>
							{tab}
						</button>
					{/each}
				</div>
			</div>

			<div>
				<span class="pw-mono block text-[10px] uppercase text-on-surface-muted">DIFFICULTY</span>
				<div class="mt-1.5 flex flex-wrap gap-1.5">
					{#each levelTabs as lvl (lvl)}
						<button
							type="button"
							onclick={() => {
								audio.tap();
								levelFilter = lvl;
							}}
							class="pw-mono border border-outline px-2 py-1 text-[11px] font-bold uppercase {levelFilter ===
							lvl
								? 'bg-accent text-on-accent'
								: 'bg-surface-card text-on-surface hover:bg-surface-muted'}"
						>
							{lvl}
						</button>
					{/each}
				</div>
			</div>

			<div>
				<span class="pw-mono block text-[10px] uppercase text-on-surface-muted">MAX DURATION</span>
				<div class="mt-1.5 flex flex-wrap gap-1.5">
					{#each durationTabs as mins (mins)}
						<button
							type="button"
							onclick={() => {
								audio.tap();
								maxDuration = mins;
							}}
							class="pw-mono border border-outline px-2 py-1 text-[11px] font-bold uppercase {maxDuration ===
							mins
								? 'bg-accent text-on-accent'
								: 'bg-surface-card text-on-surface hover:bg-surface-muted'}"
						>
							{mins === 0 ? 'ALL' : `${mins}M`}
						</button>
					{/each}
				</div>
			</div>

			<div>
				<span class="pw-mono block text-[10px] uppercase text-on-surface-muted">STATUS</span>
				<div class="mt-1.5 flex flex-wrap gap-1.5">
					{#each ['all', 'open', 'completed'] as st (st)}
						<button
							type="button"
							onclick={() => {
								audio.tap();
								statusFilter = st as 'all' | 'open' | 'completed';
							}}
							class="pw-mono border border-outline px-2 py-1 text-[11px] font-bold uppercase {statusFilter ===
							st
								? 'bg-accent text-on-accent'
								: 'bg-surface-card text-on-surface hover:bg-surface-muted'}"
						>
							{st}
						</button>
					{/each}
				</div>
			</div>
		</div>
	</section>

	<!-- FEATURED EXPEDITION DISPATCH BANNER (1:1 STITCH) -->
	{#if featured}
		<section>
			<div class="mb-2 flex items-center justify-between">
				<span class="pw-mono border border-outline bg-primary-tint px-2 py-0.5 text-xs uppercase">
					FEATURED EXPEDITION DISPATCH
				</span>
				<span class="pw-mono text-xs uppercase text-on-surface-muted">PRIORITY ASSIGNMENT</span>
			</div>

			<div class="pw-ticket-wrap">
				<div class="pw-ticket-surface pw-card-shadow grid grid-cols-1 lg:grid-cols-12">
					<div
						class="flex flex-col justify-between bg-surface-dark p-6 text-on-surface-dark lg:col-span-4"
					>
						<div>
							<span class="pw-mono text-xs uppercase text-primary">
								{featured.mission.code} // FEATURED
							</span>
							<div class="pw-display mt-2 text-7xl leading-none text-primary">
								{featured.mission.code.slice(-3)}
							</div>
						</div>
						<div class="pw-mono mt-6 text-xs uppercase text-outline-subtle">
							GLOBAL CONTEXT:<br />
							{loc(featured.mission.globalContext.cityLabel, expedition.locale).toUpperCase()} · {featured
								.mission.globalContext.coordinates}
						</div>
					</div>

					<div class="flex flex-col justify-between bg-surface-card p-6 lg:col-span-8">
						<div>
							<div class="flex flex-wrap gap-1.5">
								<span class="pw-mono bg-secondary px-2 py-0.5 text-xs uppercase text-on-secondary">
									{featured.mission.category}
								</span>
								<span
									class="pw-mono border border-outline bg-surface px-2 py-0.5 text-xs uppercase"
								>
									{featured.mission.level}
								</span>
								<span
									class="pw-mono border border-outline bg-surface px-2 py-0.5 text-xs uppercase"
								>
									{featured.mission.durationMinutes} MIN
								</span>
								<span
									class="pw-mono border border-outline bg-accent px-2 py-0.5 text-xs font-bold uppercase text-on-accent"
								>
									+{featured.mission.points} PTS
								</span>
							</div>

							<h2 class="pw-display mt-3 text-4xl text-on-surface sm:text-5xl">
								{loc(featured.mission.title, expedition.locale)}
							</h2>
							<p class="mt-2 max-w-2xl text-sm text-on-surface-muted">
								{loc(featured.mission.summary, expedition.locale)}
							</p>
						</div>

						<div
							class="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-outline-subtle pt-4"
						>
							<span class="pw-mono text-xs uppercase text-on-surface-muted">
								MATCH SCORE: {featured.score.total}% // {loc(
									featured.score.reason,
									expedition.locale
								)}
							</span>
							<a href="/missions/{featured.mission.id}" class="pw-btn pw-btn-primary text-xs">
								<span>VIEW MISSION</span>
								<ArrowUpRight class="h-4 w-4" aria-hidden="true" />
							</a>
						</div>
					</div>
				</div>
			</div>
		</section>
	{/if}

	<!-- 02 // COMPLETE CATALOG — FIELD DOCUMENTS & TICKETS -->
	<section data-scroll-band>
		<div class="mb-4">
			<span class="pw-mono text-xs uppercase text-secondary">02 // COMPLETE CATALOG</span>
			<h2 class="pw-display mt-0.5 text-4xl text-on-surface sm:text-5xl">
				FIELD DOCUMENTS & TICKETS
			</h2>
		</div>

		{#if filteredMissions.length === 0}
			<div class="pw-card p-8 text-center">
				<h3 class="text-lg font-bold text-on-surface">{expedition.dict.explore.emptyTitle}</h3>
				<p class="mt-1 text-xs text-on-surface-muted">{expedition.dict.explore.emptyDesc}</p>
				<button type="button" onclick={resetFilters} class="pw-btn pw-btn-primary mt-4 text-xs">
					RESET FILTERS
				</button>
			</div>
		{:else}
			<div class="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
				{#each filteredMissions as item (item.mission.id)}
					<div animate:flip={{ duration: 300 }}>
						<MissionTicket {item} />
					</div>
				{/each}
			</div>
		{/if}
	</section>

	<!-- 03 // PERSONALIZED PICKS DARK FOOTER BAND (1:1 STITCH) -->
	<section
		data-scroll-band
		class="border-2 border-outline bg-surface-dark p-6 text-on-surface-dark"
	>
		<div
			class="flex flex-wrap items-end justify-between gap-2 border-b border-outline-subtle/30 pb-3"
		>
			<div>
				<span class="pw-mono text-xs uppercase text-accent">03 // PERSONALIZED PICKS</span>
				<h2 class="pw-display mt-0.5 text-4xl text-on-surface-dark">RECOMMENDED FOR YOUR ROUTE</h2>
			</div>
			<span class="pw-mono text-xs uppercase text-outline-subtle">
				BASED ON {expedition.state.profile.availableMinutes} MIN WINDOW
			</span>
		</div>

		<div class="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
			{#each expedition.recommendedMissions.slice(0, 2) as pick (pick.mission.id)}
				<div
					class="flex items-center justify-between gap-3 border border-outline-subtle/40 bg-surface-dark p-4"
				>
					<div>
						<span class="pw-mono text-[11px] uppercase text-accent">
							{pick.mission.code} · {loc(pick.mission.globalContext.cityLabel, expedition.locale)} · {pick
								.mission.durationMinutes} MIN
						</span>
						<h3 class="mt-1 text-base font-bold text-on-surface-dark">
							{loc(pick.mission.title, expedition.locale)}
						</h3>
						<p class="mt-0.5 text-xs text-outline-subtle">
							{loc(pick.score.reason, expedition.locale)}
						</p>
					</div>
					<a href="/missions/{pick.mission.id}" class="pw-btn pw-btn-primary shrink-0 text-xs">
						OPEN
					</a>
				</div>
			{/each}
		</div>
	</section>
</div>
