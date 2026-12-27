<script lang="ts">
	import { expedition } from '#lib/stores/expedition.svelte';
	import { Pause, Play, RotateCcw } from 'lucide-svelte';
	import { onDestroy } from 'svelte';

	interface Props {
		defaultMinutes: number;
		missionCode?: string;
	}

	let { defaultMinutes, missionCode = 'FOCUS' }: Props = $props();

	let remainingSeconds = $state(0);
	let initializedFor = $state(-1);
	let running = $state(false);
	let intervalId: ReturnType<typeof setInterval> | null = null;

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

	function startTimer() {
		if (running || remainingSeconds <= 0) return;
		running = true;
		intervalId = setInterval(() => {
			if (remainingSeconds <= 1) {
				remainingSeconds = 0;
				stopInterval();
			} else {
				remainingSeconds -= 1;
			}
		}, 1000);
	}

	function resetTimer() {
		stopInterval();
		remainingSeconds = defaultMinutes * 60;
	}

	onDestroy(() => {
		stopInterval();
	});

	let formatted = $derived.by(() => {
		const mins = Math.floor(remainingSeconds / 60);
		const secs = remainingSeconds % 60;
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
			{running ? 'SESSION IN PROGRESS' : 'READY TO BEGIN SESSION'}
		</p>
	</div>

	<div class="grid grid-cols-3 gap-2">
		<button
			type="button"
			onclick={startTimer}
			disabled={running || remainingSeconds === 0}
			class="pw-btn pw-btn-primary text-xs"
		>
			<Play class="h-3.5 w-3.5" aria-hidden="true" />
			START
		</button>
		<button
			type="button"
			onclick={stopInterval}
			disabled={!running}
			class="pw-btn pw-btn-secondary text-xs"
		>
			<Pause class="h-3.5 w-3.5" aria-hidden="true" />
			PAUSE
		</button>
		<button
			type="button"
			onclick={resetTimer}
			class="pw-btn border-outline-subtle bg-surface-dark text-xs text-on-surface-dark hover:bg-accent hover:text-on-accent"
		>
			<RotateCcw class="h-3.5 w-3.5" aria-hidden="true" />
			RESET
		</button>
	</div>

	<p class="mt-4 border-t border-outline-subtle/30 pt-3 text-[11px] text-outline-subtle">
		{expedition.dict.missionDetail.focusTimerNote}
	</p>
</section>
