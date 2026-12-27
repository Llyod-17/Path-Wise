<script lang="ts">
	import { page } from '$app/state';
	import FocusTimer from '#lib/components/domain/FocusTimer.svelte';
	import MissionMiniQuest from '#lib/components/domain/MissionMiniQuest.svelte';
	import PassportStamp from '#lib/components/domain/PassportStamp.svelte';
	import AudioPronunciationButton from '#lib/components/ui/AudioPronunciationButton.svelte';
	import { getCulturalCardById } from '#lib/data/cultural-cards';
	import { getMissionById } from '#lib/data/missions';
	import { loc } from '#lib/i18n';
	import { audio } from '#lib/stores/audio.svelte';
	import { expedition } from '#lib/stores/expedition.svelte';
	import { animateShowcaseHero, animateStampSlam, fireStampCelebration } from '#lib/utils/motion';
	import { ArrowRight, Award, CheckCircle2, Headphones, Play, X } from 'lucide-svelte';
	import { onMount, tick } from 'svelte';
	import { fade, scale } from 'svelte/transition';

	interface AudioPracticeClip {
		id: string;
		tag: string;
		lang: string;
		text: string;
		hintId: string;
		hintEn: string;
	}

	const LANGUAGE_STUDIO_CLIPS: Record<string, AudioPracticeClip[]> = {
		'daily-expression': [
			{
				id: 'studio-de-1',
				tag: 'EN-GB · GREETING',
				lang: 'en-GB',
				text: 'Could you please explain that one more time? I want to make sure I understand clearly.',
				hintId: 'Ungkapan sopan meminta pengulangan di kelas internasional.',
				hintEn: 'Polite phrase to ask for repetition in an international class.'
			},
			{
				id: 'studio-de-2',
				tag: 'EN-GB · TEAMWORK',
				lang: 'en-GB',
				text: 'That is a great point. Let us combine our ideas and test a quick prototype together.',
				hintId: 'Kalimat kolaborasi saat kerja kelompok lintas negara.',
				hintEn: 'Collaborative phrase for cross-border team projects.'
			}
		],
		'cross-culture-introduction': [
			{
				id: 'studio-cci-1',
				tag: 'EN-SG · 45S INTRO SCRIPT',
				lang: 'en-SG',
				text: 'Hi everyone! My name is Nadia, and I am a student from Indonesia. I am passionate about web technology and sustainable communities. In my city, we love working together through gotong royong, and I am excited to learn from peers across Asia and Europe!',
				hintId: 'Contoh skrip perkenalan 45 detik — dengarkan 0.7x SLOW untuk latihan intonasi.',
				hintEn: '45-second sample intro script — switch to 0.7x SLOW to practice rhythm.'
			},
			{
				id: 'studio-cci-2',
				tag: 'EN-GB · FOLLOW-UP',
				lang: 'en-GB',
				text: 'What is one local tradition from your hometown that inspires how you collaborate?',
				hintId: 'Pertanyaan pemantik ramah untuk teman sebaya dari negara lain.',
				hintEn: 'Friendly ice-breaker question for peers from another country.'
			}
		],
		'culture-exchange-card': [
			{
				id: 'studio-cec-1',
				tag: 'EN-GB · CULTURAL SUMMARY',
				lang: 'en-GB',
				text: 'Gotong royong is the Indonesian spirit of mutual cooperation where neighbors and students unite to solve shared challenges together.',
				hintId: 'Ringkasan bahasa Inggris untuk Culture Exchange Card kamu.',
				hintEn: 'English summary sample for your Culture Exchange Card.'
			},
			{
				id: 'studio-cec-2',
				tag: 'ID-ID · RINGKASAN INDONESIA',
				lang: 'id-ID',
				text: 'Gotong royong adalah semangat kerja sama warga dan pelajar Indonesia untuk menyelesaikan tantangan bersama secara sukarela.',
				hintId: 'Padanan bahasa Indonesia yang natural untuk pembaca lokal.',
				hintEn: 'Natural Indonesian counterpart for local readers.'
			}
		]
	};

	let rootEl = $state<HTMLElement | null>(null);
	let mission = $derived(getMissionById(page.params.id ?? ''));
	let completion = $derived(mission ? expedition.state.completions[mission.id] : undefined);
	let culturalCard = $derived(mission ? getCulturalCardById(mission.culturalCardId) : undefined);
	let studioClips = $derived(mission ? (LANGUAGE_STUDIO_CLIPS[mission.id] ?? []) : []);

	let checkedCriteria = $state<Record<number, boolean>>({});
	let reflectionNote = $state('');
	let artifactNote = $state('');
	let miniQuestPassed = $state(false);
	let formError = $state('');
	let showCeremonyModal = $state(false);
	let ceremonyStampEl = $state<HTMLElement | null>(null);
	let ceremonyModalEl = $state<HTMLElement | null>(null);
	let lastMissionId = $state('');

	onMount(() => {
		if (!rootEl) return;
		const ctx = animateShowcaseHero(rootEl);
		return () => ctx?.revert();
	});

	$effect(() => {
		const id = mission?.id ?? '';
		if (id && id !== lastMissionId) {
			lastMissionId = id;
			const existing = expedition.state.completions[id];
			checkedCriteria = {};
			reflectionNote = existing?.reflectionNote ?? '';
			artifactNote = existing?.artifactNote ?? '';
			miniQuestPassed = Boolean(existing?.miniQuestPassed);
			formError = '';
			showCeremonyModal = false;
		}
	});

	let checkedCount = $derived(
		mission
			? mission.completionCriteria.filter((_, idx) => Boolean(checkedCriteria[idx])).length
			: 0
	);

	let stepPct = $derived.by(() => {
		if (!mission) return 0;
		if (completion) return 100;
		const totalSteps = mission.completionCriteria.length + 2;
		const doneSteps =
			checkedCount + (miniQuestPassed ? 1 : 0) + (reflectionNote.trim().length >= 15 ? 1 : 0);
		return Math.round((doneSteps / totalSteps) * 100);
	});

	async function handleClaim(e: SubmitEvent) {
		e.preventDefault();
		if (!mission || completion) return;
		formError = '';

		if (!miniQuestPassed) {
			audio.error();
			formError = expedition.dict.missionDetail.errMiniQuest;
			return;
		}

		const allChecked = mission.completionCriteria.every((_, idx) => Boolean(checkedCriteria[idx]));
		if (!allChecked) {
			audio.error();
			formError = expedition.dict.missionDetail.errCriteria;
			return;
		}

		if (reflectionNote.trim().length < 15) {
			audio.error();
			formError = expedition.dict.missionDetail.errReflection;
			return;
		}

		const result = expedition.completeMission(mission.id, reflectionNote, artifactNote);
		if (result.awarded) {
			showCeremonyModal = true;
			await tick();
			audio.stamp();
			if (ceremonyStampEl) {
				animateStampSlam(ceremonyStampEl, ceremonyModalEl);
			}
			fireStampCelebration();
		}
	}

	function handleWindowKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape' && showCeremonyModal) {
			showCeremonyModal = false;
		}
	}
