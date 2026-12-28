import { getCitiesByCountry, getCityById } from '#lib/data/geography';
import type { CityId, CountryId, Mission, MissionCompletion } from '#lib/types/domain';

export function getMaxTotalPoints(missions: Mission[]): number {
	return missions.reduce((sum, item) => sum + item.points, 0);
}

export function getCityMissionsList(missions: Mission[], cityId: CityId): Mission[] {
	return missions
		.filter((mission) => mission.globalContext.cityId === cityId)
		.sort((a, b) => a.order - b.order);
}

export function getCountryMissionChainList(missions: Mission[], countryId: CountryId): Mission[] {
	return getCitiesByCountry(countryId).flatMap((city) => getCityMissionsList(missions, city.id));
}

export function checkCityUnlocked(
	missions: Mission[],
	completions: Record<string, MissionCompletion>,
	cityId: CityId
): boolean {
	const city = getCityById(cityId);
	if (!city) return false;
	const previousCities = getCitiesByCountry(city.countryId).filter(
		(item) => item.order < city.order
	);
	return previousCities.every((prev) =>
		getCityMissionsList(missions, prev.id).every((mission) => Boolean(completions[mission.id]))
	);
}

export function checkMissionUnlocked(
	missions: Mission[],
	completions: Record<string, MissionCompletion>,
	missionId: string
): boolean {
	const mission = missions.find((item) => item.id === missionId);
	if (!mission) return false;
	if (completions[missionId]) return true;
	const chain = getCountryMissionChainList(missions, mission.countryId);
	const idx = chain.findIndex((item) => item.id === missionId);
	if (idx < 0) return false;
	return chain.slice(0, idx).every((prev) => Boolean(completions[prev.id]));
}

export function findPrerequisiteMission(
	missions: Mission[],
	completions: Record<string, MissionCompletion>,
	missionId: string
): Mission | undefined {
	const mission = missions.find((item) => item.id === missionId);
	if (!mission) return undefined;
	const chain = getCountryMissionChainList(missions, mission.countryId);
	const idx = chain.findIndex((item) => item.id === missionId);
	if (idx <= 0) return undefined;
	for (let i = idx - 1; i >= 0; i -= 1) {
		if (!completions[chain[i].id]) return chain[i];
	}
	return undefined;
}

export function evaluateClaimEligibility(
	missions: Mission[],
	completions: Record<string, MissionCompletion>,
	missionId: string
): { eligible: boolean; reason: 'ok' | 'duplicate' | 'not_found' | 'locked'; points: number } {
	if (completions[missionId]) {
		return { eligible: false, reason: 'duplicate', points: 0 };
	}
	const mission = missions.find((item) => item.id === missionId);
	if (!mission) {
		return { eligible: false, reason: 'not_found', points: 0 };
	}
	if (!checkMissionUnlocked(missions, completions, missionId)) {
		return { eligible: false, reason: 'locked', points: 0 };
	}
	return { eligible: true, reason: 'ok', points: mission.points };
}
