<script lang="ts">
	import { page } from '$app/state';
	import LanguageToggle from '#lib/components/layout/LanguageToggle.svelte';
	import SoundToggle from '#lib/components/layout/SoundToggle.svelte';
	import PathWiseLogo from '#lib/components/ui/PathWiseLogo.svelte';
	import { getCitiesByCountry, getCountryById } from '#lib/data/geography';
	import { getMissionById } from '#lib/data/missions';
	import { audio } from '#lib/stores/audio.svelte';
	import { expedition } from '#lib/stores/expedition.svelte';
	import {
		BookOpen,
		CalendarClock,
		Compass,
		Globe2,
		LayoutDashboard,
		Map,
		Menu,
		Users,
		X
	} from 'lucide-svelte';
	import { onMount, tick } from 'svelte';
	import { fly } from 'svelte/transition';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
	let mobileDrawerOpen = $state(false);
	let navEl = $state<HTMLElement | null>(null);
	let indicatorX = $state(0);
	let indicatorW = $state(0);
	let indicatorReady = $state(false);
	let indicatorAnimated = $state(false);

	// 6 primary expedition routes on desktop; Planner lives as a dedicated utility shortcut + mobile drawer item
	let primaryNavItems = $derived([
		{ href: '/dashboard', label: expedition.dict.nav.dashboard, icon: LayoutDashboard },
		{ href: '/explore', label: expedition.dict.nav.explore, icon: Compass },
		{ href: '/countries', label: expedition.dict.nav.countries, icon: Globe2 },
		{ href: '/journey', label: expedition.dict.nav.journey, icon: Map },
		{ href: '/passport', label: expedition.dict.nav.passport, icon: BookOpen },
		{ href: '/teams', label: expedition.dict.nav.teams, icon: Users }
	]);

	// Curated 5-tab mobile bottom bar keeping Teams & Countries always 1-tap reachable
	let mobileBottomItems = $derived([
		{ href: '/dashboard', label: expedition.dict.nav.dashboard, icon: LayoutDashboard },
		{ href: '/countries', label: expedition.dict.nav.countries, icon: Globe2 },
		{ href: '/journey', label: expedition.dict.nav.journey, icon: Map },
		{ href: '/passport', label: expedition.dict.nav.passport, icon: BookOpen },
		{ href: '/teams', label: expedition.dict.nav.teams, icon: Users }
	]);

	let drawerNavItems = $derived([
		...primaryNavItems,
		{
			href: '/planner',
			label: expedition.locale === 'id' ? 'Planner Fokus' : 'Focus Planner',
			icon: CalendarClock
		}
	]);

	function isActive(href: string): boolean {
		const path = page.url.pathname;
		if (href === '/countries' && path.startsWith('/missions/')) return true;
		return path === href || path.startsWith(`${href}/`);
	}

	async function syncNavIndicator() {
		await tick();
		if (!navEl) return;
		const activeEl = navEl.querySelector<HTMLElement>('a[aria-current="page"]');
		if (!activeEl) {
			indicatorReady = false;
			return;
		}
		indicatorX = activeEl.offsetLeft;
		indicatorW = activeEl.offsetWidth;
		indicatorReady = true;
		if (!indicatorAnimated && typeof window !== 'undefined') {
			window.requestAnimationFrame(() => {
				indicatorAnimated = true;
			});
		}
	}

	$effect(() => {
		const _path = page.url.pathname;
		const _locale = expedition.locale;
		if (_path || _locale) {
			void syncNavIndicator();
		}
	});

	onMount(() => {
		void syncNavIndicator();
		const onResize = () => void syncNavIndicator();
		window.addEventListener('resize', onResize);
		return () => window.removeEventListener('resize', onResize);
	});

	let dispatchLabel = $derived.by(() => {
		const p = page.url.pathname;
		if (p.startsWith('/dashboard')) return '01 // THE EXPEDITION BOARD';
		if (p.startsWith('/explore')) return '02 // THE MISSION ARCHIVE';
		if (p.startsWith('/countries')) return 'COUNTRY EXPEDITIONS // SEQUENTIAL ROUTE';
		if (p.startsWith('/missions')) return 'MISSION BRIEFING // FIELD EXECUTION';
		if (p.startsWith('/journey')) return '03 // THE LIVING ATLAS';
		if (p.startsWith('/passport')) return '04 // THE FIELD ARCHIVE';
		if (p.startsWith('/teams')) return '05 // YEN CREW STANDINGS';
		if (p.startsWith('/planner')) return '06 // FOCUS STATION';
		if (p.startsWith('/settings')) return 'EXPLORER DOSSIER // PROFILE';
		return 'PATHWISE // THE UNCONVENTIONAL ATLAS';
	});

	let activeCoordinates = $derived.by(() => {
		const p = page.url.pathname;
		if (p.startsWith('/missions/')) {
			const missionId = p.replace('/missions/', '').split('/')[0];
			const found = getMissionById(missionId);
			if (found) return found.globalContext.coordinates;
		}
		if (p.startsWith('/countries/')) {
			const countryId = p.replace('/countries/', '').split('/')[0];
			const found = getCountryById(countryId);
			if (found) {
				const leadCity = getCitiesByCountry(found.id)[0];
				if (leadCity) return leadCity.coordinates;
			}
		}
		const rec = expedition.recommendedMissions[0] ?? expedition.rankedMissions[0];
		return rec?.mission.globalContext.coordinates ?? '35.6762° N, 139.6503° E';
	});

	let initials = $derived(
		(expedition.state.profile.displayName || 'NK')
			.split(/\s+/)
			.slice(0, 2)
			.map((s) => s[0]?.toUpperCase() ?? '')
			.join('') || 'NK'
	);

	let levelNumber = $derived(Math.max(1, Math.floor(expedition.totalPoints / 100) + 1));

	function handleWindowKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape' && mobileDrawerOpen) {
			mobileDrawerOpen = false;
		}
	}
