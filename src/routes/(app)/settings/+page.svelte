<script lang="ts">
	import { goto } from '$app/navigation';
	import LanguageToggle from '#lib/components/layout/LanguageToggle.svelte';
	import SoundToggle from '#lib/components/layout/SoundToggle.svelte';
	import { audio } from '#lib/stores/audio.svelte';
	import { expedition } from '#lib/stores/expedition.svelte';
	import { toasts } from '#lib/stores/toast.svelte';
	import type { MissionCategory } from '#lib/types/domain';
	import { Play, RotateCcw } from 'lucide-svelte';

	let displayName = $state(expedition.state.profile.displayName);
	let school = $state(expedition.state.profile.school);
	let interests = $state<MissionCategory[]>([...expedition.state.profile.interests]);
	let availableMinutes = $state(expedition.state.profile.availableMinutes);
	let confirmResetOpen = $state(false);

	const categories: MissionCategory[] = ['technology', 'language', 'leadership'];
	const timeOptions = [15, 30, 45, 60];

	let initials = $derived(
		(displayName || 'NK')
			.split(/\s+/)
			.slice(0, 2)
			.map((s) => s[0]?.toUpperCase() ?? '')
			.join('') || 'NK'
	);

	function toggleInterest(cat: MissionCategory) {
		audio.tap();
		if (interests.includes(cat)) {
			if (interests.length === 1) return;
			interests = interests.filter((c) => c !== cat);
		} else {
			interests = [...interests, cat];
		}
	}

	function handleSave(e: SubmitEvent) {
		e.preventDefault();
		audio.correct();
		expedition.updatePreferences({
			displayName: displayName || 'Explorer',
			school,
			interests,
			availableMinutes
		});
		toasts.push('SETTINGS SYNCED // ADAPTIVE ENGINE UPDATED', 'gold');
	}

	function handleLoadDemo() {
		audio.correct();
		expedition.loadDemoPreset();
		displayName = expedition.state.profile.displayName;
		school = expedition.state.profile.school;
		interests = [...expedition.state.profile.interests];
		availableMinutes = expedition.state.profile.availableMinutes;
		toasts.push('JUDGE DEMO PRESET LOADED', 'gold');
	}

	function handleConfirmReset() {
		audio.tap();
		expedition.resetAll();
		confirmResetOpen = false;
		void goto('/');
	}
</script>

<svelte:head>
	<title>PathWise | Explorer Profile & Settings</title>
</svelte:head>

