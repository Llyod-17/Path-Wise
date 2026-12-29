<script lang="ts">
	import { goto } from '$app/navigation';
	import LanguageToggle from '#lib/components/layout/LanguageToggle.svelte';
	import SoundToggle from '#lib/components/layout/SoundToggle.svelte';
	import PathWiseLogo from '#lib/components/ui/PathWiseLogo.svelte';
	import { MISSIONS } from '#lib/data/missions';
	import { loc } from '#lib/i18n';
	import { audio } from '#lib/stores/audio.svelte';
	import { expedition } from '#lib/stores/expedition.svelte';
	import { toasts } from '#lib/stores/toast.svelte';
	import type { MissionCategory } from '#lib/types/domain';
	import { animateShowcaseHero } from '#lib/utils/motion';
	import { ArrowRight, Check } from 'lucide-svelte';
	import { onMount } from 'svelte';

	let rootEl: HTMLElement | null = null;

	let displayName = $state(expedition.state.profile.displayName || '');
	let school = $state(expedition.state.profile.school || '');
	let selectedInterests = $state<MissionCategory[]>([...expedition.state.profile.interests]);
	let availableMinutes = $state(expedition.state.profile.availableMinutes || 30);
	let errorMsg = $state('');

	const categories: MissionCategory[] = ['technology', 'language', 'leadership'];
	const timeOptions = [15, 30, 45, 60];
	const sampleMission = MISSIONS[0];

	function toggleInterest(cat: MissionCategory) {
		audio.tap();
		if (selectedInterests.includes(cat)) {
			selectedInterests = selectedInterests.filter((c) => c !== cat);
		} else {
			selectedInterests = [...selectedInterests, cat];
		}
		errorMsg = '';
	}

	function categoryLabel(cat: MissionCategory): string {
		if (cat === 'technology') return expedition.dict.common.technology;
		if (cat === 'language') return expedition.dict.common.language;
		return expedition.dict.common.leadership;
	}

	function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		if (displayName.trim().length < 2) {
			audio.error();
			errorMsg = expedition.dict.onboarding.errName;
			return;
		}
		if (selectedInterests.length === 0) {
			audio.error();
			errorMsg = expedition.dict.onboarding.errInterests;
			return;
		}
		audio.correct();
		expedition.completeOnboarding({
			displayName,
			school,
			locale: expedition.locale,
			interests: selectedInterests,
			availableMinutes
		});
		toasts.push(
			expedition.locale === 'id'
				? `Credential Explorer dibuat: ${displayName.trim()}`
				: `Explorer credential issued: ${displayName.trim()}`,
			'gold'
		);
		void goto('/dashboard');
	}

	function loadDemo() {
		audio.correct();
		expedition.loadDemoPreset();
		toasts.push('DEMO PRESET LOADED // NADIA KUSUMA', 'gold');
		void goto('/dashboard');
	}

	onMount(() => {
		if (!rootEl) return;
		const ctx = animateShowcaseHero(rootEl);
		return () => ctx?.revert();
	});
</script>

<svelte:head>
	<title>PathWise | Welcome & Expedition Onboarding</title>
</svelte:head>