</script>

<svelte:window onkeydown={handleWindowKeydown} />

<div class="flex min-h-screen flex-col pb-16 text-on-surface md:pb-0">
	<a
		href="#main-content"
		class="pw-mono sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:border-2 focus:border-outline focus:bg-accent focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:uppercase focus:text-on-accent"
	>
		{expedition.locale === 'id' ? 'Lewati ke konten utama' : 'Skip to main content'}
	</a>

	<!-- UNCONVENTIONAL ATLAS MASTHEAD -->
	<header class="no-print sticky top-0 z-30 border-b-2 border-outline bg-surface">
		<!-- TOP COORDINATE DISPATCH STRIP -->
		<div class="border-b border-outline bg-surface-dark text-on-surface-dark">
			<div
				class="pw-mono mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-2 px-4 py-1.5 text-[11px] uppercase md:px-12"
			>
				<div class="flex items-center gap-4">
					<span class="inline-flex items-center gap-1.5">
						<span class="inline-block h-2 w-2 rounded-full bg-accent"></span>
						<span>{dispatchLabel}</span>
					</span>
					<span class="hidden text-outline-subtle md:inline">|</span>
					<span class="hidden md:inline">{activeCoordinates}</span>
				</div>
				<div class="flex items-center gap-3">
					<span>
						{expedition.completedCount}/{expedition.totalMissionsCount}
						{expedition.dict.common.missions}
					</span>
					<span class="bg-accent px-1.5 py-0.5 font-bold text-on-accent">
						{String(expedition.completedCount).padStart(2, '0')} STAMPS · {expedition.totalPoints} PTS
					</span>
				</div>
			</div>
		</div>

		<!-- MAIN NAVIGATION BAR WITH SLIDING SIGNAL LIME INDICATOR -->
		<div class="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-4 py-3 md:px-12">
			<a
				href="/dashboard"
				onclick={() => audio.tap()}
				aria-label="PathWise Dashboard"
				class="shrink-0 text-on-surface no-underline"
			>
				<PathWiseLogo variant="lockup" tag="ATLAS 26" size="md" />
			</a>

			<nav
				bind:this={navEl}
				aria-label="Primary Expedition Navigation"
				class="relative hidden items-center gap-1 xl:flex"
			>
				<span
					class="pw-nav-indicator {indicatorAnimated ? 'is-animated' : ''}"
					aria-hidden="true"
					style="transform: translateX({indicatorX}px); width: {indicatorW}px; opacity: {indicatorReady
						? 1
						: 0};"
				></span>

				{#each primaryNavItems as item (item.href)}
					<a
						href={item.href}
						onclick={() => audio.tap()}
						aria-current={isActive(item.href) ? 'page' : undefined}
						class="relative z-10 px-3.5 py-1.5 text-sm font-bold uppercase tracking-wide transition-colors {isActive(
							item.href
						)
							? indicatorReady
								? 'text-on-accent'
								: 'border-2 border-outline bg-accent text-on-accent'
							: 'border-2 border-transparent text-on-surface hover:text-secondary'}"
					>
						{item.label}
					</a>
				{/each}
			</nav>

			<div class="flex items-center gap-2">
				<a
					href="/planner"
					onclick={() => audio.tap()}
					aria-current={isActive('/planner') ? 'page' : undefined}
					aria-label={expedition.locale === 'id' ? 'Planner Fokus' : 'Focus Planner'}
					class="pw-mono hidden min-h-[40px] items-center gap-1.5 border-2 border-outline px-2.5 py-1 text-xs font-bold uppercase transition-colors xl:inline-flex {isActive(
						'/planner'
					)
						? 'bg-accent text-on-accent'
						: 'bg-surface-card text-on-surface hover:bg-accent'}"
				>
					<CalendarClock class="h-3.5 w-3.5" aria-hidden="true" />
					<span>Planner</span>
				</a>

				<SoundToggle />
				<LanguageToggle />

				<a
					href="/settings"
					aria-label={expedition.dict.nav.settings}
					class="hidden min-h-[40px] items-center gap-2 border-2 border-outline bg-surface-card px-2 py-1 text-on-surface transition-colors hover:bg-accent md:inline-flex"
				>
					<span
						class="pw-mono inline-flex h-6 w-6 items-center justify-center border border-outline bg-secondary text-[11px] font-bold text-on-secondary"
					>
						{initials}
					</span>
					<span class="pw-mono max-w-[125px] truncate text-xs uppercase">
						{expedition.state.profile.displayName || 'Explorer'} · LVL {String(
							levelNumber
						).padStart(2, '0')}
					</span>
				</a>

				<button
					type="button"
					onclick={() => {
						audio.tap();
						mobileDrawerOpen = !mobileDrawerOpen;
					}}
					aria-label="Toggle navigation menu"
					aria-expanded={mobileDrawerOpen}
					class="inline-flex h-11 w-11 items-center justify-center border-2 border-outline bg-surface-card text-on-surface hover:bg-accent xl:hidden"
				>
					{#if mobileDrawerOpen}
						<X class="h-5 w-5" aria-hidden="true" />
					{:else}
						<Menu class="h-5 w-5" aria-hidden="true" />
					{/if}
				</button>
			</div>
		</div>

		{#if mobileDrawerOpen}
			<div class="border-t-2 border-outline bg-surface-card px-4 py-4 xl:hidden">
				<nav aria-label="Full navigation drawer" class="flex flex-col gap-2">
					{#each drawerNavItems as item (item.href)}
						<a
							href={item.href}
							onclick={() => {
								audio.tap();
								mobileDrawerOpen = false;
							}}
							aria-current={isActive(item.href) ? 'page' : undefined}
							class="flex min-h-[44px] items-center gap-2.5 border-2 border-outline px-4 py-2.5 text-sm font-bold uppercase {isActive(
								item.href
							)
								? 'bg-accent text-on-accent'
								: 'bg-surface text-on-surface hover:bg-accent'}"
						>
							<item.icon class="h-4 w-4" aria-hidden="true" />
							<span>{item.label}</span>
						</a>
					{/each}
					<a
						href="/settings"
						onclick={() => {
							audio.tap();
							mobileDrawerOpen = false;
						}}
						class="flex min-h-[44px] items-center border-2 border-outline bg-surface-dark px-4 py-2.5 text-sm font-bold uppercase text-on-surface-dark"
					>
						{expedition.dict.nav.settings}
					</a>
				</nav>
			</div>
		{/if}
	</header>

	<main id="main-content" class="mx-auto w-full max-w-[1600px] flex-1 px-4 py-8 md:px-12 md:py-10">
		{#key page.url.pathname}
			<div in:fly={{ x: -14, duration: 240 }}>
				{@render children()}
			</div>
		{/key}
	</main>

	<footer class="no-print border-t-2 border-outline bg-surface-card">
		<div
			class="pw-mono mx-auto flex max-w-[1600px] flex-col gap-2 px-4 py-4 text-[11px] uppercase text-on-surface-muted md:flex-row md:items-center md:justify-between md:px-12"
		>
			<span>PATHWISE // THE UNCONVENTIONAL ATLAS · EDITION 2026</span>
			<div class="flex flex-wrap items-center gap-4">
				<span class="hidden sm:inline">{expedition.dict.common.localDemoNotice}</span>
				<a
					href="/about"
					class="font-bold text-on-surface underline underline-offset-4 hover:text-secondary"
				>
					{expedition.dict.nav.about}
				</a>
				<a
					href="/settings"
					class="font-bold text-on-surface underline underline-offset-4 hover:text-secondary"
				>
					{expedition.dict.nav.settings}
				</a>
			</div>
		</div>
	</footer>

	<!-- Mobile Bottom Bar (5 Core Destinations including Countries & Teams) -->
	<nav
		class="no-print fixed right-0 bottom-0 left-0 z-40 grid grid-cols-5 border-t-2 border-outline bg-surface md:hidden"
		aria-label="Mobile bottom navigation"
	>
		{#each mobileBottomItems as item (item.href)}
			<a
				href={item.href}
				onclick={() => audio.tap()}
				aria-current={isActive(item.href) ? 'page' : undefined}
				class="flex min-h-[56px] flex-col items-center justify-center gap-0.5 px-1 text-[10px] font-bold uppercase {isActive(
					item.href
				)
					? 'bg-accent text-on-accent'
					: 'text-on-surface hover:bg-surface-muted'}"
			>
				<item.icon class="h-4 w-4" aria-hidden="true" />
				<span class="truncate">{item.label}</span>
			</a>
		{/each}
	</nav>
</div>
