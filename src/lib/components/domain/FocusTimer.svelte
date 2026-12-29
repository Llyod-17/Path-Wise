<script lang="ts">
	import { audio } from '#lib/stores/audio.svelte';
	import { expedition } from '#lib/stores/expedition.svelte';
	import { Pause, Play, RotateCcw } from 'lucide-svelte';
	import { onDestroy } from 'svelte';

	interface Props {
		defaultMinutes: number;
		missionCode?: string;
		disabled?: boolean;
	}

	let { defaultMinutes, missionCode = 'FOCUS', disabled = false }: Props = $props();

	let remainingSeconds = $state(0);
	let initializedFor = $state(-1);
	let running = $state(false);
	let intervalId: ReturnType<typeof setInterval> | null = null;

	let displaySeconds = $derived(
		initializedFor === defaultMinutes ? remainingSeconds : defaultMinutes * 60
	);
	let totalSeconds = $derived(Math.max(1, defaultMinutes * 60));
	let progressRatio = $derived(Math.min(1, Math.max(0, displaySeconds / totalSeconds)));

	$effect(() => {
		if (initializedFor !== defaultMinutes) {
			stopInterval();
			remainingSeconds = defaultMinutes * 60;
			initializedFor = defaultMinutes;
		}
	});

	function stopInterval() {
		if (intervalId) {
			clearInterval(intervalId);
			intervalId = null;
		}
		running = false;
	}

	function handlePause() {
		audio.tap();
		stopInterval();
	}

	function startTimer() {
		if (disabled || running || remainingSeconds <= 0) return;
		audio.tap();
		running = true;
		intervalId = setInterval(() => {
			if (remainingSeconds <= 1) {
				remainingSeconds = 0;
				stopInterval();
				audio.bell();
			} else {
				remainingSeconds -= 1;
			}
		}, 1000);
	}

	function resetTimer() {
		audio.tap();
		stopInterval();
		remainingSeconds = defaultMinutes * 60;
	}

	onDestroy(() => {
		stopInterval();
	});

	let formatted = $derived.by(() => {
		const mins = Math.floor(displaySeconds / 60);
		const secs = displaySeconds % 60;
		return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
	});
</script>

<!-- 1:1 STITCH DARK FOCUS INSTRUMENT -->
<section class="border-2 border-outline bg-surface-dark p-6 text-on-surface-dark">
	<div class="pw-mono flex items-center justify-between text-xs uppercase">
		<span class="text-accent">03 // FOCUS INSTRUMENT</span>
		<span class="text-outline-subtle">{missionCode} · {defaultMinutes} MIN</span>
	</div>

	<div class="my-6 text-center">
		<div class="pw-display text-7xl text-accent sm:text-8xl" aria-live="off">
			{formatted}
		</div>
		<p class="pw-mono mt-1 text-xs uppercase text-outline-subtle">
			{displaySeconds === 0
				? 'SESSION COMPLETE'
				: running
					? 'SESSION IN PROGRESS'
					: 'READY TO BEGIN SESSION'}
		</p>

		<!-- Live Signal Lime Progress Bar -->
		<div
			class="mt-4 h-2.5 w-full overflow-hidden border border-outline-subtle/60 bg-surface-dark"
			aria-hidden="true"
		>
			<div
				class="h-full w-full origin-left bg-accent transition-transform duration-300"
				style="transform: scaleX({progressRatio})"
			></div>
		</div>
	</div>

	<div class="grid grid-cols-3 gap-2">
		<button
			type="button"
			onclick={startTimer}
			disabled={disabled || running || displaySeconds === 0}
			class="pw-btn pw-btn-primary px-2 text-xs sm:px-3"
		>
			<Play class="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
			START
		</button>
		<button
			type="button"
			onclick={handlePause}
			disabled={disabled || !running}
			class="pw-btn pw-btn-secondary px-2 text-xs sm:px-3"
		>
			<Pause class="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
			PAUSE
		</button>
		<button
			type="button"
			onclick={resetTimer}
			{disabled}
			class="pw-btn border-outline-subtle bg-surface-dark px-2 text-xs text-on-surface-dark hover:bg-accent hover:text-on-accent sm:px-3"
		>
			<RotateCcw class="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
			RESET
		</button>
	</div>

	<p class="mt-4 border-t border-outline-subtle/30 pt-3 text-[11px] text-outline-subtle">
		{expedition.dict.missionDetail.focusTimerNote}
	</p>
</section>
