<script lang="ts">
	import { page } from '$app/state';
	import { getCitiesByCountry, getCountryById } from '#lib/data/geography';
	import { loc } from '#lib/i18n';
	import { audio } from '#lib/stores/audio.svelte';
	import { expedition } from '#lib/stores/expedition.svelte';
	import { animateShowcaseHero } from '#lib/utils/motion';
	import { ArrowLeft, ArrowUpRight, Check, Circle, Lock, MapPin } from 'lucide-svelte';
	import { onMount } from 'svelte';

	let rootEl = $state<HTMLElement | null>(null);
	let country = $derived(getCountryById(page.params.countryId ?? ''));

	onMount(() => {
		if (!rootEl) return;
		const ctx = animateShowcaseHero(rootEl);
		return () => ctx?.revert();
	});
	let progress = $derived(country ? expedition.getCountryProgress(country.id) : null);
	function cityStatus(row: {
		cityProgress: { allCleared: boolean; unlocked: boolean };
	}): 'clear' | 'active' | 'locked' {
		if (row.cityProgress.allCleared) return 'clear';
		if (row.cityProgress.unlocked) return 'active';
		return 'locked';
	}

	let cityRows = $derived.by(() => {
		if (!country) return [];
		return getCitiesByCountry(country.id).map((city) => ({
			city,
			cityProgress: expedition.getCityProgress(city.id),
			missions: expedition.getCityMissions(city.id).map((mission) => ({
				mission,
				completed: Boolean(expedition.state.completions[mission.id]),
				unlocked: expedition.isMissionUnlocked(mission.id),
				prerequisite: expedition.getPrerequisiteMission(mission.id)
			}))
		}));
	});
</script>

<svelte:head>
	<title
		>{country ? `${loc(country.label, expedition.locale)} | PathWise` : 'Country | PathWise'}</title
	>
</svelte:head>

