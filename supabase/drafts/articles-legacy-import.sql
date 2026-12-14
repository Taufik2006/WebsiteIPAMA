-- DRAFT ONLY. Review the applied migration and live schema before use.
-- This file imports six static articles, their categories/relations, and claims.
-- It performs no Storage operation and must be run as one transaction by a role
-- allowed to inspect all rows and bypass the existing RLS policies.
--
-- No historical publication dates exist in the source. published_at is inserted
-- explicitly as NULL; the preflight refuses a NOT NULL column and the postflight
-- rejects any trigger/default that changes it.
-- Covers remain NULL until uploaded. The public mapper can continue using the
-- matching local legacy cover as fallback. See the Storage steps at the end.
-- No ON CONFLICT clause is used: any prior/partial import is a hard stop.

BEGIN;
SET LOCAL row_security = off;

CREATE TEMP TABLE _ipama_legacy_article_source ON COMMIT DROP AS
SELECT *
FROM jsonb_to_recordset(
$ipama_legacy_articles$
[
  {
    "legacy_key": "pendakian-untuk-pemula",
    "title": "Mengenal Dasar Pendakian Gunung untuk Pemula",
    "slug": "mengenal-dasar-pendakian-untuk-pemula",
    "excerpt": "Pendakian yang bertanggung jawab dimulai jauh sebelum langkah pertama di jalur: dengan persiapan, pemahaman risiko, dan sikap saling menjaga.",
    "content": [
      {
        "type": "paragraph",
        "text": "Pendakian gunung menawarkan ruang untuk belajar tentang alam, diri sendiri, dan kerja sama. Namun, pengalaman yang baik tidak hanya diukur dari tujuan yang dicapai. Kesiapan setiap orang, kondisi lingkungan, serta keputusan untuk melanjutkan atau berbalik sama pentingnya."
      },
      {
        "type": "heading",
        "text": "Persiapan dimulai sebelum berangkat"
      },
      {
        "type": "paragraph",
        "text": "Kenali karakter umum rute dan aturan kawasan dari sumber resmi sebelum menyusun perjalanan. Rencana sebaiknya disesuaikan dengan kemampuan anggota, kondisi cuaca, durasi, serta akses bantuan. Sampaikan rencana kepada orang tepercaya dan pastikan seluruh anggota memahami tujuan bersama."
      },
      {
        "type": "list",
        "items": [
          "Periksa informasi rute, peraturan, dan kondisi cuaca melalui sumber yang dapat dipercaya.",
          "Sesuaikan perlengkapan, pakaian, makanan, dan air dengan kebutuhan perjalanan.",
          "Bicarakan pembagian peran, komunikasi, dan rencana jika kondisi berubah.",
          "Pilih pendamping berpengalaman dan jangan ragu mencari pelatihan yang sesuai."
        ]
      },
      {
        "type": "heading",
        "text": "Kenali batas dan jaga lingkungan"
      },
      {
        "type": "paragraph",
        "text": "Selama perjalanan, pantau kondisi diri dan anggota kelompok. Kelelahan, cuaca yang memburuk, atau perubahan kondisi jalur perlu ditanggapi dengan tenang; mengubah rencana bukanlah kegagalan. Ikuti aturan kawasan, bawa kembali sampah, dan hindari tindakan yang mengganggu satwa maupun tumbuhan."
      },
      {
        "type": "paragraph",
        "text": "Informasi ini merupakan pengantar umum, bukan panduan untuk rute tertentu atau pengganti pendidikan dan pendampingan lapangan. Selalu rujuk sumber resmi dan pendamping yang kompeten."
      }
    ],
    "cover_image": null,
    "cover_image_path": null,
    "cover_image_source_path": "src/assets/documentation/gunung-hutan/mabim-gh-navigation.webp",
    "cover_image_alt": "Peserta Masa Bimbingan Gunung Hutan mempelajari navigasi di alam terbuka.",
    "cover_image_credit": "Dokumentasi IPAMA · Masa Bimbingan Gunung Hutan",
    "cover_image_credit_url": null,
    "category_slug": "gunung-hutan",
    "keywords": [
      "pendakian",
      "gunung",
      "persiapan",
      "pemula",
      "perjalanan"
    ],
    "is_featured": true,
    "sort_order": 0,
    "seo_title": "Mengenal Dasar Pendakian Gunung untuk Pemula | IPAMA",
    "seo_description": "Persiapan, pemahaman risiko, dan sikap saling menjaga untuk pendakian gunung yang bertanggung jawab.",
    "is_published": true,
    "published_at": null
  },
  {
    "legacy_key": "etika-alam-bebas",
    "title": "Etika Alam Bebas: Hadir Tanpa Meninggalkan Jejak",
    "slug": "etika-alam-bebas-tanpa-meninggalkan-jejak",
    "excerpt": "Menjelajahi alam berarti berbagi ruang dengan kehidupan lain dan masyarakat setempat. Sikap sederhana selama perjalanan dapat membantu menjaga keduanya.",
    "content": [
      {
        "type": "paragraph",
        "text": "Ruang alam bukan sekadar latar untuk kegiatan luar ruang. Di dalamnya terdapat ekosistem, aturan kawasan, dan kehidupan masyarakat yang telah lebih dahulu hadir. Etika membantu kita menikmati perjalanan tanpa menganggap ruang tersebut sebagai milik pribadi."
      },
      {
        "type": "heading",
        "text": "Kurangi jejak yang ditinggalkan"
      },
      {
        "type": "paragraph",
        "text": "Persiapan yang cermat dapat mengurangi dampak selama kegiatan. Bawa barang secukupnya, gunakan jalur yang diperbolehkan, dan rencanakan cara membawa kembali sampah. Hindari mengambil tumbuhan, memberi makan satwa, atau membuat suara yang dapat mengganggu kehidupan di sekitarnya."
      },
      {
        "type": "list",
        "items": [
          "Patuhi peraturan kawasan dan ikuti arahan pengelola setempat.",
          "Bawa kembali sampah dan gunakan sumber daya secara bijak.",
          "Jaga jarak dari satwa, jangan memberi makan, dan jangan merusak habitat.",
          "Hormati adat, privasi, serta kebutuhan masyarakat yang ditemui."
        ]
      },
      {
        "type": "heading",
        "text": "Berbagi ruang dengan hormat"
      },
      {
        "type": "paragraph",
        "text": "Ketika bertemu warga atau kelompok lain, bersikaplah sopan dan tidak menganggap pengetahuan lokal sebagai sesuatu yang bisa diambil begitu saja. Mintalah izin sebelum memotret orang atau ruang privat, dan dengarkan arahan pihak yang bertanggung jawab atas kawasan."
      },
      {
        "type": "paragraph",
        "text": "Terapkan prinsip-prinsip ini dengan mengikuti peraturan kawasan dan arahan pengelola setempat. Hormati masyarakat, satwa, dan lingkungan yang ditemui."
      }
    ],
    "cover_image": null,
    "cover_image_path": null,
    "cover_image_source_path": "src/assets/documentation/pradiklat/pradiklat-field-briefing.webp",
    "cover_image_alt": "Peserta PRADIKLATSAR IPAMA berkumpul mengikuti arahan di luar ruang.",
    "cover_image_credit": "Dokumentasi IPAMA · PRADIKLATSAR",
    "cover_image_credit_url": null,
    "category_slug": "pendidikan-alam-bebas",
    "keywords": [
      "etika",
      "alam bebas",
      "sampah",
      "satwa",
      "lingkungan"
    ],
    "is_featured": false,
    "sort_order": 1,
    "seo_title": "Etika Alam Bebas: Hadir Tanpa Meninggalkan Jejak | IPAMA",
    "seo_description": "Pelajari etika berkunjung ke alam bebas, menjaga lingkungan, dan menghormati ruang hidup bersama.",
    "is_published": true,
    "published_at": null
  },
  {
    "legacy_key": "keselamatan-panjat-tebing",
    "title": "Mengenal Keselamatan dalam Kegiatan Panjat Tebing",
    "slug": "menjaga-keselamatan-panjat-tebing",
    "excerpt": "Panjat tebing menuntut persiapan, komunikasi, dan keputusan yang cermat. Budaya keselamatan harus menjadi bagian dari setiap kegiatan, bukan pelengkap.",
    "content": [
      {
        "type": "paragraph",
        "text": "Panjat tebing merupakan kegiatan dengan risiko yang perlu dipahami dan dikelola secara serius. Kemampuan fisik saja tidak cukup: peserta perlu belajar dari instruktur yang kompeten, memahami lingkungan kegiatan, dan mengikuti prosedur yang berlaku di lokasi."
      },
      {
        "type": "heading",
        "text": "Bangun kebiasaan yang mengutamakan keselamatan"
      },
      {
        "type": "paragraph",
        "text": "Sebelum kegiatan, pastikan tingkat kesulitan sesuai dengan pengalaman peserta dan kondisi tebing. Peralatan perlu diperiksa oleh orang yang memahami penggunaannya, sementara komunikasi antaranggota harus jelas. Jika ada keraguan pada kondisi alat, cuaca, atau kemampuan tim, hentikan kegiatan dan mintalah penilaian dari pendamping yang berwenang."
      },
      {
        "type": "list",
        "items": [
          "Ikuti pelatihan dan arahan instruktur yang berpengalaman.",
          "Gunakan peralatan yang sesuai, terawat, dan diperiksa sebelum digunakan.",
          "Sepakati komunikasi serta pembagian peran sebelum memulai kegiatan.",
          "Kenali kondisi fisik peserta dan hentikan kegiatan saat situasi tidak aman."
        ]
      },
      {
        "type": "heading",
        "text": "Pilih lingkungan belajar yang tepat"
      },
      {
        "type": "paragraph",
        "text": "Peserta pemula sebaiknya belajar dalam lingkungan terkontrol bersama pendamping yang kompeten, bukan mencoba teknik dari bacaan singkat. Pengelolaan risiko perlu mengikuti standar dan aturan lokasi, serta mempertimbangkan dampak kegiatan terhadap tebing dan lingkungan sekitarnya."
      },
      {
        "type": "paragraph",
        "text": "Artikel ini hanya pengantar edukatif. Isinya bukan instruksi teknis, sertifikasi, atau pengganti pelatihan keselamatan panjat tebing. Foto sampul merupakan dokumentasi Masa Bimbingan Rock Climbing IPAMA."
      }
    ],
    "cover_image": null,
    "cover_image_path": null,
    "cover_image_source_path": "src/assets/documentation/rock-climbing/mabim-rc-climber.webp",
    "cover_image_alt": "Peserta Masa Bimbingan Rock Climbing memanjat tebing dengan perlengkapan pengaman.",
    "cover_image_credit": "Dokumentasi IPAMA · Masa Bimbingan Rock Climbing",
    "cover_image_credit_url": null,
    "category_slug": "rock-climbing",
    "keywords": [
      "panjat tebing",
      "rock climbing",
      "keselamatan",
      "pelatihan"
    ],
    "is_featured": false,
    "sort_order": 2,
    "seo_title": "Mengenal Keselamatan dalam Kegiatan Panjat Tebing | IPAMA",
    "seo_description": "Prinsip keselamatan, komunikasi, dan persiapan dalam kegiatan panjat tebing.",
    "is_published": true,
    "published_at": null
  },
  {
    "legacy_key": "kerja-sama-arung-jeram",
    "title": "Kerja Sama Tim dalam Kegiatan Arung Jeram",
    "slug": "kerja-sama-tim-dalam-arung-jeram",
    "excerpt": "Pengarungan sungai adalah kegiatan kelompok yang menuntut komunikasi, disiplin, dan rasa saling percaya di bawah arahan pemandu yang kompeten.",
    "content": [
      {
        "type": "paragraph",
        "text": "Arung jeram mempertemukan peserta dengan lingkungan sungai yang dinamis. Kerja sama menjadi bagian penting karena setiap orang perlu mendengarkan arahan, memahami perannya, dan menjaga komunikasi. Pengalaman ini sebaiknya berlangsung bersama penyelenggara dan pemandu yang memahami kondisi setempat."
      },
      {
        "type": "heading",
        "text": "Komunikasi adalah tanggung jawab bersama"
      },
      {
        "type": "paragraph",
        "text": "Sebelum kegiatan, peserta perlu menerima penjelasan tentang rencana, perlengkapan, dan aturan keselamatan dari pemandu. Sampaikan kondisi kesehatan, kekhawatiran, atau keterbatasan yang relevan. Selama kegiatan, tetap fokus pada arahan dan jangan bertindak sendiri di luar kesepakatan tim."
      },
      {
        "type": "list",
        "items": [
          "Pilih operator dan pemandu yang kompeten serta memahami kondisi sungai.",
          "Ikuti pengarahan keselamatan dan gunakan perlengkapan yang disediakan sesuai arahan.",
          "Sampaikan kondisi diri kepada pemandu sebelum kegiatan berlangsung.",
          "Jaga komunikasi, tetap bersama kelompok, dan ikuti instruksi selama pengarungan."
        ]
      },
      {
        "type": "heading",
        "text": "Hormati sungai dan kondisi yang berubah"
      },
      {
        "type": "paragraph",
        "text": "Kondisi air dapat berubah, sehingga keputusan pemandu dan penyelenggara perlu dihormati. Kegiatan sebaiknya ditunda atau dihentikan jika penilaian keselamatan menunjukkan kondisi tidak memungkinkan. Hindari meninggalkan sampah dan perlakukan wilayah sungai dengan kepedulian yang sama seperti ruang alam lainnya."
      },
      {
        "type": "paragraph",
        "text": "Informasi ini merupakan pengantar umum dan tidak menggantikan pengarahan keselamatan atau pelatihan bersama pemandu yang kompeten."
      }
    ],
    "cover_image": null,
    "cover_image_path": null,
    "cover_image_source_path": "src/assets/documentation/arung-jeram/mabim-orad-rafting.webp",
    "cover_image_alt": "Peserta Masa Bimbingan ORAD berada di perahu karet saat latihan pengarungan.",
    "cover_image_credit": "Dokumentasi IPAMA · Masa Bimbingan ORAD",
    "cover_image_credit_url": null,
    "category_slug": "arung-jeram",
    "keywords": [
      "arung jeram",
      "sungai",
      "kerja sama",
      "keselamatan",
      "tim"
    ],
    "is_featured": false,
    "sort_order": 3,
    "seo_title": "Kerja Sama Tim dalam Kegiatan Arung Jeram | IPAMA",
    "seo_description": "Kerja sama tim, komunikasi, dan keselamatan sebagai dasar kegiatan arung jeram.",
    "is_published": true,
    "published_at": null
  },
  {
    "legacy_key": "konservasi-lingkungan",
    "title": "Menjaga Lingkungan melalui Upaya Konservasi",
    "slug": "menjaga-lingkungan-melalui-konservasi",
    "excerpt": "Kepedulian terhadap lingkungan akan lebih bermakna ketika berangkat dari kebutuhan setempat, didukung pengetahuan, dan dilanjutkan dengan tanggung jawab.",
    "content": [
      {
        "type": "paragraph",
        "text": "Konservasi bukan hanya tentang satu aksi yang terlihat, melainkan upaya menjaga alam dengan memahami hubungan antara ekosistem dan manusia. Bentuk kegiatan yang tepat sangat bergantung pada kondisi lingkungan serta kebutuhan masyarakat yang hidup di sekitarnya."
      },
      {
        "type": "heading",
        "text": "Mulai dengan memahami konteks"
      },
      {
        "type": "paragraph",
        "text": "Sebelum merancang kegiatan, cari informasi dari sumber yang kompeten dan berdialog dengan pihak setempat. Penanaman, misalnya, perlu mempertimbangkan jenis tumbuhan yang sesuai, kondisi lahan, dan perawatan setelah kegiatan. Tanpa tindak lanjut, kegiatan sesaat belum tentu memberi manfaat jangka panjang."
      },
      {
        "type": "list",
        "items": [
          "Pelajari kondisi lingkungan dan aturan yang berlaku di lokasi.",
          "Libatkan masyarakat serta pihak yang memahami kebutuhan setempat.",
          "Gunakan pendekatan yang sesuai dengan ekosistem, bukan sekadar terlihat menarik.",
          "Rencanakan pemeliharaan dan evaluasi, bukan hanya kegiatan pada satu hari."
        ]
      },
      {
        "type": "heading",
        "text": "Konsistensi lebih penting daripada seremoni"
      },
      {
        "type": "paragraph",
        "text": "Aksi sederhana seperti mengurangi sampah, berbagi pengetahuan, dan mendukung upaya lokal dapat menjadi bagian dari kepedulian yang berkelanjutan. Setiap program sebaiknya memiliki tujuan yang jelas, pembagian tanggung jawab, dan ukuran tindak lanjut yang realistis."
      },
      {
        "type": "paragraph",
        "text": "Keberhasilan upaya konservasi bergantung pada kondisi setempat, keterlibatan pihak terkait, dan tindak lanjut yang terukur."
      }
    ],
    "cover_image": null,
    "cover_image_path": null,
    "cover_image_source_path": "src/assets/documentation/penanaman/penanaman-pohon-dokumentasi.webp",
    "cover_image_alt": "Dokumentasi kegiatan Penanaman Pohon IPAMA di area terbuka.",
    "cover_image_credit": "Dokumentasi IPAMA · Kegiatan Penanaman",
    "cover_image_credit_url": null,
    "category_slug": "lingkungan-konservasi",
    "keywords": [
      "konservasi",
      "lingkungan",
      "keanekaragaman hayati",
      "masyarakat"
    ],
    "is_featured": false,
    "sort_order": 4,
    "seo_title": "Menjaga Lingkungan melalui Upaya Konservasi | IPAMA",
    "seo_description": "Mengenal kepedulian terhadap lingkungan melalui upaya konservasi yang berkelanjutan.",
    "is_published": true,
    "published_at": null
  },
  {
    "legacy_key": "pengabdian-organisasi",
    "title": "Peran Organisasi Pecinta Alam dalam Pengabdian",
    "slug": "peran-organisasi-pecinta-alam-dalam-pengabdian",
    "excerpt": "Organisasi pecinta alam dapat berkontribusi melalui pembelajaran dan kolaborasi yang berangkat dari kebutuhan masyarakat, bukan asumsi dari luar.",
    "content": [
      {
        "type": "paragraph",
        "text": "Pengabdian masyarakat bukan sekadar membawa program ke suatu tempat. Ia dimulai dengan kesediaan untuk mendengar, memahami kebutuhan yang disampaikan masyarakat, dan bekerja bersama pihak yang memiliki pengetahuan serta tanggung jawab di wilayah tersebut."
      },
      {
        "type": "heading",
        "text": "Kolaborasi dimulai dari mendengar"
      },
      {
        "type": "paragraph",
        "text": "Organisasi mahasiswa dapat berperan sebagai mitra belajar dan penggerak partisipasi. Peran itu perlu dibangun melalui komunikasi terbuka, koordinasi dengan pemangku kepentingan, dan kesepakatan tentang tujuan. Program yang dirancang bersama akan lebih relevan dibanding kegiatan yang hanya berangkat dari dugaan penyelenggara."
      },
      {
        "type": "list",
        "items": [
          "Dengarkan kebutuhan serta pengetahuan masyarakat setempat.",
          "Tentukan tujuan dan pembagian peran bersama mitra yang kompeten.",
          "Pastikan kegiatan aman, sesuai kemampuan, dan menghormati konteks lokal.",
          "Sepakati tindak lanjut agar manfaat tidak berhenti saat kegiatan selesai."
        ]
      },
      {
        "type": "heading",
        "text": "Belajar sambil bertanggung jawab"
      },
      {
        "type": "paragraph",
        "text": "Kegiatan pengabdian juga menjadi ruang untuk melatih kepemimpinan, kerja tim, dan kepedulian anggota. Refleksi setelah kegiatan membantu organisasi memahami apa yang berjalan baik dan apa yang perlu diperbaiki, tanpa membesar-besarkan dampak yang belum terukur."
      },
      {
        "type": "paragraph",
        "text": "Setiap kegiatan pengabdian perlu dirancang bersama mitra dan dilaporkan sesuai dampak yang benar-benar terukur."
      }
    ],
    "cover_image": null,
    "cover_image_path": null,
    "cover_image_source_path": "src/assets/documentation/penanaman/penanaman-pohon-8910.webp",
    "cover_image_alt": "Anggota IPAMA mengikuti kegiatan penanaman pohon.",
    "cover_image_credit": "Dokumentasi IPAMA · Penanaman Pohon",
    "cover_image_credit_url": null,
    "category_slug": "kegiatan-ipama",
    "keywords": [
      "pengabdian",
      "masyarakat",
      "kolaborasi",
      "pendidikan",
      "organisasi"
    ],
    "is_featured": false,
    "sort_order": 5,
    "seo_title": "Peran Organisasi Pecinta Alam dalam Pengabdian | IPAMA",
    "seo_description": "Gagasan tentang peran organisasi pecinta alam dalam belajar, kolaborasi, dan pengabdian masyarakat.",
    "is_published": true,
    "published_at": null
  }
]
$ipama_legacy_articles$::jsonb
) AS source(
  legacy_key text,
  title text,
  slug text,
  excerpt text,
  content jsonb,
  cover_image text,
  cover_image_path text,
  cover_image_source_path text,
  cover_image_alt text,
  cover_image_credit text,
  cover_image_credit_url text,
  category_slug text,
  keywords text[],
  is_featured boolean,
  sort_order integer,
  seo_title text,
  seo_description text,
  is_published boolean,
  published_at timestamptz
);

