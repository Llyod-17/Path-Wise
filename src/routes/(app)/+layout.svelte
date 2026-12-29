<script lang="ts">
	import { page } from '$app/state';
	import LanguageToggle from '#lib/components/layout/LanguageToggle.svelte';
	import SoundToggle from '#lib/components/layout/SoundToggle.svelte';
	import PathWiseLogo from '#lib/components/ui/PathWiseLogo.svelte';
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
	import { fade, fly } from 'svelte/transition';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
	let mobileDrawerOpen = $state(false);
	let navEl = $state<HTMLElement | null>(null);
	let drawerPanelEl = $state<HTMLElement | null>(null);
	let menuToggleBtnEl = $state<HTMLButtonElement | null>(null);
	let indicatorX = $state(0);
	let indicatorW = $state(0);
	let indicatorReady = $state(false);
	let indicatorAnimated = $state(false);

	// 6 primary expedition routes on desktop/laptop (lg+); Planner lives as a dedicated utility shortcut + drawer item
	let primaryNavItems = $derived([
		{ href: '/dashboard', label: expedition.dict.nav.dashboard, icon: LayoutDashboard },
		{ href: '/explore', label: expedition.dict.nav.explore, icon: Compass },
		{ href: '/countries', label: expedition.dict.nav.countries, icon: Globe2 },
		{ href: '/journey', label: expedition.dict.nav.journey, icon: Map },
		{ href: '/passport', label: expedition.dict.nav.passport, icon: BookOpen },
		{ href: '/teams', label: expedition.dict.nav.teams, icon: Users }
	]);

	// Curated 5-tab mobile & portrait-tablet bottom bar (< lg) keeping Teams & Countries 1-tap reachable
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

	let initials = $derived(
		(expedition.state.profile.displayName || 'NK')
			.split(/\s+/)
			.slice(0, 2)
			.map((s) => s[0]?.toUpperCase() ?? '')
			.join('') || 'NK'
	);

	let levelNumber = $derived(Math.max(1, Math.floor(expedition.totalPoints / 100) + 1));

	async function toggleDrawer() {
		audio.tap();
		mobileDrawerOpen = !mobileDrawerOpen;
		if (mobileDrawerOpen) {
			await tick();
			drawerPanelEl?.querySelector<HTMLElement>('a[href], button')?.focus();
		} else {
			menuToggleBtnEl?.focus();
		}
	}

	function closeDrawer(restoreFocus = false) {
		if (!mobileDrawerOpen) return;
		mobileDrawerOpen = false;
		if (restoreFocus) {
			menuToggleBtnEl?.focus();
		}
	}

	function handleWindowKeydown(e: KeyboardEvent) {
		if (!mobileDrawerOpen) return;
		if (e.key === 'Escape') {
			e.preventDefault();
			closeDrawer(true);
			return;
		}
		if (e.key === 'Tab' && drawerPanelEl) {
			const focusables = Array.from(
				drawerPanelEl.querySelectorAll<HTMLElement>(
					'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
				)
			);
			if (focusables.length === 0) return;
			const first = focusables[0];
			const last = focusables[focusables.length - 1];
			if (e.shiftKey && document.activeElement === first) {
				e.preventDefault();
				last.focus();
			} else if (!e.shiftKey && document.activeElement === last) {
				e.preventDefault();
				first.focus();
			}
		}
	}
</script>

<svelte:window onkeydown={handleWindowKeydown} />

<div
	class="flex min-h-screen flex-col pb-[calc(4.75rem+env(safe-area-inset-bottom))] text-on-surface lg:pb-0"
