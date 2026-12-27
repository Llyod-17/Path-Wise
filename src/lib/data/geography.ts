import type { City, CityId, Country, CountryId } from '#lib/types/domain';

export const COUNTRIES: Country[] = [
	{
		id: 'japan',
		code: 'JPN',
		order: 1,
		label: { id: 'Jepang', en: 'Japan' },
		summary: {
			id: 'Ekspedisi 5 misi lintas Tokyo dan Osaka: keteraturan visual, Kaizen, dan pelayanan ramah.',
			en: 'A 5-mission expedition across Tokyo and Osaka: visual clarity, Kaizen, and thoughtful service.'
		}
	},
	{
		id: 'south-korea',
		code: 'KOR',
		order: 2,
		label: { id: 'Korea Selatan', en: 'South Korea' },
		summary: {
			id: '4 misi di Seoul dan Busan tentang literasi digital, kolaborasi belajar, dan cerita data kota pelabuhan.',
			en: '4 missions in Seoul and Busan on digital literacy, collaborative learning, and harbor data stories.'
		}
	},
	{
		id: 'denmark',
		code: 'DNK',
		order: 3,
		label: { id: 'Denmark', en: 'Denmark' },
		summary: {
			id: '4 misi di Kopenhagen dan Aarhus tentang desain berkelanjutan, aksi hijau, dan kebersamaan Hygge.',
			en: '4 missions in Copenhagen and Aarhus on sustainable design, green action, and Hygge togetherness.'
		}
	},
	{
		id: 'united-kingdom',
		code: 'GBR',
		order: 4,
		label: { id: 'Inggris', en: 'United Kingdom' },
		summary: {
			id: '4 misi di London dan Manchester tentang komunikasi sopan, pitch ide, zine musik, dan relawan komunitas.',
			en: '4 missions in London and Manchester on polite communication, idea pitching, music zines, and community volunteering.'
		}
	},
	{
		id: 'singapore',
		code: 'SGP',
		order: 5,
		label: { id: 'Singapura', en: 'Singapore' },
		summary: {
			id: '3 misi di Singapura tentang perkenalan lintas budaya, panduan multibahasa, dan aksi hemat air.',
			en: '3 missions in Singapore on cross-cultural introductions, multilingual guides, and water-saving action.'
		}
	},
	{
		id: 'global',
		code: 'GLB',
		order: 6,
		label: { id: 'Lintas Negara', en: 'Cross-Border' },
		summary: {
			id: '2 misi jaringan YEN global tentang pertukaran budaya dan kampanye kesadaran komunitas.',
			en: '2 YEN global network missions on cultural exchange and community awareness campaigns.'
		}
	}
];

export const CITIES: City[] = [
	{
		id: 'tokyo',
		countryId: 'japan',
		order: 1,
		label: { id: 'Tokyo', en: 'Tokyo' },
		coordinates: '35.6762° N, 139.6503° E',
		mapX: 815,
		mapY: 215
	},
	{
		id: 'osaka',
		countryId: 'japan',
		order: 2,
		label: { id: 'Osaka', en: 'Osaka' },
		coordinates: '34.6937° N, 135.5023° E',
		mapX: 795,
		mapY: 230
	},
	{
		id: 'seoul',
		countryId: 'south-korea',
		order: 1,
		label: { id: 'Seoul', en: 'Seoul' },
		coordinates: '37.5665° N, 126.9780° E',
		mapX: 778,
		mapY: 212
	},
	{
		id: 'busan',
		countryId: 'south-korea',
		order: 2,
		label: { id: 'Busan', en: 'Busan' },
		coordinates: '35.1796° N, 129.0756° E',
		mapX: 790,
		mapY: 228
	},
	{
		id: 'copenhagen',
		countryId: 'denmark',
		order: 1,
		label: { id: 'Kopenhagen', en: 'Copenhagen' },
		coordinates: '55.6761° N, 12.5683° E',
		mapX: 505,
		mapY: 132
	},
	{
		id: 'aarhus',
		countryId: 'denmark',
		order: 2,
		label: { id: 'Aarhus', en: 'Aarhus' },
		coordinates: '56.1629° N, 10.2039° E',
		mapX: 498,
		mapY: 125
	},
	{
		id: 'london',
		countryId: 'united-kingdom',
		order: 1,
		label: { id: 'London', en: 'London' },
		coordinates: '51.5072° N, 0.1276° W',
		mapX: 468,
		mapY: 148
	},
	{
		id: 'manchester',
		countryId: 'united-kingdom',
		order: 2,
		label: { id: 'Manchester', en: 'Manchester' },
		coordinates: '53.4808° N, 2.2426° W',
		mapX: 462,
		mapY: 142
	},
	{
		id: 'singapore',
		countryId: 'singapore',
		order: 1,
		label: { id: 'Singapura', en: 'Singapore' },
		coordinates: '1.3521° N, 103.8198° E',
		mapX: 730,
		mapY: 315
	},
	{
		id: 'global',
		countryId: 'global',
		order: 1,
		label: { id: 'Jaringan Global YEN', en: 'YEN Global Network' },
		coordinates: '0.0000° N, 20.0000° E',
		mapX: 525,
		mapY: 280
	}
];

export function getCountryById(id: string): Country | undefined {
	return COUNTRIES.find((country) => country.id === id);
}

export function getCityById(id: string): City | undefined {
	return CITIES.find((city) => city.id === id);
}

export function getCitiesByCountry(countryId: CountryId): City[] {
	return CITIES.filter((city) => city.countryId === countryId).sort((a, b) => a.order - b.order);
}

export function getCountryByCityId(cityId: CityId): Country | undefined {
	const city = getCityById(cityId);
	return city ? getCountryById(city.countryId) : undefined;
}
