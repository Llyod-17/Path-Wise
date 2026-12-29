<script lang="ts">
	import { toasts } from '#lib/stores/toast.svelte';
	import { Award, Check, Info, X } from 'lucide-svelte';
	import { fly } from 'svelte/transition';
</script>

<div
	class="no-print pointer-events-none fixed right-4 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2 lg:bottom-6"
	aria-live="polite"
>
	{#each toasts.items as item (item.id)}
		<div
			in:fly={{ y: 14, duration: 200 }}
			out:fly={{ y: 8, duration: 140 }}
			class="pointer-events-auto flex items-center justify-between gap-3 border-2 border-outline px-4 py-3 text-xs font-bold uppercase shadow-[4px_4px_0px_#191919] {item.tone ===
			'gold'
				? 'bg-accent text-on-accent'
				: item.tone === 'success'
					? 'bg-surface-dark text-on-surface-dark'
					: 'bg-surface-card text-on-surface'}"
		>
			<div class="flex items-center gap-2">
				{#if item.tone === 'gold'}
					<Award class="h-4 w-4 shrink-0 text-on-accent" aria-hidden="true" />
				{:else if item.tone === 'success'}
					<Check class="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
				{:else}
					<Info class="h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
				{/if}
				<span>{item.message}</span>
			</div>

			<button
				type="button"
				onclick={() => toasts.dismiss(item.id)}
				aria-label="Dismiss notification"
				class="inline-flex h-11 w-11 shrink-0 items-center justify-center border border-current/30 hover:bg-primary hover:text-on-primary"
			>
				<X class="h-4 w-4" aria-hidden="true" />
			</button>
		</div>
	{/each}
</div>
