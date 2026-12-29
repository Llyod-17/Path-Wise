<script lang="ts">
	import FocusTimer from '#lib/components/domain/FocusTimer.svelte';
	import { MISSIONS } from '#lib/data/missions';
	import { loc } from '#lib/i18n';
	import { audio } from '#lib/stores/audio.svelte';
	import { expedition } from '#lib/stores/expedition.svelte';
	import { toasts } from '#lib/stores/toast.svelte';
	import { animateShowcaseHero } from '#lib/utils/motion';
	import { Check, Lock, Plus, Trash2 } from 'lucide-svelte';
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

	let unlockedOptions = $derived(MISSIONS.filter((m) => expedition.isMissionUnlocked(m.id)));
	let lockedOptions = $derived(MISSIONS.filter((m) => !expedition.isMissionUnlocked(m.id)));

	let addMissionId = $state(
		expedition.recommendedMissions[3]?.mission.id ??
			expedition.recommendedMissions[0]?.mission.id ??
			MISSIONS[0].id
	);

	let scheduleSlots = $state<ScheduleSlot[]>(
		(expedition.recommendedMissions.length > 0
			? expedition.recommendedMissions
			: expedition.rankedMissions
		)
			.slice(0, 3)
			.map((m) => ({
				missionId: m.mission.id,
				checked: m.completed
			}))
	);

	let activeFocusMission = $derived(
		expedition.rankedMissions.find((m) => m.mission.id === selectedMissionId) ??
			expedition.recommendedMissions[0] ??
			expedition.rankedMissions[0]
	);

	let plannedSchedule = $derived(
		scheduleSlots
			.map((slot) => {
				const found = expedition.rankedMissions.find((m) => m.mission.id === slot.missionId);
				if (!found) return null;
				return {
					...found,
					unlocked: expedition.isMissionUnlocked(found.mission.id),
					isDone: found.completed || slot.checked
				};
			})
			.filter((item): item is NonNullable<typeof item> => item !== null)
	);

	// Live 7-day focus overview derived from actual mission completions + today's available window
	let weekDays = $derived.by(() => {
		const labels =
			expedition.locale === 'id'
				? ['SEN', 'SEL', 'RAB', 'KAM', 'JUM', 'SAB', 'MIN']
				: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
		const now = new Date();
		const jsDay = now.getDay(); // 0=Sun..6=Sat
		const todayIdx = jsDay === 0 ? 6 : jsDay - 1; // 0=Mon..6=Sun

		// Tally actual completed mission durations by day of week (last 7 days)
		const weekAgoMs = now.getTime() - 7 * 24 * 60 * 60 * 1000;
		const completedMinsByDay = [0, 0, 0, 0, 0, 0, 0];
		for (const item of expedition.completionsList) {
			const ts = new Date(item.completedAt).getTime();
			if (Number.isNaN(ts) || ts < weekAgoMs) continue;
			const d = new Date(ts).getDay();
			const idx = d === 0 ? 6 : d - 1;
			const mission = MISSIONS.find((m) => m.id === item.missionId);
			completedMinsByDay[idx] += mission?.durationMinutes ?? 30;
		}

		const plannedTodayMins = plannedSchedule.reduce((sum, s) => sum + s.mission.durationMinutes, 0);

		return labels.map((day, idx) => {
			const isToday = idx === todayIdx;
			const doneMins = completedMinsByDay[idx];
			const targetMins = isToday
				? Math.max(
						doneMins,
						Math.min(
							expedition.state.profile.availableMinutes,
							plannedTodayMins || expedition.state.profile.availableMinutes
						)
					)
				: doneMins;
			return {
				day,
				isToday,
				doneMins,
				minsLabel: targetMins > 0 ? `${targetMins}m` : '--',
				active: isToday || doneMins > 0
			};
		});
	});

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
		const isUnlocked = expedition.isMissionUnlocked(addMissionId);
		audio.tap();
		scheduleSlots = [...scheduleSlots, { missionId: addMissionId, checked: false }];
		persistSchedule(scheduleSlots);
		toasts.push(
			isUnlocked
				? expedition.locale === 'id'
					? 'Ditambahkan ke jadwal fokus.'
					: 'Added to field schedule.'
				: expedition.locale === 'id'
					? 'Ditambahkan sebagai pratinjau (misi masih terkunci).'
					: 'Added as preview slot (mission is currently locked).',
			isUnlocked ? 'gold' : 'info'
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
	<title>PathWise | Daily Planner & Focus Station</title>
</svelte:head>

<div class="space-y-8" bind:this={rootEl}>
	<!-- 06 // FOCUS STATION HERO -->
	<section
		data-stagger
		class="relative flex flex-col gap-4 border-b-2 border-outline pb-7 md:flex-row md:items-end md:justify-between"
	>
		<span
			aria-hidden="true"
			class="pw-watermark pointer-events-none absolute -top-6 right-20 z-0 hidden lg:block"
		>
			06
		</span>

		<div class="relative z-10">
			<span data-sticker class="pw-sticker bg-surface-dark text-accent"> FOCUS STATION // 06 </span>
			<h1 class="pw-display-xl mt-3 text-on-surface">
				{#if expedition.locale === 'id'}
					ATUR WAKTU UNTUK<br />
					<span
						data-hero-highlight
						class="inline-block border-2 border-outline bg-surface-dark px-3 text-primary shadow-[5px_5px_0px_#FF5938]"
					>
						PENEMUAN BARUMU.
					</span>
				{:else}
					MAKE ROOM FOR YOUR<br />
					NEXT
					<span
						data-hero-highlight
						class="inline-block border-2 border-outline bg-surface-dark px-3 text-primary shadow-[5px_5px_0px_#FF5938]"
					>
						DISCOVERY.
					</span>
				{/if}
			</h1>
		</div>

		<div class="relative z-10 flex gap-8">
			<div class="border-l-2 border-outline pl-4">
				<span class="pw-mono text-[11px] uppercase text-on-surface-muted">
					{expedition.locale === 'id' ? 'WAKTU HARI INI' : 'AVAILABLE TODAY'}
				</span>
				<div class="pw-display text-6xl leading-none text-on-surface">
					{expedition.state.profile.availableMinutes} MIN
				</div>
			</div>
			<div class="border-l-2 border-outline pl-4">
				<span class="pw-mono text-[11px] uppercase text-on-surface-muted">
					{expedition.locale === 'id' ? 'STATUS HARIAN' : 'DAILY STATUS'}
				</span>
				<div class="pw-display text-6xl leading-none text-secondary">
					{expedition.completedCount} / {expedition.totalMissionsCount}
				</div>
			</div>
		</div>
	</section>

	<!-- 02 // ADAPTIVE FOCUS TICKET + 03 // FOCUS INSTRUMENT -->
	<section data-stagger class="grid grid-cols-1 gap-6 lg:grid-cols-12">
		<div
			class="pw-crop-frame pw-card-shadow flex flex-col justify-between overflow-hidden lg:col-span-7"
		>
			<div>
				<div
					class="pw-halftone flex flex-wrap items-center justify-between gap-2 border-b-2 border-outline bg-surface px-6 py-3"
				>
					<span class="pw-mono text-xs font-bold uppercase text-on-surface">
						02 // {expedition.locale === 'id' ? 'TIKET FOKUS ADAPTIF' : 'ADAPTIVE FOCUS TICKET'}
					</span>
					<span class="pw-sticker pw-sticker-right bg-accent text-on-accent">
						{activeFocusMission.mission.durationMinutes} MIN · +{activeFocusMission.mission.points}
						PTS
					</span>
				</div>

				<div class="p-6">
					<span class="pw-mono text-xs font-bold uppercase text-secondary">
						{activeFocusMission.mission.code} // {loc(
							activeFocusMission.mission.globalContext.cityLabel,
							expedition.locale
						).toUpperCase()}
					</span>
					<h2 class="pw-display mt-1 text-4xl leading-none text-on-surface sm:text-5xl">
						{loc(activeFocusMission.mission.title, expedition.locale).toUpperCase()}
					</h2>
					<p class="mt-3 text-sm text-on-surface-muted">
						<strong class="text-on-surface">
							{expedition.locale === 'id' ? 'Alasan hari ini:' : 'Why today:'}
						</strong>
						{loc(activeFocusMission.score.reason, expedition.locale)}
					</p>
				</div>
			</div>

			<div
				class="pw-ticket-perforation flex flex-wrap items-center justify-between gap-3 bg-surface-card px-6 py-4"
			>
				<div class="flex items-center gap-3">
					<div class="pw-barcode hidden h-8 w-14 sm:block" aria-hidden="true"></div>
					<span class="pw-mono text-xs uppercase text-on-surface-muted">
						{activeFocusMission.mission.globalContext.coordinates}
					</span>
				</div>
				<div class="flex gap-2">
					<a
						href="/missions/{activeFocusMission.mission.id}"
						class="pw-btn pw-btn-secondary text-xs"
					>
						{expedition.locale === 'id' ? 'BUKA BRIEFING' : 'OPEN BRIEFING'}
					</a>
					<button
						type="button"
						onclick={() =>
							loadInTimer(activeFocusMission.mission.id, activeFocusMission.mission.code)}
						class="pw-btn pw-btn-primary text-xs"
					>
						{expedition.locale === 'id' ? 'MUAT DI TIMER' : 'LOAD IN TIMER'}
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

	<!-- 04 // TODAY'S FIELD SCHEDULE + 05 // 7-DAY OVERVIEW & 06 // MILESTONES -->
	<section data-scroll-band class="grid grid-cols-1 gap-6 lg:grid-cols-12">
		<div class="pw-card p-6 lg:col-span-7">
			<div class="flex flex-wrap items-center justify-between gap-2 border-b-2 border-outline pb-3">
				<h2 class="pw-display text-3xl text-on-surface">
					04 // {expedition.locale === 'id' ? 'JADWAL FOKUS HARI INI' : "TODAY'S FIELD SCHEDULE"}
				</h2>
				<a
					href="/explore"
					class="pw-mono inline-flex min-h-[44px] items-center text-xs uppercase text-secondary underline"
				>
					{expedition.locale === 'id' ? 'LIHAT SEMUA' : 'BROWSE ALL'}
				</a>
			</div>

			<!-- Add Mission to Schedule Bar (Grouped by Unlocked vs Locked) -->
			<div class="mt-4 flex flex-col gap-2 border-2 border-outline bg-surface p-3 sm:flex-row">
				<label for="planner-add-mission" class="sr-only">
					{expedition.locale === 'id'
						? 'Pilih misi untuk dijadwalkan'
						: 'Select mission to schedule'}
				</label>
				<select id="planner-add-mission" bind:value={addMissionId} class="pw-input flex-1">
					<optgroup
						label={expedition.locale === 'id'
							? `Misi Terbuka (${unlockedOptions.length})`
							: `Unlocked Missions (${unlockedOptions.length})`}
					>
						{#each unlockedOptions as m (m.id)}
							<option value={m.id}>
								{m.code}: {loc(m.title, expedition.locale)} ({m.durationMinutes}m)
							</option>
						{/each}
					</optgroup>
					{#if lockedOptions.length > 0}
						<optgroup
							label={expedition.locale === 'id'
								? `Terkunci / Mode Preview (${lockedOptions.length})`
								: `Locked / Preview Only (${lockedOptions.length})`}
						>
							{#each lockedOptions as m (m.id)}
								<option value={m.id}>
									[LOCKED] {m.code}: {loc(m.title, expedition.locale)} ({m.durationMinutes}m)
								</option>
							{/each}
						</optgroup>
					{/if}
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
						? 'JADWAL KOSONG. TAMBAHKAN MISI DI ATAS.'
						: 'SCHEDULE EMPTY. ADD A MISSION ABOVE.'}
				</p>
			{:else}
				<div class="mt-3 divide-y divide-outline-subtle">
					{#each plannedSchedule as item, idx (item.mission.id)}
						<div class="flex flex-wrap items-center justify-between gap-3 py-4">
							<div class="min-w-0 flex-1">
								<div class="pw-mono flex flex-wrap items-center gap-2 text-xs text-secondary">
									<span>
										{String(idx + 8).padStart(2, '0')}:30 · {item.mission.durationMinutes} MIN · {item
											.mission.code}
									</span>
									{#if !item.unlocked}
										<span
											class="inline-flex items-center gap-1 border border-outline bg-surface-muted px-1.5 py-0.5 text-[10px] font-bold uppercase text-on-surface-muted"
										>
											<Lock class="h-2.5 w-2.5" aria-hidden="true" />
											{expedition.locale === 'id' ? 'PREVIEW' : 'LOCKED'}
										</span>
									{/if}
								</div>
								<button
									type="button"
									onclick={() => loadInTimer(item.mission.id, item.mission.code)}
									class="mt-0.5 inline-flex min-h-[44px] items-center py-1 text-left text-base font-bold text-on-surface hover:text-secondary hover:underline {item.isDone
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
									class="pw-mono inline-flex min-h-[44px] items-center gap-1 border-2 border-outline px-3 py-1 text-xs font-bold uppercase transition-colors {item.isDone
										? 'bg-accent text-on-accent'
										: 'bg-primary-tint text-on-surface hover:bg-accent'}"
								>
									{#if item.isDone}
										<Check class="h-3.5 w-3.5" aria-hidden="true" />
										{expedition.locale === 'id' ? 'SELESAI' : 'DONE'}
									{:else}
										{expedition.locale === 'id' ? 'TERJADWAL' : 'PLANNED'}
									{/if}
								</button>
								<button
									type="button"
									onclick={() => removeSlot(item.mission.id)}
									aria-label={expedition.locale === 'id'
										? 'Hapus dari jadwal'
										: 'Remove from schedule'}
									class="inline-flex h-[44px] w-[44px] items-center justify-center border-2 border-outline bg-surface-card text-on-surface hover:bg-primary hover:text-on-primary"
								>
									<Trash2 class="h-4 w-4" aria-hidden="true" />
								</button>
							</div>
						</div>
					{/each}
				</div>
			{/if}
		</div>

		<div class="space-y-6 lg:col-span-5">
			<div class="pw-card p-6">
				<div class="flex items-baseline justify-between gap-2 border-b-2 border-outline pb-2">
					<h2 class="pw-display text-3xl text-on-surface">
						05 // {expedition.locale === 'id' ? 'RINGKASAN 7 HARI' : '7-DAY OVERVIEW'}
					</h2>
					<span class="pw-mono text-[10px] font-bold uppercase text-secondary">
						{expedition.locale === 'id' ? 'DATA LIVE' : 'LIVE LOG'}
					</span>
				</div>
				<div class="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-7 sm:gap-1.5">
					{#each weekDays as d, i (i)}
						<div
							class="pw-mono border-2 px-1.5 py-2 text-center text-xs {d.isToday
								? 'border-outline bg-primary font-bold text-on-primary shadow-[2px_2px_0px_#191919]'
								: d.doneMins > 0
									? 'border-outline bg-accent font-bold text-on-accent'
									: 'border-outline-subtle bg-surface text-on-surface-muted'}"
						>
							<div class="text-[11px]">{d.day}</div>
							<div class="mt-1 text-[11px]">{d.minsLabel}</div>
						</div>
					{/each}
				</div>
				<p class="pw-mono mt-3 text-[11px] uppercase text-on-surface-muted">
					{expedition.locale === 'id'
						? `Hari ini disorot Oranye (${expedition.state.profile.availableMinutes}m target) · Lime = misi selesai minggu ini.`
						: `Today highlighted Orange (${expedition.state.profile.availableMinutes}m target) · Lime = completed minutes this week.`}
				</p>
			</div>

			<div class="pw-card p-6">
				<h2 class="pw-display border-b-2 border-outline pb-2 text-3xl text-on-surface">
					06 // {expedition.locale === 'id' ? 'TONGGAK WAKTU' : 'UPCOMING MILESTONES'}
				</h2>
				<div class="mt-3 divide-y divide-outline-subtle text-xs">
					<div class="flex items-center justify-between py-2.5">
						<span class="font-bold">IDN Fest Final Submission</span>
						<span class="pw-mono text-on-surface-muted">30 DEC</span>
					</div>
					<div class="flex items-center justify-between py-2.5">
						<span class="font-bold">
							{expedition.locale === 'id' ? 'Pengumuman Finalis' : 'Finalist Announcement'}
						</span>
						<span class="pw-mono text-on-surface-muted">05 JAN</span>
					</div>
				</div>
			</div>
		</div>
	</section>
</div>
