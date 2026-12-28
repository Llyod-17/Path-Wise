import { MISSIONS } from '#lib/data/missions';
import { SEED_TEAMS } from '#lib/data/teams';
import { rankMissions, scoreMission } from '#lib/scoring/adaptive-journey';
import type { MissionCompletion, UserProfile } from '#lib/types/domain';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

const baseProfile: UserProfile = {
	displayName: 'Nadia Kusuma',
	school: 'SMA Nusantara',
	locale: 'id',
	interests: ['technology'],
	availableMinutes: 30,
	teamId: null,
	onboarded: true,
	isDemoPreset: false,
	createdAt: '2026-12-28T00:00:00.000Z'
};

void describe('Adaptive Journey Scoring Engine (35/25/25/15)', () => {
	void it('computes exact weighted score for a matching beginner technology mission', () => {
		const msn1 = MISSIONS.find((m) => m.id === 'build-your-first-profile');
		assert.ok(msn1);

		const score = scoreMission(msn1, baseProfile, {}, MISSIONS, null);
		assert.equal(score.interest, 100);
		assert.equal(score.time, 100);
		assert.equal(score.progress, 100);
		assert.equal(score.community, msn1.communityRelevance);

		const expectedTotal = Math.round(
			score.interest * 0.35 + score.time * 0.25 + score.progress * 0.25 + score.community * 0.15
		);
		assert.equal(score.total, expectedTotal);
		assert.ok(score.reason.id.length > 10);
		assert.ok(score.reason.en.length > 10);
	});

	void it('boosts community score up to 100 when active team focus matches mission category', () => {
		const msn1 = MISSIONS.find((m) => m.id === 'build-your-first-profile');
		const techTeam = SEED_TEAMS.find((t) => t.focus === 'technology') ?? null;
		assert.ok(msn1 && techTeam);

		const withoutTeam = scoreMission(msn1, baseProfile, {}, MISSIONS, null);
		const withTeam = scoreMission(msn1, baseProfile, {}, MISSIONS, techTeam);

		assert.equal(withTeam.community, Math.min(100, withoutTeam.community + 12));
		assert.ok(withTeam.total >= withoutTeam.total);
	});

	void it('pushes completed missions below uncompleted missions in rankMissions', () => {
		const completedId = 'build-your-first-profile';
		const completions: Record<string, MissionCompletion> = {
			[completedId]: {
				missionId: completedId,
				completedAt: '2026-12-28T10:00:00.000Z',
				pointsAwarded: 100,
				reflectionNote: 'Built semantic HTML profile page cleanly.',
				artifactNote: '',
				miniQuestPassed: true
			}
		};

		const ranked = rankMissions(MISSIONS, baseProfile, completions, null);
		const firstCompletedIdx = ranked.findIndex((item) => item.completed);
		const lastOpenIdx = ranked.map((item) => item.completed).lastIndexOf(false);

		assert.ok(firstCompletedIdx > lastOpenIdx);
		assert.equal(ranked[ranked.length - 1]?.mission.id, completedId);
	});

	void it('prefers shorter missions when availableMinutes drops to 15', () => {
		const sprintProfile: UserProfile = {
			...baseProfile,
			interests: ['language'],
			availableMinutes: 15
		};

		const ranked = rankMissions(MISSIONS, sprintProfile, {}, null);
		assert.equal(ranked[0]?.mission.durationMinutes, 15);
		assert.equal(ranked[0]?.mission.category, 'language');
	});
});
