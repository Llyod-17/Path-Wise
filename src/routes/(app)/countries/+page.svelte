<script lang="ts">
	import { COUNTRIES, getCitiesByCountry } from '#lib/data/geography';
	import { loc } from '#lib/i18n';
	import { audio } from '#lib/stores/audio.svelte';
	import { expedition } from '#lib/stores/expedition.svelte';
	import { ArrowUpRight, Check, MapPin } from 'lucide-svelte';

	let countryCards = $derived(
		COUNTRIES.map((country) => ({
			country,
			progress: expedition.getCountryProgress(country.id),
			cityCount: getCitiesByCountry(country.id).length
		}))
	);
</script>

<svelte:head>
	<title>PathWise — Country Expeditions</title>
</svelte:head>

<div class="space-y-8">
	<section
		class="flex flex-col gap-4 border-b-2 border-outline pb-6 md:flex-row md:items-end md:justify-between"
	>
		<div>
			<span class="pw-sticker bg-surface-dark text-accent">COUNTRY EXPEDITIONS // 01</span>
			<h1 class="pw-display-xl mt-3 text-on-surface">
				{expedition.dict.countries.title.toUpperCase()}
			</h1>
			<p class="mt-2 max-w-2xl text-sm text-on-surface-muted">
				{expedition.dict.countries.subtitle}
			</p>
		</div>
		<div class="flex gap-6">
			<div class="border-l-2 border-outline pl-4">
				<span class="pw-mono text-[11px] uppercase text-on-surface-muted">COUNTRIES</span>
				<div class="pw-display text-5xl leading-none">
					{String(COUNTRIES.length).padStart(2, '0')}
				</div>
			</div>
			<div class="border-l-2 border-outline pl-4">
				<span class="pw-mono text-[11px] uppercase text-on-surface-muted">MISSIONS</span>
				<div class="pw-display text-5xl leading-none text-secondary">
					{String(expedition.totalMissionsCount).padStart(2, '0')}
				</div>
			</div>
		</div>
	</section>

	<section class="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
		{#each countryCards as item, idx (item.country.id)}
			<a
				href="/countries/{item.country.id}"
				onclick={() => audio.tap()}
				class="pw-card group relative flex flex-col justify-between overflow-hidden p-5 text-on-surface no-underline transition-transform duration-150 hover:-translate-y-1 hover:shadow-[6px_6px_0px_#191919]"
			>
				<div>
					<div class="flex items-center justify-between border-b-2 border-outline pb-3">
						<span class="pw-mono text-xs font-bold uppercase text-secondary">
							{String(idx + 1).padStart(2, '0')} // {item.country.code}
						</span>
						{#if item.progress.allCleared}
							<span
								class="pw-mono inline-flex items-center gap-1 bg-accent px-2 py-0.5 text-[10px] font-bold uppercase text-on-accent"
							>
								<Check class="h-3 w-3" aria-hidden="true" />
								{item.progress.completed}/{item.progress.total}
							</span>
						{:else}
							<span
								class="pw-mono bg-surface-dark px-2 py-0.5 text-[10px] font-bold uppercase text-accent"
							>
								{item.progress.completed}/{item.progress.total}
							</span>
						{/if}
					</div>

					<h2 class="pw-display mt-3 text-5xl leading-none">
						{loc(item.country.label, expedition.locale).toUpperCase()}
					</h2>
					<p class="mt-2 text-xs leading-relaxed text-on-surface-muted">
						{loc(item.country.summary, expedition.locale)}
					</p>
				</div>

				<div class="mt-5">
					<div
						class="flex items-center justify-between pw-mono text-[10px] uppercase text-on-surface-muted"
					>
						<span>{item.progress.pct}% {expedition.dict.countries.countryProgress}</span>
						<span class="inline-flex items-center gap-1">
							<MapPin class="h-3 w-3" aria-hidden="true" />
							{item.cityCount}
							{expedition.dict.countries.citiesLabel}
						</span>
					</div>
					<div class="mt-1.5 h-2.5 w-full border border-outline bg-surface">
						<div
							class="h-full bg-surface-dark transition-all duration-300"
							style="width: {item.progress.pct}%"
						></div>
					</div>
					<div class="mt-4 flex items-center justify-between border-t border-outline-subtle pt-3">
						<span class="pw-mono text-[11px] font-bold uppercase text-secondary">
							{item.progress.cities[0]?.city
								? loc(item.progress.cities[0].city.label, expedition.locale)
								: ''}
						</span>
						<span class="inline-flex items-center gap-1 text-xs font-bold uppercase">
							{expedition.dict.countries.openCountry}
							<ArrowUpRight
								class="h-4 w-4 transition-transform group-hover:translate-x-0.5"
								aria-hidden="true"
							/>
						</span>
					</div>
				</div>
			</a>
		{/each}
	</section>
</div>
