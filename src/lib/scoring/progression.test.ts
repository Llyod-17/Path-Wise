import { CULTURAL_CARDS } from '#lib/data/cultural-cards';
import { CITIES, COUNTRIES } from '#lib/data/geography';
import { MISSIONS } from '#lib/data/missions';
import { SPEECH_AUDIO_MANIFEST } from '#lib/data/speech-manifest';
import {
	checkCityUnlocked,
	checkMissionUnlocked,
	evaluateClaimEligibility,
	findPrerequisiteMission,
	getCountryMissionChainList,
	getMaxTotalPoints
} from '#lib/scoring/progression';
import { normalizeSpeechKey } from '#lib/utils/audio';
import type { MissionCompletion } from '#lib/types/domain';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

function makeCompletion(missionId: string, points = 100): MissionCompletion {
	return {
		missionId,
		completedAt: '2026-12-28T12:00:00.000Z',
		pointsAwarded: points,
		reflectionNote: 'Completed mission with verified evidence.',
		artifactNote: '',
		miniQuestPassed: true
	};
}

void describe('Dataset Integrity & Sequential Country Unlock Chain', () => {
	void it('maintains valid dataset invariants across all 22 missions, 10 cities, and 6 regions', () => {
		assert.equal(MISSIONS.length, 22);
		assert.equal(CITIES.length, 10);
		assert.equal(COUNTRIES.length, 6);
		assert.equal(getMaxTotalPoints(MISSIONS), 2650);

		const missionIds = new Set(MISSIONS.map((m) => m.id));
		const stampCodes = new Set(MISSIONS.map((m) => m.stampCode));
		const cardIds = new Set(CULTURAL_CARDS.map((c) => c.id));
		const cityIds = new Set(CITIES.map((c) => c.id));
		const countryIds = new Set(COUNTRIES.map((c) => c.id));

		assert.equal(missionIds.size, MISSIONS.length);
		assert.equal(stampCodes.size, MISSIONS.length);

		for (const m of MISSIONS) {
			assert.ok(countryIds.has(m.countryId), `Invalid countryId on ${m.id}`);
			assert.ok(cityIds.has(m.globalContext.cityId), `Invalid cityId on ${m.id}`);
			assert.ok(cardIds.has(m.culturalCardId), `Invalid culturalCardId on ${m.id}`);
		}
	});

	void it('unlocks the first mission of every country in parallel while locking subsequent steps', () => {
		for (const country of COUNTRIES) {
			const chain = getCountryMissionChainList(MISSIONS, country.id);
			assert.ok(chain.length >= 2, `Country ${country.id} should have at least 2 missions`);
			assert.equal(checkMissionUnlocked(MISSIONS, {}, chain[0].id), true);
			assert.equal(checkMissionUnlocked(MISSIONS, {}, chain[1].id), false);
			assert.equal(findPrerequisiteMission(MISSIONS, {}, chain[1].id)?.id, chain[0].id);
		}
	});

	void it('unlocks Osaka only after all 3 Tokyo missions are completed in Japan chain', () => {
		const japanChain = getCountryMissionChainList(MISSIONS, 'japan');
		assert.equal(japanChain.length, 5);
		assert.equal(checkCityUnlocked(MISSIONS, {}, 'tokyo'), true);
		assert.equal(checkCityUnlocked(MISSIONS, {}, 'osaka'), false);

		const partial: Record<string, MissionCompletion> = {
			[japanChain[0].id]: makeCompletion(japanChain[0].id),
			[japanChain[1].id]: makeCompletion(japanChain[1].id)
		};
		assert.equal(checkCityUnlocked(MISSIONS, partial, 'osaka'), false);
		assert.equal(checkMissionUnlocked(MISSIONS, partial, japanChain[2].id), true);
		assert.equal(checkMissionUnlocked(MISSIONS, partial, japanChain[3].id), false);

		const tokyoDone: Record<string, MissionCompletion> = {
			...partial,
			[japanChain[2].id]: makeCompletion(japanChain[2].id)
		};
		assert.equal(checkCityUnlocked(MISSIONS, tokyoDone, 'osaka'), true);
		assert.equal(checkMissionUnlocked(MISSIONS, tokyoDone, japanChain[3].id), true);
		assert.equal(checkMissionUnlocked(MISSIONS, tokyoDone, japanChain[4].id), false);
	});

	void it('enforces anti-duplication and lock guards on mission reward claim', () => {
		const japanChain = getCountryMissionChainList(MISSIONS, 'japan');
		const first = evaluateClaimEligibility(MISSIONS, {}, japanChain[0].id);
		assert.deepEqual(first, { eligible: true, reason: 'ok', points: japanChain[0].points });

		const locked = evaluateClaimEligibility(MISSIONS, {}, japanChain[1].id);
		assert.deepEqual(locked, { eligible: false, reason: 'locked', points: 0 });

		const duplicate = evaluateClaimEligibility(
			MISSIONS,
			{ [japanChain[0].id]: makeCompletion(japanChain[0].id, japanChain[0].points) },
			japanChain[0].id
		);
		assert.deepEqual(duplicate, { eligible: false, reason: 'duplicate', points: 0 });

		const unknown = evaluateClaimEligibility(MISSIONS, {}, 'does-not-exist');
		assert.deepEqual(unknown, { eligible: false, reason: 'not_found', points: 0 });
	});

	void it('provides bundled MP3 pronunciation fallback for all cultural cards', () => {
		for (const card of CULTURAL_CARDS) {
			const key = normalizeSpeechKey(card.expression);
			const url = SPEECH_AUDIO_MANIFEST[key];
			assert.ok(url && url.startsWith('/audio/speech/'), `Missing audio clip for ${card.id}`);
		}
	});
});