CREATE TEMP TABLE _ipama_legacy_category_source ON COMMIT DROP AS
SELECT *
FROM jsonb_to_recordset(
$ipama_legacy_categories$
[
  {
    "slug": "kegiatan-ipama",
    "name": "Kegiatan IPAMA",
    "sort_order": 0
  },
  {
    "slug": "pendidikan-alam-bebas",
    "name": "Pendidikan Alam Bebas",
    "sort_order": 1
  },
  {
    "slug": "gunung-hutan",
    "name": "Gunung Hutan",
    "sort_order": 2
  },
  {
    "slug": "rock-climbing",
    "name": "Rock Climbing",
    "sort_order": 3
  },
  {
    "slug": "arung-jeram",
    "name": "Arung Jeram",
    "sort_order": 4
  },
  {
    "slug": "lingkungan-konservasi",
    "name": "Lingkungan dan Konservasi",
    "sort_order": 5
  },
  {
    "slug": "tips-dan-pengetahuan",
    "name": "Tips dan Pengetahuan",
    "sort_order": 6
  }
]
$ipama_legacy_categories$::jsonb
) AS source(slug text, name text, sort_order integer);

CREATE TEMP TABLE _ipama_legacy_assignment_source ON COMMIT DROP AS
SELECT *
FROM jsonb_to_recordset(
$ipama_legacy_assignments$
[
  {
    "legacy_key": "pendakian-untuk-pemula",
    "category_slug": "gunung-hutan",
    "is_primary": true,
    "sort_order": 0
  },
  {
    "legacy_key": "pendakian-untuk-pemula",
    "category_slug": "pendidikan-alam-bebas",
    "is_primary": false,
    "sort_order": 1
  },
  {
    "legacy_key": "pendakian-untuk-pemula",
    "category_slug": "tips-dan-pengetahuan",
    "is_primary": false,
    "sort_order": 2
  },
  {
    "legacy_key": "etika-alam-bebas",
    "category_slug": "pendidikan-alam-bebas",
    "is_primary": true,
    "sort_order": 0
  },
  {
    "legacy_key": "etika-alam-bebas",
    "category_slug": "tips-dan-pengetahuan",
    "is_primary": false,
    "sort_order": 1
  },
  {
    "legacy_key": "etika-alam-bebas",
    "category_slug": "lingkungan-konservasi",
    "is_primary": false,
    "sort_order": 2
  },
  {
    "legacy_key": "keselamatan-panjat-tebing",
    "category_slug": "rock-climbing",
    "is_primary": true,
    "sort_order": 0
  },
  {
    "legacy_key": "keselamatan-panjat-tebing",
    "category_slug": "pendidikan-alam-bebas",
    "is_primary": false,
    "sort_order": 1
  },
  {
    "legacy_key": "keselamatan-panjat-tebing",
    "category_slug": "tips-dan-pengetahuan",
    "is_primary": false,
    "sort_order": 2
  },
  {
    "legacy_key": "kerja-sama-arung-jeram",
    "category_slug": "arung-jeram",
    "is_primary": true,
    "sort_order": 0
  },
  {
    "legacy_key": "kerja-sama-arung-jeram",
    "category_slug": "pendidikan-alam-bebas",
    "is_primary": false,
    "sort_order": 1
  },
  {
    "legacy_key": "kerja-sama-arung-jeram",
    "category_slug": "tips-dan-pengetahuan",
    "is_primary": false,
    "sort_order": 2
  },
  {
    "legacy_key": "konservasi-lingkungan",
    "category_slug": "lingkungan-konservasi",
    "is_primary": true,
    "sort_order": 0
  },
  {
    "legacy_key": "konservasi-lingkungan",
    "category_slug": "kegiatan-ipama",
    "is_primary": false,
    "sort_order": 1
  },
  {
    "legacy_key": "konservasi-lingkungan",
    "category_slug": "tips-dan-pengetahuan",
    "is_primary": false,
    "sort_order": 2
  },
  {
    "legacy_key": "pengabdian-organisasi",
    "category_slug": "kegiatan-ipama",
    "is_primary": true,
    "sort_order": 0
  },
  {
    "legacy_key": "pengabdian-organisasi",
    "category_slug": "lingkungan-konservasi",
    "is_primary": false,
    "sort_order": 1
  },
  {
    "legacy_key": "pengabdian-organisasi",
    "category_slug": "pendidikan-alam-bebas",
    "is_primary": false,
    "sort_order": 2
  }
]
$ipama_legacy_assignments$::jsonb
) AS source(
  legacy_key text,
  category_slug text,
  is_primary boolean,
  sort_order integer
);

