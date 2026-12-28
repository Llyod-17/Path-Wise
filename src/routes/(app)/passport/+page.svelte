<script lang="ts">
	import PassportStamp from '#lib/components/domain/PassportStamp.svelte';
	import AudioPronunciationButton from '#lib/components/ui/AudioPronunciationButton.svelte';
	import PathWiseLogo from '#lib/components/ui/PathWiseLogo.svelte';
	import { CULTURAL_CARDS } from '#lib/data/cultural-cards';
	import { COUNTRIES } from '#lib/data/geography';
	import { MISSIONS, getMissionById } from '#lib/data/missions';
	import { loc } from '#lib/i18n';
	import { audio } from '#lib/stores/audio.svelte';
	import { expedition } from '#lib/stores/expedition.svelte';
	import { toasts } from '#lib/stores/toast.svelte';
	import type { CountryId, MissionCategory } from '#lib/types/domain';
	import { animateCounter, animateShowcaseHero } from '#lib/utils/motion';
	import { ArrowUpRight, Check, Copy, Printer } from 'lucide-svelte';
	import { onMount } from 'svelte';

	let rootEl: HTMLElement | null = null;
	let missionsCounterEl: HTMLElement | null = null;
	let pointsCounterEl: HTMLElement | null = null;
	let heroPointsEl: HTMLElement | null = null;
	let copied = $state(false);
	let stampFilter = $state<'all' | 'cleared' | CountryId>('all');

	let filteredStamps = $derived.by(() => {
		if (stampFilter === 'cleared') {
			return MISSIONS.filter((m) => Boolean(expedition.state.completions[m.id]));
		}
		if (stampFilter === 'all') return MISSIONS;
		return MISSIONS.filter((m) => m.countryId === stampFilter);
	});

	let savedCards = $derived(
		CULTURAL_CARDS.filter((c) => expedition.state.savedCardIds.includes(c.id))
	);

	let ledgerEntries = $derived(
		expedition.completionsList
			.map((entry) => ({
				entry,
				mission: getMissionById(entry.missionId)
			}))
			.filter(
				(
					row
				): row is {
					entry: (typeof expedition.completionsList)[number];
					mission: NonNullable<ReturnType<typeof getMissionById>>;
				} => Boolean(row.mission)
			)
	);

	function catBadgeStyle(cat: MissionCategory): string {
		if (cat === 'technology') return 'bg-secondary text-on-secondary';
		if (cat === 'language') return 'bg-primary text-on-primary';
		return 'bg-surface-dark text-accent';
	}

	function printPassport() {
		audio.tap();
		if (typeof window !== 'undefined') window.print();
	}

	async function copyPassportSummary() {
		audio.tap();
		const lines = [
			`PATHWISE // THE FIELD ARCHIVE · OFFICIAL EXPLORER PASSPORT`,
			`EXPLORER: ${expedition.state.profile.displayName || 'Explorer'}`,
			`POINTS: ${expedition.totalPoints} PTS`,
			`STAMPS: ${expedition.completedCount}/${expedition.totalMissionsCount}`,
			`CREW: ${expedition.activeTeam?.name ?? 'UNASSIGNED'}`
		];
		try {
			await navigator.clipboard.writeText(lines.join('\n'));
			copied = true;
			toasts.push('PASSPORT SUMMARY COPIED', 'gold');
			setTimeout(() => (copied = false), 2200);
		} catch {
			copied = false;
		}
	}

	function formatDate(iso: string): string {
		try {
			return new Date(iso).toLocaleDateString('en-GB', {
				day: '2-digit',
				month: 'short',
				year: 'numeric'
			});
		} catch {
			return iso;
		}
	}

	onMount(() => {
		if (!rootEl) return;
		const ctx = animateShowcaseHero(rootEl);
		return () => ctx?.revert();
	});

	$effect(() => {
		const count = expedition.completedCount;
		if (missionsCounterEl) animateCounter(missionsCounterEl, count, { pad: 2, duration: 0.7 });
	});

	$effect(() => {
		const pts = expedition.totalPoints;
		if (pointsCounterEl) animateCounter(pointsCounterEl, pts, { duration: 0.8 });
		if (heroPointsEl) animateCounter(heroPointsEl, pts, { duration: 0.85 });
	});
</script>

<svelte:head>
	<title>PathWise | The Field Archive · Explorer Passport</title>
