<script lang="ts">
	import { audio } from '#lib/stores/audio.svelte';
	import { toasts } from '#lib/stores/toast.svelte';
	import { Volume2, VolumeX } from 'lucide-svelte';

	function handleToggle() {
		audio.toggleSfx();
		toasts.push(audio.sfxEnabled ? 'SOUND EFFECTS: ON' : 'SOUND EFFECTS: MUTED', 'info', 1600);
	}
</script>

<button
	type="button"
	onclick={handleToggle}
	aria-pressed={audio.sfxEnabled}
	aria-label={audio.sfxEnabled ? 'Mute sound effects' : 'Enable sound effects'}
	title={audio.sfxEnabled ? 'SFX ON' : 'SFX MUTED'}
	class="pw-mono inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 border-2 border-outline px-2.5 py-1 text-[11px] font-bold uppercase transition-colors {audio.sfxEnabled
		? 'bg-accent text-on-accent'
		: 'bg-surface-muted text-on-surface-muted hover:bg-surface-card'}"
>
	{#if audio.sfxEnabled}
		<Volume2 class="h-4 w-4 shrink-0" aria-hidden="true" />
		<span class="hidden xl:inline">SFX</span>
	{:else}
		<VolumeX class="h-4 w-4 shrink-0" aria-hidden="true" />
		<span class="hidden xl:inline">MUTE</span>
	{/if}
</button>
