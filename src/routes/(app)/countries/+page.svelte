<script lang="ts">
	import { CITIES, COUNTRIES, getCitiesByCountry } from '#lib/data/geography';
	import { loc } from '#lib/i18n';
	import { audio } from '#lib/stores/audio.svelte';
	import { expedition } from '#lib/stores/expedition.svelte';
	import { animateShowcaseHero } from '#lib/utils/motion';
	import { ArrowUpRight, Check, Globe2, MapPin } from 'lucide-svelte';
	import { onMount } from 'svelte';

	let rootEl: HTMLElement | null = null;

	let allCountryCards = $derived(
		[...COUNTRIES]
			.sort((a, b) => a.order - b.order)
			.map((country) => ({
				country,
				progress: expedition.getCountryProgress(country.id),
				cities: getCitiesByCountry(country.id).map((city) => ({
					city,
					prog: expedition.getCityProgress(city.id)
				}))
			}))
	);

	let regionalCards = $derived(
		allCountryCards
			.filter((c) => c.country.id !== 'global')
			.map((item, idx) => ({
				...item,
				isLead: idx === 0,
				isPartner: idx === 1,
				spanClass: idx === 0 ? 'lg:col-span-7' : idx === 1 ? 'lg:col-span-5' : 'lg:col-span-4'
			}))
	);
	let globalTrackCard = $derived(allCountryCards.find((c) => c.country.id === 'global'));

	onMount(() => {
		if (!rootEl) return;
		const ctx = animateShowcaseHero(rootEl);
		return () => ctx?.revert();
	});
</script>

<svelte:head>
	<title>PathWise | Country Expeditions</title>
</svelte:head>

