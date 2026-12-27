<script lang="ts">
	import { MISSIONS } from '#lib/data/missions';
	import { loc } from '#lib/i18n';
	import { audio } from '#lib/stores/audio.svelte';
	import { expedition } from '#lib/stores/expedition.svelte';
	import type { GlobalContext } from '#lib/types/domain';
	import { animateSvgPaths } from '#lib/utils/motion';
	import { Check, Lock } from 'lucide-svelte';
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
	const corridorSegments = [
		{ from: 'london' as const, to: 'copenhagen' as const, d: 'M 450 211 Q 485 162 520 166' },
		{ from: 'copenhagen' as const, to: 'global' as const, d: 'M 520 166 Q 552 260 540 358' },
		{ from: 'global' as const, to: 'singapore' as const, d: 'M 540 358 Q 645 435 750 397' },
		{ from: 'singapore' as const, to: 'seoul' as const, d: 'M 750 397 Q 726 318 750 237' },
		{ from: 'seoul' as const, to: 'tokyo' as const, d: 'M 750 237 Q 815 245 870 301' }
	];

	function cityStats(cityId: GlobalContext['cityId']) {
		const related = MISSIONS.filter((m) => m.globalContext.cityId === cityId);
		const completed = related.filter((m) => Boolean(expedition.state.completions[m.id])).length;
		return {
			total: related.length,
			completed,
			unlocked: completed > 0,
			allCleared: related.length > 0 && completed === related.length
		};
	}

	let enrichedPins = $derived(
		pins.map((p) => ({
			...p,
			stats: cityStats(p.cityId),
			selected: selectedCityId === p.cityId
		}))
	);

	// Live progress-reactive route segments: cleared (Lime/Ink), active frontier (Orange marching dash), locked (muted Ink)
	let liveSegments = $derived(
		corridorSegments.map((seg, idx) => {
			const fromUnlocked = cityStats(seg.from).unlocked;
			const toUnlocked = cityStats(seg.to).unlocked;
			const touchesSelected = seg.from === selectedCityId || seg.to === selectedCityId;
			let state: 'cleared' | 'active' | 'locked' = 'locked';
			if (fromUnlocked && toUnlocked) {
				state = 'cleared';
			} else if (
				fromUnlocked ||
				toUnlocked ||
				touchesSelected ||
				(expedition.completedCount === 0 && idx === 4)
			) {
				state = 'active';
			}
			return { ...seg, state };
		})
	);

	let clearedNodesCount = $derived(enrichedPins.filter((p) => p.stats.unlocked).length);

	function selectNode(cityId: GlobalContext['cityId']) {
		audio.pin();
		onSelectCity(cityId);
	}

	onMount(() => {
		if (!svgOverlayEl) return;
		const paths = svgOverlayEl.querySelectorAll<SVGPathElement>('[data-route-path]');
		animateSvgPaths(paths, { duration: 0.95, stagger: 0.14, delay: 0.08 });
	});
</script>

<!-- 03 // THE LIVING ATLAS CANVAS (EXPERIMENTAL CARTOGRAPHY + PROGRESS-DRIVEN ROUTE LINE) -->
<div
	class="pw-crop-frame pw-halftone pw-riso-hover border-2 border-outline bg-surface-card p-3 shadow-[6px_6px_0px_#191919] sm:p-4"