</svelte:head>

<div class="space-y-10" bind:this={rootEl}>
	<!-- 04 // THE FIELD ARCHIVE: BLACK HALFTONE CREDENTIAL HERO + GIANT TOTAL POINTS -->
	<section
		data-stagger
		class="print-passport-sheet pw-crop-frame pw-halftone-lime relative overflow-hidden border-2 border-outline bg-surface-dark p-6 text-on-surface-dark shadow-[6px_6px_0px_#191919] sm:p-10"
	>
		<span
			aria-hidden="true"
			class="pw-watermark-dark pointer-events-none absolute -top-6 right-6 z-0 hidden md:block"
		>
			04
		</span>

		<div class="relative z-10 grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
			<div class="lg:col-span-7">
				<div class="flex flex-wrap items-center gap-3">
					<span data-sticker class="pw-sticker bg-accent text-on-accent">
						THE FIELD ARCHIVE // PW-2026-0841
					</span>
					<span class="pw-mono text-xs uppercase text-outline-subtle">
						OFFICIAL EXPEDITION PASSPORT
					</span>
				</div>

				<h1 class="pw-display-xl mt-4 text-on-surface-dark">
					THE WORLD KEEPS<br />
					<span data-hero-highlight class="inline-block text-primary">YOUR RECORD.</span>
				</h1>

				<!-- Giant Total Points Architectural Strip + Official Expedition Seal -->
				<div class="mt-6 flex flex-wrap items-center gap-6 border-t border-outline-subtle/30 pt-5">
					<div>
						<span class="pw-mono text-[10px] uppercase text-outline-subtle">TOTAL POINTS</span>
						<div class="flex items-baseline gap-2">
							<span
								bind:this={heroPointsEl}
								class="pw-display text-7xl leading-none text-accent sm:text-8xl"
							>
								{expedition.totalPoints}
							</span>
							<span class="pw-mono text-xs font-bold uppercase text-outline-subtle">
								/ {expedition.maxTotalPoints.toLocaleString('en-US')} PTS
							</span>
						</div>
					</div>
					<div class="pw-barcode hidden h-12 w-24 invert sm:block" aria-hidden="true"></div>
					<div class="sm:ml-auto">
						<PathWiseLogo variant="seal" dark={true} />
					</div>
				</div>
			</div>

			<div class="space-y-5 lg:col-span-5">
				<div class="pw-mono space-y-2 border-l-2 border-accent pl-4 text-xs uppercase">
					<div class="flex justify-between gap-4">
						<span class="text-outline-subtle">EXPLORER</span>
						<span class="font-bold text-on-surface-dark">
							{expedition.state.profile.displayName || 'EXPLORER'}
						</span>
					</div>
					<div class="flex justify-between gap-4">
						<span class="text-outline-subtle">SCHOOL</span>
						<span class="font-bold text-accent">
							{expedition.state.profile.school || 'YOUNG EXPLORERS NETWORK'}
						</span>
					</div>
					<div class="flex justify-between gap-4">
						<span class="text-outline-subtle">CREW</span>
						<span class="font-bold text-on-surface-dark">
							{expedition.activeTeam ? expedition.activeTeam.name : 'SOLO EXPLORER'}
						</span>
					</div>
					<div class="flex justify-between gap-4">
						<span class="text-outline-subtle">STAMPS</span>
						<span class="font-bold text-accent">
							{String(expedition.completedCount).padStart(2, '0')} /
							{String(expedition.totalMissionsCount).padStart(2, '0')} VERIFIED
						</span>
					</div>
				</div>

				<div class="no-print flex flex-wrap gap-2">
					<button
						type="button"
						onclick={copyPassportSummary}
						class="pw-btn pw-btn-secondary flex-1 text-xs"
					>
						{#if copied}
							<Check class="h-3.5 w-3.5" aria-hidden="true" />
							{expedition.dict.passport.copiedSummary}
						{:else}
							<Copy class="h-3.5 w-3.5" aria-hidden="true" />
							{expedition.dict.passport.copySummaryBtn}
						{/if}
					</button>
					<button
						type="button"
						onclick={printPassport}
						class="pw-btn pw-btn-primary flex-1 text-xs"
					>
						<Printer class="h-3.5 w-3.5" aria-hidden="true" />
						{expedition.dict.passport.printBtn}
					</button>
				</div>
			</div>
		</div>
	</section>

	<!-- 01 // STAMP COLLECTION (HAND-STAMPED RISOGRAPH PAPER SPREAD + FILTER TABS) -->
	<section
		data-scroll-band
		class="print-passport-sheet pw-crop-frame pw-halftone border-2 border-outline bg-surface-card p-6 shadow-[5px_5px_0px_#191919]"
	>
		<div
			class="flex flex-wrap items-center justify-between gap-2 border-b-2 border-outline bg-surface-card px-4 py-3"
		>
			<div>
				<span class="pw-mono text-xs font-bold uppercase text-secondary">
					01 // {expedition.locale === 'id'
						? 'VISA PASPOR & PENCAPAIAN'
						: 'PASSPORT VISAS & MILESTONES'}
				</span>
				<h2 class="pw-display-l mt-0.5 text-on-surface">
					{expedition.dict.passport.stampsSection.toUpperCase()}
				</h2>
			</div>
			<span class="pw-sticker bg-accent text-on-accent">
				{String(expedition.completedCount).padStart(2, '0')} /
				{String(expedition.totalMissionsCount).padStart(2, '0')}
				{expedition.locale === 'id' ? 'TERKUMPUL' : 'CLEARED'}
			</span>
		</div>

		<!-- Filter Bar (Status + Country) -->
		<div class="no-print mt-4 flex flex-wrap gap-2 bg-surface-card p-2">
			<button
				type="button"
				onclick={() => {
					audio.tap();
					stampFilter = 'all';
				}}
				aria-pressed={stampFilter === 'all'}
				class="pw-mono min-h-[44px] border-2 border-outline px-3 py-1 text-xs font-bold uppercase transition-colors {stampFilter ===
				'all'
					? 'bg-surface-dark text-accent'
					: 'bg-surface text-on-surface hover:bg-accent'}"
			>
				{expedition.locale === 'id' ? 'SEMUA' : 'ALL'} ({MISSIONS.length})
			</button>
			<button
				type="button"
				onclick={() => {
					audio.tap();
					stampFilter = 'cleared';
				}}
				aria-pressed={stampFilter === 'cleared'}
				class="pw-mono min-h-[44px] border-2 border-outline px-3 py-1 text-xs font-bold uppercase transition-colors {stampFilter ===
				'cleared'
					? 'bg-accent text-on-accent'
					: 'bg-surface text-on-surface hover:bg-accent'}"
			>
				{expedition.locale === 'id' ? 'TERKUMPUL' : 'CLEARED'} ({expedition.completedCount})
			</button>
			{#each COUNTRIES as country (country.id)}
				<button
					type="button"
					onclick={() => {
						audio.tap();
						stampFilter = country.id;
					}}
					aria-pressed={stampFilter === country.id}
					class="pw-mono min-h-[44px] border-2 border-outline px-3 py-1 text-xs font-bold uppercase transition-colors {stampFilter ===
					country.id
						? 'bg-primary text-on-primary'
						: 'bg-surface text-on-surface hover:bg-accent'}"
				>
					{country.code}
				</button>
			{/each}
		</div>

		{#if filteredStamps.length === 0}
			<div class="mt-6 border-2 border-dashed border-outline bg-surface-card p-8 text-center">
				<p class="pw-display text-3xl text-on-surface">
					{expedition.locale === 'id' ? 'BELUM ADA STEMPEL TERBUKA' : 'NO CLEARED STAMPS YET'}
				</p>
				<p class="mt-1 text-xs text-on-surface-muted">
					{expedition.dict.passport.emptyLedgerDesc}
				</p>
				<a href="/countries" class="no-print pw-btn pw-btn-primary mt-4 text-xs">
					{expedition.dict.countries.openCountry}
				</a>
			</div>
		{:else}
			<div class="mt-6 grid grid-cols-2 justify-items-center gap-6 sm:grid-cols-3 md:grid-cols-5">
				{#each filteredStamps as mission (mission.id)}
					<a
						href="/missions/{mission.id}"
						onclick={() => audio.tap()}
						class="flex flex-col items-center gap-2.5 text-center no-underline"
					>
						<PassportStamp
							{mission}
							unlocked={Boolean(expedition.state.completions[mission.id])}
							completedAt={expedition.state.completions[mission.id]?.completedAt}
						/>
						<span
							class="max-w-[144px] truncate bg-surface-card px-1.5 text-xs font-bold text-on-surface"
						>
							{loc(mission.title, expedition.locale)}
						</span>
					</a>
				{/each}
			</div>
		{/if}
	</section>

	<!-- 02 // CATEGORY PROGRESS + 03 // ARCHIVAL METRICS -->
	<section data-scroll-band class="grid grid-cols-1 gap-6 lg:grid-cols-12">
		<div class="print-passport-sheet pw-card p-6 lg:col-span-7">
			<span class="pw-mono text-xs font-bold uppercase text-secondary">
				02 // DEVELOPED CAPABILITIES
			</span>
			<h2 class="pw-display-l mt-0.5 border-b-2 border-outline pb-3 text-on-surface">
				{expedition.dict.passport.categoryProgress.toUpperCase()}
			</h2>

			<div class="mt-4 divide-y-2 divide-outline-subtle">
				{#each expedition.categoryStats as stat (stat.category)}
					<div class="flex items-center justify-between gap-4 py-4">
						<div class="flex-1">
							<div class="flex items-center justify-between gap-2">
								<span
									class="pw-mono inline-block border border-outline px-2 py-0.5 text-[11px] font-bold uppercase {catBadgeStyle(
										stat.category
									)}"
								>
									{stat.category}
								</span>
								<span class="pw-mono text-xs font-bold text-on-surface">
									{stat.completed}/{stat.total} MISSIONS
								</span>
							</div>
							<div class="mt-2.5 h-3 w-full overflow-hidden border-2 border-outline bg-surface">
								<div
									class="h-full w-full origin-left bg-accent transition-transform duration-300"
									style="transform: scaleX({stat.percent / 100})"
								></div>
							</div>
						</div>
						<div class="text-right">
							<div class="pw-display text-4xl leading-none text-on-surface">
								LVL 0{stat.completed + 1}
							</div>
							<div class="pw-mono text-xs font-bold text-secondary">{stat.percent}%</div>
						</div>
					</div>
				{/each}
			</div>
		</div>

		<div class="print-passport-sheet pw-card p-6 lg:col-span-5">
			<span class="pw-mono text-xs font-bold uppercase text-on-surface-muted">
				03 // ARCHIVAL METRICS
			</span>
			<h2 class="pw-display-l mt-0.5 border-b-2 border-outline pb-3 text-on-surface">
				FIELD RECORD
			</h2>

			<div
				class="mt-6 grid grid-cols-2 divide-x-2 divide-y-2 divide-outline border-2 border-outline"
			>
				<div class="p-4">
					<div class="pw-mono text-[10px] uppercase text-on-surface-muted">MISSIONS</div>
					<div bind:this={missionsCounterEl} class="pw-display mt-1 text-6xl text-on-surface">
						{String(expedition.completedCount).padStart(2, '0')}
					</div>
				</div>
				<div class="p-4">
					<div class="pw-mono text-[10px] uppercase text-on-surface-muted">CHECKPOINTS</div>
					<div class="pw-display mt-1 text-6xl text-on-surface">
						{String(expedition.completedCount).padStart(2, '0')}/{String(
							expedition.totalMissionsCount
						).padStart(2, '0')}
					</div>
				</div>
				<div class="p-4">
					<div class="pw-mono text-[10px] uppercase text-on-surface-muted">TOTAL PTS</div>
					<div bind:this={pointsCounterEl} class="pw-display mt-1 text-6xl text-secondary">
						{expedition.totalPoints}
					</div>
				</div>
				<div class="p-4">
					<div class="pw-mono text-[10px] uppercase text-on-surface-muted">SOUVENIRS</div>
					<div class="pw-display mt-1 text-6xl text-on-surface">
						{String(savedCards.length).padStart(2, '0')}
					</div>
				</div>
			</div>
		</div>
	</section>

	<!-- 04 // CONTRIBUTION TIMELINE (DASHED VERTICAL ROUTE LOG — NOT A GENERIC TABLE) -->
	<section data-scroll-band class="print-passport-sheet pw-card p-6">
		<div class="flex flex-wrap items-center justify-between gap-2 border-b-2 border-outline pb-3">
			<div>
				<span class="pw-mono text-xs font-bold uppercase text-secondary">
					04 // VERIFIED PEER IMPACT
				</span>
				<h2 class="pw-display-l text-on-surface">
					{expedition.dict.passport.contributionLedger.toUpperCase()}
				</h2>
			</div>
			<span
				class="pw-mono border-2 border-outline bg-surface px-2.5 py-1 text-xs font-bold uppercase"
			>
				{ledgerEntries.length} ENTRIES LOGGED
			</span>
		</div>

		{#if ledgerEntries.length === 0}
			<div class="mt-5 border-2 border-dashed border-outline bg-surface p-8 text-center">
				<p class="pw-display text-3xl text-on-surface">
					{expedition.dict.passport.emptyLedgerTitle}
				</p>
				<p class="mt-1 text-xs text-on-surface-muted">{expedition.dict.passport.emptyLedgerDesc}</p>
				<a href="/explore" class="no-print pw-btn pw-btn-primary mt-5 text-xs">EXPLORE ARCHIVE</a>
			</div>
		{:else}
			<div class="relative mt-6 ml-3 space-y-4 border-l-2 border-dashed border-outline pl-6">
				{#each ledgerEntries as row (row.entry.missionId)}
					<article
						class="relative border-2 border-outline bg-surface-card p-4 transition-transform duration-150 hover:translate-x-1"
					>
						<span
							aria-hidden="true"
							class="absolute top-5 -left-[33px] inline-flex h-4 w-4 items-center justify-center border-2 border-outline bg-accent"
						>
							<Check class="h-2.5 w-2.5 text-on-accent" />
						</span>

						<div class="flex flex-wrap items-start justify-between gap-3">
							<div>
								<div class="pw-mono flex flex-wrap items-center gap-2 text-[11px] uppercase">
									<span
										class="border border-outline px-1.5 py-0.5 font-bold {catBadgeStyle(
											row.mission.category
										)}"
									>
										{row.mission.category}
									</span>
									<span class="font-bold text-secondary">
										{row.mission.code} · {loc(
											row.mission.globalContext.cityLabel,
											expedition.locale
										)}
									</span>
									<span class="text-on-surface-muted">{formatDate(row.entry.completedAt)}</span>
								</div>

								<a
									href="/missions/{row.mission.id}"
									class="pw-display mt-1.5 inline-flex items-center gap-1 text-3xl leading-none text-on-surface hover:text-secondary"
								>
									<span>{loc(row.mission.title, expedition.locale).toUpperCase()}</span>
									<ArrowUpRight class="h-4 w-4" aria-hidden="true" />
								</a>

								<p class="mt-1.5 text-xs leading-relaxed text-on-surface-muted">
									"{row.entry.reflectionNote}"
								</p>
							</div>

							<div class="text-right">
								<span
									class="pw-mono inline-block border-2 border-outline bg-accent px-2.5 py-1 text-xs font-bold text-on-accent"
								>
									+{row.entry.pointsAwarded} PTS
								</span>
								<div class="pw-mono mt-1 text-[10px] uppercase text-on-surface-muted">
									STAMP: {row.mission.stampCode}
								</div>
							</div>
						</div>
					</article>
				{/each}
			</div>
		{/if}
	</section>

	{#if savedCards.length > 0}
		<section data-scroll-band class="print-passport-sheet pw-card p-6">
			<h2 class="pw-display-l border-b-2 border-outline pb-2 text-on-surface">
				05 // {expedition.dict.passport.savedCardsSection.toUpperCase()}
			</h2>
			<div class="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
				{#each savedCards as card (card.id)}
					<div
						class="pw-crop-frame flex flex-col justify-between gap-3 border-2 border-outline bg-surface p-4"
					>
						<div>
							<p class="pw-display text-3xl leading-none text-on-surface">{card.expression}</p>
							<p class="pw-mono mt-1 text-[11px] font-bold text-secondary">{card.pronunciation}</p>
							<p class="mt-1.5 text-xs text-on-surface">{loc(card.meaning, expedition.locale)}</p>
						</div>
						<div class="no-print pw-ticket-perforation pt-3">
							<AudioPronunciationButton
								id="passport-{card.id}"
								text={card.expression}
								lang={card.speechLang}
								variant="compact"
								showSpeed={true}
							/>
						</div>
					</div>
				{/each}
			</div>
		</section>
	{/if}
</div>
