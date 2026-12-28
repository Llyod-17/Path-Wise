<script lang="ts">
	import { goto } from '$app/navigation';
	import MissionTicket from '#lib/components/domain/MissionTicket.svelte';
	import PassportStamp from '#lib/components/domain/PassportStamp.svelte';
	import LanguageToggle from '#lib/components/layout/LanguageToggle.svelte';
	import SoundToggle from '#lib/components/layout/SoundToggle.svelte';
	import PathWiseLogo from '#lib/components/ui/PathWiseLogo.svelte';
	import { CITIES, COUNTRIES, getCitiesByCountry } from '#lib/data/geography';
	import { MISSIONS } from '#lib/data/missions';
	import { loc } from '#lib/i18n';
	import { rankMissions } from '#lib/scoring/adaptive-journey';
	import { audio } from '#lib/stores/audio.svelte';
	import { expedition } from '#lib/stores/expedition.svelte';
	import { toasts } from '#lib/stores/toast.svelte';
	import { animateShowcaseHero, smoothScrollToSection } from '#lib/utils/motion';
	import { ArrowUpRight, Lock, Users } from 'lucide-svelte';
	import { onMount, tick } from 'svelte';
	import { flip } from 'svelte/animate';

	let rootEl: HTMLElement | null = null;
	let navEl = $state<HTMLElement | null>(null);
	let windowFilter = $state<number>(0);
	let activeSection = $state<'top' | 'route-corridor' | 'missions' | 'passport' | 'crew-ledger'>(
		'top'
	);
	let scrollProgress = $state(0);
	let indicatorX = $state(0);
	let indicatorW = $state(0);
	let indicatorReady = $state(false);
	let indicatorAnimated = $state(false);
	let isProgrammaticScroll = false;

	const landingNavItems = [
		{ id: 'top' as const, labelId: 'Expedition Hub', labelEn: 'Expedition Hub' },
		{ id: 'route-corridor' as const, labelId: 'Skill Atlas', labelEn: 'Skill Atlas' },
		{ id: 'missions' as const, labelId: 'Misi', labelEn: 'Missions' },
		{ id: 'passport' as const, labelId: 'Paspor', labelEn: 'Passport' },
		{ id: 'crew-ledger' as const, labelId: 'Kru', labelEn: 'Crews' }
	];

	async function syncNavIndicator() {
		await tick();
		if (!navEl) return;
		const activeEl = navEl.querySelector<HTMLElement>(`a[data-section="${activeSection}"]`);
		if (!activeEl) {
			indicatorReady = false;
			return;
		}
		indicatorX = activeEl.offsetLeft;
		indicatorW = activeEl.offsetWidth;
		indicatorReady = true;
		if (!indicatorAnimated && typeof window !== 'undefined') {
			window.requestAnimationFrame(() => {
				indicatorAnimated = true;
			});
		}
	}

	function navigateToSection(
		e: MouseEvent,
		id: 'top' | 'route-corridor' | 'missions' | 'passport' | 'crew-ledger'
	) {
		e.preventDefault();
		audio.tap();
		activeSection = id;
		isProgrammaticScroll = true;
		if (typeof window !== 'undefined') {
			window.history.replaceState(window.history.state, '', `#${id}`);
		}
		smoothScrollToSection(id, {
			offsetY: id === 'top' ? 0 : 92,
			duration: 0.78,
			onComplete: () => {
				isProgrammaticScroll = false;
			}
		});
	}

	$effect(() => {
		const _sec = activeSection;
		const _loc = expedition.locale;
		if (_sec || _loc) {
			void syncNavIndicator();
		}
	});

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
		const unlocked = ranked.filter((m) => expedition.isMissionUnlocked(m.mission.id));
		const pool = unlocked.length > 0 ? unlocked : ranked;
		return windowFilter > 0 ? pool.filter((m) => m.mission.durationMinutes <= windowFilter) : pool;
	});

	let featuredTicket = $derived(
		previewMissions[0] ?? expedition.recommendedMissions[0] ?? expedition.rankedMissions[0]
	);
	let secondaryTickets = $derived(previewMissions.slice(1, 3));
	let crewMission = $derived(MISSIONS.find((m) => m.id === 'community-awareness') ?? MISSIONS[8]);

	let corridorCheckpoints = $derived.by(() => {
		const sortedCountries = [...COUNTRIES].sort((a, b) => a.order - b.order);
		let activeAssigned = false;

		return sortedCountries
			.map((country, idx) => {
				const city = getCitiesByCountry(country.id)[0];
				const mission = city ? expedition.getCityMissions(city.id)[0] : undefined;
				if (!city || !mission) return null;

				const cleared = Boolean(expedition.state.completions[mission.id]);
				const unlocked = expedition.isMissionUnlocked(mission.id);
				let status: 'cleared' | 'active' | 'open' | 'locked' = 'open';
				if (cleared) {
					status = 'cleared';
				} else if (!unlocked) {
					status = 'locked';
				} else if (!activeAssigned) {
					status = 'active';
					activeAssigned = true;
				}

				return {
					num: String(idx + 1).padStart(2, '0'),
					status,
					city: loc(city.label, expedition.locale),
					countryCode: country.code,
					track: loc(mission.title, expedition.locale),
					id: mission.id,
					countryId: country.id
				};
			})
			.filter((item): item is NonNullable<typeof item> => item !== null);
	});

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
		const ctx = rootEl ? animateShowcaseHero(rootEl) : null;
		void syncNavIndicator();

		const sectionIds: Array<'top' | 'route-corridor' | 'missions' | 'passport' | 'crew-ledger'> = [
			'top',
			'route-corridor',
			'missions',
			'passport',
			'crew-ledger'
		];

		const updateScrollState = () => {
			const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
			scrollProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll));

			if (isProgrammaticScroll) return;
			const probeY = window.scrollY + 180;
			let current: (typeof sectionIds)[number] = 'top';
			for (const id of sectionIds) {
				const el = document.getElementById(id);
				if (!el) continue;
				const top = el.getBoundingClientRect().top + window.scrollY;
				if (probeY >= top) current = id;
			}
			if (
				window.scrollY > 40 &&
				window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40
			) {
				current = 'crew-ledger';
			}
			activeSection = current;
		};

		const onResize = () => {
			void syncNavIndicator();
			updateScrollState();
		};

		const onHashChange = () => {
			const nextHash = window.location.hash.replace(/^#/, '');
			if (sectionIds.includes(nextHash as (typeof sectionIds)[number])) {
				const targetId = nextHash as (typeof sectionIds)[number];
				activeSection = targetId;
				isProgrammaticScroll = true;
				smoothScrollToSection(targetId, {
					offsetY: targetId === 'top' ? 0 : 92,
					duration: 0.72,
					onComplete: () => {
						isProgrammaticScroll = false;
					}
				});
			}
		};

		window.addEventListener('scroll', updateScrollState, { passive: true });
		window.addEventListener('resize', onResize);
		window.addEventListener('hashchange', onHashChange);

		// Handle direct hash navigation like http://localhost:5173/#passport smoothly on mount
		const initialHash = window.location.hash.replace(/^#/, '');
		if (sectionIds.includes(initialHash as (typeof sectionIds)[number])) {
			const targetId = initialHash as (typeof sectionIds)[number];
			activeSection = targetId;
			if (targetId !== 'top') {
				isProgrammaticScroll = true;
				window.requestAnimationFrame(() => {
					smoothScrollToSection(targetId, {
						offsetY: 92,
						duration: 0.72,
						onComplete: () => {
							isProgrammaticScroll = false;
						}
					});
				});
			}
		} else {
			updateScrollState();
		}

		return () => {
			ctx?.revert();
			window.removeEventListener('scroll', updateScrollState);
			window.removeEventListener('resize', onResize);
			window.removeEventListener('hashchange', onHashChange);
		};
	});
