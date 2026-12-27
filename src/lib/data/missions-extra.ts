import type { GlobalContext, Mission } from '#lib/types/domain';

const OSAKA_CONTEXT = {
	cityId: 'osaka' as const,
	cityLabel: { id: 'Osaka', en: 'Osaka' },
	countryLabel: { id: 'Jepang', en: 'Japan' },
	coordinates: '34.6937° N, 135.5023° E',
	mapX: 795,
	mapY: 230
};

const BUSAN_CONTEXT = {
	cityId: 'busan' as const,
	cityLabel: { id: 'Busan', en: 'Busan' },
	countryLabel: { id: 'Korea Selatan', en: 'South Korea' },
	coordinates: '35.1796° N, 129.0756° E',
	mapX: 790,
	mapY: 228
};

const AARHUS_CONTEXT = {
	cityId: 'aarhus' as const,
	cityLabel: { id: 'Aarhus', en: 'Aarhus' },
	countryLabel: { id: 'Denmark', en: 'Denmark' },
	coordinates: '56.1629° N, 10.2039° E',
	mapX: 498,
	mapY: 125
};

const MANCHESTER_CONTEXT = {
	cityId: 'manchester' as const,
	cityLabel: { id: 'Manchester', en: 'Manchester' },
	countryLabel: { id: 'Inggris', en: 'United Kingdom' },
	coordinates: '53.4808° N, 2.2426° W',
	mapX: 462,
	mapY: 142
};

const TOKYO_CONTEXT = {
	cityId: 'tokyo' as const,
	cityLabel: { id: 'Tokyo', en: 'Tokyo' },
	countryLabel: { id: 'Jepang', en: 'Japan' },
	coordinates: '35.6762° N, 139.6503° E',
	mapX: 815,
	mapY: 215
};

const SEOUL_CONTEXT = {
	cityId: 'seoul' as const,
	cityLabel: { id: 'Seoul', en: 'Seoul' },
	countryLabel: { id: 'Korea Selatan', en: 'South Korea' },
	coordinates: '37.5665° N, 126.9780° E',
	mapX: 778,
	mapY: 212
};

const LONDON_CONTEXT = {
	cityId: 'london' as const,
	cityLabel: { id: 'London', en: 'London' },
	countryLabel: { id: 'Inggris', en: 'United Kingdom' },
	coordinates: '51.5072° N, 0.1276° W',
	mapX: 468,
	mapY: 148
};

const SINGAPORE_CONTEXT = {
	cityId: 'singapore' as const,
	cityLabel: { id: 'Singapura', en: 'Singapore' },
	countryLabel: { id: 'Singapura', en: 'Singapore' },
	coordinates: '1.3521° N, 103.8198° E',
	mapX: 730,
	mapY: 315
};

function withInspiration(
	base: Omit<GlobalContext, 'inspirationTitle' | 'inspirationNote'>,
	inspirationTitle: GlobalContext['inspirationTitle'],
	inspirationNote: GlobalContext['inspirationNote']
): GlobalContext {
	return { ...base, inspirationTitle, inspirationNote };
}

