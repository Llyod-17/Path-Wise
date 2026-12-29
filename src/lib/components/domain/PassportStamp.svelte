<script lang="ts">
	import type { Mission } from '#lib/types/domain';
	import { Check, Lock } from 'lucide-svelte';

	interface Props {
		mission: Mission;
		unlocked: boolean;
		completedAt?: string;
	}

	let { mission, unlocked, completedAt }: Props = $props();

	let stampNumber = $derived(mission.code.slice(-2));

	// Deterministic hand-stamped organic rotation per mission code
	let rotationClass = $derived.by(() => {
		const num = Number.parseInt(stampNumber, 10) || 1;
		const angles = ['-rotate-6', 'rotate-3', '-rotate-3', 'rotate-6', '-rotate-2', 'rotate-2'];
		return angles[(num - 1) % angles.length];
	});

	let stampStyle = $derived(
		mission.category === 'technology'
			? 'border-secondary bg-surface-card text-secondary pw-halftone-blue'
			: mission.category === 'language'
				? 'border-primary bg-surface-card text-primary pw-halftone-orange'
				: 'border-outline bg-accent text-on-accent pw-halftone'
	);

	let dateLabel = $derived.by(() => {
		if (!completedAt) return '';
		try {
			return new Date(completedAt).toLocaleDateString('en-GB', {
				day: '2-digit',
				month: 'short',
				year: '2-digit'
			});
		} catch {
			return '';
		}
	});
</script>

<!-- COMPONENT // PROGRESS STAMP (Hand-Stamped Risograph Passport Seal) -->
<div
	class="relative flex aspect-square w-full max-w-[152px] flex-col items-center justify-center rounded-full border-2 border-dashed p-1.5 text-center sm:p-2 {unlocked
		? `pw-riso-hover ${stampStyle} ${rotationClass}`
		: 'border-outline-subtle bg-surface-muted/75 text-on-surface-muted'}"
>
	<div
		class="flex h-full w-full flex-col items-center justify-center rounded-full border p-1.5 sm:p-2 {unlocked
			? 'border-current bg-surface-card/85'
			: 'border-outline-subtle/60'}"
	>
		<span class="pw-mono text-[10px] font-bold uppercase tracking-wider text-on-surface">
			{stampNumber} // {mission.stampCode}
		</span>

		<span
			class="pw-mono mt-1 px-1.5 py-0.5 text-[10px] font-bold uppercase {unlocked
				? 'bg-surface-dark text-accent'
				: 'border border-outline-subtle bg-surface text-on-surface-muted'}"
		>
			{#if unlocked}
				<span class="inline-flex items-center gap-0.5">
					<Check class="h-2.5 w-2.5" aria-hidden="true" />
					CLEARED
				</span>
			{:else}
				<span class="inline-flex items-center gap-0.5">
					<Lock class="h-2.5 w-2.5" aria-hidden="true" />
					LOCKED
				</span>
			{/if}
		</span>

		<span class="pw-display mt-1 text-xl leading-none text-on-surface sm:text-2xl">
			{mission.globalContext.cityLabel.en.toUpperCase()}
		</span>

		<span
			class="pw-mono mt-1 text-[9px] font-medium uppercase tracking-wider text-on-surface-muted"
		>
			{unlocked ? dateLabel || 'EXPEDITION STAMP' : 'EXPEDITION STAMP'}
		</span>
	</div>
</div>
