<script lang="ts">
	import MissionTicket from '#lib/components/domain/MissionTicket.svelte';
	import { CITIES } from '#lib/data/geography';
	import { loc } from '#lib/i18n';
	import { audio } from '#lib/stores/audio.svelte';
	import { expedition } from '#lib/stores/expedition.svelte';
	import type { MissionCategory, MissionLevel } from '#lib/types/domain';
	import { animateShowcaseHero } from '#lib/utils/motion';
	import {
		ArrowUpRight,
		Check,
		ChevronDown,
		ChevronUp,
		LayoutGrid,
		List,
		Lock,
		Search,
		SlidersHorizontal
	} from 'lucide-svelte';
	import { onMount } from 'svelte';
	import { flip } from 'svelte/animate';

	let rootEl: HTMLElement | null = null;
	let searchQuery = $state('');
	let categoryFilter = $state<'all' | MissionCategory>('all');
	let levelFilter = $state<'all' | MissionLevel>('all');
	let maxDuration = $state<number>(0);
	let statusFilter = $state<'all' | 'open' | 'completed'>('all');
	let sortBy = $state<'adaptive' | 'fastest' | 'points'>('adaptive');
	let viewMode = $state<'spread' | 'index'>('spread');
	let showAdvancedFilters = $state(false);

	let activeAdvancedCount = $derived(
		(levelFilter !== 'all' ? 1 : 0) +
			(maxDuration > 0 ? 1 : 0) +
			(statusFilter !== 'all' ? 1 : 0) +
			(sortBy !== 'adaptive' ? 1 : 0)
	);

	const categoryTabs: Array<'all' | MissionCategory> = [
		'all',
		'technology',
		'language',
		'leadership'
	];
	const levelTabs: Array<'all' | MissionLevel> = ['all', 'beginner', 'intermediate'];
	const durationTabs = [0, 15, 30, 45, 60];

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

	function categoryChipClass(cat: 'all' | MissionCategory, active: boolean): string {
		if (!active) return 'bg-surface-card text-on-surface hover:bg-surface-muted';
		if (cat === 'technology') return 'bg-secondary text-on-secondary shadow-[2px_2px_0px_#191919]';
		if (cat === 'language') return 'bg-primary text-on-primary shadow-[2px_2px_0px_#191919]';
		if (cat === 'leadership') return 'bg-surface-dark text-accent shadow-[2px_2px_0px_#191919]';
		return 'bg-accent text-on-accent shadow-[2px_2px_0px_#191919]';
	}

	function indexTrackBadge(cat: MissionCategory): string {
		if (cat === 'technology') return 'bg-secondary text-on-secondary';
		if (cat === 'language') return 'bg-primary text-on-primary';
		return 'bg-surface-dark text-accent';
	}

	// Asymmetric editorial magazine spread spans (never a uniform 3x3 card grid!)
	function spreadColClass(idx: number): string {
		const pattern = [
			'lg:col-span-8',
			'lg:col-span-4',
			'lg:col-span-4',
			'lg:col-span-4 lg:mt-4',
			'lg:col-span-4',
			'lg:col-span-7',
			'lg:col-span-5',
			'lg:col-span-6',
			'lg:col-span-6'
		];
		return pattern[idx % pattern.length];
	}

	function isFeaturedSlot(idx: number): boolean {
		return idx === 0 || idx === 5;
	}

	onMount(() => {
		if (!rootEl) return;
		const ctx = animateShowcaseHero(rootEl);
		return () => ctx?.revert();
	});
</script>

<svelte:head>
	<title>PathWise | The Mission Archive · Explore</title>
</svelte:head>

