<script lang="ts">
	import WorldExpeditionMap from '#lib/components/domain/WorldExpeditionMap.svelte';
	import { MISSIONS } from '#lib/data/missions';
	import { loc } from '#lib/i18n';
	import { expedition } from '#lib/stores/expedition.svelte';
	import type { GlobalContext } from '#lib/types/domain';
	import { animateCounter, animateDispatchSwap, animateShowcaseHero } from '#lib/utils/motion';
	import { ArrowUpRight } from 'lucide-svelte';
	import { onMount } from 'svelte';

	let rootEl: HTMLElement | null = null;
	let dispatchCardEl: HTMLElement | null = null;
	let progressEl: HTMLElement | null = null;
	let selectedCityId = $state<GlobalContext['cityId']>('tokyo');

	let cityMissions = $derived(MISSIONS.filter((m) => m.globalContext.cityId === selectedCityId));
	let activeMission = $derived(cityMissions[0] ?? MISSIONS[0]);
	let nextLocked = $derived(
		MISSIONS.find((m) => !expedition.state.completions[m.id]) ?? MISSIONS[0]
	);

	function handleSelectCity(id: GlobalContext['cityId']) {
		selectedCityId = id;
		if (dispatchCardEl) animateDispatchSwap(dispatchCardEl);
	}

	onMount(() => {
		if (!rootEl) return;
		const ctx = animateShowcaseHero(rootEl);
		return () => ctx?.revert();
	});

	$effect(() => {
		const pct = expedition.overallProgressPct;
		if (progressEl) animateCounter(progressEl, pct, { suffix: '%', duration: 0.7 });
	});
</script>

<svelte:head>
	<title>PathWise — My Journey | Interactive Expedition Map</title>
</svelte:head>

