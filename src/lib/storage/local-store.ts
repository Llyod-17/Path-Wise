import { z } from 'zod';
import type { ExpeditionState } from '#lib/types/domain';

const STORAGE_KEY = 'pathwise_state_v2';

const categorySchema = z.enum(['technology', 'language', 'leadership']);

const completionSchema = z.object({
	missionId: z.string(),
	completedAt: z.string(),
	pointsAwarded: z.number().int().nonnegative(),
	reflectionNote: z.string(),
	artifactNote: z.string(),
	miniQuestPassed: z.boolean()
});

const stateSchema = z.object({
	version: z.literal(2),
	profile: z.object({
		displayName: z.string(),
		school: z.string(),
		locale: z.enum(['id', 'en']),
		interests: z.array(categorySchema),
		availableMinutes: z.number().int().min(15).max(120),
		teamId: z.string().nullable(),
		onboarded: z.boolean(),
		isDemoPreset: z.boolean(),
		createdAt: z.string()
	}),
	completions: z.record(z.string(), completionSchema),
	savedCardIds: z.array(z.string()),
	dailyCardIndex: z.number().int().nonnegative()
});

export function createFreshState(): ExpeditionState {
	return {
		version: 2,
		profile: {
			displayName: '',
			school: '',
			locale: 'id',
			interests: ['technology', 'language'],
			availableMinutes: 30,
			teamId: null,
			onboarded: false,
			isDemoPreset: false,
			createdAt: new Date().toISOString()
		},
		completions: {},
		savedCardIds: [],
		dailyCardIndex: 0
	};
}

export function createDemoState(locale: 'id' | 'en' = 'id'): ExpeditionState {
	const now = Date.now();
	return {
		version: 2,
		profile: {
			displayName: 'Nadia Kusuma',
			school: 'SMK Nusantara Bandung',
			locale,
			interests: ['technology', 'language'],
			availableMinutes: 45,
			teamId: 'team-meridian',
			onboarded: true,
			isDemoPreset: true,
			createdAt: new Date(now - 1000 * 60 * 60 * 48).toISOString()
		},
		completions: {
			'build-your-first-profile': {
				missionId: 'build-your-first-profile',
				completedAt: new Date(now - 1000 * 60 * 60 * 26).toISOString(),
				pointsAwarded: 100,
				reflectionNote:
					locale === 'en'
						? 'Built a responsive semantic HTML student profile and tested readability at 375px mobile width.'
						: 'Membuat halaman profil pelajar dengan HTML semantik dan menguji keterbacaan pada lebar layar ponsel 375px.',
				artifactNote: 'github.com/yen-explorer/profile-page',
				miniQuestPassed: true
			},
			'daily-expression': {
				missionId: 'daily-expression',
				completedAt: new Date(now - 1000 * 60 * 60 * 6).toISOString(),
				pointsAwarded: 100,
				reflectionNote:
					locale === 'en'
						? 'Practiced all 5 polite English collaboration phrases aloud and wrote 2 team check-in examples.'
						: 'Melatih 5 ekspresi kolaborasi Bahasa Inggris dengan audio pelafalan dan menulis 2 contoh diskusi tim.',
				artifactNote: 'Catatan dialog tim YEN',
				miniQuestPassed: true
			}
		},
		savedCardIds: ['card-london-cheers', 'card-tokyo-kaizen'],
		dailyCardIndex: 0
	};
}

export function loadStoredState(): ExpeditionState {
	if (typeof window === 'undefined') return createFreshState();
	try {
		const raw = window.localStorage.getItem(STORAGE_KEY);
		if (!raw) return createFreshState();
		const parsed: unknown = JSON.parse(raw);
		const validated = stateSchema.safeParse(parsed);
		if (validated.success) {
			return validated.data;
		}
		return createFreshState();
	} catch {
		return createFreshState();
	}
}

export function saveStoredState(state: ExpeditionState): void {
	if (typeof window === 'undefined') return;
	try {
		window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
	} catch {
		// Ignore quota errors in private browsing
	}
}
