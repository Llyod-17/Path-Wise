<script lang="ts">
	import PassportStamp from '#lib/components/domain/PassportStamp.svelte';
	import AudioPronunciationButton from '#lib/components/ui/AudioPronunciationButton.svelte';
	import { CULTURAL_CARDS } from '#lib/data/cultural-cards';
	import { MISSIONS, getMissionById } from '#lib/data/missions';
	import { loc } from '#lib/i18n';
	import { audio } from '#lib/stores/audio.svelte';
	import { expedition } from '#lib/stores/expedition.svelte';
	import { toasts } from '#lib/stores/toast.svelte';
	import type { MissionCategory } from '#lib/types/domain';
	import { animateCounter, animateShowcaseHero } from '#lib/utils/motion';
	import { Check, Copy, Printer } from 'lucide-svelte';
	import { onMount } from 'svelte';

	let rootEl: HTMLElement | null = null;
	let missionsCounterEl: HTMLElement | null = null;
	let pointsCounterEl: HTMLElement | null = null;
	let copied = $state(false);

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
		if (cat === 'language') return 'bg-primary-tint text-on-surface border border-outline';
		return 'bg-accent text-on-accent border border-outline';
	}

	function printPassport() {
		audio.tap();
		if (typeof window !== 'undefined') window.print();
	}

	async function copyPassportSummary() {
		audio.tap();
		const lines = [
			`PATHWISE — LANGKAH DUNIA // OFFICIAL EXPLORER PASSPORT`,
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
	});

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
</script>

<svelte:head>
	<title>PathWise — Explorer Passport</title>
</svelte:head>

