<script lang="ts">
	import FocusTimer from '#lib/components/domain/FocusTimer.svelte';
	import { MISSIONS } from '#lib/data/missions';
	import { loc } from '#lib/i18n';
	import { audio } from '#lib/stores/audio.svelte';
	import { expedition } from '#lib/stores/expedition.svelte';
	import { toasts } from '#lib/stores/toast.svelte';
	import { animateShowcaseHero } from '#lib/utils/motion';
	import { Check, Plus, Trash2 } from 'lucide-svelte';
	import { onMount } from 'svelte';

	interface ScheduleSlot {
		missionId: string;
		checked: boolean;
	}

	const SCHEDULE_KEY = 'pathwise_planner_schedule_v1';

	let rootEl: HTMLElement | null = null;
	let selectedMissionId = $state(
		expedition.recommendedMissions[0]?.mission.id ?? expedition.rankedMissions[0].mission.id
	);
	let addMissionId = $state(MISSIONS[3]?.id ?? MISSIONS[0].id);

	let scheduleSlots = $state<ScheduleSlot[]>(
		expedition.rankedMissions.slice(0, 3).map((m) => ({
			missionId: m.mission.id,
			checked: m.completed
		}))
	);

	let activeFocusMission = $derived(
		expedition.rankedMissions.find((m) => m.mission.id === selectedMissionId) ??
			expedition.rankedMissions[0]
	);

	let plannedSchedule = $derived(
		scheduleSlots
			.map((slot) => {
				const found = expedition.rankedMissions.find((m) => m.mission.id === slot.missionId);
				if (!found) return null;
				return {
					...found,
					isDone: found.completed || slot.checked
				};
			})
			.filter((item): item is NonNullable<typeof item> => item !== null)
	);

	const weekDays = [
		{ day: 'M', mins: '30m', active: true },
		{ day: 'T', mins: '15m', active: true },
		{ day: 'W', mins: '--', active: false },
		{ day: 'T', mins: '--', active: false },
		{ day: 'F', mins: '--', active: false },
		{ day: 'S', mins: '45m', active: true },
		{ day: 'S', mins: '30m', active: true }
	];

	function persistSchedule(slots: ScheduleSlot[]) {
		if (typeof window === 'undefined') return;
		try {
			window.localStorage.setItem(SCHEDULE_KEY, JSON.stringify(slots));
		} catch {
			// Ignore storage errors
		}
	}

	function loadInTimer(id: string, code: string) {
		audio.tap();
		selectedMissionId = id;
		toasts.push(`FOCUS INSTRUMENT LOADED // ${code}`, 'gold');
	}

	function addMissionToSchedule() {
		if (scheduleSlots.some((s) => s.missionId === addMissionId)) {
			audio.error();
			toasts.push(
				expedition.locale === 'id'
					? 'Misi sudah ada di jadwal hari ini.'
					: 'Mission is already in today’s schedule.',
				'info'
			);
			return;
		}
		audio.tap();
		scheduleSlots = [...scheduleSlots, { missionId: addMissionId, checked: false }];
		persistSchedule(scheduleSlots);
		toasts.push(
			expedition.locale === 'id' ? 'Ditambahkan ke jadwal fokus.' : 'Added to field schedule.',
			'gold'
		);
	}

	function toggleSlotDone(missionId: string) {
		scheduleSlots = scheduleSlots.map((slot) => {
			if (slot.missionId !== missionId) return slot;
			const nextChecked = !slot.checked;
			if (nextChecked) audio.correct();
			else audio.tap();
			return { ...slot, checked: nextChecked };
		});
		persistSchedule(scheduleSlots);
	}

	function removeSlot(missionId: string) {
		audio.tap();
		scheduleSlots = scheduleSlots.filter((s) => s.missionId !== missionId);
		persistSchedule(scheduleSlots);
	}

	onMount(() => {
		if (typeof window !== 'undefined') {
			try {
				const raw = window.localStorage.getItem(SCHEDULE_KEY);
				if (raw) {
					const parsed: unknown = JSON.parse(raw);
					if (Array.isArray(parsed) && parsed.length > 0) {
						const valid = parsed.filter(
							(item): item is ScheduleSlot =>
								typeof item === 'object' &&
								item !== null &&
								typeof (item as ScheduleSlot).missionId === 'string' &&
								typeof (item as ScheduleSlot).checked === 'boolean'
						);
						if (valid.length > 0) scheduleSlots = valid;
					}
				}
			} catch {
				// Ignore invalid stored schedule
			}
		}

		if (!rootEl) return;
		const ctx = animateShowcaseHero(rootEl);
		return () => ctx?.revert();
	});
</script>

<svelte:head>
	<title>PathWise — Daily Planner & Focus Station</title>
