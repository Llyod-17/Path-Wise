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
	import { tick } from 'svelte';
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
				hintId: 'Contoh skrip perkenalan 45 detik. Gunakan 0.7x SLOW untuk latihan intonasi.',
				hintEn: '45-second sample intro script. Switch to 0.7x SLOW to practice rhythm.'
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
		],
		'busan-coastal-story-card': [
			{
				id: 'studio-bcs-1',
				tag: 'EN-US · COASTAL STORY',
				lang: 'en-US',
				text: 'Every dawn at the harbor, neighbors share fresh catch and steady hands. Together we row, and many hands make light work.',
				hintId: 'Contoh narasi dua bahasa bertema kebersamaan masyarakat pesisir.',
				hintEn: 'Sample bilingual narration about coastal community solidarity.'
			},
			{
				id: 'studio-bcs-2',
				tag: 'KO-KR · URI SOLIDARITY',
				lang: 'ko-KR',
				text: '우리는 함께 바다를 지키고 서로 돕습니다.',
				hintId:
					'Pelafalan Korea "Urineun hamkke badareul jikigo seoro dopseumnida" (Kita menjaga laut dan saling membantu).',
				hintEn: 'Korean phrase meaning "We protect the sea together and help one another."'
			}
		],
		'london-pitch-deck': [
			{
				id: 'studio-lpd-1',
				tag: 'EN-GB · PITCH OPENING',
				lang: 'en-GB',
				text: 'Good morning everyone. Every day, students waste twenty minutes finding quiet study rooms. Here is a simple map that solves it in one glance.',
				hintId:
					'Kalimat pembuka pitch 1 menit bergaya London: sopan, ringkas, langsung ke masalah.',
				hintEn: 'London-style one-minute pitch opener: polite, concise, straight to the problem.'
			},
			{
				id: 'studio-lpd-2',
				tag: 'EN-GB · CALL TO ACTION',
				lang: 'en-GB',
				text: 'Join our pilot team this Friday so we can test the first prototype with thirty students next week. Thank you!',
				hintId: 'Penutup pitch dengan ajakan aksi konkret dan jadwal yang jelas.',
				hintEn: 'Closing call to action with a concrete ask and clear timeline.'
			}
		],
		'singapore-multilingual-guide': [
			{
				id: 'studio-smg-1',
				tag: 'EN-SG · CAMPUS WAYFINDING',
				lang: 'en-SG',
				text: 'Welcome to our school! Follow the green icons to reach the library, canteen, science lab, and student hall.',
				hintId: 'Kalimat panduan ramah berbahasa Inggris untuk siswa baru.',
				hintEn: 'Friendly English wayfinding welcome for new students.'
			},
			{
				id: 'studio-smg-2',
				tag: 'ID-ID · PANDUAN INKLUSIF',
				lang: 'id-ID',
				text: 'Selamat datang di sekolah kami! Ikuti ikon hijau untuk menemukan perpustakaan, kantin, laboratorium, dan aula siswa.',
				hintId: 'Padanan bahasa Indonesia untuk panduan 3 bahasa yang inklusif.',
				hintEn: 'Indonesian counterpart for an inclusive three-language school guide.'
			}
		]
	};

	let rootEl = $state<HTMLElement | null>(null);
	let stepListEl = $state<HTMLOListElement | null>(null);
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

	function getUrlStep(): number | null {
		const raw = page.url.searchParams.get('step');
		const parsed = Number(raw);
		return Number.isInteger(parsed) && parsed >= 1 && parsed <= 6 ? parsed : null;
	}

	let currentStep = $state(getUrlStep() ?? 1);
	let maxReachedStep = $state(getUrlStep() ?? 1);

	let checkedCriteria = $state<Record<number, boolean>>({});
	let reflectionNote = $state('');
	let artifactNote = $state('');
	let miniQuestPassed = $state(false);
	let formError = $state('');
	let showCeremonyModal = $state(false);
	let ceremonyStampEl = $state<HTMLElement | null>(null);
	let ceremonyModalEl = $state<HTMLElement | null>(null);
	let ceremonyCloseBtnEl = $state<HTMLButtonElement | null>(null);
	let lastFocusedBeforeModal: HTMLElement | null = null;
	let lastMissionId = $state('');

	let stepDefs = $derived([
		{
			n: '01',
			tag: expedition.locale === 'id' ? 'BRIEFING' : 'BRIEFING',
			label: expedition.dict.missionDetail.step1Title,
			subtitle:
				expedition.locale === 'id'
					? 'Pahami misi, hasil yang diharapkan, dan konteks globalnya.'
					: 'Understand the mission, expected output, and global context.'
		},
		{
			n: '02',
			tag: expedition.locale === 'id' ? 'EKSEKUSI' : 'EXECUTION',
			label: expedition.dict.missionDetail.step2Title,
			subtitle:
				expedition.locale === 'id'
					? 'Ikuti langkah pengerjaan secara berurutan.'
					: 'Follow the execution steps in order.'
		},
		{
			n: '03',
			tag: expedition.locale === 'id' ? 'BUDAYA & AUDIO' : 'CULTURAL CONTEXT',
			label: expedition.dict.missionDetail.step3Title,
			subtitle:
				expedition.locale === 'id'
					? 'Serap inspirasi budaya dan latih pelafalan.'
					: 'Absorb cultural inspiration and practice pronunciation.'
		},
		{
			n: '04',
			tag: 'MINI QUEST',
			label: expedition.dict.missionDetail.step4Title,
			subtitle:
				expedition.locale === 'id'
					? 'Selesaikan latihan interaktif untuk membuktikan pemahamanmu.'
					: 'Complete the interactive check to prove your understanding.'
		},
		{
			n: '05',
			tag: expedition.locale === 'id' ? 'FOKUS & REFLEKSI' : 'FOCUS & REFLECTION',
			label: expedition.dict.missionDetail.step5Title,
			subtitle:
				expedition.locale === 'id'
					? 'Gunakan timer fokus dan tuliskan refleksi hasil kerjamu.'
					: 'Use the focus timer and write your reflection.'
		},
		{
			n: '06',
			tag: expedition.locale === 'id' ? 'VERIFIKASI' : 'VERIFICATION',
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

	let reflectionReady = $derived(Boolean(completion) || reflectionNote.trim().length >= 15);
	let questReady = $derived(Boolean(completion) || miniQuestPassed);
	let criteriaReady = $derived(
		Boolean(completion) || (mission ? checkedCount === mission.completionCriteria.length : false)
	);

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

	function goToStep(step: number, forceUnlock = false) {
		if (step < 1 || step > 6) return;
		if (!isPreview && !forceUnlock && step > maxReachedStep) return;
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
		goToStep(next, true);
	}

	function goPrev() {
		if (currentStep <= 1) return;
		goToStep(currentStep - 1);
	}

	function closeCeremonyModal() {
		showCeremonyModal = false;
		audio.tap();
		if (lastFocusedBeforeModal) {
			lastFocusedBeforeModal.focus();
			lastFocusedBeforeModal = null;
		}
	}

	$effect(() => {
		const id = mission?.id ?? '';
		if (id && id !== lastMissionId) {
			const isMissionSwitch = lastMissionId !== '';
			lastMissionId = id;
			const existing = expedition.state.completions[id];
			const urlStep = getUrlStep();
			checkedCriteria = {};
			reflectionNote = existing?.reflectionNote ?? '';
			artifactNote = existing?.artifactNote ?? '';
			miniQuestPassed = Boolean(existing?.miniQuestPassed);
			formError = '';
			showCeremonyModal = false;
			const nextStep = urlStep ?? 1;
			currentStep = nextStep;
			maxReachedStep = existing ? 6 : Math.max(1, nextStep);
			if (isMissionSwitch && !urlStep) syncStepUrl(1);
		}
	});

	$effect(() => {
		const _step = currentStep;
		const _id = mission?.id;
		if (_step && _id && stepListEl && typeof window !== 'undefined') {
			void tick().then(() => {
				const activeBtn = stepListEl?.querySelector<HTMLElement>('[aria-current="step"]');
				activeBtn?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
			});
		}
	});

	function handleWindowKeydown(e: KeyboardEvent) {
		if (!showCeremonyModal) return;
		if (e.key === 'Escape') {
			e.preventDefault();
			closeCeremonyModal();
			return;
		}
		if (e.key === 'Tab' && ceremonyModalEl) {
			const focusables = Array.from(
				ceremonyModalEl.querySelectorAll<HTMLElement>(
					'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
				)
			);
			if (focusables.length === 0) return;
			const first = focusables[0];
			const last = focusables[focusables.length - 1];
			if (e.shiftKey && document.activeElement === first) {
				e.preventDefault();
				last.focus();
			} else if (!e.shiftKey && document.activeElement === last) {
				e.preventDefault();
				first.focus();
			}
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
			lastFocusedBeforeModal =
				document.activeElement instanceof HTMLElement ? document.activeElement : null;
			showCeremonyModal = true;
			await tick();
			ceremonyCloseBtnEl?.focus();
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
		>{mission ? `${mission.code}: ${loc(mission.title, expedition.locale)}` : 'Mission'} | PathWise</title
	>
</svelte:head>

{#if !mission}
	<div class="pw-card p-8 text-center">
		<h1 class="pw-display text-4xl">
			{expedition.locale === 'id' ? 'MISI TIDAK DITEMUKAN' : 'MISSION NOT FOUND'}
		</h1>
		<a href="/countries" class="pw-btn pw-btn-primary mt-4 text-xs">
			{expedition.dict.countries.backToCountries}
		</a>
	</div>
{:else}
	<div bind:this={rootEl} class="space-y-6">
		<!-- FIELD DOSSIER TOP BAR -->
		<header
			class="flex flex-wrap items-center justify-between gap-3 border-b-2 border-outline pb-4"
		>
			<div class="flex flex-wrap items-center gap-3">
				<a
					href={nextCountryRoute}
					onclick={() => audio.tap()}
					class="pw-btn pw-btn-secondary min-h-[44px] px-3.5 py-2 text-xs"
				>
					<ArrowLeft class="h-3.5 w-3.5" aria-hidden="true" />
					{expedition.dict.missionDetail.missionOverview}
				</a>
				<div class="pw-mono text-xs font-bold uppercase text-secondary">
					{mission.code} // {loc(mission.globalContext.countryLabel, expedition.locale)} ·
					{loc(mission.globalContext.cityLabel, expedition.locale)}
				</div>
			</div>

			<div class="pw-mono flex items-center gap-3 text-xs font-bold uppercase">
				<span class="text-on-surface">
					{expedition.locale === 'id' ? 'LANGKAH' : 'STEP'}
					{String(currentStep).padStart(2, '0')} / 06
				</span>
				<span
					class="inline-block h-3 w-28 overflow-hidden border-2 border-outline bg-surface-card sm:w-40"
					aria-hidden="true"
				>
					<span
						class="block h-full w-full origin-left bg-primary transition-transform duration-200"
						style="transform: scaleX({currentStep / 6})"
					></span>
				</span>
			</div>
		</header>

		{#if isPreview}
			<div
				class="pw-card-shadow flex flex-col justify-between gap-4 border-2 border-outline bg-primary-tint p-4 sm:flex-row sm:items-center"
				role="status"
			>
				<div class="flex items-start gap-3">
					<span
						class="inline-flex h-10 w-10 shrink-0 items-center justify-center border-2 border-outline bg-primary text-on-primary"
					>
						<Lock class="h-4 w-4" aria-hidden="true" />
					</span>
					<div>
						<p class="pw-mono text-xs font-bold uppercase text-on-surface">
							{expedition.dict.countries.previewBadge} // {expedition.dict.countries.lockedTitle}
						</p>
						<p class="mt-0.5 text-sm font-bold text-on-surface">
							{expedition.dict.countries.lockedDesc}
						</p>
						{#if prerequisite}
							<p class="pw-mono mt-1 text-xs font-bold uppercase text-secondary">
								{expedition.locale === 'id' ? 'PRASYARAT:' : 'PREREQUISITE:'}
								{prerequisite.code} · {loc(prerequisite.title, expedition.locale)}
							</p>
						{/if}
						<p class="pw-mono mt-1 text-[11px] uppercase text-on-surface-muted">
							{expedition.dict.missionDetail.previewNotice}
						</p>
					</div>
				</div>
				{#if prerequisite}
					<a
						href="/missions/{prerequisite.id}"
						onclick={() => audio.tap()}
						class="pw-btn pw-btn-primary shrink-0 text-xs"
					>
						{expedition.dict.countries.goToPrerequisite}
						<ArrowRight class="h-3.5 w-3.5" aria-hidden="true" />
					</a>
				{/if}
			</div>
		{/if}

		<div class="grid grid-cols-1 gap-6 lg:grid-cols-[268px_minmax(0,1fr)] lg:gap-8">
			<!-- EXPEDITION OUTLINE SIDEBAR (COMPACT HORIZONTAL AUTO-SCROLL ON MOBILE, FULL SIDEBAR ON DESKTOP) -->
			<aside class="lg:sticky lg:top-28 lg:self-start">
				<div
					class="border-2 border-outline bg-surface-card p-2.5 lg:p-4 lg:shadow-[5px_5px_0px_#191919]"
				>
					<div class="hidden items-end justify-between border-b-2 border-outline pb-2.5 lg:flex">
						<span class="pw-mono text-xs font-bold uppercase text-on-surface">
							{expedition.dict.missionDetail.outlineTitle}
						</span>
						<span class="pw-mono text-[11px] font-bold uppercase text-secondary">
							{String(currentStep).padStart(2, '0')}/06
						</span>
					</div>

					<ol
						bind:this={stepListEl}
						class="pw-scroll-strip flex snap-x gap-2 overflow-x-auto lg:mt-3 lg:flex-col lg:overflow-visible"
					>
						{#each stepItems as step, idx (step.n)}
							<li class="shrink-0 snap-center lg:shrink">
								<button
									type="button"
									onclick={() => goToStep(idx + 1)}
									disabled={step.state === 'locked'}
									aria-current={step.state === 'active' ? 'step' : undefined}
									class="pw-mono flex min-h-[44px] w-full items-center justify-between gap-2.5 border-2 px-3 py-2 text-left text-[11px] font-bold uppercase transition-colors {step.state ===
									'active'
										? 'border-outline bg-primary text-on-primary shadow-[2px_2px_0px_#191919]'
										: step.state === 'done'
											? 'border-outline bg-accent text-on-accent hover:bg-surface-dark hover:text-accent'
											: step.state === 'locked'
												? 'cursor-not-allowed border-dashed border-outline-subtle bg-surface text-on-surface-muted'
												: 'border-outline bg-surface-card text-on-surface hover:bg-surface-muted'}"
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
											<span class="inline-block h-2.5 w-2.5 rounded-full border-2 border-current"
											></span>
										{/if}
									</span>
								</button>
							</li>
						{/each}
					</ol>

					<!-- LIVE READINESS SUMMARY (DESKTOP) -->
					<div class="mt-4 hidden border-t-2 border-outline pt-3 lg:block">
						<span class="pw-mono text-[10px] font-bold uppercase text-on-surface-muted">
							{expedition.locale === 'id' ? 'SYARAT KLAIM STEMPEL' : 'STAMP REQUIREMENTS'}
						</span>
						<ul class="pw-mono mt-2 space-y-1.5 text-[11px] font-bold uppercase">
							<li class="flex items-center justify-between">
								<span>04 MINI QUEST</span>
								<span
									class={questReady
										? 'bg-accent px-1.5 py-0.5 text-on-accent'
										: 'text-on-surface-muted'}
								>
									{questReady ? 'OK' : 'TODO'}
								</span>
							</li>
							<li class="flex items-center justify-between">
								<span>05 {expedition.locale === 'id' ? 'REFLEKSI' : 'REFLECTION'}</span>
								<span
									class={reflectionReady
										? 'bg-accent px-1.5 py-0.5 text-on-accent'
										: 'text-on-surface-muted'}
								>
									{reflectionReady ? 'OK' : 'TODO'}
								</span>
							</li>
							<li class="flex items-center justify-between">
								<span>06 {expedition.locale === 'id' ? 'KRITERIA' : 'CRITERIA'}</span>
								<span
									class={criteriaReady
										? 'bg-accent px-1.5 py-0.5 text-on-accent'
										: 'text-on-surface-muted'}
								>
									{completion
										? `${mission.completionCriteria.length}/${mission.completionCriteria.length}`
										: `${checkedCount}/${mission.completionCriteria.length}`}
								</span>
							</li>
						</ul>
					</div>

					{#if completion}
						<div class="mt-3 hidden border-2 border-outline bg-accent p-3 text-on-accent lg:block">
							<p class="pw-mono text-[11px] font-bold uppercase">
								<CheckCircle2 class="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
								{expedition.locale === 'id' ? 'TERVERIFIKASI' : 'VERIFIED'} ·
								{completion.pointsAwarded} PTS
							</p>
							<p class="pw-mono mt-1 text-[10px] font-bold uppercase">
								{mission.stampCode}
							</p>
						</div>
					{/if}
				</div>
			</aside>

			<!-- MAIN EDITORIAL STAGE -->
			<section class="pw-crop-frame pw-card-shadow min-w-0 overflow-hidden">
				<div class="pw-halftone border-b-2 border-outline bg-surface px-4 py-4 sm:px-7 sm:py-5">
					<div class="flex flex-wrap items-center gap-2">
						<span class="pw-sticker bg-surface-dark text-accent">
							{currentStepDef.n} // {currentStepDef.tag}
						</span>
						<span
							class="pw-mono border-2 border-outline bg-surface-card px-2 py-0.5 text-[11px] font-bold uppercase text-secondary"
						>
							{mission.code} · {mission.category} · {mission.level}
						</span>
						{#if completion}
							<span
								class="pw-mono inline-flex items-center gap-1 border-2 border-outline bg-accent px-2 py-0.5 text-[11px] font-bold uppercase text-on-accent"
							>
								<Check class="h-3 w-3" aria-hidden="true" />
								{expedition.locale === 'id' ? 'SELESAI' : 'COMPLETED'}
							</span>
						{/if}
					</div>

					<h1
						class="pw-display mt-3 text-4xl leading-[0.92] text-on-surface sm:text-5xl md:text-6xl"
					>
						{stepHeading}
					</h1>
					<p class="mt-2 max-w-2xl text-sm text-on-surface-muted">
						{currentStepDef.subtitle}
					</p>
				</div>

				<div class="p-5 sm:p-7">
					{#if currentStep === 1}
						<!-- 01 // BRIEFING -->
						<div class="space-y-5">
							<p class="max-w-3xl text-base leading-relaxed text-on-surface">
								{loc(mission.summary, expedition.locale)}
							</p>

							<div class="border-2 border-outline bg-surface p-5">
								<span class="pw-mono text-xs font-bold uppercase text-secondary">
									{expedition.locale === 'id' ? 'HASIL YANG DIHARAPKAN' : 'EXPECTED OUTPUT'} //
									{mission.code.slice(-3)}
								</span>
								<p class="mt-2 text-sm leading-relaxed font-medium text-on-surface">
									{loc(mission.expectedOutput, expedition.locale)}
								</p>
								<div
									class="mt-4 grid grid-cols-2 gap-3 border-t-2 border-outline pt-3 sm:grid-cols-4"
								>
									<div>
										<span class="pw-mono text-[10px] uppercase text-on-surface-muted">TRACK</span>
										<div class="pw-mono mt-0.5 text-xs font-bold uppercase text-on-surface">
											{mission.category}
										</div>
									</div>
									<div>
										<span class="pw-mono text-[10px] uppercase text-on-surface-muted">LEVEL</span>
										<div class="pw-mono mt-0.5 text-xs font-bold uppercase text-on-surface">
											{mission.level}
										</div>
									</div>
									<div>
										<span class="pw-mono text-[10px] uppercase text-on-surface-muted">
											{expedition.locale === 'id' ? 'DURASI' : 'DURATION'}
										</span>
										<div class="pw-mono mt-0.5 text-xs font-bold uppercase text-on-surface">
											{mission.durationMinutes} MIN
										</div>
									</div>
									<div>
										<span class="pw-mono text-[10px] uppercase text-on-surface-muted">
											{expedition.locale === 'id' ? 'HADIAH' : 'REWARD'}
										</span>
										<div class="pw-mono mt-0.5 text-xs font-bold uppercase text-secondary">
											+{mission.points} PTS
										</div>
									</div>
								</div>
							</div>

							<div class="border-2 border-outline bg-surface-card p-5">
								<span class="pw-mono text-xs font-bold uppercase text-on-surface">
									{expedition.locale === 'id' ? 'TARGET MISI' : 'OBJECTIVES'} //
									{mission.objectives.length}
									{expedition.locale === 'id' ? 'POIN' : 'TARGETS'}
								</span>
								<ul class="mt-3 space-y-2.5">
									{#each mission.objectives as obj, idx (idx)}
										<li class="flex items-start gap-3 text-sm leading-relaxed text-on-surface">
											<span
												class="pw-mono mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center border border-outline bg-accent text-[11px] font-bold text-on-accent"
											>
												{String(idx + 1).padStart(2, '0')}
											</span>
											<span>{loc(obj, expedition.locale)}</span>
										</li>
									{/each}
								</ul>
							</div>

							<div class="flex flex-wrap items-center justify-between gap-2 pt-1">
								<a
									href={nextCountryRoute}
									onclick={() => audio.tap()}
									class="pw-mono inline-flex min-h-[44px] items-center text-xs font-bold uppercase text-secondary underline underline-offset-4"
								>
									{expedition.locale === 'id' ? 'KORIDOR NEGARA:' : 'COUNTRY CORRIDOR:'}
									{loc(country?.label ?? { id: 'Negara', en: 'Country' }, expedition.locale)} ·
									{loc(mission.globalContext.cityLabel, expedition.locale)}
								</a>
								<span class="pw-mono text-[11px] uppercase text-on-surface-muted">
									{mission.globalContext.coordinates}
								</span>
							</div>
						</div>
					{:else if currentStep === 2}
						<!-- 02 // EXECUTION STEPS -->
						<div class="space-y-5">
							<div class="space-y-3">
								{#each mission.instructions as step, idx (idx)}
									<div class="flex items-start gap-4 border-2 border-outline bg-surface p-4 sm:p-5">
										<span
											class="pw-mono inline-flex h-9 w-9 shrink-0 items-center justify-center border-2 border-outline bg-accent text-xs font-bold text-on-accent"
										>
											{String(idx + 1).padStart(2, '0')}
										</span>
										<p class="text-sm leading-relaxed text-on-surface">
											{loc(step, expedition.locale)}
										</p>
									</div>
								{/each}
							</div>

							<div class="border-2 border-outline bg-surface-card p-5">
								<span class="pw-mono text-xs font-bold uppercase text-secondary">
									{expedition.locale === 'id'
										? 'PRATINJAU CEKLIS // DIVERIFIKASI DI LANGKAH 06'
										: 'CHECKLIST PREVIEW // VERIFY IN STEP 06'}
								</span>
								<ul class="mt-3 space-y-2 text-xs text-on-surface">
									{#each mission.completionCriteria as criterion, idx (idx)}
										<li class="flex items-start gap-2.5">
											<span
												class="mt-0.5 inline-block h-3.5 w-3.5 shrink-0 border-2 border-outline bg-surface"
											></span>
											<span>{loc(criterion, expedition.locale)}</span>
										</li>
									{/each}
								</ul>
							</div>
						</div>
					{:else if currentStep === 3}
						<!-- 03 // CULTURAL CONTEXT & AUDIO PRACTICE STUDIO -->
						<div class="space-y-5">
							<div class="border-2 border-outline bg-surface p-5">
								<div class="flex flex-wrap items-center justify-between gap-2">
									<span class="pw-mono text-xs font-bold uppercase text-secondary">
										{expedition.locale === 'id' ? 'KONTEKS GLOBAL' : 'GLOBAL CONTEXT'} //
										{loc(mission.globalContext.cityLabel, expedition.locale).toUpperCase()}
									</span>
									<span class="pw-mono text-[11px] uppercase text-on-surface-muted">
										{mission.globalContext.coordinates}
									</span>
								</div>
								<h2 class="mt-2 text-xl font-bold text-on-surface">
									{loc(mission.globalContext.inspirationTitle, expedition.locale)}
								</h2>
								<p class="mt-2 text-sm leading-relaxed text-on-surface-muted">
									{loc(mission.globalContext.inspirationNote, expedition.locale)}
								</p>
							</div>

							{#if culturalCard}
								<div class="border-2 border-outline bg-surface-card p-5">
									<div class="flex flex-wrap items-center justify-between gap-2">
										<span class="pw-sticker bg-primary text-on-primary">
											{expedition.locale === 'id' ? 'CATATAN BUDAYA' : 'CULTURAL FIELD NOTES'} //
											{loc(culturalCard.city, expedition.locale).toUpperCase()}
										</span>
										<span class="pw-mono text-xs font-bold uppercase text-on-surface-muted">
											{loc(culturalCard.languageName, expedition.locale)}
										</span>
									</div>
									<h3 class="pw-display mt-3 text-4xl leading-none text-on-surface sm:text-5xl">
										{culturalCard.expression}
									</h3>
									<p class="pw-mono mt-1 text-xs font-bold text-secondary">
										{culturalCard.pronunciation}
									</p>
									<p class="mt-3 text-sm leading-relaxed text-on-surface-muted">
										{loc(culturalCard.culturalFact, expedition.locale)}
									</p>
									<div class="mt-4 border-2 border-outline bg-surface p-3.5">
										<span class="pw-mono text-[11px] font-bold uppercase text-secondary">
											{expedition.locale === 'id' ? 'MAKNA UTAMA' : 'KEY MEANING'}
										</span>
										<p class="mt-1 text-sm font-bold text-on-surface">
											{loc(culturalCard.meaning, expedition.locale)}
										</p>
										<p class="mt-1 text-xs text-on-surface-muted">
											{loc(culturalCard.usageExample, expedition.locale)}
										</p>
									</div>
									<div class="mt-4 border-t-2 border-outline pt-4">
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
							{/if}

							{#if studioClips.length > 0}
								<div class="border-2 border-outline bg-surface-card p-5">
									<div
										class="flex flex-wrap items-center justify-between gap-2 border-b-2 border-outline pb-3"
									>
										<span
											class="pw-mono inline-flex items-center gap-2 text-xs font-bold uppercase text-on-surface"
										>
											<Headphones class="h-4 w-4 text-secondary" aria-hidden="true" />
											{expedition.locale === 'id'
												? 'STUDIO LATIHAN AUDIO BAHASA'
												: 'LANGUAGE AUDIO PRACTICE STUDIO'}
										</span>
										<span
											class="pw-mono bg-accent px-2 py-0.5 text-[10px] font-bold uppercase text-on-accent"
										>
											1.0x / 0.7x SLOW
										</span>
									</div>
									<div class="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-2">
										{#each studioClips as clip (clip.id)}
											<div
												class="flex flex-col justify-between border-2 border-outline bg-surface p-4"
											>
												<div>
													<span class="pw-mono text-[11px] font-bold uppercase text-secondary">
														{clip.tag}
													</span>
													<p class="mt-2 text-sm leading-relaxed font-bold text-on-surface">
														"{clip.text}"
													</p>
													<p class="mt-1.5 text-xs text-on-surface-muted">
														{expedition.locale === 'id' ? clip.hintId : clip.hintEn}
													</p>
												</div>
												<div class="mt-3 border-t border-outline-subtle pt-3">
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
							{#key mission.id}
								<MissionMiniQuest
									quest={mission.miniQuest}
									passed={miniQuestPassed || Boolean(completion)}
									disabled={isPreview || Boolean(completion)}
									hideTitle={true}
									onPass={() => {
										if (isPreview || completion) return;
										miniQuestPassed = true;
										formError = '';
									}}
								/>
							{/key}
							{#if isPreview}
								<p
									class="pw-mono border-2 border-outline bg-surface p-3 text-xs uppercase text-on-surface-muted"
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

							<div class="flex flex-col border-2 border-outline bg-surface p-5">
								<span class="pw-mono text-xs font-bold uppercase text-secondary">
									{expedition.locale === 'id'
										? 'CATATAN REFLEKSI // LANGKAH 05'
										: 'REFLECTION LOG // STEP 05'}
								</span>
								<label
									for="reflection"
									class="pw-mono mt-4 block text-xs font-bold uppercase text-on-surface"
								>
									{expedition.dict.missionDetail.reflectionLabel}
								</label>
								<textarea
									id="reflection"
									rows="5"
									bind:value={reflectionNote}
									disabled={isPreview || Boolean(completion)}
									placeholder={expedition.dict.missionDetail.reflectionPlaceholder}
									class="pw-input mt-1.5 min-h-[132px] disabled:cursor-not-allowed disabled:opacity-60"
								></textarea>
								<div class="pw-mono mt-1.5 flex items-center justify-between text-[11px] uppercase">
									<span class="text-on-surface-muted">
										{expedition.locale === 'id' ? 'MIN. 15 KARAKTER' : 'MIN. 15 CHARACTERS'}
									</span>
									<span
										class="px-1.5 py-0.5 font-bold {reflectionNote.trim().length >= 15
											? 'bg-accent text-on-accent'
											: 'text-on-surface-muted'}"
									>
										{reflectionNote.trim().length}
										{expedition.locale === 'id' ? 'KARAKTER' : 'CHARS'}
									</span>
								</div>

								<label
									for="artifact"
									class="pw-mono mt-4 block text-xs font-bold uppercase text-on-surface"
								>
									{expedition.dict.missionDetail.artifactLabel}
								</label>
								<input
									id="artifact"
									type="text"
									bind:value={artifactNote}
									disabled={isPreview || Boolean(completion)}
									placeholder={expedition.dict.missionDetail.artifactPlaceholder}
									class="pw-input mt-1.5 disabled:cursor-not-allowed disabled:opacity-60"
								/>
							</div>
						</div>
					{:else if currentStep === 6}
						<!-- 06 // VERIFICATION & STAMP -->
						<div class="space-y-5">
							{#if completion}
								<div class="border-2 border-outline bg-accent p-5 text-on-accent">
									<div class="flex flex-col gap-5 sm:flex-row sm:items-start">
										<div class="mx-auto w-[152px] shrink-0 sm:mx-0">
											<PassportStamp
												{mission}
												unlocked={true}
												completedAt={completion.completedAt}
											/>
										</div>
										<div class="min-w-0">
											<p class="text-sm font-bold">
												{expedition.dict.missionDetail.alreadyCompletedBanner}
											</p>
											<p class="mt-2 text-xs">
												<strong>{expedition.locale === 'id' ? 'REFLEKSI:' : 'REFLECTION:'}</strong>
												{completion.reflectionNote}
											</p>
											{#if completion.artifactNote}
												<p class="pw-mono mt-1 text-xs font-bold">
													{completion.artifactNote}
												</p>
											{/if}
											<p
												class="pw-mono mt-3 inline-block border border-outline bg-surface-dark px-2 py-0.5 text-[11px] font-bold uppercase text-accent"
											>
												+{completion.pointsAwarded} PTS · {mission.stampCode}
											</p>
											<div class="mt-4 flex flex-wrap gap-2">
												<a href="/passport" class="pw-btn pw-btn-dark text-xs">
													{expedition.dict.missionDetail.goToPassport}
												</a>
												{#if nextMission}
													<a
														href="/missions/{nextMission.id}"
														class="pw-btn pw-btn-secondary text-xs"
													>
														{expedition.locale === 'id' ? 'MISI BERIKUTNYA' : 'NEXT MISSION'}
													</a>
												{:else}
													<a href={nextCountryRoute} class="pw-btn pw-btn-secondary text-xs">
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
									<!-- INTERACTIVE READINESS CARDS WITH 1-CLICK JUMP BACK -->
									<div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
										<div
											class="flex flex-col justify-between border-2 border-outline p-3.5 {miniQuestPassed
												? 'bg-accent text-on-accent'
												: 'bg-surface text-on-surface'}"
										>
											<div>
												<span class="pw-mono text-[10px] font-bold uppercase">
													04 // MINI QUEST
												</span>
												<div class="pw-mono mt-1 text-xs font-bold uppercase">
													{miniQuestPassed
														? expedition.locale === 'id'
															? 'LULUS'
															: 'PASSED'
														: expedition.locale === 'id'
															? 'BELUM LULUS'
															: 'PENDING'}
												</div>
											</div>
											{#if !miniQuestPassed && !isPreview}
												<button
													type="button"
													onclick={() => goToStep(4, true)}
													class="pw-mono mt-2 inline-flex min-h-[44px] items-center self-start border-2 border-outline bg-surface-card px-3 py-1 text-[11px] font-bold uppercase text-secondary transition-colors hover:bg-accent hover:text-on-accent"
												>
													{expedition.locale === 'id' ? 'Buka Langkah 04 →' : 'Go to Step 04 →'}
												</button>
											{/if}
										</div>

										<div
											class="flex flex-col justify-between border-2 border-outline p-3.5 {reflectionReady
												? 'bg-accent text-on-accent'
												: 'bg-surface text-on-surface'}"
										>
											<div>
												<span class="pw-mono text-[10px] font-bold uppercase">
													05 // {expedition.locale === 'id' ? 'REFLEKSI' : 'REFLECTION'}
												</span>
												<div class="pw-mono mt-1 text-xs font-bold uppercase">
													{reflectionReady
														? expedition.locale === 'id'
															? 'SIAP'
															: 'READY'
														: `${reflectionNote.trim().length}/15 ${expedition.locale === 'id' ? 'KARAKTER' : 'CHARS'}`}
												</div>
											</div>
											{#if !reflectionReady && !isPreview}
												<button
													type="button"
													onclick={() => goToStep(5, true)}
													class="pw-mono mt-2 inline-flex min-h-[44px] items-center self-start border-2 border-outline bg-surface-card px-3 py-1 text-[11px] font-bold uppercase text-secondary transition-colors hover:bg-accent hover:text-on-accent"
												>
													{expedition.locale === 'id'
														? 'Tulis di Langkah 05 →'
														: 'Write in Step 05 →'}
												</button>
											{/if}
										</div>

										<div
											class="flex flex-col justify-between border-2 border-outline p-3.5 {criteriaReady
												? 'bg-accent text-on-accent'
												: 'bg-surface text-on-surface'}"
										>
											<div>
												<span class="pw-mono text-[10px] font-bold uppercase">
													06 // {expedition.locale === 'id' ? 'KRITERIA' : 'CRITERIA'}
												</span>
												<div class="pw-mono mt-1 text-xs font-bold uppercase">
													{checkedCount}/{mission.completionCriteria.length}
													{expedition.locale === 'id' ? 'TERCENTANG' : 'CHECKED'}
												</div>
											</div>
										</div>
									</div>

									<div class="border-2 border-outline bg-surface p-5">
										<p class="pw-mono text-xs font-bold uppercase text-on-surface">
											{expedition.dict.missionDetail.criteriaLabel}
										</p>
										<div class="mt-3 space-y-2">
											{#each mission.completionCriteria as criterion, idx (idx)}
												<label
													for="crit-{idx}"
													class="flex min-h-[44px] items-start gap-3 border-2 border-outline bg-surface-card p-3 text-xs font-medium text-on-surface transition-colors hover:bg-surface-muted {isPreview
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
														class="mt-0.5 h-5 w-5 shrink-0 accent-outline"
													/>
													<span>{loc(criterion, expedition.locale)}</span>
												</label>
											{/each}
										</div>
									</div>

									{#if formError}
										<div
											class="flex flex-wrap items-center justify-between gap-2 border-2 border-outline bg-error px-4 py-3 text-xs font-bold text-on-error"
											role="alert"
										>
											<span>{formError}</span>
											<div class="flex gap-2">
												{#if !miniQuestPassed}
													<button
														type="button"
														onclick={() => goToStep(4, true)}
														class="pw-mono border border-on-error px-2 py-1 text-[11px] uppercase underline"
													>
														STEP 04
													</button>
												{/if}
												{#if !reflectionReady}
													<button
														type="button"
														onclick={() => goToStep(5, true)}
														class="pw-mono border border-on-error px-2 py-1 text-[11px] uppercase underline"
													>
														STEP 05
													</button>
												{/if}
											</div>
										</div>
									{/if}

									<div
										class="grid grid-cols-1 gap-5 border-2 border-outline bg-surface-card p-5 sm:grid-cols-[152px_minmax(0,1fr)] sm:items-center"
									>
										<div class="mx-auto w-[152px]">
											<PassportStamp {mission} unlocked={false} />
										</div>
										<div>
											<p class="pw-mono text-xs font-bold uppercase text-secondary">
												{expedition.locale === 'id' ? 'STEMPEL PASPOR' : 'PASSPORT STAMP'} //
												{mission.stampCode}
											</p>
											<p class="mt-1 text-xs leading-relaxed text-on-surface-muted">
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

				<!-- SINGLE UNIFIED BACK / NEXT STAGE FOOTER -->
				<div
					class="flex flex-wrap items-center justify-between gap-3 border-t-2 border-outline bg-surface px-5 py-4 sm:px-7"
				>
					<button
						type="button"
						onclick={goPrev}
						disabled={currentStep === 1}
						class="pw-btn pw-btn-secondary min-h-[44px] px-4 py-2 text-xs disabled:cursor-not-allowed disabled:opacity-45"
					>
						<ArrowLeft class="h-3.5 w-3.5" aria-hidden="true" />
						{expedition.dict.common.back}
					</button>

					<span class="pw-mono hidden text-xs font-bold uppercase text-on-surface-muted sm:block">
						{expedition.locale === 'id' ? 'LANGKAH' : 'STEP'}
						{String(currentStep).padStart(2, '0')} / 06 · {currentStepDef.label}
					</span>

					{#if currentStep < 6}
						<button
							type="button"
							onclick={goNext}
							class="pw-btn min-h-[44px] px-5 py-2 text-xs {currentStep === 1
								? 'pw-btn-primary'
								: 'pw-btn-lime'}"
						>
							{#if currentStep === 1}
								<Play class="h-3.5 w-3.5" aria-hidden="true" />
								{expedition.locale === 'id' ? 'MULAI MISI' : 'START MISSION'}
							{:else}
								{expedition.dict.missionDetail.nextStep}
							{/if}
							<ArrowRight class="h-3.5 w-3.5" aria-hidden="true" />
						</button>
					{:else}
						<button
							type="submit"
							form="claim-form"
							disabled={isPreview || Boolean(completion)}
							class="pw-btn pw-btn-lime min-h-[44px] px-5 py-2 text-xs disabled:cursor-not-allowed disabled:opacity-45"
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
			</section>
		</div>
	</div>

	{#if showCeremonyModal}
		<div
			transition:fade={{ duration: 150 }}
			class="fixed inset-0 z-50 flex items-center justify-center p-4"
			role="dialog"
			aria-modal="true"
			aria-labelledby="ceremony-title"
		>
			<button
				type="button"
				tabindex="-1"
				onclick={closeCeremonyModal}
				aria-label={expedition.locale === 'id' ? 'Tutup dialog' : 'Close dialog'}
				class="fixed inset-0 bg-surface-dark/80"
			></button>
			<div
				bind:this={ceremonyModalEl}
				transition:scale={{ start: 0.94, duration: 200 }}
				class="pw-card-shadow relative z-10 w-full max-w-[440px] p-6 text-center"
			>
				<button
					bind:this={ceremonyCloseBtnEl}
					type="button"
					onclick={closeCeremonyModal}
					aria-label={expedition.locale === 'id' ? 'Tutup dialog' : 'Close modal'}
					class="absolute top-3 right-3 inline-flex h-11 w-11 items-center justify-center border-2 border-outline bg-surface text-on-surface transition-colors hover:bg-primary hover:text-on-primary"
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