<div class="space-y-8" bind:this={rootEl}>
	<!-- 1:1 STITCH BLACK OFFICIAL CREDENTIAL HERO -->
	<section
		data-stagger
		class="print-passport-sheet border-2 border-outline bg-surface-dark p-6 text-on-surface-dark sm:p-10"
	>
		<div class="grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
			<div class="lg:col-span-7">
				<span class="pw-mono text-xs uppercase text-accent">
					OFFICIAL EXPEDITION CREDENTIAL // PW-2026-0841
				</span>
				<h1 class="pw-display mt-2 text-[56px] leading-[0.92] text-on-surface-dark sm:text-[84px]">
					THE WORLD KEEPS<br />
					<span class="text-primary">YOUR RECORD.</span>
				</h1>
			</div>

			<div class="space-y-4 lg:col-span-5">
				<div class="pw-mono space-y-1.5 border-l-2 border-outline-subtle/40 pl-4 text-xs uppercase">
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
						<span class="text-outline-subtle">STATUS</span>
						<span class="font-bold text-accent">VERIFIED ARCHIVE</span>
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
							COPIED
						{:else}
							<Copy class="h-3.5 w-3.5" aria-hidden="true" />
							SHARE PASSPORT
						{/if}
					</button>
					<button
						type="button"
						onclick={printPassport}
						class="pw-btn pw-btn-primary flex-1 text-xs"
					>
						<Printer class="h-3.5 w-3.5" aria-hidden="true" />
						PRINT / PDF
					</button>
				</div>
			</div>
		</div>
	</section>

	<!-- 01 // PASSPORT VISAS & MILESTONES — ACHIEVEMENT STAMPS (1:1 STITCH) -->
	<section data-scroll-band class="print-passport-sheet pw-card p-6">
		<div class="flex flex-wrap items-center justify-between gap-2 border-b-2 border-outline pb-4">
			<div>
				<span class="pw-mono text-xs uppercase text-on-surface-muted">
					01 // PASSPORT VISAS & MILESTONES
				</span>
				<h2 class="pw-display mt-0.5 text-4xl text-on-surface">ACHIEVEMENT STAMPS</h2>
			</div>
			<span
				class="pw-mono rounded-full border-2 border-dashed border-outline bg-accent px-3 py-1 text-xs font-bold uppercase text-on-accent"
			>
				{String(expedition.completedCount).padStart(2, '0')} STAMPS VERIFIED
			</span>
		</div>

		<div class="mt-6 grid grid-cols-2 justify-items-center gap-5 sm:grid-cols-3 md:grid-cols-5">
			{#each MISSIONS as mission (mission.id)}
				<a
					href="/missions/{mission.id}"
					class="flex flex-col items-center gap-2 text-center no-underline"
				>
					<PassportStamp
						{mission}
						unlocked={Boolean(expedition.state.completions[mission.id])}
						completedAt={expedition.state.completions[mission.id]?.completedAt}
					/>
					<span class="max-w-[140px] truncate text-xs font-bold text-on-surface">
						{loc(mission.title, expedition.locale)}
					</span>
				</a>
			{/each}
		</div>
	</section>

	<!-- 02 // SKILL COLLECTION + 03 // EXPEDITION RECORD (1:1 STITCH) -->
	<section data-scroll-band class="grid grid-cols-1 gap-6 lg:grid-cols-12">
		<div class="print-passport-sheet pw-card p-6 lg:col-span-7">
			<span class="pw-mono text-xs uppercase text-on-surface-muted">
				02 // DEVELOPED CAPABILITIES
			</span>
			<h2 class="pw-display mt-0.5 border-b-2 border-outline pb-3 text-4xl text-on-surface">
				SKILL COLLECTION
			</h2>

			<div class="mt-4 divide-y divide-outline-subtle">
				{#each expedition.categoryStats as stat (stat.category)}
					<div class="flex items-center justify-between gap-4 py-4">
						<div class="flex-1">
							<span
								class="pw-mono inline-block px-2 py-0.5 text-[11px] font-bold uppercase {catBadgeStyle(
									stat.category
								)}"
							>
								{stat.category}
							</span>
							<div class="mt-2 h-2.5 w-full overflow-hidden border border-outline bg-surface">
								<div
									class="h-full w-full origin-left bg-surface-dark transition-transform duration-200"
									style="transform: scaleX({stat.percent / 100})"
								></div>
							</div>
						</div>
						<div class="text-right">
							<div class="pw-display text-4xl leading-none text-on-surface">
								LVL 0{stat.completed + 1}
							</div>
							<div class="pw-mono text-xs text-secondary">{stat.percent}% MASTERY</div>
						</div>
					</div>
				{/each}
			</div>
		</div>

		<div class="print-passport-sheet pw-card p-6 lg:col-span-5">
			<span class="pw-mono text-xs uppercase text-on-surface-muted">03 // ARCHIVAL METRICS</span>
			<h2 class="pw-display mt-0.5 border-b-2 border-outline pb-3 text-4xl text-on-surface">
				EXPEDITION RECORD
			</h2>

			<div class="mt-6 grid grid-cols-2 gap-6">
				<div class="border-l-2 border-outline pl-3">
					<div class="pw-mono text-[11px] uppercase text-on-surface-muted">MISSIONS</div>
					<div bind:this={missionsCounterEl} class="pw-display mt-1 text-6xl text-on-surface">
						{String(expedition.completedCount).padStart(2, '0')}
					</div>
				</div>
				<div class="border-l-2 border-outline pl-3">
					<div class="pw-mono text-[11px] uppercase text-on-surface-muted">CHECKPOINTS</div>
					<div class="pw-display mt-1 text-6xl text-on-surface">
						{String(expedition.completedCount).padStart(2, '0')}/09
					</div>
				</div>
				<div class="border-l-2 border-outline pl-3">
					<div class="pw-mono text-[11px] uppercase text-on-surface-muted">TOTAL PTS</div>
					<div bind:this={pointsCounterEl} class="pw-display mt-1 text-6xl text-secondary">
						{expedition.totalPoints}
					</div>
				</div>
				<div class="border-l-2 border-outline pl-3">
					<div class="pw-mono text-[11px] uppercase text-on-surface-muted">SAVED CARDS</div>
					<div class="pw-display mt-1 text-6xl text-on-surface">
						{String(savedCards.length).padStart(2, '0')}
					</div>
				</div>
			</div>
		</div>
	</section>

	<!-- 04 // COMMUNITY CONTRIBUTION LEDGER (1:1 STITCH TABLE) -->
	<section class="print-passport-sheet pw-card p-6">
		<div class="flex flex-wrap items-center justify-between gap-2 border-b-2 border-outline pb-3">
			<h2 class="pw-display text-4xl text-on-surface">04 // COMMUNITY CONTRIBUTION LEDGER</h2>
			<span class="pw-mono text-xs uppercase text-on-surface-muted">VERIFIED PEER IMPACT</span>
		</div>

		{#if ledgerEntries.length === 0}
			<div class="mt-4 border-2 border-dashed border-outline-subtle bg-surface p-8 text-center">
				<p class="text-sm font-bold text-on-surface">{expedition.dict.passport.emptyLedgerTitle}</p>
				<p class="mt-1 text-xs text-on-surface-muted">{expedition.dict.passport.emptyLedgerDesc}</p>
				<a href="/explore" class="no-print pw-btn pw-btn-primary mt-4 text-xs">EXPLORE MISSIONS</a>
			</div>
		{:else}
			<div class="mt-4 overflow-x-auto">
				<table class="w-full border-collapse text-left text-xs">
					<thead>
						<tr
							class="pw-mono border-b-2 border-outline text-[11px] uppercase text-on-surface-muted"
						>
							<th class="py-2.5 pr-4">CONTRIBUTION</th>
							<th class="py-2.5 pr-4">DATE</th>
							<th class="py-2.5 pr-4">TRACK</th>
							<th class="py-2.5 pr-4">POINTS</th>
							<th class="py-2.5 text-right">STATUS</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-outline-subtle">
						{#each ledgerEntries as row (row.entry.missionId)}
							<tr>
								<td class="py-3.5 pr-4">
									<a
										href="/missions/{row.mission.id}"
										class="font-bold text-on-surface hover:text-secondary hover:underline"
									>
										{loc(row.mission.title, expedition.locale)}
									</a>
									<p class="mt-0.5 text-[11px] text-on-surface-muted">{row.entry.reflectionNote}</p>
								</td>
								<td class="pw-mono py-3.5 pr-4 uppercase text-on-surface-muted">
									{formatDate(row.entry.completedAt)}
								</td>
								<td class="pw-mono py-3.5 pr-4 uppercase">{row.mission.category}</td>
								<td class="pw-mono py-3.5 pr-4 font-bold">+{row.entry.pointsAwarded} PTS</td>
								<td class="py-3.5 text-right">
									<span
										class="pw-mono border border-outline bg-accent px-2 py-0.5 text-[10px] font-bold uppercase text-on-accent"
									>
										VERIFIED
									</span>
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{/if}
	</section>

	{#if savedCards.length > 0}
		<section class="print-passport-sheet pw-card p-6">
			<h2 class="pw-display border-b-2 border-outline pb-2 text-3xl text-on-surface">
				05 // SAVED CULTURAL SOUVENIRS
			</h2>
			<div class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
				{#each savedCards as card (card.id)}
					<div
						class="flex flex-col justify-between gap-3 border-2 border-outline bg-primary-tint p-4"
					>
						<div>
							<p class="pw-display text-2xl text-on-surface">{card.expression}</p>
							<p class="pw-mono mt-0.5 text-[11px] text-secondary">{card.pronunciation}</p>
							<p class="mt-1 text-xs text-on-surface">{loc(card.meaning, expedition.locale)}</p>
						</div>
						<div class="no-print border-t border-outline pt-3">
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
