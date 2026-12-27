<script lang="ts">
	import { page } from '$app/state';
	import FocusTimer from '#lib/components/domain/FocusTimer.svelte';
	import MissionMiniQuest from '#lib/components/domain/MissionMiniQuest.svelte';
	import PassportStamp from '#lib/components/domain/PassportStamp.svelte';
	import AudioPronunciationButton from '#lib/components/ui/AudioPronunciationButton.svelte';
	import { getCulturalCardById } from '#lib/data/cultural-cards';
	import { getCountryById } from '#lib/data/geography';
	import { getMissionById } from '#lib/data/missions';
	import { loc } from '#lib/i18n';
	import { audio } from '#lib/stores/audio.svelte';
	import { expedition } from '#lib/stores/expedition.svelte';
	import { animateStampSlam, fireStampCelebration } from '#lib/utils/motion';
	import {
		ArrowLeft,
		ArrowRight,
		Award,
		Check,
		CheckCircle2,
		Headphones,
		Lock,
		Play,
		X
	} from 'lucide-svelte';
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
	let country = $derived(mission ? getCountryById(mission.countryId) : undefined);
	let missionUnlocked = $derived(mission ? expedition.isMissionUnlocked(mission.id) : false);
	let prerequisite = $derived(mission ? expedition.getPrerequisiteMission(mission.id) : undefined);
	let isPreview = $derived(Boolean(mission && !missionUnlocked));
	let nextMission = $derived.by(() => {
		if (!mission) return undefined;
		const chain = expedition.getCountryMissionChain(mission.countryId);
		const idx = chain.findIndex((item) => item.id === mission.id);
		return idx >= 0 ? chain[idx + 1] : undefined;
	});
	let nextCountryRoute = $derived(mission ? `/countries/${mission.countryId}` : '/countries');

	let currentStep = $state(1);
	let maxReachedStep = $state(1);

	let checkedCriteria = $state<Record<number, boolean>>({});
	let reflectionNote = $state('');
	let artifactNote = $state('');
	let miniQuestPassed = $state(false);
	let formError = $state('');
	let showCeremonyModal = $state(false);
	let ceremonyStampEl = $state<HTMLElement | null>(null);
	let ceremonyModalEl = $state<HTMLElement | null>(null);
	let lastMissionId = $state('');

	let stepDefs = $derived([
		{
			n: '01',
			tag: 'BRIEFING',
			label: expedition.dict.missionDetail.step1Title,
			subtitle:
				expedition.locale === 'id'
					? 'Pahami misi, hasil yang diharapkan, dan konteks globalnya.'
					: 'Understand the mission, expected output, and global context.'
		},
		{
			n: '02',
			tag: 'EXECUTION',
			label: expedition.dict.missionDetail.step2Title,
			subtitle:
				expedition.locale === 'id'
					? 'Ikuti langkah pengerjaan secara berurutan.'
					: 'Follow the execution steps in order.'
		},
		{
			n: '03',
			tag: 'CULTURAL CONTEXT',
			label: expedition.dict.missionDetail.step3Title,
			subtitle:
				expedition.locale === 'id'
					? 'Serap inspirasi budaya dan latih pelafalan.'
					: 'Absorb cultural inspiration and practice pronunciation.'
		},
		{
			n: '04',
			tag: 'INTERACTIVE QUEST',
			label: expedition.dict.missionDetail.step4Title,
			subtitle:
				expedition.locale === 'id'
					? 'Selesaikan latihan interaktif untuk membuktikan pemahamanmu.'
					: 'Complete the interactive check to prove your understanding.'
		},
		{
			n: '05',
			tag: 'FOCUS & REFLECTION',
			label: expedition.dict.missionDetail.step5Title,
			subtitle:
				expedition.locale === 'id'
					? 'Gunakan timer fokus dan tuliskan refleksi hasil kerjamu.'
					: 'Use the focus timer and write your reflection.'
		},
		{
			n: '06',
			tag: 'VERIFICATION',
			label: expedition.dict.missionDetail.step6Title,
			subtitle:
				expedition.locale === 'id'
					? 'Centang kriteria, klaim stempel paspor, dan buka tahap berikutnya.'
					: 'Check the criteria, claim your passport stamp, and unlock the next step.'
		}
	]);

	let currentStepDef = $derived(stepDefs[currentStep - 1] ?? stepDefs[0]);
	let stepHeading = $derived.by(() => {
		if (!mission) return '';
		if (currentStep === 1) return loc(mission.title, expedition.locale).toUpperCase();
		if (currentStep === 4) return loc(mission.miniQuest.title, expedition.locale).toUpperCase();
		return currentStepDef.label.toUpperCase();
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

	function stepState(idx: number): 'done' | 'active' | 'available' | 'locked' {
		if (idx === currentStep) return 'active';
		if (isPreview) return 'available';
		if (idx > maxReachedStep) return 'locked';
		if (idx < maxReachedStep) return 'done';
		return 'available';
	}

	let stepItems = $derived(stepDefs.map((step, idx) => ({ ...step, state: stepState(idx + 1) })));

	function syncStepUrl(step: number) {
		if (typeof window === 'undefined') return;
		const url = new URL(window.location.href);
		url.searchParams.set('step', String(step));
		window.history.replaceState(window.history.state, '', url);
	}

	function goToStep(step: number) {
		if (step < 1 || step > 6) return;
		if (!isPreview && step > maxReachedStep) return;
		currentStep = step;
		if (step > maxReachedStep) maxReachedStep = step;
		syncStepUrl(step);
		audio.tap();
	}

	function goNext() {
		if (currentStep >= 6) return;
		const next = currentStep + 1;
		if (!isPreview && next > maxReachedStep) {
			maxReachedStep = next;
		}
		goToStep(next);
	}

	function goPrev() {
		if (currentStep <= 1) return;
		goToStep(currentStep - 1);
	}

	onMount(() => {
		const raw = new URLSearchParams(window.location.search).get('step');
		const parsed = Number(raw);
		if (Number.isInteger(parsed) && parsed >= 1 && parsed <= 6) {
			currentStep = parsed;
			maxReachedStep = Math.max(1, parsed);
		}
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
			if (existing) {
				currentStep = 1;
				maxReachedStep = 6;
			}
		}
	});

	function handleWindowKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape' && showCeremonyModal) {
			showCeremonyModal = false;
		}
	}

	async function handleClaim(e: SubmitEvent) {
		e.preventDefault();
		if (!mission || completion) return;
		if (!missionUnlocked) {
			audio.error();
			formError = expedition.dict.countries.lockedTitle;
			return;
		}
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
			maxReachedStep = 6;
			showCeremonyModal = true;
			await tick();
			audio.stamp();
			if (ceremonyStampEl) {
				animateStampSlam(ceremonyStampEl, ceremonyModalEl);
			}
			fireStampCelebration();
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
		<a href="/countries" class="pw-btn pw-btn-primary mt-4 text-xs">BACK TO COUNTRIES</a>
	</div>
{:else}
	<div
		bind:this={rootEl}
		class="bg-surface-dark text-on-surface-dark -mx-4 -my-8 min-h-[85vh] px-4 py-5 md:-mx-12 md:-my-10 md:px-8 md:py-6"
	>
		<!-- TOP BAR -->
		<header class="border-outline-subtle/25 border-b pb-3">
			<div class="flex flex-wrap items-center justify-between gap-3">
				<div class="flex flex-wrap items-center gap-3">
					<a
						href={nextCountryRoute}
						onclick={() => audio.tap()}
						class="pw-mono border-outline-subtle/40 text-on-surface-dark hover:border-accent hover:text-accent inline-flex min-h-[36px] items-center gap-1.5 border px-3 py-1 text-[11px] font-bold uppercase transition-colors"
					>
						<ArrowLeft class="h-3.5 w-3.5" aria-hidden="true" />
						{expedition.dict.missionDetail.missionOverview}
					</a>
					<span class="pw-mono text-outline-subtle text-[11px] uppercase">
						{mission.code} // {loc(mission.globalContext.countryLabel, expedition.locale)} /
						{loc(mission.globalContext.cityLabel, expedition.locale)}
					</span>
				</div>
				<div class="pw-mono flex items-center gap-3 text-[11px] uppercase">
					<span class="text-on-surface-dark font-bold">
						{String(currentStep).padStart(2, '0')} / 06
					</span>
					<span
						class="border-outline-subtle/40 bg-surface-dark inline-block h-2.5 w-24 border sm:w-36"
					>
						<span
							class="bg-accent block h-full transition-all duration-200"
							style="width: {(currentStep / 6) * 100}%"
						></span>
					</span>
				</div>
			</div>
		</header>

		{#if isPreview}
			<div
				class="border-primary/70 bg-primary/10 mt-4 flex flex-col justify-between gap-3 border-2 p-4 sm:flex-row sm:items-center"
				role="status"
			>
				<div class="flex items-start gap-3">
					<span
						class="bg-primary text-on-primary inline-flex h-9 w-9 shrink-0 items-center justify-center border border-outline"
					>
						<Lock class="h-4 w-4" aria-hidden="true" />
					</span>
					<div>
						<p class="pw-mono text-primary text-[11px] font-bold uppercase">
							{expedition.dict.countries.previewBadge} // {expedition.dict.countries.lockedTitle}
						</p>
						<p class="text-on-surface-dark mt-0.5 text-sm font-bold">
							{expedition.dict.countries.lockedDesc}
						</p>
						{#if prerequisite}
							<p class="pw-mono text-outline-subtle mt-1 text-[11px] uppercase">
								{prerequisite.code} — {loc(prerequisite.title, expedition.locale)}
							</p>
						{/if}
						<p class="pw-mono text-outline-subtle mt-1 text-[10px] uppercase">
							{expedition.dict.missionDetail.previewNotice}
						</p>
					</div>
				</div>
				{#if prerequisite}
					<a
						href="/missions/{prerequisite.id}"
						onclick={() => audio.tap()}
						class="bg-accent text-on-accent hover:bg-primary hover:text-on-primary pw-mono inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 border-2 border-outline px-3 py-1.5 text-[11px] font-bold uppercase transition-colors"
					>
						{expedition.dict.countries.goToPrerequisite}
						<ArrowRight class="h-3.5 w-3.5" aria-hidden="true" />
					</a>
				{/if}
			</div>
		{/if}

		<div class="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-8">
			<!-- EXPEDITION OUTLINE SIDEBAR -->
			<aside class="lg:sticky lg:top-4 lg:self-start">
				<div class="border-outline-subtle/25 flex items-end justify-between border-b pb-2">
					<span class="pw-mono text-accent text-[11px] leading-tight font-bold uppercase">
						{expedition.dict.missionDetail.outlineTitle}
					</span>
					<span
						class="pw-mono text-outline-subtle hidden text-[10px] leading-tight uppercase sm:block"
					>
						{expedition.dict.missionDetail.sequentialLearning}
					</span>
				</div>
				<ol class="mt-2 flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
					{#each stepItems as step, idx (step.n)}
						<li class="shrink-0 lg:shrink">
							<button
								type="button"
								onclick={() => goToStep(idx + 1)}
								disabled={step.state === 'locked'}
								aria-current={step.state === 'active' ? 'step' : undefined}
								class="pw-mono flex min-h-[42px] w-full items-center justify-between gap-3 border px-3 py-2 text-left text-[11px] font-bold uppercase transition-colors {step.state ===
								'active'
									? 'border-primary bg-primary text-on-primary'
									: step.state === 'done'
										? 'border-outline-subtle/30 text-accent hover:border-accent'
										: step.state === 'locked'
											? 'border-outline-subtle/15 text-outline-subtle/40 cursor-not-allowed'
											: 'border-outline-subtle/30 text-on-surface-dark hover:border-accent'}"
							>
								<span class="whitespace-nowrap">{step.n} / {step.label}</span>
								<span class="shrink-0" aria-hidden="true">
									{#if step.state === 'done'}
										<Check class="h-3.5 w-3.5" />
									{:else if step.state === 'active'}
										<Play class="h-3.5 w-3.5 fill-current" />
									{:else if step.state === 'locked'}
										<Lock class="h-3.5 w-3.5" />
									{:else}
										<span class="inline-block h-2.5 w-2.5 rounded-full border border-current"
										></span>
									{/if}
								</span>
							</button>
						</li>
					{/each}
				</ol>
				{#if completion}
					<div class="border-accent bg-accent/10 mt-3 hidden border p-3 lg:block">
						<p class="pw-mono text-accent text-[10px] font-bold uppercase">
							<CheckCircle2 class="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
							VERIFIED · {completion.pointsAwarded} PTS
						</p>
						<p class="pw-mono text-outline-subtle mt-1 text-[10px] uppercase">
							{mission.stampCode}
						</p>
					</div>
				{/if}
			</aside>

			<!-- MAIN STAGE CONTENT -->
			<main class="min-w-0">
				<div class="flex flex-wrap items-center gap-2">
					<span
						class="pw-mono bg-accent text-on-accent px-2 py-0.5 text-[11px] font-bold uppercase"
					>
						{currentStepDef.n} // {currentStepDef.tag}
					</span>
					<span
						class="pw-mono border-outline-subtle/40 text-outline-subtle border px-2 py-0.5 text-[10px] uppercase"
					>
						{mission.code} · {mission.category} · {mission.level}
					</span>
					{#if completion}
						<span
							class="pw-mono border-accent text-accent inline-flex items-center gap-1 border px-2 py-0.5 text-[10px] font-bold uppercase"
						>
							<Check class="h-3 w-3" aria-hidden="true" />
							COMPLETED
						</span>
					{/if}
				</div>

				<h1
					class="pw-display text-on-surface-dark mt-3 text-4xl leading-[0.92] sm:text-5xl md:text-6xl"
				>
					{stepHeading}
				</h1>
				<p class="text-outline-subtle mt-2 max-w-2xl text-sm">
					{currentStepDef.subtitle}
				</p>

				<div class="border-outline-subtle/25 mt-6 border-t pt-6">
					{#if currentStep === 1}
						<!-- 01 // BRIEFING -->
						<div class="space-y-5">
							<p class="text-on-surface-dark max-w-3xl text-base leading-relaxed">
								{loc(mission.summary, expedition.locale)}
							</p>

							<div class="border-outline-subtle/30 border p-5">
								<span class="pw-mono text-accent text-[11px] font-bold uppercase">
									EXPECTED OUTPUT // {mission.code.slice(-3)}
								</span>
								<p class="text-on-surface-dark mt-2 text-sm leading-relaxed">
									{loc(mission.expectedOutput, expedition.locale)}
								</p>
								<div
									class="border-outline-subtle/20 mt-4 grid grid-cols-2 gap-3 border-t pt-3 sm:grid-cols-4"
								>
									<div>
										<span class="pw-mono text-outline-subtle text-[10px] uppercase">TRACK</span>
										<div class="pw-mono text-on-surface-dark mt-0.5 text-xs font-bold uppercase">
											{mission.category}
										</div>
									</div>
									<div>
										<span class="pw-mono text-outline-subtle text-[10px] uppercase">LEVEL</span>
										<div class="pw-mono text-on-surface-dark mt-0.5 text-xs font-bold uppercase">
											{mission.level}
										</div>
									</div>
									<div>
										<span class="pw-mono text-outline-subtle text-[10px] uppercase">DURATION</span>
										<div class="pw-mono text-on-surface-dark mt-0.5 text-xs font-bold uppercase">
											{mission.durationMinutes} MIN
										</div>
									</div>
									<div>
										<span class="pw-mono text-outline-subtle text-[10px] uppercase">REWARD</span>
										<div class="pw-mono text-accent mt-0.5 text-xs font-bold uppercase">
											+{mission.points} PTS
										</div>
									</div>
								</div>
							</div>

							<div class="border-outline-subtle/30 border p-5">
								<span class="pw-mono text-accent text-[11px] font-bold uppercase">
									OBJECTIVES // {mission.objectives.length} TARGETS
								</span>
								<ul class="mt-3 space-y-2.5">
									{#each mission.objectives as obj, idx (idx)}
										<li class="flex items-start gap-2.5 text-sm leading-relaxed">
											<span class="pw-mono text-accent mt-0.5 text-[11px] font-bold">
												{String(idx + 1).padStart(2, '0')}
											</span>
											<span class="text-on-surface-dark">{loc(obj, expedition.locale)}</span>
										</li>
									{/each}
								</ul>
							</div>

							<div class="flex flex-wrap items-center gap-3">
								<button
									type="button"
									onclick={goNext}
									disabled={isPreview}
									class="pw-btn pw-btn-lime text-xs"
								>
									<Play class="h-3.5 w-3.5" aria-hidden="true" />
									{expedition.locale === 'id' ? 'MULAI MISI' : 'START MISSION'}
								</button>
								<a
									href={nextCountryRoute}
									onclick={() => audio.tap()}
									class="pw-mono text-outline-subtle hover:text-accent text-[11px] uppercase underline underline-offset-4"
								>
									{loc(country?.label ?? { id: 'Negara', en: 'Country' }, expedition.locale)} ·
									{loc(mission.globalContext.cityLabel, expedition.locale)}
								</a>
							</div>
						</div>
					{:else if currentStep === 2}
						<!-- 02 // EXECUTION STEPS -->
						<div class="space-y-5">
							<div class="space-y-3">
								{#each mission.instructions as step, idx (idx)}
									<div class="border-outline-subtle/30 flex items-start gap-4 border p-4 sm:p-5">
										<span
											class="pw-mono bg-accent text-on-accent inline-flex h-9 w-9 shrink-0 items-center justify-center border border-outline text-xs font-bold"
										>
											{String(idx + 1).padStart(2, '0')}
										</span>
										<p class="text-on-surface-dark text-sm leading-relaxed">
											{loc(step, expedition.locale)}
										</p>
									</div>
								{/each}
							</div>

							<div class="border-outline-subtle/30 border p-5">
								<span class="pw-mono text-secondary text-[11px] font-bold uppercase">
									CHECKLIST PREVIEW // VERIFY IN STEP 06
								</span>
								<ul class="mt-3 space-y-2 text-xs">
									{#each mission.completionCriteria as criterion, idx (idx)}
										<li class="text-outline-subtle flex items-start gap-2">
											<span
												class="mt-0.5 inline-block h-3.5 w-3.5 shrink-0 border border-outline-subtle/60"
											></span>
											<span>{loc(criterion, expedition.locale)}</span>
										</li>
									{/each}
								</ul>
							</div>
						</div>
					{:else if currentStep === 3}
						<!-- 03 // CULTURAL CONTEXT -->
						<div class="space-y-5">
							<div class="border-outline-subtle/30 border p-5">
								<div class="flex flex-wrap items-center justify-between gap-2">
									<span class="pw-mono text-accent text-[11px] font-bold uppercase">
										GLOBAL CONTEXT // {loc(
											mission.globalContext.cityLabel,
											expedition.locale
										).toUpperCase()}
									</span>
									<span class="pw-mono text-outline-subtle text-[10px] uppercase">
										{mission.globalContext.coordinates}
									</span>
								</div>
								<h3 class="text-on-surface-dark mt-3 text-lg font-bold">
									{loc(mission.globalContext.inspirationTitle, expedition.locale)}
								</h3>
								<p class="text-outline-subtle mt-2 text-sm leading-relaxed">
									{loc(mission.globalContext.inspirationNote, expedition.locale)}
								</p>
							</div>

							{#if culturalCard}
								<div class="border-outline-subtle/30 border p-5">
									<div class="flex flex-wrap items-center justify-between gap-2">
										<span class="pw-mono text-primary text-[11px] font-bold uppercase">
											CULTURAL FIELD NOTES // {loc(
												culturalCard.city,
												expedition.locale
											).toUpperCase()}
										</span>
										<span class="pw-mono text-outline-subtle text-[10px] uppercase">
											{loc(culturalCard.languageName, expedition.locale)}
										</span>
									</div>
									<h3 class="pw-display text-on-surface-dark mt-3 text-4xl leading-none">
										{culturalCard.expression}
									</h3>
									<p class="pw-mono text-accent mt-1 text-xs font-bold">
										{culturalCard.pronunciation}
									</p>
									<p class="text-outline-subtle mt-3 text-sm leading-relaxed">
										{loc(culturalCard.culturalFact, expedition.locale)}
									</p>
									<div class="border-outline-subtle/30 mt-4 border p-3">
										<span class="pw-mono text-accent text-[10px] font-bold uppercase">
											KEY MEANING
										</span>
										<p class="text-on-surface-dark mt-1 text-sm font-bold">
											{loc(culturalCard.meaning, expedition.locale)}
										</p>
										<p class="text-outline-subtle mt-1 text-xs">
											{loc(culturalCard.usageExample, expedition.locale)}
										</p>
									</div>
									<div class="border-outline-subtle/20 mt-4 border-t pt-4">
										<AudioPronunciationButton
											id="field-{culturalCard.id}"
											text={culturalCard.expression}
											lang={culturalCard.speechLang}
											variant="dark"
											showSpeed={true}
										/>
										{#if audio.unsupportedNotice}
											<p class="text-primary mt-2 text-xs font-bold" role="status">
												{expedition.dict.dashboard.audioUnsupported}
											</p>
										{/if}
									</div>
								</div>
							{/if}

							{#if studioClips.length > 0}
								<div class="border-outline-subtle/30 border p-5">
									<div class="flex flex-wrap items-center justify-between gap-2">
										<span
											class="pw-mono text-accent inline-flex items-center gap-2 text-[11px] font-bold uppercase"
										>
											<Headphones class="h-4 w-4" aria-hidden="true" />
											LANGUAGE AUDIO PRACTICE STUDIO
										</span>
										<span class="pw-mono text-outline-subtle text-[10px] uppercase">
											1.0x / 0.7x SLOW
										</span>
									</div>
									<div class="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
										{#each studioClips as clip (clip.id)}
											<div class="border-outline-subtle/30 border p-4">
												<span class="pw-mono text-accent text-[10px] font-bold uppercase">
													{clip.tag}
												</span>
												<p class="text-on-surface-dark mt-2 text-sm leading-relaxed font-bold">
													"{clip.text}"
												</p>
												<p class="text-outline-subtle mt-1.5 text-xs">
													{expedition.locale === 'id' ? clip.hintId : clip.hintEn}
												</p>
												<div class="border-outline-subtle/20 mt-3 border-t pt-3">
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
								</div>
							{/if}
						</div>
					{:else if currentStep === 4}
						<!-- 04 // MINI QUEST -->
						<div class="space-y-4">
							<MissionMiniQuest
								quest={mission.miniQuest}
								passed={miniQuestPassed || Boolean(completion)}
								disabled={isPreview || Boolean(completion)}
								onPass={() => {
									if (isPreview || completion) return;
									miniQuestPassed = true;
									formError = '';
								}}
							/>
							{#if isPreview}
								<p
									class="pw-mono text-outline-subtle border-outline-subtle/30 border p-3 text-[11px] uppercase"
								>
									{expedition.dict.missionDetail.previewNotice}
								</p>
							{/if}
						</div>
					{:else if currentStep === 5}
						<!-- 05 // FOCUS & REFLECTION -->
						<div class="grid grid-cols-1 gap-5 xl:grid-cols-2">
							<FocusTimer
								defaultMinutes={mission.durationMinutes}
								missionCode={mission.code}
								disabled={isPreview || Boolean(completion)}
							/>

							<div class="border-outline-subtle/30 flex flex-col border p-5">
								<span class="pw-mono text-accent text-[11px] font-bold uppercase">
									REFLECTION LOG // STEP 05
								</span>
								<label
									for="reflection"
									class="pw-mono text-on-surface-dark mt-4 block text-xs font-bold uppercase"
								>
									{expedition.dict.missionDetail.reflectionLabel}
								</label>
								<textarea
									id="reflection"
									rows="5"
									bind:value={reflectionNote}
									disabled={isPreview || Boolean(completion)}
									placeholder={expedition.dict.missionDetail.reflectionPlaceholder}
									class="border-outline-subtle/40 text-on-surface-dark placeholder:text-outline-subtle/50 focus:border-accent mt-1.5 w-full border-2 bg-[#111111] p-3 text-sm disabled:cursor-not-allowed disabled:opacity-60"
								></textarea>
								<div
									class="pw-mono text-outline-subtle mt-1 flex justify-between text-[10px] uppercase"
								>
									<span>MIN. 15 CHARACTERS</span>
									<span class={reflectionNote.trim().length >= 15 ? 'text-accent' : ''}>
										{reflectionNote.trim().length} CHARS
									</span>
								</div>

								<label
									for="artifact"
									class="pw-mono text-on-surface-dark mt-4 block text-xs font-bold uppercase"
								>
									{expedition.dict.missionDetail.artifactLabel}
								</label>
								<input
									id="artifact"
									type="text"
									bind:value={artifactNote}
									disabled={isPreview || Boolean(completion)}
									placeholder={expedition.dict.missionDetail.artifactPlaceholder}
									class="border-outline-subtle/40 text-on-surface-dark placeholder:text-outline-subtle/50 focus:border-accent mt-1.5 min-h-[44px] w-full border-2 bg-[#111111] px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-60"
								/>
							</div>
						</div>
					{:else if currentStep === 6}
						<!-- 06 // VERIFICATION & STAMP -->
						<div class="space-y-5">
							{#if completion}
								<div class="border-accent bg-accent/10 border-2 p-5">
									<div class="flex flex-col gap-5 sm:flex-row sm:items-start">
										<div class="mx-auto w-[152px] shrink-0 sm:mx-0">
											<PassportStamp
												{mission}
												unlocked={true}
												completedAt={completion.completedAt}
											/>
										</div>
										<div class="min-w-0">
											<p class="text-accent text-sm font-bold">
												{expedition.dict.missionDetail.alreadyCompletedBanner}
											</p>
											<p class="text-on-surface-dark mt-2 text-xs">
												<strong>REFLECTION:</strong>
												{completion.reflectionNote}
											</p>
											{#if completion.artifactNote}
												<p class="pw-mono text-outline-subtle mt-1 text-xs">
													{completion.artifactNote}
												</p>
											{/if}
											<p class="pw-mono text-accent mt-3 text-[11px] font-bold uppercase">
												+{completion.pointsAwarded} PTS · {mission.stampCode}
											</p>
											<div class="mt-4 flex flex-wrap gap-2">
												<a href="/passport" class="pw-btn pw-btn-primary text-xs">
													{expedition.dict.missionDetail.goToPassport}
												</a>
												{#if nextMission}
													<a href="/missions/{nextMission.id}" class="pw-btn pw-btn-lime text-xs">
														{expedition.locale === 'id' ? 'MISI BERIKUTNYA' : 'NEXT MISSION'}
													</a>
												{:else}
													<a href={nextCountryRoute} class="pw-btn pw-btn-lime text-xs">
														{expedition.dict.missionDetail.missionOverview}
													</a>
												{/if}
											</div>
										</div>
									</div>
								</div>
							{:else}
								<form
									id="claim-form"
									onsubmit={(e) => void handleClaim(e)}
									class="space-y-5"
									novalidate
								>
									<div
										class="border-outline-subtle/30 grid grid-cols-1 gap-3 border p-4 sm:grid-cols-3"
									>
										<div>
											<span class="pw-mono text-outline-subtle text-[10px] uppercase">QUEST</span>
											<div
												class="pw-mono mt-0.5 text-xs font-bold uppercase {miniQuestPassed
													? 'text-accent'
													: 'text-primary'}"
											>
												{miniQuestPassed ? 'PASSED' : 'PENDING'}
											</div>
										</div>
										<div>
											<span class="pw-mono text-outline-subtle text-[10px] uppercase">
												REFLECTION
											</span>
											<div
												class="pw-mono mt-0.5 text-xs font-bold uppercase {reflectionNote.trim()
													.length >= 15
													? 'text-accent'
													: 'text-primary'}"
											>
												{reflectionNote.trim().length >= 15 ? 'READY' : 'PENDING'}
											</div>
										</div>
										<div>
											<span class="pw-mono text-outline-subtle text-[10px] uppercase">
												CRITERIA
											</span>
											<div
												class="pw-mono mt-0.5 text-xs font-bold uppercase {checkedCount ===
												mission.completionCriteria.length
													? 'text-accent'
													: 'text-primary'}"
											>
												{checkedCount}/{mission.completionCriteria.length}
											</div>
										</div>
									</div>

									<div class="border-outline-subtle/30 border p-5">
										<p class="pw-mono text-accent text-[11px] font-bold uppercase">
											{expedition.dict.missionDetail.criteriaLabel}
										</p>
										<div class="mt-3 space-y-2">
											{#each mission.completionCriteria as criterion, idx (idx)}
												<label
													for="crit-{idx}"
													class="border-outline-subtle/35 text-on-surface-dark hover:border-accent flex min-h-[44px] items-start gap-3 border p-3 text-xs font-medium {isPreview
														? 'cursor-not-allowed opacity-60'
														: 'cursor-pointer'}"
												>
													<input
														id="crit-{idx}"
														type="checkbox"
														disabled={isPreview}
														checked={Boolean(checkedCriteria[idx])}
														onchange={(e) => {
															audio.tap();
															checkedCriteria = {
																...checkedCriteria,
																[idx]: e.currentTarget.checked
															};
														}}
														class="accent-accent mt-0.5 h-4 w-4"
													/>
													<span>{loc(criterion, expedition.locale)}</span>
												</label>
											{/each}
										</div>
									</div>

									{#if formError}
										<div
											class="border-primary bg-primary/15 text-on-surface-dark border-2 px-3 py-2 text-xs font-bold"
											role="alert"
										>
											{formError}
										</div>
									{/if}

									<div
										class="border-outline-subtle/30 grid grid-cols-1 gap-5 border p-5 sm:grid-cols-[152px_minmax(0,1fr)] sm:items-center"
									>
										<div class="mx-auto w-[152px]">
											<PassportStamp {mission} unlocked={false} />
										</div>
										<div>
											<p class="pw-mono text-accent text-[11px] font-bold uppercase">
												PASSPORT STAMP // {mission.stampCode}
											</p>
											<p class="text-outline-subtle mt-1 text-xs leading-relaxed">
												{expedition.locale === 'id'
													? `Selesaikan quest, refleksi, dan seluruh kriteria untuk membuka stempel ${mission.stampTitle} dan +${mission.points} poin.`
													: `Complete the quest, reflection, and all criteria to unlock the ${mission.stampTitle} stamp and +${mission.points} points.`}
											</p>
											{#if isPreview}
												<button
													type="button"
													disabled
													class="pw-btn pw-btn-primary mt-4 w-full text-xs"
												>
													<Lock class="h-4 w-4" aria-hidden="true" />
													{expedition.dict.missionDetail.claimLocked}
												</button>
											{:else}
												<button type="submit" class="pw-btn pw-btn-lime mt-4 w-full text-xs">
													<Award class="h-4 w-4" aria-hidden="true" />
													{expedition.dict.missionDetail.claimButton} (+{mission.points} PTS)
												</button>
											{/if}
										</div>
									</div>
								</form>
							{/if}
						</div>
					{/if}
				</div>

				<!-- BACK / NEXT NAVIGATION -->
				<div
					class="border-outline-subtle/25 mt-8 flex items-center justify-between gap-3 border-t pt-5"
				>
					<button
						type="button"
						onclick={goPrev}
						disabled={currentStep === 1}
						class="pw-mono border-outline-subtle/40 text-on-surface-dark hover:border-accent hover:text-accent inline-flex min-h-[42px] items-center gap-2 border px-4 py-2 text-[11px] font-bold uppercase transition-colors disabled:cursor-not-allowed disabled:opacity-30"
					>
						<ArrowLeft class="h-3.5 w-3.5" aria-hidden="true" />
						{expedition.dict.common.back}
					</button>

					<span class="pw-mono text-outline-subtle hidden text-[10px] uppercase sm:block">
						STEP {String(currentStep).padStart(2, '0')} / 06 · {stepPct}% READY
					</span>

					{#if currentStep < 6}
						<button
							type="button"
							onclick={goNext}
							class="pw-mono bg-accent text-on-accent hover:bg-primary hover:text-on-primary inline-flex min-h-[42px] items-center gap-2 border-2 border-outline px-4 py-2 text-[11px] font-bold uppercase transition-colors"
						>
							{expedition.dict.missionDetail.nextStep}
							<ArrowRight class="h-3.5 w-3.5" aria-hidden="true" />
						</button>
					{:else}
						<button
							type="submit"
							form="claim-form"
							disabled={isPreview || Boolean(completion)}
							class="pw-mono bg-accent text-on-accent hover:bg-primary hover:text-on-primary inline-flex min-h-[42px] items-center gap-2 border-2 border-outline px-4 py-2 text-[11px] font-bold uppercase transition-colors disabled:cursor-not-allowed disabled:opacity-40"
						>
							{completion
								? expedition.locale === 'id'
									? 'SELESAI'
									: 'DONE'
								: expedition.locale === 'id'
									? 'PERIKSA & KLAIM'
									: 'VERIFY & CLAIM'}
							<ArrowRight class="h-3.5 w-3.5" aria-hidden="true" />
						</button>
					{/if}
				</div>
			</main>
		</div>
	</div>

	{#if showCeremonyModal}
		<div
			transition:fade={{ duration: 150 }}
			class="bg-surface-dark/80 fixed inset-0 z-50 flex items-center justify-center p-4"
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
					class="border-outline bg-surface text-on-surface hover:bg-primary absolute top-3 right-3 inline-flex h-9 w-9 items-center justify-center border-2"
				>
					<X class="h-4 w-4" aria-hidden="true" />
				</button>

				<div class="mt-2 flex justify-center">
					<div bind:this={ceremonyStampEl}>
						<PassportStamp {mission} unlocked={true} completedAt={completion?.completedAt} />
					</div>
				</div>

				<h2 id="ceremony-title" class="pw-display text-on-surface mt-4 text-4xl">
					{expedition.dict.missionDetail.ceremonyTitle}
				</h2>
				<p class="text-on-surface-muted mt-2 text-xs">
					{expedition.dict.missionDetail.ceremonyDesc}
				</p>
				<p
					class="pw-mono bg-accent text-on-accent mt-3 inline-block border-2 border-outline px-3 py-1 text-xs font-bold uppercase"
				>
					+{mission.points} PTS AWARDED
				</p>

				<div class="mt-6 flex flex-col gap-2 sm:flex-row">
					<a href="/passport" class="pw-btn pw-btn-primary flex-1 text-xs">
						{expedition.dict.missionDetail.goToPassport}
					</a>
					{#if nextMission}
						<a href="/missions/{nextMission.id}" class="pw-btn pw-btn-secondary flex-1 text-xs">
							{expedition.locale === 'id' ? 'MISI BERIKUTNYA' : 'NEXT MISSION'}
						</a>
					{:else}
						<a href={nextCountryRoute} class="pw-btn pw-btn-secondary flex-1 text-xs">
							{expedition.dict.missionDetail.missionOverview}
						</a>
					{/if}
				</div>
			</div>
		</div>
	{/if}
{/if}
