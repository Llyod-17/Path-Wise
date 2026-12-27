import type {
	AdaptiveBreakdown,
	Mission,
	MissionCategory,
	MissionCompletion,
	ScoredMission,
	Team,
	UserProfile
} from '#lib/types/domain';

const RELATED_CATEGORY: Record<MissionCategory, MissionCategory> = {
	technology: 'leadership',
	language: 'leadership',
	leadership: 'language'
};

function computeInterestScore(mission: Mission, interests: MissionCategory[]): number {
	if (interests.length === 0) return 70;
	if (interests.includes(mission.category)) return 100;
	if (interests.some((interest) => RELATED_CATEGORY[interest] === mission.category)) return 45;
	return 20;
}

function computeTimeScore(missionDuration: number, availableMinutes: number): number {
	if (missionDuration <= availableMinutes) {
		const diff = availableMinutes - missionDuration;
		if (diff <= 15) return 100;
		return 92;
	}
	const overflow = missionDuration - availableMinutes;
	if (overflow <= 15) return 60;
	if (overflow <= 30) return 30;
	return 10;
}

function computeProgressScore(
	mission: Mission,
	completedInCategory: number,
	totalCompleted: number
): number {
	if (mission.level === 'beginner') {
		if (completedInCategory === 0) return 100;
		if (completedInCategory === 1) return 85;
		return 65;
	}
	if (mission.level === 'intermediate') {
		if (completedInCategory >= 2 || totalCompleted >= 3) return 100;
		if (completedInCategory === 1 || totalCompleted >= 1) return 80;
		return 55;
	}
	return totalCompleted >= 4 ? 95 : 40;
}

function computeCommunityScore(mission: Mission, activeTeam: Team | null): number {
	const base = mission.communityRelevance;
	if (activeTeam && activeTeam.focus === mission.category) {
		return Math.min(100, base + 12);
	}
	return base;
}

function buildReason(
	mission: Mission,
	interest: number,
	time: number,
	progress: number,
	community: number,
	availableMinutes: number,
	activeTeam: Team | null
): { id: string; en: string } {
	const reasonsId: string[] = [];
	const reasonsEn: string[] = [];

	const catLabelId: Record<MissionCategory, string> = {
		technology: 'Teknologi',
		language: 'Bahasa',
		leadership: 'Kepemimpinan'
	};
	const catLabelEn: Record<MissionCategory, string> = {
		technology: 'Technology',
		language: 'Language',
		leadership: 'Leadership'
	};

	if (interest >= 90) {
		reasonsId.push(`sesuai minat ${catLabelId[mission.category]}`);
		reasonsEn.push(`matches your ${catLabelEn[mission.category]} interest`);
	}

	if (time >= 90) {
		reasonsId.push(`pas di jendela ${availableMinutes} menit`);
		reasonsEn.push(`fits your ${availableMinutes}-min window`);
	} else if (time < 60) {
		reasonsId.push(`durasi ${mission.durationMinutes} menit sedikit di atas waktumu`);
		reasonsEn.push(`${mission.durationMinutes} min exceeds your current window`);
	}

	if (progress >= 95 && reasonsId.length < 2) {
		reasonsId.push(
			mission.level === 'beginner'
				? 'langkah awal tepat untuk levelmu'
				: 'cocok menaikkan level dari progresmu'
		);
		reasonsEn.push(
			mission.level === 'beginner'
				? 'ideal starting step for your current progress'
				: 'ready to level up based on your progress'
		);
	}

	if (activeTeam && activeTeam.focus === mission.category && reasonsId.length < 2) {
		reasonsId.push(`mendukung fokus tim ${activeTeam.name}`);
		reasonsEn.push(`supports ${activeTeam.name} team focus`);
	} else if (community >= 85 && reasonsId.length < 2) {
		reasonsId.push('berdampak tinggi bagi komunitas sekolah');
		reasonsEn.push('high relevance for community contribution');
	}

	if (reasonsId.length === 0) {
		reasonsId.push('memperluas pengalaman lintas kategori');
		reasonsEn.push('broadens your cross-category skill range');
	}

	return {
		id: `Direkomendasikan karena ${reasonsId.slice(0, 2).join(' dan ')}.`,
		en: `Recommended because it ${reasonsEn.slice(0, 2).join(' and ')}.`
	};
}

export function scoreMission(
	mission: Mission,
	profile: UserProfile,
	completions: Record<string, MissionCompletion>,
	allMissions: Mission[],
	activeTeam: Team | null
): AdaptiveBreakdown {
	const completedList = Object.keys(completions);
	const completedInCategory = completedList.filter((id) => {
		const found = allMissions.find((m) => m.id === id);
		return found?.category === mission.category;
	}).length;

	const interest = computeInterestScore(mission, profile.interests);
	const time = computeTimeScore(mission.durationMinutes, profile.availableMinutes);
	const progress = computeProgressScore(mission, completedInCategory, completedList.length);
	const community = computeCommunityScore(mission, activeTeam);

	const total = Math.round(interest * 0.35 + time * 0.25 + progress * 0.25 + community * 0.15);
	const reason = buildReason(
		mission,
		interest,
		time,
		progress,
		community,
		profile.availableMinutes,
		activeTeam
	);

	return {
		interest,
		time,
		progress,
		community,
		total,
		reason
	};
}

export function rankMissions(
	missions: Mission[],
	profile: UserProfile,
	completions: Record<string, MissionCompletion>,
	activeTeam: Team | null
): ScoredMission[] {
	return missions
		.map((mission) => ({
			mission,
			score: scoreMission(mission, profile, completions, missions, activeTeam),
			completed: Boolean(completions[mission.id])
		}))
		.sort((a, b) => {
			if (a.completed !== b.completed) return a.completed ? 1 : -1;
			if (b.score.total !== a.score.total) return b.score.total - a.score.total;
			return a.mission.durationMinutes - b.mission.durationMinutes;
		});
}