CREATE TEMP TABLE _ipama_legacy_relation_source ON COMMIT DROP AS
SELECT *
FROM jsonb_to_recordset(
$ipama_legacy_relations$
[
  {
    "legacy_key": "pendakian-untuk-pemula",
    "related_legacy_key": "etika-alam-bebas",
    "related_slug": "etika-alam-bebas-tanpa-meninggalkan-jejak",
    "sort_order": 0
  },
  {
    "legacy_key": "pendakian-untuk-pemula",
    "related_legacy_key": "keselamatan-panjat-tebing",
    "related_slug": "menjaga-keselamatan-panjat-tebing",
    "sort_order": 1
  },
  {
    "legacy_key": "pendakian-untuk-pemula",
    "related_legacy_key": "kerja-sama-arung-jeram",
    "related_slug": "kerja-sama-tim-dalam-arung-jeram",
    "sort_order": 2
  },
  {
    "legacy_key": "etika-alam-bebas",
    "related_legacy_key": "konservasi-lingkungan",
    "related_slug": "menjaga-lingkungan-melalui-konservasi",
    "sort_order": 0
  },
  {
    "legacy_key": "etika-alam-bebas",
    "related_legacy_key": "pengabdian-organisasi",
    "related_slug": "peran-organisasi-pecinta-alam-dalam-pengabdian",
    "sort_order": 1
  },
  {
    "legacy_key": "etika-alam-bebas",
    "related_legacy_key": "pendakian-untuk-pemula",
    "related_slug": "mengenal-dasar-pendakian-untuk-pemula",
    "sort_order": 2
  },
  {
    "legacy_key": "keselamatan-panjat-tebing",
    "related_legacy_key": "pendakian-untuk-pemula",
    "related_slug": "mengenal-dasar-pendakian-untuk-pemula",
    "sort_order": 0
  },
  {
    "legacy_key": "keselamatan-panjat-tebing",
    "related_legacy_key": "etika-alam-bebas",
    "related_slug": "etika-alam-bebas-tanpa-meninggalkan-jejak",
    "sort_order": 1
  },
  {
    "legacy_key": "keselamatan-panjat-tebing",
    "related_legacy_key": "kerja-sama-arung-jeram",
    "related_slug": "kerja-sama-tim-dalam-arung-jeram",
    "sort_order": 2
  },
  {
    "legacy_key": "kerja-sama-arung-jeram",
    "related_legacy_key": "keselamatan-panjat-tebing",
    "related_slug": "menjaga-keselamatan-panjat-tebing",
    "sort_order": 0
  },
  {
    "legacy_key": "kerja-sama-arung-jeram",
    "related_legacy_key": "pendakian-untuk-pemula",
    "related_slug": "mengenal-dasar-pendakian-untuk-pemula",
    "sort_order": 1
  },
  {
    "legacy_key": "kerja-sama-arung-jeram",
    "related_legacy_key": "etika-alam-bebas",
    "related_slug": "etika-alam-bebas-tanpa-meninggalkan-jejak",
    "sort_order": 2
  },
  {
    "legacy_key": "konservasi-lingkungan",
    "related_legacy_key": "pengabdian-organisasi",
    "related_slug": "peran-organisasi-pecinta-alam-dalam-pengabdian",
    "sort_order": 0
  },
  {
    "legacy_key": "konservasi-lingkungan",
    "related_legacy_key": "etika-alam-bebas",
    "related_slug": "etika-alam-bebas-tanpa-meninggalkan-jejak",
    "sort_order": 1
  },
  {
    "legacy_key": "konservasi-lingkungan",
    "related_legacy_key": "pendakian-untuk-pemula",
    "related_slug": "mengenal-dasar-pendakian-untuk-pemula",
    "sort_order": 2
  },
  {
    "legacy_key": "pengabdian-organisasi",
    "related_legacy_key": "konservasi-lingkungan",
    "related_slug": "menjaga-lingkungan-melalui-konservasi",
    "sort_order": 0
  },
  {
    "legacy_key": "pengabdian-organisasi",
    "related_legacy_key": "etika-alam-bebas",
    "related_slug": "etika-alam-bebas-tanpa-meninggalkan-jejak",
    "sort_order": 1
  },
  {
    "legacy_key": "pengabdian-organisasi",
    "related_legacy_key": "pendakian-untuk-pemula",
    "related_slug": "mengenal-dasar-pendakian-untuk-pemula",
    "sort_order": 2
  }
]
$ipama_legacy_relations$::jsonb
) AS source(
  legacy_key text,
  related_legacy_key text,
  related_slug text,
  sort_order integer
);

