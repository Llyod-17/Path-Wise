import type { CulturalCard } from '#lib/types/domain';

export const CULTURAL_CARDS: CulturalCard[] = [
	{
		id: 'card-london-cheers',
		city: { id: 'London', en: 'London' },
		country: { id: 'Inggris', en: 'United Kingdom' },
		languageName: { id: 'Bahasa Inggris (UK)', en: 'English (UK)' },
		speechLang: 'en-GB',
		expression: 'Could you walk me through that?',
		pronunciation: '/kʊd juː wɔːk miː θruː ðæt/',
		meaning: {
			id: 'Bisa jelaskan langkah demi langkah bagian itu?',
			en: 'Can you explain that step by step?'
		},
		usageExample: {
			id: '"Could you walk me through how you built this header?" saat belajar bersama rekan tim.',
			en: '"Could you walk me through how you built this header?" during a peer code review.'
		},
		culturalFact: {
			id: 'Dalam percakapan kerja sama di Inggris, kalimat pertanyaan tidak langsung seperti "Could you..." terdengar hangat, sopan, dan menghargai waktu lawan bicara.',
			en: 'In UK collaborative settings, gentle indirect requests like "Could you..." sound warm, respectful, and attentive to the other person.'
		},
		relatedMissionId: 'daily-expression'
	},
	{
		id: 'card-tokyo-kaizen',
		city: { id: 'Tokyo', en: 'Tokyo' },
		country: { id: 'Jepang', en: 'Japan' },
		languageName: { id: 'Bahasa Jepang', en: 'Japanese' },
		speechLang: 'ja-JP',
		expression: 'Kaizen (改善)',
		pronunciation: '/kai-zen/',
		meaning: {
			id: 'Perubahan menuju lebih baik secara bertahap dan konsisten.',
			en: 'Continuous, steady improvement step by step.'
		},
		usageExample: {
			id: 'Menerapkan Kaizen berarti memperbaiki satu detail kecil di proyekmu setiap hari daripada menunggu sempurna.',
			en: 'Applying Kaizen means refining one small detail in your project every day instead of waiting for perfection.'
		},
		culturalFact: {
			id: 'Konsep Kaizen tidak hanya dipakai di industri teknologi Jepang, tetapi juga oleh siswa saat mengevaluasi kegiatan klub dan proyek sekolah.',
			en: 'Kaizen is practiced not only in Japanese tech companies, but also by students reflecting on school clubs and projects.'
		},
		relatedMissionId: 'build-your-first-profile'
	},
	{
		id: 'card-seoul-gonggam',
		city: { id: 'Seoul', en: 'Seoul' },
		country: { id: 'Korea Selatan', en: 'South Korea' },
		languageName: { id: 'Bahasa Korea', en: 'Korean' },
		speechLang: 'ko-KR',
		expression: 'Gonggam (공감)',
		pronunciation: '/gong-gam/',
		meaning: {
			id: 'Empati dan rasa saling memahami perasaan atau sudut pandang orang lain.',
			en: "Empathy and shared understanding of another person's perspective."
		},
		usageExample: {
			id: 'Poster literasi digital yang kuat dibangun lewat gonggam terhadap kebiasaan pelajar sehari-hari.',
			en: "A strong digital literacy poster starts with gonggam for students' everyday online habits."
		},
		culturalFact: {
			id: 'Kampanye publik anak muda di Seoul banyak mengandalkan pesan empatik yang dekat dengan keseharian, bukan larangan yang kaku.',
			en: 'Youth public campaigns in Seoul rely on empathetic everyday storytelling rather than rigid warnings.'
		},
		relatedMissionId: 'digital-awareness-poster'
	},
	{
		id: 'card-copenhagen-baeredygtig',
		city: { id: 'Kopenhagen', en: 'Copenhagen' },
		country: { id: 'Denmark', en: 'Denmark' },
		languageName: { id: 'Bahasa Denmark', en: 'Danish' },
		speechLang: 'da-DK',
		expression: 'Bæredygtig',
		pronunciation: '/bɛːɐ-dyg-ti/',
		meaning: {
			id: 'Berkelanjutan, secara harfiah berarti mampu menopang masa depan dalam jangka panjang.',
			en: 'Sustainable, literally meaning capable of carrying forward over time.'
		},
		usageExample: {
			id: 'Program sekolah yang bæredygtig tetap berjalan meski panitia awalnya sudah lulus.',
			en: 'A bæredygtig school initiative keeps running even after its first student organizers graduate.'
		},
		culturalFact: {
			id: 'Di Denmark, keberlanjutan diperlakukan sebagai desain praktis sehari-hari: jalur sepeda aman, tempat pilah sampah jelas, dan data energi terbuka.',
			en: 'In Denmark, sustainability is treated as practical everyday design: safe bike lanes, clear sorting bins, and open energy data.'
		},
		relatedMissionId: 'green-school-web'
	},
	{
		id: 'card-singapore-rojak',
		city: { id: 'Singapura', en: 'Singapore' },
		country: { id: 'Singapura', en: 'Singapore' },
		languageName: { id: 'Bahasa Melayu / Inggris SG', en: 'Malay / Singapore English' },
		speechLang: 'en-SG',
		expression: 'Harmony in Diversity',
		pronunciation: '/ˈhɑːm.ə.ni ɪn daɪˈvɜː.sə.ti/',
		meaning: {
			id: 'Harmoni dalam keberagaman bahasa, tradisi, dan latar belakang.',
			en: 'Harmony across diverse languages, traditions, and backgrounds.'
		},
		usageExample: {
			id: 'Memperkenalkan latar belakangmu dengan bahasa yang inklusif membantu tim lintas sekolah cepat akrab.',
			en: 'Introducing your background with inclusive language helps cross-school teams connect quickly.'
		},
		culturalFact: {
			id: 'Singapura memiliki empat bahasa resmi (Inggris, Melayu, Mandarin, Tamil) dan banyak rambu publik ditulis multibahasa agar tidak ada warga yang tertinggal.',
			en: 'Singapore recognizes four official languages (English, Malay, Mandarin, Tamil), using multilingual signage so everyone stays included.'
		},
		relatedMissionId: 'cross-culture-introduction'
	},
	{
		id: 'card-global-ubuntu',
		city: { id: 'Jaringan Global YEN', en: 'YEN Global Network' },
		country: { id: 'Lintas Negara', en: 'Cross-Border' },
		languageName: { id: 'Nguni / Istilah Global', en: 'Nguni / Global Term' },
		speechLang: 'en-US',
		expression: 'Ubuntu',
		pronunciation: '/uː-ˈbʊn-tuː/',
		meaning: {
			id: 'Aku ada karena kita bersama: kemanusiaan yang tumbuh lewat kolaborasi komunitas.',
			en: 'I am because we are: shared humanity grown through community collaboration.'
		},
		usageExample: {
			id: 'Semangat Ubuntu sejalan dengan gotong royong Indonesia saat membangun kampanye sekolah bersama.',
			en: 'The spirit of Ubuntu mirrors Indonesian gotong royong when running a school campaign together.'
		},
		culturalFact: {
			id: 'Nilai kebersamaan seperti Ubuntu (Afrika Selatan) dan Gotong Royong (Indonesia) menunjukkan bahwa empati komunitas adalah bahasa universal.',
			en: 'Shared values like Ubuntu (Southern Africa) and Gotong Royong (Indonesia) show that community care is a universal language.'
		},
		relatedMissionId: 'community-awareness'
	}
];

export function getCulturalCardById(id: string): CulturalCard | undefined {
	return CULTURAL_CARDS.find((c) => c.id === id);
}
