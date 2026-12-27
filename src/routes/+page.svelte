<script lang="ts">
	import { goto } from '$app/navigation';
	import PassportStamp from '#lib/components/domain/PassportStamp.svelte';
	import LanguageToggle from '#lib/components/layout/LanguageToggle.svelte';
	import SoundToggle from '#lib/components/layout/SoundToggle.svelte';
	import { MISSIONS } from '#lib/data/missions';
	import { loc } from '#lib/i18n';
	import { rankMissions } from '#lib/scoring/adaptive-journey';
	import { audio } from '#lib/stores/audio.svelte';
	import { expedition } from '#lib/stores/expedition.svelte';
	import { toasts } from '#lib/stores/toast.svelte';
	import { animateShowcaseHero } from '#lib/utils/motion';
	import { ArrowUpRight, Lock, Users } from 'lucide-svelte';
	import { onMount } from 'svelte';
	import { flip } from 'svelte/animate';

	let rootEl: HTMLElement | null = null;
	let windowFilter = $state<number>(0);

	const windowOptions = [
		{ labelId: 'SEMUA WAKTU', labelEn: 'ALL WINDOWS', mins: 0 },
		{ labelId: '15 MNT SPRINT', labelEn: '15 MIN SPRINT', mins: 15 },
		{ labelId: '30 MNT FOKUS', labelEn: '30 MIN FOCUS', mins: 30 },
		{ labelId: '45 MNT DEEP DIVE', labelEn: '45 MIN DEEP DIVE', mins: 45 },
		{ labelId: '60 MNT FIELDWORK', labelEn: '60 MIN FIELDWORK', mins: 60 }
	];

	let previewMissions = $derived.by(() => {
		const profile = {
			...expedition.state.profile,
			availableMinutes: windowFilter > 0 ? windowFilter : 45
		};
		const ranked = rankMissions(
			MISSIONS,
			profile,
			expedition.state.completions,
			expedition.activeTeam
		);
		return windowFilter > 0
			? ranked.filter((m) => m.mission.durationMinutes <= windowFilter)
			: ranked;
	});

	let featuredTicket = $derived(previewMissions[0] ?? expedition.rankedMissions[0]);
	let secondaryTickets = $derived(previewMissions.slice(1, 3));
	let crewMission = $derived(MISSIONS.find((m) => m.id === 'community-awareness') ?? MISSIONS[8]);

	const corridorCheckpoints = [
		{
			num: '01',
			status: 'done',
			city: 'Tokyo',
			track: 'Tech Profile',
			id: 'build-your-first-profile'
		},
		{
			num: '02',
			status: 'done',
			city: 'London',
			track: 'Daily Expression',
			id: 'daily-expression'
		},
		{
			num: '03',
			status: 'active',
			city: 'Seoul',
			track: 'Digital Safety',
			id: 'digital-awareness-poster'
		},
		{
			num: '04',
			status: 'next',
			city: 'Singapore',
			track: 'Cross-Culture',
			id: 'cross-culture-introduction'
		},
		{
			num: '05',
			status: 'open',
			city: 'Copenhagen',
			track: 'Green School',
			id: 'green-school-web'
		},
		{
			num: '06',
			status: 'locked',
			city: 'Global YEN',
			track: 'Community Impact',
			id: 'community-awareness'
		}
	];

	function launchJudgeDemo() {
		audio.correct();
		expedition.loadDemoPreset();
		toasts.push(
			expedition.locale === 'id'
				? 'Mode Demo Instan aktif! 2 stempel siap dijelajahi.'
				: 'Instant Demo Mode active! 2 stamps ready to explore.',
			'gold',
			3000
		);
		void goto('/dashboard');
	}

	onMount(() => {
		if (!rootEl) return;
		const ctx = animateShowcaseHero(rootEl);
		return () => ctx?.revert();
	});
</script>

<svelte:head>
	<title>PathWise — Langkah Dunia | Expedition Hub</title>