<form onsubmit={handleSave} class="space-y-6">
	<!-- 1:1 STITCH EXPLORER PROFILE HEADER -->
	<section class="pw-card flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
		<div class="flex items-center gap-4">
			<div
				class="pw-display flex h-16 w-16 shrink-0 items-center justify-center border-2 border-outline bg-secondary text-3xl text-on-secondary"
			>
				{initials}
			</div>
			<div>
				<span class="pw-mono text-xs uppercase text-secondary">
					EXPLORER ID: PW-2026-0841 // {expedition.totalPoints} PTS
				</span>
				<h1 class="pw-display mt-0.5 text-4xl text-on-surface sm:text-5xl">
					{(displayName || 'EXPLORER').toUpperCase()}
				</h1>
				<p class="text-xs text-on-surface-muted">
					{school || 'Young Explorers Network Member'}
				</p>
			</div>
		</div>

		<button type="submit" class="pw-btn pw-btn-primary text-xs">
			{expedition.locale === 'id' ? 'SIMPAN PERUBAHAN' : 'SAVE CHANGES'}
		</button>
	</section>

	<div class="grid grid-cols-1 gap-6 lg:grid-cols-12">
		<div class="space-y-6 lg:col-span-7">
			<section class="pw-card p-6">
				<h2 class="pw-display border-b-2 border-outline pb-2 text-3xl text-on-surface">
					01 // {expedition.locale === 'id' ? 'INFORMASI PRIBADI' : 'PERSONAL INFORMATION'}
				</h2>
				<div class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
					<div>
						<label for="set-name" class="pw-mono block text-xs uppercase text-on-surface-muted">
							{expedition.locale === 'id' ? 'NAMA TAMPILAN' : 'DISPLAY NAME'}
						</label>
						<input
							id="set-name"
							type="text"
							autocomplete="name"
							bind:value={displayName}
							class="pw-input mt-1"
						/>
					</div>
					<div>
						<label for="set-school" class="pw-mono block text-xs uppercase text-on-surface-muted">
							{expedition.locale === 'id' ? 'SEKOLAH / ORGANISASI' : 'SCHOOL / ORGANIZATION'}
						</label>
						<input
							id="set-school"
							type="text"
							autocomplete="organization"
							bind:value={school}
							class="pw-input mt-1"
						/>
					</div>
				</div>

				<div class="mt-4">
					<span class="pw-mono block text-xs uppercase text-on-surface-muted">
						{expedition.locale === 'id' ? 'BAHASA ANTARMUKA & SUARA' : 'INTERFACE LANGUAGE & SOUND'}
					</span>
					<div class="mt-2 flex flex-wrap items-center gap-2">
						<LanguageToggle />
						<SoundToggle />
					</div>
				</div>
			</section>

			<section class="pw-card p-6">
				<h2 class="pw-display border-b-2 border-outline pb-2 text-3xl text-on-surface">
					02 // {expedition.locale === 'id' ? 'PREFERENSI BELAJAR' : 'LEARNING PREFERENCES'}
				</h2>

				<div class="mt-4">
					<span class="pw-mono block text-xs uppercase text-on-surface-muted">
						{expedition.locale === 'id' ? 'KATEGORI MINAT' : 'FAVORITE CATEGORIES'}
					</span>
					<div class="mt-2 flex flex-wrap gap-2">
						{#each categories as cat (cat)}
							<button
								type="button"
								onclick={() => toggleInterest(cat)}
								aria-pressed={interests.includes(cat)}
								class="pw-mono min-h-[44px] border-2 border-outline px-3.5 py-1.5 text-xs font-bold uppercase {interests.includes(
									cat
								)
									? 'bg-accent text-on-accent'
									: 'bg-surface-card text-on-surface hover:bg-surface-muted'}"
							>
								{cat}
							</button>
						{/each}
					</div>
				</div>

				<div class="mt-5">
					<span class="pw-mono block text-xs uppercase text-on-surface-muted">
						{expedition.locale === 'id' ? 'JENDELA WAKTU HARIAN' : 'DAILY TIME WINDOW'}
					</span>
					<div class="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
						{#each timeOptions as mins (mins)}
							<button
								type="button"
								onclick={() => {
									audio.tap();
									availableMinutes = mins;
								}}
								aria-pressed={availableMinutes === mins}
								class="pw-mono min-h-[44px] border-2 border-outline px-3 py-1.5 text-xs font-bold uppercase {availableMinutes ===
								mins
									? 'bg-surface-dark text-on-surface-dark'
									: 'bg-surface-card text-on-surface hover:bg-accent'}"
							>
								{mins} MIN
							</button>
						{/each}
					</div>
				</div>
			</section>
		</div>

		<div class="space-y-6 lg:col-span-5">
			<section class="border-2 border-outline bg-primary-tint p-6">
				<h2 class="pw-display border-b-2 border-outline pb-2 text-3xl text-on-surface">
					03 // {expedition.locale === 'id' ? 'MESIN ADAPTIF' : 'ADAPTIVE ENGINE'}
				</h2>
				<p class="mt-3 text-xs leading-relaxed text-on-surface">
					{expedition.locale === 'id'
						? 'PathWise mengurutkan setiap misi yang belum selesai secara deterministik menggunakan empat bobot sinyal:'
						: 'PathWise ranks every uncompleted mission deterministically using four weighted signals:'}
				</p>
				<ul class="pw-mono mt-3 space-y-1.5 text-xs uppercase text-on-surface">
					<li>• 35% {expedition.locale === 'id' ? 'KESESUAIAN MINAT' : 'INTEREST MATCH'}</li>
					<li>• 25% {expedition.locale === 'id' ? 'KESESUAIAN WAKTU' : 'TIME WINDOW MATCH'}</li>
					<li>• 25% {expedition.locale === 'id' ? 'RELEVANSI PROGRES' : 'PROGRESS RELEVANCE'}</li>
					<li>
						• 15% {expedition.locale === 'id' ? 'RELEVANSI KOMUNITAS' : 'COMMUNITY RELEVANCE'}
					</li>
				</ul>
			</section>

			<section class="pw-card p-6">
				<h2 class="pw-display border-b-2 border-outline pb-2 text-3xl text-on-surface">
					04 // {expedition.dict.settings.demoZoneTitle.toUpperCase()}
				</h2>
				<p class="mt-3 text-xs text-on-surface-muted">{expedition.dict.settings.demoZoneDesc}</p>

				<div class="mt-4 flex flex-col gap-2.5">
					<button type="button" onclick={handleLoadDemo} class="pw-btn pw-btn-lime w-full text-xs">
						<Play class="h-3.5 w-3.5" aria-hidden="true" />
						{expedition.dict.settings.loadDemoBtn}
					</button>

					{#if !confirmResetOpen}
						<button
							type="button"
							onclick={() => (confirmResetOpen = true)}
							class="pw-btn pw-btn-secondary w-full text-xs"
						>
							<RotateCcw class="h-3.5 w-3.5" aria-hidden="true" />
							{expedition.dict.settings.resetAllBtn}
						</button>
					{:else}
						<div class="space-y-2 border-2 border-error bg-error p-3 text-on-error">
							<p class="text-xs font-bold">{expedition.dict.settings.confirmReset}</p>
							<div class="flex gap-2">
								<button
									type="button"
									onclick={handleConfirmReset}
									class="pw-btn pw-btn-dark flex-1 text-xs"
								>
									CONFIRM RESET
								</button>
								<button
									type="button"
									onclick={() => (confirmResetOpen = false)}
									class="pw-btn pw-btn-secondary flex-1 text-xs"
								>
									CANCEL
								</button>
							</div>
						</div>
					{/if}
				</div>
			</section>
		</div>
	</div>
</form>