<div class="flex min-h-screen flex-col bg-surface text-on-surface" bind:this={rootEl}>
	<header class="border-b-2 border-outline bg-surface">
		<div
			class="mx-auto flex max-w-[1600px] items-center justify-between gap-2 px-3 py-2.5 sm:gap-4 sm:px-4 sm:py-3.5 md:px-12"
		>
			<a
				href="/"
				onclick={() => audio.tap()}
				aria-label="PathWise Home"
				class="inline-flex min-h-[44px] shrink-0 items-center text-on-surface no-underline"
			>
				<PathWiseLogo variant="lockup" tag="LANGKAH DUNIA" size="md" />
			</a>
			<div class="flex shrink-0 items-center gap-1.5 sm:gap-2">
				<SoundToggle />
				<LanguageToggle />
				<button
					type="button"
					onclick={loadDemo}
					class="pw-btn pw-btn-secondary px-2.5 text-xs sm:px-4"
				>
					<span class="sm:hidden">DEMO</span>
					<span class="hidden sm:inline">DEMO PRESET</span>
				</button>
			</div>
		</div>
	</header>

	<main class="mx-auto w-full max-w-[1600px] flex-1 px-4 py-10 md:px-12">
		<div class="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
			<!-- Left Column: Hero + Onboarding Form -->
			<div data-stagger class="space-y-6 lg:col-span-6">
				<span data-sticker class="pw-sticker bg-surface-dark text-accent">
					EXPEDITION ASSIGNMENT // ONBOARDING
				</span>

				<h1 class="pw-display-xl text-on-surface">
					{#if expedition.locale === 'id'}
						SETIAP SKILL DIMULAI<br />
						<span
							data-hero-highlight
							class="inline-block border-2 border-outline bg-surface-dark px-3 text-primary shadow-[5px_5px_0px_#FF5938]"
						>
							DARI SATU LANGKAH.
						</span>
					{:else}
						EVERY SKILL STARTS<br />
						<span
							data-hero-highlight
							class="inline-block border-2 border-outline bg-surface-dark px-3 text-primary shadow-[5px_5px_0px_#FF5938]"
						>
							SOMEWHERE.
						</span>
					{/if}
				</h1>

				<p class="max-w-xl text-sm leading-relaxed text-on-surface-muted">
					{expedition.dict.onboarding.subtitle}
				</p>

				<form onsubmit={handleSubmit} class="pw-card-shadow space-y-5 p-6" novalidate>
					<div class="border-b-2 border-outline pb-2">
						<h2 class="pw-display text-2xl text-on-surface">
							{expedition.locale === 'id'
								? 'BUAT KREDENSIAL EXPLORER'
								: 'CREATE EXPLORER CREDENTIAL'}
						</h2>
					</div>

					<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<div>
							<label
								for="displayName"
								class="pw-mono block text-xs font-bold uppercase text-on-surface"
							>
								01 // {expedition.dict.onboarding.nameLabel}
							</label>
							<input
								id="displayName"
								type="text"
								autocomplete="name"
								bind:value={displayName}
								placeholder={expedition.dict.onboarding.namePlaceholder}
								class="pw-input mt-1.5"
								required
							/>
						</div>
						<div>
							<label for="school" class="pw-mono block text-xs font-bold uppercase text-on-surface">
								02 // {expedition.dict.onboarding.schoolLabel}
							</label>
							<input
								id="school"
								type="text"
								autocomplete="organization"
								bind:value={school}
								placeholder={expedition.dict.onboarding.schoolPlaceholder}
								class="pw-input mt-1.5"
							/>
						</div>
					</div>

					<fieldset>
						<legend class="pw-mono text-xs font-bold uppercase text-on-surface">
							03 // {expedition.dict.onboarding.interestsLabel}
						</legend>
						<div class="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
							{#each categories as cat (cat)}
								<button
									type="button"
									onclick={() => toggleInterest(cat)}
									aria-pressed={selectedInterests.includes(cat)}
									class="flex min-h-[44px] items-center justify-between border-2 border-outline px-3 py-2 text-xs font-bold uppercase {selectedInterests.includes(
										cat
									)
										? 'bg-accent text-on-accent'
										: 'bg-surface text-on-surface hover:bg-surface-muted'}"
								>
									<span>{categoryLabel(cat)}</span>
									{#if selectedInterests.includes(cat)}
										<Check class="h-4 w-4" aria-hidden="true" />
									{/if}
								</button>
							{/each}
						</div>
					</fieldset>

					<fieldset>
						<legend class="pw-mono text-xs font-bold uppercase text-on-surface">
							04 // {expedition.dict.onboarding.timeLabel}
						</legend>
						<div class="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
							{#each timeOptions as mins (mins)}
								<button
									type="button"
									onclick={() => {
										audio.tap();
										availableMinutes = mins;
									}}
									aria-pressed={availableMinutes === mins}
									class="pw-mono min-h-[44px] border-2 border-outline px-3 py-2 text-xs font-bold uppercase {availableMinutes ===
									mins
										? 'bg-surface-dark text-on-surface-dark'
										: 'bg-surface-card text-on-surface hover:bg-accent'}"
								>
									{mins}
									{expedition.dict.common.minutesShort}
								</button>
							{/each}
						</div>
					</fieldset>

					{#if errorMsg}
						<div
							class="border-2 border-error bg-error px-3 py-2 text-xs font-bold text-on-error"
							role="alert"
						>
							{errorMsg}
						</div>
					{/if}

					<div class="flex flex-wrap gap-3 pt-1">
						<button type="submit" class="pw-btn pw-btn-primary flex-1">
							<span>{expedition.dict.onboarding.submitBtn}</span>
							<ArrowRight class="h-4 w-4" aria-hidden="true" />
						</button>
						<button type="button" onclick={loadDemo} class="pw-btn pw-btn-secondary">
							INSTANT DEMO
						</button>
					</div>
				</form>
			</div>

			<!-- Right Column: Risograph Halftone Atlas Plate + Perforated Sample Ticket -->
			<div class="space-y-4 lg:col-span-6">
				<div
					class="pw-crop-frame pw-halftone pw-riso-hover border-2 border-outline bg-surface-card p-3 shadow-[6px_6px_0px_#191919]"
				>
					<img
						src="/images/atlas-onboarding.png"
						alt="PathWise expedition world atlas"
						width="800"
						height="600"
						fetchpriority="high"
						class="h-auto w-full border-2 border-outline object-cover"
					/>
				</div>

				<div class="pw-card-shadow flex items-center justify-between gap-3 p-4">
					<div>
						<span class="pw-mono text-xs font-bold uppercase text-secondary">
							FIRST TICKET // {sampleMission.code}
						</span>
						<h3 class="pw-display mt-0.5 text-3xl leading-none text-on-surface">
							{loc(sampleMission.title, expedition.locale).toUpperCase()}
						</h3>
					</div>
					<div class="flex items-center gap-3">
						<div class="pw-barcode hidden h-8 w-12 sm:block" aria-hidden="true"></div>
						<span
							class="pw-mono border-2 border-outline bg-accent px-2.5 py-1 text-xs font-bold text-on-accent"
						>
							+{sampleMission.points} PTS
						</span>
					</div>
				</div>
			</div>
		</div>
	</main>

	<footer class="border-t-2 border-outline bg-surface-card">
		<div
			class="pw-mono mx-auto flex max-w-[1600px] items-center justify-between px-4 py-4 text-xs uppercase text-on-surface-muted md:px-12"
		>
			<span>PATHWISE | LANGKAH DUNIA // ONBOARDING</span>
			<span>EVERY SKILL STARTS SOMEWHERE.</span>
		</div>
	</footer>
</div>
