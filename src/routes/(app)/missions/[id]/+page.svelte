<script lang="ts">
	import { page } from '$app/state';
	import FocusTimer from '#lib/components/domain/FocusTimer.svelte';
	import MissionMiniQuest from '#lib/components/domain/MissionMiniQuest.svelte';
	import PassportStamp from '#lib/components/domain/PassportStamp.svelte';
	import { getCulturalCardById } from '#lib/data/cultural-cards';
	import { getMissionById } from '#lib/data/missions';
	import { loc } from '#lib/i18n';
	import { expedition } from '#lib/stores/expedition.svelte';
	import { animateStampSlam, fireStampCelebration } from '#lib/utils/motion';
	import { ArrowRight, Award, CheckCircle2, Play, Volume2, X } from 'lucide-svelte';
	import { tick } from 'svelte';
	import { fade, scale } from 'svelte/transition';

	let mission = $derived(getMissionById(page.params.id ?? ''));
	let completion = $derived(mission ? expedition.state.completions[mission.id] : undefined);
	let culturalCard = $derived(mission ? getCulturalCardById(mission.culturalCardId) : undefined);

	let checkedCriteria = $state<Record<number, boolean>>({});
	let reflectionNote = $state('');
	let artifactNote = $state('');
	let miniQuestPassed = $state(false);
	let formError = $state('');
	let showCeremonyModal = $state(false);
	let ceremonyStampEl = $state<HTMLElement | null>(null);
	let lastMissionId = $state('');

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

	function speakCultural() {
		if (!culturalCard || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
		try {
			window.speechSynthesis.cancel();
			const utter = new SpeechSynthesisUtterance(
				culturalCard.expression.replace(/\([^)]*\)/g, '').trim()
			);
			utter.lang = culturalCard.speechLang;
			utter.rate = 0.92;
			window.speechSynthesis.speak(utter);
		} catch {
			// Ignore speech failure
		}
	}

	async function handleClaim(e: SubmitEvent) {
		e.preventDefault();
		if (!mission || completion) return;
		formError = '';

		if (!miniQuestPassed) {
			formError = expedition.dict.missionDetail.errMiniQuest;
			return;
		}

		const allChecked = mission.completionCriteria.every((_, idx) => Boolean(checkedCriteria[idx]));
		if (!allChecked) {
			formError = expedition.dict.missionDetail.errCriteria;
			return;
		}

		if (reflectionNote.trim().length < 15) {
			formError = expedition.dict.missionDetail.errReflection;
			return;
		}

		const result = expedition.completeMission(mission.id, reflectionNote, artifactNote);
		if (result.awarded) {
			showCeremonyModal = true;
			await tick();
			if (ceremonyStampEl) {
				animateStampSlam(ceremonyStampEl);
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
	<div class="space-y-8">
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
				class="flex flex-col justify-between gap-4 border-2 border-outline bg-surface-dark p-5 text-on-surface-dark sm:flex-row sm:items-center lg:col-span-7"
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

		<!-- 01 // MISSION BRIEFING HERO + EXPECTED OUTCOME CARD (1:1 STITCH) -->
		<section class="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
			<div class="space-y-4 lg:col-span-7">
				<span
					class="pw-mono inline-block border border-outline bg-primary-tint px-2 py-0.5 text-xs uppercase"
				>
					01 // MISSION BRIEFING & LEARNING JOURNEY
				</span>
				<h1 class="pw-display text-[48px] leading-[0.92] text-on-surface sm:text-[68px]">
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
				<div class="border-2 border-outline bg-primary-tint p-6 lg:col-span-5">
					<div class="flex items-center justify-between border-b border-outline pb-2.5">
						<span class="pw-mono text-xs font-bold uppercase text-on-surface">
							03 // GLOBAL FIELD NOTES
						</span>
						<span
							class="pw-mono border border-outline bg-surface-card px-2 py-0.5 text-[11px] uppercase"
						>
							{loc(culturalCard.city, expedition.locale)}
						</span>
					</div>

					<h3 class="mt-4 text-xl font-bold text-on-surface">{culturalCard.expression}</h3>
					<p class="pw-mono text-xs text-secondary">{culturalCard.pronunciation}</p>
					<p class="mt-3 text-xs leading-relaxed text-on-surface">
						{loc(culturalCard.culturalFact, expedition.locale)}
					</p>

					<div class="mt-4 border border-outline bg-surface-card p-3">
						<span class="pw-mono text-[10px] uppercase text-secondary">KEY MEANING</span>
						<p class="mt-1 text-xs font-bold text-on-surface">
							{loc(culturalCard.meaning, expedition.locale)}
						</p>
					</div>

					<button
						type="button"
						onclick={speakCultural}
						class="pw-btn pw-btn-dark mt-4 w-full text-xs"
					>
						<Volume2 class="h-4 w-4" aria-hidden="true" />
						{expedition.dict.dashboard.listenAudio}
					</button>
				</div>
			{/if}
		</section>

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