CREATE TEMP TABLE _ipama_legacy_claim_source ON COMMIT DROP AS
SELECT *
FROM jsonb_to_recordset(
$ipama_legacy_claims$
[
  {
    "legacy_key": "pendakian-untuk-pemula",
    "slug": "mengenal-dasar-pendakian-untuk-pemula"
  },
  {
    "legacy_key": "etika-alam-bebas",
    "slug": "etika-alam-bebas-tanpa-meninggalkan-jejak"
  },
  {
    "legacy_key": "keselamatan-panjat-tebing",
    "slug": "menjaga-keselamatan-panjat-tebing"
  },
  {
    "legacy_key": "kerja-sama-arung-jeram",
    "slug": "kerja-sama-tim-dalam-arung-jeram"
  },
  {
    "legacy_key": "konservasi-lingkungan",
    "slug": "menjaga-lingkungan-melalui-konservasi"
  },
  {
    "legacy_key": "pengabdian-organisasi",
    "slug": "peran-organisasi-pecinta-alam-dalam-pengabdian"
  }
]
$ipama_legacy_claims$::jsonb
) AS source(legacy_key text, slug text);

DO $ipama_legacy_import_preflight$
DECLARE
  v_table text;
  v_column text;
  v_type text;
  v_nullable text;
  v_default text;
  v_identity text;
  v_rls_enabled boolean;
  v_count integer;
  v_expected_columns text[] := ARRAY[
    'id', 'legacy_key', 'title', 'slug', 'excerpt', 'cover_image', 'content',
    'is_published', 'published_at', 'cover_image_path', 'cover_image_alt',
    'cover_image_credit', 'cover_image_credit_url', 'keywords', 'is_featured',
    'sort_order', 'seo_title', 'seo_description'
  ];