{#if !country || !progress}
	<div class="pw-card p-8 text-center">
		<h1 class="pw-display text-4xl">COUNTRY NOT FOUND</h1>
		<a href="/countries" class="pw-btn pw-btn-primary mt-4 text-xs">
			{expedition.dict.countries.backToCountries}
		</a>
	</div>
{:else}
	<div class="space-y-8" bind:this={rootEl}>
		<div class="pw-mono flex flex-wrap items-center justify-between gap-2 text-xs uppercase">
			<a
				href="/countries"
				class="inline-flex min-h-[44px] items-center gap-1.5 text-secondary underline"
			>
				<ArrowLeft class="h-3.5 w-3.5" aria-hidden="true" />
				{expedition.dict.countries.backToCountries}
			</a>
			<div class="flex flex-wrap gap-1.5">
				<span class="border border-outline bg-surface-card px-2 py-0.5">{country.code}</span>
				<span class="border border-outline bg-surface-dark px-2 py-0.5 text-accent">
					{progress.completed}/{progress.total}
					{expedition.dict.common.missions}
				</span>
			</div>
		</div>

		<section class="relative border-b-2 border-outline pb-6">
			<span class="pw-sticker bg-accent text-on-accent">
				COUNTRY EXPEDITION // {country.code}
			</span>
			<h1 class="pw-display-xl mt-3 text-on-surface">
				{loc(country.label, expedition.locale).toUpperCase()}
			</h1>
			<p class="mt-2 max-w-2xl text-sm text-on-surface-muted">
				{loc(country.summary, expedition.locale)}
			</p>

			<div class="mt-5 flex flex-wrap items-center gap-4">
				<div class="min-w-[220px] flex-1">
					<div
						class="pw-mono flex items-center justify-between text-[10px] uppercase text-on-surface-muted"
					>
						<span>{expedition.dict.countries.countryProgress}</span>
						<span>{progress.pct}%</span>
					</div>
					<div class="mt-1 h-3 w-full overflow-hidden border-2 border-outline bg-surface">
						<div
							class="h-full w-full origin-left bg-accent transition-transform duration-300"
							style="transform: scaleX({progress.pct / 100})"
						></div>
					</div>
				</div>
				<div class="pw-mono flex flex-wrap gap-2 text-[11px] font-bold uppercase">
					<span class="border-2 border-outline bg-surface-card px-2.5 py-1">
						{cityRows.length}
						{expedition.dict.countries.citiesLabel}
					</span>
					<span class="border-2 border-outline bg-surface-card px-2.5 py-1">
						{progress.completed}/{progress.total}
						{expedition.dict.countries.missionsLabel}
					</span>
				</div>
			</div>
		</section>

		<section class="space-y-6">
			{#each cityRows as row, cityIdx (row.city.id)}
				<div class="pw-card overflow-hidden {cityStatus(row) === 'locked' ? 'opacity-80' : ''}">
					<div
						class="flex flex-wrap items-center justify-between gap-3 border-b-2 border-outline px-5 py-3 {cityStatus(
							row
						) === 'clear'
							? 'bg-accent text-on-accent'
							: cityStatus(row) === 'active'
								? 'bg-primary text-on-primary'
								: 'bg-surface-muted text-on-surface-muted'}"
					>
						<div class="flex flex-wrap items-center gap-3">
							<span class="pw-display text-4xl leading-none">
								{String(cityIdx + 1).padStart(2, '0')}
							</span>
							<div>
								<div class="flex flex-wrap items-center gap-2">
									<h2 class="pw-display text-3xl leading-none">
										{loc(row.city.label, expedition.locale).toUpperCase()}
									</h2>
									<span
										class="pw-mono inline-flex items-center gap-1 border border-outline bg-surface-card px-1.5 py-0.5 text-[10px] font-bold uppercase text-on-surface"
									>
										{#if cityStatus(row) === 'clear'}
											<Check class="h-3 w-3" aria-hidden="true" />
											{expedition.dict.countries.cityClear}
										{:else if cityStatus(row) === 'active'}
											<Circle class="h-3 w-3" aria-hidden="true" />
											{expedition.dict.countries.cityActive}
										{:else}
											<Lock class="h-3 w-3" aria-hidden="true" />
											{expedition.dict.countries.cityLocked}
										{/if}
									</span>
								</div>
								<div class="pw-mono mt-0.5 flex flex-wrap items-center gap-2 text-[10px] uppercase">
									<span class="inline-flex items-center gap-1">
										<MapPin class="h-3 w-3" aria-hidden="true" />
										{row.city.coordinates}
									</span>
									<span>·</span>
									<span>
										{row.cityProgress.completed}/{row.cityProgress.total}
										{expedition.dict.countries.missionsLabel}
									</span>
								</div>
							</div>
						</div>
						<span
							class="pw-mono border border-outline bg-surface-card px-2 py-0.5 text-[10px] font-bold uppercase text-on-surface"
						>
							{row.cityProgress.pct}%
						</span>
					</div>

					{#if cityStatus(row) === 'locked'}
						<p
							class="pw-mono border-b border-outline-subtle bg-surface-muted px-5 py-2 text-[11px] uppercase text-on-surface-muted"
						>
							{expedition.dict.countries.cityLockedHint}
						</p>
					{/if}

					<div class="divide-y-2 divide-outline">
						{#each row.missions as missionRow, missionIdx (missionRow.mission.id)}
							<a
								href="/missions/{missionRow.mission.id}"
								onclick={() => audio.tap()}
								class="group flex flex-col gap-2 px-5 py-4 text-on-surface no-underline transition-colors sm:flex-row sm:items-center sm:justify-between {missionRow.completed
									? 'bg-surface-muted/70'
									: missionRow.unlocked
										? 'bg-surface-card hover:bg-surface'
										: 'bg-surface-card/60 hover:bg-surface-muted'}"
							>
								<div class="flex min-w-0 items-start gap-3">
									<span
										class="pw-mono mt-1 inline-flex h-7 w-7 shrink-0 items-center justify-center border-2 border-outline text-[11px] font-bold {missionRow.completed
											? 'bg-accent text-on-accent'
											: missionRow.unlocked
												? 'bg-primary text-on-primary'
												: 'bg-surface text-on-surface-muted'}"
									>
										{String(missionIdx + 1).padStart(2, '0')}
									</span>
									<div class="min-w-0">
										<div
											class="pw-mono flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase"
										>
											<span class="text-secondary">{missionRow.mission.code}</span>
											<span class="text-on-surface-muted">
												{missionRow.mission.category} · {missionRow.mission.durationMinutes} MIN · +{missionRow
													.mission.points} PTS
											</span>
										</div>
										<h3 class="pw-display mt-0.5 text-2xl leading-none sm:text-3xl">
											{loc(missionRow.mission.title, expedition.locale).toUpperCase()}
										</h3>
										{#if !missionRow.unlocked && missionRow.prerequisite}
											<p
												class="pw-mono mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] text-on-surface-muted"
											>
												<Lock class="inline h-3 w-3 shrink-0" aria-hidden="true" />
												<span>{expedition.dict.countries.missionLockedHint}</span>
												<span
													class="border border-outline bg-surface px-1.5 py-0.5 text-[10px] font-bold uppercase text-secondary"
												>
													{missionRow.prerequisite.code}: {loc(
														missionRow.prerequisite.title,
														expedition.locale
													)}
												</span>
											</p>
										{/if}
									</div>
								</div>

								<span
									class="pw-mono inline-flex shrink-0 items-center gap-1.5 self-start border-2 border-outline px-2.5 py-1 text-[10px] font-bold uppercase sm:self-center {missionRow.completed
										? 'bg-accent text-on-accent'
										: missionRow.unlocked
											? 'bg-surface-dark text-accent'
											: 'bg-surface text-on-surface-muted'}"
								>
									{#if missionRow.completed}
										<Check class="h-3 w-3" aria-hidden="true" />
										{expedition.dict.countries.cityClear}
									{:else if missionRow.unlocked}
										<ArrowUpRight class="h-3 w-3" aria-hidden="true" />
										{expedition.dict.common.openMission}
									{:else}
										<Lock class="h-3 w-3" aria-hidden="true" />
										{expedition.dict.countries.previewBadge}
									{/if}
								</span>
							</a>
						{/each}
					</div>
				</div>
			{/each}
		</section>
	</div>
{/if}
