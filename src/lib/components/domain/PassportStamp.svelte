<script lang="ts">
	import type { Mission } from '#lib/types/domain';
	import { Check, Lock } from 'lucide-svelte';

	interface Props {
		mission: Mission;
		unlocked: boolean;
		completedAt?: string;
	}

	let { mission, unlocked, completedAt }: Props = $props();

	let stampStyle = $derived(
		mission.category === 'technology'
			? 'border-secondary bg-secondary-tint text-on-surface'
			: mission.category === 'language'
				? 'border-primary bg-primary-tint text-on-surface'
				: 'border-outline bg-accent text-on-accent'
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

<div
	class="flex aspect-square w-full max-w-[144px] flex-col items-center justify-center rounded-full border-2 border-dashed p-3 text-center transition-transform duration-150 hover:scale-[1.04] {unlocked
		? `${stampStyle} -rotate-3`
		: 'border-outline-subtle bg-surface-muted/70 text-on-surface-muted'}"
>
	<span class="pw-mono text-[10px] font-medium uppercase">{mission.stampCode}</span>
	<span class="pw-display mt-1 text-2xl leading-none">{mission.stampTitle}</span>

	{#if unlocked}
		<span class="pw-mono mt-1.5 inline-flex items-center gap-0.5 text-[10px] font-bold uppercase">
			<Check class="h-3 w-3" aria-hidden="true" />
			{dateLabel || 'ACTIVE'}
		</span>
	{:else}
		<span class="pw-mono mt-1.5 inline-flex items-center gap-0.5 text-[10px] uppercase">
			<Lock class="h-3 w-3" aria-hidden="true" />
			LOCKED
		</span>
	{/if}
</div>
