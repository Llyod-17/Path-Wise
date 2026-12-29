<script lang="ts">
	import { audio } from '#lib/stores/audio.svelte';
	import { expedition } from '#lib/stores/expedition.svelte';
	import type { MissionCategory } from '#lib/types/domain';
	import { Clock, SlidersHorizontal } from 'lucide-svelte';

	const categories: MissionCategory[] = ['technology', 'language', 'leadership'];
	const timeWindows = [15, 30, 45, 60];

	function catLabel(cat: MissionCategory): string {
		if (cat === 'technology') return expedition.dict.common.technology;
		if (cat === 'language') return expedition.dict.common.language;
		return expedition.dict.common.leadership;
	}
</script>

<section aria-label={expedition.dict.dashboard.adaptiveTitle} class="pw-card p-4 sm:p-5">
	<div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
		<div>
			<div class="flex items-center gap-2">
				<SlidersHorizontal class="h-4 w-4 text-secondary" aria-hidden="true" />
				<h2 class="pw-mono text-xs font-bold uppercase text-on-surface">
					ADAPTIVE ENGINE // {expedition.dict.dashboard.adaptiveTitle}
				</h2>
			</div>
			<p class="mt-1 text-xs text-on-surface-muted">{expedition.dict.dashboard.adaptiveHint}</p>
		</div>

		<div class="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
			<div class="flex flex-wrap items-center gap-2" role="group" aria-label="Interests">
				{#each categories as cat (cat)}
					<button
						type="button"
						onclick={() => {
							audio.tap();
							expedition.toggleInterest(cat);
						}}
						aria-pressed={expedition.state.profile.interests.includes(cat)}
						class="pw-mono min-h-[44px] border-2 border-outline px-3 py-1.5 text-xs font-bold uppercase transition-colors {expedition.state.profile.interests.includes(
							cat
						)
							? 'bg-accent text-on-accent'
							: 'bg-surface text-on-surface hover:bg-surface-muted'}"
					>
						{catLabel(cat)}
					</button>
				{/each}
			</div>

			<div class="hidden h-6 w-0.5 bg-outline sm:block" aria-hidden="true"></div>

			<div class="flex flex-wrap items-center gap-2" role="group" aria-label="Available minutes">
				<Clock class="mr-0.5 h-4 w-4 text-on-surface-muted" aria-hidden="true" />
				{#each timeWindows as mins (mins)}
					<button
						type="button"
						onclick={() => {
							audio.tap();
							expedition.setAvailableMinutes(mins);
						}}
						aria-pressed={expedition.state.profile.availableMinutes === mins}
						class="pw-mono min-h-[44px] min-w-[52px] border-2 border-outline px-2.5 py-1.5 text-xs font-bold uppercase transition-colors {expedition
							.state.profile.availableMinutes === mins
							? 'bg-surface-dark text-on-surface-dark'
							: 'bg-surface-card text-on-surface hover:bg-accent'}"
					>
						{mins}{expedition.dict.common.minutesShort}
					</button>
				{/each}
			</div>
		</div>
	</div>
</section>