</script>

<svelte:window onkeydown={handleWindowKeydown} />

<svelte:head>
	<title
		>{mission ? `${mission.code} — ${loc(mission.title, expedition.locale)}` : 'Mission'} | PathWise</title
	>
</svelte:head>

{#if !mission}
	<div class="pw-card p-8 text-center">
		<h1 class="pw-display text-4xl">MISSION NOT FOUND</h1>
		<a href="/explore" class="pw-btn pw-btn-primary mt-4 text-xs">BACK TO ARCHIVE</a>
	</div>
{:else}
	<div class="space-y-8" bind:this={rootEl}>
		<!-- Breadcrumb + Metadata Strip (1:1 Stitch) -->
		<div class="pw-mono flex flex-wrap items-center justify-between gap-2 text-xs uppercase">
			<div class="flex items-center gap-2 text-secondary">
				<a href="/explore" class="underline">EXPLORE</a>
				<span>/</span>
				<span class="text-on-surface-muted">MISSION DETAIL</span>
			</div>
			<div class="flex flex-wrap gap-1.5">
				<span class="border border-outline bg-surface-card px-2 py-0.5">{mission.code}</span>
				<span class="border border-outline bg-secondary px-2 py-0.5 text-on-secondary">
					{mission.category}
				</span>
				<span class="border border-outline bg-surface-card px-2 py-0.5">{mission.level}</span>
				<span class="border border-outline bg-surface-card px-2 py-0.5">
					{mission.durationMinutes} MIN
				</span>
				<span class="border border-outline bg-accent px-2 py-0.5 font-bold text-on-accent">
					+{mission.points} PTS
				</span>
			</div>
		</div>

		<!-- TOP 2-COL PROGRESS & QUEST LAUNCHER BAR (1:1 STITCH) -->
		<section class="grid grid-cols-1 gap-4 lg:grid-cols-12">
			<div class="pw-card p-5 lg:col-span-5">
				<div
					class="pw-mono flex items-center justify-between text-[11px] uppercase text-on-surface-muted"
				>
					<span>OVERALL MISSION PROGRESS</span>
					<span>{completion ? 'VERIFIED' : 'IN PROGRESS'}</span>
				</div>
				<div class="mt-3 flex items-baseline justify-between">
					<span class="text-base font-bold text-on-surface">
						{completion ? 'Mission Completed & Stamped' : `${stepPct}% Readiness`}
					</span>
					<span class="pw-display text-4xl leading-none text-secondary">{stepPct}%</span>
				</div>
				<div class="mt-3 h-3 w-full overflow-hidden border-2 border-outline bg-surface">
					<div
						class="h-full w-full origin-left bg-surface-dark transition-transform duration-200"
						style="transform: scaleX({stepPct / 100})"
					></div>
				</div>
			</div>

			<div
				class="pw-halftone-lime flex flex-col justify-between gap-4 border-2 border-outline bg-surface-dark p-5 text-on-surface-dark sm:flex-row sm:items-center lg:col-span-7"
			>
				<div>
					<div class="pw-mono flex flex-wrap items-center gap-2 text-[11px] uppercase">
						<span class="bg-accent px-1.5 py-0.5 font-bold text-on-accent">ACTIVE STAGE</span>
						<span class="text-outline-subtle">
							{mission.miniQuest.kind.toUpperCase()} · +{mission.points} PTS
						</span>
					</div>
					<h2 class="mt-2 text-xl font-bold text-on-surface-dark">
						{loc(mission.miniQuest.title, expedition.locale)}
					</h2>
					<p class="mt-1 text-xs text-outline-subtle">
						{expedition.locale === 'id'
							? 'Selesaikan latihan interaktif dan verifikasi kriteria untuk membuka stempel paspor.'
							: 'Complete the interactive check and verification criteria to unlock your passport stamp.'}
					</p>
				</div>
				<a href="#interactive-quest" class="pw-btn pw-btn-primary shrink-0 text-xs">
					<span>MULAI QUEST</span>
					<ArrowRight class="h-4 w-4" aria-hidden="true" />
				</a>
			</div>
		</section>

		<!-- 01 // MISSION BRIEFING HERO + EXPECTED OUTCOME CARD -->
		<section class="relative grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
			<div class="space-y-4 lg:col-span-7">
				<span data-sticker class="pw-sticker bg-accent text-on-accent">
					01 // MISSION BRIEFING · {mission.code}
				</span>
				<h1 class="pw-display-xl text-on-surface">
					{loc(mission.title, expedition.locale).toUpperCase()}
				</h1>
				<p class="max-w-2xl text-sm leading-relaxed text-on-surface-muted">
					{loc(mission.summary, expedition.locale)}
				</p>
				<div class="flex flex-wrap items-center gap-4 pt-1">
					<a href="#interactive-quest" class="pw-btn pw-btn-primary text-xs">
						<Play class="h-3.5 w-3.5" aria-hidden="true" />
						<span>{expedition.locale === 'id' ? 'MULAI MISI' : 'START MISSION'}</span>
					</a>
					<span class="pw-mono text-xs uppercase text-secondary">
						GLOBAL CONTEXT: {loc(mission.globalContext.cityLabel, expedition.locale).toUpperCase()} ·
						{mission.globalContext.coordinates}
					</span>
				</div>
			</div>

			<div class="pw-card p-5 lg:col-span-5">
				<div class="flex items-start justify-between border-b border-outline-subtle pb-3">
					<span class="pw-mono text-xs uppercase text-on-surface-muted">EXPECTED OUTCOME</span>
					<span class="pw-display text-4xl leading-none text-on-surface">
						{mission.code.slice(-2)}
					</span>
				</div>
				<p class="mt-3 text-sm leading-relaxed text-on-surface">
					{loc(mission.expectedOutput, expedition.locale)}
				</p>
				<div class="mt-4 grid grid-cols-2 gap-3 border-t border-outline-subtle pt-3 text-xs">
					<div>
						<span class="pw-mono text-[10px] uppercase text-on-surface-muted">EST. TIME</span>
						<div class="pw-mono font-bold">{mission.durationMinutes} MIN</div>
					</div>
					<div>
						<span class="pw-mono text-[10px] uppercase text-on-surface-muted">REWARD</span>
						<div class="pw-mono font-bold text-secondary">+{mission.points} PTS</div>
					</div>
				</div>
			</div>
		</section>

		<!-- 02 // ARCHIVAL BRIEFING + 03 // GLOBAL FIELD NOTES (1:1 STITCH) -->
		<section class="grid grid-cols-1 gap-6 lg:grid-cols-12">
			<div class="pw-card p-6 lg:col-span-7">
				<div class="flex items-center justify-between border-b-2 border-outline pb-3">
					<h2 class="pw-display text-3xl text-on-surface">02 // ARCHIVAL BRIEFING</h2>
					<span class="pw-mono text-xs text-on-surface-muted">DOC REF: {mission.code}</span>
				</div>

				<div class="mt-4 divide-y divide-outline-subtle text-sm">
					<div class="grid grid-cols-1 gap-2 py-3 sm:grid-cols-12">
						<span class="pw-mono text-xs uppercase text-on-surface-muted sm:col-span-4">
							OBJECTIVES
						</span>
						<ul class="list-disc space-y-1 pl-4 text-xs sm:col-span-8">
							{#each mission.objectives as obj, idx (idx)}
								<li>{loc(obj, expedition.locale)}</li>
							{/each}
						</ul>
					</div>

					<div class="grid grid-cols-1 gap-2 py-3 sm:grid-cols-12">
						<span class="pw-mono text-xs uppercase text-on-surface-muted sm:col-span-4">
							EXECUTION STEPS
						</span>
						<ol class="list-decimal space-y-1.5 pl-4 text-xs sm:col-span-8">
							{#each mission.instructions as step, idx (idx)}
								<li>{loc(step, expedition.locale)}</li>
							{/each}
						</ol>
					</div>

					<div class="grid grid-cols-1 gap-2 py-3 sm:grid-cols-12">
						<span class="pw-mono text-xs uppercase text-on-surface-muted sm:col-span-4">
							GLOBAL INSPIRATION
						</span>
						<p class="text-xs text-on-surface-muted sm:col-span-8">
							{loc(mission.globalContext.inspirationNote, expedition.locale)}
						</p>
					</div>
				</div>
			</div>

			{#if culturalCard}
				<div class="pw-crop-frame pw-card-shadow overflow-hidden lg:col-span-5">
					<div
						class="pw-halftone-orange flex items-center justify-between border-b-2 border-outline bg-surface px-5 py-3"
					>
						<span class="pw-mono text-xs font-bold uppercase text-on-surface">
							03 // GLOBAL FIELD NOTES
						</span>
						<span class="pw-sticker pw-sticker-right bg-surface-card text-on-surface">
							{loc(culturalCard.city, expedition.locale)}
						</span>
					</div>

					<div class="p-6">
						<h3 class="pw-display text-4xl leading-none text-on-surface">
							{culturalCard.expression}
						</h3>
						<p class="pw-mono mt-1 text-xs font-bold text-secondary">
							{culturalCard.pronunciation}
						</p>
						<p class="mt-3 text-xs leading-relaxed text-on-surface">
							{loc(culturalCard.culturalFact, expedition.locale)}
						</p>

						<div class="mt-4 border-2 border-outline bg-surface p-3">
							<span class="pw-mono text-[10px] font-bold uppercase text-secondary">
								KEY MEANING
							</span>
							<p class="mt-1 text-xs font-bold text-on-surface">
								{loc(culturalCard.meaning, expedition.locale)}
							</p>
						</div>

						<div class="pw-ticket-perforation mt-5 pt-4">
							<AudioPronunciationButton
								id="field-{culturalCard.id}"
								text={culturalCard.expression}
								lang={culturalCard.speechLang}
								variant="dark"
								showSpeed={true}
							/>
							{#if audio.unsupportedNotice}
								<p class="mt-2 text-xs font-bold text-error" role="status">
									{expedition.dict.dashboard.audioUnsupported}
								</p>
							{/if}
						</div>
					</div>
				</div>
			{/if}
		</section>

		{#if studioClips.length > 0}
			<section data-scroll-band class="pw-crop-frame pw-card-shadow overflow-hidden">
				<div
					class="pw-halftone flex flex-wrap items-center justify-between gap-2 border-b-2 border-outline bg-surface px-6 py-4"
				>
					<div class="flex items-center gap-3">
						<span
							class="inline-flex h-9 w-9 items-center justify-center border-2 border-outline bg-accent text-on-accent shadow-[2px_2px_0px_#191919]"
						>
							<Headphones class="h-4 w-4" aria-hidden="true" />
						</span>
						<div>
							<span class="pw-mono text-[11px] font-bold uppercase text-secondary">
								LANGUAGE AUDIO PRACTICE STUDIO // INTERACTIVE VOICE
							</span>
							<h2 class="pw-display text-4xl leading-none text-on-surface">
								{expedition.locale === 'id'
									? 'LATIHAN PELAFALAN & INTONASI'
									: 'PRONUNCIATION & INTONATION LAB'}
							</h2>
						</div>
					</div>
					<span class="pw-sticker bg-surface-dark text-accent">1.0x / 0.7x SLOW</span>
				</div>

				<div class="grid grid-cols-1 gap-4 bg-surface-card p-6 md:grid-cols-2">
					{#each studioClips as clip (clip.id)}
						<div class="flex flex-col justify-between border-2 border-outline bg-surface p-4">
							<div>
								<span
									class="pw-mono inline-block border border-outline bg-secondary px-2 py-0.5 text-[10px] font-bold uppercase text-on-secondary"
								>
									{clip.tag}
								</span>
								<p class="mt-3 text-sm font-bold leading-relaxed text-on-surface">
									"{clip.text}"
								</p>
								<p class="mt-1.5 text-xs text-on-surface-muted">
									{expedition.locale === 'id' ? clip.hintId : clip.hintEn}
								</p>
							</div>
							<div class="mt-4 border-t border-outline-subtle pt-3">
								<AudioPronunciationButton
									id={clip.id}
									text={clip.text}
									lang={clip.lang}
									variant="dark"
									showSpeed={true}
								/>
							</div>
						</div>
					{/each}
				</div>
			</section>
		{/if}

		<!-- 04 // EXPEDITION LEARNING JOURNEY (DARK QUEST + VERIFICATION + FOCUS INSTRUMENT) -->
		<section id="interactive-quest" class="space-y-6">
			<div class="flex flex-wrap items-end justify-between gap-2 border-b-2 border-outline pb-3">
				<div>
					<span class="pw-mono text-xs uppercase text-secondary">
						SEQUENTIAL PROGRESSION SYSTEM
					</span>
					<h2 class="pw-display mt-0.5 text-4xl text-on-surface">
						04 // EXPEDITION LEARNING JOURNEY
					</h2>
				</div>
				<span class="pw-mono border border-outline bg-surface-card px-2.5 py-1 text-xs uppercase">
					{completion ? 'VERIFIED' : `${stepPct}% COMPLETE`}
				</span>
			</div>

			<div class="grid grid-cols-1 gap-6 lg:grid-cols-12">
				<div class="space-y-6 lg:col-span-8">
					<MissionMiniQuest
						quest={mission.miniQuest}
						passed={miniQuestPassed || Boolean(completion)}
						onPass={() => {
							miniQuestPassed = true;
							formError = '';
						}}
					/>

					<!-- VERIFICATION & STAMP CLAIM -->
					<div class="pw-card p-6">
						<h3 class="pw-display text-3xl text-on-surface">
							05 // VERIFICATION & PASSPORT STAMP CLAIM
						</h3>

						{#if completion}
							<div class="mt-4 border-2 border-outline bg-accent p-5">
								<div class="flex items-start gap-3">
									<CheckCircle2 class="mt-0.5 h-5 w-5 shrink-0 text-on-accent" aria-hidden="true" />
									<div>
										<p class="text-sm font-bold text-on-accent">
											{expedition.dict.missionDetail.alreadyCompletedBanner}
										</p>
										<p class="mt-2 text-xs text-on-accent">
											<strong>REFLECTION:</strong>
											{completion.reflectionNote}
										</p>
										{#if completion.artifactNote}
											<p class="pw-mono mt-1 text-xs text-on-accent">{completion.artifactNote}</p>
										{/if}
										<div class="mt-4 flex flex-wrap gap-2">
											<a href="/passport" class="pw-btn pw-btn-dark text-xs">OPEN PASSPORT</a>
											<a href="/explore" class="pw-btn pw-btn-secondary text-xs">NEXT MISSION</a>
										</div>
									</div>
								</div>
							</div>
						{:else}
							<form onsubmit={(e) => void handleClaim(e)} class="mt-4 space-y-5" novalidate>
								<div>
									<p class="pw-mono text-xs font-bold uppercase text-on-surface">
										{expedition.dict.missionDetail.criteriaLabel}
									</p>
									<div class="mt-2 space-y-2">
										{#each mission.completionCriteria as criterion, idx (idx)}
											<label
												for="crit-{idx}"
												class="flex min-h-[44px] items-start gap-3 border-2 border-outline bg-surface p-3 text-xs font-medium text-on-surface hover:bg-surface-muted"
											>
												<input
													id="crit-{idx}"
													type="checkbox"
													checked={Boolean(checkedCriteria[idx])}
													onchange={(e) => {
														audio.tap();
														checkedCriteria = {
															...checkedCriteria,
															[idx]: e.currentTarget.checked
														};
													}}
													class="mt-0.5 h-4 w-4 accent-surface-dark"
												/>
												<span>{loc(criterion, expedition.locale)}</span>
											</label>
										{/each}
									</div>
								</div>

								<div>
									<label
										for="reflection"
										class="pw-mono block text-xs font-bold uppercase text-on-surface"
									>
										{expedition.dict.missionDetail.reflectionLabel}
									</label>
									<textarea
										id="reflection"
										rows="3"
										bind:value={reflectionNote}
										placeholder={expedition.dict.missionDetail.reflectionPlaceholder}
										class="pw-input mt-1.5"
										required></textarea>
								</div>

								<div>
									<label
										for="artifact"
										class="pw-mono block text-xs font-bold uppercase text-on-surface"
									>
										{expedition.dict.missionDetail.artifactLabel}
									</label>
									<input
										id="artifact"
										type="text"
										bind:value={artifactNote}
										placeholder={expedition.dict.missionDetail.artifactPlaceholder}
										class="pw-input mt-1.5"
									/>
								</div>

								{#if formError}
									<div
										class="border-2 border-error bg-error px-3 py-2 text-xs font-bold text-on-error"
										role="alert"
									>
										{formError}
									</div>
								{/if}

								<button type="submit" class="pw-btn pw-btn-primary w-full py-3">
									<Award class="h-4 w-4" aria-hidden="true" />
									<span>{expedition.dict.missionDetail.claimButton} (+{mission.points} PTS)</span>
								</button>
							</form>
						{/if}
					</div>
				</div>

				<aside class="space-y-6 lg:col-span-4">
					<div class="pw-card flex flex-col items-center p-6 text-center">
						<PassportStamp
							{mission}
							unlocked={Boolean(completion)}
							completedAt={completion?.completedAt}
						/>
						<p class="pw-mono mt-3 text-[11px] uppercase text-on-surface-muted">
							{completion ? 'VERIFIED PASSPORT STAMP' : 'COMPLETE MISSION TO UNLOCK STAMP'}
						</p>
					</div>

					<FocusTimer defaultMinutes={mission.durationMinutes} missionCode={mission.code} />
				</aside>
			</div>
		</section>
	</div>

	{#if showCeremonyModal}
		<div
			transition:fade={{ duration: 150 }}
			class="fixed inset-0 z-50 flex items-center justify-center bg-surface-dark/80 p-4"
			role="dialog"
			aria-modal="true"
			aria-labelledby="ceremony-title"
		>
			<div
				bind:this={ceremonyModalEl}
				transition:scale={{ start: 0.94, duration: 200 }}
				class="pw-card-shadow relative w-full max-w-[440px] p-6 text-center"
			>
				<button
					type="button"
					onclick={() => (showCeremonyModal = false)}
					aria-label="Close modal"
					class="absolute top-3 right-3 inline-flex h-9 w-9 items-center justify-center border-2 border-outline bg-surface text-on-surface hover:bg-primary"
				>
					<X class="h-4 w-4" aria-hidden="true" />
				</button>

				<div class="mt-2 flex justify-center">
					<div bind:this={ceremonyStampEl}>
						<PassportStamp {mission} unlocked={true} completedAt={completion?.completedAt} />
					</div>
				</div>

				<h2 id="ceremony-title" class="pw-display mt-4 text-4xl text-on-surface">
					{expedition.dict.missionDetail.ceremonyTitle}
				</h2>
				<p class="mt-2 text-xs text-on-surface-muted">
					{expedition.dict.missionDetail.ceremonyDesc}
				</p>
				<p
					class="pw-mono mt-3 inline-block border-2 border-outline bg-accent px-3 py-1 text-xs font-bold uppercase text-on-accent"
				>
					+{mission.points} PTS AWARDED
				</p>

				<div class="mt-6 flex flex-col gap-2 sm:flex-row">
					<a href="/passport" class="pw-btn pw-btn-primary flex-1 text-xs">
						{expedition.dict.missionDetail.goToPassport}
					</a>
					<a href="/explore" class="pw-btn pw-btn-secondary flex-1 text-xs">
						{expedition.dict.missionDetail.nextMission}
					</a>
				</div>
			</div>
		</div>
	{/if}
{/if}
