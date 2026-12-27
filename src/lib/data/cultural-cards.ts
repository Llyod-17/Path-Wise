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
	},
	{
		id: 'card-osaka-omotenashi',
		city: { id: 'Osaka', en: 'Osaka' },
		country: { id: 'Jepang', en: 'Japan' },
		languageName: { id: 'Bahasa Jepang', en: 'Japanese' },
		speechLang: 'ja-JP',
		expression: 'Omotenashi (おもてなし)',
		pronunciation: '/o-mo-te-na-shi/',
		meaning: {
			id: 'Melayani tamu dengan tulus, hangat, dan penuh perhatian tanpa mengharap imbalan.',
			en: 'Serving guests sincerely, warmly, and attentively without expecting reward.'
		},
		usageExample: {
			id: 'Menyambut tamu sekolah dengan Omotenashi berarti memastikan mereka merasa nyaman sejak langkah pertama.',
			en: 'Welcoming school guests with Omotenashi means making them comfortable from the first step.'
		},
		culturalFact: {
			id: 'Di Osaka, semangat Omotenashi terlihat dari pedagang pasar yang ramah dan warga yang sigap membantu orang asing menemukan jalan.',
			en: 'In Osaka, Omotenashi shows in friendly market vendors and locals quick to help visitors find their way.'
		},
		relatedMissionId: 'osaka-omotenashi-service'
	},
	{
		id: 'card-busan-uri',
		city: { id: 'Busan', en: 'Busan' },
		country: { id: 'Korea Selatan', en: 'South Korea' },
		languageName: { id: 'Bahasa Korea', en: 'Korean' },
		speechLang: 'ko-KR',
		expression: 'Uri (우리)',
		pronunciation: '/u-ri/',
		meaning: {
			id: 'Kita atau kami yang menunjukkan rasa kebersamaan dan kepemilikan bersama.',
			en: 'We or our, expressing togetherness and shared belonging.'
		},
		usageExample: {
			id: 'Menyebut “sekolah kita” dengan semangat Uri mengajak semua siswa merasa memiliki komunitas yang sama.',
			en: 'Calling it “our school” with the spirit of Uri invites every student to share the same community.'
		},
		culturalFact: {
			id: 'Di kota pesisir seperti Busan, semangat Uri terlihat dari warga yang bergotong royong menjaga pasar ikan dan lingkungan pelabuhan.',
			en: 'In coastal cities like Busan, Uri appears in neighbors working together to care for fish markets and the harbor.'
		},
		relatedMissionId: 'busan-harbor-data-story'
	},
	{
		id: 'card-aarhus-hygge',
		city: { id: 'Aarhus', en: 'Aarhus' },
		country: { id: 'Denmark', en: 'Denmark' },
		languageName: { id: 'Bahasa Denmark', en: 'Danish' },
		speechLang: 'da-DK',
		expression: 'Hygge',
		pronunciation: '/hoo-gah/',
		meaning: {
			id: 'Suasana hangat, nyaman, dan setara saat berkumpul bersama.',
			en: 'A warm, cozy, and equal atmosphere when gathering together.'
		},
		usageExample: {
			id: 'Diskusi kelas yang Hygge membuat setiap siswa merasa aman untuk berpendapat.',
			en: 'A Hygge classroom discussion makes every student feel safe to speak up.'
		},
		culturalFact: {
			id: 'Hygge di Denmark bukan soal barang mahal, melainkan cara sederhana menikmati kebersamaan seperti lilin, teh hangat, dan obrolan santai.',
			en: 'Hygge in Denmark is not about expensive things, but simple ways to enjoy company like candles, warm tea, and easy conversation.'
		},
		relatedMissionId: 'aarhus-hygge-circle'
	},
	{
		id: 'card-manchester-bee',
		city: { id: 'Manchester', en: 'Manchester' },
		country: { id: 'Inggris', en: 'United Kingdom' },
		languageName: { id: 'Bahasa Inggris (UK)', en: 'English (UK)' },
		speechLang: 'en-GB',
		expression: 'Worker Bee',
		pronunciation: '/wur-ker bee/',
		meaning: {
			id: 'Lebah pekerja, simbol kerja keras kolektif warga Manchester.',
			en: 'The worker bee, a symbol of Manchester citizens collective hard work.'
		},
		usageExample: {
			id: 'Semangat Worker Bee tampak saat relawan sekolah menyelesaikan kegiatan bersama tanpa mencari pujian.',
			en: 'The Worker Bee spirit appears when school volunteers finish an event together without seeking praise.'
		},
		culturalFact: {
			id: 'Lebah pekerja menjadi emblem Manchester sejak abad ke-19 dan dipakai untuk merayakan semangat gotong royong serta industri kreatif kota.',
			en: 'The worker bee has been a Manchester emblem since the 19th century, celebrating mutual effort and the city creative scene.'
		},
		relatedMissionId: 'manchester-volunteer-rota'
	}
];

export function getCulturalCardById(id: string): CulturalCard | undefined {
	return CULTURAL_CARDS.find((c) => c.id === id);
}
