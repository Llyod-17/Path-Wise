<script lang="ts">
	import AdaptiveControlBar from '#lib/components/domain/AdaptiveControlBar.svelte';
	import DailyLanguageCard from '#lib/components/domain/DailyLanguageCard.svelte';
	import { MISSIONS } from '#lib/data/missions';
	import { loc } from '#lib/i18n';
	import { audio } from '#lib/stores/audio.svelte';
	import { expedition } from '#lib/stores/expedition.svelte';
	import { toasts } from '#lib/stores/toast.svelte';
	import { animateCounter, animateShowcaseHero } from '#lib/utils/motion';
	import { ArrowRight, ArrowUpRight, Compass, Lock, Sparkles } from 'lucide-svelte';
	import { onMount } from 'svelte';
	import { flip } from 'svelte/animate';

	let rootEl: HTMLElement | null = null;
	let progressEl: HTMLElement | null = null;
	let pointsEl: HTMLElement | null = null;
	let stampsEl: HTMLElement | null = null;

	let recommended = $derived(expedition.recommendedMissions);
	let todayMission = $derived(recommended[0] ?? expedition.rankedMissions[0]);
	let routePicks = $derived(recommended.slice(1, 5));
	let showQuickDemoBanner = $derived(
		!expedition.state.profile.onboarded && expedition.completedCount === 0
	);

	function handleQuickDemo() {
		audio.correct();
		expedition.loadDemoPreset();
		toasts.push(
			expedition.locale === 'id'
				? 'Demo Instan dimuat! 2 stempel & tim siap dieksplorasi.'
				: 'Instant Demo loaded! 2 stamps & crew ready to explore.',
			'gold',
			3000
		);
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

	$effect(() => {
		const pts = expedition.totalPoints;
		if (pointsEl) animateCounter(pointsEl, pts, { duration: 0.75 });
	});

	$effect(() => {
		const count = expedition.completedCount;
		if (stampsEl) animateCounter(stampsEl, count, { pad: 2, duration: 0.65 });
	});

	const checkpoints = [
		{
			idx: '01',
			city: 'Tokyo, JP',
			coords: '35.6762° N, 139.6503° E',
			id: 'build-your-first-profile',
			skill: 'Semantic Web Profile'
		},
		{
			idx: '02',
			city: 'London, UK',
			coords: '51.5072° N, 0.1276° W',
			id: 'daily-expression',
			skill: 'Daily Expressions'
		},
		{
			idx: '03',
			city: 'Seoul, KR',
			coords: '37.5665° N, 126.9780° E',
			id: 'digital-awareness-poster',
			skill: 'Digital Awareness'
		},
		{
			idx: '04',
			city: 'Singapore, SG',
			coords: '1.3521° N, 103.8198° E',
			id: 'cross-culture-introduction',
			skill: 'Cross-Culture Intro'
		},
		{
			idx: '05',
			city: 'Copenhagen, DK',
			coords: '55.6761° N, 12.5683° E',
			id: 'green-school-web',
			skill: 'Green School Web'
		}
	];
</script>

<svelte:head>
	<title>PathWise — Expedition Control | Dashboard</title>
</svelte:head>

<div class="space-y-10" bind:this={rootEl}>
	{#if showQuickDemoBanner}
		<section
			data-stagger
			class="flex flex-col justify-between gap-4 border-2 border-outline bg-accent p-4 text-on-accent sm:flex-row sm:items-center"
		>
			<div class="flex items-start gap-3">
				<span
					class="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center border-2 border-outline bg-surface-dark text-accent"
				>
					<Sparkles class="h-4 w-4" aria-hidden="true" />
				</span>
				<div>
					<span class="pw-mono text-[11px] font-bold uppercase">
						{expedition.locale === 'id'
							? 'QUICK DEMO MODE // SIAP PRESENTASI'
							: 'QUICK DEMO MODE // READY TO PRESENT'}
					</span>
					<p class="mt-0.5 text-sm font-bold">
						{expedition.locale === 'id'
							? 'Belum setup profil? Muat 2 stempel & kru instan untuk langsung demo, atau mulai onboarding.'
							: 'New explorer profile? Load 2 instant stamps & crew for an immediate demo, or start onboarding.'}
					</p>
				</div>
			</div>
			<div class="flex shrink-0 flex-wrap gap-2">
				<button type="button" onclick={handleQuickDemo} class="pw-btn pw-btn-dark text-xs">
					{expedition.locale === 'id' ? 'MUAT DEMO INSTAN' : 'LOAD INSTANT DEMO'}
				</button>
				<a href="/onboarding" class="pw-btn pw-btn-secondary text-xs">
					{expedition.locale === 'id' ? 'SETUP PROFIL' : 'SETUP PROFILE'}
				</a>
			</div>
		</section>
	{/if}

	<!-- 1:1 STITCH EXPEDITION CONTROL HERO -->
	<section class="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
		<div class="space-y-6 lg:col-span-6">
			<div data-stagger class="flex flex-wrap items-center gap-3">
				<span class="pw-mono bg-secondary px-2.5 py-1 text-xs uppercase text-on-secondary">
					{expedition.dict.dashboard.greeting.toUpperCase()}, {(
						expedition.state.profile.displayName || 'EXPLORER'
					).toUpperCase()}
				</span>
				<span class="pw-mono text-xs uppercase text-on-surface-muted">
					EXPEDITION STATUS: ACTIVE // GLOBAL CORRIDOR
				</span>
			</div>

			<h1 data-stagger class="pw-display text-[56px] leading-[0.92] text-on-surface sm:text-[74px]">
				{#if expedition.locale === 'id'}
					BABAK BARUMU<br />
					<span data-hero-highlight class="inline-block bg-surface-dark px-2.5 text-primary">
						DIMULAI DI SINI.
					</span>
				{:else}
					YOUR NEXT CHAPTER<br />
					<span data-hero-highlight class="inline-block bg-surface-dark px-2.5 text-primary">
						STARTS HERE.
					</span>
				{/if}
			</h1>

			<div
				data-stagger
				class="grid grid-cols-1 gap-6 border-t-2 border-outline pt-5 sm:grid-cols-12"
			>
				<div class="sm:col-span-7">
					<span class="pw-mono text-[11px] uppercase text-on-surface-muted">
						CURRENT EXPEDITION TRACK
					</span>
					<p class="mt-1 text-lg font-bold text-on-surface">
						Technology, Language & Leadership Corridor
					</p>
					<p class="mt-1 text-xs leading-relaxed text-on-surface-muted">
						{expedition.dict.dashboard.subtitle}
					</p>
				</div>

				<div class="sm:col-span-5">
					<span class="pw-mono text-[11px] uppercase text-on-surface-muted">MISSION PROGRESS</span>
					<div
						bind:this={progressEl}
						class="pw-display mt-0.5 text-6xl leading-none text-on-surface"
					>
						{expedition.overallProgressPct}%
					</div>
					<p class="pw-mono text-xs font-bold text-secondary">
						{expedition.totalPoints} / 1,100 ROUTE PTS
					</p>
				</div>
			</div>

			<div data-stagger class="flex flex-wrap gap-3">
				<a href="/missions/{todayMission.mission.id}" class="pw-btn pw-btn-primary">
					<span>{expedition.locale === 'id' ? 'LANJUTKAN PERJALANAN' : 'CONTINUE JOURNEY'}</span>
					<ArrowRight class="h-4 w-4" aria-hidden="true" />
				</a>
				<a href="/journey" class="pw-btn pw-btn-secondary">
					<span>{expedition.locale === 'id' ? 'LIHAT PETA RUTE' : 'INSPECT ROUTE MAP'}</span>
					<Compass class="h-4 w-4" aria-hidden="true" />
				</a>
			</div>
		</div>

		<!-- Right Column: Framed Cartography Plate (1:1 Stitch) -->
		<div data-stagger class="flex items-stretch gap-2 lg:col-span-6">
			<div class="pw-card flex-1 p-3">
				<div
					class="pw-mono flex items-center justify-between border-b border-outline pb-2 text-[11px] uppercase"
				>
					<span>PLATE 02 // GLOBAL EXPEDITION CARTOGRAPHY</span>
					<span>LAT 35.68° N</span>
				</div>
				<div class="relative mt-2 overflow-hidden border border-outline bg-surface">
					<img
						src="/images/atlas-control.png"
						alt="Global expedition cartography plate"
						width="800"
						height="540"
						class="h-auto w-full object-cover"
					/>
					<div
						class="pw-mono absolute right-3 bottom-3 left-3 bg-surface-dark px-3 py-1.5 text-[11px] uppercase text-on-surface-dark"
					>
						ACTIVE NODE: {loc(
							todayMission.mission.globalContext.cityLabel,
							expedition.locale
						).toUpperCase()} // {String(expedition.completedCount).padStart(2, '0')} OF 09
					</div>
				</div>
			</div>
			<div
				class="pw-mono writing-vertical hidden py-2 text-[10px] uppercase tracking-widest text-on-surface-muted sm:block"
			>
				PATHWISE ARCHIVE // EDITION 04
			</div>
		</div>
	</section>

	<!-- LIVE ADAPTIVE JOURNEY CONTROLS -->
	<AdaptiveControlBar />

	<!-- 03 // TODAY'S MISSION (BLACK COLLECTIBLE TICKET) + 04 // RECOMMENDED FOR YOUR ROUTE (1:1 STITCH) -->
	<section data-scroll-band class="grid grid-cols-1 gap-8 lg:grid-cols-12">
		<!-- Left: Collectible Ticket -->
		<div class="lg:col-span-5">
			<div class="mb-3 flex items-center justify-between">
				<span class="pw-mono border border-outline bg-surface-card px-2 py-0.5 text-xs uppercase">
					03 // TODAY'S MISSION
				</span>
				<span class="pw-mono text-xs uppercase text-on-surface-muted">COLLECTIBLE TICKET</span>
			</div>

			<div class="pw-ticket-wrap">
				<div class="pw-ticket-surface pw-card-shadow flex flex-col">
					<div class="bg-surface-dark p-6 text-on-surface-dark">
						<div class="flex items-start justify-between gap-3">
							<div>
								<span class="pw-mono text-xs uppercase text-accent">
									TICKET NO. {todayMission.mission.code} // {loc(
										todayMission.mission.globalContext.cityLabel,
										expedition.locale
									).toUpperCase()}
								</span>
								<h2 class="mt-2 text-2xl font-bold leading-tight text-on-surface-dark">
									{loc(todayMission.mission.title, expedition.locale)}
								</h2>
							</div>
							<span class="pw-display text-6xl leading-none text-primary">
								{todayMission.mission.code.slice(-3)}
							</span>
						</div>
					</div>

					<div class="bg-surface-card p-6">
						<div class="flex flex-wrap gap-2">
							<span
								class="pw-mono border border-outline bg-secondary-tint px-2 py-0.5 text-xs uppercase text-secondary"
							>
								{todayMission.mission.category}
							</span>
							<span class="pw-mono border border-outline bg-surface px-2 py-0.5 text-xs uppercase">
								{todayMission.mission.level}
							</span>
							<span
								class="pw-mono border border-outline bg-accent px-2 py-0.5 text-xs font-bold uppercase text-on-accent"
							>
								{todayMission.score.total}% FIT
							</span>
						</div>

						<p class="mt-4 text-sm leading-relaxed text-on-surface">
							{loc(todayMission.mission.summary, expedition.locale)}
						</p>

						<div class="mt-5 grid grid-cols-3 gap-2 border-y border-outline-subtle py-3 text-xs">
							<div>
								<div class="pw-mono text-[10px] uppercase text-on-surface-muted">EST. TIME</div>
								<div class="pw-mono mt-0.5 font-bold">
									{todayMission.mission.durationMinutes} MIN
								</div>
							</div>
							<div>
								<div class="pw-mono text-[10px] uppercase text-on-surface-muted">LEVEL</div>
								<div class="pw-mono mt-0.5 font-bold uppercase">{todayMission.mission.level}</div>
							</div>
							<div>
								<div class="pw-mono text-[10px] uppercase text-on-surface-muted">REWARD</div>
								<div class="pw-mono mt-0.5 font-bold text-secondary">
									+{todayMission.mission.points} PTS
								</div>
							</div>
						</div>

						<a
							href="/missions/{todayMission.mission.id}"
							class="pw-btn pw-btn-primary mt-5 w-full justify-between"
						>
							<span>{expedition.locale === 'id' ? 'MULAI MISI' : 'START MISSION'}</span>
							<ArrowUpRight class="h-4 w-4" aria-hidden="true" />
						</a>
					</div>
				</div>
			</div>
		</div>

		<!-- Right: Adaptive Journey Stacked List -->
		<div class="lg:col-span-7">
			<div class="mb-3 flex flex-wrap items-end justify-between gap-2">
				<div>
					<span class="pw-mono text-xs uppercase text-secondary">04 // ADAPTIVE JOURNEY</span>
					<h2 class="pw-display mt-0.5 text-4xl text-on-surface">RECOMMENDED FOR YOUR ROUTE</h2>
				</div>
				<a href="/explore" class="pw-mono text-xs uppercase text-on-surface-muted underline">
					VIEW ALL {MISSIONS.length} →
				</a>
			</div>

			<div class="space-y-3.5">
				{#each routePicks as item (item.mission.id)}
					<div animate:flip={{ duration: 320 }} class="pw-ticket-wrap">
						<div
							class="pw-ticket-surface pw-card flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
						>
							<div class="min-w-0">
								<div class="pw-mono flex flex-wrap items-center gap-2 text-[11px] uppercase">
									<span
										class="border border-outline bg-secondary-tint px-1.5 py-0.5 font-bold text-secondary"
									>
										{item.mission.code} · {loc(
											item.mission.globalContext.cityLabel,
											expedition.locale
										)}
									</span>
									<span class="text-on-surface-muted">
										{item.mission.durationMinutes} MIN · +{item.mission.points} PTS · {item.score
											.total}% FIT
									</span>
								</div>
								<h3 class="mt-1.5 text-base font-bold text-on-surface">
									{loc(item.mission.title, expedition.locale)}
								</h3>
								<p class="mt-0.5 text-xs text-on-surface-muted">
									<strong>Why recommended:</strong>
									{loc(item.score.reason, expedition.locale)}
								</p>
							</div>

							<a
								href="/missions/{item.mission.id}"
								class="pw-btn pw-btn-secondary shrink-0 min-h-[38px] px-3.5 text-xs"
							>
								<span>OPEN</span>
								<ArrowUpRight class="h-3.5 w-3.5" aria-hidden="true" />
							</a>
						</div>
					</div>
				{/each}
			</div>
		</div>
	</section>

	<!-- 05 // SKILL PROGRESSION ROUTE — DARK BAND (1:1 STITCH) -->
	<section
		data-scroll-band
		class="-mx-4 border-y-2 border-outline bg-surface-dark px-4 py-10 text-on-surface-dark md:-mx-12 md:px-12"
	>
		<div
			class="flex flex-wrap items-end justify-between gap-4 border-b border-outline-subtle/30 pb-4"
		>
			<div>
				<span class="pw-mono text-xs uppercase text-accent">05 // SKILL PROGRESSION ROUTE</span>
				<h2 class="pw-display mt-1 text-4xl text-on-surface-dark sm:text-5xl">
					EXPEDITION CHECKPOINT LINE
				</h2>
			</div>
			<span class="pw-mono text-xs uppercase text-outline-subtle">
				EACH CHECKPOINT REPRESENTS A VERIFIED SKILL TIER
			</span>
		</div>

		<div class="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
			{#each checkpoints as cp (cp.idx)}
				<a
					href="/missions/{cp.id}"
					class="flex flex-col justify-between border-2 p-4 no-underline transition-colors {todayMission
						.mission.id === cp.id
						? 'border-outline bg-primary text-on-primary shadow-[4px_4px_0px_#D8F36A]'
						: expedition.state.completions[cp.id]
							? 'border-accent bg-surface-dark text-on-surface-dark hover:bg-accent hover:text-on-accent'
							: 'border-outline-subtle/40 bg-surface-dark text-outline-subtle hover:border-accent'}"
				>
					<div class="pw-mono flex items-center justify-between text-[11px] uppercase">
						<span>
							{cp.idx} // {expedition.state.completions[cp.id]
								? 'COMPLETED'
								: todayMission.mission.id === cp.id
									? 'CURRENT'
									: 'OPEN'}
						</span>
						{#if expedition.state.completions[cp.id]}
							<span class="h-2.5 w-2.5 rounded-full bg-accent"></span>
						{:else if todayMission.mission.id === cp.id}
							<span class="h-2.5 w-2.5 rounded-full border-2 border-on-primary bg-surface-card"
							></span>
						{:else}
							<Lock class="h-3.5 w-3.5" aria-hidden="true" />
						{/if}
					</div>
					<div class="mt-4">
						<div class="text-base font-bold">{cp.city}</div>
						<div class="mt-0.5 text-xs opacity-85">{cp.skill}</div>
						<div class="pw-mono mt-2 text-[10px] opacity-70">{cp.coords}</div>
					</div>
				</a>
			{/each}
		</div>

		<div
			class="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-outline-subtle/30 pt-4 text-xs"
		>
			<span>
				<strong class="text-accent">Current Milestone:</strong>
				Complete remaining missions to unlock every digital passport stamp.
			</span>
			<span class="pw-mono bg-accent px-2.5 py-1 font-bold uppercase text-on-accent">
				{MISSIONS.length - expedition.completedCount} MISSIONS REMAINING
			</span>
		</div>
	</section>

	<!-- 06 // GLOBAL DISCOVERY SOUVENIR + 07 // PASSPORT SUMMARY EXPLORER RECORD (1:1 STITCH) -->
	<section data-scroll-band class="grid grid-cols-1 gap-6 lg:grid-cols-12">
		<div class="lg:col-span-5">
			<DailyLanguageCard />
		</div>

		<div class="pw-card flex flex-col justify-between p-6 lg:col-span-7">
			<div>
				<div
					class="flex flex-wrap items-center justify-between gap-2 border-b-2 border-outline pb-3"
				>
					<div>
						<span class="pw-mono text-xs uppercase text-on-surface-muted">
							07 // PASSPORT SUMMARY
						</span>
						<h2 class="pw-display mt-0.5 text-4xl text-on-surface">EXPLORER RECORD</h2>
					</div>
					<span
						class="pw-mono rounded-full border-2 border-dashed border-outline bg-accent px-3 py-1 text-xs font-bold uppercase text-on-accent"
					>
						VERIFIED ARCHIVE
					</span>
				</div>

				<div class="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
					<div class="border-l-2 border-outline pl-3">
						<div class="pw-mono text-[10px] uppercase text-on-surface-muted">TOTAL PTS</div>
						<div bind:this={pointsEl} class="pw-display mt-1 text-5xl text-on-surface">
							{expedition.totalPoints}
						</div>
					</div>
					<div class="border-l-2 border-outline pl-3">
						<div class="pw-mono text-[10px] uppercase text-on-surface-muted">MISSIONS</div>
						<div class="pw-display mt-1 text-5xl text-on-surface">{expedition.completedCount}</div>
					</div>
					<div class="border-l-2 border-outline pl-3">
						<div class="pw-mono text-[10px] uppercase text-on-surface-muted">STAMPS</div>
						<div bind:this={stampsEl} class="pw-display mt-1 text-5xl text-secondary">
							{String(expedition.completedCount).padStart(2, '0')}
						</div>
					</div>
					<div class="border-l-2 border-outline pl-3">
						<div class="pw-mono text-[10px] uppercase text-on-surface-muted">CREW RANK</div>
						<div class="pw-display mt-1 text-5xl text-on-surface">
							{expedition.activeTeam ? `#0${expedition.activeTeam.rank}` : '--'}
						</div>
					</div>
				</div>
			</div>

			<div
				class="pw-mono mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-outline-subtle pt-4 text-xs uppercase text-on-surface-muted"
			>
				<span>
					{expedition.activeTeam
						? `${expedition.activeTeam.name} // ${expedition.activeTeam.totalPoints} PTS`
						: 'NO CREW ASSIGNED YET'}
				</span>
				<div class="flex gap-4">
					<a href="/passport" class="font-bold text-secondary underline">OPEN PASSPORT →</a>
					<a href="/teams" class="font-bold text-on-surface underline">TEAMS →</a>
				</div>
			</div>
		</div>
	</section>
</div>
