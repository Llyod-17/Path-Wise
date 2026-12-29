<script lang="ts">
	import { getMissionById } from '#lib/data/missions';
	import { loc } from '#lib/i18n';
	import { audio } from '#lib/stores/audio.svelte';
	import { expedition } from '#lib/stores/expedition.svelte';
	import { toasts } from '#lib/stores/toast.svelte';
	import { animateShowcaseHero } from '#lib/utils/motion';
	import { Check, Copy, LogOut } from 'lucide-svelte';
	import { onMount } from 'svelte';
	import { flip } from 'svelte/animate';

	let rootEl: HTMLElement | null = null;
	let joinCode = $state('');
	let codeError = $state('');
	let copiedCode = $state('');

	let communityDispatches = $derived.by(() => {
		const userDispatches = expedition.completionsList.slice(0, 3).map((comp) => {
			const mission = getMissionById(comp.missionId);
			return {
				id: `user-${comp.missionId}`,
				author: expedition.state.profile.displayName || 'Explorer',
				missionTitle: mission ? loc(mission.title, expedition.locale) : comp.missionId,
				points: comp.pointsAwarded,
				isCurrentUser: true
			};
		});

		const seedDispatches = [
			{
				id: 'seed-1',
				author: 'Tariq Rahman',
				missionTitle:
					expedition.locale === 'id'
						? 'Bangun Halaman Profil Pertamamu'
						: 'Build Your First Profile',
				points: 100,
				isCurrentUser: false
			},
			{
				id: 'seed-2',
				author: 'Alya Putri',
				missionTitle:
					expedition.locale === 'id' ? 'Kartu Pertukaran Budaya' : 'Culture Exchange Card',
				points: 150,
				isCurrentUser: false
			},
			{
				id: 'seed-3',
				author: 'Salsabila N.',
				missionTitle: expedition.locale === 'id' ? 'Aksi Hijau Kecil' : 'Small Green Action',
				points: 100,
				isCurrentUser: false
			}
		];

		return [...userDispatches, ...seedDispatches].slice(0, 3);
	});

	function handleJoinCode(e: SubmitEvent) {
		e.preventDefault();
		codeError = '';
		const joined = expedition.joinTeamByCode(joinCode);
		if (joined) {
			audio.correct();
			toasts.push(`JOINED ${joined.name.toUpperCase()}`, 'gold');
			joinCode = '';
		} else {
			audio.error();
			codeError = expedition.dict.teams.codeNotFound;
		}
	}

	function handleJoinTeam(teamId: string, name: string) {
		audio.correct();
		expedition.joinTeamById(teamId);
		toasts.push(`JOINED ${name.toUpperCase()}`, 'gold');
	}

	async function copyTeamCode(code: string) {
		audio.tap();
		try {
			await navigator.clipboard.writeText(code);
			copiedCode = code;
			toasts.push(`CODE COPIED // ${code}`, 'success');
			setTimeout(() => (copiedCode = ''), 2000);
		} catch {
			// Ignore clipboard failure
		}
	}

	onMount(() => {
		if (!rootEl) return;
		const ctx = animateShowcaseHero(rootEl);
		return () => ctx?.revert();
	});
</script>

<svelte:head>
	<title>PathWise | Teams & Leaderboard</title>
</svelte:head>

