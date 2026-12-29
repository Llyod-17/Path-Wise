<script lang="ts">
	import { loc } from '#lib/i18n';
	import { audio } from '#lib/stores/audio.svelte';
	import { expedition } from '#lib/stores/expedition.svelte';
	import type { MissionCategory, MissionLevel, ScoredMission } from '#lib/types/domain';
	import { ArrowUpRight, Check, ChevronDown, ChevronUp, Lock } from 'lucide-svelte';
	import { slide } from 'svelte/transition';

	interface Props {
		item: ScoredMission;
		compact?: boolean;
		featured?: boolean;
	}

	let { item, compact = false, featured = false }: Props = $props();
	let showBreakdown = $state(false);

	function categoryLabel(cat: MissionCategory): string {
		if (cat === 'technology') return expedition.dict.common.technology;
		if (cat === 'language') return expedition.dict.common.language;
		return expedition.dict.common.leadership;
	}

	function levelLabel(level: MissionLevel): string {
		if (level === 'beginner') return expedition.dict.common.beginner;
		if (level === 'intermediate') return expedition.dict.common.intermediate;
		return expedition.dict.common.advanced;
	}

	let trackHeaderClass = $derived(
		item.completed
			? 'bg-accent text-on-accent'
			: item.mission.category === 'technology'
				? 'bg-secondary text-on-secondary'
				: item.mission.category === 'language'
					? 'bg-primary text-on-primary'
					: 'bg-surface-dark text-accent'
	);

	let ticketNumber = $derived(item.mission.code.slice(-3));
	let unlocked = $derived(expedition.isMissionUnlocked(item.mission.id));
	let lockedPreview = $derived(!item.completed && !unlocked);
</script>

