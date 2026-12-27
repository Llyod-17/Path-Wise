<script lang="ts">
	import { loc } from '#lib/i18n';
	import { expedition } from '#lib/stores/expedition.svelte';
	import { toasts } from '#lib/stores/toast.svelte';
	import { Bookmark, BookmarkCheck, RefreshCw, Volume2 } from 'lucide-svelte';

	let audioMessage = $state('');
	let speaking = $state(false);

	let card = $derived(expedition.dailyCard);
	let isSaved = $derived(expedition.state.savedCardIds.includes(card.id));

	function speakExpression() {
		audioMessage = '';
		if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
			audioMessage = expedition.dict.dashboard.audioUnsupported;
			return;
		}
		try {
			window.speechSynthesis.cancel();
			const utter = new SpeechSynthesisUtterance(card.expression.replace(/\([^)]*\)/g, '').trim());
			utter.lang = card.speechLang;
			utter.rate = 0.92;
			utter.onstart = () => (speaking = true);
			utter.onend = () => (speaking = false);
			utter.onerror = () => (speaking = false);
			window.speechSynthesis.speak(utter);
		} catch {
			audioMessage = expedition.dict.dashboard.audioUnsupported;
		}
	}

	function handleSave() {
		const wasSaved = isSaved;
		expedition.toggleSaveCard(card.id);
		toasts.push(
			wasSaved ? 'NOTE REMOVED FROM PASSPORT' : 'CULTURAL SOUVENIR SAVED TO PASSPORT',
			wasSaved ? 'info' : 'gold'
		);
	}
</script>

<!-- 1:1 STITCH 06 // GLOBAL DISCOVERY SOUVENIR CARD -->
<section class="border-2 border-outline bg-primary-tint p-6">
	<div class="flex flex-wrap items-center justify-between gap-2 border-b border-outline pb-3">
		<span class="pw-mono text-xs font-bold uppercase text-on-surface">
			06 // GLOBAL DISCOVERY SOUVENIR
		</span>
		<span class="pw-mono border border-outline bg-surface-card px-2 py-0.5 text-[11px] uppercase">
			{loc(card.city, expedition.locale)}, {loc(card.country, expedition.locale)}
		</span>
	</div>

	<div class="mt-4">
		<p class="pw-display text-4xl leading-none text-on-surface sm:text-5xl">{card.expression}</p>
		<p class="pw-mono mt-1.5 text-xs text-secondary">{card.pronunciation}</p>
		<p class="mt-3 text-sm font-bold text-on-surface">
			{loc(card.meaning, expedition.locale)}
		</p>
		<p class="mt-2 text-xs leading-relaxed text-on-surface-muted">
			{loc(card.culturalFact, expedition.locale)}
		</p>
	</div>

	{#if audioMessage}
		<p class="mt-2 text-xs font-bold text-error" role="status">{audioMessage}</p>
	{/if}

	<div class="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-outline pt-4">
		<span class="pw-mono text-[11px] uppercase text-on-surface-muted">
			FIELD NOTE // {loc(card.languageName, expedition.locale)}
		</span>
		<div class="flex flex-wrap gap-2">
			<button
				type="button"
				onclick={speakExpression}
				class="pw-btn pw-btn-dark min-h-[36px] px-3 py-1 text-xs"
			>
				<Volume2 class="h-3.5 w-3.5" aria-hidden="true" />
				{speaking ? '...' : expedition.dict.dashboard.listenAudio}
			</button>
			<button
				type="button"
				onclick={handleSave}
				aria-pressed={isSaved}
				class="pw-btn min-h-[36px] px-3 py-1 text-xs {isSaved ? 'pw-btn-lime' : 'pw-btn-secondary'}"
			>
				{#if isSaved}
					<BookmarkCheck class="h-3.5 w-3.5" aria-hidden="true" />
					SAVED
				{:else}
					<Bookmark class="h-3.5 w-3.5" aria-hidden="true" />
					SAVE NOTE
				{/if}
			</button>
			<button
				type="button"
				onclick={() => expedition.nextDailyCard()}
				aria-label={expedition.dict.dashboard.nextCard}
				class="pw-btn pw-btn-secondary min-h-[36px] px-2.5 py-1 text-xs"
			>
				<RefreshCw class="h-3.5 w-3.5" aria-hidden="true" />
			</button>
		</div>
	</div>
</section>