<div class="space-y-10" bind:this={rootEl}>
	<!-- HERO // COUNTRY EXPEDITIONS -->
	<section
		data-stagger
		class="relative flex flex-col gap-5 border-b-2 border-outline pb-7 md:flex-row md:items-end md:justify-between"
	>
		<span
			aria-hidden="true"
			class="pw-watermark pointer-events-none absolute -top-6 right-16 z-0 hidden lg:block"
		>
			02
		</span>

		<div class="relative z-10">
			<div class="flex flex-wrap items-center gap-3">
				<span data-sticker class="pw-sticker bg-surface-dark text-accent">
					{expedition.locale === 'id'
						? 'EKSPEDISI NEGARA // RUTE BERURUTAN'
						: 'COUNTRY EXPEDITIONS // SEQUENTIAL'}
				</span>
				<span class="pw-mono text-xs font-bold uppercase text-secondary">
					{expedition.locale === 'id' ? '6 WILAYAH · 10 KOTA' : '6 REGIONS · 10 CITIES'}
				</span>
			</div>
			<h1 class="pw-display-xl mt-3 text-on-surface">
				{expedition.dict.countries.title.toUpperCase()}
			</h1>
			<p class="mt-2 max-w-2xl text-sm text-on-surface-muted">
				{expedition.dict.countries.subtitle}
			</p>
		</div>

		<div class="relative z-10 flex gap-6">
			<div class="border-l-2 border-outline pl-4">
				<span class="pw-mono text-[11px] uppercase text-on-surface-muted">
					{expedition.locale === 'id' ? 'KOTA' : 'CITIES'}
				</span>
				<div class="pw-display text-6xl leading-none text-on-surface">
					{String(CITIES.length).padStart(2, '0')}
				</div>
			</div>
			<div class="border-l-2 border-outline pl-4">
				<span class="pw-mono text-[11px] uppercase text-on-surface-muted">
					{expedition.locale === 'id' ? 'MISI' : 'MISSIONS'}
				</span>
				<div class="pw-display text-6xl leading-none text-secondary">
					{String(expedition.totalMissionsCount).padStart(2, '0')}
				</div>
			</div>
		</div>
	</section>

	<!-- ASYMMETRIC EDITORIAL SPREAD (5 REGIONAL COUNTRIES: 7/5 LEAD ROW + 4/4/4 CORRIDOR ROW) -->
	<section data-stagger class="grid grid-cols-1 gap-6 lg:grid-cols-12">
		{#each regionalCards as item, idx (item.country.id)}
			<div class="pw-ticket-wrap {item.spanClass}">
				<a
					href="/countries/{item.country.id}"
					onclick={() => audio.tap()}
					class="pw-ticket-surface group relative flex h-full flex-col justify-between overflow-hidden border-2 border-outline bg-surface-card text-on-surface no-underline {item.isLead
						? 'pw-crop-frame shadow-[6px_6px_0px_#191919]'
						: 'shadow-[4px_4px_0px_#191919]'}"
				>
					<div>
						<div
							class="flex items-center justify-between border-b-2 border-outline px-5 py-3 {item.isLead
								? 'pw-halftone bg-surface'
								: item.isPartner
									? 'bg-surface-dark text-on-surface-dark'
									: 'bg-surface'}"
						>
							<span
								class="pw-mono text-xs font-bold uppercase {item.isPartner
									? 'text-accent'
									: 'text-secondary'}"
							>
								{String(idx + 1).padStart(2, '0')} // {item.country.code}
							</span>
							{#if item.progress.allCleared}
								<span
									class="pw-mono inline-flex items-center gap-1 border border-outline bg-accent px-2 py-0.5 text-[10px] font-bold uppercase text-on-accent"
								>
									<Check class="h-3 w-3" aria-hidden="true" />
									{item.progress.completed}/{item.progress.total}
								</span>
							{:else}
								<span
									class="pw-mono px-2 py-0.5 text-[10px] font-bold uppercase {item.isPartner
										? 'bg-accent text-on-accent'
										: 'bg-surface-dark text-accent'}"
								>
									{item.progress.completed}/{item.progress.total}
								</span>
							{/if}
						</div>

						<div class="p-5 sm:p-6">
							<h2
								class="pw-display leading-[0.92] text-on-surface {item.isLead
									? 'text-6xl sm:text-7xl'
									: 'text-5xl'}"
							>
								{loc(item.country.label, expedition.locale).toUpperCase()}
							</h2>
							<p class="mt-2.5 text-xs leading-relaxed text-on-surface-muted sm:text-sm">
								{loc(item.country.summary, expedition.locale)}
							</p>

							<!-- Sequential City Trail Pills -->
							<div class="mt-4 flex flex-wrap items-center gap-1.5">
								{#each item.cities as entry, cIdx (entry.city.id)}
									<span
										class="pw-mono inline-flex items-center gap-1 border border-outline px-2 py-0.5 text-[10px] font-bold uppercase {entry
											.prog.allCleared
											? 'bg-accent text-on-accent'
											: entry.prog.unlocked
												? 'bg-primary-tint text-on-surface'
												: 'border-dashed bg-surface text-on-surface-muted'}"
									>
										<MapPin class="h-2.5 w-2.5" aria-hidden="true" />
										{loc(entry.city.label, expedition.locale)}
									</span>
									{#if cIdx < item.cities.length - 1}
										<span class="pw-mono text-xs text-on-surface-muted" aria-hidden="true">→</span>
									{/if}
								{/each}
							</div>
						</div>
					</div>

					<div class="pw-ticket-perforation bg-surface-card px-5 py-4 sm:px-6">
						<div
							class="pw-mono flex items-center justify-between text-[10px] uppercase text-on-surface-muted"
						>
							<span>{item.progress.pct}% {expedition.dict.countries.countryProgress}</span>
							<span>
								{item.cities.length}
								{expedition.dict.countries.citiesLabel}
							</span>
						</div>
						<div class="mt-1.5 h-2.5 w-full overflow-hidden border-2 border-outline bg-surface">
							<div
								class="h-full w-full origin-left bg-accent transition-transform duration-300"
								style="transform: scaleX({item.progress.pct / 100})"
							></div>
						</div>
						<div class="mt-3.5 flex items-center justify-between">
							<span class="pw-mono text-[11px] font-bold uppercase text-secondary">
								{item.cities[0]?.city.coordinates ?? ''}
							</span>
							<span
								class="pw-mono inline-flex items-center gap-1 text-xs font-bold uppercase text-on-surface group-hover:text-primary"
							>
								{expedition.dict.countries.openCountry}
								<ArrowUpRight
									class="h-4 w-4 transition-transform group-hover:translate-x-0.5"
									aria-hidden="true"
								/>
							</span>
						</div>
					</div>
				</a>
			</div>
		{/each}
	</section>

	<!-- SPECIAL FULL-WIDTH CROSS-BORDER GLOBAL YEN TRACK -->
	{#if globalTrackCard}
		<section data-scroll-band>
			<a
				href="/countries/{globalTrackCard.country.id}"
				onclick={() => audio.tap()}
				class="pw-crop-frame pw-halftone-lime group flex flex-col justify-between gap-6 border-2 border-outline bg-surface-dark p-6 text-on-surface-dark no-underline shadow-[6px_6px_0px_#191919] transition-transform duration-150 hover:-translate-y-1 sm:p-8 lg:flex-row lg:items-center"
			>
				<div class="max-w-2xl">
					<div class="flex flex-wrap items-center gap-2">
						<span class="pw-sticker bg-accent text-on-accent">
							<Globe2 class="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
							{expedition.locale === 'id'
								? 'JALUR KHUSUS // LINTAS NEGARA'
								: 'SPECIAL TRACK // CROSS-BORDER'}
						</span>
						<span class="pw-mono text-xs font-bold uppercase text-outline-subtle">
							06 // {globalTrackCard.country.code} · {globalTrackCard.progress
								.completed}/{globalTrackCard.progress.total}
							{expedition.dict.countries.missionsLabel}
						</span>
					</div>
					<h2 class="pw-display mt-3 text-5xl leading-none text-on-surface-dark sm:text-6xl">
						{loc(globalTrackCard.country.label, expedition.locale).toUpperCase()}
					</h2>
					<p class="mt-2 text-sm leading-relaxed text-outline-subtle">
						{loc(globalTrackCard.country.summary, expedition.locale)}
					</p>
				</div>

				<div class="flex shrink-0 flex-col gap-3 sm:min-w-[240px]">
					<div class="pw-mono flex justify-between text-[11px] uppercase text-accent">
						<span>{expedition.dict.countries.countryProgress}</span>
						<span>{globalTrackCard.progress.pct}%</span>
					</div>
					<div class="h-3 w-full overflow-hidden border-2 border-accent bg-surface-dark">
						<div
							class="h-full w-full origin-left bg-accent transition-transform duration-300"
							style="transform: scaleX({globalTrackCard.progress.pct / 100})"
						></div>
					</div>
					<span class="pw-btn pw-btn-primary mt-1 w-full justify-between text-xs">
						<span>{expedition.dict.countries.openCountry}</span>
						<ArrowUpRight class="h-4 w-4" aria-hidden="true" />
					</span>
				</div>
			</a>
		</section>
	{/if}
</div>
