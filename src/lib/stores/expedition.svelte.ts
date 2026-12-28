import { CULTURAL_CARDS } from '#lib/data/cultural-cards';
import { getCitiesByCountry } from '#lib/data/geography';
import { MISSIONS } from '#lib/data/missions';
import { SEED_TEAMS } from '#lib/data/teams';
import { getDict } from '#lib/i18n';
import { rankMissions } from '#lib/scoring/adaptive-journey';
import {
	checkCityUnlocked,
	checkMissionUnlocked,
	evaluateClaimEligibility,
	findPrerequisiteMission,
	getCityMissionsList,
	getCountryMissionChainList,
	getMaxTotalPoints
} from '#lib/scoring/progression';
import {
	createDemoState,
	createFreshState,
	loadStoredState,
	saveStoredState
} from '#lib/storage/local-store';
import type {
	CityId,
	CountryId,
	ExpeditionState,
	Locale,
	Mission,
	MissionCategory,
	MissionCompletion,
	Team
} from '#lib/types/domain';

export interface RankedTeam extends Team {
	totalPoints: number;
	totalMissions: number;
	rank: number;
	hasCurrentUser: boolean;
}

class ExpeditionStore {
	state = $state<ExpeditionState>(createFreshState());
	hydrated = $state(false);

	init() {
		if (this.hydrated) return;
		this.state = loadStoredState();
		this.hydrated = true;
		this.syncHtmlLang();
	}

	private persist() {
		saveStoredState(this.state);
		this.syncHtmlLang();
	}

	private syncHtmlLang() {
		if (typeof document !== 'undefined') {
			document.documentElement.lang = this.state.profile.locale;
		}
	}

	get locale(): Locale {
		return this.state.profile.locale;
	}

	get dict() {
		return getDict(this.state.profile.locale);
	}

