<script lang="ts">
	import { MISSIONS } from '#lib/data/missions';
	import { loc } from '#lib/i18n';
	import { audio } from '#lib/stores/audio.svelte';
	import { expedition } from '#lib/stores/expedition.svelte';
	import type { GlobalContext } from '#lib/types/domain';
	import { animateSvgPaths } from '#lib/utils/motion';
	import { onMount } from 'svelte';

	interface Props {
		selectedCityId: GlobalContext['cityId'];
		onSelectCity: (cityId: GlobalContext['cityId']) => void;
	}

	let { selectedCityId, onSelectCity }: Props = $props();
	let svgOverlayEl = $state<SVGSVGElement | null>(null);

	interface MapPinNode {
		num: string;
		cityId: GlobalContext['cityId'];
		labelId: string;
		labelEn: string;
		leftPct: number;
		topPct: number;
	}

	const pins: MapPinNode[] = [
		{ num: '01', cityId: 'london', labelId: 'LONDON', labelEn: 'LONDON', leftPct: 45, topPct: 33 },
		{
			num: '02',
			cityId: 'copenhagen',
			labelId: 'COPENHAGEN',
			labelEn: 'COPENHAGEN',
			leftPct: 52,
			topPct: 26
		},
		{
			num: '03',
			cityId: 'global',
			labelId: 'GLOBAL YEN',
			labelEn: 'GLOBAL YEN',
			leftPct: 54,
			topPct: 56
		},
		{
			num: '04',
			cityId: 'singapore',
			labelId: 'SINGAPORE',
			labelEn: 'SINGAPORE',
			leftPct: 75,
			topPct: 62
		},
		{ num: '05', cityId: 'seoul', labelId: 'SEOUL', labelEn: 'SEOUL', leftPct: 75, topPct: 37 },
		{ num: '06', cityId: 'tokyo', labelId: 'TOKYO', labelEn: 'TOKYO', leftPct: 87, topPct: 47 }
	];

	// Exact curved corridor arcs matching pin percentages on 1000x640 atlas plate
	const corridorPaths = [
		'M 450 211 Q 485 162 520 166',
		'M 520 166 Q 552 260 540 358',
		'M 540 358 Q 645 435 750 397',
		'M 750 397 Q 726 318 750 237',
		'M 750 237 Q 815 245 870 301'
	];

	function cityStats(cityId: GlobalContext['cityId']) {
		const related = MISSIONS.filter((m) => m.globalContext.cityId === cityId);
		const completed = related.filter((m) => Boolean(expedition.state.completions[m.id])).length;
		return { total: related.length, completed, unlocked: completed > 0 };
	}

	let enrichedPins = $derived(
		pins.map((p) => ({
			...p,
			stats: cityStats(p.cityId),
			selected: selectedCityId === p.cityId
		}))
	);

	function selectNode(cityId: GlobalContext['cityId']) {
		audio.pin();
		onSelectCity(cityId);
	}

	onMount(() => {
		if (!svgOverlayEl) return;
		const paths = svgOverlayEl.querySelectorAll<SVGPathElement>('[data-route-path]');
		animateSvgPaths(paths, { duration: 0.9, stagger: 0.14, delay: 0.1 });
	});
</script>

<!-- 1:1 STITCH ATLAS PLATE 01 WITH REAL VINTAGE MAP + ANIMATED SVG CORRIDOR + PINS -->
<div class="pw-card p-3 sm:p-4">
	<div
		class="pw-mono flex flex-wrap items-center justify-between gap-2 border-b border-outline pb-2 text-[11px] uppercase"
	>
		<span>ATLAS PLATE 01 // GLOBAL SKILL ROUTE</span>
		<span class="text-secondary">CLICK ANY CHECKPOINT PIN</span>
	</div>

	<div class="relative mt-3 overflow-hidden border-2 border-outline bg-surface">
		<img
			src="/images/atlas-journey.png"
			alt="Global expedition atlas map"
			width="1000"
			height="640"
			class="h-auto w-full object-cover"
		/>

		<!-- Animated SVG Corridor Route Overlay -->
		<svg
			bind:this={svgOverlayEl}
			viewBox="0 0 1000 640"
			preserveAspectRatio="none"
			aria-hidden="true"
			class="pointer-events-none absolute inset-0 h-full w-full"
		>
			{#each corridorPaths as d, idx (idx)}
				<path
					{d}
					fill="none"
					stroke="#191919"
					stroke-width="2.5"
					stroke-dasharray="7 6"
					opacity="0.32"
				/>
				<path
					data-route-path
					{d}
					fill="none"
					stroke={idx % 2 === 0 ? '#FF5938' : '#304FFE'}
					stroke-width="3.5"
					stroke-linecap="round"
				/>
			{/each}
		</svg>

		{#each enrichedPins as pin (pin.cityId)}
			<button
				type="button"
				onclick={() => selectNode(pin.cityId)}
				aria-pressed={pin.selected}
				style="left: {pin.leftPct}%; top: {pin.topPct}%;"
				class="pw-mono absolute -translate-x-1/2 -translate-y-1/2 border-2 border-outline px-2 py-0.5 text-[10px] font-bold uppercase whitespace-nowrap shadow-[2px_2px_0px_#191919] transition-transform hover:scale-105 sm:text-[11px] {pin.selected
					? 'pw-pin-active z-20 scale-105 bg-primary text-on-primary'
					: pin.stats.unlocked
						? 'z-10 bg-accent text-on-accent'
						: 'z-10 bg-surface-card text-on-surface hover:bg-accent'}"
			>
				{pin.num}
				{pin.labelEn}
				{pin.stats.unlocked ? '✓' : ''}
			</button>
		{/each}
	</div>

	<div class="mt-3 flex flex-wrap gap-2">
		{#each enrichedPins as pin (pin.cityId)}
			<button
				type="button"
				onclick={() => selectNode(pin.cityId)}
				aria-pressed={pin.selected}
				class="pw-mono min-h-[36px] border-2 border-outline px-2.5 py-1 text-[11px] font-bold uppercase transition-colors {pin.selected
					? 'bg-primary text-on-primary'
					: pin.stats.unlocked
						? 'bg-accent text-on-accent'
						: 'bg-surface text-on-surface hover:bg-surface-muted'}"
			>
				{pin.num}
				{loc({ id: pin.labelId, en: pin.labelEn }, expedition.locale)} ({pin.stats.completed}/{pin
					.stats.total})
			</button>
		{/each}
	</div>
</div>