</svelte:head>

<div class="space-y-8" bind:this={rootEl}>
	<!-- 1:1 STITCH PLANNER HERO -->
	<section
		data-stagger
		class="flex flex-col gap-4 border-b-2 border-outline pb-6 md:flex-row md:items-end md:justify-between"
	>
		<div>
			<span
				class="pw-mono inline-block bg-secondary px-2.5 py-1 text-xs uppercase text-on-secondary"
			>
				01 // DAILY PLANNER & FOCUS INSTRUMENT
			</span>
			<h1 class="pw-display mt-3 text-[52px] leading-[0.92] text-on-surface sm:text-[72px]">
				{#if expedition.locale === 'id'}
					ATUR WAKTU UNTUK<br />
					<span data-hero-highlight class="inline-block bg-surface-dark px-2.5 text-primary">
						PENEMUAN BARUMU.
					</span>
				{:else}
					MAKE ROOM FOR YOUR<br />
					NEXT
					<span data-hero-highlight class="inline-block bg-surface-dark px-2.5 text-primary">
						DISCOVERY.
					</span>
				{/if}
			</h1>
		</div>

		<div class="flex gap-8">
			<div>
				<span class="pw-mono text-[11px] uppercase text-on-surface-muted">AVAILABLE TODAY</span>
				<div class="pw-display text-5xl text-on-surface">
					{expedition.state.profile.availableMinutes} MIN
				</div>
			</div>
			<div>
				<span class="pw-mono text-[11px] uppercase text-on-surface-muted">DAILY STATUS</span>
				<div class="pw-display text-5xl text-secondary">
					{expedition.completedCount} / {expedition.totalMissionsCount}
				</div>
			</div>
		</div>
	</section>

	<!-- 02 // ADAPTIVE DAILY RECOMMENDATION + 03 // FOCUS INSTRUMENT (1:1 STITCH) -->
	<section data-stagger class="grid grid-cols-1 gap-6 lg:grid-cols-12">
		<div
			class="flex flex-col justify-between border-2 border-outline bg-primary-tint p-6 lg:col-span-7"
		>
			<div>
				<div class="flex flex-wrap items-center justify-between gap-2 border-b border-outline pb-3">
					<span class="pw-mono text-xs font-bold uppercase text-on-surface">
						02 // ADAPTIVE DAILY RECOMMENDATION
					</span>
					<span class="pw-mono border border-outline bg-surface-card px-2 py-0.5 text-xs uppercase">
						{activeFocusMission.mission.durationMinutes} MIN · +{activeFocusMission.mission.points} PTS
					</span>
				</div>

				<h2 class="mt-4 text-2xl font-bold text-on-surface">
					{activeFocusMission.mission.code}: {loc(
						activeFocusMission.mission.title,
						expedition.locale
					)}
				</h2>
				<p class="mt-2 text-sm text-on-surface">
					<strong>Why today:</strong>
					{loc(activeFocusMission.score.reason, expedition.locale)}
				</p>
			</div>

			<div
				class="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-outline pt-4"
			>
				<span class="pw-mono text-xs uppercase text-on-surface-muted">
					{loc(activeFocusMission.mission.globalContext.cityLabel, expedition.locale).toUpperCase()} CORRIDOR
				</span>
				<div class="flex gap-2">
					<a
						href="/missions/{activeFocusMission.mission.id}"
						class="pw-btn pw-btn-secondary text-xs"
					>
						OPEN BRIEFING
					</a>
					<button
						type="button"
						onclick={() =>
							loadInTimer(activeFocusMission.mission.id, activeFocusMission.mission.code)}
						class="pw-btn pw-btn-primary text-xs"
					>
						LOAD IN FOCUS TIMER
					</button>
				</div>
			</div>
		</div>

		<div class="lg:col-span-5">
			<FocusTimer
				defaultMinutes={activeFocusMission.mission.durationMinutes}
				missionCode={activeFocusMission.mission.code}
			/>
		</div>
	</section>

	<!-- 04 // TODAY'S FIELD SCHEDULE + 05 // 7-DAY OVERVIEW & 06 // DEADLINES (1:1 STITCH) -->
	<section data-scroll-band class="grid grid-cols-1 gap-6 lg:grid-cols-12">
		<div class="pw-card p-6 lg:col-span-7">
			<div class="flex flex-wrap items-center justify-between gap-2 border-b-2 border-outline pb-3">
				<h2 class="pw-display text-3xl text-on-surface">04 // TODAY'S FIELD SCHEDULE</h2>
				<a href="/explore" class="pw-mono text-xs uppercase text-secondary underline">BROWSE ALL</a>
			</div>

			<!-- Add Mission to Schedule Bar -->
			<div class="mt-4 flex flex-col gap-2 border-2 border-outline bg-surface p-3 sm:flex-row">
				<label for="planner-add-mission" class="sr-only">Select mission to schedule</label>
				<select id="planner-add-mission" bind:value={addMissionId} class="pw-input flex-1 text-xs">
					{#each MISSIONS as m (m.id)}
						<option value={m.id}>
							{m.code} — {loc(m.title, expedition.locale)} ({m.durationMinutes}m)
						</option>
					{/each}
				</select>
				<button
					type="button"
					onclick={addMissionToSchedule}
					class="pw-btn pw-btn-dark shrink-0 text-xs"
				>
					<Plus class="h-3.5 w-3.5" aria-hidden="true" />
					{expedition.locale === 'id' ? 'TAMBAH JADWAL' : 'ADD TO SCHEDULE'}
				</button>
			</div>

			{#if plannedSchedule.length === 0}
				<p
					class="pw-mono mt-4 border border-dashed border-outline p-4 text-center text-xs uppercase"
				>
					{expedition.locale === 'id'
						? 'JADWAL KOSONG — TAMBAHKAN MISI DI ATAS.'
						: 'SCHEDULE EMPTY — ADD A MISSION ABOVE.'}
				</p>
			{:else}
				<div class="mt-3 divide-y divide-outline-subtle">
					{#each plannedSchedule as item, idx (item.mission.id)}
						<div class="flex flex-wrap items-center justify-between gap-3 py-4">
							<div class="min-w-0 flex-1">
								<div class="pw-mono text-xs text-secondary">
									{String(idx + 8).padStart(2, '0')}:30 · {item.mission.durationMinutes} MIN · {item
										.mission.code}
								</div>
								<button
									type="button"
									onclick={() => loadInTimer(item.mission.id, item.mission.code)}
									class="mt-0.5 text-left text-base font-bold text-on-surface hover:text-secondary hover:underline {item.isDone
										? 'line-through opacity-65'
										: ''}"
								>
									{loc(item.mission.title, expedition.locale)}
								</button>
							</div>
							<div class="flex items-center gap-2">
								<button
									type="button"
									onclick={() => toggleSlotDone(item.mission.id)}
									aria-pressed={item.isDone}
									class="pw-mono inline-flex min-h-[34px] items-center gap-1 border-2 border-outline px-2.5 py-0.5 text-xs font-bold uppercase transition-colors {item.isDone
										? 'bg-accent text-on-accent'
										: 'bg-primary-tint text-on-surface hover:bg-accent'}"
								>
									{#if item.isDone}
										<Check class="h-3.5 w-3.5" aria-hidden="true" />
										DONE
									{:else}
										PLANNED
									{/if}
								</button>
								<button
									type="button"
									onclick={() => removeSlot(item.mission.id)}
									aria-label="Remove from schedule"
									class="inline-flex h-[34px] w-[34px] items-center justify-center border-2 border-outline bg-surface-card text-on-surface hover:bg-primary hover:text-on-primary"
								>
									<Trash2 class="h-3.5 w-3.5" aria-hidden="true" />
								</button>
							</div>
						</div>
					{/each}
				</div>
			{/if}
		</div>

		<div class="space-y-6 lg:col-span-5">
			<div class="pw-card p-6">
				<h2 class="pw-display border-b-2 border-outline pb-2 text-3xl text-on-surface">
					05 // 7-DAY OVERVIEW
				</h2>
				<div class="mt-4 grid grid-cols-7 gap-1.5">
					{#each weekDays as d, i (i)}
						<div
							class="pw-mono border border-outline p-2 text-center text-xs {d.active
								? i === 1
									? 'bg-primary-tint font-bold'
									: 'bg-accent font-bold text-on-accent'
								: 'bg-surface text-on-surface-muted'}"
						>
							<div>{d.day}</div>
							<div class="mt-1 text-[10px]">{d.mins}</div>
						</div>
					{/each}
				</div>
			</div>

			<div class="pw-card p-6">
				<h2 class="pw-display border-b-2 border-outline pb-2 text-3xl text-on-surface">
					06 // UPCOMING MILESTONES
				</h2>
				<div class="mt-3 divide-y divide-outline-subtle text-xs">
					<div class="flex items-center justify-between py-2.5">
						<span class="font-bold">IDN Fest Final Submission</span>
						<span class="pw-mono text-on-surface-muted">30 DEC</span>
					</div>
					<div class="flex items-center justify-between py-2.5">
						<span class="font-bold">Finalist Announcement</span>
						<span class="pw-mono text-on-surface-muted">05 JAN</span>
					</div>
				</div>
			</div>
		</div>
	</section>
</div>
