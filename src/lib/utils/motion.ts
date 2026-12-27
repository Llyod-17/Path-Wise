import confetti from 'canvas-confetti';
import gsap from 'gsap';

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
		y: options?.y ?? 12,
		duration: options?.duration ?? 0.45,
		stagger: options?.stagger ?? 0.05,
		delay: options?.delay ?? 0,
		ease: 'power3.out',
		clearProps: 'transform'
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
		duration: options?.duration ?? 1.0,
		stagger: options?.stagger ?? 0.14,
		delay: options?.delay ?? 0.15,
		ease: 'power2.out',
		clearProps: 'strokeDashoffset'
	});
}

export function animateStampSlam(element: HTMLElement): gsap.core.Timeline | null {
	if (typeof window === 'undefined' || prefersReducedMotion()) return null;
	const tl = gsap.timeline();
	tl.fromTo(
		element,
		{ scale: 1.55, rotate: -18, opacity: 0 },
		{ scale: 0.96, rotate: -4, opacity: 1, duration: 0.28, ease: 'power4.in' }
	).to(element, {
		scale: 1,
		rotate: -5,
		duration: 0.24,
		ease: 'back.out(2.2)'
	});
	return tl;
}

export function fireStampCelebration(): void {
	if (typeof window === 'undefined' || prefersReducedMotion()) return;
	try {
		void confetti({
			particleCount: 55,
			spread: 68,
			origin: { y: 0.62 },
			colors: ['#FF5938', '#D8F36A', '#304FFE', '#191919'],
			disableForReducedMotion: true
		});
	} catch {
		// Ignore canvas errors in headless environments
	}
}
