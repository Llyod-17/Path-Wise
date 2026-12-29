<script lang="ts">
	import AudioPronunciationButton from '#lib/components/ui/AudioPronunciationButton.svelte';
	import { loc } from '#lib/i18n';
	import { audio } from '#lib/stores/audio.svelte';
	import { expedition } from '#lib/stores/expedition.svelte';
	import { toasts } from '#lib/stores/toast.svelte';
	import { animateDispatchSwap } from '#lib/utils/motion';
	import { Bookmark, BookmarkCheck, RefreshCw } from 'lucide-svelte';

	let cardBodyEl: HTMLElement | null = null;

	let card = $derived(expedition.dailyCard);
	let isSaved = $derived(expedition.state.savedCardIds.includes(card.id));

	function handleSave() {
		const wasSaved = isSaved;
		audio.tap();
		expedition.toggleSaveCard(card.id);
		toasts.push(
			wasSaved ? 'NOTE REMOVED FROM PASSPORT' : 'CULTURAL SOUVENIR SAVED TO PASSPORT',
			wasSaved ? 'info' : 'gold'
		);
	}

	function handleNextCard() {
		audio.stopSpeech();
		audio.tap();
		expedition.nextDailyCard();
		if (cardBodyEl) animateDispatchSwap(cardBodyEl);
	}
</script>

<!-- COMPONENT // CULTURAL SOUVENIR POSTCARD (Collage + Audio Pronunciation) -->
<section class="pw-crop-frame pw-card-shadow relative overflow-hidden">
	<div
		class="pw-halftone-orange flex flex-wrap items-center justify-between gap-2 border-b-2 border-outline bg-surface px-5 py-3"
	>
		<span class="pw-mono text-xs font-bold uppercase text-on-surface">
			05 // CULTURAL SOUVENIR POSTCARD
		</span>
		<span class="pw-sticker pw-sticker-right bg-surface-card text-on-surface">
			{loc(card.city, expedition.locale)}, {loc(card.country, expedition.locale)}
		</span>
	</div>

	<div class="p-6">
		<div bind:this={cardBodyEl}>
			<p class="pw-display text-5xl leading-none text-on-surface sm:text-6xl">{card.expression}</p>
			<p class="pw-mono mt-1.5 text-xs font-bold text-secondary">{card.pronunciation}</p>
			<p class="mt-3 text-sm font-bold text-on-surface">
				{loc(card.meaning, expedition.locale)}
			</p>
			<p class="mt-2 text-xs leading-relaxed text-on-surface-muted">
				{loc(card.culturalFact, expedition.locale)}
			</p>
		</div>

		{#if audio.unsupportedNotice}
			<p class="mt-2 text-xs font-bold text-error" role="status">
				{expedition.dict.dashboard.audioUnsupported}
			</p>
		{/if}

		<div class="pw-ticket-perforation mt-5 flex flex-wrap items-center justify-between gap-2 pt-4">
			<span class="pw-mono text-[11px] uppercase text-on-surface-muted">
				VOICE // {loc(card.languageName, expedition.locale)}
			</span>
			<div class="flex flex-wrap items-center gap-2">
				<AudioPronunciationButton
					id="daily-{card.id}"
					text={card.expression}
					lang={card.speechLang}
					variant="dark"
					showSpeed={true}
				/>
				<button
					type="button"
					onclick={handleSave}
					aria-pressed={isSaved}
					class="pw-btn min-h-[44px] px-3 py-1.5 text-xs {isSaved
						? 'pw-btn-lime'
						: 'pw-btn-secondary'}"
				>
					{#if isSaved}
						<BookmarkCheck class="h-3.5 w-3.5" aria-hidden="true" />
						SAVED
					{:else}
						<Bookmark class="h-3.5 w-3.5" aria-hidden="true" />
						SAVE
					{/if}
				</button>
				<button
					type="button"
					onclick={handleNextCard}
					aria-label={expedition.dict.dashboard.nextCard}
					class="pw-btn pw-btn-secondary min-h-[44px] min-w-[44px] px-2.5 py-1.5 text-xs"
				>
					<RefreshCw class="h-4 w-4" aria-hidden="true" />
				</button>
			</div>
		</div>
	</div>
</section>
