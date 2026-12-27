<script lang="ts">
	import { loc } from '#lib/i18n';
	import { expedition } from '#lib/stores/expedition.svelte';
	import { toasts } from '#lib/stores/toast.svelte';
	import type { MiniQuest } from '#lib/types/domain';
	import { Check, CheckCircle2, RotateCw, Volume2 } from 'lucide-svelte';
	import { slide } from 'svelte/transition';

	interface Props {
		quest: MiniQuest;
		passed: boolean;
		onPass: () => void;
	}

	let { quest, passed, onPass }: Props = $props();

	let quizAnswers = $state<Record<number, number>>({});
	let quizSubmitted = $state(false);
	let quizFeedback = $state('');
	let mythGuesses = $state<Record<number, boolean>>({});
	let flippedIds = $state<Record<number, boolean>>({});

	function notifyPass() {
		if (!passed) {
			toasts.push(
				expedition.locale === 'id'
					? 'QUEST LULUS // LANJUT KLAIM STEMPEL'
					: 'QUEST PASSED // READY TO CLAIM STAMP',
				'gold'
			);
		}
		onPass();
	}

	function submitQuiz() {
		if (quest.kind !== 'quiz') return;
		quizSubmitted = true;
		const allAnswered = quest.questions.every((_, i) => quizAnswers[i] !== undefined);
		if (!allAnswered) {
			quizFeedback =
				expedition.locale === 'id'
					? 'Jawab seluruh pertanyaan sebelum memeriksa.'
					: 'Answer every question before checking.';
			return;
		}
		const correctCount = quest.questions.filter((q, i) => quizAnswers[i] === q.correctIndex).length;
		if (correctCount === quest.questions.length) {
			quizFeedback = `SKOR: ${correctCount}/${quest.questions.length} — LULUS!`;
			notifyPass();
		} else {
			quizFeedback = `SKOR: ${correctCount}/${quest.questions.length} — Periksa pembahasan lalu perbaiki jawaban.`;
		}
	}

	function guessMyth(idx: number, userThinksMyth: boolean) {
		if (quest.kind !== 'myth-reality') return;
		mythGuesses = { ...mythGuesses, [idx]: userThinksMyth };
		if (quest.items.every((_, i) => mythGuesses[i] !== undefined)) {
			notifyPass();
		}
	}

	function flipCard(idx: number) {
		if (quest.kind !== 'flashcards') return;
		flippedIds = { ...flippedIds, [idx]: !flippedIds[idx] };
		if (Object.keys(flippedIds).length >= quest.cards.length) {
			notifyPass();
		}
	}

	function speakCard(text: string, lang?: string) {
		if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
		try {
			window.speechSynthesis.cancel();
			const utter = new SpeechSynthesisUtterance(text.replace(/"/g, ''));
			utter.lang = lang || 'en-GB';
			utter.rate = 0.92;
			window.speechSynthesis.speak(utter);
		} catch {
			// Ignore speech error
		}
	}
</script>

<!-- 1:1 STITCH DARK QUEST RUNNER (pathwise_quest_learning_experience / 01-06) -->
<section class="border-2 border-outline bg-surface-dark p-6 text-on-surface-dark">
	<div
		class="flex flex-wrap items-center justify-between gap-2 border-b border-outline-subtle/30 pb-4"
	>
		<div>
			<span class="pw-mono bg-accent px-2 py-0.5 text-[11px] font-bold uppercase text-on-accent">
				INTERACTIVE QUEST // {quest.kind.toUpperCase()}
			</span>
			<h3 class="pw-display mt-2 text-3xl text-on-surface-dark sm:text-4xl">
				{loc(quest.title, expedition.locale).toUpperCase()}
			</h3>
		</div>

		{#if passed}
			<span
				class="pw-mono inline-flex items-center gap-1 border border-accent bg-accent px-2.5 py-1 text-xs font-bold uppercase text-on-accent"
			>
				<CheckCircle2 class="h-3.5 w-3.5" aria-hidden="true" />
				PASSED
			</span>
		{/if}
	</div>

	{#if quest.kind === 'quiz'}
		<div class="mt-5 space-y-5">
			{#each quest.questions as q, qIdx (qIdx)}
				<fieldset class="border border-outline-subtle/40 p-4">
					<legend class="pw-mono px-2 text-xs uppercase text-accent">
						QUESTION 0{qIdx + 1}
					</legend>
					<p class="text-sm font-bold text-on-surface-dark">{loc(q.prompt, expedition.locale)}</p>
					<div class="mt-3 space-y-2">
						{#each q.options as opt, optIdx (optIdx)}
							<button
								type="button"
								onclick={() => {
									quizAnswers = { ...quizAnswers, [qIdx]: optIdx };
								}}
								aria-pressed={quizAnswers[qIdx] === optIdx}
								class="flex min-h-[44px] w-full items-center justify-between gap-3 border-2 px-3.5 py-2 text-left text-xs font-medium transition-colors {quizAnswers[
									qIdx
								] === optIdx
									? 'border-accent bg-accent font-bold text-on-accent'
									: 'border-outline-subtle/40 bg-surface-dark text-on-surface-dark hover:border-accent'}"
							>
								<span>{loc(opt, expedition.locale)}</span>
								{#if quizAnswers[qIdx] === optIdx}
									<Check class="h-4 w-4 shrink-0" aria-hidden="true" />
								{/if}
							</button>
						{/each}
					</div>
					{#if quizSubmitted && quizAnswers[qIdx] !== undefined}
						<p
							transition:slide={{ duration: 150 }}
							class="pw-mono mt-3 border-l-2 pl-3 text-xs {quizAnswers[qIdx] === q.correctIndex
								? 'border-accent text-accent'
								: 'border-primary text-primary'}"
						>
							{loc(q.explanation, expedition.locale)}
						</p>
					{/if}
				</fieldset>
			{/each}

			<div class="flex flex-wrap items-center justify-between gap-3">
				<button type="button" onclick={submitQuiz} class="pw-btn pw-btn-lime text-xs">
					{expedition.locale === 'id' ? 'PERIKSA JAWABAN →' : 'VERIFY ANSWERS →'}
				</button>
				{#if quizFeedback}
					<p
						class="pw-mono text-xs uppercase {passed ? 'text-accent' : 'text-primary'}"
						role="status"
					>
						{quizFeedback}
					</p>
				{/if}
			</div>
		</div>
	{:else if quest.kind === 'myth-reality'}
		<div class="mt-5 space-y-4">
			{#each quest.items as item, idx (idx)}
				<div class="border border-outline-subtle/40 p-4">
					<span class="pw-mono text-[11px] uppercase text-accent">STATEMENT 0{idx + 1}</span>
					<p class="mt-1 text-sm font-bold text-on-surface-dark">
						"{loc(item.myth, expedition.locale)}"
					</p>
					<div class="mt-3 flex flex-wrap gap-2">
						<button
							type="button"
							onclick={() => guessMyth(idx, true)}
							aria-pressed={mythGuesses[idx] === true}
							class="pw-btn min-h-[38px] px-4 text-xs {mythGuesses[idx] === true
								? 'bg-primary text-on-primary'
								: 'border-outline-subtle/50 bg-surface-dark text-on-surface-dark hover:border-primary'}"
						>
							{expedition.locale === 'id' ? 'MITOS' : 'MYTH'}
						</button>
						<button
							type="button"
							onclick={() => guessMyth(idx, false)}
							aria-pressed={mythGuesses[idx] === false}
							class="pw-btn min-h-[38px] px-4 text-xs {mythGuesses[idx] === false
								? 'bg-accent text-on-accent'
								: 'border-outline-subtle/50 bg-surface-dark text-on-surface-dark hover:border-accent'}"
						>
							{expedition.locale === 'id' ? 'REALITA' : 'REALITY'}
						</button>
					</div>
					{#if mythGuesses[idx] !== undefined}
						<div
							transition:slide={{ duration: 150 }}
							class="mt-3 border-l-2 border-accent pl-3 text-xs"
						>
							<span class="pw-mono font-bold uppercase text-accent">
								{item.isMyth ? 'MITOS:' : 'REALITA:'}
							</span>
							<span class="ml-1 text-outline-subtle">{loc(item.reality, expedition.locale)}</span>
						</div>
					{/if}
				</div>
			{/each}
		</div>
	{:else if quest.kind === 'flashcards'}
		<div class="mt-5 space-y-3">
			<p class="pw-mono text-xs uppercase text-outline-subtle">
				FLIP ALL {quest.cards.length} CARDS ({Object.keys(flippedIds).length}/{quest.cards.length} VIEWED)
			</p>
			<div class="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
				{#each quest.cards as card, idx (idx)}
					<div class="pw-flip-scene h-[168px]">
						<div class="pw-flip-card h-full w-full {flippedIds[idx] ? 'is-flipped' : ''}">
							<!-- Front -->
							<div
								class="pw-flip-face absolute inset-0 flex flex-col justify-between border-2 border-outline-subtle/50 bg-surface-dark p-4"
							>
								<div class="flex items-start justify-between gap-2">
									<button type="button" onclick={() => flipCard(idx)} class="flex-1 text-left">
										<span class="pw-mono text-[10px] uppercase text-accent">CARD 0{idx + 1}</span>
										<span class="mt-1 block text-sm font-bold text-on-surface-dark">
											{loc(card.front, expedition.locale)}
										</span>
										{#if card.pronunciation}
											<span class="pw-mono mt-1 block text-[11px] text-outline-subtle">
												{card.pronunciation}
											</span>
										{/if}
									</button>
									{#if card.speechLang}
										<button
											type="button"
											onclick={() => speakCard(loc(card.front, 'en'), card.speechLang)}
											aria-label="Listen pronunciation"
											class="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-accent text-accent hover:bg-accent hover:text-on-accent"
										>
											<Volume2 class="h-4 w-4" aria-hidden="true" />
										</button>
									{/if}
								</div>
								<button
									type="button"
									onclick={() => flipCard(idx)}
									class="pw-mono inline-flex items-center gap-1 self-start text-[11px] uppercase text-accent underline"
								>
									<RotateCw class="h-3 w-3" aria-hidden="true" />
									FLIP CARD
								</button>
							</div>

							<!-- Back -->
							<div
								class="pw-flip-face pw-flip-back absolute inset-0 flex flex-col justify-between border-2 border-outline bg-accent p-4 text-on-accent"
							>
								<p class="text-xs font-bold leading-relaxed text-on-accent">
									{loc(card.back, expedition.locale)}
								</p>
								<div class="flex items-center justify-between">
									<button
										type="button"
										onclick={() => flipCard(idx)}
										class="pw-mono inline-flex items-center gap-1 text-[11px] font-bold uppercase text-on-accent underline"
									>
										<RotateCw class="h-3 w-3" aria-hidden="true" />
										FRONT
									</button>
									{#if card.speechLang}
										<button
											type="button"
											onclick={() => speakCard(loc(card.front, 'en'), card.speechLang)}
											aria-label="Listen pronunciation"
											class="inline-flex h-9 w-9 items-center justify-center border-2 border-outline bg-surface-card text-on-surface"
										>
											<Volume2 class="h-4 w-4" aria-hidden="true" />
										</button>
									{/if}
								</div>
							</div>
						</div>
					</div>
				{/each}
			</div>
		</div>
	{/if}
</section>
