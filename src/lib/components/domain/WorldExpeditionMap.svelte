<script lang="ts">
	import { loc } from '#lib/i18n';
	import { audio } from '#lib/stores/audio.svelte';
	import { expedition } from '#lib/stores/expedition.svelte';
	import type { GlobalContext } from '#lib/types/domain';
	import { animateSvgPaths } from '#lib/utils/motion';
	import { Check, Lock, MoveHorizontal } from 'lucide-svelte';
	import { onMount, tick } from 'svelte';

	interface Props {
		selectedCityId: GlobalContext['cityId'];
		onSelectCity: (cityId: GlobalContext['cityId']) => void;
	}

	let { selectedCityId, onSelectCity }: Props = $props();
	let svgOverlayEl = $state<SVGSVGElement | null>(null);
	let mapScrollEl = $state<HTMLElement | null>(null);
	let chipStripEl = $state<HTMLElement | null>(null);

	type LabelDir = 'left' | 'right' | 'top' | 'bottom';

	interface MapPinNode {
		num: string;
		cityId: GlobalContext['cityId'];
		labelId: string;
		labelEn: string;
		leftPct: number;
		topPct: number;
		labelDir: LabelDir;
	}

	const pins: MapPinNode[] = [
		{
			num: '01',
			cityId: 'london',
			labelId: 'LONDON',
			labelEn: 'LONDON',
			leftPct: 44,
			topPct: 38,
			labelDir: 'left'
		},
		{
			num: '02',
			cityId: 'manchester',
			labelId: 'MANCHESTER',
			labelEn: 'MANCHESTER',
			leftPct: 41,
			topPct: 27,
			labelDir: 'left'
		},
		{
			num: '03',
			cityId: 'copenhagen',
			labelId: 'KOPENHAGEN',
			labelEn: 'COPENHAGEN',
			leftPct: 53,
			topPct: 31,
			labelDir: 'right'
		},
		{
			num: '04',
			cityId: 'aarhus',
			labelId: 'AARHUS',
			labelEn: 'AARHUS',
			leftPct: 50,
			topPct: 20,
			labelDir: 'top'
		},
		{
			num: '05',
			cityId: 'global',
			labelId: 'GLOBAL YEN',
			labelEn: 'GLOBAL YEN',
			leftPct: 52,
			topPct: 63,
			labelDir: 'bottom'
		},
		{
			num: '06',
			cityId: 'singapore',
			labelId: 'SINGAPURA',
			labelEn: 'SINGAPORE',
			leftPct: 72,
			topPct: 68,
			labelDir: 'bottom'
		},
		{
			num: '07',
			cityId: 'seoul',
			labelId: 'SEOUL',
			labelEn: 'SEOUL',
			leftPct: 73,
			topPct: 38,
			labelDir: 'left'
		},
		{
			num: '08',
			cityId: 'busan',
			labelId: 'BUSAN',
			labelEn: 'BUSAN',
			leftPct: 76,
			topPct: 48,
			labelDir: 'left'
		},
		{
			num: '09',
			cityId: 'tokyo',
			labelId: 'TOKYO',
			labelEn: 'TOKYO',
			leftPct: 87,
			topPct: 45,
			labelDir: 'top'
		},
		{
			num: '10',
			cityId: 'osaka',
			labelId: 'OSAKA',
			labelEn: 'OSAKA',
			leftPct: 83,
			topPct: 55,
			labelDir: 'bottom'
		}
	];

	function pinById(cityId: GlobalContext['cityId']): MapPinNode {
		return pins.find((p) => p.cityId === cityId) ?? pins[0];
	}

	function curvePath(from: MapPinNode, to: MapPinNode, lift = 22): string {
		const x1 = from.leftPct * 10;
		const y1 = from.topPct * 6.4;
		const x2 = to.leftPct * 10;
		const y2 = to.topPct * 6.4;
		const mx = (x1 + x2) / 2;
		const my = (y1 + y2) / 2 - lift;
		return `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`;
	}

	// Sequential intra-country progression routes matching expedition.svelte.ts unlock rules
	const countryPairs: Array<[GlobalContext['cityId'], GlobalContext['cityId']]> = [
		['london', 'manchester'],
		['copenhagen', 'aarhus'],
		['seoul', 'busan'],
		['tokyo', 'osaka']
	];

	// Faint intercontinental YEN network bridges (non-blocking visual links across hubs)
	const networkBridges: Array<[GlobalContext['cityId'], GlobalContext['cityId']]> = [
		['london', 'copenhagen'],
		['copenhagen', 'global'],
		['global', 'singapore'],
		['singapore', 'seoul'],
		['seoul', 'tokyo']
	];

	const bridgePaths = networkBridges.map(([fromId, toId]) => ({
		id: `${fromId}-${toId}`,
		d: curvePath(pinById(fromId), pinById(toId), 30)
	}));

	const countryCorridors = countryPairs.map(([fromId, toId]) => ({
		from: fromId,
		to: toId,
		d: curvePath(pinById(fromId), pinById(toId), 16)
	}));

	function cityStats(cityId: GlobalContext['cityId']) {
		const related = expedition.getCityMissions(cityId);
		const completed = related.filter((m) => Boolean(expedition.state.completions[m.id])).length;
		return {
			total: related.length,
			completed,
			unlocked: expedition.isCityUnlocked(cityId),
			started: completed > 0,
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

	let selectedPin = $derived(enrichedPins.find((p) => p.selected) ?? enrichedPins[0]);

	// Country routes reflect real progression: cleared (Signal Lime), active (Orange dash), locked (muted Ink)
	let liveCountrySegments = $derived(
		countryCorridors.map((seg) => {
			const fromStats = cityStats(seg.from);
			const toStats = cityStats(seg.to);
			const touchesSelected = seg.from === selectedCityId || seg.to === selectedCityId;
			let state: 'cleared' | 'active' | 'locked' = 'locked';
			if (fromStats.allCleared && toStats.allCleared) {
				state = 'cleared';
			} else if (fromStats.allCleared || toStats.unlocked || touchesSelected || fromStats.started) {
				state = 'active';
			}
			return { ...seg, state };
		})
	);

	let clearedNodesCount = $derived(enrichedPins.filter((p) => p.stats.allCleared).length);

	function labelPositionClass(dir: LabelDir): string {
		if (dir === 'left') return 'right-full top-1/2 mr-1.5 -translate-y-1/2';
		if (dir === 'right') return 'left-full top-1/2 ml-1.5 -translate-y-1/2';
		if (dir === 'top') return 'bottom-full left-1/2 mb-1.5 -translate-x-1/2';
		return 'top-full left-1/2 mt-1.5 -translate-x-1/2';
	}

	async function centerSelectedOnMobile(smooth = true) {
		await tick();
		if (mapScrollEl && mapScrollEl.scrollWidth > mapScrollEl.clientWidth + 4) {
			const targetX = (selectedPin.leftPct / 100) * mapScrollEl.scrollWidth;
			const desiredLeft = Math.max(0, targetX - mapScrollEl.clientWidth / 2);
			mapScrollEl.scrollTo({ left: desiredLeft, behavior: smooth ? 'smooth' : 'auto' });
		}
		if (chipStripEl) {
			const activeChip = chipStripEl.querySelector<HTMLElement>('[aria-pressed="true"]');
			activeChip?.scrollIntoView({
				inline: 'center',
				block: 'nearest',
				behavior: smooth ? 'smooth' : 'auto'
			});
		}
	}

	function selectNode(cityId: GlobalContext['cityId']) {
		audio.pin();
		onSelectCity(cityId);
	}

	$effect(() => {
		const _selected = selectedCityId;
		if (_selected && typeof window !== 'undefined') {
			void centerSelectedOnMobile(true);
		}
	});

	onMount(() => {
		void centerSelectedOnMobile(false);
		if (!svgOverlayEl) return;
		const paths = svgOverlayEl.querySelectorAll<SVGPathElement>('[data-route-path]');
		animateSvgPaths(paths, { duration: 0.9, stagger: 0.14, delay: 0.08 });
	});
</script>

<!-- 03 // THE LIVING ATLAS CANVAS (EXPERIMENTAL CARTOGRAPHY + ZERO-OVERLAP MOBILE PAN) -->
<div
	class="pw-crop-frame pw-halftone pw-riso-hover border-2 border-outline bg-surface-card p-3 shadow-[6px_6px_0px_#191919] sm:p-4"
>
	<div
		class="pw-mono flex flex-wrap items-center justify-between gap-2 border-b-2 border-outline bg-surface-card px-2 py-2 text-[11px] font-bold uppercase"
	>
		<span>
			LIVING ATLAS PLATE 01 // {clearedNodesCount}/{pins.length}
			{expedition.locale === 'id' ? 'KOTA TUNTAS' : 'NODES CLEARED'}
		</span>
		<span class="inline-flex items-center gap-1 text-secondary">
			<MoveHorizontal class="h-3.5 w-3.5 sm:hidden" aria-hidden="true" />
			<span class="sm:hidden">
				{expedition.locale === 'id' ? 'GESER PETA & TAP PIN' : 'PAN MAP & TAP PIN'}
			</span>
			<span class="hidden sm:inline">
				{expedition.locale === 'id' ? 'PILIH PIN KOTA' : 'SELECT ANY CHECKPOINT PIN'}
			</span>
		</span>
	</div>

	<!-- Isolated Horizontal Pan Canvas on Mobile (740px inner map keeps all 10 pins 44px+ apart with zero collision) -->
	<div
		bind:this={mapScrollEl}
		class="pw-scroll-strip relative mt-3 overflow-x-auto border-2 border-outline bg-surface sm:overflow-hidden"
	>
		<div class="relative min-w-[740px] sm:min-w-0">
			<img
				src="/images/atlas-journey.png"
				alt="Global expedition atlas map"
				width="1000"
				height="640"
				fetchpriority="high"
				class="block h-auto w-full object-cover"
			/>

			<!-- Progress-Driven Living SVG Route Overlay -->
			<svg
				bind:this={svgOverlayEl}
				viewBox="0 0 1000 640"
				preserveAspectRatio="none"
				aria-hidden="true"
				class="pointer-events-none absolute inset-0 h-full w-full"
			>
				<!-- Subtle Intercontinental YEN Network Arcs -->
				{#each bridgePaths as bridge (bridge.id)}
					<path
						d={bridge.d}
						fill="none"
						stroke="#191919"
						stroke-width="1.6"
						stroke-dasharray="4 8"
						opacity="0.28"
					/>
				{/each}

				<!-- Country Progression Corridors -->
				{#each liveCountrySegments as seg (`${seg.from}-${seg.to}`)}
					{#if seg.state === 'cleared'}
						<path d={seg.d} fill="none" stroke="#191919" stroke-width="8" stroke-linecap="round" />
						<path
							data-route-path
							d={seg.d}
							fill="none"
							stroke="#D8F36A"
							stroke-width="4.5"
							stroke-linecap="round"
						/>
					{:else if seg.state === 'active'}
						<path
							d={seg.d}
							fill="none"
							stroke="#191919"
							stroke-width="6.5"
							stroke-dasharray="9 6"
							opacity="0.65"
						/>
						<path
							data-route-path
							d={seg.d}
							fill="none"
							stroke="#FF5938"
							stroke-width="4"
							stroke-dasharray="9 6"
							stroke-linecap="round"
							class="pw-route-active-dash"
						/>
					{:else}
						<path
							data-route-path
							d={seg.d}
							fill="none"
							stroke="#191919"
							stroke-width="3"
							stroke-dasharray="5 6"
							opacity="0.5"
						/>
					{/if}
				{/each}
			</svg>

			<!-- Anti-Collision Numbered Waypoint Markers + Directional Callout Labels -->
			{#each enrichedPins as pin (pin.cityId)}
				<div
					style="left: {pin.leftPct}%; top: {pin.topPct}%;"
					class="absolute -translate-x-1/2 -translate-y-1/2 {pin.selected
						? 'z-30'
						: 'z-10 hover:z-20'}"
				>
					<button
						type="button"
						onclick={() => selectNode(pin.cityId)}
						aria-pressed={pin.selected}
						aria-label={`${pin.num} ${loc({ id: pin.labelId, en: pin.labelEn }, expedition.locale)} (${pin.stats.completed}/${pin.stats.total})`}
						class="pw-mono relative inline-flex h-11 w-11 items-center justify-center border-2 border-outline text-[11px] font-bold shadow-[2px_2px_0px_#191919] transition-transform lg:h-9 lg:w-9 {pin.selected
							? 'pw-pin-active scale-105 bg-primary text-on-primary'
							: pin.stats.allCleared
								? 'bg-accent text-on-accent'
								: pin.stats.started
									? 'bg-accent text-on-accent'
									: !pin.stats.unlocked
										? 'bg-surface-muted text-on-surface-muted'
										: 'bg-surface-card text-on-surface hover:bg-accent'}"
					>
						{#if pin.stats.allCleared}
							<Check class="h-4 w-4" aria-hidden="true" />
						{:else if !pin.stats.unlocked}
							<Lock class="h-3.5 w-3.5" aria-hidden="true" />
						{:else}
							<span>{pin.num}</span>
						{/if}
					</button>

					<!-- Directional Callout Pill (Visible cleanly inside both 740px mobile pan & desktop canvas) -->
					<button
						type="button"
						tabindex="-1"
						onclick={() => selectNode(pin.cityId)}
						class="pw-mono absolute inline-flex items-center gap-1 border-2 border-outline px-1.5 py-0.5 text-[10px] leading-none font-bold uppercase whitespace-nowrap shadow-[2px_2px_0px_#191919] transition-colors {labelPositionClass(
							pin.labelDir
						)} {pin.selected
							? 'bg-surface-dark text-accent'
							: pin.stats.started
								? 'bg-accent text-on-accent'
								: !pin.stats.unlocked
									? 'bg-surface text-on-surface-muted'
									: 'bg-surface-card text-on-surface hover:bg-accent'}"
					>
						<span>{loc({ id: pin.labelId, en: pin.labelEn }, expedition.locale)}</span>
					</button>
				</div>
			{/each}
		</div>
	</div>

	<!-- Anchored Mobile Active Pin HUD (sits below map frame so it never covers Singapore pin) -->
	<div
		class="pw-mono mt-2 flex items-center justify-between border-2 border-outline bg-surface-dark px-3 py-2 text-[11px] font-bold uppercase text-on-surface-dark sm:hidden"
	>
		<span class="text-accent">
			{selectedPin.num} // {loc(
				{ id: selectedPin.labelId, en: selectedPin.labelEn },
				expedition.locale
			)}
		</span>
		<span>
			{selectedPin.stats.completed}/{selectedPin.stats.total}
			{expedition.dict.common.missions}
		</span>
	</div>

	<!-- Route State Legend + Quick Node Switcher -->
	<div
		class="mt-3 flex flex-wrap items-center justify-between gap-2 border-t-2 border-outline bg-surface-card px-2 pt-3"
	>
		<div class="pw-mono flex flex-wrap items-center gap-3 text-[11px] font-bold uppercase">
			<span class="inline-flex items-center gap-1.5">
				<span class="inline-block h-2.5 w-5 border border-outline bg-accent"></span>
				{expedition.locale === 'id' ? 'RUTE TUNTAS' : 'CLEARED ROUTE'}
			</span>
			<span class="inline-flex items-center gap-1.5">
				<span class="inline-block h-2.5 w-5 border border-outline bg-primary"></span>
				{expedition.locale === 'id' ? 'KORIDOR AKTIF' : 'ACTIVE CORRIDOR'}
			</span>
			<span class="inline-flex items-center gap-1.5 text-on-surface-muted">
				<span class="inline-block h-0.5 w-5 border-t-2 border-dashed border-outline"></span>
				{expedition.locale === 'id' ? 'TERKUNCI' : 'LOCKED'}
			</span>
		</div>

		<span class="pw-mono text-[11px] font-bold uppercase text-secondary">
			{expedition.overallProgressPct}% {expedition.locale === 'id' ? 'TERPETAKAN' : 'MAPPED'}
		</span>
	</div>

	<!-- 1-Row Horizontal Snap Carousel on Mobile, Wrap Grid on Tablet/Desktop -->
	<div
		bind:this={chipStripEl}
		class="pw-scroll-strip mt-3 flex snap-x gap-2 overflow-x-auto bg-surface-card px-1 pb-1 sm:flex-wrap sm:overflow-visible"
	>
		{#each enrichedPins as pin (pin.cityId)}
			<button
				type="button"
				onclick={() => selectNode(pin.cityId)}
				aria-pressed={pin.selected}
				class="pw-mono inline-flex min-h-[44px] shrink-0 snap-start items-center gap-1.5 border-2 border-outline px-3 py-1.5 text-[11px] font-bold uppercase whitespace-nowrap transition-colors {pin.selected
					? 'bg-primary text-on-primary shadow-[2px_2px_0px_#191919]'
					: pin.stats.started
						? 'bg-accent text-on-accent'
						: !pin.stats.unlocked
							? 'border-dashed bg-surface text-on-surface-muted hover:bg-surface-muted'
							: 'bg-surface-card text-on-surface hover:bg-surface-muted'}"
			>
				{#if pin.stats.allCleared}
					<Check class="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
				{:else if !pin.stats.unlocked}
					<Lock class="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
				{/if}
				<span>
					{pin.num}
					{loc({ id: pin.labelId, en: pin.labelEn }, expedition.locale)} ({pin.stats.completed}/{pin
						.stats.total})
				</span>
			</button>
		{/each}
	</div>
</div>
