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
	class="pw-mono inline-flex min-h-[38px] items-center gap-1.5 border-2 border-outline px-2.5 py-1 text-[11px] font-bold uppercase transition-colors {audio.sfxEnabled
		? 'bg-accent text-on-accent'
		: 'bg-surface-muted text-on-surface-muted hover:bg-surface-card'}"
>
	{#if audio.sfxEnabled}
		<Volume2 class="h-3.5 w-3.5" aria-hidden="true" />
		<span class="hidden sm:inline">SFX</span>
	{:else}
		<VolumeX class="h-3.5 w-3.5" aria-hidden="true" />
		<span class="hidden sm:inline">MUTE</span>
	{/if}
</button>