<div class="space-y-8" bind:this={rootEl}>
	<!-- 05 // TEAMS HERO -->
	<section
		data-stagger
		class="relative flex flex-col gap-4 border-b-2 border-outline pb-7 md:flex-row md:items-end md:justify-between"
	>
		<span
			aria-hidden="true"
			class="pw-watermark pointer-events-none absolute -top-6 right-20 z-0 hidden lg:block"
		>
			05
		</span>

		<div class="relative z-10">
			<span data-sticker class="pw-sticker bg-surface-dark text-accent">
				YEN CREW STANDINGS // 05
			</span>
			<h1 class="pw-display-xl mt-3 text-on-surface">
				{#if expedition.locale === 'id'}
					TAK ADA PENJELAJAH YANG MELANGKAH
					<span
						data-hero-highlight
						class="inline-block border-2 border-outline bg-surface-dark px-3 text-primary shadow-[5px_5px_0px_#FF5938]"
					>
						SENDIRI.
					</span>
				{:else}
					NO EXPLORER MOVES
					<span
						data-hero-highlight
						class="inline-block border-2 border-outline bg-surface-dark px-3 text-primary shadow-[5px_5px_0px_#FF5938]"
					>
						ALONE.
					</span>
				{/if}
			</h1>
			<p class="mt-2 text-sm font-bold text-on-surface-muted">
				{expedition.locale === 'id'
					? 'Bangun bersama. Belajar bersama. Tinggalkan dampak.'
					: 'Build together. Learn together. Leave a mark.'}
			</p>
		</div>

		<div class="pw-mono relative z-10 border-l-2 border-outline pl-4 text-xs uppercase">
			<div class="text-on-surface-muted">COMPETITION PERIOD</div>
			<div class="font-bold text-on-surface">IDN FEST 2026 // CYCLE Q4</div>
			<div class="font-bold text-secondary">
				YOUR CREW RANK: {expedition.activeTeam ? `#0${expedition.activeTeam.rank}` : 'UNASSIGNED'}
			</div>
		</div>
	</section>

	<!-- MY CREW + DIRECTORY -->
	<section class="grid grid-cols-1 gap-6 lg:grid-cols-12">
		<div class="space-y-5 lg:col-span-5">
			{#if expedition.activeTeam}
				<div class="pw-crop-frame pw-card-shadow p-6">
					<div class="flex items-start justify-between border-b-2 border-outline pb-3">
						<div>
							<span
								class="pw-mono border border-outline bg-accent px-2 py-0.5 text-[11px] font-bold uppercase text-on-accent"
							>
								MY CREW // {expedition.activeTeam.code}
							</span>
							<h2 class="pw-display mt-2 text-4xl text-on-surface">
								{expedition.activeTeam.name.toUpperCase()}
							</h2>
						</div>
						<span class="pw-display text-5xl leading-none text-secondary">
							#0{expedition.activeTeam.rank}
						</span>
					</div>

					<div class="mt-4 grid grid-cols-2 gap-4 border-b border-outline-subtle pb-4">
						<div>
							<div class="pw-mono text-[10px] uppercase text-on-surface-muted">TEAM PTS</div>
							<div class="pw-display text-4xl text-on-surface">
								{expedition.activeTeam.totalPoints}
							</div>
						</div>
						<div>
							<div class="pw-mono text-[10px] uppercase text-on-surface-muted">TOTAL MISSIONS</div>
							<div class="pw-display text-4xl text-secondary">
								{expedition.activeTeam.totalMissions}
							</div>
						</div>
					</div>

					<div class="mt-3 divide-y divide-outline-subtle">
						{#each expedition.activeTeam.members as member (member.id)}
							<div
								class="flex items-center justify-between gap-2 px-2 py-2.5 text-xs {member.isCurrentUser
									? 'bg-accent font-bold text-on-accent'
									: ''}"
							>
								<span class="truncate">
									{member.name}
									{#if member.isCurrentUser}(You){/if}
								</span>
								<span class="pw-mono shrink-0">{member.points} PTS</span>
							</div>
						{/each}
					</div>

					<div class="mt-4 flex flex-col gap-2 sm:flex-row">
						<button
							type="button"
							onclick={() => copyTeamCode(expedition.activeTeam!.code)}
							class="pw-btn pw-btn-primary flex-1 text-xs"
						>
							{#if copiedCode === expedition.activeTeam.code}
								<Check class="h-3.5 w-3.5" aria-hidden="true" />
								COPIED
							{:else}
								<Copy class="h-3.5 w-3.5" aria-hidden="true" />
								COPY CODE
							{/if}
						</button>
						<button
							type="button"
							onclick={() => {
								audio.tap();
								expedition.leaveTeam();
							}}
							class="pw-btn pw-btn-secondary text-xs"
						>
							<LogOut class="h-3.5 w-3.5" aria-hidden="true" />
							LEAVE
						</button>
					</div>
				</div>
			{/if}

			<div class="pw-card p-5">
				<span class="pw-mono text-xs font-bold uppercase text-on-surface">
					JOIN WITH CREW CODE
				</span>
				<form onsubmit={handleJoinCode} class="mt-3 flex gap-2">
					<label for="crew-code" class="sr-only">Crew code</label>
					<input
						id="crew-code"
						type="text"
						bind:value={joinCode}
						placeholder="YEN-MERIDIAN"
						class="pw-input pw-mono uppercase"
					/>
					<button type="submit" class="pw-btn pw-btn-primary shrink-0 text-xs">JOIN</button>
				</form>
				{#if codeError}
					<p
						class="mt-2 border border-error bg-error px-2.5 py-1.5 text-xs font-bold text-on-error"
						role="alert"
					>
						{codeError}
					</p>
				{/if}
			</div>
		</div>

		<div class="space-y-4 lg:col-span-7">
			<div class="flex items-end justify-between border-b-2 border-outline pb-2">
				<h2 class="pw-display text-4xl text-on-surface">02 // AVAILABLE YEN CREWS</h2>
				<span class="pw-mono text-xs uppercase text-on-surface-muted">
					COLLABORATIVE OBJECTIVES
				</span>
			</div>

			<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
				{#each expedition.teamsWithLiveScores as team (team.id)}
					<div class="pw-ticket-wrap">
						<div class="pw-ticket-surface pw-card flex h-full flex-col justify-between p-5">
							<div>
								<div class="flex items-center justify-between gap-2">
									<span class="pw-mono text-xs font-bold uppercase text-secondary">
										{team.code}
									</span>
									<span
										class="pw-mono border border-outline bg-accent px-2 py-0.5 text-[11px] font-bold text-on-accent"
									>
										{team.totalPoints} PTS
									</span>
								</div>
								<h3 class="mt-2 text-lg font-bold text-on-surface">{team.name}</h3>
								<p class="mt-1 text-xs text-on-surface-muted">
									{loc(team.motto, expedition.locale)}
								</p>
							</div>

							<div
								class="mt-4 flex items-center justify-between border-t border-outline-subtle pt-3"
							>
								<span class="pw-mono text-[11px] uppercase text-on-surface-muted">
									{team.members.length} MEMBERS
								</span>
								<button
									type="button"
									onclick={() => handleJoinTeam(team.id, team.name)}
									disabled={team.hasCurrentUser}
									class="pw-btn min-h-[44px] px-3.5 py-1.5 text-xs {team.hasCurrentUser
										? 'pw-btn-lime'
										: 'pw-btn-primary'}"
								>
									{team.hasCurrentUser
										? expedition.locale === 'id'
											? 'KRU AKTIF'
											: 'ACTIVE CREW'
										: expedition.locale === 'id'
											? 'GABUNG KRU'
											: 'JOIN CREW'}
								</button>
							</div>
						</div>
					</div>
				{/each}
			</div>
		</div>
	</section>

	<!-- 03 // GLOBAL LEADERBOARD (1:1 STITCH + ANIMATE:FLIP) -->
	<section data-scroll-band class="pw-card p-6">
		<div class="flex flex-wrap items-end justify-between gap-2 border-b-2 border-outline pb-3">
			<div>
				<span class="pw-mono text-xs uppercase text-secondary">03 // SEASON 04 STANDINGS</span>
				<h2 class="pw-display mt-0.5 text-4xl text-on-surface">GLOBAL LEADERBOARD</h2>
			</div>
			<span
				class="pw-mono border border-outline bg-accent px-2.5 py-1 text-xs font-bold uppercase text-on-accent"
			>
				LIVE VALID POINTS
			</span>
		</div>

		<div class="mt-4 divide-y divide-outline-subtle">
			<div
				class="pw-mono hidden grid-cols-12 pb-2 text-[11px] uppercase text-on-surface-muted sm:grid"
			>
				<span class="col-span-2">RANK</span>
				<span class="col-span-5">CREW / CODE</span>
				<span class="col-span-2 text-right">MISSIONS</span>
				<span class="col-span-3 text-right">TOTAL PTS</span>
			</div>

			{#each expedition.teamsWithLiveScores as team (team.id)}
				<div
					animate:flip={{ duration: 320 }}
					class="flex items-center justify-between gap-3 px-2 py-3.5 text-sm sm:grid sm:grid-cols-12 {team.hasCurrentUser
						? 'bg-accent font-bold text-on-accent'
						: ''}"
				>
					<div class="flex min-w-0 items-center gap-3 sm:col-span-7 sm:grid sm:grid-cols-7">
						<span class="pw-display shrink-0 text-3xl leading-none sm:col-span-2">
							#0{team.rank}
						</span>
						<div class="min-w-0 sm:col-span-5">
							<div class="truncate font-bold">
								{team.name}
								{#if team.hasCurrentUser}
									(You)
								{/if}
							</div>
							<div class="pw-mono truncate text-[11px] uppercase opacity-75">
								{team.code} · {team.region}
							</div>
						</div>
					</div>
					<span class="pw-mono hidden text-right sm:col-span-2 sm:block">
						{team.totalMissions}
					</span>
					<div class="pw-mono shrink-0 text-right sm:col-span-3">
						<div class="font-bold whitespace-nowrap">{team.totalPoints} PTS</div>
						<div class="text-[11px] uppercase opacity-75 sm:hidden">
							{team.totalMissions}
							{expedition.dict.common.missions}
						</div>
					</div>
				</div>
			{/each}
		</div>
	</section>

	<!-- 04 // RECENT COMMUNITY DISPATCHES DARK BAND (LIVE USER + YEN NETWORK) -->
	<section class="border-2 border-outline bg-surface-dark p-6 text-on-surface-dark">
		<h2 class="pw-display border-b border-outline-subtle/30 pb-3 text-4xl text-on-surface-dark">
			04 // {expedition.locale === 'id' ? 'KABAR KOMUNITAS TERBARU' : 'RECENT COMMUNITY DISPATCHES'}
		</h2>
		<div class="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
			{#each communityDispatches as dispatch (dispatch.id)}
				<div
					class="border p-4 {dispatch.isCurrentUser
						? 'border-accent bg-accent/10'
						: 'border-outline-subtle/40'}"
				>
					<span class="pw-mono text-[11px] font-bold uppercase text-accent">
						{dispatch.isCurrentUser
							? expedition.locale === 'id'
								? 'TERVERIFIKASI · KONTRIBUSIMU'
								: 'VERIFIED · YOUR DISPATCH'
							: 'VERIFIED · YEN NETWORK'}
					</span>
					<p class="mt-2 text-xs leading-relaxed text-on-surface-dark">
						<strong>{dispatch.author}</strong>
						{expedition.locale === 'id' ? 'menyelesaikan' : 'completed'}
						<em>{dispatch.missionTitle}</em> (+{dispatch.points} PTS).
					</p>
				</div>
			{/each}
		</div>
	</section>
</div>