BEGIN
  IF (SELECT count(*) FROM _ipama_legacy_article_source) <> 6
    OR (SELECT count(DISTINCT legacy_key) FROM _ipama_legacy_article_source) <> 6
    OR (SELECT count(DISTINCT slug) FROM _ipama_legacy_article_source) <> 6
    OR (SELECT sum(jsonb_array_length(content)) FROM _ipama_legacy_article_source) <> 42
    OR EXISTS (
      SELECT 1
      FROM _ipama_legacy_article_source
      WHERE jsonb_array_length(content) <> 7
    )
    OR (SELECT count(*) FROM _ipama_legacy_category_source) <> 7
    OR (SELECT count(DISTINCT slug) FROM _ipama_legacy_category_source) <> 7
    OR (SELECT count(*) FROM _ipama_legacy_assignment_source) <> 18
    OR (SELECT count(*) FROM _ipama_legacy_relation_source) <> 18
    OR (SELECT count(*) FROM _ipama_legacy_claim_source) <> 6
  THEN
    RAISE EXCEPTION
      'Import stopped: embedded payload counts differ from the reviewed manifest (6 articles, 42 blocks, 7 categories, 18 assignments, 18 relations, 6 claims).';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM _ipama_legacy_article_source
    WHERE is_published IS DISTINCT FROM true
      OR published_at IS NOT NULL
      OR cover_image IS NOT NULL
      OR cover_image_path IS NOT NULL
      OR length(btrim(cover_image_source_path)) = 0
  ) THEN
    RAISE EXCEPTION
      'Import stopped: source rows must be published, have no fabricated publication date, and keep covers unset until Storage upload.';
  END IF;

  FOREACH v_table IN ARRAY ARRAY[
    'public.articles',
    'public.article_categories',
    'public.article_category_assignments',
    'public.article_relations',
    'public.article_legacy_claims'
  ] LOOP
    IF to_regclass(v_table) IS NULL THEN
      RAISE EXCEPTION
        'Import stopped: required table % is missing. Confirm the schema migration was applied.',
        v_table;
    END IF;
  END LOOP;

  LOCK TABLE
    public.articles,
    public.article_categories,
    public.article_category_assignments,
    public.article_relations,
    public.article_legacy_claims
  IN SHARE ROW EXCLUSIVE MODE;

  SELECT c.relrowsecurity
  INTO v_rls_enabled
  FROM pg_class AS c
  WHERE c.oid = 'public.articles'::regclass;
  IF v_rls_enabled IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'Import stopped: RLS is not enabled on public.articles.';
  END IF;

  SELECT count(*) INTO v_count
  FROM pg_class AS relation
  WHERE relation.oid IN (
    'public.article_categories'::regclass,
    'public.article_category_assignments'::regclass,
    'public.article_relations'::regclass,
    'public.article_legacy_claims'::regclass
  )
    AND relation.relrowsecurity;
  IF v_count <> 4 THEN
    RAISE EXCEPTION
      'Import stopped: RLS is not enabled on all four CMS metadata tables.';
  END IF;

  FOREACH v_column IN ARRAY v_expected_columns LOOP
    IF NOT EXISTS (
      SELECT 1
      FROM information_schema.columns
      WHERE table_schema = 'public'
        AND table_name = 'articles'
        AND column_name = v_column
    ) THEN
      RAISE EXCEPTION
        'Import stopped: required public.articles column % is missing.',
        v_column;
    END IF;
  END LOOP;

  SELECT data_type, is_nullable
  INTO v_type, v_nullable
  FROM information_schema.columns
  WHERE table_schema = 'public'
    AND table_name = 'articles'
    AND column_name = 'content';
  IF v_type <> 'jsonb' THEN
    RAISE EXCEPTION
      'Import stopped: public.articles.content must be jsonb, found %.',
      v_type;
  END IF;

  SELECT data_type, is_nullable
  INTO v_type, v_nullable
  FROM information_schema.columns
  WHERE table_schema = 'public'
    AND table_name = 'articles'
    AND column_name = 'published_at';
  IF v_type NOT IN ('timestamp with time zone', 'timestamp without time zone') THEN
    RAISE EXCEPTION
      'Import stopped: public.articles.published_at is not a timestamp column.';
  END IF;
  IF v_nullable <> 'YES' THEN
    RAISE EXCEPTION
      'Import stopped: published_at is NOT NULL, but the legacy source has no publication dates. Do not invent dates; decide on a schema/source policy first.';
  END IF;

  SELECT is_nullable
  INTO v_nullable
  FROM information_schema.columns
  WHERE table_schema = 'public'
    AND table_name = 'articles'
    AND column_name = 'cover_image';
  IF v_nullable <> 'YES' THEN
    RAISE EXCEPTION
      'Import stopped: cover_image is NOT NULL, but no Storage objects have been uploaded. Upload/review covers first or approve a schema decision.';
  END IF;

  SELECT data_type
  INTO v_type
  FROM information_schema.columns
  WHERE table_schema = 'public'
    AND table_name = 'articles'
    AND column_name = 'is_published';
  IF v_type <> 'boolean' THEN
    RAISE EXCEPTION
      'Import stopped: public.articles.is_published must be boolean, found %.',
      v_type;
  END IF;

  SELECT column_default, is_identity
  INTO v_default, v_identity
  FROM information_schema.columns
  WHERE table_schema = 'public'
    AND table_name = 'articles'
    AND column_name = 'id';
  IF v_default IS NULL AND v_identity <> 'YES' THEN
    RAISE EXCEPTION
      'Import stopped: public.articles.id has no default/identity; review the live ID strategy before importing.';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.articles AS article
    JOIN _ipama_legacy_article_source AS source
      ON article.legacy_key = source.legacy_key
      OR article.slug = source.slug
  ) THEN
    RAISE EXCEPTION
      'Import stopped: at least one legacy_key or slug already exists in public.articles. Inspect for a prior/partial import and reconcile manually; this script never upserts.';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.article_legacy_claims AS claim
    JOIN _ipama_legacy_claim_source AS source
      ON claim.legacy_key = source.legacy_key
      OR claim.slug = source.slug
  ) THEN
    RAISE EXCEPTION
      'Import stopped: at least one legacy claim already exists. Inspect for a prior/partial import and reconcile manually.';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM _ipama_legacy_category_source AS source
    JOIN public.article_categories AS category
      ON category.slug = source.slug
    WHERE category.name IS DISTINCT FROM source.name
      OR category.sort_order IS DISTINCT FROM source.sort_order
  ) THEN
    RAISE EXCEPTION
      'Import stopped: a category slug already exists with different name/order. Review it instead of overwriting existing category data.';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM _ipama_legacy_assignment_source AS assignment
    LEFT JOIN _ipama_legacy_article_source AS article
      ON article.legacy_key = assignment.legacy_key
    LEFT JOIN _ipama_legacy_category_source AS category
      ON category.slug = assignment.category_slug
    WHERE article.legacy_key IS NULL OR category.slug IS NULL
  ) THEN
    RAISE EXCEPTION 'Import stopped: category assignments reference unknown source rows.';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM _ipama_legacy_article_source AS article
    WHERE (
      SELECT count(*)
      FROM _ipama_legacy_assignment_source AS assignment
      WHERE assignment.legacy_key = article.legacy_key
        AND assignment.is_primary
    ) <> 1
      OR NOT EXISTS (
        SELECT 1
        FROM _ipama_legacy_assignment_source AS assignment
        WHERE assignment.legacy_key = article.legacy_key
          AND assignment.category_slug = article.category_slug
          AND assignment.is_primary
      )
  ) THEN
    RAISE EXCEPTION
      'Import stopped: each article must have exactly one primary assignment matching its payload category.';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM _ipama_legacy_relation_source AS relation
    LEFT JOIN _ipama_legacy_article_source AS article
      ON article.legacy_key = relation.legacy_key
    LEFT JOIN _ipama_legacy_article_source AS related
      ON related.legacy_key = relation.related_legacy_key
      AND related.slug = relation.related_slug
    WHERE article.legacy_key IS NULL
      OR related.legacy_key IS NULL
      OR relation.legacy_key = relation.related_legacy_key
  ) THEN
    RAISE EXCEPTION
      'Import stopped: a related article key/slug is missing or self-referential.';
  END IF;
