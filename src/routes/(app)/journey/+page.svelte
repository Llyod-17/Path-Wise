<script lang="ts">
	import WorldExpeditionMap from '#lib/components/domain/WorldExpeditionMap.svelte';
	import { CITIES, COUNTRIES } from '#lib/data/geography';
	import { loc } from '#lib/i18n';
	import { audio } from '#lib/stores/audio.svelte';
	import { expedition } from '#lib/stores/expedition.svelte';
	import type { GlobalContext } from '#lib/types/domain';
	import { animateCounter, animateDispatchSwap, animateShowcaseHero } from '#lib/utils/motion';
	import { ArrowUpRight, Check, Lock } from 'lucide-svelte';
	import { onMount } from 'svelte';

	let rootEl: HTMLElement | null = null;
	let dispatchCardEl: HTMLElement | null = null;
	let progressEl: HTMLElement | null = null;
	let selectedCityId = $state<GlobalContext['cityId']>('tokyo');

	let orderedMissions = $derived(
		[...COUNTRIES]
			.sort((a, b) => a.order - b.order)
			.flatMap((country) => expedition.getCountryMissionChain(country.id))
	);
	let cityMissions = $derived(expedition.getCityMissions(selectedCityId));
	let cityMissionItems = $derived(
		cityMissions.map((m) => ({
			m,
			isDone: Boolean(expedition.state.completions[m.id]),
			isOpen: expedition.isMissionUnlocked(m.id)
		}))
	);
	let activeMission = $derived(
		cityMissions.find(
			(m) => !expedition.state.completions[m.id] && expedition.isMissionUnlocked(m.id)
		) ??
			cityMissions[0] ??
			orderedMissions[0]
	);
	let nextTarget = $derived(
		orderedMissions.find(
			(m) => !expedition.state.completions[m.id] && expedition.isMissionUnlocked(m.id)
		) ??
			orderedMissions.find((m) => !expedition.state.completions[m.id]) ??
			orderedMissions[0]
	);
	let activeMissionStatus = $derived(
		expedition.state.completions[activeMission.id]
			? 'CLEARED'
			: expedition.isMissionUnlocked(activeMission.id)
				? 'ACTIVE'
				: 'LOCKED'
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
	<title>PathWise | The Living Atlas · My Journey</title>
</svelte:head>

<div class="space-y-10" bind:this={rootEl}>
	<!-- 03 // THE LIVING ATLAS HERO (UU.SE NORDIC ASYMMETRIC EDITORIAL) -->
	<section
		data-stagger
		class="relative flex flex-col gap-5 border-b-2 border-outline pb-7 md:flex-row md:items-end md:justify-between"
	>
		<span
			aria-hidden="true"
			class="pw-watermark pointer-events-none absolute -top-6 right-16 z-0 hidden lg:block"
		>
			03
		</span>

		<div class="relative z-10">
			<div class="flex flex-wrap items-center gap-3">
				<span data-sticker class="pw-sticker bg-surface-dark text-accent">
					THE LIVING ATLAS // 03
				</span>
				<span class="pw-mono text-xs font-bold uppercase text-secondary">
					LIVE PROGRESS CARTOGRAPHY
				</span>
			</div>

			<h1 class="pw-display-xl mt-3 text-on-surface">
				{#if expedition.locale === 'id'}
					DUNIAMU MASIH<br />
					<span
						data-hero-highlight
						class="inline-block border-2 border-outline bg-surface-dark px-3 text-primary shadow-[5px_5px_0px_#FF5938]"
					>
						TERUS TERBENTUK.
					</span>
				{:else}
					THE LIVING<br />
					<span
						data-hero-highlight
						class="inline-block border-2 border-outline bg-surface-dark px-3 text-primary shadow-[5px_5px_0px_#FF5938]"
					>
						SKILL ATLAS.
					</span>
				{/if}
			</h1>
			<p class="mt-2 max-w-xl text-sm text-on-surface-muted">
				{expedition.dict.common.globalInspirationNote}
			</p>
		</div>

		<div class="relative z-10 flex gap-8">
			<div class="border-l-2 border-outline pl-4">
				<span class="pw-mono text-[11px] uppercase text-on-surface-muted">
					{expedition.locale === 'id' ? 'PROGRES' : 'PROGRESS'}
				</span>
				<div bind:this={progressEl} class="pw-display text-7xl leading-none text-on-surface">
					{expedition.overallProgressPct}%
				</div>
			</div>
			<div class="border-l-2 border-outline pl-4">
				<span class="pw-mono text-[11px] uppercase text-on-surface-muted">
					{expedition.locale === 'id' ? 'CHECKPOINT' : 'CHECKPOINTS'}
				</span>
				<div class="pw-display text-7xl leading-none text-secondary">
					{String(expedition.completedCount).padStart(2, '0')}/{String(
						expedition.totalMissionsCount
					).padStart(2, '0')}
				</div>
			</div>
		</div>
	</section>

	<!-- DOMINANT ATLAS CANVAS + OFFSET FIELD DOSSIER SIDEBAR -->
	<section data-stagger class="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
		<div class="lg:col-span-8">
			<WorldExpeditionMap {selectedCityId} onSelectCity={handleSelectCity} />
		</div>

		<aside class="lg:col-span-4 lg:mt-6">
			<div
				bind:this={dispatchCardEl}
				class="pw-crop-frame pw-card-shadow flex flex-col justify-between overflow-hidden"
			>
				<div
					class="pw-mono flex items-center justify-between border-b-2 border-outline bg-surface-dark px-5 py-2.5 text-xs font-bold uppercase text-on-surface-dark"
				>
					<span>DOSSIER // {activeMission.code}</span>
					<span
						class="px-2 py-0.5 {activeMissionStatus === 'LOCKED'
							? 'border border-outline-subtle/40 bg-surface-dark text-outline-subtle'
							: 'bg-accent text-on-accent'}"
					>
						{activeMissionStatus}
					</span>
				</div>

				<div class="p-5">
					<p class="pw-mono text-xs font-bold uppercase text-secondary">
						{loc(activeMission.globalContext.cityLabel, expedition.locale)},
						{loc(activeMission.globalContext.countryLabel, expedition.locale)}
					</p>
					<p class="pw-mono text-[11px] text-on-surface-muted">
						{activeMission.globalContext.coordinates}
					</p>

					<h2 class="pw-display mt-3 text-4xl leading-[0.94] text-on-surface">
						{loc(activeMission.title, expedition.locale).toUpperCase()}
					</h2>

					<p class="mt-2.5 text-xs leading-relaxed text-on-surface-muted">
						{loc(activeMission.globalContext.inspirationNote, expedition.locale)}
					</p>

					<div class="pw-ticket-perforation mt-4 grid grid-cols-2 gap-3 pt-4 text-xs">
						<div>
							<span class="pw-mono text-[10px] uppercase text-on-surface-muted">TRACK</span>
							<div class="font-bold uppercase">{activeMission.category}</div>
						</div>
						<div>
							<span class="pw-mono text-[10px] uppercase text-on-surface-muted">LEVEL</span>
							<div class="font-bold uppercase">{activeMission.level}</div>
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
						<div class="mt-4 space-y-2 border-t border-outline-subtle pt-3">
							<span class="pw-mono text-[10px] font-bold uppercase text-on-surface-muted">
								{expedition.locale === 'id' ? 'MISI DI KOTA INI' : 'MISSIONS AT THIS NODE'}
								({cityMissions.length})
							</span>
							{#each cityMissionItems as row (row.m.id)}
								<a
									href="/missions/{row.m.id}"
									onclick={() => audio.tap()}
									class="flex min-h-[44px] items-center justify-between gap-2 border-2 px-3 py-2 text-xs font-bold transition-colors {row.isDone
										? 'border-outline bg-accent text-on-accent'
										: row.isOpen
											? 'border-outline bg-surface text-on-surface hover:bg-accent'
											: 'border-dashed border-outline-subtle bg-surface-muted text-on-surface-muted hover:border-outline'}"
								>
									<span class="flex min-w-0 items-center gap-1.5">
										{#if row.isDone}
											<Check class="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
										{:else if !row.isOpen}
											<Lock class="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
										{/if}
										<span class="truncate">
											{row.m.code}: {loc(row.m.title, expedition.locale)}
										</span>
									</span>
									{#if !row.isOpen && !row.isDone}
										<span
											class="pw-mono shrink-0 border border-outline-subtle px-1.5 py-0.5 text-[9px] uppercase"
										>
											PREVIEW
										</span>
									{:else}
										<ArrowUpRight class="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
									{/if}
								</a>
							{/each}
						</div>
					{/if}

					<div class="mt-5 flex items-center gap-3">
						<div class="pw-barcode hidden h-10 w-12 shrink-0 sm:block" aria-hidden="true"></div>
						<a
							href="/missions/{activeMission.id}"
							onclick={() => audio.tap()}
							class="pw-btn pw-btn-primary flex-1 justify-between text-xs"
						>
							<span>
								{expedition.locale === 'id' ? 'BUKA CHECKPOINT' : 'OPEN CHECKPOINT'}
							</span>
							<ArrowUpRight class="h-4 w-4" aria-hidden="true" />
						</a>
					</div>
				</div>
			</div>
		</aside>
	</section>

	<!-- 02 // DASHED ROUTE TIMELINE + 03 // NEXT FRONTIER DARK CUTOUT -->
	<section data-scroll-band class="grid grid-cols-1 gap-6 lg:grid-cols-12">
		<div class="pw-card p-6 lg:col-span-8">
			<div class="flex items-end justify-between border-b-2 border-outline pb-3">
				<h2 class="pw-display text-4xl text-on-surface">ROUTE CHECKPOINT LOG</h2>
				<span class="pw-mono text-xs uppercase text-secondary">
					{String(expedition.totalMissionsCount).padStart(2, '0')} SEQUENTIAL STOPS
				</span>
			</div>

			<div class="relative mt-5 ml-3 space-y-3 border-l-2 border-dashed border-outline pl-6">
				{#each orderedMissions as m, idx (m.id)}
					<a
						href="/missions/{m.id}"
						onclick={() => audio.tap()}
						class="relative flex items-center justify-between gap-3 border-2 border-outline p-3.5 text-on-surface no-underline transition-transform duration-150 hover:translate-x-1 {expedition
							.state.completions[m.id]
							? 'bg-surface-muted'
							: m.id === nextTarget.id && expedition.isMissionUnlocked(m.id)
								? 'bg-accent text-on-accent shadow-[3px_3px_0px_#191919]'
								: 'bg-surface-card hover:bg-surface'}"
					>
						<!-- Route Connector Node Dot -->
						<span
							aria-hidden="true"
							class="absolute top-1/2 -left-[33px] inline-flex h-4 w-4 -translate-y-1/2 items-center justify-center border-2 border-outline {expedition
								.state.completions[m.id]
								? 'bg-accent'
								: m.id === nextTarget.id && expedition.isMissionUnlocked(m.id)
									? 'bg-primary'
									: 'bg-surface-card'}"
						>
							{#if expedition.state.completions[m.id]}
								<Check class="h-2.5 w-2.5 text-on-accent" />
							{:else if !expedition.isMissionUnlocked(m.id)}
								<Lock class="h-2 w-2 text-on-surface-muted" />
							{/if}
						</span>

						<div>
							<div class="pw-mono text-[11px] font-bold uppercase opacity-75">
								{String(idx + 1).padStart(2, '0')} // {m.code} ·
								{loc(m.globalContext.cityLabel, expedition.locale)}
							</div>
							<div class="text-sm font-bold">{loc(m.title, expedition.locale)}</div>
						</div>

						<span
							class="pw-mono shrink-0 border border-outline px-2 py-0.5 text-[10px] font-bold uppercase {expedition
								.state.completions[m.id]
								? 'bg-surface-dark text-accent'
								: m.id === nextTarget.id && expedition.isMissionUnlocked(m.id)
									? 'bg-surface-dark text-on-surface-dark'
									: 'bg-surface text-on-surface-muted'}"
						>
							{expedition.state.completions[m.id]
								? 'CLEARED'
								: !expedition.isMissionUnlocked(m.id)
									? 'LOCKED'
									: m.id === nextTarget.id
										? 'NEXT TARGET'
										: 'OPEN'}
						</span>
					</a>
				{/each}
			</div>
		</div>

		<div
			class="pw-halftone-lime flex flex-col justify-between border-2 border-outline bg-surface-dark p-6 text-on-surface-dark lg:col-span-4"
		>
			<div>
				<span data-sticker class="pw-sticker bg-accent text-on-accent">
					{expedition.locale === 'id' ? 'TARGET BERIKUTNYA' : 'NEXT FRONTIER'}
				</span>
				<h2 class="pw-display mt-4 text-6xl leading-none text-primary">
					{loc(nextTarget.globalContext.cityLabel, expedition.locale).toUpperCase()}
				</h2>
				<p class="pw-mono mt-1 text-xs text-outline-subtle">
					{nextTarget.globalContext.coordinates}
				</p>
				<p class="mt-4 text-xs leading-relaxed text-on-surface-dark">
					{#if expedition.locale === 'id'}
						Selesaikan <strong>{loc(nextTarget.title, expedition.locale)}</strong> untuk meraih +{nextTarget.points}
						PTS dan stempel <strong>{nextTarget.stampCode}</strong> ke Arsip Paspor kamu.
					{:else}
						Complete <strong>{loc(nextTarget.title, expedition.locale)}</strong> to earn +{nextTarget.points}
						PTS and stamp <strong>{nextTarget.stampCode}</strong> into your Field Archive.
					{/if}
				</p>
			</div>

			<div class="mt-6 border-t border-outline-subtle/30 pt-4">
				<span class="pw-mono block text-[11px] font-bold uppercase text-accent">
					{expedition.locale === 'id' ? 'MEMBUKA STEMPEL:' : 'UNLOCKS:'}
					{nextTarget.stampTitle}
				</span>
				<a
					href="/missions/{nextTarget.id}"
					onclick={() => audio.tap()}
					class="pw-btn pw-btn-primary mt-3 w-full text-xs"
				>
					<span>{expedition.locale === 'id' ? 'MULAI MISI' : 'LAUNCH MISSION'}</span>
					<ArrowUpRight class="h-4 w-4" aria-hidden="true" />
				</a>
			</div>
		</div>
	</section>

	<!-- EXPOSED 5-COLUMN EDITORIAL METRIC STRIP -->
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
			<div class="pw-display mt-1 text-5xl text-on-surface">
				{String(CITIES.length).padStart(2, '0')}
			</div>
		</div>
		<div class="p-4">
			<div class="pw-mono text-[10px] uppercase text-on-surface-muted">PROGRESS</div>
			<div class="pw-display mt-1 text-5xl text-on-surface">{expedition.overallProgressPct}%</div>
		</div>
	</section>
</div>
