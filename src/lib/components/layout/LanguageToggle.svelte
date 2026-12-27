<script lang="ts">
	import { audio } from '#lib/stores/audio.svelte';
	import { expedition } from '#lib/stores/expedition.svelte';
	import { toasts } from '#lib/stores/toast.svelte';

	function pickLocale(next: 'id' | 'en') {
		if (expedition.locale === next) return;
		audio.tap();
		expedition.setLocale(next);
		toasts.push(
			next === 'id' ? 'Bahasa diubah ke Indonesia' : 'Language switched to English',
			'info',
			1800
		);
	}
</script>

<div
	class="inline-flex border-2 border-outline bg-surface-card"
	role="group"
	aria-label="Language switcher"
>
	<button
		type="button"
		onclick={() => pickLocale('en')}
		aria-pressed={expedition.locale === 'en'}
		class="pw-mono min-h-[36px] min-w-[38px] px-2.5 text-xs font-medium uppercase transition-colors {expedition.locale ===
		'en'
			? 'bg-surface-dark text-on-surface-dark'
			: 'bg-surface-card text-on-surface hover:bg-accent'}"
	>
		EN
	</button>
	<button
		type="button"
		onclick={() => pickLocale('id')}
		aria-pressed={expedition.locale === 'id'}
		class="pw-mono min-h-[36px] min-w-[38px] border-l-2 border-outline px-2.5 text-xs font-medium uppercase transition-colors {expedition.locale ===
		'id'
			? 'bg-surface-dark text-on-surface-dark'
			: 'bg-surface-card text-on-surface hover:bg-accent'}"
	>
		ID
	</button>
</div>
