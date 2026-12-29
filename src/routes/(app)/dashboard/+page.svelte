<script lang="ts">
	import AdaptiveControlBar from '#lib/components/domain/AdaptiveControlBar.svelte';
	import DailyLanguageCard from '#lib/components/domain/DailyLanguageCard.svelte';
	import { COUNTRIES, getCitiesByCountry } from '#lib/data/geography';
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
	let leadNextMission = $derived(recommended[1]);
	let staggeredRoutePicks = $derived(recommended.slice(2, 5));
	let showQuickDemoBanner = $derived(
		!expedition.state.profile.onboarded && expedition.completedCount === 0
	);

	function handleQuickDemo() {
		audio.correct();
		expedition.loadDemoPreset();
		toasts.push(
			expedition.locale === 'id'
				? 'Demo Instan dimuat! 2 stempel & kru siap dieksplorasi.'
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

	let checkpoints = $derived(
		[...COUNTRIES]
			.sort((a, b) => a.order - b.order)
			.map((country, idx) => {
				const city = getCitiesByCountry(country.id)[0];
				const mission = city ? expedition.getCityMissions(city.id)[0] : undefined;
				if (!city || !mission) return null;
				return {
					idx: String(idx + 1).padStart(2, '0'),
					city: `${loc(city.label, expedition.locale)}, ${country.code}`,
					coords: city.coordinates,
					id: mission.id,
					skill: loc(mission.title, expedition.locale),
					unlocked: expedition.isMissionUnlocked(mission.id)
				};
			})
			.filter((item): item is NonNullable<typeof item> => item !== null)
	);
</script>

<svelte:head>
	<title>PathWise | The Expedition Board · Dashboard</title>
</svelte:head>

<div class="space-y-12" bind:this={rootEl}>
	{#if showQuickDemoBanner}
		<section
			data-stagger
			class="flex flex-col justify-between gap-4 border-2 border-outline bg-accent p-4 text-on-accent shadow-[4px_4px_0px_#191919] sm:flex-row sm:items-center"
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

	<!-- 01 // THE EXPEDITION BOARD HERO (HEATBOT RAW EDITORIAL GRID + DOMINANT ATLAS PLATE) -->
	<section class="relative">
		<span
			aria-hidden="true"
			class="pw-watermark pointer-events-none absolute -top-6 left-0 z-0 hidden lg:block"
		>
			01
		</span>

		<div class="relative z-10 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
			<div class="space-y-6 lg:col-span-6">
				<div data-stagger class="flex flex-wrap items-center gap-3">
					<span data-sticker class="pw-sticker bg-surface-dark text-accent">
						{expedition.dict.dashboard.greeting.toUpperCase()}, {(
							expedition.state.profile.displayName || 'EXPLORER'
						).toUpperCase()}
					</span>
					<span class="pw-mono text-xs font-bold uppercase text-secondary">
						THE EXPEDITION BOARD // ACTIVE
					</span>
				</div>

				<h1 data-stagger class="pw-display-xl relative z-20 text-on-surface lg:-mr-12">
					{#if expedition.locale === 'id'}
						BABAK BARUMU<br />
						<span
							data-hero-highlight
							class="inline-block border-2 border-outline bg-surface-dark px-3 text-primary shadow-[5px_5px_0px_#FF5938]"
						>
							DIMULAI DI SINI.
						</span>
					{:else}
						FIND YOUR<br />
						<span
							data-hero-highlight
							class="inline-block border-2 border-outline bg-surface-dark px-3 text-primary shadow-[5px_5px_0px_#FF5938]"
						>
							NEXT WORLD.
						</span>
					{/if}
				</h1>

				<!-- Exposed Editorial Statistics Strip (Heatbot-style raw dividers, zero nested boxes) -->
				<div
					data-stagger
					class="grid grid-cols-3 divide-x-2 divide-outline border-y-2 border-outline py-4"
				>
					<div class="pr-3">
						<span class="pw-mono text-[11px] uppercase text-on-surface-muted">ROUTE PROGRESS</span>
						<div bind:this={progressEl} class="pw-display mt-1 text-5xl leading-none sm:text-6xl">
							{expedition.overallProgressPct}%
						</div>
					</div>
					<div class="px-3">
						<span class="pw-mono text-[11px] uppercase text-on-surface-muted">TOTAL POINTS</span>
						<div
							bind:this={pointsEl}
							class="pw-display mt-1 text-5xl leading-none text-secondary sm:text-6xl"
						>
							{expedition.totalPoints}
						</div>
					</div>
					<div class="pl-3">
						<span class="pw-mono text-[11px] uppercase text-on-surface-muted">STAMPS</span>
						<div bind:this={stampsEl} class="pw-display mt-1 text-5xl leading-none sm:text-6xl">
							{String(expedition.completedCount).padStart(2, '0')}
						</div>
					</div>
				</div>

				<p data-stagger class="max-w-lg text-sm leading-relaxed text-on-surface-muted">
					{expedition.dict.dashboard.subtitle}
				</p>

				<div data-stagger class="flex flex-wrap gap-3">
					<a href="/missions/{todayMission.mission.id}" class="pw-btn pw-btn-primary">
						<span>{expedition.locale === 'id' ? 'MULAI EKSPEDISI' : 'START EXPEDITION'}</span>
						<ArrowRight class="h-4 w-4" aria-hidden="true" />
					</a>
					<a href="/journey" class="pw-btn pw-btn-secondary">
						<span>{expedition.locale === 'id' ? 'BUKA LIVING ATLAS' : 'OPEN LIVING ATLAS'}</span>
						<Compass class="h-4 w-4" aria-hidden="true" />
					</a>
				</div>
			</div>

			<!-- Right Column: Dominant Framed Cartography Plate + Risograph Hover + Overlap Tag -->
			<div data-stagger class="relative flex items-stretch gap-2 lg:col-span-6 lg:mt-4">
				<div
					class="pw-crop-frame pw-halftone pw-riso-hover flex-1 border-2 border-outline bg-surface-card p-3 shadow-[6px_6px_0px_#191919]"
				>
					<div
						class="pw-mono flex items-center justify-between border-b-2 border-outline bg-surface-card px-2 py-1.5 text-[11px] font-bold uppercase"
					>
						<span>PLATE 02 // GLOBAL ROUTE CARTOGRAPHY</span>
						<span class="text-secondary">LAT 35.68° N</span>
					</div>
					<div class="relative mt-2 overflow-hidden border-2 border-outline bg-surface">
						<img
							src="/images/atlas-control.png"
							alt="Global expedition cartography plate"
							width="800"
							height="540"
							fetchpriority="high"
							class="h-auto w-full object-cover"
						/>
						<span data-sticker class="pw-sticker absolute top-3 left-3 bg-accent text-on-accent">
							ACTIVE: {loc(
								todayMission.mission.globalContext.cityLabel,
								expedition.locale
							).toUpperCase()}
						</span>
						<div
							class="pw-mono absolute right-3 bottom-3 left-3 flex items-center justify-between gap-2 border border-outline bg-surface-dark px-3 py-1 text-[11px] uppercase text-on-surface-dark"
						>
							<span>
								CHECKPOINT {String(expedition.completedCount).padStart(2, '0')} OF {String(
									expedition.totalMissionsCount
								).padStart(2, '0')}
							</span>
							<a
								href="/journey"
								class="inline-flex min-h-[44px] items-center font-bold text-accent underline"
							>
								INTERACTIVE MAP →
							</a>
						</div>
					</div>
				</div>
				<div
					class="pw-mono writing-vertical hidden py-2 text-[10px] font-bold uppercase tracking-widest text-on-surface-muted sm:block"
				>
					PATHWISE ARCHIVE // LIVING ATLAS 2026
				</div>
			</div>
		</div>
	</section>

	<!-- LIVE ADAPTIVE JOURNEY CONTROLS -->
	<AdaptiveControlBar />

	<!-- 02 // COLLECTIBLE BOARDING TICKET + ASYMMETRIC ADAPTIVE JOURNEY SPREAD -->
	<section data-scroll-band class="grid grid-cols-1 gap-8 lg:grid-cols-12">
		<!-- Left: Perforated Collectible Daily Boarding Ticket -->
		<div class="lg:col-span-5">
			<div class="mb-3 flex items-center justify-between">
				<span
					class="pw-mono border-2 border-outline bg-surface-card px-2.5 py-0.5 text-xs font-bold uppercase"
				>
					02 // {expedition.locale === 'id' ? 'TIKET MISI HARI INI' : "TODAY'S MISSION TICKET"}
				</span>
				<span data-sticker class="pw-sticker pw-sticker-right bg-accent text-on-accent">
					{todayMission.score.total}% FIT
				</span>
			</div>

			<div class="pw-ticket-wrap">
				<div class="pw-ticket-surface pw-card-shadow flex flex-col overflow-hidden">
					<div class="pw-halftone-lime relative bg-surface-dark p-6 text-on-surface-dark">
						<div class="flex items-start justify-between gap-3">
							<div>
								<span class="pw-mono text-xs font-bold uppercase text-accent">
									MISSION NO. {todayMission.mission.code.slice(-3)} // {loc(
										todayMission.mission.globalContext.cityLabel,
										expedition.locale
									).toUpperCase()}
								</span>
								<h2
									class="pw-display mt-2 text-4xl leading-[0.92] text-on-surface-dark sm:text-5xl"
								>
									{loc(todayMission.mission.title, expedition.locale).toUpperCase()}
								</h2>
							</div>
							<span
								class="pw-display shrink-0 whitespace-nowrap text-6xl leading-none text-primary sm:text-7xl"
							>
								{todayMission.mission.code.slice(-3)}
							</span>
						</div>
					</div>

					<div class="bg-surface-card p-6">
						<div class="flex flex-wrap gap-2">
							<span
								class="pw-mono border-2 border-outline bg-secondary px-2 py-0.5 text-xs font-bold uppercase text-on-secondary"
							>
								{todayMission.mission.category}
							</span>
							<span
								class="pw-mono border-2 border-outline bg-surface px-2 py-0.5 text-xs font-bold uppercase"
							>
								{todayMission.mission.level}
							</span>
						</div>

						<p class="mt-4 text-sm leading-relaxed text-on-surface">
							{loc(todayMission.mission.summary, expedition.locale)}
						</p>

						<div class="pw-ticket-perforation mt-5 grid grid-cols-3 gap-2 pt-4 text-xs">
							<div>
								<div class="pw-mono text-[10px] uppercase text-on-surface-muted">EST. TIME</div>
								<div class="pw-mono mt-0.5 font-bold">
									{todayMission.mission.durationMinutes} MIN
								</div>
							</div>
							<div>
								<div class="pw-mono text-[10px] uppercase text-on-surface-muted">COORDS</div>
								<div class="pw-mono mt-0.5 truncate font-bold">
									{todayMission.mission.globalContext.coordinates.split(',')[0]}
								</div>
							</div>
							<div>
								<div class="pw-mono text-[10px] uppercase text-on-surface-muted">REWARD</div>
								<div class="pw-mono mt-0.5 font-bold text-secondary">
									+{todayMission.mission.points} PTS
								</div>
							</div>
						</div>

						<!-- Barcode & Primary Action -->
						<div class="mt-5 flex items-center gap-3">
							<div class="pw-barcode hidden h-11 w-16 shrink-0 sm:block" aria-hidden="true"></div>
							<a
								href="/missions/{todayMission.mission.id}"
								onclick={() => audio.tap()}
								class="pw-btn pw-btn-primary flex-1 justify-between"
							>
								<span>{expedition.locale === 'id' ? 'BUKA MISI' : 'OPEN MISSION'}</span>
								<ArrowUpRight class="h-4 w-4" aria-hidden="true" />
							</a>
						</div>
					</div>
				</div>
			</div>
		</div>

		<!-- Right: Asymmetric Adaptive Journey Spread (1 Wide Lead + Staggered Mini-Tickets) -->
		<div class="lg:col-span-7">
			<div class="mb-3 flex flex-wrap items-end justify-between gap-2">
				<div>
					<span class="pw-mono text-xs font-bold uppercase text-secondary">
						03 // ADAPTIVE JOURNEY
					</span>
					<h2 class="pw-display-l text-on-surface">
						{expedition.locale === 'id' ? 'REKOMENDASI RUTEMU' : 'RECOMMENDED FOR YOUR ROUTE'}
					</h2>
				</div>
				<a
					href="/explore"
					class="pw-mono inline-flex min-h-[44px] items-center text-xs font-bold uppercase text-secondary underline"
				>
					{expedition.locale === 'id'
						? `ARSIP SEMUA ${MISSIONS.length} →`
						: `ARCHIVE ALL ${MISSIONS.length} →`}
				</a>
			</div>

			<div class="space-y-4">
				{#if leadNextMission}
					<div class="pw-ticket-wrap">
						<div
							class="pw-ticket-surface pw-card-shadow relative overflow-hidden p-5 sm:flex sm:items-center sm:justify-between sm:gap-5"
						>
							<span
								aria-hidden="true"
								class="pw-watermark pointer-events-none absolute -top-3 right-3 text-[110px]"
							>
								{leadNextMission.mission.code.slice(-2)}
							</span>
							<div class="relative z-10 min-w-0">
								<div class="pw-mono flex flex-wrap items-center gap-2 text-[11px] uppercase">
									<span
										class="border border-outline bg-accent px-2 py-0.5 font-bold text-on-accent"
									>
										NEXT BEST // {leadNextMission.score.total}% FIT
									</span>
									<span class="font-bold text-secondary">
										{leadNextMission.mission.code} · {loc(
											leadNextMission.mission.globalContext.cityLabel,
											expedition.locale
										)}
									</span>
									<span class="text-on-surface-muted">
										{leadNextMission.mission.durationMinutes} MIN · +{leadNextMission.mission
											.points}
										PTS
									</span>
								</div>
								<h3 class="pw-display mt-2 text-3xl leading-none text-on-surface sm:text-4xl">
									{loc(leadNextMission.mission.title, expedition.locale).toUpperCase()}
								</h3>
								<p class="mt-1.5 text-xs text-on-surface-muted">
									<strong>
										{expedition.locale === 'id' ? 'Alasan rekomendasi:' : 'Why recommended:'}
									</strong>
									{loc(leadNextMission.score.reason, expedition.locale)}
								</p>
							</div>
							<a
								href="/missions/{leadNextMission.mission.id}"
								onclick={() => audio.tap()}
								class="pw-btn pw-btn-dark relative z-10 mt-4 shrink-0 text-xs sm:mt-0"
							>
								<span>OPEN</span>
								<ArrowUpRight class="h-3.5 w-3.5" aria-hidden="true" />
							</a>
						</div>
					</div>
				{/if}

				<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
					{#each staggeredRoutePicks as item, i (item.mission.id)}
						<div animate:flip={{ duration: 320 }} class="pw-ticket-wrap {i === 1 ? 'sm:mt-4' : ''}">
							<div class="pw-ticket-surface pw-card flex h-full flex-col justify-between p-4">
								<div>
									<div class="pw-mono flex items-center justify-between text-[11px] uppercase">
										<span class="font-bold text-secondary">
											{item.mission.code} // {loc(
												item.mission.globalContext.cityLabel,
												expedition.locale
											)}
										</span>
										<span class="font-bold text-on-surface">{item.score.total}%</span>
									</div>
									<h3 class="pw-display mt-1.5 text-2xl leading-none text-on-surface">
										{loc(item.mission.title, expedition.locale).toUpperCase()}
									</h3>
									<p class="mt-1.5 text-xs text-on-surface-muted">
										{loc(item.score.reason, expedition.locale)}
									</p>
								</div>

								<div
									class="pw-ticket-perforation mt-3 flex items-center justify-between pt-2 text-xs"
								>
									<span class="pw-mono text-[11px] font-bold">
										{item.mission.durationMinutes}M · +{item.mission.points} PTS
									</span>
									<a
										href="/missions/{item.mission.id}"
										onclick={() => audio.tap()}
										class="pw-mono inline-flex min-h-[44px] items-center px-2 font-bold uppercase text-secondary underline"
									>
										OPEN ↗
									</a>
								</div>
							</div>
						</div>
					{/each}
				</div>
			</div>
		</div>
	</section>

	<!-- 04 // SKILL PROGRESSION CORRIDOR · DARK HALFTONE BAND -->
	<section
		data-scroll-band
		class="pw-halftone-lime relative -mx-4 overflow-hidden border-y-2 border-outline bg-surface-dark px-4 py-10 text-on-surface-dark md:-mx-10 md:px-10 lg:-mx-12 lg:px-12"
	>
		<span aria-hidden="true" class="pw-watermark-dark pointer-events-none absolute -top-6 right-8">
			04
		</span>
		<div
			class="relative z-10 flex flex-wrap items-end justify-between gap-4 border-b border-outline-subtle/30 pb-4"
		>
			<div>
				<span class="pw-mono text-xs font-bold uppercase text-accent">
					04 // SKILL PROGRESSION ROUTE
				</span>
				<h2 class="pw-display-l mt-1 text-on-surface-dark">EXPEDITION CHECKPOINT LINE</h2>
			</div>
			<span class="pw-mono text-xs uppercase text-outline-subtle">
				EACH CHECKPOINT UNLOCKS A VERIFIED PASSPORT STAMP
			</span>
		</div>

		<div class="relative z-10 mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
			{#each checkpoints as cp (cp.idx)}
				<a
					href="/missions/{cp.id}"
					onclick={() => audio.tap()}
					class="flex flex-col justify-between border-2 p-4 no-underline transition-transform duration-150 hover:-translate-y-1 {todayMission
						.mission.id === cp.id
						? 'border-outline bg-primary text-on-primary shadow-[4px_4px_0px_#D8F36A]'
						: expedition.state.completions[cp.id]
							? 'border-accent bg-surface-dark text-on-surface-dark hover:bg-accent hover:text-on-accent'
							: cp.unlocked
								? 'border-outline-subtle/40 bg-surface-dark text-on-surface-dark hover:border-accent'
								: 'border-outline-subtle/25 bg-surface-dark text-outline-subtle/60 hover:border-accent'}"
				>
					<div class="pw-mono flex items-center justify-between gap-2 text-[11px] uppercase">
						<span>
							{cp.idx} // {expedition.state.completions[cp.id]
								? 'CLEARED'
								: todayMission.mission.id === cp.id
									? 'CURRENT'
									: cp.unlocked
										? 'OPEN'
										: 'LOCKED'}
						</span>
						{#if expedition.state.completions[cp.id]}
							<span class="h-2.5 w-2.5 rounded-full bg-accent"></span>
						{:else if todayMission.mission.id === cp.id}
							<span class="h-2.5 w-2.5 rounded-full border-2 border-on-primary bg-surface-card"
							></span>
						{:else if !cp.unlocked}
							<Lock class="h-3.5 w-3.5" aria-hidden="true" />
						{:else}
							<span class="h-2.5 w-2.5 rounded-full border border-current"></span>
						{/if}
					</div>
					<div class="mt-4">
						<div class="pw-display text-3xl leading-none">{cp.city.toUpperCase()}</div>
						<div class="mt-1 text-xs opacity-85">{cp.skill}</div>
						<div class="pw-mono mt-2 text-[10px] opacity-70">{cp.coords}</div>
					</div>
				</a>
			{/each}
		</div>

		<div
			class="relative z-10 mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-outline-subtle/30 pt-4 text-xs"
		>
			<span>
				<strong class="text-accent">Milestone:</strong>
				Complete remaining missions to unlock all {MISSIONS.length} digital passport stamps.
			</span>
			<span class="pw-mono bg-accent px-2.5 py-1 font-bold uppercase text-on-accent">
				{MISSIONS.length - expedition.completedCount} MISSIONS REMAINING
			</span>
		</div>
	</section>

	<!-- 05 // CULTURAL SOUVENIR POSTCARD + 06 // ARCHIVAL EXPLORER RECORD -->
	<section data-scroll-band class="grid grid-cols-1 gap-6 lg:grid-cols-12">
		<div class="lg:col-span-6">
			<DailyLanguageCard />
		</div>

		<div class="pw-card flex flex-col justify-between p-6 lg:col-span-6">
			<div>
				<div
					class="flex flex-wrap items-center justify-between gap-2 border-b-2 border-outline pb-3"
				>
					<div>
						<span class="pw-mono text-xs uppercase text-on-surface-muted">
							06 // PASSPORT SUMMARY
						</span>
						<h2 class="pw-display mt-0.5 text-4xl text-on-surface">EXPLORER RECORD</h2>
					</div>
					<span class="pw-sticker bg-accent text-on-accent">VERIFIED ARCHIVE</span>
				</div>

				<div
					class="mt-6 grid grid-cols-2 divide-x-2 divide-y-2 divide-outline border-2 border-outline"
				>
					<div class="p-4">
						<div class="pw-mono text-[10px] uppercase text-on-surface-muted">TOTAL PTS</div>
						<div class="pw-display mt-1 text-5xl text-on-surface">{expedition.totalPoints}</div>
					</div>
					<div class="p-4">
						<div class="pw-mono text-[10px] uppercase text-on-surface-muted">MISSIONS DONE</div>
						<div class="pw-display mt-1 text-5xl text-on-surface">
							{expedition.completedCount}/{MISSIONS.length}
						</div>
					</div>
					<div class="p-4">
						<div class="pw-mono text-[10px] uppercase text-on-surface-muted">STAMPS</div>
						<div class="pw-display mt-1 text-5xl text-secondary">
							{String(expedition.completedCount).padStart(2, '0')}
						</div>
					</div>
					<div class="p-4">
						<div class="pw-mono text-[10px] uppercase text-on-surface-muted">CREW RANK</div>
						<div class="pw-display mt-1 text-5xl text-on-surface">
							{expedition.activeTeam ? `#0${expedition.activeTeam.rank}` : '--'}
						</div>
					</div>
				</div>
			</div>

			<div
				class="pw-mono mt-6 flex flex-wrap items-center justify-between gap-2 border-t-2 border-outline pt-4 text-xs uppercase text-on-surface-muted"
			>
				<span>
					{expedition.activeTeam
						? `${expedition.activeTeam.name} // ${expedition.activeTeam.totalPoints} PTS`
						: 'NO CREW ASSIGNED YET'}
				</span>
				<div class="flex gap-4">
					<a
						href="/passport"
						class="inline-flex min-h-[44px] items-center font-bold text-secondary underline"
					>
						OPEN PASSPORT →
					</a>
					<a
						href="/teams"
						class="inline-flex min-h-[44px] items-center font-bold text-on-surface underline"
					>
						TEAMS →
					</a>
				</div>
			</div>
		</div>
	</section>
</div>
