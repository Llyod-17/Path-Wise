import confetti from 'canvas-confetti';
import gsap from 'gsap';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

let scrollPluginRegistered = false;

function ensureScrollTrigger(): void {
	if (typeof window === 'undefined' || scrollPluginRegistered) return;
	gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);
	scrollPluginRegistered = true;
}

export function smoothScrollToSection(
	targetId: string,
	options?: { offsetY?: number; duration?: number; onComplete?: () => void }
): gsap.core.Tween | null {
	if (typeof window === 'undefined') return null;
	const cleanId = targetId.replace(/^#/, '');
	const targetEl = cleanId === 'top' ? null : document.getElementById(cleanId);
	const offsetY = options?.offsetY ?? 88;

	if (prefersReducedMotion()) {
		if (cleanId === 'top' || !targetEl) {
			window.scrollTo({ top: 0, behavior: 'auto' });
		} else {
			const top = Math.max(0, targetEl.getBoundingClientRect().top + window.scrollY - offsetY);
			window.scrollTo({ top, behavior: 'auto' });
		}
		options?.onComplete?.();
		return null;
	}

	ensureScrollTrigger();
	gsap.killTweensOf(window);

	const scrollTarget =
		cleanId === 'top' || !targetEl ? { y: 0 } : { y: targetEl, offsetY, autoKill: true };

	return gsap.to(window, {
		scrollTo: scrollTarget,
		duration: options?.duration ?? 0.78,
		ease: 'power3.inOut',
		onComplete: () => {
			ScrollTrigger.refresh();
			options?.onComplete?.();
		}
	});
}

export function prefersReducedMotion(): boolean {
	if (typeof window === 'undefined') return true;
	return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function animateStaggerIn(
	elements: gsap.TweenTarget,
	options?: { y?: number; duration?: number; stagger?: number; delay?: number }
): gsap.core.Tween | null {
	if (typeof window === 'undefined' || prefersReducedMotion()) return null;
	return gsap.from(elements, {
		y: options?.y ?? 20,
		duration: options?.duration ?? 0.55,
		stagger: options?.stagger ?? 0.06,
		delay: options?.delay ?? 0,
		ease: 'power3.out',
		clearProps: 'transform'
	});
}

export function animateShowcaseHero(root: HTMLElement): gsap.Context | null {
	if (typeof window === 'undefined' || prefersReducedMotion()) return null;
	ensureScrollTrigger();

	return gsap.context(() => {
		const heroItems = root.querySelectorAll('[data-stagger]');
		if (heroItems.length > 0) {
			gsap.from(heroItems, {
				y: 26,
				duration: 0.65,
				stagger: 0.075,
				ease: 'power4.out',
				clearProps: 'transform'
			});
		}

		const highlight = root.querySelector('[data-hero-highlight]');
		if (highlight) {
			gsap.from(highlight, {
				x: -16,
				duration: 0.45,
				delay: 0.08,
				ease: 'power3.out',
				clearProps: 'transform'
			});
		}

		const overlapCard = root.querySelector('[data-overlap-ticket]');
		if (overlapCard) {
			gsap.from(overlapCard, {
				x: 28,
				y: 14,
				duration: 0.55,
				delay: 0.14,
				ease: 'power3.out',
				clearProps: 'transform'
			});
		}

		const stickers = root.querySelectorAll('[data-sticker]');
		if (stickers.length > 0) {
			gsap.from(stickers, {
				scale: 0.88,
				y: -10,
				duration: 0.42,
				stagger: 0.08,
				delay: 0.12,
				ease: 'back.out(1.9)',
				clearProps: 'scale,y'
			});
		}

		const scrollBands = root.querySelectorAll('[data-scroll-band]');
		scrollBands.forEach((band) => {
			gsap.from(band, {
				y: 30,
				duration: 0.68,
				ease: 'power3.out',
				clearProps: 'transform',
				scrollTrigger: {
					trigger: band,
					start: 'top 90%',
					once: true
				}
			});

			const items = band.querySelectorAll('[data-scroll-item]');
			if (items.length > 0) {
				gsap.from(items, {
					y: 20,
					scale: 0.985,
					duration: 0.52,
					stagger: 0.06,
					ease: 'power3.out',
					clearProps: 'transform',
					scrollTrigger: {
						trigger: band,
						start: 'top 86%',
						once: true
					}
				});
			}
		});
	}, root);
}

export function animateCounter(
	element: HTMLElement,
	target: number,
	options?: { suffix?: string; pad?: number; duration?: number }
): gsap.core.Tween | null {
	if (typeof window === 'undefined') return null;
	const suffix = options?.suffix ?? '';
	const pad = options?.pad ?? 0;
	const formatVal = (n: number) => {
		const rounded = Math.round(n);
		const str = pad > 0 ? String(rounded).padStart(pad, '0') : String(rounded);
		return `${str}${suffix}`;
	};

	if (prefersReducedMotion()) {
		element.textContent = formatVal(target);
		return null;
	}

	const state = { val: 0 };
	return gsap.to(state, {
		val: target,
		duration: options?.duration ?? 0.85,
		ease: 'power3.out',
		onUpdate: () => {
			element.textContent = formatVal(state.val);
		}
	});
}

export function animateSvgPaths(
	paths: SVGGeometryElement[] | NodeListOf<SVGPathElement>,
	options?: { duration?: number; stagger?: number; delay?: number }
): gsap.core.Tween | null {
	if (typeof window === 'undefined' || prefersReducedMotion()) return null;
	const list = Array.from(paths);
	if (list.length === 0) return null;

	for (const path of list) {
		const len = path.getTotalLength();
		gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
	}

	return gsap.to(list, {
		strokeDashoffset: 0,
		duration: options?.duration ?? 1.15,
		stagger: options?.stagger ?? 0.16,
		delay: options?.delay ?? 0.12,
		ease: 'power2.out',
		clearProps: 'strokeDashoffset'
	});
}

export function animateDispatchSwap(element: HTMLElement): gsap.core.Tween | null {
	if (typeof window === 'undefined' || prefersReducedMotion()) return null;
	return gsap.fromTo(
		element,
		{ x: 18, y: 4 },
		{ x: 0, y: 0, duration: 0.32, ease: 'power3.out', clearProps: 'transform' }
	);
}

export function animateStampSlam(
	stampEl: HTMLElement,
	containerEl?: HTMLElement | null
): gsap.core.Timeline | null {
	if (typeof window === 'undefined' || prefersReducedMotion()) return null;
	const tl = gsap.timeline();
	tl.fromTo(
		stampEl,
		{ scale: 2.15, rotate: -26, opacity: 0.15 },
		{ scale: 0.92, rotate: -3, opacity: 1, duration: 0.26, ease: 'power4.in' }
	);

	if (containerEl) {
		tl.to(
			containerEl,
			{
				keyframes: [
					{ x: -6, y: 3, duration: 0.04 },
					{ x: 6, y: -3, duration: 0.04 },
					{ x: -4, y: 2, duration: 0.04 },
					{ x: 3, y: -1, duration: 0.04 },
					{ x: 0, y: 0, duration: 0.04 }
				],
				clearProps: 'transform'
			},
			'-=0.02'
		);
	}

	tl.to(
		stampEl,
		{
			scale: 1,
			rotate: -5,
			duration: 0.3,
			ease: 'back.out(2.4)'
		},
		'-=0.14'
	);

	return tl;
}

export function fireStampCelebration(): void {
	if (typeof window === 'undefined' || prefersReducedMotion()) return;
	try {
		const colors = ['#FF5938', '#D8F36A', '#304FFE', '#191919'];
		void confetti({
			particleCount: 65,
			spread: 75,
			origin: { y: 0.58 },
			colors,
			disableForReducedMotion: true
		});
		window.setTimeout(() => {
			void confetti({
				particleCount: 38,
				angle: 60,
				spread: 55,
				origin: { x: 0.15, y: 0.65 },
				colors,
				disableForReducedMotion: true
			});
			void confetti({
				particleCount: 38,
				angle: 120,
				spread: 55,
				origin: { x: 0.85, y: 0.65 },
				colors,
				disableForReducedMotion: true
			});
		}, 180);
	} catch {
		// Ignore canvas errors in headless environments
	}
}
