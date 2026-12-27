import type { Team } from '#lib/types/domain';

export const SEED_TEAMS: Team[] = [
	{
		id: 'team-meridian',
		code: 'YEN-MERIDIAN',
		name: 'Crew Meridian 04',
		region: 'Bandung & Kyoto Track',
		focus: 'technology',
		motto: {
			id: 'Membangun web inklusif yang mudah dipakai siapa saja.',
			en: 'Building inclusive web tools anyone can use.'
		},
		members: [
			{
				id: 'm-tariq',
				name: 'Tariq Rahman',
				school: 'SMKN 4 Bandung',
				points: 350,
				missionsCompleted: 3
			},
			{
				id: 'm-meiling',
				name: 'Mei-Ling Zhou',
				school: 'Singapore Polytechnic Prep',
				points: 250,
				missionsCompleted: 2
			},
			{
				id: 'm-bima',
				name: 'Bima Pratama',
				school: 'SMA Negeri 3 Yogyakarta',
				points: 200,
				missionsCompleted: 2
			}
		]
	},
	{
		id: 'team-nusantara',
		code: 'YEN-NUSANTARA',
		name: 'Nusantara Polyglots',
		region: 'Jakarta & London Track',
		focus: 'language',
		motto: {
			id: 'Menjembatani pelajar lintas negara lewat bahasa yang hangat.',
			en: 'Bridging students across borders with clear, warm language.'
		},
		members: [
			{
				id: 'm-alya',
				name: 'Alya Putri',
				school: 'MAN Insan Cendekia Serpong',
				points: 400,
				missionsCompleted: 3
			},
			{
				id: 'm-haruto',
				name: 'Haruto Sato',
				school: 'Tokyo Youth Exchange',
				points: 300,
				missionsCompleted: 2
			},
			{
				id: 'm-farhan',
				name: 'Farhan Aziz',
				school: 'SMK IDN Boarding School',
				points: 250,
				missionsCompleted: 2
			}
		]
	},
	{
		id: 'team-nordic',
		code: 'YEN-NORDIC',
		name: 'Green Horizon Youth',
		region: 'Surabaya & Copenhagen Track',
		focus: 'leadership',
		motto: {
			id: 'Aksi lingkungan kecil hari ini, budaya sekolah lestari esok hari.',
			en: 'Small eco habits today, sustainable school culture tomorrow.'
		},
		members: [
			{
				id: 'm-salsa',
				name: 'Salsabila N.',
				school: 'SMA Negeri 5 Surabaya',
				points: 350,
				missionsCompleted: 3
			},
			{
				id: 'm-minji',
				name: 'Min-Ji Park',
				school: 'Seoul Global High',
				points: 250,
				missionsCompleted: 2
			}
		]
	},
	{
		id: 'team-atlas',
		code: 'YEN-ATLAS',
		name: 'Atlas Builders',
		region: 'Bogor & Seoul Track',
		focus: 'technology',
		motto: {
			id: 'Belajar cepat, dokumentasikan kontribusi, bagikan ke komunitas.',
			en: 'Learn fast, document real contributions, share with the community.'
		},
		members: [
			{
				id: 'm-rafi',
				name: 'Rafi Akbar',
				school: 'SMK IDN Jonggol',
				points: 250,
				missionsCompleted: 2
			},
			{
				id: 'm-clara',
				name: 'Clara Lim',
				school: 'Kuala Lumpur Youth Hub',
				points: 150,
				missionsCompleted: 1
			}
		]
	}
];