END;
$ipama_legacy_import_preflight$;

INSERT INTO public.article_categories (slug, name, sort_order)
SELECT source.slug, source.name, source.sort_order
FROM _ipama_legacy_category_source AS source
WHERE NOT EXISTS (
  SELECT 1
  FROM public.article_categories AS existing
  WHERE existing.slug = source.slug
);

INSERT INTO public.articles (
  legacy_key,
  title,
  slug,
  excerpt,
  cover_image,
  content,
  is_published,
  published_at,
  cover_image_path,
  cover_image_alt,
  cover_image_credit,
  cover_image_credit_url,
  keywords,
  is_featured,
  sort_order,
  seo_title,
  seo_description
)
SELECT
  source.legacy_key,
  source.title,
  source.slug,
  source.excerpt,
  NULL,
  source.content,
  true,
  NULL,
  NULL,
  source.cover_image_alt,
  source.cover_image_credit,
  source.cover_image_credit_url,
  source.keywords,
  source.is_featured,
  source.sort_order,
  source.seo_title,
  source.seo_description
FROM _ipama_legacy_article_source AS source
ORDER BY source.sort_order;

CREATE TEMP TABLE _ipama_legacy_article_ids ON COMMIT DROP AS
SELECT source.legacy_key, article.id
FROM _ipama_legacy_article_source AS source
JOIN public.articles AS article
  ON article.legacy_key = source.legacy_key;