</svelte:head>

<div class="min-h-screen bg-surface text-on-surface" bind:this={rootEl}>
	<!-- TOP EDITORIAL DISPATCH BAR (1:1 STITCH) -->
	<div class="border-b-2 border-outline bg-surface-dark text-on-surface-dark">
		<div
			class="pw-mono mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-2 px-4 py-1.5 text-[11px] uppercase md:px-12"
		>
			<div class="flex items-center gap-4">
				<span class="inline-flex items-center gap-1.5">
					<span class="inline-block h-2 w-2 rounded-full bg-accent"></span>
					<span>ISSUE 04 // GLOBAL SKILL ATLAS</span>
				</span>
				<span class="hidden text-outline-subtle md:inline">|</span>
				<span class="hidden md:inline">35.6762° N, 139.6503° E</span>
			</div>
			<div class="flex items-center gap-3">
				<span>EXPLORER: {expedition.state.profile.displayName || 'GUEST'}</span>
				<span class="bg-accent px-1.5 py-0.5 font-bold text-on-accent">
					{expedition.totalPoints} PTS · {expedition.completedCount}/9 STAMPS
				</span>
			</div>
		</div>
	</div>

	<!-- PRIMARY EDITORIAL HEADER (1:1 STITCH) -->
	<header class="sticky top-0 z-30 border-b-2 border-outline bg-surface">
		<div
			class="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-4 py-3.5 md:px-12"
		>
			<a href="/" class="flex items-center gap-2 text-on-surface no-underline">
				<span class="pw-display text-[32px] leading-none md:text-[44px]">PATHWISE</span>
				<span
					class="pw-mono border border-outline bg-primary px-1.5 py-0.5 text-[11px] uppercase tracking-wider text-on-primary"
				>
					Langkah Dunia
				</span>
			</a>

			<nav aria-label="Expedition Hub Navigation" class="hidden items-center gap-1 lg:flex">
				<a
					href="#top"
					class="border-2 border-outline bg-accent px-4 py-1.5 text-sm font-bold uppercase text-on-accent"
				>
					Expedition Hub
				</a>
				<a
					href="#route-corridor"
					class="border-2 border-transparent px-4 py-1.5 text-sm font-bold uppercase text-secondary hover:border-outline hover:bg-secondary-tint"
				>
					Skill Atlas
				</a>
				<a
					href="#missions"
					class="border-2 border-transparent px-4 py-1.5 text-sm font-bold uppercase text-on-surface hover:border-outline hover:bg-surface-card"
				>
					Missions
				</a>
				<a
					href="#passport"
					class="border-2 border-transparent px-4 py-1.5 text-sm font-bold uppercase text-on-surface hover:border-outline hover:bg-surface-card"
				>
					Passport
				</a>
				<a
					href="#crew-ledger"
					class="border-2 border-transparent px-4 py-1.5 text-sm font-bold uppercase text-on-surface hover:border-outline hover:bg-surface-card"
				>
					Crews
				</a>
			</nav>

			<div class="flex items-center gap-2">
				<SoundToggle />
				<LanguageToggle />
				<a href="/onboarding" class="pw-btn pw-btn-primary text-xs sm:text-sm">
					<span>{expedition.locale === 'id' ? 'Mulai Misi' : 'Launch Mission'}</span>
					<ArrowUpRight class="h-4 w-4" aria-hidden="true" />
				</a>
			</div>
		</div>
	</header>

	<main id="top">
		<!-- 01 // FIELD DISPATCH HERO (1:1 STITCH) -->
		<section class="mx-auto max-w-[1600px] px-4 py-8 md:px-12 md:py-12">
			<div class="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
				<div class="space-y-6 lg:col-span-7">
					<div data-stagger class="flex flex-wrap items-center gap-3">
						<span
							class="pw-mono bg-secondary px-2.5 py-1 text-xs font-medium uppercase text-on-secondary"
						>
							01 // FIELD DISPATCH
						</span>
						<span class="pw-mono text-xs uppercase text-on-surface-muted">
							ADAPTIVE JOURNEY ENGINE
						</span>
					</div>

					<h1
						data-stagger
						class="pw-display text-[56px] leading-[0.92] text-on-surface sm:text-[78px] xl:text-[96px]"
					>
						{#if expedition.locale === 'id'}
							TEMUKAN JALURMU.<br />
							<span data-hero-highlight class="inline-block bg-surface-dark px-2.5 text-primary">
								JELAJAHI DUNIA.
							</span><br />
							BERI DAMPAK.
						{:else}
							FIND YOUR PATH.<br />
							<span data-hero-highlight class="inline-block bg-surface-dark px-2.5 text-primary">
								EXPLORE THE WORLD.
							</span><br />
							MAKE AN IMPACT.
						{/if}
					</h1>

					<div
						data-stagger
						class="grid grid-cols-1 gap-4 border-t-2 border-outline pt-5 sm:grid-cols-2"
					>
						<p class="text-sm leading-relaxed text-on-surface">
							{expedition.dict.landing.heroDesc}
						</p>
						<div class="border-2 border-outline bg-surface-muted p-4">
							<span class="pw-mono text-[11px] uppercase text-on-surface-muted">
								CURRENT EXPEDITION
							</span>
							<p class="mt-1 text-base font-bold text-on-surface">
								Young Explorers Global Skill Corridor
							</p>
							<p class="pw-mono mt-1.5 text-xs font-medium text-secondary">
								{expedition.overallProgressPct}% ROUTE COMPLETED · 9 MVP MISSIONS
							</p>
						</div>
					</div>

					<!-- Interactive Adaptive Time Window Filter (1:1 Stitch) -->
					<div data-stagger class="pw-card p-4">
						<div class="flex flex-wrap items-center justify-between gap-2">
							<span class="pw-mono text-xs font-medium uppercase text-on-surface">
								ADAPTIVE FILTER // SELECT AVAILABLE WINDOW
							</span>
							<span class="pw-mono text-xs uppercase text-secondary">
								SHOWING {previewMissions.length} OF 9 MISSIONS
							</span>
						</div>
						<div class="mt-3 flex flex-wrap gap-2">
							{#each windowOptions as opt (opt.mins)}
								<button
									type="button"
									onclick={() => {
										audio.tap();
										windowFilter = opt.mins;
									}}
									aria-pressed={windowFilter === opt.mins}
									class="pw-mono min-h-[38px] border-2 border-outline px-3 py-1.5 text-xs font-medium uppercase transition-colors {windowFilter ===
									opt.mins
										? 'bg-accent font-bold text-on-accent'
										: 'bg-surface-card text-on-surface hover:bg-surface-muted'}"
								>
									{expedition.locale === 'en' ? opt.labelEn : opt.labelId}
								</button>
							{/each}
						</div>
					</div>

					<div data-stagger class="flex flex-wrap gap-3">
						<a href="/onboarding" class="pw-btn pw-btn-primary px-6 py-3 text-sm">
							{expedition.dict.landing.startSetup}
							<ArrowUpRight class="h-4 w-4" aria-hidden="true" />
						</a>
						<button
							type="button"
							onclick={launchJudgeDemo}
							class="pw-btn pw-btn-lime px-6 py-3 text-sm"
						>
							{expedition.dict.landing.tryJudgeDemo}
						</button>
					</div>
				</div>

				<!-- Right Column: Framed Atlas Plate + Overlapping Active Checkpoint Ticket (1:1 Stitch) -->
				<div data-stagger class="relative lg:col-span-5">
					<div class="flex items-stretch gap-2">
						<div class="pw-card flex-1 p-3">
							<div
								class="pw-mono flex items-center justify-between border-b border-outline pb-2 text-[11px] uppercase"
							>
								<span>FIG 01. ABSTRACT ROUTE ATLAS</span>
								<span>SCALE 1:24M</span>
							</div>
							<div class="mt-2 overflow-hidden border border-outline bg-surface">
								<img
									src="/images/atlas-hub.png"
									alt="PathWise global inspiration route atlas"
									width="800"
									height="600"
									fetchpriority="high"
									class="h-auto w-full object-cover"
								/>
							</div>
						</div>
						<div
							class="pw-mono writing-vertical hidden py-2 text-[10px] uppercase tracking-widest text-on-surface-muted sm:block"
						>
							35.6762° N, 139.6503° E // LONDON → COPENHAGEN → SINGAPORE → TOKYO
						</div>
					</div>

					<!-- Overlapping Checkpoint Card (1:1 Stitch signature!) -->
					<div
						data-overlap-ticket
						class="pw-card-shadow relative z-10 -mt-10 ml-0 max-w-md p-4 sm:-ml-8 sm:p-5"
					>
						<div class="flex items-start justify-between gap-3">
							<div>
								<span
									class="pw-mono border border-outline bg-primary-tint px-2 py-0.5 text-[11px] uppercase text-on-surface"
								>
									ACTIVE CHECKPOINT // 01 OF 09
								</span>
								<h2 class="mt-2 text-lg font-bold text-on-surface">
									{loc(featuredTicket.mission.title, expedition.locale)}
								</h2>
								<p class="mt-1 text-xs text-on-surface-muted">
									{loc(featuredTicket.mission.globalContext.cityLabel, expedition.locale)},
									{loc(featuredTicket.mission.globalContext.countryLabel, expedition.locale)} — +{featuredTicket
										.mission.points} PTS
								</p>
							</div>
							<span class="pw-display text-5xl leading-none text-on-surface">
								{featuredTicket.mission.code.slice(-2)}
							</span>
						</div>
					</div>
				</div>
			</div>
		</section>

		<!-- 02 // DARK BAND: EXPEDITION ROUTE & CHECKPOINTS (1:1 STITCH) -->
		<section
			id="route-corridor"
			data-scroll-band
			class="border-y-2 border-outline bg-surface-dark py-10 text-on-surface-dark"
		>
			<div class="mx-auto max-w-[1600px] px-4 md:px-12">
				<div
					class="flex flex-wrap items-end justify-between gap-4 border-b border-outline-subtle/30 pb-5"
				>
					<div>
						<span class="pw-mono text-xs uppercase text-accent">
							02 // EXPEDITION ROUTE & CHECKPOINTS
						</span>
						<h2 class="pw-display mt-1 text-4xl text-on-surface-dark sm:text-6xl">
							GLOBAL SKILL CORRIDOR
						</h2>
					</div>
					<div class="pw-mono flex gap-6 text-xs uppercase">
						<div>
							<div class="text-outline-subtle">TOTAL POINTS</div>
							<div class="mt-0.5 font-bold text-accent">{expedition.totalPoints} / 1,100 PTS</div>
						</div>
						<div>
							<div class="text-outline-subtle">CHECKPOINTS</div>
							<div class="mt-0.5 font-bold text-on-surface-dark">
								{String(expedition.completedCount).padStart(2, '0')} / 09
							</div>
						</div>
					</div>
				</div>

				<div class="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
					{#each corridorCheckpoints as cp (cp.num)}
						<a
							href="/missions/{cp.id}"
							class="flex flex-col justify-between border-2 p-4 no-underline transition-colors {expedition
								.state.completions[cp.id]
								? 'border-accent bg-surface-dark text-on-surface-dark hover:bg-accent hover:text-on-accent'
								: cp.status === 'active'
									? 'border-outline bg-primary text-on-primary shadow-[4px_4px_0px_#D8F36A]'
									: cp.status === 'locked'
										? 'border-dashed border-outline-subtle/40 bg-surface-dark/70 text-outline-subtle'
										: 'border-outline-subtle/50 bg-surface-dark text-on-surface-dark hover:border-accent'}"
						>
							<div class="pw-mono flex items-center justify-between text-[11px] uppercase">
								<span>
									{cp.num} // {expedition.state.completions[cp.id]
										? 'DONE'
										: cp.status.toUpperCase()}
								</span>
								{#if expedition.state.completions[cp.id]}
									<span class="h-2.5 w-2.5 rounded-full bg-accent"></span>
								{:else if cp.status === 'locked'}
									<Lock class="h-3.5 w-3.5" aria-hidden="true" />
								{:else}
									<span class="h-2.5 w-2.5 rounded-full border-2 border-current"></span>
								{/if}
							</div>
							<div class="mt-4">
								<div class="text-base font-bold">{cp.city}</div>
								<div class="mt-0.5 text-xs opacity-80">{cp.track}</div>
							</div>
						</a>
					{/each}
				</div>

				<div
					class="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-outline-subtle/30 pt-4 text-xs"
				>
					<div class="flex flex-wrap items-center gap-2">
						<span class="pw-mono bg-accent px-2 py-0.5 font-bold uppercase text-on-accent">
							FIELD NOTE
						</span>
						<span class="text-on-surface-dark">{expedition.dict.common.globalInspirationNote}</span>
					</div>
					<a
						href="/journey"
						class="pw-mono font-bold uppercase text-accent underline underline-offset-4"
					>
						INSPECT FULL ATLAS →
					</a>
				</div>
			</div>
		</section>

		<!-- 03 // ADAPTIVE MISSION ARCHIVE — RECOMMENDED FIELD TICKETS (1:1 STITCH) -->
		<section id="missions" data-scroll-band class="mx-auto max-w-[1600px] px-4 py-12 md:px-12">
			<div class="flex flex-wrap items-end justify-between gap-4 border-b-2 border-outline pb-4">
				<div>
					<span
						class="pw-mono border border-outline bg-primary-tint px-2 py-0.5 text-xs uppercase text-on-surface"
					>
						03 // ADAPTIVE MISSION ARCHIVE
					</span>
					<h2 class="pw-display mt-2 text-4xl text-on-surface sm:text-6xl">
						RECOMMENDED FIELD TICKETS
					</h2>
				</div>
				<a href="/explore" class="pw-btn pw-btn-secondary text-xs">
					{expedition.dict.dashboard.viewAllMissions}
					<ArrowUpRight class="h-4 w-4" aria-hidden="true" />
				</a>
			</div>

			<div class="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
				<!-- Left Featured Ticket -->
				<div class="pw-ticket-wrap lg:col-span-5">
					<div class="pw-ticket-surface pw-card-shadow flex h-full flex-col justify-between p-6">
						<div>
							<div class="flex items-start justify-between gap-3">
								<div>
									<span
										class="pw-mono border border-outline bg-accent px-2 py-0.5 text-xs font-bold uppercase text-on-accent"
									>
										TOP MATCH // {featuredTicket.score.total}% FIT
									</span>
									<p class="pw-mono mt-2 text-xs uppercase text-on-surface-muted">
										{featuredTicket.mission.code} // {loc(
											featuredTicket.mission.globalContext.cityLabel,
											expedition.locale
										)}
									</p>
								</div>
								<span class="pw-display text-6xl leading-none text-on-surface">
									{featuredTicket.mission.code.slice(-3)}
								</span>
							</div>

							<h3 class="mt-3 text-2xl font-bold text-on-surface">
								{loc(featuredTicket.mission.title, expedition.locale)}
							</h3>
							<p class="mt-2 text-sm leading-relaxed text-on-surface-muted">
								{loc(featuredTicket.mission.summary, expedition.locale)}
							</p>
						</div>

						<div class="mt-6">
							<div class="grid grid-cols-3 gap-2 border-t-2 border-outline pt-4 text-xs">
								<div>
									<div class="pw-mono text-[10px] uppercase text-on-surface-muted">DURATION</div>
									<div class="pw-mono mt-0.5 font-bold">
										{featuredTicket.mission.durationMinutes} MIN
									</div>
								</div>
								<div>
									<div class="pw-mono text-[10px] uppercase text-on-surface-muted">DIFFICULTY</div>
									<div class="pw-mono mt-0.5 font-bold uppercase">
										{featuredTicket.mission.level}
									</div>
								</div>
								<div>
									<div class="pw-mono text-[10px] uppercase text-on-surface-muted">REWARD</div>
									<div class="pw-mono mt-0.5 font-bold text-secondary">
										+{featuredTicket.mission.points} PTS
									</div>
								</div>
							</div>

							<a
								href="/missions/{featuredTicket.mission.id}"
								class="pw-btn pw-btn-primary mt-5 w-full justify-between"
							>
								<span>LAUNCH {featuredTicket.mission.code}</span>
								<ArrowUpRight class="h-4 w-4" aria-hidden="true" />
							</a>
						</div>
					</div>
				</div>

				<!-- Right Asymmetric Tickets + Team Challenge Card -->
				<div class="flex flex-col gap-5 lg:col-span-7">
					<div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
						{#each secondaryTickets as item (item.mission.id)}
							<div animate:flip={{ duration: 300 }} class="pw-ticket-wrap">
								<div class="pw-ticket-surface pw-card flex h-full flex-col justify-between p-5">
									<div>
										<div class="flex items-start justify-between gap-2">
											<span class="pw-mono text-xs uppercase text-secondary">
												{item.mission.code} // {loc(
													item.mission.globalContext.cityLabel,
													expedition.locale
												)}
											</span>
											<span class="pw-display text-4xl leading-none text-on-surface">
												{item.mission.code.slice(-3)}
											</span>
										</div>
										<h3 class="mt-2 text-lg font-bold text-on-surface">
											{loc(item.mission.title, expedition.locale)}
										</h3>
										<p class="mt-1.5 text-xs leading-relaxed text-on-surface-muted">
											{loc(item.mission.summary, expedition.locale)}
										</p>
									</div>

									<div
										class="mt-4 flex items-center justify-between border-t border-outline-subtle pt-3"
									>
										<span class="pw-mono text-xs text-on-surface-muted">
											{item.mission.durationMinutes} MIN · +{item.mission.points} PTS
										</span>
										<a
											href="/missions/{item.mission.id}"
											class="pw-btn pw-btn-blue min-h-[34px] px-3 py-1 text-xs"
										>
											OPEN <ArrowUpRight class="h-3.5 w-3.5" aria-hidden="true" />
										</a>
									</div>
								</div>
							</div>
						{/each}
					</div>

					<!-- Team Challenge Pink Tint Ticket (1:1 Stitch) -->
					<div class="border-2 border-outline bg-primary-tint p-5">
						<div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
							<div class="flex items-start gap-4">
								<span class="pw-display text-5xl leading-none text-on-surface">009</span>
								<div>
									<span class="pw-mono text-xs uppercase text-on-surface-muted">
										{crewMission.code} // GLOBAL YEN · TEAM CHALLENGE
									</span>
									<h3 class="mt-1 text-lg font-bold text-on-surface">
										{loc(crewMission.title, expedition.locale)}
									</h3>
									<p class="mt-0.5 text-xs text-on-surface-muted">
										{loc(crewMission.summary, expedition.locale)}
									</p>
								</div>
							</div>
							<a href="/teams" class="pw-btn pw-btn-secondary shrink-0 text-xs">
								JOIN CREW
								<Users class="h-4 w-4" aria-hidden="true" />
							</a>
						</div>
					</div>
				</div>
			</div>
		</section>

		<!-- 04 // DIGITAL PASSPORT & 05 // CREW LEDGER (1:1 STITCH) -->
		<section data-scroll-band class="mx-auto max-w-[1600px] px-4 pb-14 md:px-12">
			<div class="grid grid-cols-1 gap-6 lg:grid-cols-12">
				<div id="passport" class="pw-card p-6 lg:col-span-7">
					<div
						class="flex flex-wrap items-center justify-between gap-2 border-b-2 border-outline pb-4"
					>
						<div>
							<span class="pw-mono text-xs uppercase text-secondary">04 // DIGITAL PASSPORT</span>
							<h2 class="pw-display mt-1 text-4xl text-on-surface">VERIFIED EXPEDITION STAMPS</h2>
						</div>
						<span
							class="pw-mono rounded-full border-2 border-dashed border-outline bg-accent px-3 py-1 text-xs font-bold uppercase text-on-accent"
						>
							{String(expedition.completedCount).padStart(2, '0')} STAMPS COLLECTED
						</span>
					</div>

					<div class="mt-6 grid grid-cols-2 justify-items-center gap-4 sm:grid-cols-4">
						{#each MISSIONS.slice(0, 4) as m (m.id)}
							<a href="/missions/{m.id}" class="no-underline">
								<PassportStamp
									mission={m}
									unlocked={Boolean(expedition.state.completions[m.id])}
									completedAt={expedition.state.completions[m.id]?.completedAt}
								/>
							</a>
						{/each}
					</div>

					<div
						class="pw-mono mt-5 flex items-center justify-between border-t border-outline-subtle pt-3 text-[11px] uppercase text-on-surface-muted"
					>
						<span>CLICK ANY STAMP TO INSPECT MISSION ENTRY</span>
						<a href="/passport" class="font-bold text-secondary underline">OPEN PASSPORT →</a>
					</div>
				</div>

				<div id="crew-ledger" class="pw-card p-6 lg:col-span-5">
					<div class="flex items-start justify-between gap-2 border-b-2 border-outline pb-4">
						<div>
							<span class="pw-mono text-xs uppercase text-on-surface-muted">
								05 // YEN CREW STANDINGS
							</span>
							<h2 class="pw-display mt-1 text-4xl text-on-surface">CONTRIBUTION LEDGER</h2>
						</div>
						<span
							class="pw-mono bg-surface-dark px-2.5 py-1 text-xs font-bold uppercase text-on-surface-dark"
						>
							{expedition.activeTeam ? `RANK #0${expedition.activeTeam.rank}` : 'LIVE'}
						</span>
					</div>

					<div class="mt-4 divide-y divide-outline-subtle">
						{#each expedition.teamsWithLiveScores as team (team.id)}
							<div
								class="flex items-center justify-between gap-3 px-2 py-3 text-sm {team.hasCurrentUser
									? 'bg-accent font-bold text-on-accent'
									: ''}"
							>
								<div>
									<div class="font-bold">{team.rank}. {team.name}</div>
									<div class="pw-mono text-[11px] uppercase opacity-75">
										{team.code} · {team.totalMissions} MISSIONS
									</div>
								</div>
								<span class="pw-mono font-bold">{team.totalPoints} PTS</span>
							</div>
						{/each}
					</div>

					<a href="/teams" class="pw-btn pw-btn-secondary mt-4 w-full text-xs">
						OPEN TEAMS & LEADERBOARD <ArrowUpRight class="h-4 w-4" aria-hidden="true" />
					</a>
				</div>
			</div>
		</section>
	</main>

	<footer class="border-t-2 border-outline bg-surface-card">
		<div
			class="pw-mono mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-2 px-4 py-5 text-xs uppercase text-on-surface-muted md:px-12"
		>
			<span>PATHWISE — LANGKAH DUNIA // EDITION 2026</span>
			<span>THE WORLD IS THE CLASSROOM.</span>
		</div>
	</footer>
</div>