<div class="space-y-9" bind:this={rootEl}>
	<!-- 02 // THE MISSION ARCHIVE HERO (DESIGNWEEK EDITORIAL CATALOG STYLE) -->
	<section
		data-stagger
		class="relative flex flex-col gap-5 border-b-2 border-outline pb-7 md:flex-row md:items-end md:justify-between"
	>
		<span
			aria-hidden="true"
			class="pw-watermark pointer-events-none absolute -top-6 right-16 z-0 hidden lg:block"
		>
			02
		</span>

		<div class="relative z-10">
			<div class="flex flex-wrap items-center gap-3">
				<span data-sticker class="pw-sticker bg-surface-dark text-accent">
					THE MISSION ARCHIVE // 02
				</span>
				<span class="pw-mono text-xs font-bold uppercase text-secondary">
					3 TRACKS · {CITIES.length} CITIES · {expedition.totalMissionsCount} MISSIONS
				</span>
			</div>

			<h1 class="pw-display-xl mt-3 text-on-surface">
				{#if expedition.locale === 'id'}
					ARSIP <span
						data-hero-highlight
						class="inline-block border-2 border-outline bg-surface-dark px-3 text-primary shadow-[5px_5px_0px_#FF5938]"
					>
						EKSPEDISI.
					</span>
				{:else}
					THE MISSION <span
						data-hero-highlight
						class="inline-block border-2 border-outline bg-surface-dark px-3 text-primary shadow-[5px_5px_0px_#FF5938]"
					>
						ARCHIVE.
					</span>
				{/if}
			</h1>
			<p class="mt-3 max-w-xl text-sm text-on-surface-muted">{expedition.dict.explore.subtitle}</p>

			<!-- Color-Coded Category Key -->
			<div class="pw-mono mt-4 flex flex-wrap gap-2 text-[11px] font-bold uppercase">
				<span class="border-2 border-outline bg-secondary px-2 py-0.5 text-on-secondary">
					■ TECHNOLOGY
				</span>
				<span class="border-2 border-outline bg-primary px-2 py-0.5 text-on-primary">
					■ LANGUAGE + AUDIO
				</span>
				<span class="border-2 border-outline bg-surface-dark px-2 py-0.5 text-accent">
					■ LEADERSHIP
				</span>
			</div>
		</div>

		<div class="relative z-10 flex items-end gap-6 md:text-right">
			<div>
				<span class="pw-mono text-[11px] uppercase text-on-surface-muted">INDEXED</span>
				<div class="pw-display text-7xl leading-none text-on-surface">
					{String(expedition.totalMissionsCount).padStart(2, '0')}
				</div>
				<span class="pw-mono text-xs font-bold uppercase text-secondary">
					{expedition.completedCount} CLEARED
				</span>
			</div>
		</div>
	</section>

	<!-- EXPOSED ARCHIVE FILTER & VIEW SWITCHER (PROGRESSIVE DISCLOSURE ON MOBILE) -->
	<section class="pw-card space-y-4 p-4 sm:p-5" aria-label="Mission archive filters">
		<div class="grid grid-cols-1 gap-3 lg:grid-cols-12 lg:gap-4">
			<div class="lg:col-span-5">
				<label
					for="archive-search"
					class="pw-mono block text-[11px] font-bold uppercase text-on-surface-muted"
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
						class="pw-input pl-10"
					/>
				</div>
			</div>

			<!-- Mobile-Only Collapsible Filter Toggle + Count -->
			<div class="flex items-center justify-between gap-2 md:hidden">
				<button
					type="button"
					onclick={() => {
						audio.tap();
						showAdvancedFilters = !showAdvancedFilters;
					}}
					aria-expanded={showAdvancedFilters}
					class="pw-mono inline-flex min-h-[44px] flex-1 items-center justify-between gap-2 border-2 border-outline bg-surface px-3 py-2 text-xs font-bold uppercase text-on-surface"
				>
					<span class="inline-flex items-center gap-2">
						<SlidersHorizontal class="h-4 w-4 text-secondary" aria-hidden="true" />
						<span>
							{expedition.locale === 'id' ? 'FILTER & URUTAN' : 'FILTERS & SORT'}
							{#if activeAdvancedCount > 0}
								({activeAdvancedCount})
							{/if}
						</span>
					</span>
					{#if showAdvancedFilters}
						<ChevronUp class="h-4 w-4" aria-hidden="true" />
					{:else}
						<ChevronDown class="h-4 w-4" aria-hidden="true" />
					{/if}
				</button>

				<button
					type="button"
					onclick={resetFilters}
					class="pw-mono inline-flex min-h-[44px] items-center border-2 border-outline bg-surface-card px-3 text-xs font-bold uppercase text-on-surface"
				>
					RESET ({filteredMissions.length})
				</button>
			</div>

			<div class="{showAdvancedFilters ? 'block' : 'hidden'} md:block lg:col-span-3">
				<label
					for="archive-sort"
					class="pw-mono block text-[11px] font-bold uppercase text-on-surface-muted"
				>
					SORT DISPATCHES
				</label>
				<select id="archive-sort" bind:value={sortBy} class="pw-input mt-1">
					<option value="adaptive">SORT: ADAPTIVE FIT</option>
					<option value="fastest">SORT: SHORTEST WINDOW</option>
					<option value="points">SORT: HIGHEST POINTS</option>
				</select>
			</div>

			<div
				class="{showAdvancedFilters
					? 'flex'
					: 'hidden'} flex-wrap items-end justify-between gap-3 md:flex lg:col-span-4 lg:justify-end"
			>
				<!-- View Mode Toggle: Asymmetric Spread vs Archival Index -->
				<div
					class="inline-flex border-2 border-outline bg-surface"
					role="group"
					aria-label="Archive view mode"
				>
					<button
						type="button"
						onclick={() => {
							audio.tap();
							viewMode = 'spread';
						}}
						aria-pressed={viewMode === 'spread'}
						class="pw-mono inline-flex min-h-[44px] items-center gap-1.5 px-3 text-xs font-bold uppercase transition-colors {viewMode ===
						'spread'
							? 'bg-accent text-on-accent'
							: 'bg-surface-card text-on-surface hover:bg-surface-muted'}"
					>
						<LayoutGrid class="h-3.5 w-3.5" aria-hidden="true" />
						<span>SPREAD</span>
					</button>
					<button
						type="button"
						onclick={() => {
							audio.tap();
							viewMode = 'index';
						}}
						aria-pressed={viewMode === 'index'}
						class="pw-mono inline-flex min-h-[44px] items-center gap-1.5 border-l-2 border-outline px-3 text-xs font-bold uppercase transition-colors {viewMode ===
						'index'
							? 'bg-accent text-on-accent'
							: 'bg-surface-card text-on-surface hover:bg-surface-muted'}"
					>
						<List class="h-3.5 w-3.5" aria-hidden="true" />
						<span>INDEX</span>
					</button>
				</div>

				<button
					type="button"
					onclick={resetFilters}
					class="pw-mono hidden min-h-[44px] items-center px-1 text-xs font-bold uppercase text-on-surface underline underline-offset-4 md:inline-flex"
				>
					RESET ({filteredMissions.length}/{expedition.totalMissionsCount})
				</button>
			</div>
		</div>

		<div class="grid grid-cols-1 gap-4 border-t-2 border-outline pt-4 md:grid-cols-4">
			<div>
				<span class="pw-mono block text-[11px] font-bold uppercase text-on-surface-muted">
					CATEGORY TRACK
				</span>
				<div class="mt-2 flex flex-wrap gap-2">
					{#each categoryTabs as tab (tab)}
						<button
							type="button"
							onclick={() => {
								audio.tap();
								categoryFilter = tab;
							}}
							aria-pressed={categoryFilter === tab}
							class="pw-mono min-h-[44px] border-2 border-outline px-3 py-1.5 text-[11px] font-bold uppercase transition-colors {categoryChipClass(
								tab,
								categoryFilter === tab
							)}"
						>
							{tab}
						</button>
					{/each}
				</div>
			</div>

			<div class="{showAdvancedFilters ? 'block' : 'hidden'} md:block">
				<span class="pw-mono block text-[11px] font-bold uppercase text-on-surface-muted">
					DIFFICULTY
				</span>
				<div class="mt-2 flex flex-wrap gap-2">
					{#each levelTabs as lvl (lvl)}
						<button
							type="button"
							onclick={() => {
								audio.tap();
								levelFilter = lvl;
							}}
							aria-pressed={levelFilter === lvl}
							class="pw-mono min-h-[44px] border-2 border-outline px-3 py-1.5 text-[11px] font-bold uppercase {levelFilter ===
							lvl
								? 'bg-accent text-on-accent'
								: 'bg-surface-card text-on-surface hover:bg-surface-muted'}"
						>
							{lvl}
						</button>
					{/each}
				</div>
			</div>

			<div class="{showAdvancedFilters ? 'block' : 'hidden'} md:block">
				<span class="pw-mono block text-[11px] font-bold uppercase text-on-surface-muted">
					MAX DURATION
				</span>
				<div class="mt-2 flex flex-wrap gap-2">
					{#each durationTabs as mins (mins)}
						<button
							type="button"
							onclick={() => {
								audio.tap();
								maxDuration = mins;
							}}
							aria-pressed={maxDuration === mins}
							class="pw-mono min-h-[44px] min-w-[44px] border-2 border-outline px-3 py-1.5 text-[11px] font-bold uppercase {maxDuration ===
							mins
								? 'bg-surface-dark text-accent'
								: 'bg-surface-card text-on-surface hover:bg-surface-muted'}"
						>
							{mins === 0 ? 'ALL' : `${mins}M`}
						</button>
					{/each}
				</div>
			</div>

			<div class="{showAdvancedFilters ? 'block' : 'hidden'} md:block">
				<span class="pw-mono block text-[11px] font-bold uppercase text-on-surface-muted">
					STATUS
				</span>
				<div class="mt-2 flex flex-wrap gap-2">
					{#each ['all', 'open', 'completed'] as st (st)}
						<button
							type="button"
							onclick={() => {
								audio.tap();
								statusFilter = st as 'all' | 'open' | 'completed';
							}}
							aria-pressed={statusFilter === st}
							class="pw-mono min-h-[44px] border-2 border-outline px-3 py-1.5 text-[11px] font-bold uppercase {statusFilter ===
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

	<!-- ARCHIVE OUTPUT: ASYMMETRIC EDITORIAL SPREAD OR BROADSHEET INDEX -->
	<section data-scroll-band>
		{#if filteredMissions.length === 0}
			<div class="pw-card p-10 text-center">
				<h2 class="pw-display text-4xl text-on-surface">{expedition.dict.explore.emptyTitle}</h2>
				<p class="mt-2 text-xs text-on-surface-muted">{expedition.dict.explore.emptyDesc}</p>
				<button type="button" onclick={resetFilters} class="pw-btn pw-btn-primary mt-5 text-xs">
					RESET FILTERS
				</button>
			</div>
		{:else if viewMode === 'spread'}
			<!-- ASYMMETRIC EDITORIAL MAGAZINE SPREAD (12-COLUMN BROKEN RHYTHM) -->
			<div class="grid grid-cols-1 gap-6 lg:grid-cols-12">
				{#each filteredMissions as item, idx (item.mission.id)}
					<div animate:flip={{ duration: 320 }} class={spreadColClass(idx)}>
						<MissionTicket {item} featured={isFeaturedSlot(idx)} />
					</div>
				{/each}
			</div>
		{:else}
			<!-- EXPOSED ARCHIVAL INDEX BROADSHEET (DESIGNWEEK CATALOG LIST) -->
			<div class="pw-card overflow-hidden">
				<div
					class="pw-mono hidden grid-cols-12 border-b-2 border-outline bg-surface-dark px-5 py-2.5 text-[11px] font-bold uppercase text-accent lg:grid"
				>
					<span class="col-span-1">NO.</span>
					<span class="col-span-2">TRACK / NODE</span>
					<span class="col-span-5">MISSION BRIEF</span>
					<span class="col-span-2">WINDOW / FIT</span>
					<span class="col-span-2 text-right">DISPATCH</span>
				</div>

				<div class="divide-y-2 divide-outline">
					{#each filteredMissions as item (item.mission.id)}
						<div
							animate:flip={{ duration: 280 }}
							class="grid grid-cols-1 items-center gap-4 px-5 py-4 transition-colors hover:bg-surface lg:grid-cols-12 {item.completed
								? 'bg-surface-muted/70'
								: expedition.isMissionUnlocked(item.mission.id)
									? 'bg-surface-card'
									: 'bg-surface-card/60'}"
						>
							<div class="flex items-center justify-between lg:col-span-1 lg:block">
								<span class="pw-display text-5xl leading-none text-on-surface">
									{item.mission.code.slice(-3)}
								</span>
								{#if item.completed}
									<span
										class="pw-mono inline-flex items-center gap-1 border border-outline bg-accent px-1.5 py-0.5 text-[10px] font-bold uppercase text-on-accent lg:hidden"
									>
										<Check class="h-3 w-3" aria-hidden="true" />
										CLEARED
									</span>
								{/if}
							</div>

							<div class="space-y-1 lg:col-span-2">
								<span
									class="pw-mono inline-block border border-outline px-2 py-0.5 text-[10px] font-bold uppercase {indexTrackBadge(
										item.mission.category
									)}"
								>
									{item.mission.category}
								</span>
								<div class="pw-mono text-[11px] font-bold uppercase text-secondary">
									{loc(item.mission.globalContext.cityLabel, expedition.locale)}
								</div>
								<div class="pw-mono text-[10px] text-on-surface-muted">
									{item.mission.globalContext.coordinates}
								</div>
							</div>

							<div class="lg:col-span-5">
								<h2 class="pw-display text-3xl leading-none text-on-surface">
									{loc(item.mission.title, expedition.locale).toUpperCase()}
								</h2>
								<p class="mt-1 text-xs leading-relaxed text-on-surface-muted">
									{loc(item.mission.summary, expedition.locale)}
								</p>
							</div>

							<div
								class="pw-mono flex flex-wrap gap-2 text-xs uppercase lg:col-span-2 lg:flex-col lg:gap-1"
							>
								<span class="font-bold text-on-surface">
									{item.mission.durationMinutes} MIN · +{item.mission.points} PTS
								</span>
								{#if item.completed}
									<span class="font-bold text-on-surface">STAMP: {item.mission.stampCode}</span>
								{:else if !expedition.isMissionUnlocked(item.mission.id)}
									<span class="inline-flex items-center gap-1 font-bold text-on-surface-muted">
										<Lock class="h-3 w-3" aria-hidden="true" />
										LOCKED · PREVIEW
									</span>
								{:else}
									<span class="font-bold text-secondary">{item.score.total}% ADAPTIVE FIT</span>
								{/if}
							</div>

							<div class="lg:col-span-2 lg:text-right">
								<a
									href="/missions/{item.mission.id}"
									onclick={() => audio.tap()}
									class="pw-btn w-full min-h-[44px] px-3 py-1.5 text-xs lg:w-auto {item.completed
										? 'pw-btn-secondary'
										: expedition.isMissionUnlocked(item.mission.id)
											? 'pw-btn-primary'
											: 'bg-surface-dark text-on-surface-dark hover:bg-accent hover:text-on-accent'}"
								>
									<span>
										{item.completed
											? 'REVIEW'
											: expedition.isMissionUnlocked(item.mission.id)
												? 'OPEN MISSION'
												: 'PREVIEW'}
									</span>
									{#if !item.completed && !expedition.isMissionUnlocked(item.mission.id)}
										<Lock class="h-3.5 w-3.5" aria-hidden="true" />
									{:else}
										<ArrowUpRight class="h-3.5 w-3.5" aria-hidden="true" />
									{/if}
								</a>
							</div>
						</div>
					{/each}
				</div>
			</div>
		{/if}
	</section>

	<!-- 03 // PERSONALIZED PICKS DARK HALFTONE FOOTER BAND -->
	<section
		data-scroll-band
		class="pw-halftone-lime border-2 border-outline bg-surface-dark p-6 text-on-surface-dark"
	>
		<div
			class="flex flex-wrap items-end justify-between gap-2 border-b border-outline-subtle/30 pb-3"
		>
			<div>
				<span class="pw-mono text-xs font-bold uppercase text-accent">
					03 // ADAPTIVE PRIORITY DISPATCH
				</span>
				<h2 class="pw-display-l mt-0.5 text-on-surface-dark">TOP MATCHES FOR YOUR WINDOW</h2>
			</div>
			<span class="pw-mono text-xs uppercase text-outline-subtle">
				WINDOW: {expedition.state.profile.availableMinutes} MIN
			</span>
		</div>

		<div class="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
			{#each expedition.recommendedMissions.slice(0, 2) as pick (pick.mission.id)}
				<div
					class="flex items-center justify-between gap-4 border-2 border-outline-subtle/50 bg-surface-dark p-4"
				>
					<div>
						<span class="pw-mono text-[11px] font-bold uppercase text-accent">
							{pick.mission.code} · {loc(pick.mission.globalContext.cityLabel, expedition.locale)} ·
							{pick.mission.durationMinutes} MIN · {pick.score.total}% FIT
						</span>
						<h3 class="pw-display mt-1 text-3xl leading-none text-on-surface-dark">
							{loc(pick.mission.title, expedition.locale).toUpperCase()}
						</h3>
						<p class="mt-1 text-xs text-outline-subtle">
							{loc(pick.score.reason, expedition.locale)}
						</p>
					</div>
					<a
						href="/missions/{pick.mission.id}"
						onclick={() => audio.tap()}
						class="pw-btn pw-btn-primary shrink-0 text-xs"
					>
						OPEN
					</a>
				</div>
			{/each}
		</div>
	</section>
</div>