INSERT INTO public.article_category_assignments (
  article_id,
  category_id,
  is_primary,
  sort_order
)
SELECT
  article.id,
  category.id,
  source.is_primary,
  source.sort_order
FROM _ipama_legacy_assignment_source AS source
JOIN _ipama_legacy_article_ids AS article
  ON article.legacy_key = source.legacy_key
JOIN public.article_categories AS category
  ON category.slug = source.category_slug;

INSERT INTO public.article_relations (
  article_id,
  related_article_id,
  sort_order
)
SELECT
  article.id,
  related.id,
  source.sort_order
FROM _ipama_legacy_relation_source AS source
JOIN _ipama_legacy_article_ids AS article
  ON article.legacy_key = source.legacy_key
JOIN _ipama_legacy_article_ids AS related
  ON related.legacy_key = source.related_legacy_key;

INSERT INTO public.article_legacy_claims (legacy_key, slug)
SELECT source.legacy_key, source.slug
FROM _ipama_legacy_claim_source AS source;

DO $ipama_legacy_import_postflight$
DECLARE
  v_count integer;
  v_blocks integer;
BEGIN
  SELECT count(*) INTO v_count
  FROM _ipama_legacy_article_ids;
  IF v_count <> 6 THEN
    RAISE EXCEPTION 'Import verification failed: expected 6 inserted article IDs, found %.', v_count;
  END IF;

  IF EXISTS (
    SELECT 1
    FROM _ipama_legacy_article_source AS source
    LEFT JOIN public.articles AS article
      ON article.legacy_key = source.legacy_key
    WHERE article.id IS NULL
      OR article.title IS DISTINCT FROM source.title
      OR article.slug IS DISTINCT FROM source.slug
      OR article.excerpt IS DISTINCT FROM source.excerpt
      OR article.content IS DISTINCT FROM source.content
      OR article.cover_image_alt IS DISTINCT FROM source.cover_image_alt
      OR article.cover_image_credit IS DISTINCT FROM source.cover_image_credit
      OR article.cover_image_credit_url IS DISTINCT FROM source.cover_image_credit_url
      OR article.keywords IS DISTINCT FROM source.keywords
      OR article.is_featured IS DISTINCT FROM source.is_featured
      OR article.sort_order IS DISTINCT FROM source.sort_order
      OR article.seo_title IS DISTINCT FROM source.seo_title
      OR article.seo_description IS DISTINCT FROM source.seo_description
      OR article.is_published IS DISTINCT FROM true
      OR article.published_at IS NOT NULL
      OR article.cover_image IS NOT NULL
      OR article.cover_image_path IS NOT NULL
  ) THEN
    RAISE EXCEPTION
      'Import verification failed: an article field differs from the payload, is not published, has a publication date, or has an unexpected cover value.';
  END IF;

  SELECT count(*) INTO v_count
  FROM public.article_categories AS category
  JOIN _ipama_legacy_category_source AS source
    ON source.slug = category.slug
    AND source.name = category.name
    AND source.sort_order = category.sort_order;
  IF v_count <> 7 THEN
    RAISE EXCEPTION
      'Import verification failed: expected all 7 categories to match the payload, found %.',
      v_count;
  END IF;

  SELECT sum(jsonb_array_length(article.content)) INTO v_blocks
  FROM public.articles AS article
  JOIN _ipama_legacy_article_ids AS ids
    ON ids.legacy_key = article.legacy_key;
  IF v_blocks <> 42 THEN
    RAISE EXCEPTION
      'Import verification failed: expected 42 content blocks (7 per article), found %.',
      v_blocks;
  END IF;
  IF EXISTS (
    SELECT 1
    FROM public.articles AS article
    JOIN _ipama_legacy_article_ids AS ids
      ON ids.id = article.id
    WHERE jsonb_array_length(article.content) <> 7
  ) THEN
    RAISE EXCEPTION
      'Import verification failed: each imported article must retain all 7 source blocks.';
  END IF;

  SELECT count(*) INTO v_count
  FROM public.article_category_assignments AS assignment
  JOIN _ipama_legacy_article_ids AS ids
    ON ids.id = assignment.article_id;
  IF v_count <> 18 OR EXISTS (
    SELECT 1
    FROM _ipama_legacy_assignment_source AS source
    JOIN _ipama_legacy_article_ids AS article
      ON article.legacy_key = source.legacy_key
    JOIN public.article_categories AS category
      ON category.slug = source.category_slug
    LEFT JOIN public.article_category_assignments AS assignment
      ON assignment.article_id = article.id
      AND assignment.category_id = category.id
      AND assignment.is_primary = source.is_primary
      AND assignment.sort_order = source.sort_order
    WHERE assignment.article_id IS NULL
  ) THEN
    RAISE EXCEPTION
      'Import verification failed: category assignments do not exactly match the payload.';
  END IF;

  SELECT count(*) INTO v_count
  FROM public.article_relations AS relation
  JOIN _ipama_legacy_article_ids AS ids
    ON ids.id = relation.article_id;
  IF v_count <> 18 OR EXISTS (
    SELECT 1
    FROM _ipama_legacy_relation_source AS source
    JOIN _ipama_legacy_article_ids AS article
      ON article.legacy_key = source.legacy_key
    JOIN _ipama_legacy_article_ids AS related
      ON related.legacy_key = source.related_legacy_key
    LEFT JOIN public.article_relations AS relation
      ON relation.article_id = article.id
      AND relation.related_article_id = related.id
      AND relation.sort_order = source.sort_order
    WHERE relation.article_id IS NULL
  ) THEN
    RAISE EXCEPTION
      'Import verification failed: related articles do not exactly match the payload.';
  END IF;

  SELECT count(*) INTO v_count
  FROM public.article_legacy_claims AS claim
  JOIN _ipama_legacy_claim_source AS source
    ON source.legacy_key = claim.legacy_key
    AND source.slug = claim.slug;
  IF v_count <> 6 OR EXISTS (
    SELECT 1
    FROM _ipama_legacy_claim_source AS source
    LEFT JOIN public.article_legacy_claims AS claim
      ON claim.legacy_key = source.legacy_key
      AND claim.slug = source.slug
    WHERE claim.legacy_key IS NULL
  ) THEN
    RAISE EXCEPTION
      'Import verification failed: the six legacy claims do not exactly match the payload.';
  END IF;

  SELECT count(*) INTO v_count
  FROM public.articles AS article
  JOIN _ipama_legacy_article_ids AS ids
    ON ids.id = article.id
  WHERE article.is_published;
  IF v_count <> 6 THEN
    RAISE EXCEPTION
      'Import verification failed: expected all 6 articles to be published, found %.',
      v_count;
  END IF;
