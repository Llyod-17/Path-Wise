<script lang="ts">
	import { loc } from '#lib/i18n';
	import { audio } from '#lib/stores/audio.svelte';
	import { expedition } from '#lib/stores/expedition.svelte';
	import type { MissionCategory, MissionLevel, ScoredMission } from '#lib/types/domain';
	import { ArrowUpRight, Check, ChevronDown, ChevronUp } from 'lucide-svelte';
	import { slide } from 'svelte/transition';

	interface Props {
		item: ScoredMission;
		compact?: boolean;
	}

	let { item, compact = false }: Props = $props();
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
</script>

<div class="pw-ticket-wrap h-full">
	<article
		class="pw-ticket-surface flex h-full flex-col justify-between border-2 border-outline p-5 {item.completed
			? 'bg-surface-muted'
			: 'bg-surface-card'}"
	>
		<div>
			<div class="flex items-start justify-between gap-3">
				<div class="min-w-0">
					{#if item.completed}
						<span
							class="pw-mono inline-flex items-center gap-1 border border-outline bg-accent px-2 py-0.5 text-[11px] font-bold uppercase text-on-accent"
						>
							<Check class="h-3 w-3" aria-hidden="true" />
							COMPLETED · STAMPED
						</span>
					{:else}
						<span class="pw-mono text-xs font-medium uppercase text-secondary">
							{item.mission.code} // {loc(item.mission.globalContext.cityLabel, expedition.locale)}
						</span>
					{/if}

					<h3 class="mt-1.5 text-lg font-bold leading-snug text-on-surface">
						{loc(item.mission.title, expedition.locale)}
					</h3>
				</div>

				{#if !compact}
					<span class="pw-display shrink-0 text-5xl leading-none text-on-surface">
						{item.mission.code.slice(-3)}
					</span>
				{/if}
			</div>

			<div class="mt-2.5 flex flex-wrap gap-1.5">
				<span class="pw-mono border border-outline bg-surface px-1.5 py-0.5 text-[11px] uppercase">
					{categoryLabel(item.mission.category)}
				</span>
				<span class="pw-mono border border-outline bg-surface px-1.5 py-0.5 text-[11px] uppercase">
					{levelLabel(item.mission.level)}
				</span>
				<span class="pw-mono border border-outline bg-surface px-1.5 py-0.5 text-[11px] uppercase">
					{item.mission.durationMinutes}
					{expedition.dict.common.minutesShort}
				</span>
				<span
					class="pw-mono border border-outline bg-accent px-1.5 py-0.5 text-[11px] font-bold uppercase text-on-accent"
				>
					+{item.mission.points} PTS
				</span>
			</div>

			<p class="mt-3 text-xs leading-relaxed text-on-surface-muted">
				{loc(item.mission.summary, expedition.locale)}
			</p>

			{#if !item.completed}
				<p class="mt-2.5 text-xs text-on-surface">
					<strong>Why recommended:</strong>
					{loc(item.score.reason, expedition.locale)}
				</p>
			{/if}
		</div>

		<div class="mt-4 border-t border-outline-subtle pt-3">
			<div class="flex flex-wrap items-center justify-between gap-2">
				{#if !item.completed}
					<button
						type="button"
						onclick={() => {
							audio.tap();
							showBreakdown = !showBreakdown;
						}}
						aria-expanded={showBreakdown}
						class="pw-mono inline-flex min-h-[34px] items-center gap-1 text-[11px] font-bold uppercase text-secondary underline underline-offset-4"
					>
						<span>{item.score.total}% FIT</span>
						{#if showBreakdown}
							<ChevronUp class="h-3.5 w-3.5" aria-hidden="true" />
						{:else}
							<ChevronDown class="h-3.5 w-3.5" aria-hidden="true" />
						{/if}
					</button>
				{:else}
					<span class="pw-mono text-[11px] uppercase text-on-surface-muted">
						STAMP: {item.mission.stampCode}
					</span>
				{/if}

				<a
					href="/missions/{item.mission.id}"
					class="pw-btn min-h-[36px] px-3 py-1 text-xs {item.completed
						? 'pw-btn-secondary'
						: 'pw-btn-primary'}"
				>
					<span>
						{item.completed
							? expedition.dict.common.reviewMission
							: expedition.dict.common.openMission}
					</span>
					<ArrowUpRight class="h-3.5 w-3.5" aria-hidden="true" />
				</a>
			</div>

			{#if showBreakdown && !item.completed}
				<div
					transition:slide={{ duration: 160 }}
					class="mt-3 grid grid-cols-2 gap-2 border border-outline bg-surface p-2.5 sm:grid-cols-4"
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
	</article>
</div>