<div class="space-y-8" bind:this={rootEl}>
	<!-- 1:1 STITCH MY JOURNEY HERO -->
	<section
		data-stagger
		class="flex flex-col gap-4 border-b-2 border-outline pb-6 md:flex-row md:items-end md:justify-between"
	>
		<div>
			<span
				class="pw-mono inline-block bg-secondary px-2.5 py-1 text-xs uppercase text-on-secondary"
			>
				PERSONAL EXPEDITION / JOURNEY 001
			</span>
			<h1 class="pw-display mt-3 text-[54px] leading-[0.92] text-on-surface sm:text-[74px]">
				{#if expedition.locale === 'id'}
					DUNIAMU MASIH<br />
					<span data-hero-highlight class="inline-block bg-surface-dark px-2.5 text-primary">
						MENUNGGU DIJELAJAHI.
					</span>
				{:else}
					YOUR WORLD IS<br />
					STILL
					<span data-hero-highlight class="inline-block bg-surface-dark px-2.5 text-primary">
						UNFINISHED.
					</span>
				{/if}
			</h1>
			<p class="mt-2 text-sm font-bold text-on-surface">
				Track: Technology, Language & Leadership Global Inspiration Corridor
			</p>
		</div>

		<div class="flex gap-8">
			<div>
				<span class="pw-mono text-[11px] uppercase text-on-surface-muted">PROGRESS</span>
				<div bind:this={progressEl} class="pw-display text-6xl leading-none text-on-surface">
					{expedition.overallProgressPct}%
				</div>
			</div>
			<div>
				<span class="pw-mono text-[11px] uppercase text-on-surface-muted">CHECKPOINTS</span>
				<div class="pw-display text-6xl leading-none text-secondary">
					{String(expedition.completedCount).padStart(2, '0')}/09
				</div>
			</div>
		</div>
	</section>

	<!-- ATLAS PLATE + ACTIVE CHECKPOINT CARD -->
	<section data-stagger class="grid grid-cols-1 gap-6 lg:grid-cols-12">
		<div class="lg:col-span-8">
			<WorldExpeditionMap {selectedCityId} onSelectCity={handleSelectCity} />
		</div>

		<aside class="lg:col-span-4">
			<div
				bind:this={dispatchCardEl}
				class="pw-card-shadow flex h-full flex-col justify-between p-5"
			>
				<div>
					<div class="flex items-center justify-between border-b border-outline pb-3">
						<span
							class="pw-mono border border-outline bg-primary-tint px-2 py-0.5 text-xs uppercase"
						>
							{activeMission.code}
						</span>
						<span
							class="pw-mono border border-outline bg-accent px-2 py-0.5 text-xs font-bold uppercase text-on-accent"
						>
							{expedition.state.completions[activeMission.id] ? 'COMPLETED' : 'ACTIVE'}
						</span>
					</div>

					<p class="pw-mono mt-3 text-xs uppercase text-secondary">
						{loc(activeMission.globalContext.cityLabel, expedition.locale)},
						{loc(activeMission.globalContext.countryLabel, expedition.locale)} ·
						{activeMission.globalContext.coordinates}
					</p>

					<h2 class="mt-2 text-2xl font-bold leading-snug text-on-surface">
						{loc(activeMission.title, expedition.locale)}
					</h2>

					<p class="mt-2 text-xs leading-relaxed text-on-surface-muted">
						{loc(activeMission.globalContext.inspirationNote, expedition.locale)}
					</p>

					<div class="mt-4 grid grid-cols-2 gap-3 border-y border-outline-subtle py-3 text-xs">
						<div>
							<span class="pw-mono text-[10px] uppercase text-on-surface-muted">CATEGORY</span>
							<div class="font-bold capitalize">{activeMission.category}</div>
						</div>
						<div>
							<span class="pw-mono text-[10px] uppercase text-on-surface-muted">DIFFICULTY</span>
							<div class="font-bold capitalize">{activeMission.level}</div>
						</div>
						<div>
							<span class="pw-mono text-[10px] uppercase text-on-surface-muted">REWARD</span>
							<div class="pw-mono font-bold text-secondary">+{activeMission.points} PTS</div>
						</div>
						<div>
							<span class="pw-mono text-[10px] uppercase text-on-surface-muted">EST. TIME</span>
							<div class="pw-mono font-bold">{activeMission.durationMinutes} MIN</div>
						</div>
					</div>

					{#if cityMissions.length > 1}
						<div class="mt-3 space-y-1.5">
							<span class="pw-mono text-[10px] uppercase text-on-surface-muted">
								MISSIONS AT THIS NODE ({cityMissions.length})
							</span>
							{#each cityMissions as m (m.id)}
								<a
									href="/missions/{m.id}"
									class="flex items-center justify-between border border-outline bg-surface px-2.5 py-1.5 text-xs font-bold text-on-surface hover:bg-accent"
								>
									<span class="truncate">{m.code}: {loc(m.title, expedition.locale)}</span>
									<ArrowUpRight class="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
								</a>
							{/each}
						</div>
					{/if}
				</div>

				<a
					href="/missions/{activeMission.id}"
					class="pw-btn pw-btn-primary mt-5 w-full justify-between text-xs"
				>
					<span>CONTINUE CHECKPOINT</span>
					<ArrowUpRight class="h-4 w-4" aria-hidden="true" />
				</a>
			</div>
		</aside>
	</section>

	<!-- 02 // EXPEDITION TIMELINE + 03 // NEXT DESTINATION DARK CARD (1:1 STITCH) -->
	<section data-scroll-band class="grid grid-cols-1 gap-6 lg:grid-cols-12">
		<div class="pw-card p-6 lg:col-span-8">
			<h2 class="pw-display border-b-2 border-outline pb-3 text-4xl text-on-surface">
				02 // EXPEDITION TIMELINE
			</h2>
			<div class="mt-3 divide-y divide-outline-subtle">
				{#each MISSIONS as m, idx (m.id)}
					<a
						href="/missions/{m.id}"
						class="flex items-center justify-between gap-3 px-3 py-3 text-on-surface no-underline transition-colors {m.id ===
						nextLocked.id
							? 'bg-primary-tint'
							: 'hover:bg-surface'}"
					>
						<div>
							<div class="pw-mono text-[11px] uppercase text-on-surface-muted">
								{m.code} · {loc(m.globalContext.cityLabel, expedition.locale)}
							</div>
							<div class="text-sm font-bold">
								0{idx + 1}. {loc(m.title, expedition.locale)}
							</div>
						</div>
						<span
							class="pw-mono shrink-0 border border-outline px-2 py-0.5 text-[10px] font-bold uppercase {expedition
								.state.completions[m.id]
								? 'bg-accent text-on-accent'
								: m.id === nextLocked.id
									? 'bg-surface-dark text-on-surface-dark'
									: 'bg-surface-card text-on-surface-muted'}"
						>
							{expedition.state.completions[m.id]
								? 'COMPLETED'
								: m.id === nextLocked.id
									? 'IN PROGRESS'
									: 'NEXT'}
						</span>
					</a>
				{/each}
			</div>
		</div>

		<div
			class="flex flex-col justify-between border-2 border-outline bg-surface-dark p-6 text-on-surface-dark lg:col-span-4"
		>
			<div>
				<span class="pw-mono text-xs uppercase text-outline-subtle">03 // NEXT DESTINATION</span>
				<h2 class="pw-display mt-2 text-5xl text-primary">
					{loc(nextLocked.globalContext.cityLabel, expedition.locale).toUpperCase()}
				</h2>
				<p class="mt-3 text-xs leading-relaxed text-outline-subtle">
					Complete <strong class="text-on-surface-dark">
						{loc(nextLocked.title, expedition.locale)}
					</strong>
					({nextLocked.globalContext.coordinates}) to earn +{nextLocked.points} points and unlock the
					{nextLocked.stampTitle} passport stamp.
				</p>
			</div>

			<div class="mt-6 border-t border-outline-subtle/30 pt-4">
				<span class="pw-mono block text-[11px] uppercase text-accent">
					UNLOCKS: {nextLocked.stampCode} STAMP
				</span>
				<a href="/missions/{nextLocked.id}" class="pw-btn pw-btn-primary mt-3 w-full text-xs">
					LAUNCH MISSION <ArrowUpRight class="h-4 w-4" aria-hidden="true" />
				</a>
			</div>
		</div>
	</section>

	<!-- BOTTOM 5-COLUMN METRIC STRIP (1:1 STITCH) -->
	<section
		class="pw-card grid grid-cols-2 divide-y-2 divide-outline sm:grid-cols-5 sm:divide-x-2 sm:divide-y-0"
	>
		<div class="p-4">
			<div class="pw-mono text-[10px] uppercase text-on-surface-muted">MISSIONS DONE</div>
			<div class="pw-display mt-1 text-5xl text-on-surface">{expedition.completedCount}</div>
		</div>
		<div class="p-4">
			<div class="pw-mono text-[10px] uppercase text-on-surface-muted">TOTAL PTS</div>
			<div class="pw-display mt-1 text-5xl text-on-surface">{expedition.totalPoints}</div>
		</div>
		<div class="p-4">
			<div class="pw-mono text-[10px] uppercase text-on-surface-muted">TRACKS</div>
			<div class="pw-display mt-1 text-5xl text-secondary">03</div>
		</div>
		<div class="p-4">
			<div class="pw-mono text-[10px] uppercase text-on-surface-muted">NODES</div>
			<div class="pw-display mt-1 text-5xl text-on-surface">06</div>
		</div>
		<div class="p-4">
			<div class="pw-mono text-[10px] uppercase text-on-surface-muted">PROGRESS</div>
			<div class="pw-display mt-1 text-5xl text-on-surface">{expedition.overallProgressPct}%</div>
		</div>
	</section>
</div>