<!-- COMPONENT // MISSION TICKET (Perforated Archival Boarding Ticket + Hover Tilt & Metadata Reveal) -->
<div class="pw-ticket-wrap h-full">
	<article
		class="pw-ticket-surface relative flex h-full flex-col justify-between overflow-hidden border-2 border-outline {item.completed
			? 'bg-surface-muted'
			: lockedPreview
				? 'bg-surface-card/70 opacity-85'
				: 'bg-surface-card'}"
	>
		<!-- Category-Coded Top Boarding Strip -->
		<div
			class="pw-mono flex items-center justify-between gap-2 border-b-2 border-outline px-4 py-1.5 text-[11px] font-bold uppercase {trackHeaderClass}"
		>
			<span>MISSION NO. {ticketNumber}</span>
			<span class="truncate">
				{loc(item.mission.globalContext.cityLabel, expedition.locale).toUpperCase()} / {item.mission.stampCode.slice(
					0,
					3
				)}
			</span>
		</div>

		<!-- Ticket Body + Optional Right Perforated Stub on Featured Tickets -->
		<div
			class="relative flex flex-1 flex-col justify-between {featured
				? 'sm:grid sm:grid-cols-12'
				: ''}"
		>
			<!-- Giant Architectural Watermark Number -->
			<span
				aria-hidden="true"
				class="pw-watermark pointer-events-none absolute -right-2 -bottom-4 z-0 text-[120px] leading-none"
			>
				{ticketNumber}
			</span>

			<div
				class="relative z-10 flex flex-1 flex-col justify-between p-5 {featured
					? 'sm:col-span-9'
					: ''}"
			>
				<div>
					<div class="flex items-start justify-between gap-3">
						<div class="min-w-0">
							{#if item.completed}
								<span
									class="pw-mono inline-flex items-center gap-1 border-2 border-outline bg-accent px-2 py-0.5 text-[10px] font-bold uppercase text-on-accent"
								>
									<Check class="h-3 w-3" aria-hidden="true" />
									CLEARED · STAMPED
								</span>
							{:else if lockedPreview}
								<span
									class="pw-mono inline-flex items-center gap-1 border-2 border-outline bg-surface-dark px-2 py-0.5 text-[10px] font-bold uppercase text-outline-subtle"
								>
									<Lock class="h-3 w-3" aria-hidden="true" />
									{expedition.dict.countries.cityLocked} · PREVIEW
								</span>
							{:else}
								<span class="pw-mono text-[11px] uppercase text-on-surface-muted">
									{categoryLabel(item.mission.category)} // {levelLabel(item.mission.level)}
								</span>
							{/if}

							<h3
								class="pw-display mt-1.5 leading-[0.95] text-on-surface {featured
									? 'text-4xl sm:text-5xl'
									: 'text-3xl'}"
							>
								{loc(item.mission.title, expedition.locale).toUpperCase()}
							</h3>
						</div>

						{#if !compact && !featured}
							<span class="pw-display shrink-0 text-5xl leading-none text-on-surface">
								{ticketNumber}
							</span>
						{/if}
					</div>

					<p class="mt-2.5 text-xs leading-relaxed text-on-surface-muted">
						{loc(item.mission.summary, expedition.locale)}
					</p>

					<!-- Hover Metadata Reveal Strip -->
					<div
						class="pw-ticket-meta-reveal mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-y border-dashed border-outline-subtle py-2"
					>
						<span class="pw-mono text-[11px] font-bold uppercase text-on-surface">
							{item.mission.durationMinutes}
							{expedition.dict.common.minutesShort} · +{item.mission.points} PTS
						</span>
						<span class="pw-mono text-[11px] uppercase text-secondary">
							{item.mission.globalContext.coordinates}
						</span>
					</div>

					{#if lockedPreview}
						<p class="mt-2.5 text-xs text-on-surface-muted">
							{expedition.dict.countries.missionLockedHint}
						</p>
					{:else if !item.completed}
						<p class="mt-2.5 text-xs text-on-surface">
							<strong>Fit:</strong>
							{loc(item.score.reason, expedition.locale)}
						</p>
					{/if}
				</div>

				<!-- Perforated Footer Actions -->
				<div class="pw-ticket-perforation mt-4 pt-3">
					<div class="flex flex-wrap items-center justify-between gap-2">
						{#if !item.completed}
							<button
								type="button"
								onclick={() => {
									audio.tap();
									showBreakdown = !showBreakdown;
								}}
								aria-expanded={showBreakdown}
								class="pw-mono inline-flex min-h-[44px] items-center gap-1 px-1 text-[11px] font-bold uppercase text-secondary underline underline-offset-4"
							>
								<span>{item.score.total}% FIT</span>
								{#if showBreakdown}
									<ChevronUp class="h-3.5 w-3.5" aria-hidden="true" />
								{:else}
									<ChevronDown class="h-3.5 w-3.5" aria-hidden="true" />
								{/if}
							</button>
						{:else}
							<span class="pw-mono text-[11px] font-bold uppercase text-on-surface">
								STAMP // {item.mission.stampCode}
							</span>
						{/if}

						<a
							href="/missions/{item.mission.id}"
							onclick={() => audio.tap()}
							class="pw-btn min-h-[44px] px-3.5 py-1.5 text-xs {item.completed
								? 'pw-btn-secondary'
								: lockedPreview
									? 'bg-surface-dark text-on-surface-dark hover:bg-accent hover:text-on-accent'
									: 'pw-btn-primary'}"
						>
							<span>
								{item.completed
									? expedition.dict.common.reviewMission
									: lockedPreview
										? expedition.dict.countries.previewBadge
										: expedition.dict.common.openMission}
							</span>
							{#if lockedPreview}
								<Lock class="h-3.5 w-3.5" aria-hidden="true" />
							{:else}
								<ArrowUpRight class="h-3.5 w-3.5" aria-hidden="true" />
							{/if}
						</a>
					</div>

					{#if showBreakdown && !item.completed}
						<div
							transition:slide={{ duration: 160 }}
							class="mt-3 grid grid-cols-2 gap-2 border-2 border-outline bg-surface p-2.5 sm:grid-cols-4"
						>
							<div>
								<div class="pw-mono text-[10px] uppercase text-on-surface-muted">INT 35%</div>
								<div class="pw-mono text-xs font-bold text-on-surface">{item.score.interest}</div>
							</div>
							<div>
								<div class="pw-mono text-[10px] uppercase text-on-surface-muted">TIME 25%</div>
								<div class="pw-mono text-xs font-bold text-on-surface">{item.score.time}</div>
							</div>
							<div>
								<div class="pw-mono text-[10px] uppercase text-on-surface-muted">PROG 25%</div>
								<div class="pw-mono text-xs font-bold text-on-surface">{item.score.progress}</div>
							</div>
							<div>
								<div class="pw-mono text-[10px] uppercase text-on-surface-muted">COMM 15%</div>
								<div class="pw-mono text-xs font-bold text-on-surface">{item.score.community}</div>
							</div>
						</div>
					{/if}
				</div>
			</div>

			{#if featured}
				<!-- Perforated Tear-Off Serial Stub (Featured Spread Only) -->
				<div
					class="pw-ticket-perforation-v pw-halftone hidden flex-col items-center justify-between bg-surface p-4 text-center sm:col-span-3 sm:flex"
				>
					<span class="pw-mono text-[10px] font-bold uppercase text-on-surface-muted">
						EXPEDITION STUB
					</span>
					<div class="pw-display text-6xl leading-none text-on-surface">{ticketNumber}</div>
					<div class="w-full space-y-1.5">
						<div class="pw-barcode h-7 w-full" aria-hidden="true"></div>
						<div class="pw-mono text-[10px] font-bold uppercase text-on-surface">
							{item.mission.stampCode}
						</div>
					</div>
				</div>
			{/if}
		</div>
	</article>
</div>
