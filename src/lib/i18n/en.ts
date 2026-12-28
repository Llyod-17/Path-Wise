import type { Dict } from './id';

type DeepString<T> = {
	[K in keyof T]: T[K] extends string ? string : DeepString<T[K]>;
};

export const enDict: DeepString<Dict> = {
	brand: {
		name: 'PathWise',
		subtitle: 'Langkah Dunia',
		tagline: 'Find Your Path. Explore the World. Make an Impact.'
	},
	nav: {
		dashboard: 'Dashboard',
		explore: 'Explore',
		journey: 'Journey',
		countries: 'Countries',
		passport: 'Passport',
		teams: 'Teams',
		settings: 'Settings',
		about: 'About YEN'
	},
	common: {
		minutesShort: 'min',
		points: 'pts',
		stamps: 'stamps',
		missions: 'missions',
		completed: 'Completed',
		available: 'Available',
		all: 'All',
		technology: 'Technology',
		language: 'Language',
		leadership: 'Leadership',
		beginner: 'Beginner',
		intermediate: 'Intermediate',
		advanced: 'Advanced',
		save: 'Save',
		cancel: 'Cancel',
		reset: 'Reset',
		back: 'Back',
		openMission: 'Open Mission',
		reviewMission: 'Review Outcome',
		localDemoNotice:
			'Local Demo Mode: progress is stored in this browser (localStorage) and is not synced across devices.',
		globalInspirationNote:
			'Global cities serve as educational and cultural inspiration, not physical travel locations.'
	},
	landing: {
		heroTitle: 'FIND YOUR PATH. EXPLORE THE WORLD. MAKE AN IMPACT.',
		heroDesc:
			'An adaptive self-development mission platform for Young Explorers Network members. Pick your interests and time window, complete Technology, Language, and Leadership missions, and collect digital passport stamps.',
		startSetup: 'Start Expedition (20 Sec)',
		tryJudgeDemo: 'Try Instant Demo',
		continueApp: 'Continue to Dashboard',
		whyAdaptiveTitle: 'Transparent Adaptive Recommendations',
		whyAdaptiveDesc:
			'Every mission is ranked by 4 explicit factors: 35% Interest, 25% Time Match, 25% Progress Level, and 15% Community Relevance. Zero black box.',
		threeTracksTitle: 'Three Core Tracks, 22 Real Missions',
		threeTracksDesc:
			'Built for high school students aged 15 to 18 with global cultural inspiration and full Indonesian/English bilingual support.',
		passportTitle: 'Digital Passport & Contribution Stamps',
		passportDesc:
			'Each verified completion is recorded once with a unique stamp, points, category progress, and a printable passport sheet.',
		previewMissionLabel: 'Sample MVP Mission Ticket'
	},
	onboarding: {
		title: 'Set Up Your Expedition Passport',
		subtitle:
			'Set your display name, interests, and available time on one screen so Adaptive Journey immediately ranks your best-fit missions.',
		nameLabel: 'Explorer Display Name',
		namePlaceholder: 'Example: Nadia Kusuma',
		schoolLabel: 'School (Optional)',
		schoolPlaceholder: 'Example: Nusantara High School',
		languageLabel: 'Interface Language',
		interestsLabel: 'Pick At Least 1 Core Interest',
		timeLabel: 'Time Available Today',
		submitBtn: 'Enter Expedition Control',
		demoShortcut: 'Or load the instant demo profile (with 2 completed missions)',
		errName: 'Please enter a display name of at least 2 characters.',
		errInterests: 'Please choose at least one interest category.'
	},
	dashboard: {
		greeting: 'Hello',
		subtitle:
			"Today's mission ranking is computed live from your interests, time window, and progress.",
		adaptiveTitle: 'Live Adaptive Journey Controls',
		adaptiveHint:
			'Toggle interests or time below to watch mission scores and ranking update immediately.',
		topPick: 'Top Recommendation Today',
		nextUp: 'Recommended Next',
		matchScore: 'Match Score',
		showBreakdown: 'Inspect Score Breakdown',
		hideBreakdown: 'Hide Breakdown',
		factorInterest: 'Interest (35%)',
		factorTime: 'Time (25%)',
		factorProgress: 'Progress (25%)',
		factorCommunity: 'Community (15%)',
		allDoneTitle: 'All Expedition Missions Completed!',
		allDoneDesc:
			'Every expedition passport stamp has been claimed. Review your record in Passport or reset the demo in Settings.',
		dailyCardTitle: 'Daily Language & Culture Card',
		listenAudio: 'Listen to Pronunciation',
		audioUnsupported: 'This browser does not support built-in speech audio.',
		saveCard: 'Save to Collection',
		savedCard: 'Saved',
		nextCard: 'Next Card',
		progressSummary: 'Progress Summary',
		teamSummary: 'Expedition Team Status',
		noTeamYet:
			'Not in a team yet. Join a YEN crew so your mission points contribute to the team ranking.',
		joinTeamCta: 'Browse or Join a Team',
		viewPassport: 'Open Passport',
		viewAllMissions: 'Browse All Missions'
	},
	explore: {
		title: 'Mission Archive',
		subtitle:
			'Browse all 22 Technology, Language, and Leadership missions across 10 cities. Default sorting uses your live Adaptive Journey score.',
		searchPlaceholder: 'Search mission title, inspiration city, or code (e.g. MSN-001)...',
		levelFilter: 'Difficulty',
		durationFilter: 'Max Duration',
		sortLabel: 'Sort By',
		sortAdaptive: 'Highest Adaptive Score',
		sortFastest: 'Shortest Duration',
		sortPoints: 'Highest Points',
		showingCount: 'Showing',
		ofTotal: 'of',
		resetFilters: 'Reset Filters',
		emptyTitle: 'No missions match these filters',
		emptyDesc:
			'Try adjusting your search query or reset category, difficulty, and duration filters.'
	},
	countries: {
		title: 'Country Expeditions',
		subtitle:
			'Each country has multiple cities unlocked in sequence. Clear every mission in one city to unlock the next city.',
		countryProgress: 'Country Progress',
		citiesLabel: 'cities',
		missionsLabel: 'missions',
		cityClear: 'Cleared',
		cityActive: 'In Progress',
		cityLocked: 'Locked',
		cityLockedHint: 'Clear every mission in the previous city to unlock this city.',
		missionLockedHint: 'Complete the previous mission to unlock this one.',
		openCountry: 'Open Expedition',
		backToCountries: 'All Countries',
		lockedTitle: 'Mission Still Locked',
		lockedDesc: 'This mission unlocks after you complete this prerequisite mission:',
		goToPrerequisite: 'Open Prerequisite Mission',
		previewBadge: 'PREVIEW MODE',
		nextCity: 'Next City',
		allCitiesCleared: 'Every city in this country is cleared!'
	},
	missionDetail: {
		backToExplore: 'Back to Mission Archive',
		objectives: 'Learning Objectives',
		instructions: 'Execution Steps',
		expectedOutput: 'Expected Deliverable',
		globalContext: 'Global Inspiration Context',
		miniQuestBadge: 'Interactive Check',
		miniQuestDone: 'Check Passed',
		focusTimerTitle: 'Focus Timer (Optional Helper)',
		focusTimerNote:
			'The timer is purely a focus aid. Running the timer alone does not award points or complete the mission.',
		startTimer: 'Start',
		pauseTimer: 'Pause',
		resetTimer: 'Reset',
		completionTitle: 'Verification & Claim Passport Stamp',
		criteriaLabel: 'Check all completion criteria you have met:',
		reflectionLabel: 'Short Reflection / Outcome Note (Required, min. 15 chars)',
		reflectionPlaceholder: 'Share what you created or learned from this mission...',
		artifactLabel: 'Work Link / Evidence Note (Optional)',
		artifactPlaceholder: 'Example: https://github.com/... or task summary',
		claimButton: 'Complete Mission & Claim Stamp',
		alreadyCompletedBanner:
			'This mission is already completed and claimed. Per anti-duplication rules, points and stamps are awarded once per mission.',
		errCriteria: 'Please check every completion criterion first.',
		errReflection:
			'Please write at least 15 characters of reflection to document your contribution.',
		errMiniQuest: 'Please complete the interactive check above before claiming your stamp.',
		ceremonyTitle: 'Passport Stamp Unlocked!',
		ceremonyDesc:
			'Your points and contribution entry have been added to your Digital Passport and team score.',
		goToPassport: 'View in Passport',
		nextMission: 'Find Next Mission',
		outlineTitle: 'Expedition Outline',
		sequentialLearning: 'Sequential Learning',
		missionOverview: 'Mission Overview',
		step1Title: 'Briefing & Goals',
		step2Title: 'Execution Steps',
		step3Title: 'Cultural Context',
		step4Title: 'Mini Quest',
		step5Title: 'Focus & Reflection',
		step6Title: 'Verification & Stamp',
		stepLockedHint: 'Complete the previous stage to unlock this one.',
		previewNotice: 'Preview mode: all interactive buttons are disabled until this mission unlocks.',
		prerequisiteLabel: 'Prerequisite',
		claimLocked: 'Mission Locked',
		nextStep: 'Next'
	},
	journey: {
		title: 'Global Journey Map',
		subtitle:
			'Each city node represents an educational inspiration context. Complete linked missions to illuminate routes and unlock checkpoints.',
		unlocked: 'Unlocked',
		locked: 'Not Yet Unlocked',
		selectCityHint: 'Click any city node on the map to inspect its missions and cultural context.',
		timelineTitle: 'Checkpoint Timeline',
		relatedMissions: 'Missions at This Node'
	},
	passport: {
		title: 'Digital Explorer Passport',
		subtitle:
			'Verified record of self-development progress, collected stamps, category mastery, and community contributions.',
		printBtn: 'Print / Save PDF',
		copySummaryBtn: 'Copy Summary',
		copiedSummary: 'Summary copied!',
		stampsSection: 'Collected Passport Stamps',
		categoryProgress: 'Progress by Category',
		savedCardsSection: 'Saved Cultural Cards',
		contributionLedger: 'Verified Contribution History',
		emptyLedgerTitle: 'No contributions recorded yet',
		emptyLedgerDesc:
			'Complete your first mission to unlock a passport stamp and record your contribution here.',
		emptySavedCards:
			'No cultural cards saved yet. Click "Save to Collection" on the Daily Language Card in Dashboard.'
	},
	teams: {
		title: 'YEN Teams & Leaderboard',
		subtitle:
			"Join a team directly or with a join code. Team scores update automatically from members' verified mission points.",
		yourTeam: 'Your Active Team',
		leaveTeam: 'Leave Team',
		joinByCodeTitle: 'Join with Team Code',
		joinCodePlaceholder: 'Enter code (e.g. YEN-MERIDIAN)',
		joinCodeBtn: 'Join',
		codeNotFound:
			'Team code not found. Try: YEN-MERIDIAN, YEN-NUSANTARA, YEN-NORDIC, or YEN-ATLAS.',
		joinedSuccess: 'Joined team successfully!',
		copyCode: 'Copy Code',
		copiedCode: 'Code Copied',
		leaderboardTitle: 'Team Leaderboard (Verified Points)',
		directoryTitle: 'Available Teams',
		joinBtn: 'Join This Team',
		joinedBtn: 'Active Team',
		membersLabel: 'members',
		youTag: 'You'
	},
	settings: {
		title: 'Explorer Profile & Settings',
		subtitle:
			'Updating your interests or available time immediately recalculates Adaptive Journey recommendations.',
		savedToast: 'Settings saved.',
		demoZoneTitle: 'Local Demo Data Controls',
		demoZoneDesc:
			'PathWise MVP data is stored locally in this browser via localStorage. You can load the Judge Demo preset or reset all progress.',
		loadDemoBtn: 'Load Judge Demo Preset',
		resetAllBtn: 'Reset All Progress',
		confirmReset: 'Reset all mission progress, stamps, and profile?'
	},
	about: {
		title: 'About Young Explorers Network (YEN) & PathWise',
		subtitle:
			'Turning student self-development into an adaptive, globally contextualized, and documented journey.',
		sectionMissionTitle: 'Why PathWise Exists',
		sectionMissionBody:
			'Students aged 15 to 18 often struggle to find self-development activities matching their interests and limited time, while real contributions go undocumented. PathWise combines an adaptive mission path with cross-cultural learning.',
		sectionGlobalTitle: 'Global Context Principle',
		sectionGlobalBody:
			'Ten city nodes across six regions on the PathWise map (Tokyo, Osaka, Seoul, Busan, Copenhagen, Aarhus, London, Manchester, Singapore, and the Global YEN Network) serve as educational inspiration for innovation, digital literacy, language, and sustainability. All 22 missions are carried out safely in your school, home, or local community.',
		sectionEngineTitle: 'Transparent Adaptive Journey Formula',
		sectionEngineBody:
			'Recommendation scores are computed deterministically: (Interest x 35%) + (Time Match x 25%) + (Progress Relevance x 25%) + (Community Relevance x 15%). Completed missions are never recommended again and rewards are claimed once.'
	}
};