	get completionsList(): MissionCompletion[] {
		return Object.values(this.state.completions).sort(
			(a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
		);
	}

	get totalPoints(): number {
		return this.completionsList.reduce((sum, item) => sum + item.pointsAwarded, 0);
	}

	get maxTotalPoints(): number {
		return getMaxTotalPoints(MISSIONS);
	}

	get completedCount(): number {
		return this.completionsList.length;
	}

	get totalMissionsCount(): number {
		return MISSIONS.length;
	}

	get overallProgressPct(): number {
		return Math.round((this.completedCount / MISSIONS.length) * 100);
	}

	get categoryStats() {
		const categories: MissionCategory[] = ['technology', 'language', 'leadership'];
		return categories.map((category) => {
			const inCat = MISSIONS.filter((m) => m.category === category);
			const done = inCat.filter((m) => Boolean(this.state.completions[m.id])).length;
			return {
				category,
				completed: done,
				total: inCat.length,
				percent: inCat.length > 0 ? Math.round((done / inCat.length) * 100) : 0
			};
		});
	}

	get teamsWithLiveScores(): RankedTeam[] {
		const userPoints = this.totalPoints;
		const userMissions = this.completedCount;
		const userName = this.state.profile.displayName || 'Explorer';
		const userSchool = this.state.profile.school || 'Young Explorers Network';
		const activeTeamId = this.state.profile.teamId;

		const computed = SEED_TEAMS.map((team) => {
			const hasCurrentUser = activeTeamId === team.id;
			const members = hasCurrentUser
				? [
						...team.members,
						{
							id: 'current-user',
							name: userName,
							school: userSchool,
							points: userPoints,
							missionsCompleted: userMissions,
							isCurrentUser: true
						}
					].sort((a, b) => b.points - a.points)
				: [...team.members].sort((a, b) => b.points - a.points);

			const totalPoints = members.reduce((sum, m) => sum + m.points, 0);
			const totalMissions = members.reduce((sum, m) => sum + m.missionsCompleted, 0);

			return {
				...team,
				members,
				totalPoints,
				totalMissions,
				hasCurrentUser,
				rank: 0
			};
		}).sort((a, b) => b.totalPoints - a.totalPoints);

		return computed.map((team, idx) => ({ ...team, rank: idx + 1 }));
	}

	get activeTeam(): RankedTeam | null {
		return this.teamsWithLiveScores.find((t) => t.hasCurrentUser) ?? null;
	}

	get rankedMissions() {
		return rankMissions(MISSIONS, this.state.profile, this.state.completions, this.activeTeam);
	}

	get recommendedMissions() {
		return this.rankedMissions.filter(
			(item) => !item.completed && this.isMissionUnlocked(item.mission.id)
		);
	}

	getCityMissions(cityId: CityId): Mission[] {
		return getCityMissionsList(MISSIONS, cityId);
	}

	getCountryMissions(countryId: CountryId): Mission[] {
		return getCountryMissionChainList(MISSIONS, countryId);
	}

	getCountryMissionChain(countryId: CountryId): Mission[] {
		return getCountryMissionChainList(MISSIONS, countryId);
	}

	getPrerequisiteMission(missionId: string): Mission | undefined {
		return findPrerequisiteMission(MISSIONS, this.state.completions, missionId);
	}

	isCityUnlocked(cityId: CityId): boolean {
		return checkCityUnlocked(MISSIONS, this.state.completions, cityId);
	}

	isMissionUnlocked(missionId: string): boolean {
		return checkMissionUnlocked(MISSIONS, this.state.completions, missionId);
	}

	getCityProgress(cityId: CityId) {
		const missions = this.getCityMissions(cityId);
		const completed = missions.filter((m) => Boolean(this.state.completions[m.id])).length;
		return {
			total: missions.length,
			completed,
			allCleared: missions.length > 0 && completed === missions.length,
			unlocked: this.isCityUnlocked(cityId),
			pct: missions.length > 0 ? Math.round((completed / missions.length) * 100) : 0
		};
	}

	getCountryProgress(countryId: CountryId) {
		const missions = this.getCountryMissions(countryId);
		const completed = missions.filter((m) => Boolean(this.state.completions[m.id])).length;
		const cities = getCitiesByCountry(countryId).map((city) => ({
			city,
			progress: this.getCityProgress(city.id)
		}));
		return {
			total: missions.length,
			completed,
			pct: missions.length > 0 ? Math.round((completed / missions.length) * 100) : 0,
			allCleared: missions.length > 0 && completed === missions.length,
			cities
		};
	}

	get dailyCard() {
		return CULTURAL_CARDS[this.state.dailyCardIndex % CULTURAL_CARDS.length];
	}

	setLocale(locale: Locale) {
		this.state.profile.locale = locale;
		this.persist();
	}

	toggleLocale() {
		this.setLocale(this.state.profile.locale === 'id' ? 'en' : 'id');
	}

	completeOnboarding(payload: {
		displayName: string;
		school: string;
		locale: Locale;
		interests: MissionCategory[];
		availableMinutes: number;
	}) {
		this.state.profile = {
			...this.state.profile,
			displayName: payload.displayName.trim(),
			school: payload.school.trim(),
			locale: payload.locale,
			interests: payload.interests,
			availableMinutes: payload.availableMinutes,
			onboarded: true,
			isDemoPreset: false
		};
		this.persist();
	}

	updatePreferences(patch: {
		displayName?: string;
		school?: string;
		interests?: MissionCategory[];
		availableMinutes?: number;
		locale?: Locale;
	}) {
		if (patch.displayName !== undefined) this.state.profile.displayName = patch.displayName.trim();
		if (patch.school !== undefined) this.state.profile.school = patch.school.trim();
		if (patch.interests !== undefined && patch.interests.length > 0) {
			this.state.profile.interests = [...patch.interests];
		}
		if (patch.availableMinutes !== undefined) {
			this.state.profile.availableMinutes = patch.availableMinutes;
		}
		if (patch.locale !== undefined) {
			this.state.profile.locale = patch.locale;
		}
		this.persist();
	}

	toggleInterest(category: MissionCategory) {
		const exists = this.state.profile.interests.includes(category);
		if (exists && this.state.profile.interests.length === 1) {
			return;
		}
		this.state.profile.interests = exists
			? this.state.profile.interests.filter((c) => c !== category)
			: [...this.state.profile.interests, category];
		this.persist();
	}

	setAvailableMinutes(minutes: number) {
		this.state.profile.availableMinutes = minutes;
		this.persist();
	}

	completeMission(
		missionId: string,
		reflectionNote: string,
		artifactNote: string
	): { awarded: boolean; points: number } {
		const check = evaluateClaimEligibility(MISSIONS, this.state.completions, missionId);
		if (!check.eligible) {
			return { awarded: false, points: 0 };
		}
		this.state.completions = {
			...this.state.completions,
			[missionId]: {
				missionId,
				completedAt: new Date().toISOString(),
				pointsAwarded: check.points,
				reflectionNote: reflectionNote.trim(),
				artifactNote: artifactNote.trim(),
				miniQuestPassed: true
			}
		};
		this.persist();
		return { awarded: true, points: check.points };
	}

	joinTeamById(teamId: string) {
		const exists = SEED_TEAMS.some((t) => t.id === teamId);
		if (!exists) return false;
		this.state.profile.teamId = teamId;
		this.persist();
		return true;
	}

	joinTeamByCode(rawCode: string): Team | null {
		const normalized = rawCode.trim().toUpperCase();
		const found = SEED_TEAMS.find((t) => t.code.toUpperCase() === normalized);
		if (!found) return null;
		this.state.profile.teamId = found.id;
		this.persist();
		return found;
	}

	leaveTeam() {
		this.state.profile.teamId = null;
		this.persist();
	}

	toggleSaveCard(cardId: string) {
		const exists = this.state.savedCardIds.includes(cardId);
		this.state.savedCardIds = exists
			? this.state.savedCardIds.filter((id) => id !== cardId)
			: [...this.state.savedCardIds, cardId];
		this.persist();
	}

	nextDailyCard() {
		this.state.dailyCardIndex = (this.state.dailyCardIndex + 1) % CULTURAL_CARDS.length;
		this.persist();
	}

	loadDemoPreset() {
		this.state = createDemoState(this.state.profile.locale);
		this.persist();
	}

	resetAll() {
		const currentLocale = this.state.profile.locale;
		const fresh = createFreshState();
		fresh.profile.locale = currentLocale;
		this.state = fresh;
		this.persist();
	}
}

export const expedition = new ExpeditionStore();