>
	<div
		class="pw-mono flex flex-wrap items-center justify-between gap-2 border-b-2 border-outline bg-surface-card px-2 py-2 text-[11px] font-bold uppercase"
	>
		<span>LIVING ATLAS PLATE 01 // {clearedNodesCount}/06 NODES UNLOCKED</span>
		<span class="text-secondary">SELECT ANY CHECKPOINT PIN</span>
	</div>

	<div class="relative mt-3 overflow-hidden border-2 border-outline bg-surface">
		<img
			src="/images/atlas-journey.png"
			alt="Global expedition atlas map"
			width="1000"
			height="640"
			fetchpriority="high"
			class="h-auto w-full object-cover"
		/>

		<!-- Progress-Driven Living SVG Route Overlay -->
		<svg
			bind:this={svgOverlayEl}
			viewBox="0 0 1000 640"
			preserveAspectRatio="none"
			aria-hidden="true"
			class="pointer-events-none absolute inset-0 h-full w-full"
		>
			{#each liveSegments as seg, idx (idx)}
				{#if seg.state === 'cleared'}
					<!-- Cleared Route: Ink Casing + Bold Signal Lime Core -->
					<path d={seg.d} fill="none" stroke="#191919" stroke-width="7.5" stroke-linecap="round" />
					<path
						data-route-path
						d={seg.d}
						fill="none"
						stroke="#D8F36A"
						stroke-width="4"
						stroke-linecap="round"
					/>
				{:else if seg.state === 'active'}
					<!-- Active Frontier Route: Bold Animated Expedition Orange Marching Ants -->
					<path
						d={seg.d}
						fill="none"
						stroke="#191919"
						stroke-width="6"
						stroke-dasharray="10 7"
						opacity="0.55"
					/>
					<path
						data-route-path
						d={seg.d}
						fill="none"
						stroke="#FF5938"
						stroke-width="4"
						stroke-dasharray="10 7"
						stroke-linecap="round"
						class="pw-route-active-dash"
					/>
				{:else}
					<!-- Uncharted / Locked Route: Subtle Dashed Archival Ink -->
					<path
						data-route-path
						d={seg.d}
						fill="none"
						stroke="#191919"
						stroke-width="2.5"
						stroke-dasharray="6 8"
						opacity="0.4"
					/>
				{/if}
			{/each}
		</svg>

		{#each enrichedPins as pin (pin.cityId)}
			<button
				type="button"
				onclick={() => selectNode(pin.cityId)}
				aria-pressed={pin.selected}
				style="left: {pin.leftPct}%; top: {pin.topPct}%;"
				class="pw-mono absolute inline-flex -translate-x-1/2 -translate-y-1/2 items-center gap-1 border-2 border-outline px-2 py-0.5 text-[10px] font-bold uppercase whitespace-nowrap shadow-[2px_2px_0px_#191919] transition-transform hover:scale-105 sm:text-[11px] {pin.selected
					? 'pw-pin-active z-20 scale-110 bg-primary text-on-primary'
					: pin.stats.unlocked
						? 'z-10 bg-accent text-on-accent'
						: 'z-10 bg-surface-card text-on-surface hover:bg-accent'}"
			>
				{#if pin.stats.unlocked}
					<Check class="h-3 w-3 shrink-0" aria-hidden="true" />
				{:else if !pin.selected}
					<Lock class="h-2.5 w-2.5 shrink-0 opacity-70" aria-hidden="true" />
				{/if}
				<span>{pin.num} {pin.labelEn}</span>
			</button>
		{/each}
	</div>

	<!-- Route State Legend + Quick Node Switcher -->
	<div
		class="mt-3 flex flex-wrap items-center justify-between gap-2 border-t-2 border-outline bg-surface-card px-2 pt-3"
	>
		<div class="pw-mono flex flex-wrap items-center gap-3 text-[10px] font-bold uppercase">
			<span class="inline-flex items-center gap-1.5">
				<span class="inline-block h-2.5 w-5 border border-outline bg-accent"></span>
				CLEARED ROUTE
			</span>
			<span class="inline-flex items-center gap-1.5">
				<span class="inline-block h-2.5 w-5 border border-outline bg-primary"></span>
				ACTIVE FRONTIER
			</span>
			<span class="inline-flex items-center gap-1.5 text-on-surface-muted">
				<span class="inline-block h-0.5 w-5 border-t-2 border-dashed border-outline"></span>
				LOCKED
			</span>
		</div>

		<span class="pw-mono text-[10px] uppercase text-secondary">
			{expedition.overallProgressPct}% CORRIDOR MAPPED
		</span>
	</div>

	<div class="mt-3 flex flex-wrap gap-2 bg-surface-card px-1 pb-1">
		{#each enrichedPins as pin (pin.cityId)}
			<button
				type="button"
				onclick={() => selectNode(pin.cityId)}
				aria-pressed={pin.selected}
				class="pw-mono min-h-[38px] border-2 border-outline px-2.5 py-1 text-[11px] font-bold uppercase transition-colors {pin.selected
					? 'bg-primary text-on-primary shadow-[2px_2px_0px_#191919]'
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
