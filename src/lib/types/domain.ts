export type Locale = 'id' | 'en';

export type CountryId =
	'japan' | 'south-korea' | 'denmark' | 'united-kingdom' | 'singapore' | 'global';

export type CityId =
	| 'tokyo'
	| 'osaka'
	| 'seoul'
	| 'busan'
	| 'copenhagen'
	| 'aarhus'
	| 'london'
	| 'manchester'
	| 'singapore'
	| 'global';

export interface Country {
	id: CountryId;
	code: string;
	label: LocalizedText;
	summary: LocalizedText;
	order: number;
}

export interface City {
	id: CityId;
	countryId: CountryId;
	label: LocalizedText;
	coordinates: string;
	mapX: number;
	mapY: number;
	order: number;
}

export type MissionCategory = 'technology' | 'language' | 'leadership';

export type MissionLevel = 'beginner' | 'intermediate' | 'advanced';

export interface LocalizedText {
	id: string;
	en: string;
}

export interface MythRealityItem {
	myth: LocalizedText;
	reality: LocalizedText;
	isMyth: boolean;
}

export interface QuizQuestion {
	prompt: LocalizedText;
	options: LocalizedText[];
	correctIndex: number;
	explanation: LocalizedText;
}

export interface FlashcardItem {
	front: LocalizedText;
	back: LocalizedText;
	pronunciation?: string;
	speechLang?: string;
}

export type MiniQuest =
	| {
			kind: 'myth-reality';
			title: LocalizedText;
			items: MythRealityItem[];
	  }
	| {
			kind: 'quiz';
			title: LocalizedText;
			questions: QuizQuestion[];
	  }
	| {
			kind: 'flashcards';
			title: LocalizedText;
			cards: FlashcardItem[];
	  };

export interface GlobalContext {
	cityId: CityId;
	cityLabel: LocalizedText;
	countryLabel: LocalizedText;
	coordinates: string;
	mapX: number;
	mapY: number;
	inspirationTitle: LocalizedText;
	inspirationNote: LocalizedText;
}

export interface Mission {
	id: string;
	code: string;
	countryId: CountryId;
	order: number;
	category: MissionCategory;
	level: MissionLevel;
	durationMinutes: number;
	points: number;
	communityRelevance: number;
	title: LocalizedText;
	summary: LocalizedText;
	expectedOutput: LocalizedText;
	objectives: LocalizedText[];
	instructions: LocalizedText[];
	completionCriteria: LocalizedText[];
	globalContext: GlobalContext;
	culturalCardId: string;
	stampCode: string;
	stampTitle: string;
	miniQuest: MiniQuest;
}

export interface CulturalCard {
	id: string;
	city: LocalizedText;
	country: LocalizedText;
	languageName: LocalizedText;
	speechLang: string;
	expression: string;
	pronunciation: string;
	meaning: LocalizedText;
	usageExample: LocalizedText;
	culturalFact: LocalizedText;
	relatedMissionId: string;
}

export interface TeamMember {
	id: string;
	name: string;
	school: string;
	points: number;
	missionsCompleted: number;
	isCurrentUser?: boolean;
}

export interface Team {
	id: string;
	code: string;
	name: string;
	region: string;
	focus: MissionCategory;
	motto: LocalizedText;
	members: TeamMember[];
}

export interface UserProfile {
	displayName: string;
	school: string;
	locale: Locale;
	interests: MissionCategory[];
	availableMinutes: number;
	teamId: string | null;
	onboarded: boolean;
	isDemoPreset: boolean;
	createdAt: string;
}

export interface MissionCompletion {
	missionId: string;
	completedAt: string;
	pointsAwarded: number;
	reflectionNote: string;
	artifactNote: string;
	miniQuestPassed: boolean;
}

export interface ExpeditionState {
	version: 2;
	profile: UserProfile;
	completions: Record<string, MissionCompletion>;
	savedCardIds: string[];
	dailyCardIndex: number;
}

export interface AdaptiveBreakdown {
	interest: number;
	time: number;
	progress: number;
	community: number;
	total: number;
	reason: LocalizedText;
}

export interface ScoredMission {
	mission: Mission;
	score: AdaptiveBreakdown;
	completed: boolean;
}
