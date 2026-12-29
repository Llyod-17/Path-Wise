<script lang="ts">
	import { audio } from '#lib/stores/audio.svelte';
	import { expedition } from '#lib/stores/expedition.svelte';
	import { Square, Volume2 } from 'lucide-svelte';

	interface Props {
		id: string;
		text: string;
		lang: string;
		label?: string;
		showSpeed?: boolean;
		variant?: 'dark' | 'primary' | 'lime' | 'compact';
	}

	let { id, text, lang, label, showSpeed = true, variant = 'dark' }: Props = $props();

	let isSpeaking = $derived(audio.speakingId === id);
	let displayLabel = $derived(
		label ??
			(isSpeaking
				? expedition.locale === 'id'
					? 'STOP AUDIO'
					: 'STOP AUDIO'
				: expedition.locale === 'id'
					? 'DENGARKAN'
					: 'LISTEN')
	);
</script>

<div class="inline-flex flex-wrap items-center gap-2">
	<button
		type="button"
		onclick={() => audio.speak(id, text, lang)}
		aria-pressed={isSpeaking}
		aria-label={displayLabel}
		class="pw-btn {variant === 'compact'
			? 'min-h-[44px] px-3 py-1.5 text-[11px]'
			: 'min-h-[44px] px-3.5 py-1.5 text-xs'} {isSpeaking
			? 'pw-btn-lime'
			: variant === 'primary'
				? 'pw-btn-primary'
				: variant === 'lime'
					? 'pw-btn-lime'
					: 'pw-btn-dark'}"
	>
		{#if isSpeaking}
			<Square class="h-3.5 w-3.5 fill-current" aria-hidden="true" />
			<span class="pw-eq" aria-hidden="true">
				<span class="pw-eq-bar"></span>
				<span class="pw-eq-bar"></span>
				<span class="pw-eq-bar"></span>
				<span class="pw-eq-bar"></span>
			</span>
		{:else}
			<Volume2 class="h-3.5 w-3.5" aria-hidden="true" />
		{/if}
		<span>{displayLabel}</span>
	</button>

	{#if showSpeed}
		<button
			type="button"
			onclick={() => audio.toggleSpeed()}
			aria-label="Toggle playback speed"
			class="pw-mono min-h-[44px] min-w-[48px] border-2 border-outline px-2.5 py-1 text-[11px] font-bold uppercase transition-colors {audio.speechRate <
			0.9
				? 'bg-secondary text-on-secondary'
				: 'bg-surface-card text-on-surface hover:bg-accent'}"
		>
			{audio.speechRate < 0.9 ? '0.7x SLOW' : '1.0x'}
		</button>
	{/if}
</div>