export const NEW_MISSIONS: Mission[] = [
	{
		id: 'tokyo-transit-signage',
		code: 'MSN-010',
		countryId: 'japan',
		order: 3,
		category: 'technology',
		level: 'beginner',
		durationMinutes: 40,
		points: 100,
		communityRelevance: 84,
		title: {
			id: 'Rancang Papan Petunjuk Stasiun Ramah Pengguna',
			en: 'Design a User-Friendly Station Signage Board'
		},
		summary: {
			id: 'Buat rancangan papan petunjuk sederhana untuk lorong sekolah atau stasiun dengan ikon, warna, dan teks yang langsung terbaca dalam hitungan detik.',
			en: 'Create a simple wayfinding board for a school hallway or station with icons, color, and text readable in seconds.'
		},
		expectedOutput: {
			id: 'Satu papan petunjuk digital (gambar/HTML) berisi 4 tujuan, ikon konsisten, dan hierarki teks yang jelas.',
			en: 'One digital wayfinding board (image/HTML) with 4 destinations, consistent icons, and clear text hierarchy.'
		},
		objectives: [
			{
				id: 'Menerapkan prinsip keterbacaan cepat pada informasi ruang publik.',
				en: 'Apply fast-readability principles to public space information.'
			},
			{
				id: 'Menyusun ikon dan warna yang konsisten untuk mengurangi kebingungan.',
				en: 'Use consistent icons and color to reduce confusion.'
			}
		],
		instructions: [
			{
				id: 'Pilih 4 tujuan penting di sekolahmu (perpustakaan, ruang guru, kantin, laboratorium).',
				en: 'Pick 4 key destinations in your school (library, staff room, canteen, lab).'
			},
			{
				id: 'Gunakan maksimal 2 jenis huruf dan 3 warna utama, lalu uji dari jarak 2 meter.',
				en: 'Use at most 2 typefaces and 3 main colors, then test readability from 2 meters away.'
			}
		],
		completionCriteria: [
			{
				id: 'Papan memuat 4 tujuan dengan ikon yang konsisten.',
				en: 'Board includes 4 destinations with consistent icons.'
			},
			{
				id: 'Hierarki judul, arah, dan keterangan terbaca jelas dari kejauhan.',
				en: 'Title, direction, and detail hierarchy reads clearly from a distance.'
			}
		],
		globalContext: withInspiration(
			TOKYO_CONTEXT,
			{
				id: 'Inspirasi Papan Petunjuk Stasiun Tokyo',
				en: 'Inspiration from Tokyo Station Wayfinding'
			},
			{
				id: 'Sistem papan petunjuk di Tokyo menggabungkan warna jalur, nomor peron, dan ikon sederhana agar pengunjung bergerak tanpa ragu. Konteks ini adalah inspirasi edukatif.',
				en: 'Tokyo wayfinding combines line colors, platform numbers, and simple icons so visitors move without hesitation. This is educational inspiration.'
			}
		),
		culturalCardId: 'card-tokyo-kaizen',
		stampCode: 'TYO-WAY-10',
		stampTitle: 'TOKYO WAYFINDING',
		miniQuest: {
			kind: 'quiz',
			title: {
				id: 'Cek Cepat: Prinsip Papan Petunjuk',
				en: 'Quick Check: Wayfinding Principles'
			},
			questions: [
				{
					prompt: {
						id: 'Apa tujuan utama papan petunjuk yang baik?',
						en: 'What is the main goal of good wayfinding signage?'
					},
					options: [
						{
							id: 'Memuat sebanyak mungkin informasi dalam satu papan',
							en: 'Fit as much information as possible on one board'
						},
						{
							id: 'Membantu orang menemukan arah dengan cepat tanpa ragu',
							en: 'Help people find direction quickly and confidently'
						},
						{
							id: 'Menggunakan sebanyak mungkin warna agar menarik',
							en: 'Use as many colors as possible to look attractive'
						}
					],
					correctIndex: 1,
					explanation: {
						id: 'Papan petunjuk yang baik mengurangi beban berpikir dan langsung menunjukkan arah.',
						en: 'Good signage reduces cognitive load and points people in the right direction instantly.'
					}
				}
			]
		}
	},
	{
		id: 'osaka-community-market',
		code: 'MSN-011',
		countryId: 'japan',
		order: 1,
		category: 'technology',
		level: 'beginner',
		durationMinutes: 45,
		points: 100,
		communityRelevance: 88,
		title: {
			id: 'Katalog Digital Pasar Komunitas Osaka',
			en: 'Osaka Community Market Digital Catalog'
		},
		summary: {
			id: 'Buat katalog digital sederhana untuk 5 stan pasar atau bazar sekolah, lengkap dengan nama penjual, produk unggulan, dan jam buka.',
			en: 'Build a simple digital catalog for 5 stalls at a school market or bazaar with vendor names, featured products, and opening hours.'
		},
		expectedOutput: {
			id: 'Satu halaman katalog berisi 5 kartu stan yang mudah dipindai di ponsel.',
			en: 'One catalog page with 5 stall cards that are easy to scan on mobile.'
		},
		objectives: [
			{
				id: 'Mengorganisir informasi stan pasar menjadi kartu yang konsisten.',
				en: 'Organize market stall information into consistent cards.'
			},
			{
				id: 'Membuat tampilan katalog responsif dan ramah pembaca ponsel.',
				en: 'Make the catalog responsive and mobile-friendly.'
			}
		],
		instructions: [
			{
				id: 'Kumpulkan data 5 stan: nama, 2 produk, rentang harga, dan jam buka.',
				en: 'Collect data for 5 stalls: name, 2 products, price range, and hours.'
			},
			{
				id: 'Susun kartu dengan urutan yang sama: nama, produk, harga, jam buka.',
				en: 'Use the same card order: name, products, price, hours.'
			},
			{
				id: 'Pastikan teks tidak terpotong saat dibuka di layar ponsel 375px.',
				en: 'Ensure text does not overflow on a 375px mobile screen.'
			}
		],
		completionCriteria: [
			{
				id: 'Katalog memuat 5 stan dengan informasi konsisten.',
				en: 'Catalog includes 5 stalls with consistent information.'
			},
			{
				id: 'Tampilan tetap rapi dan terbaca di layar ponsel.',
				en: 'Layout remains tidy and readable on mobile.'
			}
		],
		globalContext: withInspiration(
			OSAKA_CONTEXT,
			{
				id: 'Inspirasi Pasar Kuromon & Keramahan Osaka',
				en: 'Inspiration from Kuromon Market & Osaka Hospitality'
			},
			{
				id: 'Pasar seperti Kuromon di Osaka menampilkan banyak stan dalam ruang rapat; papan nama dan label harga yang jelas membantu pembeli memilih cepat. Konteks ini inspirasi edukatif.',
				en: 'Markets like Kuromon in Osaka pack many stalls into tight spaces; clear signs and price labels help shoppers choose fast. This is educational inspiration.'
			}
		),
		culturalCardId: 'card-osaka-omotenashi',
		stampCode: 'OSA-MKT-11',
		stampTitle: 'OSAKA MARKET',
		miniQuest: {
			kind: 'quiz',
			title: {
				id: 'Cek Cepat: Katalog Pasar Digital',
				en: 'Quick Check: Digital Market Catalog'
			},
			questions: [
				{
					prompt: {
						id: 'Urutan informasi stan yang paling mudah dipindai pembeli adalah...',
						en: 'Which stall information order is easiest for shoppers to scan?'
					},
					options: [
						{
							id: 'Nama stan, produk unggulan, harga, jam buka',
							en: 'Stall name, featured products, price, opening hours'
						},
						{
							id: 'Sejarah stan, daftar lengkap semua barang, foto acak',
							en: 'Stall history, complete item list, random photos'
						},
						{
							id: 'Harga, jam buka, nama stan, produk',
							en: 'Price, opening hours, stall name, products'
						}
					],
					correctIndex: 0,
					explanation: {
						id: 'Pembeli mencari nama, apa yang dijual, lalu harga dan ketersediaan.',
						en: 'Shoppers look for the name, what is sold, then price and availability.'
					}
				}
			]
		}
	},
	{
		id: 'osaka-omotenashi-service',
		code: 'MSN-012',
		countryId: 'japan',
		order: 2,
		category: 'leadership',
		level: 'intermediate',
		durationMinutes: 50,
		points: 150,
		communityRelevance: 90,
		title: {
			id: 'Panduan Layanan Ramah Omotenashi Sekolah',
			en: 'Osaka Omotenashi School Service Guide'
		},
		summary: {
			id: 'Susun panduan 5 langkah menyambut tamu sekolah (orang tua, alumni, atau tamu lintas sekolah) dengan sikap ramah, sigap, dan tulus.',
			en: 'Create a 5-step guide for welcoming school guests (parents, alumni, or visiting peers) with warmth, attentiveness, and sincerity.'
		},
		expectedOutput: {
			id: 'Kartu panduan 1 halaman berisi 5 langkah menyambut tamu dan 3 kalimat sapaan.',
			en: 'A one-page guide card with 5 guest-welcoming steps and 3 greeting lines.'
		},
		objectives: [
			{
				id: 'Memahami makna Omotenashi: melayani tanpa mengharap imbalan.',
				en: 'Understand Omotenashi: serving guests sincerely without expecting reward.'
			},
			{
				id: 'Menyusun alur penyambutan tamu yang jelas dan mudah diikuti siswa lain.',
				en: 'Create a clear guest welcome flow other students can follow.'
			}
		],
		instructions: [
			{
				id: 'Pilih situasi nyata di sekolahmu, misalnya kunjungan orang tua atau tim sekolah lain.',
				en: 'Pick a real school scenario, such as a parent visit or a peer school team.'
			},
			{
				id: 'Tuliskan 5 langkah dari menyambut di gerbang hingga mengantar pulang.',
				en: 'Write 5 steps from greeting at the gate to seeing guests off.'
			},
			{
				id: 'Uji panduanmu dengan teman yang berperan sebagai tamu selama 2 menit.',
				en: 'Test your guide with a friend role-playing as a guest for 2 minutes.'
			}
		],
		completionCriteria: [
			{
				id: 'Panduan memuat 5 langkah berurutan yang praktis.',
				en: 'Guide includes 5 practical sequential steps.'
			},
			{
				id: 'Ada minimal 3 kalimat sapaan yang sopan dan hangat.',
				en: 'Includes at least 3 polite and warm greeting lines.'
			}
		],
		globalContext: withInspiration(
			OSAKA_CONTEXT,
			{
				id: 'Inspirasi Budaya Omotenashi Osaka',
				en: 'Inspiration from Osaka Omotenashi Culture'
			},
			{
				id: 'Omotenashi adalah budaya melayani tamu dengan tulus dan memperhatikan detail kecil. Osaka dikenal dengan keramahan pedagang dan warga yang hangat. Konteks ini inspirasi edukatif.',
				en: 'Omotenashi is a culture of serving guests sincerely with attention to small details. Osaka is known for warm merchant and neighborhood hospitality. This is educational inspiration.'
			}
		),
		culturalCardId: 'card-osaka-omotenashi',
		stampCode: 'OSA-HOST-12',
		stampTitle: 'OSAKA OMOTENASHI',
		miniQuest: {
			kind: 'myth-reality',
			title: {
				id: 'Mitos vs Realita: Layanan Omotenashi',
				en: 'Myth vs Reality: Omotenashi Service'
			},
			items: [
				{
					myth: {
						id: 'Omotenashi berarti melayani tamu agar mendapat pujian atau hadiah.',
						en: 'Omotenashi means serving guests to receive praise or rewards.'
					},
					reality: {
						id: 'Omotenashi dilakukan dengan tulus dan penuh perhatian tanpa mengharap imbalan.',
						en: 'Omotenashi is sincere, attentive service without expecting anything in return.'
					},
					isMyth: true
				},
				{
					myth: {
						id: 'Memperhatikan detail kecil saat menyambut tamu membuat mereka merasa dihargai.',
						en: 'Paying attention to small details makes guests feel valued.'
					},
					reality: {
						id: 'Benar. Detail seperti menyebut nama tamu dan menunjukkan arah dengan jelas adalah inti Omotenashi.',
						en: 'True. Details like greeting guests by name and showing clear directions are at the heart of Omotenashi.'
					},
					isMyth: false
				}
			]
		}
	},
	{
		id: 'seoul-study-sprint',
		code: 'MSN-013',
		countryId: 'south-korea',
		order: 2,
		category: 'leadership',
		level: 'beginner',
		durationMinutes: 35,
		points: 100,
		communityRelevance: 85,
		title: {
			id: 'Sprint Belajar Kolaboratif ala Seoul',
			en: 'Seoul Collaborative Study Sprint'
		},
		summary: {
			id: 'Rancang sesi belajar kelompok 25 menit dengan pembagian peran, target kecil, dan refleksi singkat di akhir sesi.',
			en: 'Design a 25-minute group study session with clear roles, a small goal, and a short reflection at the end.'
		},
		expectedOutput: {
			id: 'Kartu rencana sprint belajar berisi 3 peran, 3 target sesi, dan 3 pertanyaan refleksi.',
			en: 'A study sprint plan card with 3 roles, 3 session goals, and 3 reflection questions.'
		},
		objectives: [
			{
				id: 'Membagi peran belajar kelompok agar semua anggota aktif.',
				en: 'Assign group learning roles so every member participates.'
			},
			{
				id: 'Menutup sesi belajar dengan refleksi yang membangun empati.',
				en: 'Close the study session with an empathy-building reflection.'
			}
		],
		instructions: [
			{
				id: 'Tentukan 1 topik pelajaran dan 3 target kecil yang bisa selesai dalam 25 menit.',
				en: 'Choose one subject topic and 3 small goals achievable in 25 minutes.'
			},
			{
				id: 'Bagi peran: Pemimpin Waktu, Pencatat, dan Penanya.',
				en: 'Assign roles: Time Keeper, Note Taker, and Questioner.'
			},
			{
				id: 'Tutup dengan 3 pertanyaan refleksi: apa yang jelas, apa yang sulit, siapa yang perlu dibantu.',
				en: 'Close with 3 reflection questions: what is clear, what is hard, who needs help.'
			}
		],
		completionCriteria: [
			{
				id: 'Rencana memuat 3 peran dan 3 target yang realistis.',
				en: 'Plan includes 3 roles and 3 realistic goals.'
			},
			{
				id: 'Ada sesi refleksi singkat di akhir kegiatan.',
				en: 'Includes a short reflection at the end.'
			}
		],
		globalContext: withInspiration(
			SEOUL_CONTEXT,
			{
				id: 'Inspirasi Budaya Belajar Kelompok Seoul',
				en: 'Inspiration from Seoul Group Study Culture'
			},
			{
				id: 'Pelajar di Seoul banyak memanfaatkan ruang belajar bersama dan kelompok diskusi kecil untuk saling menjelaskan materi. Konteks ini inspirasi edukatif.',
				en: 'Students in Seoul often use shared study spaces and small discussion groups to explain concepts to each other. This is educational inspiration.'
			}
		),
		culturalCardId: 'card-seoul-gonggam',
		stampCode: 'SEL-SPRINT-13',
		stampTitle: 'SEOUL STUDY SPRINT',
		miniQuest: {
			kind: 'quiz',
			title: {
				id: 'Cek Cepat: Peran dalam Sprint Belajar',
				en: 'Quick Check: Study Sprint Roles'
			},
			questions: [
				{
					prompt: {
						id: 'Mengapa setiap anggota kelompok sebaiknya punya peran yang jelas?',
						en: 'Why should each group member have a clear role?'
					},
					options: [
						{
							id: 'Agar semua ikut berkontribusi dan sesi tetap terarah',
							en: 'So everyone contributes and the session stays focused'
						},
						{
							id: 'Agar hanya satu orang yang mengerjakan semuanya',
							en: 'So only one person does all the work'
						},
						{
							id: 'Agar sesi belajar selesai tanpa diskusi',
							en: 'So the session finishes without discussion'
						}
					],
					correctIndex: 0,
					explanation: {
						id: 'Peran yang jelas membuat tanggung jawab terbagi dan diskusi lebih hidup.',
						en: 'Clear roles distribute responsibility and make discussion more active.'
					}
				}
			]
		}
	},
	{
		id: 'busan-harbor-data-story',
		code: 'MSN-014',
		countryId: 'south-korea',
		order: 1,
		category: 'technology',
		level: 'intermediate',
		durationMinutes: 50,
		points: 150,
		communityRelevance: 88,
		title: {
			id: 'Cerita Data Pelabuhan Busan',
			en: 'Busan Harbor Data Story'
		},
		summary: {
			id: 'Ubah data sederhana (misalnya jumlah sampah kelas atau lalu lintas barang di kantin) menjadi satu infografis bercerita dengan pesan yang jujur.',
			en: 'Turn simple data (such as classroom waste counts or canteen item flow) into a storytelling infographic with an honest message.'
		},
		expectedOutput: {
			id: 'Satu infografis digital berisi 1 temuan utama, 2 data pendukung, dan 1 rekomendasi.',
			en: 'One digital infographic with 1 key finding, 2 supporting data points, and 1 recommendation.'
		},
		objectives: [
			{
				id: 'Menyajikan data sederhana secara visual tanpa memanipulasi angka.',
				en: 'Present simple data visually without manipulating numbers.'
			},
			{
				id: 'Menarik kesimpulan yang jujur dan relevan bagi komunitas.',
				en: 'Draw honest conclusions relevant to the community.'
			}
		],
		instructions: [
			{
				id: 'Kumpulkan data 3 hari dari lingkungan sekolahmu dan catat sumbernya.',
				en: 'Collect 3 days of data from your school environment and note its source.'
			},
			{
				id: 'Pilih satu grafik paling sederhana yang jelas menunjukkan temuan utama.',
				en: 'Choose the simplest chart that clearly shows the key finding.'
			},
			{
				id: 'Tulis rekomendasi 1 kalimat yang bisa langsung dicoba komunitas.',
				en: 'Write a one-sentence recommendation the community can try right away.'
			}
		],
		completionCriteria: [
			{
				id: 'Infografis memuat sumber data dan temuan utama yang jelas.',
				en: 'Infographic states data source and a clear key finding.'
			},
			{
				id: 'Ada minimal 2 data pendukung dan 1 rekomendasi praktis.',
				en: 'Includes at least 2 supporting data points and 1 practical recommendation.'
			}
		],
		globalContext: withInspiration(
			BUSAN_CONTEXT,
			{
				id: 'Inspirasi Pelabuhan & Data Kota Busan',
				en: 'Inspiration from Busan Harbor & City Data'
			},
			{
				id: 'Sebagai kota pelabuhan besar, Busan bergantung pada data arus barang dan cuaca yang disajikan ringkas untuk banyak pihak. Konteks ini inspirasi edukatif.',
				en: 'As a major port city, Busan relies on cargo and weather data presented concisely for many audiences. This is educational inspiration.'
			}
		),
		culturalCardId: 'card-busan-uri',
		stampCode: 'BUS-DATA-14',
		stampTitle: 'BUSAN DATA STORY',
		miniQuest: {
			kind: 'quiz',
			title: {
				id: 'Cek Cepat: Integritas Data Visual',
				en: 'Quick Check: Visual Data Integrity'
			},
			questions: [
				{
					prompt: {
						id: 'Jika data yang terkumpul sangat sedikit, apa yang paling jujur dilakukan?',
						en: 'If very little data was collected, what is the most honest thing to do?'
					},
					options: [
						{
							id: 'Membesar-besarkan angka agar terlihat meyakinkan',
							en: 'Exaggerate numbers to look convincing'
						},
						{
							id: 'Menyebut jumlah data yang ada dan keterbatasannya',
							en: 'State the amount of data and its limitations'
						},
						{
							id: 'Menyalin data dari sekolah lain tanpa sumber',
							en: 'Copy data from another school without source'
						}
					],
					correctIndex: 1,
					explanation: {
						id: 'Transparansi tentang keterbatasan data membuat kesimpulan lebih dipercaya.',
						en: 'Transparency about data limits makes conclusions more trustworthy.'
					}
				}
			]
		}
	},
	{
		id: 'busan-coastal-story-card',
		code: 'MSN-015',
		countryId: 'south-korea',
		order: 2,
		category: 'language',
		level: 'beginner',
		durationMinutes: 40,
		points: 100,
		communityRelevance: 82,
		title: {
			id: 'Kartu Cerita Budaya Pesisir Busan',
			en: 'Busan Coastal Culture Story Card'
		},
		summary: {
			id: 'Tulis kartu cerita dua bahasa tentang satu kebiasaan masyarakat pesisir, misalnya kebersamaan nelayan atau kuliner pasar ikan.',
			en: 'Write a bilingual story card about one coastal community habit, such as fishermen solidarity or fish market food culture.'
		},
		expectedOutput: {
			id: 'Satu kartu cerita 4 kalimat dalam Bahasa Indonesia dan Inggris.',
			en: 'One story card with 4 sentences in Indonesian and English.'
		},
		objectives: [
			{
				id: 'Menuliskan informasi budaya secara ringkas dan empatik.',
				en: 'Write cultural information concisely and empathetically.'
			},
			{
				id: 'Melatih penerjemahan dua bahasa yang natural.',
				en: 'Practice natural two-way translation.'
			}
		],
		instructions: [
			{
				id: 'Pilih satu tema budaya pesisir dan lakukan riset singkat dari sumber terpercaya.',
				en: 'Choose one coastal culture theme and do short research from reliable sources.'
			},
			{
				id: 'Tulis 4 kalimat dalam bahasa Indonesia lalu terjemahkan ke bahasa Inggris.',
				en: 'Write 4 sentences in Indonesian then translate them into English.'
			}
		],
		completionCriteria: [
			{
				id: 'Kartu cerita memuat 4 kalimat bermakna dalam dua bahasa.',
				en: 'Story card has 4 meaningful sentences in both languages.'
			},
			{
				id: 'Isi menghargai budaya lokal tanpa stereotip.',
				en: 'Content respects local culture without stereotypes.'
			}
		],
		globalContext: withInspiration(
			BUSAN_CONTEXT,
			{
				id: 'Inspirasi Budaya Pesisir Busan',
				en: 'Inspiration from Busan Coastal Culture'
			},
			{
				id: 'Kehidupan pesisir Busan erat dengan pasar ikan, tradisi bahari, dan semangat kebersamaan warga. Konteks ini inspirasi edukatif.',
				en: 'Busan coastal life is closely tied to fish markets, maritime traditions, and community togetherness. This is educational inspiration.'
			}
		),
		culturalCardId: 'card-busan-uri',
		stampCode: 'BUS-STORY-15',
		stampTitle: 'BUSAN STORY',
		miniQuest: {
			kind: 'flashcards',
			title: {
				id: 'Tebak Kartu: Ungkapan Kolaborasi Pesisir',
				en: 'Flashcards: Coastal Collaboration Phrases'
			},
			cards: [
				{
					front: { id: '"Together we row."', en: '"Together we row."' },
					back: {
						id: 'Artinya: "Bersama kita mendayung." Menggambarkan kerja sama tim yang solid.',
						en: 'Means: we move forward together through teamwork.'
					},
					pronunciation: 'tuh-geth-er wee roh',
					speechLang: 'en-US'
				},
				{
					front: { id: '"Many hands make light work."', en: '"Many hands make light work."' },
					back: {
						id: 'Artinya: "Pekerjaan berat jadi ringan jika dikerjakan bersama."',
						en: 'Means: a big task becomes light when shared.'
					},
					pronunciation: 'men-ee handz mayk lyt wurk',
					speechLang: 'en-US'
				}
			]
		}
	},
	{
		id: 'aarhus-bike-route-map',
		code: 'MSN-016',
		countryId: 'denmark',
		order: 1,
		category: 'technology',
		level: 'beginner',
		durationMinutes: 40,
		points: 100,
		communityRelevance: 86,
		title: {
			id: 'Peta Rute Sepeda Aman Sekolah Aarhus',
			en: 'Aarhus Safe School Bike Route Map'
		},
		summary: {
			id: 'Buat peta sederhana rute sepeda atau jalan kaki aman dari 3 titik rumah siswa menuju sekolah, lengkap dengan penanda titik rawan.',
			en: 'Create a simple safe bike or walking route map from 3 student home points to school, marking tricky spots.'
		},
		expectedOutput: {
			id: 'Satu peta digital sederhana dengan 3 rute, legenda, dan 2 titik peringatan.',
			en: 'One simple digital map with 3 routes, a legend, and 2 caution points.'
		},
		objectives: [
			{
				id: 'Membaca dan menyederhanakan informasi rute menjadi peta yang mudah dipahami.',
				en: 'Read and simplify route information into an easy-to-understand map.'
			},
			{
				id: 'Menandai titik rawan agar pejalan kaki dan pesepeda lebih waspada.',
				en: 'Mark tricky spots so pedestrians and cyclists stay alert.'
			}
		],
		instructions: [
			{
				id: 'Catat 3 rute menuju sekolah dan tandai persimpangan yang ramai.',
				en: 'Note 3 routes to school and mark busy intersections.'
			},
			{
				id: 'Gunakan warna berbeda untuk rute aman dan titik rawan, lalu beri legenda.',
				en: 'Use different colors for safe routes and caution spots, then add a legend.'
			}
		],
		completionCriteria: [
			{
				id: 'Peta memuat 3 rute dan minimal 2 titik peringatan.',
				en: 'Map includes 3 routes and at least 2 caution points.'
			},
			{
				id: 'Legenda dan simbol mudah dipahami.',
				en: 'Legend and symbols are easy to understand.'
			}
		],
		globalContext: withInspiration(
			AARHUS_CONTEXT,
			{
				id: 'Inspirasi Kota Sepeda Aarhus',
				en: 'Inspiration from Aarhus Cycling City'
			},
			{
				id: 'Aarhus mendorong warga bersepeda dengan jalur yang aman dan terhubung ke sekolah serta pusat kota. Konteks ini inspirasi edukatif.',
				en: 'Aarhus encourages cycling with safe lanes connected to schools and the city center. This is educational inspiration.'
			}
		),
		culturalCardId: 'card-aarhus-hygge',
		stampCode: 'AAR-BIKE-16',
		stampTitle: 'AARHUS BIKE MAP',
		miniQuest: {
			kind: 'quiz',
			title: {
				id: 'Cek Cepat: Peta Rute Aman',
				en: 'Quick Check: Safe Route Maps'
			},
			questions: [
				{
					prompt: {
						id: 'Fungsi legenda pada peta rute adalah...',
						en: 'The purpose of a legend on a route map is...'
					},
					options: [
						{
							id: 'Menjelaskan arti warna dan simbol pada peta',
							en: 'To explain what colors and symbols mean'
						},
						{
							id: 'Mempercantik tampilan peta',
							en: 'To decorate the map'
						},
						{
							id: 'Menggantikan nama jalan',
							en: 'To replace street names'
						}
					],
					correctIndex: 0,
					explanation: {
						id: 'Legenda memastikan semua pembaca memahami simbol dengan cara yang sama.',
						en: 'A legend ensures every reader interprets symbols the same way.'
					}
				}
			]
		}
	},
	{
		id: 'aarhus-hygge-circle',
		code: 'MSN-017',
		countryId: 'denmark',
		order: 2,
		category: 'leadership',
		level: 'beginner',
		durationMinutes: 35,
		points: 100,
		communityRelevance: 90,
		title: {
			id: 'Lingkaran Diskusi Hygge yang Inklusif',
			en: 'Inclusive Hygge Discussion Circle'
		},
		summary: {
			id: 'Rancang sesi ngobrol santai 20 menit di kelas dengan aturan yang membuat semua orang nyaman ikut bicara.',
			en: 'Plan a relaxed 20-minute classroom circle with rules that help everyone feel comfortable speaking.'
		},
		expectedOutput: {
			id: 'Kartu aturan Hygge Circle berisi 4 aturan nyaman bicara dan 3 pertanyaan pembuka.',
			en: 'A Hygge Circle rules card with 4 comfort rules and 3 opening questions.'
		},
		objectives: [
			{
				id: 'Menciptakan ruang diskusi yang aman dan setara.',
				en: 'Create a safe and equal discussion space.'
			},
			{
				id: 'Melatih mendengarkan aktif tanpa menghakimi.',
				en: 'Practice active listening without judgment.'
			}
		],
		instructions: [
			{
				id: 'Tulis 4 aturan nyaman bicara, misalnya tidak memotong dan tidak menghakimi.',
				en: 'Write 4 comfort rules, such as no interrupting and no judging.'
			},
			{
				id: 'Siapkan 3 pertanyaan pembuka ringan tentang keseharian sekolah.',
				en: 'Prepare 3 light opening questions about everyday school life.'
			}
		],
		completionCriteria: [
			{
				id: 'Kartu aturan memuat 4 aturan yang mendukung inklusi.',
				en: 'Rules card includes 4 inclusion-supporting rules.'
			},
			{
				id: 'Ada 3 pertanyaan pembuka yang ramah.',
				en: 'Includes 3 friendly opening questions.'
			}
		],
		globalContext: withInspiration(
			AARHUS_CONTEXT,
			{
				id: 'Inspirasi Kebersamaan Hygge Denmark',
				en: 'Inspiration from Danish Hygge Togetherness'
			},
			{
				id: 'Hygge adalah suasana hangat dan nyaman saat orang berkumpul tanpa tekanan. Di Denmark, konsep ini sering dipakai di sekolah dan komunitas. Konteks ini inspirasi edukatif.',
				en: 'Hygge is a warm, comfortable atmosphere when people gather without pressure. In Denmark it is often used in schools and communities. This is educational inspiration.'
			}
		),
		culturalCardId: 'card-aarhus-hygge',
		stampCode: 'AAR-HYGGE-17',
		stampTitle: 'AARHUS HYGGE',
		miniQuest: {
			kind: 'myth-reality',
			title: {
				id: 'Mitos vs Realita: Diskusi yang Inklusif',
				en: 'Myth vs Reality: Inclusive Discussion'
			},
			items: [
				{
					myth: {
						id: 'Diskusi santai berarti tidak perlu aturan sama sekali.',
						en: 'A relaxed discussion means no rules are needed at all.'
					},
					reality: {
						id: 'Aturan sederhana seperti tidak memotong justru membuat suasana lebih nyaman dan inklusif.',
						en: 'Simple rules like not interrupting actually make the circle more comfortable and inclusive.'
					},
					isMyth: true
				},
				{
					myth: {
						id: 'Pertanyaan pembuka yang ringan membantu siswa pemalu ikut bicara.',
						en: 'Light opening questions help shy students join the conversation.'
					},
					reality: {
						id: 'Benar. Pertanyaan ringan menurunkan tekanan dan mengundang partisipasi.',
						en: 'True. Light questions lower pressure and invite participation.'
					},
					isMyth: false
				}
			]
		}
	},
	{
		id: 'london-pitch-deck',
		code: 'MSN-018',
		countryId: 'united-kingdom',
		order: 2,
		category: 'language',
		level: 'intermediate',
		durationMinutes: 45,
		points: 150,
		communityRelevance: 84,
		title: {
			id: 'Pitch Ide Sekolah Gaya London',
			en: 'London-Style School Idea Pitch'
		},
		summary: {
			id: 'Susun pitch 3 slide dalam Bahasa Inggris untuk satu ide perbaikan sekolah, lengkap dengan masalah, solusi, dan ajakan aksi.',
			en: 'Build a 3-slide English pitch for one school improvement idea with problem, solution, and call to action.'
		},
		expectedOutput: {
			id: 'Tiga slide pitch berbahasa Inggris dan naskah presentasi 1 menit.',
			en: 'Three English pitch slides and a one-minute presentation script.'
		},
		objectives: [
			{
				id: 'Menyampaikan ide secara ringkas dan meyakinkan dalam Bahasa Inggris.',
				en: 'Present an idea concisely and convincingly in English.'
			},
			{
				id: 'Menggunakan struktur masalah-solusi-aksi yang jelas.',
				en: 'Use a clear problem-solution-action structure.'
			}
		],
		instructions: [
			{
				id: 'Tulis masalah sekolah dalam 1 kalimat dan solusimu dalam 2 kalimat.',
				en: 'Write the school problem in one sentence and your solution in two.'
			},
			{
				id: 'Buat 3 slide: Problem, Solution, Call to Action.',
				en: 'Create 3 slides: Problem, Solution, Call to Action.'
			},
			{
				id: 'Latih presentasi 1 menit dengan kalimat pembuka yang sopan.',
				en: 'Rehearse a one-minute pitch with a polite opening line.'
			}
		],
		completionCriteria: [
			{
				id: 'Pitch memuat 3 slide berbahasa Inggris yang runtut.',
				en: 'Pitch includes 3 coherent English slides.'
			},
			{
				id: 'Ada ajakan aksi yang jelas di slide terakhir.',
				en: 'Includes a clear call to action on the final slide.'
			}
		],
		globalContext: withInspiration(
			LONDON_CONTEXT,
			{
				id: 'Inspirasi Komunikasi Jelas London',
				en: 'Inspiration from Clear London Communication'
			},
			{
				id: 'Budaya presentasi di London menekankan pembukaan sopan, pesan singkat, dan ajakan aksi yang jelas. Konteks ini inspirasi edukatif.',
				en: 'London presentation culture emphasizes polite openings, concise messages, and a clear call to action. This is educational inspiration.'
			}
		),
		culturalCardId: 'card-london-cheers',
		stampCode: 'LDN-PITCH-18',
		stampTitle: 'LONDON PITCH',
		miniQuest: {
			kind: 'quiz',
			title: {
				id: 'Cek Cepat: Struktur Pitch 3 Slide',
				en: 'Quick Check: 3-Slide Pitch Structure'
			},
			questions: [
				{
					prompt: {
						id: 'Slide terakhir dalam pitch ide sebaiknya berisi apa?',
						en: 'What should the final slide of an idea pitch contain?'
					},
					options: [
						{
							id: 'Call to action yang jelas',
							en: 'A clear call to action'
						},
						{
							id: 'Daftar pustaka panjang',
							en: 'A long bibliography'
						},
						{
							id: 'Ucapan terima kasih saja tanpa ajakan',
							en: 'Only thanks without an ask'
						}
					],
					correctIndex: 0,
					explanation: {
						id: 'Pitch yang kuat selalu diakhiri dengan langkah konkret yang diminta dari audiens.',
						en: 'A strong pitch ends with a concrete next step requested from the audience.'
					}
				}
			]
		}
	},
	{
		id: 'manchester-music-zine',
		code: 'MSN-019',
		countryId: 'united-kingdom',
		order: 1,
		category: 'technology',
		level: 'beginner',
		durationMinutes: 45,
		points: 100,
		communityRelevance: 85,
		title: {
			id: 'Zine Musik Remaja Manchester',
			en: 'Manchester Youth Music Zine'
		},
		summary: {
			id: 'Rancang satu halaman zine digital bertema musik favorit pelajar, lengkap dengan judul, ulasan singkat, dan tata letak editorial.',
			en: 'Design a one-page digital zine about students favorite music, with a headline, short review, and editorial layout.'
		},
		expectedOutput: {
			id: 'Satu halaman zine digital berisi 1 ulasan singkat, 1 kutipan lirik favorit, dan kredit pembuat.',
			en: 'One digital zine page with 1 short review, 1 favorite lyric quote, and creator credit.'
		},
		objectives: [
			{
				id: 'Menerapkan tata letak editorial sederhana dengan hierarki jelas.',
				en: 'Apply simple editorial layout with clear hierarchy.'
			},
			{
				id: 'Menggunakan tipografi dan kontras yang nyaman dibaca.',
				en: 'Use typography and contrast comfortable to read.'
			}
		],
		instructions: [
			{
				id: 'Pilih satu lagu atau musisi favorit dan tulis ulasan 3 kalimat.',
				en: 'Choose a favorite song or artist and write a 3-sentence review.'
			},
			{
				id: 'Susun judul besar, kutipan, dan ulasan dalam satu halaman dengan grid rapi.',
				en: 'Arrange a large headline, quote, and review on one page with a tidy grid.'
			}
		],
		completionCriteria: [
			{
				id: 'Zine memuat judul, ulasan, dan kutipan dengan hierarki jelas.',
				en: 'Zine has headline, review, and quote with clear hierarchy.'
			},
			{
				id: 'Teks nyaman dibaca dan tidak terpotong di layar ponsel.',
				en: 'Text reads comfortably and does not overflow on mobile.'
			}
		],
		globalContext: withInspiration(
			MANCHESTER_CONTEXT,
			{
				id: 'Inspirasi Budaya Musik Manchester',
				en: 'Inspiration from Manchester Music Culture'
			},
			{
				id: 'Manchester memiliki sejarah panjang budaya musik dan zine independen yang dibuat komunitas muda. Konteks ini inspirasi edukatif.',
				en: 'Manchester has a long history of music culture and independent zines made by young communities. This is educational inspiration.'
			}
		),
		culturalCardId: 'card-manchester-bee',
		stampCode: 'MAN-ZINE-19',
		stampTitle: 'MANCHESTER ZINE',
		miniQuest: {
			kind: 'quiz',
			title: {
				id: 'Cek Cepat: Hierarki Editorial Zine',
				en: 'Quick Check: Zine Editorial Hierarchy'
			},
			questions: [
				{
					prompt: {
						id: 'Prinsip utama tata letak editorial yang baik adalah...',
						en: 'The main principle of good editorial layout is...'
					},
					options: [
						{
							id: 'Semua teks berukuran sama agar adil',
							en: 'All text the same size to be fair'
						},
						{
							id: 'Ada hierarki jelas antara judul, kutipan, dan isi',
							en: 'A clear hierarchy between headline, quote, and body'
						},
						{
							id: 'Menggunakan sebanyak mungkin font berbeda',
							en: 'Using as many different fonts as possible'
						}
					],
					correctIndex: 1,
					explanation: {
						id: 'Hierarki membantu mata tahu apa yang dibaca lebih dulu.',
						en: 'Hierarchy helps the eye know what to read first.'
					}
				}
			]
		}
	},
	{
		id: 'manchester-volunteer-rota',
		code: 'MSN-020',
		countryId: 'united-kingdom',
		order: 2,
		category: 'leadership',
		level: 'intermediate',
		durationMinutes: 50,
		points: 150,
		communityRelevance: 92,
		title: {
			id: 'Jadwal Relawan Komunitas Manchester',
			en: 'Manchester Community Volunteer Rota'
		},
		summary: {
			id: 'Buat jadwal relawan mingguan untuk kegiatan sekolah atau lingkungan sekitar, lengkap dengan peran, jam, dan pengganti cadangan.',
			en: 'Create a weekly volunteer rota for a school or neighborhood activity with roles, shifts, and backup cover.'
		},
		expectedOutput: {
			id: 'Tabel rota relawan 1 minggu berisi 5 tugas, nama penanggung jawab, dan 1 rencana cadangan.',
			en: 'A one-week volunteer rota table with 5 tasks, owners, and 1 backup plan.'
		},
		objectives: [
			{
				id: 'Mengatur pembagian tugas relawan secara adil dan jelas.',
				en: 'Organize fair and clear volunteer task assignments.'
			},
			{
				id: 'Mengantisipasi anggota yang berhalangan dengan rencana cadangan.',
				en: 'Anticipate unavailable members with a backup plan.'
			}
		],
		instructions: [
			{
				id: 'Daftar 5 tugas volunteers yang dibutuhkan selama seminggu.',
				en: 'List 5 volunteer tasks needed during the week.'
			},
			{
				id: 'Tetapkan minimal 2 orang per tugas dan 1 pengganti cadangan.',
				en: 'Assign at least 2 people per task and 1 backup volunteer.'
			}
		],
		completionCriteria: [
			{
				id: 'Rota memuat 5 tugas dengan penanggung jawab jelas.',
				en: 'Rota includes 5 tasks with clear owners.'
			},
			{
				id: 'Tersedia rencana cadangan untuk minimal 1 situasi.',
				en: 'Includes a backup plan for at least 1 situation.'
			}
		],
		globalContext: withInspiration(
			MANCHESTER_CONTEXT,
			{
				id: 'Inspirasi Semangat Relawan Manchester',
				en: 'Inspiration from Manchester Volunteering Spirit'
			},
			{
				id: 'Komunitas di Manchester terkenal aktif mengorganisir kegiatan relawan lintas usia dan lingkungan. Konteks ini inspirasi edukatif.',
				en: 'Manchester communities are known for active cross-age and neighborhood volunteering. This is educational inspiration.'
			}
		),
		culturalCardId: 'card-manchester-bee',
		stampCode: 'MAN-ROTA-20',
		stampTitle: 'MANCHESTER ROTA',
		miniQuest: {
			kind: 'quiz',
			title: {
				id: 'Cek Cepat: Rota Relawan yang Adil',
				en: 'Quick Check: Fair Volunteer Rota'
			},
			questions: [
				{
					prompt: {
						id: 'Mengapa rota relawan sebaiknya punya pengganti cadangan?',
						en: 'Why should a volunteer rota include backup cover?'
					},
					options: [
						{
							id: 'Agar kegiatan tetap berjalan saat ada anggota berhalangan',
							en: 'So activities continue when a member is unavailable'
						},
						{
							id: 'Agar anggota lain bisa mengerjakan semua tugas sendirian',
							en: 'So another member can do everything alone'
						},
						{
							id: 'Karena tidak ada yang mau ikut tugas',
							en: 'Because nobody wants to join a task'
						}
					],
					correctIndex: 0,
					explanation: {
						id: 'Rencana cadangan menjaga keandalan kegiatan tanpa membebani satu orang.',
						en: 'A backup plan keeps the activity reliable without overloading one person.'
					}
				}
			]
		}
	},
	{
		id: 'singapore-multilingual-guide',
		code: 'MSN-021',
		countryId: 'singapore',
		order: 2,
		category: 'language',
		level: 'intermediate',
		durationMinutes: 40,
		points: 150,
		communityRelevance: 86,
		title: {
			id: 'Panduan Multibahasa Sekolah Singapura',
			en: 'Singapore Multilingual School Guide'
		},
		summary: {
			id: 'Buat panduan 3 bahasa (Indonesia, Inggris, dan satu bahasa daerah pilihanmu) untuk membantu siswa baru mengenali 5 tempat penting di sekolah.',
			en: 'Create a 3-language guide (Indonesian, English, and one regional language) helping new students find 5 key school spots.'
		},
		expectedOutput: {
			id: 'Satu kartu panduan 5 lokasi dengan label dalam 3 bahasa dan ikon sederhana.',
			en: 'A 5-location guide card with labels in 3 languages and simple icons.'
		},
		objectives: [
			{
				id: 'Menyusun informasi sekolah yang inklusif bagi pembaca baru.',
				en: 'Write inclusive school information for new readers.'
			},
			{
				id: 'Membandingkan kosa kata dasar lintas bahasa secara tepat.',
				en: 'Compare basic vocabulary across languages accurately.'
			}
		],
		instructions: [
			{
				id: 'Pilih 5 lokasi penting di sekolah.',
				en: 'Pick 5 important school locations.'
			},
			{
				id: 'Tuliskan nama lokasi dalam 3 bahasa dan gunakan ikon yang sama.',
				en: 'Write location names in 3 languages and use consistent icons.'
			}
		],
		completionCriteria: [
			{
				id: 'Panduan memuat 5 lokasi dalam 3 bahasa.',
				en: 'Guide includes 5 locations in 3 languages.'
			},
			{
				id: 'Label dan ikon konsisten serta mudah dipahami.',
				en: 'Labels and icons are consistent and easy to understand.'
			}
		],
		globalContext: withInspiration(
			SINGAPORE_CONTEXT,
			{
				id: 'Inspirasi Rambu Multibahasa Singapura',
				en: 'Inspiration from Singapore Multilingual Signs'
			},
			{
				id: 'Singapura memiliki empat bahasa resmi dan banyak rambu publik ditulis dalam beberapa bahasa agar semua warga merasa terlayani. Konteks ini inspirasi edukatif.',
				en: 'Singapore has four official languages and many public signs appear in several languages so everyone is served. This is educational inspiration.'
			}
		),
		culturalCardId: 'card-singapore-rojak',
		stampCode: 'SIN-GUIDE-21',
		stampTitle: 'SINGAPORE GUIDE',
		miniQuest: {
			kind: 'quiz',
			title: {
				id: 'Cek Cepat: Panduan Inklusif',
				en: 'Quick Check: Inclusive Guides'
			},
			questions: [
				{
					prompt: {
						id: 'Mengapa panduan sekolah perlu memakai ikon yang konsisten?',
						en: 'Why should a school guide use consistent icons?'
					},
					options: [
						{
							id: 'Agar pembaca dengan bahasa berbeda tetap cepat memahami',
							en: 'So readers from different language backgrounds understand quickly'
						},
						{
							id: 'Agar panduan terlihat ramai',
							en: 'So the guide looks busy'
						},
						{
							id: 'Agar teks tidak perlu diterjemahkan',
							en: 'So the text does not need translation'
						}
					],
					correctIndex: 0,
					explanation: {
						id: 'Ikon yang konsisten menjadi jembatan bahasa yang cepat dipahami semua orang.',
						en: 'Consistent icons act as a language bridge everyone can grasp quickly.'
					}
				}
			]
		}
	},
	{
		id: 'singapore-water-loop',
		code: 'MSN-022',
		countryId: 'singapore',
		order: 3,
		category: 'leadership',
		level: 'beginner',
		durationMinutes: 45,
		points: 100,
		communityRelevance: 94,
		title: {
			id: 'Aksi Hemat Air Sekolah Singapura',
			en: 'Singapore School Water-Saving Loop'
		},
		summary: {
			id: 'Rancang kampanye kecil hemat air di sekolah: satu titik pengamatan, satu kebiasaan baru, dan cara mencatat perubahan selama seminggu.',
			en: 'Design a small school water-saving campaign: one observation point, one new habit, and a way to track change for a week.'
		},
		expectedOutput: {
			id: 'Ceklis kampanye hemat air berisi titik pengamatan, 3 langkah aksi, dan tabel pemantauan 7 hari.',
			en: 'A water-saving campaign checklist with an observation point, 3 action steps, and a 7-day tracking table.'
		},
		objectives: [
			{
				id: 'Mengubah kepedulian air menjadi kebiasaan konkret di sekolah.',
				en: 'Turn water awareness into concrete school habits.'
			},
			{
				id: 'Memantau dampak kebiasaan sederhana secara jujur.',
				en: 'Honestly monitor the impact of simple habits.'
			}
		],
		instructions: [
			{
				id: 'Pilih satu titik, misalnya keran kantin atau toilet, dan catat kondisi awalnya.',
				en: 'Pick one spot, such as a canteen tap or toilet, and note its starting condition.'
			},
			{
				id: 'Tetapkan 3 langkah aksi seperti memasang pengingat atau memeriksa kebocoran.',
				en: 'Set 3 action steps like placing reminders or checking leaks.'
			},
			{
				id: 'Catat hasil pemantauan 7 hari tanpa melebih-lebihkan.',
				en: 'Record 7 days of observations without exaggeration.'
			}
		],
		completionCriteria: [
			{
				id: 'Kampanye memuat 1 titik pengamatan dan 3 langkah nyata.',
				en: 'Campaign includes 1 observation point and 3 real steps.'
			},
			{
				id: 'Ada tabel pemantauan 7 hari yang diisi jujur.',
				en: 'Includes an honestly filled 7-day tracking table.'
			}
		],
		globalContext: withInspiration(
			SINGAPORE_CONTEXT,
			{
				id: 'Inspirasi Pengelolaan Air Singapura',
				en: 'Inspiration from Singapore Water Management'
			},
			{
				id: 'Singapura mengelola sumber air secara hati-hati lewat teknologi daur ulang dan kebiasaan hemat air warga. Konteks ini inspirasi edukatif.',
				en: 'Singapore manages water carefully through recycling technology and citizen water-saving habits. This is educational inspiration.'
			}
		),
		culturalCardId: 'card-singapore-rojak',
		stampCode: 'SIN-WATER-22',
		stampTitle: 'SINGAPORE WATER',
		miniQuest: {
			kind: 'myth-reality',
			title: {
				id: 'Mitos vs Realita: Aksi Hemat Air',
				en: 'Myth vs Reality: Water-Saving Action'
			},
			items: [
				{
					myth: {
						id: 'Aksi hemat air hanya berarti jika seluruh sekolah ikut sekaligus.',
						en: 'Water-saving only counts if the whole school joins at once.'
					},
					reality: {
						id: 'Satu kebiasaan kecil yang konsisten di satu titik tetap memberi dampak nyata dan bisa menular ke kelas lain.',
						en: 'One consistent small habit at one spot still creates real impact and can spread to other classes.'
					},
					isMyth: true
				},
				{
					myth: {
						id: 'Mencatat kondisi awal membantu kita melihat apakah kebiasaan baru benar-benar berhasil.',
						en: 'Recording a baseline helps us see whether the new habit truly works.'
					},
					reality: {
						id: 'Benar. Tanpa kondisi awal, perubahan tidak bisa dibuktikan dengan jujur.',
						en: 'True. Without a baseline, change cannot be honestly demonstrated.'
					},
					isMyth: false
				}
			]
		}
	}
];