</script>

<svelte:head>
	<title>PathWise | The Unconventional Atlas · Expedition Hub</title>
</svelte:head>

<div class="min-h-screen text-on-surface" bind:this={rootEl}>
	<a
		href="#top"
		class="pw-mono sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:border-2 focus:border-outline focus:bg-accent focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:uppercase focus:text-on-accent"
	>
		{expedition.locale === 'id' ? 'Lewati ke konten utama' : 'Skip to main content'}
	</a>
	<!-- TOP EDITORIAL DISPATCH BAR -->
	<div class="border-b-2 border-outline bg-surface-dark text-on-surface-dark">
		<div
			class="pw-mono mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-2 px-4 py-1.5 text-[11px] uppercase md:px-12"
		>
			<div class="flex items-center gap-4">
				<span class="inline-flex items-center gap-1.5">
					<span class="inline-block h-2 w-2 rounded-full bg-accent"></span>
					<span>THE UNCONVENTIONAL ATLAS // EDITION 2026</span>
				</span>
				<span class="hidden text-outline-subtle md:inline">|</span>
				<span class="hidden md:inline">35.6762° N, 139.6503° E</span>
			</div>
			<div class="flex items-center gap-3">
				<span>EXPLORER: {expedition.state.profile.displayName || 'GUEST'}</span>
				<span class="bg-accent px-1.5 py-0.5 font-bold text-on-accent">
					{expedition.totalPoints} PTS · {expedition.completedCount}/{expedition.totalMissionsCount} STAMPS
				</span>
			</div>
		</div>
	</div>

	<!-- PRIMARY EDITORIAL HEADER -->
	<header class="sticky top-0 z-30 border-b-2 border-outline bg-surface">
		<div
			class="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-4 py-3.5 md:px-12"
		>
			<a
				href="/"
				onclick={() => audio.tap()}
				aria-label="PathWise Home"
				class="text-on-surface no-underline"
			>
				<PathWiseLogo variant="lockup" tag="LANGKAH DUNIA" size="md" />
			</a>

			<nav
				bind:this={navEl}
				aria-label="Expedition Hub Navigation"
				class="relative hidden items-center gap-1 lg:flex"
			>
				<span
					class="pw-nav-indicator {indicatorAnimated ? 'is-animated' : ''}"
					aria-hidden="true"
					style="transform: translateX({indicatorX}px); width: {indicatorW}px; opacity: {indicatorReady
						? 1
						: 0};"
				></span>

				{#each landingNavItems as item (item.id)}
					<a
						href="#{item.id}"
						data-section={item.id}
						onclick={(e) => navigateToSection(e, item.id)}
						aria-current={activeSection === item.id ? 'location' : undefined}
						class="relative z-10 px-4 py-1.5 text-sm font-bold uppercase transition-colors {activeSection ===
						item.id
							? indicatorReady
								? 'text-on-accent'
								: 'border-2 border-outline bg-accent text-on-accent'
							: 'border-2 border-transparent text-on-surface hover:text-secondary'}"
					>
						{expedition.locale === 'id' ? item.labelId : item.labelEn}
					</a>
				{/each}
			</nav>

			<div class="flex items-center gap-2">
				<SoundToggle />
				<LanguageToggle />
				<a href="/onboarding" class="pw-btn pw-btn-primary text-xs sm:text-sm">
					<span>{expedition.locale === 'id' ? 'Mulai Ekspedisi' : 'Start Expedition'}</span>
					<ArrowUpRight class="h-4 w-4" aria-hidden="true" />
				</a>
			</div>
		</div>
		<!-- Live Signal Lime Scroll Progress Ribbon -->
		<div class="h-1 w-full overflow-hidden bg-surface-muted" aria-hidden="true">
			<div
				class="h-full w-full origin-left bg-primary"
				style="transform: scaleX({scrollProgress})"
			></div>
		</div>
	</header>

	<main id="top" class="scroll-mt-24">
		<!-- 01 // LIVING ATLAS COLLAGE HERO (TYPOGRAPHY AS ARCHITECTURE + BROKEN GRID) -->
		<section class="relative overflow-x-clip">
			<div class="relative mx-auto max-w-[1600px] px-4 py-8 md:px-12 md:py-12">
				<!-- Giant Architectural Watermark -->
				<span
					aria-hidden="true"
					class="pw-watermark pointer-events-none absolute top-2 left-4 z-0 hidden lg:block"
				>
					01
				</span>

				<div class="relative z-10 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
					<!-- Left Architectural Display Column (bleeds slightly over atlas frame on desktop) -->
					<div class="space-y-6 lg:col-span-7">
						<div data-stagger class="flex flex-wrap items-center gap-3">
							<span data-sticker class="pw-sticker bg-accent text-on-accent">
								LIVING ATLAS // 2026
							</span>
							<span class="pw-mono text-xs font-bold uppercase text-secondary">
								01 // ADAPTIVE JOURNEY ENGINE
							</span>
						</div>

						<h1 data-stagger class="pw-display-xl relative z-20 text-on-surface lg:-mr-14">
							{#if expedition.locale === 'id'}
								TEMUKAN<br />
								<span
									data-hero-highlight
									class="inline-block border-2 border-outline bg-surface-dark px-3 text-primary shadow-[5px_5px_0px_#FF5938]"
								>
									DUNIA BARUMU.
								</span><br />
								BERI DAMPAK.
							{:else}
								FIND YOUR<br />
								<span
									data-hero-highlight
									class="inline-block border-2 border-outline bg-surface-dark px-3 text-primary shadow-[5px_5px_0px_#FF5938]"
								>
									NEXT WORLD.
								</span><br />
								MAKE AN IMPACT.
							{/if}
						</h1>

						<div
							data-stagger
							class="grid grid-cols-1 gap-5 border-t-2 border-outline pt-5 sm:grid-cols-12"
						>
							<p class="text-sm leading-relaxed text-on-surface sm:col-span-7">
								{expedition.dict.landing.heroDesc}
							</p>
							<div class="border-l-2 border-outline pl-4 sm:col-span-5">
								<span class="pw-mono text-[10px] uppercase text-on-surface-muted">
									ACTIVE CORRIDOR // YEN
								</span>
								<p class="pw-display mt-0.5 text-4xl leading-none text-on-surface">
									{expedition.overallProgressPct}% ROUTE
								</p>
								<p class="pw-mono mt-1 text-xs font-bold text-secondary">
									{expedition.totalMissionsCount} MISSIONS · {CITIES.length} CITY NODES
								</p>
							</div>
						</div>

						<!-- Interactive Adaptive Time Window Filter -->
						<div data-stagger class="pw-card p-4">
							<div class="flex flex-wrap items-center justify-between gap-2">
								<span class="pw-mono text-xs font-bold uppercase text-on-surface">
									ADAPTIVE FILTER // SELECT AVAILABLE WINDOW
								</span>
								<span class="pw-mono text-xs font-bold uppercase text-secondary">
									{previewMissions.length} OF {expedition.totalMissionsCount} MATCHED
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
										class="pw-mono min-h-[40px] border-2 border-outline px-3 py-1.5 text-xs font-bold uppercase transition-colors {windowFilter ===
										opt.mins
											? 'bg-accent text-on-accent shadow-[2px_2px_0px_#191919]'
											: 'bg-surface-card text-on-surface hover:bg-surface-muted'}"
									>
										{expedition.locale === 'en' ? opt.labelEn : opt.labelId}
									</button>
								{/each}
							</div>
						</div>

						<div data-stagger class="flex flex-wrap gap-3">
							<a href="/onboarding" class="pw-btn pw-btn-primary px-6 py-3 text-sm">
								<span>{expedition.dict.landing.startSetup}</span>
								<ArrowUpRight class="h-4 w-4" aria-hidden="true" />
							</a>
							<button
								type="button"
								onclick={launchJudgeDemo}
								class="pw-btn pw-btn-secondary px-6 py-3 text-sm"
							>
								{expedition.dict.landing.tryJudgeDemo}
							</button>
						</div>
					</div>

					<!-- Right Column: Risograph Halftone Atlas Plate + Crop Marks + Overlapping Perforated Ticket -->
					<div data-stagger class="relative mt-2 lg:col-span-5 lg:mt-6">
						<div class="flex items-stretch gap-2">
							<div
								class="pw-crop-frame pw-halftone pw-riso-hover flex-1 border-2 border-outline bg-surface-card p-3 shadow-[6px_6px_0px_#191919]"
							>
								<div
									class="pw-mono flex items-center justify-between border-b-2 border-outline bg-surface-card px-2 py-1.5 text-[11px] font-bold uppercase"
								>
									<span>PLATE 01 // EXPERIMENTAL ATLAS</span>
									<span class="text-secondary">SCALE 1:24M</span>
								</div>
								<div class="relative mt-2 overflow-hidden border-2 border-outline bg-surface">
									<img
										src="/images/atlas-hub.png"
										alt="PathWise global inspiration route atlas"
										width="800"
										height="600"
										fetchpriority="high"
										class="h-auto w-full object-cover"
									/>
									<span
										data-sticker
										class="pw-sticker pw-sticker-right absolute top-3 right-3 bg-surface-dark text-accent"
									>
										{CITIES.length} CITY NODES
									</span>
								</div>
							</div>
							<div
								class="pw-mono writing-vertical hidden py-2 text-[10px] font-bold uppercase tracking-widest text-on-surface-muted sm:block"
							>
								35.6762° N, 139.6503° E // LONDON → COPENHAGEN → SINGAPORE → TOKYO
							</div>
						</div>

						<!-- Overlapping Perforated Active Checkpoint Boarding Ticket -->
						<div
							data-overlap-ticket
							class="pw-card-shadow relative z-20 -mt-8 ml-0 max-w-md overflow-hidden sm:-ml-10"
						>
							<div
								class="pw-mono flex items-center justify-between border-b-2 border-outline bg-surface-dark px-4 py-1.5 text-[10px] font-bold uppercase text-accent"
							>
								<span>ACTIVE CHECKPOINT // {featuredTicket.mission.code}</span>
								<span>+{featuredTicket.mission.points} PTS</span>
							</div>
							<div class="grid grid-cols-12 items-stretch bg-surface-card">
								<div class="col-span-9 p-4">
									<h2 class="pw-display text-3xl leading-none text-on-surface">
										{loc(featuredTicket.mission.title, expedition.locale).toUpperCase()}
									</h2>
									<p class="pw-mono mt-1.5 text-[11px] uppercase text-secondary">
										{loc(featuredTicket.mission.globalContext.cityLabel, expedition.locale)},
										{loc(featuredTicket.mission.globalContext.countryLabel, expedition.locale)}
									</p>
								</div>
								<div
									class="pw-halftone col-span-3 flex flex-col items-center justify-between border-l-2 border-dashed border-outline bg-surface p-3 text-center"
								>
									<span class="pw-display text-4xl leading-none text-on-surface">
										{featuredTicket.mission.code.slice(-2)}
									</span>
									<div class="pw-barcode mt-2 h-4 w-full" aria-hidden="true"></div>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		</section>

		<!-- 02 // DARK HALFTONE BAND: EXPEDITION ROUTE & CHECKPOINTS -->
		<section
			id="route-corridor"
			data-scroll-band
			class="pw-halftone-lime relative scroll-mt-24 overflow-hidden border-y-2 border-outline bg-surface-dark py-12 text-on-surface-dark"
		>
			<span
				aria-hidden="true"
				class="pw-watermark-dark pointer-events-none absolute -top-6 right-8 z-0"
			>
				02
			</span>
			<div class="relative z-10 mx-auto max-w-[1600px] px-4 md:px-12">
				<div
					class="flex flex-wrap items-end justify-between gap-4 border-b border-outline-subtle/30 pb-5"
				>
					<div>
						<span class="pw-mono text-xs font-bold uppercase text-accent">
							02 // EXPERIMENTAL CARTOGRAPHY CORRIDOR
						</span>
						<h2 class="pw-display-l mt-1 text-on-surface-dark">GLOBAL SKILL CORRIDOR</h2>
					</div>
					<div class="pw-mono flex gap-8 text-xs uppercase">
						<div>
							<div class="text-outline-subtle">
								{expedition.locale === 'id' ? 'TOTAL POIN' : 'TOTAL POINTS'}
							</div>
							<div class="pw-display mt-0.5 text-4xl leading-none text-accent">
								{expedition.totalPoints} / {expedition.maxTotalPoints.toLocaleString('en-US')}
							</div>
						</div>
						<div>
							<div class="text-outline-subtle">CHECKPOINTS</div>
							<div class="pw-display mt-0.5 text-4xl leading-none text-on-surface-dark">
								{String(expedition.completedCount).padStart(2, '0')} / {String(
									expedition.totalMissionsCount
								).padStart(2, '0')}
							</div>
						</div>
					</div>
				</div>

				<div class="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
					{#each corridorCheckpoints as cp (cp.num)}
						<a
							href="/missions/{cp.id}"
							data-scroll-item
							onclick={() => audio.tap()}
							class="flex flex-col justify-between border-2 p-4 no-underline transition-transform duration-150 hover:-translate-y-1 {cp.status ===
							'cleared'
								? 'border-accent bg-surface-dark text-on-surface-dark hover:bg-accent hover:text-on-accent'
								: cp.status === 'active'
									? 'border-outline bg-primary text-on-primary shadow-[4px_4px_0px_#D8F36A]'
									: cp.status === 'locked'
										? 'border-dashed border-outline-subtle/40 bg-surface-dark/70 text-outline-subtle'
										: 'border-outline-subtle/50 bg-surface-dark text-on-surface-dark hover:border-accent'}"
						>
							<div class="pw-mono flex items-center justify-between text-[11px] uppercase">
								<span>
									{cp.num} // {cp.status.toUpperCase()}
								</span>
								{#if cp.status === 'cleared'}
									<span class="h-2.5 w-2.5 rounded-full bg-accent"></span>
								{:else if cp.status === 'locked'}
									<Lock class="h-3.5 w-3.5" aria-hidden="true" />
								{:else}
									<span class="h-2.5 w-2.5 rounded-full border-2 border-current"></span>
								{/if}
							</div>
							<div class="mt-4">
								<div class="pw-display text-3xl leading-none">{cp.city.toUpperCase()}</div>
								<div class="pw-mono mt-1 line-clamp-2 text-[11px] opacity-85">{cp.track}</div>
							</div>
						</a>
					{/each}
				</div>

				<div
					class="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-outline-subtle/30 pt-4 text-xs"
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
						OPEN LIVING ATLAS →
					</a>
				</div>
			</div>
		</section>

		<!-- 03 // ADAPTIVE MISSION ARCHIVE · ASYMMETRIC TICKET SPREAD -->
		<section
			id="missions"
			data-scroll-band
			class="relative mx-auto max-w-[1600px] scroll-mt-24 px-4 py-14 md:px-12"
		>
			<span
				aria-hidden="true"
				class="pw-watermark pointer-events-none absolute top-4 right-8 z-0 hidden md:block"
			>
				03
			</span>
			<div
				class="relative z-10 flex flex-wrap items-end justify-between gap-4 border-b-2 border-outline pb-4"
			>
				<div>
					<span class="pw-mono text-xs font-bold uppercase text-secondary">
						03 // ADAPTIVE MISSION ARCHIVE
					</span>
					<h2 class="pw-display-l mt-1 text-on-surface">RECOMMENDED FIELD TICKETS</h2>
				</div>
				<a href="/explore" class="pw-btn pw-btn-secondary text-xs">
					{expedition.dict.dashboard.viewAllMissions}
					<ArrowUpRight class="h-4 w-4" aria-hidden="true" />
				</a>
			</div>

			<div class="relative z-10 mt-7 grid grid-cols-1 gap-6 lg:grid-cols-12">
				<!-- Left Featured Perforated Boarding Ticket -->
				<div data-scroll-item class="lg:col-span-7">
					<MissionTicket item={featuredTicket} featured={true} />
				</div>

				<!-- Right Asymmetric Secondary Tickets + Crew Challenge Strip -->
				<div class="flex flex-col gap-5 lg:col-span-5">
					{#each secondaryTickets as item (item.mission.id)}
						<div data-scroll-item animate:flip={{ duration: 300 }}>
							<MissionTicket {item} compact={true} />
						</div>
					{/each}

					<!-- Crew Challenge Zine Cutout -->
					<div
						data-scroll-item
						class="pw-crop-frame border-2 border-outline bg-surface-dark p-5 text-on-surface-dark"
					>
						<div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
							<div>
								<span
									class="pw-mono bg-accent px-2 py-0.5 text-[10px] font-bold uppercase text-on-accent"
								>
									{crewMission.code} // TEAM CHALLENGE
								</span>
								<h3 class="pw-display mt-2 text-3xl leading-none text-on-surface-dark">
									{loc(crewMission.title, expedition.locale).toUpperCase()}
								</h3>
								<p class="mt-1 text-xs text-outline-subtle">
									{loc(crewMission.summary, expedition.locale)}
								</p>
							</div>
							<a href="/teams" class="pw-btn pw-btn-primary shrink-0 text-xs">
								<span>JOIN CREW</span>
								<Users class="h-4 w-4" aria-hidden="true" />
							</a>
						</div>
					</div>
				</div>
			</div>
		</section>

		<!-- 04 // DIGITAL PASSPORT & 05 // CREW LEDGER -->
		<section data-scroll-band class="mx-auto max-w-[1600px] px-4 pb-16 md:px-12">
			<div class="grid grid-cols-1 gap-6 lg:grid-cols-12">
				<div
					id="passport"
					data-scroll-item
					class="pw-card pw-halftone scroll-mt-24 p-6 lg:col-span-7"
				>
					<div
						class="flex flex-wrap items-center justify-between gap-2 border-b-2 border-outline bg-surface-card px-4 py-3"
					>
						<div>
							<span class="pw-mono text-xs font-bold uppercase text-secondary">
								04 // DIGITAL PASSPORT
							</span>
							<h2 class="pw-display mt-0.5 text-4xl text-on-surface">VERIFIED EXPEDITION STAMPS</h2>
						</div>
						<span class="pw-sticker bg-accent text-on-accent">
							{String(expedition.completedCount).padStart(2, '0')} CLEARED
						</span>
					</div>

					<div class="mt-6 grid grid-cols-2 justify-items-center gap-5 sm:grid-cols-4">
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
						class="pw-mono mt-6 flex items-center justify-between border-t-2 border-outline bg-surface-card px-4 py-2.5 text-[11px] uppercase text-on-surface-muted"
					>
						<span>INSPECT ANY STAMP TO OPEN MISSION BRIEFING</span>
						<a href="/passport" class="font-bold text-secondary underline">OPEN ARCHIVE →</a>
					</div>
				</div>

				<div
					id="crew-ledger"
					data-scroll-item
					class="pw-card flex scroll-mt-24 flex-col justify-between p-6 lg:col-span-5"
				>
					<div>
						<div class="flex items-start justify-between gap-2 border-b-2 border-outline pb-4">
							<div>
								<span class="pw-mono text-xs uppercase text-on-surface-muted">
									05 // YEN CREW STANDINGS
								</span>
								<h2 class="pw-display mt-0.5 text-4xl text-on-surface">CONTRIBUTION LEDGER</h2>
							</div>
							<span
								class="pw-mono bg-surface-dark px-2.5 py-1 text-xs font-bold uppercase text-accent"
							>
								{expedition.activeTeam ? `RANK #0${expedition.activeTeam.rank}` : 'LIVE'}
							</span>
						</div>

						<div class="mt-4 divide-y divide-outline-subtle">
							{#each expedition.teamsWithLiveScores as team (team.id)}
								<div
									class="flex items-center justify-between gap-3 px-2 py-3 text-sm {team.hasCurrentUser
										? 'border-2 border-outline bg-accent font-bold text-on-accent'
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
					</div>

					<a href="/teams" class="pw-btn pw-btn-secondary mt-5 w-full text-xs">
						OPEN TEAMS & LEADERBOARD <ArrowUpRight class="h-4 w-4" aria-hidden="true" />
					</a>
				</div>
			</div>
		</section>
	</main>

	<footer class="border-t-2 border-outline bg-surface-card">
		<div
			class="pw-mono mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-5 text-xs uppercase text-on-surface-muted md:px-12"
		>
			<span class="inline-flex items-center gap-2.5">
				<PathWiseLogo variant="mark" size="sm" />
				<span>PATHWISE // THE UNCONVENTIONAL ATLAS · EDITION 2026</span>
			</span>
			<span>THE WORLD IS THE CLASSROOM.</span>
		</div>
	</footer>
</div>
