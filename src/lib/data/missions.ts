import type { Mission } from '#lib/types/domain';
import { NEW_MISSIONS } from './missions-extra';

const CORE_MISSIONS: Mission[] = [
	{
		id: 'build-your-first-profile',
		code: 'MSN-001',
		countryId: 'japan',
		order: 1,
		category: 'technology',
		level: 'beginner',
		durationMinutes: 30,
		points: 100,
		communityRelevance: 80,
		title: {
			id: 'Bangun Halaman Profil Pertamamu',
			en: 'Build Your First Profile'
		},
		summary: {
			id: 'Buat halaman profil personal sederhana menggunakan HTML semantik yang rapi, mudah dibaca di ponsel, dan memperkenalkan minat belajarmu.',
			en: 'Build a clean personal profile page with semantic HTML that reads well on mobile and introduces your learning interests.'
		},
		expectedOutput: {
			id: 'Satu halaman profil personal sederhana dengan biodata, 3 minat utama, dan tautan karya/kontak.',
			en: 'One simple personal profile page with your bio, 3 core interests, and contact or portfolio links.'
		},
		objectives: [
			{
				id: 'Menyusun struktur halaman dengan tag HTML semantik (header, main, section, footer).',
				en: 'Structure a webpage using semantic HTML tags (header, main, section, footer).'
			},
			{
				id: 'Mengatur hierarki teks dan kontras warna agar nyaman dibaca di layar kecil.',
				en: 'Set clear typography hierarchy and color contrast for small screens.'
			},
			{
				id: 'Mempublikasikan ringkasan diri sebagai portofolio awal pelajar.',
				en: 'Publish a concise self-summary as an early student portfolio.'
			}
		],
		instructions: [
			{
				id: 'Tulis kerangka HTML dasar berisi nama, sekolah, bio 2 kalimat, dan 3 skill yang sedang kamu pelajari.',
				en: 'Write a basic HTML outline containing your name, school, 2-sentence bio, and 3 skills you are learning.'
			},
			{
				id: 'Gunakan heading berurutan (h1 untuk nama, h2 untuk setiap bagian) serta teks alt yang jelas jika memakai gambar.',
				en: 'Use sequential headings (h1 for your name, h2 for each section) and clear alt text for any image.'
			},
			{
				id: 'Uji tampilan halaman pada lebar layar ponsel (375px) dan pastikan tidak ada teks terpotong ke samping.',
				en: 'Test the page at mobile width (375px) and make sure no text overflows horizontally.'
			}
		],
		completionCriteria: [
			{
				id: 'Struktur halaman memakai elemen semantik (header, main, footer).',
				en: 'Page structure uses semantic elements (header, main, footer).'
			},
			{
				id: 'Profil memuat perkenalan singkat dan minimal 3 minat atau keterampilan.',
				en: 'Profile includes a short introduction and at least 3 interests or skills.'
			},
			{
				id: 'Tampilan sudah dicek agar tetap terbaca rapi di perangkat mobile.',
				en: 'Layout has been checked for readability on mobile devices.'
			}
		],
		globalContext: {
			cityId: 'tokyo',
			cityLabel: { id: 'Tokyo', en: 'Tokyo' },
			countryLabel: { id: 'Jepang', en: 'Japan' },
			coordinates: '35.6762° N, 139.6503° E',
			mapX: 815,
			mapY: 215,
			inspirationTitle: {
				id: 'Inspirasi Budaya Inovasi & Keteraturan Tokyo',
				en: 'Inspiration from Tokyo Innovation & Visual Clarity'
			},
			inspirationNote: {
				id: 'Tokyo dikenal lewat papan petunjuk stasiun dan produk digital yang sangat jelas dibaca dalam hitungan detik. Konteks ini adalah inspirasi edukatif, bukan lokasi pelaksanaan kegiatan.',
				en: 'Tokyo is known for transit signage and digital products readable within seconds. This city serves as educational inspiration, not a physical travel location.'
			}
		},
		culturalCardId: 'card-tokyo-kaizen',
		stampCode: 'TYO-TECH-01',
		stampTitle: 'TOKYO PROFILE',
		miniQuest: {
			kind: 'quiz',
			title: {
				id: 'Cek Cepat: Struktur Profil Web Semantik',
				en: 'Quick Check: Semantic Web Profile Structure'
			},
			questions: [
				{
					prompt: {
						id: 'Mengapa tag semantik seperti <header>, <main>, dan <footer> lebih baik daripada memakai <div> untuk semuanya?',
						en: 'Why are semantic tags like <header>, <main>, and <footer> better than using <div> for everything?'
					},
					options: [
						{
							id: 'Membantu screen reader, mesin pencari, dan developer memahami struktur halaman',
							en: 'Helps screen readers, search engines, and developers understand page structure'
						},
						{
							id: 'Membuat halaman otomatis berubah warna menjadi gelap',
							en: 'Automatically turns the page into dark mode'
						},
						{
							id: 'Menghapus kebutuhan CSS sama sekali',
							en: 'Removes the need for CSS completely'
						}
					],
					correctIndex: 0,
					explanation: {
						id: 'Elemen semantik memberi makna jelas bagi alat bantu aksesibilitas dan membuat kode jauh lebih rapi dirawat.',
						en: 'Semantic elements give clear meaning to assistive tools and keep your codebase maintainable.'
					}
				},
				{
					prompt: {
						id: 'Saat mengecek profil di layar HP (375px), hal apa yang wajib dihindari?',
						en: 'When testing your profile on a 375px mobile screen, what must be avoided?'
					},
					options: [
						{
							id: 'Teks terbaca dalam satu kolom rapi',
							en: 'Text flowing cleanly in a single column'
						},
						{
							id: 'Halaman melebar ke samping hingga muncul horizontal scroll',
							en: 'Page overflowing sideways and causing horizontal scroll'
						},
						{
							id: 'Tombol berukuran tinggi minimal 44px',
							en: 'Buttons sized at least 44px tall'
						}
					],
					correctIndex: 1,
					explanation: {
						id: 'Horizontal scroll memutus alur baca pengguna mobile dan menjadi kesalahan responsif paling umum.',
						en: 'Horizontal scrolling breaks reading flow on phones and is the most common responsive bug.'
					}
				}
			]
		}
	},
	{
		id: 'digital-awareness-poster',
		code: 'MSN-002',
		countryId: 'south-korea',
		order: 1,
		category: 'technology',
		level: 'beginner',
		durationMinutes: 45,
		points: 100,
		communityRelevance: 88,
		title: {
			id: 'Poster Edukasi Kesadaran Digital',
			en: 'Digital Awareness Poster'
		},
		summary: {
			id: 'Rancang poster edukasi publik tentang keamanan digital pelajar (anti-phishing, privasi kata sandi, atau verifikasi hoaks) dengan pesan tajam dan mudah dipindai.',
			en: 'Design a public awareness poster on student digital safety (anti-phishing, password hygiene, or fact-checking) with a sharp, scannable message.'
		},
		expectedOutput: {
			id: 'Satu poster edukasi digital (format PNG/PDF atau halaman web poster) berisi 1 pesan utama dan 3 langkah aksi praktis.',
			en: 'One digital awareness poster (PNG/PDF or web poster page) featuring 1 core takeaway and 3 actionable safety steps.'
		},
		objectives: [
			{
				id: 'Menyaring informasi keamanan siber menjadi 3 tips praktis bagi siswa SMA/SMK.',
				en: 'Distill cybersecurity habits into 3 practical tips for high school students.'
			},
			{
				id: 'Menerapkan kontras teks minimal 4.5:1 agar poster terbaca jelas di HP maupun cetak.',
				en: 'Apply at least 4.5:1 text contrast so the poster stays readable on phones and print.'
			}
		],
		instructions: [
			{
				id: 'Pilih satu topik spesifik: mengenali tautan phishing, menjaga kata sandi unik, atau cek fakta sebelum meneruskan pesan.',
				en: 'Pick one focused topic: spotting phishing links, using unique passwords, or fact-checking before forwarding messages.'
			},
			{
				id: 'Tulis satu judul singkat (maksimal 6 kata) diikuti 3 langkah konkret yang bisa langsung dilakukan teman sekelasmu.',
				en: 'Write one short headline (max 6 words) followed by 3 concrete steps your classmates can apply immediately.'
			},
			{
				id: 'Batasi palet maksimal 3 warna utama agar perhatian mata langsung tertuju pada pesan inti.',
				en: 'Limit your palette to 3 main colors so the eye immediately locks onto the core message.'
			}
		],
		completionCriteria: [
			{
				id: 'Memiliki 1 topik keamanan digital yang spesifik dan jelas.',
				en: 'Covers 1 specific, clearly defined digital safety topic.'
			},
			{
				id: 'Memuat minimal 3 langkah pencegahan konkret tanpa jargon rumit.',
				en: 'Includes at least 3 concrete prevention steps without dense jargon.'
			},
			{
				id: 'Kontras teks dan hierarki judul sudah diperiksa agar mudah dibaca sekilas.',
				en: 'Text contrast and headline hierarchy have been checked for quick scanning.'
			}
		],
		globalContext: {
			cityId: 'seoul',
			cityLabel: { id: 'Seoul', en: 'Seoul' },
			countryLabel: { id: 'Korea Selatan', en: 'South Korea' },
			coordinates: '37.5665° N, 126.9780° E',
			mapX: 778,
			mapY: 212,
			inspirationTitle: {
				id: 'Inspirasi Komunikasi Publik Digital Seoul',
				en: 'Inspiration from Seoul Public Digital Communication'
			},
			inspirationNote: {
				id: 'Ekosistem publik Seoul memadukan kampanye literasi digital ringkas di ruang publik dan media sosial. Lokasi ini bersifat inspirasi edukatif.',
				en: 'Seoul public campaigns blend concise digital literacy messaging across public spaces and social media. This location is educational inspiration only.'
			}
		},
		culturalCardId: 'card-seoul-gonggam',
		stampCode: 'SEL-SAFE-02',
		stampTitle: 'SEOUL DIGITAL',
		miniQuest: {
			kind: 'myth-reality',
			title: {
				id: 'Mitos vs Realita: Keamanan Digital Pelajar',
				en: 'Myth vs Reality: Student Digital Safety'
			},
			items: [
				{
					myth: {
						id: 'Tautan yang tampilannya mirip situs resmi sekolah pasti aman diklik.',
						en: 'A link that looks visually similar to an official school site is always safe to click.'
					},
					reality: {
						id: 'Phishing sering meniru desain halaman asli. Selalu periksa nama domain di address bar sebelum mengisi data.',
						en: 'Phishing pages frequently copy official layouts. Always verify the exact domain name in the address bar before entering data.'
					},
					isMyth: true
				},
				{
					myth: {
						id: 'Mengaktifkan verifikasi dua langkah (2FA) secara drastis menurunkan risiko akun dibajak meski sandi bocor.',
						en: 'Enabling two-factor authentication (2FA) drastically lowers account takeover risk even if a password leaks.'
					},
					reality: {
						id: 'Benar. 2FA menambah lapisan verifikasi kedua sehingga pelaku tidak cukup hanya mengetahui kata sandi.',
						en: 'True. 2FA adds a second verification layer so knowing the password alone is not enough.'
					},
					isMyth: false
				}
			]
		}
	},
	{
		id: 'green-school-web',
		code: 'MSN-003',
		countryId: 'denmark',
		order: 1,
		category: 'technology',
		level: 'intermediate',
		durationMinutes: 60,
		points: 150,
		communityRelevance: 94,
		title: {
			id: 'Website Informasi Lingkungan Sekolah',
			en: 'Green School Web'
		},
		summary: {
			id: 'Bangun mini-website informasi lingkungan sekolah yang menampilkan program pilah sampah, jadwal piket hijau, dan panduan hemat energi bagi warga sekolah.',
			en: 'Build a compact green-school info site displaying waste sorting guides, eco-duty schedules, and energy-saving habits for students.'
		},
		expectedOutput: {
			id: 'Mini-website responsif minimal 3 bagian: panduan pilah sampah, target hijau sekolah, dan cara ikut berkontribusi.',
			en: 'A responsive mini-website with at least 3 sections: waste sorting guide, school eco goals, and how students can participate.'
		},
		objectives: [
			{
				id: 'Mengorganisir informasi lingkungan sekolah ke dalam navigasi yang cepat dipahami.',
				en: 'Organize school sustainability info into clear, scannable navigation.'
			},
			{
				id: 'Menyajikan data lingkungan secara jujur tanpa statistik rekayasa.',
				en: 'Present environmental data honestly without fabricated statistics.'
			}
		],
		instructions: [
			{
				id: 'Petakan 3 informasi paling dibutuhkan di sekolahmu: jenis tempat sampah, jadwal aksi bersih, dan kontak OSIS/ekskul lingkungan.',
				en: 'Map the 3 most useful facts at your school: bin sorting rules, cleanup schedule, and student eco-club contacts.'
			},
			{
				id: 'Buat layout responsif 2 kolom di desktop yang turun rapi menjadi 1 kolom di ponsel.',
				en: 'Build a responsive 2-column desktop layout that collapses cleanly into 1 column on phones.'
			},
			{
				id: 'Tambahkan filter kategori sederhana (mis. Sampah Organik, Anorganik, Hemat Listrik) agar siswa cepat menemukan panduan.',
				en: 'Add a simple category filter (Organic, Recyclable, Energy Saving) so students find guides fast.'
			}
		],
		completionCriteria: [
			{
				id: 'Memuat minimal 3 bagian informasi lingkungan sekolah yang relevan.',
				en: 'Includes at least 3 relevant school sustainability sections.'
			},
			{
				id: 'Navigasi dan tombol aksi berfungsi baik di desktop maupun mobile.',
				en: 'Navigation and action controls work cleanly on both desktop and mobile.'
			},
			{
				id: 'Seluruh angka atau jadwal yang ditampilkan bersifat realistis dan diberi label jelas.',
				en: 'All displayed numbers or schedules are realistic and clearly labeled.'
			}
		],
		globalContext: {
			cityId: 'copenhagen',
			cityLabel: { id: 'Kopenhagen', en: 'Copenhagen' },
			countryLabel: { id: 'Denmark', en: 'Denmark' },
			coordinates: '55.6761° N, 12.5683° E',
			mapX: 505,
			mapY: 132,
			inspirationTitle: {
				id: 'Inspirasi Desain Berkelanjutan Kopenhagen',
				en: 'Inspiration from Copenhagen Sustainability Design'
			},
			inspirationNote: {
				id: 'Kopenhagen terkenal dengan keterbukaan data iklim kota dan panduan daur ulang yang mudah dipahami warga. Ini adalah konteks inspirasi edukatif.',
				en: 'Copenhagen is recognized for open climate data and citizen-friendly recycling guides. This serves as educational inspiration only.'
			}
		},
		culturalCardId: 'card-copenhagen-baeredygtig',
		stampCode: 'CPH-ECO-03',
		stampTitle: 'COPENHAGEN GREEN',
		miniQuest: {
			kind: 'quiz',
			title: {
				id: 'Cek Cepat: UX Informasi Lingkungan',
				en: 'Quick Check: Sustainability Info UX'
			},
			questions: [
				{
					prompt: {
						id: 'Jika kamu belum punya data pasti berapa kilogram sampah sekolah bulan ini, apa yang harus ditampilkan di website?',
						en: 'If you do not yet have verified data on monthly school waste weight, what should the website display?'
					},
					options: [
						{
							id: 'Menulis angka perkiraan besar seperti "10.000 kg" agar terlihat keren',
							en: 'Write an impressive guessed number like "10,000 kg" to look strong'
						},
						{
							id: 'Menampilkan panduan aksi nyata atau label jelas bahwa pencatatan baru dimulai',
							en: 'Show actionable guides or clearly label that tracking has just started'
						},
						{
							id: 'Menyalin angka dari negara lain tanpa sumber',
							en: 'Copy numbers from another country without citation'
						}
					],
					correctIndex: 1,
					explanation: {
						id: 'Kejujuran data membangun kepercayaan komunitas; data kosong yang jujur jauh lebih baik daripada statistik palsu.',
						en: 'Honest data builds community trust; an honest empty state beats fabricated statistics.'
					}
				}
			]
		}
	},
	{
		id: 'daily-expression',
		code: 'MSN-004',
		countryId: 'united-kingdom',
		order: 1,
		category: 'language',
		level: 'beginner',
		durationMinutes: 15,
		points: 100,
		communityRelevance: 75,
		title: {
			id: 'Lima Ekspresi Bahasa Sehari-hari',
			en: 'Daily Expression'
		},
		summary: {
			id: 'Pelajari dan praktikkan lima ekspresi Bahasa Inggris sehari-hari yang natural untuk berdiskusi sopan dengan pelajar dari negara lain.',
			en: 'Learn and practice five natural everyday English expressions for polite collaboration with students from other countries.'
		},
		expectedOutput: {
			id: 'Catatan 5 ekspresi beserta 1 contoh kalimat milikmu sendiri untuk setiap ekspresi.',
			en: 'Notes for 5 expressions plus 1 original example sentence of your own for each.'
		},
		objectives: [
			{
				id: 'Menguasai 5 ungkapan sopan untuk menyapa, bertanya pendapat, dan memberi apresiasi.',
				en: 'Master 5 polite expressions for greeting, asking input, and giving appreciation.'
			},
			{
				id: 'Melatih pelafalan melalui audio interaktif dan dialog singkat.',
				en: 'Practice pronunciation using interactive audio and short dialogues.'
			}
		],
		instructions: [
			{
				id: 'Buka kartu ekspresi interaktif di bawah, dengarkan pelafalannya, lalu ulangi dengan suara lantang.',
				en: 'Open the interactive expression cards below, listen to the pronunciation, and repeat aloud.'
			},
			{
				id: 'Pilih minimal 2 ekspresi dan tuliskan dalam situasi diskusi tim sekolah atau forum internasional.',
				en: 'Choose at least 2 expressions and write how you would use them in a team chat or international forum.'
			}
		],
		completionCriteria: [
			{
				id: 'Sudah membalik dan mempelajari kelima kartu ekspresi harian.',
				en: 'Flipped and reviewed all five daily expression cards.'
			},
			{
				id: 'Menulis minimal 2 contoh kalimat penerapan dalam konteks kolaborasi.',
				en: 'Wrote at least 2 example sentences for collaboration contexts.'
			}
		],
		globalContext: {
			cityId: 'london',
			cityLabel: { id: 'London', en: 'London' },
			countryLabel: { id: 'Inggris', en: 'United Kingdom' },
			coordinates: '51.5072° N, 0.1276° W',
			mapX: 468,
			mapY: 148,
			inspirationTitle: {
				id: 'Inspirasi Percakapan Sehari-hari London',
				en: 'Inspiration from Everyday London Conversations'
			},
			inspirationNote: {
				id: 'Komunikasi sehari-hari di London menekankan kesopanan yang hangat dan kejelasan maksud. Lokasi ini merupakan konteks belajar bahasa.',
				en: 'Everyday conversation in London balances warm politeness with clear intent. This city is used purely as a language-learning context.'
			}
		},
		culturalCardId: 'card-london-cheers',
		stampCode: 'LDN-LANG-04',
		stampTitle: 'LONDON PHRASE',
		miniQuest: {
			kind: 'flashcards',
			title: {
				id: 'Tebak Kartu: 5 Ekspresi Kolaborasi Sehari-hari',
				en: 'Flashcards: 5 Everyday Collaboration Expressions'
			},
			cards: [
				{
					front: { id: '"Could you walk me through...?"', en: '"Could you walk me through...?"' },
					back: {
						id: 'Artinya: "Bisa jelaskan langkah demi langkah bagian...?" Cocok saat meminta rekan menjelaskan ide dengan sopan.',
						en: 'Means: "Can you explain this step by step?" Great for politely asking a teammate to explain their idea.'
					},
					pronunciation: 'kud yu wawk mee throo',
					speechLang: 'en-GB'
				},
				{
					front: { id: '"That makes a lot of sense."', en: '"That makes a lot of sense."' },
					back: {
						id: 'Artinya: "Penjelasanmu sangat masuk akal." Dipakai untuk mengapresiasi argumen rekan diskusi.',
						en: 'Means: "Your reasoning is very clear." Used to validate a teammate\'s point.'
					},
					pronunciation: 'that mayks uh lot ov sens',
					speechLang: 'en-GB'
				},
				{
					front: {
						id: '"Just to make sure we are on the same page..."',
						en: '"Just to make sure we are on the same page..."'
					},
					back: {
						id: 'Artinya: "Sekadar memastikan pemahaman kita sama..." Efektif untuk menyepakati pembagian tugas tim.',
						en: 'Means: "Let us confirm we share the same understanding..." Useful before splitting tasks.'
					},
					pronunciation: 'just too mayk shoor wee ar on thuh saym payj',
					speechLang: 'en-GB'
				},
				{
					front: {
						id: '"I appreciate you flagging this early."',
						en: '"I appreciate you flagging this early."'
					},
					back: {
						id: 'Artinya: "Terima kasih sudah mengingatkan kendala ini lebih awal." Membangun budaya tim yang terbuka.',
						en: 'Means: "Thanks for pointing out this issue early." Builds an open team culture.'
					},
					pronunciation: 'ai uh-pree-shee-ayt yu flag-ing this ur-lee',
					speechLang: 'en-GB'
				},
				{
					front: { id: '"Would you mind if we tried...?"', en: '"Would you mind if we tried...?"' },
					back: {
						id: 'Artinya: "Keberatan tidak kalau kita coba...?" Cara halus mengajukan alternatif solusi.',
						en: 'Means: "Is it alright if we test...?" A polite way to suggest an alternative approach.'
					},
					pronunciation: 'wud yu maind if wee traid',
					speechLang: 'en-GB'
				}
			]
		}
	},
	{
		id: 'cross-culture-introduction',
		code: 'MSN-005',
		countryId: 'singapore',
		order: 1,
		category: 'language',
		level: 'beginner',
		durationMinutes: 30,
		points: 100,
		communityRelevance: 82,
		title: {
			id: 'Perkenalan Diri Lintas Budaya',
			en: 'Cross-Culture Introduction'
		},
		summary: {
			id: 'Susun perkenalan diri Bahasa Inggris sepanjang 45 detik yang memperkenalkan nama, asal daerah, proyek favorit, dan hal unik dari budayamu.',
			en: 'Craft a 45-second English self-introduction covering your name, hometown, favorite project, and one cultural detail from your community.'
		},
		expectedOutput: {
			id: 'Naskah perkenalan diri 4 sampai 5 kalimat dalam Bahasa Inggris yang siap dipakai saat forum pelajar internasional.',
			en: 'A 4 to 5 sentence English self-introduction script ready for international student forums.'
		},
		objectives: [
			{
				id: 'Menyusun perkenalan diri Bahasa Inggris yang ringkas, percaya diri, dan inklusif.',
				en: 'Write a concise, confident, and inclusive English self-introduction.'
			},
			{
				id: 'Menghubungkan identitas lokal dengan topik yang mudah dipahami teman lintas negara.',
				en: 'Connect local cultural identity with topics peers from other countries easily grasp.'
			}
		],
		instructions: [
			{
				id: 'Gunakan pola 4 bagian: Sapaan & Nama, Sekolah/Kota, Minat Utama, dan 1 fakta budaya lokal yang kamu banggakan.',
				en: 'Use a 4-part frame: Greeting & Name, School/City, Core Interest, and 1 local cultural fact you are proud of.'
			},
			{
				id: 'Hindari singkatan lokal yang belum dijelaskan (mis. jelaskan "SMK" sebagai "vocational high school").',
				en: 'Avoid unexplained local acronyms (for example, explain "SMK" as "vocational high school").'
			},
			{
				id: 'Baca naskahmu dengan suara jelas selama 30 sampai 45 detik dan simpan pada catatan refleksi misi.',
				en: 'Read your script aloud in 30 to 45 seconds and record it in the mission reflection box.'
			}
		],
		completionCriteria: [
			{
				id: 'Naskah ditulis dalam Bahasa Inggris sepanjang 4 sampai 5 kalimat utuh.',
				en: 'Script is written in English with 4 to 5 complete sentences.'
			},
			{
				id: 'Menjelaskan konteks lokal secara jelas bagi pendengar lintas negara.',
				en: 'Explains local context clearly for international listeners.'
			}
		],
		globalContext: {
			cityId: 'singapore',
			cityLabel: { id: 'Singapura', en: 'Singapore' },
			countryLabel: { id: 'Singapura', en: 'Singapore' },
			coordinates: '1.3521° N, 103.8198° E',
			mapX: 730,
			mapY: 315,
			inspirationTitle: {
				id: 'Inspirasi Lingkungan Multibudaya Singapura',
				en: 'Inspiration from Singapore Multicultural Exchange'
			},
			inspirationNote: {
				id: 'Singapura mempertemukan berbagai latar bahasa dan budaya dalam komunikasi harian yang ringkas dan saling menghargai. Konteks ini bersifat edukatif.',
				en: 'Singapore brings together diverse languages and cultures in concise, respectful daily communication. Used here as educational context.'
			}
		},
		culturalCardId: 'card-singapore-rojak',
		stampCode: 'SIN-INTRO-05',
		stampTitle: 'SINGAPORE BRIDGE',
		miniQuest: {
			kind: 'quiz',
			title: {
				id: 'Cek Cepat: Komunikasi Lintas Budaya',
				en: 'Quick Check: Cross-Cultural Clarity'
			},
			questions: [
				{
					prompt: {
						id: 'Saat memperkenalkan sekolahmu ke pelajar dari negara lain, cara mana yang paling mudah dipahami?',
						en: 'When introducing your school to students from another country, which phrasing is clearest?'
					},
					options: [
						{
							id: '"I study at a vocational high school focusing on software engineering in Bandung, Indonesia."',
							en: '"I study at a vocational high school focusing on software engineering in Bandung, Indonesia."'
						},
						{
							id: '"I am from XI RPL 2 SMK Negeri here."',
							en: '"I am from XI RPL 2 SMK Negeri here."'
						},
						{
							id: '"My school is famous locally."',
							en: '"My school is famous locally."'
						}
					],
					correctIndex: 0,
					explanation: {
						id: 'Menyebut jenis sekolah, bidang belajar, kota, dan negara menghilangkan kebingungan akibat singkatan lokal.',
						en: 'Naming school type, field of study, city, and country removes confusion from local abbreviations.'
					}
				}
			]
		}
	},
	{
		id: 'culture-exchange-card',
		code: 'MSN-006',
		countryId: 'global',
		order: 1,
		category: 'language',
		level: 'intermediate',
		durationMinutes: 45,
		points: 150,
		communityRelevance: 86,
		title: {
			id: 'Kartu Pertukaran Budaya Dua Negara',
			en: 'Culture Exchange Card'
		},
		summary: {
			id: 'Bandingkan satu kebiasaan positif dari dua budaya berbeda (misalnya etika gotong royong Indonesia dan konsep kebersihan ruang publik Jepang) dalam format kartu bilingual.',
			en: 'Compare one positive habit across two cultures (for example Indonesian gotong royong and Japanese shared public cleanliness) in a bilingual card format.'
		},
		expectedOutput: {
			id: 'Satu kartu perbandingan budaya bilingual (ID & EN) berisi persamaan nilai, perbedaan praktik, dan pelajaran yang bisa diterapkan di sekolah.',
			en: 'One bilingual (ID & EN) cultural comparison card highlighting shared values, different habits, and one school takeaway.'
		},
		objectives: [
			{
				id: 'Melatih empati lintas budaya tanpa stereotip.',
				en: 'Build cross-cultural empathy without relying on stereotypes.'
			},
			{
				id: 'Menyajikan perbandingan ringkas dalam Bahasa Indonesia dan Bahasa Inggris.',
				en: 'Present a concise comparison in both Indonesian and English.'
			}
		],
		instructions: [
			{
				id: 'Pilih dua budaya dan satu tema konkret (mis. tradisi belajar kelompok, menghormati orang lebih tua, atau menjaga kebersihan kelas).',
				en: 'Pick two cultures and one concrete theme (group study habits, showing respect, or keeping classrooms clean).'
			},
			{
				id: 'Tulis 2 persamaan nilai dan 1 kebiasaan menarik yang bisa diadaptasi komunitas sekolahmu.',
				en: 'Write 2 shared values and 1 inspiring practice your school community can adapt.'
			},
			{
				id: 'Terjemahkan poin utamamu ke bahasa pasangan (ID ke EN atau sebaliknya) agar bisa dibaca anggota YEN lintas negara.',
				en: 'Translate your key points into the paired language (ID to EN or vice versa) for international YEN peers.'
			}
		],
		completionCriteria: [
			{
				id: 'Membandingkan dua budaya berdasarkan praktik nyata, bukan stereotip.',
				en: 'Compares two cultures based on real practices rather than stereotypes.'
			},
			{
				id: 'Tersedia ringkasan dalam dua bahasa (Indonesia dan Inggris).',
				en: 'Includes a summary in both Indonesian and English.'
			}
		],
		globalContext: {
			cityId: 'global',
			cityLabel: { id: 'Jaringan Global YEN', en: 'YEN Global Network' },
			countryLabel: { id: 'Lintas Negara', en: 'Cross-Border' },
			coordinates: '0.0000° N, 20.0000° E',
			mapX: 525,
			mapY: 280,
			inspirationTitle: {
				id: 'Inspirasi Dialog Antarbudaya Global',
				en: 'Inspiration from Global Intercultural Dialogue'
			},
			inspirationNote: {
				id: 'Pertukaran budaya tidak mengharuskan perjalanan fisik; empati dimulai dari memahami nilai di balik kebiasaan sehari-hari.',
				en: 'Cultural exchange does not require physical travel; empathy begins by understanding the values behind everyday habits.'
			}
		},
		culturalCardId: 'card-global-ubuntu',
		stampCode: 'GLB-CULT-06',
		stampTitle: 'GLOBAL DIALOGUE',
		miniQuest: {
			kind: 'myth-reality',
			title: {
				id: 'Mitos vs Realita: Membandingkan Budaya',
				en: 'Myth vs Reality: Comparing Cultures'
			},
			items: [
				{
					myth: {
						id: 'Membandingkan budaya berarti menentukan kebiasaan negara mana yang lebih unggul.',
						en: 'Comparing cultures means deciding which country has superior habits.'
					},
					reality: {
						id: 'Pertukaran budaya bertujuan memahami konteks dan memetik nilai baik yang relevan tanpa merendahkan budaya lain.',
						en: 'Cultural exchange aims to understand context and learn positive values without ranking one culture above another.'
					},
					isMyth: true
				},
				{
					myth: {
						id: 'Menulis catatan budaya secara bilingual membantu pesan lebih inklusif bagi teman dari latar belakang berbeda.',
						en: 'Writing cultural notes bilingually makes insights more inclusive for peers from diverse backgrounds.'
					},
					reality: {
						id: 'Benar. Format dua bahasa membuka ruang dialog setara antar pelajar lintas wilayah.',
						en: 'True. A bilingual format invites equal dialogue among students across regions.'
					},
					isMyth: false
				}
			]
		}
	},
	{
		id: 'small-green-action',
		code: 'MSN-007',
		countryId: 'denmark',
		order: 2,
		category: 'leadership',
		level: 'beginner',
		durationMinutes: 45,
		points: 100,
		communityRelevance: 92,
		title: {
			id: 'Aksi Hijau Skala Kecil',
			en: 'Small Green Action'
		},
		summary: {
			id: 'Laksanakan satu aksi lingkungan nyata di rumah atau kelas (mis. audit penggunaan botol sekali pakai selama 3 hari atau membuat sudut pilah sampah) dan catat hasilnya.',
			en: 'Carry out one concrete environmental action at home or class (such as a 3-day single-use bottle audit or a classroom sorting corner) and log the outcome.'
		},
		expectedOutput: {
			id: 'Catatan lapangan aksi hijau berisi kondisi awal, aksi yang dilakukan, dan perubahan nyata yang terlihat.',
			en: 'A field note of your green action documenting baseline conditions, steps taken, and visible change.'
		},
		objectives: [
			{
				id: 'Mengubah kepedulian lingkungan menjadi tindakan nyata yang terukur.',
				en: 'Turn environmental care into a concrete, measurable habit.'
			},
			{
				id: 'Mendokumentasikan dampak kegiatan secara jujur dalam paspor kontribusi.',
				en: 'Document real impact honestly inside your contribution passport.'
			}
		],
		instructions: [
			{
				id: 'Pilih satu kebiasaan konkret di ruang belajar atau rumahmu yang menghasilkan sampah atau boros listrik.',
				en: 'Choose one concrete habit in your study area or home that creates waste or wastes electricity.'
			},
			{
				id: 'Lakukan aksi perbaikan sederhana (contoh: ajak 3 teman membawa tumbler atau beri label tempat sampah kelas).',
				en: 'Run a simple improvement action (for example: invite 3 friends to bring reusable bottles or label classroom bins).'
			},
			{
				id: 'Catat apa yang berhasil dan satu kendala nyata yang kamu temui pada refleksi penyelesaian.',
				en: 'Record what worked and one real obstacle you encountered in your completion reflection.'
			}
		],
		completionCriteria: [
			{
				id: 'Aksi lingkungan benar-benar dilaksanakan di lingkungan sekitar (rumah/sekolah).',
				en: 'Environmental action was carried out in your local environment (home or school).'
			},
			{
				id: 'Catatan hasil mencakup kondisi awal dan refleksi perbaikan selanjutnya.',
				en: 'Outcome notes cover baseline context and a reflection for next steps.'
			}
		],
		globalContext: {
			cityId: 'copenhagen',
			cityLabel: { id: 'Kopenhagen', en: 'Copenhagen' },
			countryLabel: { id: 'Denmark', en: 'Denmark' },
			coordinates: '55.6761° N, 12.5683° E',
			mapX: 505,
			mapY: 132,
			inspirationTitle: {
				id: 'Inspirasi Kebiasaan Harian Ramah Lingkungan Kopenhagen',
				en: 'Inspiration from Copenhagen Daily Green Habits'
			},
			inspirationNote: {
				id: 'Perubahan besar di Kopenhagen dimulai dari kebiasaan kecil warga sehari-hari seperti bersepeda dan memilah sampah. Konteks ini inspirasi edukatif.',
				en: 'Major sustainability gains in Copenhagen grow from small daily habits like cycling and sorting waste. This is educational inspiration.'
			}
		},
		culturalCardId: 'card-copenhagen-baeredygtig',
		stampCode: 'CPH-ACT-07',
		stampTitle: 'GREEN ACTION',
		miniQuest: {
			kind: 'quiz',
			title: {
				id: 'Cek Cepat: Merancang Aksi Lingkungan Nyata',
				en: 'Quick Check: Designing Real Eco Actions'
			},
			questions: [
				{
					prompt: {
						id: 'Apa ciri aksi lingkungan pelajar yang paling efektif untuk dimulai minggu ini?',
						en: 'What makes a student environmental action most effective to start this week?'
					},
					options: [
						{
							id: 'Menunggu anggaran besar sebelum memulai apa pun',
							en: 'Waiting for a large budget before starting anything'
						},
						{
							id: 'Skala kecil, spesifik, bisa langsung dikerjakan di kelas/rumah, dan dicatat hasilnya',
							en: 'Small-scale, specific, immediately doable at class or home, with recorded results'
						},
						{
							id: 'Hanya membuat slogan tanpa aksi lapangan',
							en: 'Only writing a slogan without field action'
						}
					],
					correctIndex: 1,
					explanation: {
						id: 'Aksi kecil yang konsisten dan terukur jauh lebih mudah mengajak teman lain ikut bergerak.',
						en: 'Consistent, measurable small actions make it much easier to inspire peers to join.'
					}
				}
			]
		}
	},
	{
		id: 'lead-a-mini-project',
		code: 'MSN-008',
		countryId: 'japan',
		order: 2,
		category: 'leadership',
		level: 'intermediate',
		durationMinutes: 60,
		points: 150,
		communityRelevance: 90,
		title: {
			id: 'Pimpin Proyek Mini Tim',
			en: 'Lead a Mini Project'
		},
		summary: {
			id: 'Susun rencana kerja tim beranggotakan 2 sampai 4 pelajar untuk satu kegiatan bermanfaat (mis. kelas berbagi coding atau mading literasi), lengkap dengan pembagian peran dan tenggat.',
			en: 'Create a mini project plan for 2 to 4 students around a helpful activity (such as a peer coding session or literacy wall) with clear roles and milestones.'
		},
		expectedOutput: {
			id: 'Dokumen rencana proyek 1 halaman berisi tujuan, daftar peran anggota, 3 tonggak waktu, dan rencana cadangan.',
			en: 'A 1-page project plan listing goal, member roles, 3 milestones, and a backup plan.'
		},
		objectives: [
			{
				id: 'Memecah kegiatan menjadi tugas kecil dengan penanggung jawab jelas.',
				en: 'Break an initiative into small tasks with clear owners.'
			},
			{
				id: 'Mengantisipasi hambatan umum kerja tim pelajar seperti jadwal bentrok.',
				en: 'Anticipate common student team obstacles such as clashing schedules.'
			}
		],
		instructions: [
			{
				id: 'Tentukan satu proyek mini yang bisa diselesaikan dalam 1 minggu bersama 2 sampai 4 teman.',
				en: 'Define one mini project completable within 1 week with 2 to 4 peers.'
			},
			{
				id: 'Bagi peran secara adil (mis. Koordinator, Materi/Desain, Dokumentasi) dan tentukan 3 tanggal cek progres.',
				en: 'Assign fair roles (Coordinator, Content/Design, Documentation) and set 3 progress check dates.'
			},
			{
				id: 'Tuliskan satu rencana mitigasi jika ada anggota berhalangan hadir.',
				en: 'Write one backup plan in case a teammate becomes unavailable.'
			}
		],
		completionCriteria: [
			{
				id: 'Tujuan proyek spesifik dan realistis dikerjakan pelajar.',
				en: 'Project goal is specific and realistic for students.'
			},
			{
				id: 'Setiap anggota memiliki peran dan tenggat waktu yang jelas.',
				en: 'Every team member has a clear role and deadline.'
			},
			{
				id: 'Menyertakan minimal satu rencana cadangan untuk risiko utama.',
				en: 'Includes at least one backup plan for the main risk.'
			}
		],
		globalContext: {
			cityId: 'tokyo',
			cityLabel: { id: 'Tokyo', en: 'Tokyo' },
			countryLabel: { id: 'Jepang', en: 'Japan' },
			coordinates: '35.6762° N, 139.6503° E',
			mapX: 815,
			mapY: 215,
			inspirationTitle: {
				id: 'Inspirasi Budaya Kaizen & Koordinasi Tim Tokyo',
				en: 'Inspiration from Tokyo Kaizen & Team Coordination'
			},
			inspirationNote: {
				id: 'Prinsip Kaizen menekankan perbaikan bertahap dan komunikasi rapat singkat (Horenso: lapor, hubungi, konsultasi). Konteks ini adalah inspirasi belajar.',
				en: 'Kaizen emphasizes steady improvement and clear team check-ins (Ho-Ren-So: report, inform, consult). Used here as educational inspiration.'
			}
		},
		culturalCardId: 'card-tokyo-kaizen',
		stampCode: 'TYO-LEAD-08',
		stampTitle: 'TOKYO KAIZEN',
		miniQuest: {
			kind: 'quiz',
			title: {
				id: 'Cek Cepat: Kepemimpinan Proyek Mini',
				en: 'Quick Check: Mini Project Leadership'
			},
			questions: [
				{
					prompt: {
						id: 'Jika satu anggota tim terlambat menyelesaikan tugas dua hari sebelum presentasi, langkah pemimpin yang paling tepat adalah...',
						en: 'If a teammate falls behind two days before a presentation, the best leadership move is...'
					},
					options: [
						{
							id: 'Diam saja dan berharap selesai sendiri di hari terakhir',
							en: 'Stay silent and hope it gets done on the final day'
						},
						{
							id: 'Berdiskusi singkat untuk cek kendala, memecah tugas tersisa, dan bantu realokasi porsi krusial',
							en: 'Hold a brief check-in to spot blockers, split remaining tasks, and reallocate critical pieces'
						},
						{
							id: 'Menghapus nama anggota tanpa komunikasi',
							en: 'Remove the teammate without talking first'
						}
					],
					correctIndex: 1,
					explanation: {
						id: 'Kepemimpinan kolaboratif menyelesaikan hambatan lebih awal dengan komunikasi terbuka dan pembagian beban yang realistis.',
						en: 'Collaborative leadership solves blockers early with honest check-ins and realistic load sharing.'
					}
				}
			]
		}
	},
	{
		id: 'community-awareness',
		code: 'MSN-009',
		countryId: 'global',
		order: 2,
		category: 'leadership',
		level: 'intermediate',
		durationMinutes: 60,
		points: 150,
		communityRelevance: 98,
		title: {
			id: 'Kampanye Kesadaran Komunitas Lokal',
			en: 'Community Awareness'
		},
		summary: {
			id: 'Rancang kampanye edukasi lokal (isu anti-perundungan, literasi baca, atau kesehatan mental remaja) berisi pesan inti, saluran distribusi, dan ajakan partisipasi teman sebaya.',
			en: 'Design a local awareness campaign (anti-bullying, reading literacy, or teen wellbeing) with a core message, distribution channels, and peer participation call.'
		},
		expectedOutput: {
			id: 'Brief kampanye komunitas lokal: isu utama, target audiens, 3 konten edukasi, dan cara mengukur respons peserta.',
			en: 'A local campaign brief: core issue, audience, 3 educational posts/activities, and how to measure participation.'
		},
		objectives: [
			{
				id: 'Merumuskan masalah komunitas lokal dengan empati dan data observasi sederhana.',
				en: 'Frame a local community issue with empathy and simple observation.'
			},
			{
				id: 'Menyusun pesan kampanye yang mengajak aksi konkret, bukan sekadar slogan.',
				en: 'Craft campaign messaging that invites concrete action instead of empty slogans.'
			}
		],
		instructions: [
			{
				id: 'Identifikasi satu isu nyata di lingkungan sekolah atau sekitar tempat tinggalmu.',
				en: 'Identify one real issue in your school or neighborhood.'
			},
			{
				id: 'Susun 3 materi edukasi singkat (mis. infografis, sesi diskusi 15 menit, atau papan pesan positif).',
				en: 'Outline 3 short educational assets (for example an infographic, 15-min peer talk, or positive message board).'
			},
			{
				id: 'Tentukan cara paling sederhana mengetahui apakah kampanye berhasil (mis. jumlah teman yang ikut menandatangani komitmen).',
				en: 'Define one simple way to observe impact (such as peers who join or submit feedback).'
			}
		],
		completionCriteria: [
			{
				id: 'Isu yang dipilih relevan dengan komunitas pelajar atau warga lokal.',
				en: 'Chosen issue is relevant to student or local community needs.'
			},
			{
				id: 'Memiliki 3 bentuk konten/kegiatan edukasi dan ajakan aksi jelas.',
				en: 'Defines 3 educational activities or assets with a clear call to action.'
			}
		],
		globalContext: {
			cityId: 'global',
			cityLabel: { id: 'Jaringan Global YEN', en: 'YEN Global Network' },
			countryLabel: { id: 'Lintas Negara', en: 'Cross-Border' },
			coordinates: '0.0000° N, 20.0000° E',
			mapX: 525,
			mapY: 280,
			inspirationTitle: {
				id: 'Inspirasi Gerakan Pemuda Global',
				en: 'Inspiration from Global Youth Initiatives'
			},
			inspirationNote: {
				id: 'Inisiatif pemuda di berbagai negara menunjukkan bahwa perubahan global selalu berawal dari kepedulian terhadap komunitas lokal.',
				en: 'Youth initiatives worldwide show that global impact always starts with caring for your own local community.'
			}
		},
		culturalCardId: 'card-global-ubuntu',
		stampCode: 'GLB-IMP-09',
		stampTitle: 'COMMUNITY IMPACT',
		miniQuest: {
			kind: 'myth-reality',
			title: {
				id: 'Mitos vs Realita: Kampanye Komunitas Pelajar',
				en: 'Myth vs Reality: Student Community Campaigns'
			},
			items: [
				{
					myth: {
						id: 'Kampanye hanya berhasil jika viral di media sosial dengan ribuan penonton.',
						en: 'A campaign only succeeds if it goes viral online with thousands of views.'
					},
					reality: {
						id: 'Kampanye lokal yang mendorong 20 teman sekelas mengubah kebiasaan sehari-hari sering memberi dampak nyata lebih besar.',
						en: 'A local campaign that moves 20 classmates to change a daily habit often delivers deeper real-world impact.'
					},
					isMyth: true
				},
				{
					myth: {
						id: 'Mendengarkan masukan teman sebelum menyusun materi membuat pesan kampanye lebih relevan.',
						en: 'Listening to peers before creating materials makes campaign messages more relevant.'
					},
					reality: {
						id: 'Benar. Empati terhadap audiens mencegah kampanye terasa menggurui.',
						en: 'True. Empathy for your audience keeps the campaign helpful instead of preachy.'
					},
					isMyth: false
				}
			]
		}
	}
];

export const MISSIONS: Mission[] = [...CORE_MISSIONS, ...NEW_MISSIONS];

export function getMissionById(id: string): Mission | undefined {
	return MISSIONS.find((m) => m.id === id);
}