END;
$ipama_legacy_import_postflight$;

COMMIT;

-- STORAGE FOLLOW-UP (manual, after reviewing each upload):
-- 1. Upload each cover_image_source_path listed below to a new unique object key
--    under ipama-media, such as articles/legacy/<legacy_key>/<uuid>.webp.
--    Always use upsert=false; never overwrite or delete existing objects.
-- 2. Keep the local source files. Record each returned object path and public URL.
-- 3. Only after a successful upload, update cover_image_path to the returned
--    relative object path and cover_image to its public URL in a separate,
--    reviewed SQL update. Do not store a filesystem path as a Storage path.
-- 4. Keep both cover fields NULL if upload fails; the current legacy renderer
--    can use the local source image by matching the unchanged slug.
--    pendakian-untuk-pemula: src/assets/documentation/gunung-hutan/mabim-gh-navigation.webp
--    etika-alam-bebas: src/assets/documentation/pradiklat/pradiklat-field-briefing.webp
--    keselamatan-panjat-tebing: src/assets/documentation/rock-climbing/mabim-rc-climber.webp
--    kerja-sama-arung-jeram: src/assets/documentation/arung-jeram/mabim-orad-rafting.webp
--    konservasi-lingkungan: src/assets/documentation/penanaman/penanaman-pohon-dokumentasi.webp
--    pengabdian-organisasi: src/assets/documentation/penanaman/penanaman-pohon-8910.webp