>
	<a
		href="#main-content"
		class="pw-mono sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:border-2 focus:border-outline focus:bg-accent focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:uppercase focus:text-on-accent"
	>
		{expedition.locale === 'id' ? 'Lewati ke konten utama' : 'Skip to main content'}
	</a>

	<!-- UNCONVENTIONAL ATLAS MASTHEAD -->
	<header class="no-print sticky top-0 z-30 border-b-2 border-outline bg-surface">
		<!-- MAIN NAVIGATION BAR WITH SLIDING SIGNAL LIME INDICATOR -->
		<div
			class="mx-auto flex max-w-[1600px] items-center justify-between gap-2 px-3 py-2.5 sm:gap-4 sm:px-4 sm:py-3 lg:px-6 xl:px-10 2xl:px-12"
		>
			<a
				href="/dashboard"
				onclick={() => audio.tap()}
				aria-label="PathWise Dashboard"
				class="inline-flex min-h-[44px] shrink-0 items-center text-on-surface no-underline"
			>
				<PathWiseLogo variant="lockup" tag="ATLAS 26" size="md" />
			</a>

			<nav
				bind:this={navEl}
				aria-label="Primary Expedition Navigation"
				class="relative hidden items-center gap-0.5 lg:flex xl:gap-1"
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
						class="relative z-10 inline-flex min-h-[44px] items-center px-2.5 py-1.5 text-xs font-bold uppercase tracking-wide transition-colors xl:px-3.5 xl:text-sm {isActive(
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

			<div class="flex shrink-0 items-center gap-1.5 sm:gap-2">
				<a
					href="/planner"
					onclick={() => audio.tap()}
					aria-current={isActive('/planner') ? 'page' : undefined}
					aria-label={expedition.locale === 'id' ? 'Planner Fokus' : 'Focus Planner'}
					class="pw-mono hidden min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 border-2 border-outline px-2.5 py-1 text-xs font-bold uppercase transition-colors lg:inline-flex {isActive(
						'/planner'
					)
						? 'bg-accent text-on-accent'
						: 'bg-surface-card text-on-surface hover:bg-accent'}"
				>
					<CalendarClock class="h-4 w-4 shrink-0" aria-hidden="true" />
					<span class="hidden xl:inline">Planner</span>
				</a>

				<SoundToggle />
				<LanguageToggle />

				<a
					href="/passport"
					onclick={() => audio.tap()}
					aria-label="{expedition.completedCount} {expedition.dict.common
						.stamps}, {expedition.totalPoints} {expedition.dict.common.points}"
					class="pw-mono hidden min-h-[44px] items-center gap-1.5 border-2 border-outline bg-accent px-2.5 py-1 text-xs font-bold uppercase text-on-accent transition-colors hover:bg-surface-dark hover:text-accent md:inline-flex"
				>
					<span>{String(expedition.completedCount).padStart(2, '0')}</span>
					<span aria-hidden="true" class="opacity-60">·</span>
					<span>{expedition.totalPoints} PTS</span>
				</a>

				<a
					href="/settings"
					aria-label={expedition.dict.nav.settings}
					class="hidden min-h-[44px] items-center gap-2 border-2 border-outline bg-surface-card px-2 py-1 text-on-surface transition-colors hover:bg-accent md:inline-flex"
				>
					<span
						class="pw-mono inline-flex h-6 w-6 items-center justify-center border border-outline bg-secondary text-[11px] font-bold text-on-secondary"
					>
						{initials}
					</span>
					<span class="pw-mono hidden max-w-[115px] truncate text-xs uppercase 2xl:inline">
						{expedition.state.profile.displayName || 'Explorer'}
					</span>
					<span class="pw-mono text-xs font-bold uppercase">
						L{String(levelNumber).padStart(2, '0')}
					</span>
				</a>

				<button
					bind:this={menuToggleBtnEl}
					type="button"
					onclick={() => void toggleDrawer()}
					aria-label={expedition.locale === 'id' ? 'Buka menu navigasi' : 'Toggle navigation menu'}
					aria-expanded={mobileDrawerOpen}
					aria-controls="mobile-nav-drawer"
					class="pw-mono inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 border-2 border-outline bg-surface-card px-2.5 text-xs font-bold uppercase text-on-surface hover:bg-accent lg:hidden"
				>
					{#if mobileDrawerOpen}
						<X class="h-5 w-5 shrink-0" aria-hidden="true" />
					{:else}
						<Menu class="h-5 w-5 shrink-0" aria-hidden="true" />
					{/if}
					<span class="hidden sm:inline">MENU</span>
				</button>
			</div>
		</div>

		{#if mobileDrawerOpen}
			<button
				type="button"
				tabindex="-1"
				transition:fade={{ duration: 140 }}
				onclick={() => closeDrawer(true)}
				aria-label={expedition.locale === 'id' ? 'Tutup menu navigasi' : 'Close navigation menu'}
				class="fixed inset-x-0 top-[64px] bottom-0 z-20 bg-surface-dark/55 lg:hidden"
			></button>

			<div
				id="mobile-nav-drawer"
				bind:this={drawerPanelEl}
				role="dialog"
				aria-modal="true"
				aria-label={expedition.locale === 'id' ? 'Menu navigasi' : 'Navigation menu'}
				class="relative z-30 max-h-[calc(100dvh-64px)] overflow-y-auto border-t-2 border-outline bg-surface-card px-4 py-4 shadow-[0_8px_0px_#191919] lg:hidden"
			>
				<div
					class="pw-mono mb-3 flex items-center justify-between gap-2 border-2 border-outline bg-surface-dark px-3 py-2 text-[11px] uppercase text-on-surface-dark"
				>
					<span class="min-w-0 truncate">
						{expedition.state.profile.displayName || 'Explorer'} · LVL {String(
							levelNumber
						).padStart(2, '0')}
					</span>
					<a
						href="/passport"
						onclick={() => {
							audio.tap();
							closeDrawer(false);
						}}
						class="shrink-0 bg-accent px-2 py-1 font-bold text-on-accent no-underline"
					>
						{expedition.completedCount}/{expedition.totalMissionsCount} · {expedition.totalPoints}
						PTS
					</a>
				</div>
				<nav aria-label="Full navigation drawer" class="flex flex-col gap-2">
					{#each drawerNavItems as item (item.href)}
						<a
							href={item.href}
							onclick={() => {
								audio.tap();
								closeDrawer(false);
							}}
							aria-current={isActive(item.href) ? 'page' : undefined}
							class="flex min-h-[44px] items-center gap-2.5 border-2 border-outline px-4 py-2.5 text-sm font-bold uppercase {isActive(
								item.href
							)
								? 'bg-accent text-on-accent'
								: 'bg-surface text-on-surface hover:bg-accent'}"
						>
							<item.icon class="h-4 w-4 shrink-0" aria-hidden="true" />
							<span>{item.label}</span>
						</a>
					{/each}
					<a
						href="/settings"
						onclick={() => {
							audio.tap();
							closeDrawer(false);
						}}
						class="flex min-h-[44px] items-center border-2 border-outline bg-surface-dark px-4 py-2.5 text-sm font-bold uppercase text-on-surface-dark"
					>
						{expedition.dict.nav.settings}
					</a>
				</nav>
			</div>
		{/if}
	</header>

	<main
		id="main-content"
		class="mx-auto w-full max-w-[1600px] flex-1 px-4 py-6 sm:py-8 md:px-10 lg:px-12 lg:py-10"
	>
		{#key page.url.pathname}
			<div in:fly={{ x: -14, duration: 240 }}>
				{@render children()}
			</div>
		{/key}
	</main>

	<footer class="no-print border-t-2 border-outline bg-surface-card">
		<div
			class="pw-mono mx-auto flex max-w-[1600px] flex-col gap-2 px-4 py-4 text-[11px] uppercase text-on-surface-muted md:flex-row md:items-center md:justify-between md:px-10 lg:px-12"
		>
			<span>PATHWISE // THE UNCONVENTIONAL ATLAS · EDITION 2026</span>
			<div class="flex flex-wrap items-center gap-4">
				<span class="hidden sm:inline">{expedition.dict.common.localDemoNotice}</span>
				<a
					href="/about"
					class="inline-flex min-h-[44px] items-center font-bold text-on-surface underline underline-offset-4 hover:text-secondary"
				>
					{expedition.dict.nav.about}
				</a>
				<a
					href="/settings"
					class="inline-flex min-h-[44px] items-center font-bold text-on-surface underline underline-offset-4 hover:text-secondary"
				>
					{expedition.dict.nav.settings}
				</a>
			</div>
		</div>
	</footer>

	<!-- Mobile & Portrait-Tablet Bottom Bar (5 Core Destinations + Safe-Area Support) -->
	<nav
		class="no-print fixed right-0 bottom-0 left-0 z-40 grid grid-cols-5 border-t-2 border-outline bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden"
		aria-label="Mobile bottom navigation"
	>
		{#each mobileBottomItems as item (item.href)}
			<a
				href={item.href}
				onclick={() => audio.tap()}
				aria-current={isActive(item.href) ? 'page' : undefined}
				class="flex min-h-[56px] flex-col items-center justify-center gap-0.5 px-0.5 text-[10px] font-bold tracking-tight uppercase sm:px-1 sm:text-[11px] sm:tracking-normal {isActive(
					item.href
				)
					? 'bg-accent text-on-accent'
					: 'text-on-surface hover:bg-surface-muted'}"
			>
				<item.icon class="h-4 w-4 shrink-0" aria-hidden="true" />
				<span class="max-w-full truncate">{item.label}</span>
			</a>
		{/each}
	</nav>
</div>
