# Rencana Import Enam Artikel Statis IPAMA ke CMS

Status: rancangan untuk ditinjau; belum ada SQL atau operasi Storage yang dijalankan.

## 1. Hasil audit repository

- Hanya ada satu migration dan satu rollback SQL di repository, yaitu migration/rollback CMS organisasi. Tidak ditemukan migration pembuatan tabel `public.articles` atau migration policy artikel.
- Migration organisasi memakai `uuid`, mengaktifkan RLS pada tabel baru, memberi akses tulis `authenticated`, dan membatasi policy admin melalui `public.is_ipama_admin()`. Pola ini menjadi referensi untuk tabel metadata baru, bukan bukti skema/policy artikel.
- `public.articles` dinyatakan kosong oleh pengguna. Hal itu belum diverifikasi ulang terhadap Supabase dari sesi ini.
- Kode CMS menggunakan kolom dasar `id`, `title`, `slug`, `excerpt`, `cover_image`, `content`, `is_published`, `published_at`, `created_at`, dan `updated_at`. `content` diperlakukan sebagai array JSON blok `paragraph`, `heading`, dan `list`.
- Skema, tipe ID, constraint, grants, RLS, dan policy aktual `articles` tidak dapat diverifikasi dari migration repository karena migration artikel tidak tersedia. Draft migration karena itu memiliki pemeriksaan preflight yang berhenti jika prasyarat tidak terpenuhi. Pemeriksaan tersebut bukan pengganti pemeriksaan manual Supabase atas semantik policy admin.
- [AdminArticleFormPage.jsx](/home/taufiksupriatna/Projects/WebsiteIPAMA/src/pages/admin/AdminArticleFormPage.jsx) saat ini hanya mengelola judul, slug, excerpt, sampul, isi, draft/publish; upload CMS memakai bucket `ipama-media` dengan nama acak dan `upsert: false`.
- [AdminArticlesPage.jsx](/home/taufiksupriatna/Projects/WebsiteIPAMA/src/pages/admin/AdminArticlesPage.jsx) membaca semua row yang diizinkan RLS, tetapi saat ini tidak memuat metadata tambahan.
- [usePublishedArticles.js](/home/taufiksupriatna/Projects/WebsiteIPAMA/src/hooks/usePublishedArticles.js) hanya meminta artikel published dan [articleContent.js](/home/taufiksupriatna/Projects/WebsiteIPAMA/src/lib/articleContent.js) menggabungkan artikel CMS dengan sumber statis berdasarkan slug. Hook saat ini tidak membaca klaim legacy; draft/arsip CMS dapat membuat artikel statis muncul lagi.
- [ArticlesPage.jsx](/home/taufiksupriatna/Projects/WebsiteIPAMA/src/pages/ArticlesPage.jsx) memakai kategori/featured statis. [ArticleDetailPage.jsx](/home/taufiksupriatna/Projects/WebsiteIPAMA/src/pages/ArticleDetailPage.jsx) memakai related slugs dan metadata dari objek artikel; metadata SEO CMS saat ini belum dibaca.
- Enam gambar yang diimpor oleh [articlesData.js](/home/taufiksupriatna/Projects/WebsiteIPAMA/src/data/articlesData.js) tersedia di repository pada lokasi yang tercantum di manifest berikut. Tidak ada objek yang diunggah atau dihapus.

## 2. Struktur skema yang dirancang

Migration draft ada di `supabase/drafts/migrations/20261214070844_add_legacy_article_metadata.sql`, bukan di direktori Supabase CLI `migrations/`, agar tidak dianggap sebagai migration siap-terapkan.

### Kolom tambahan `public.articles`

| Kolom | Tipe rancangan | Tujuan |
|---|---|---|
| `legacy_key` | `text`, nullable, unique | Menyimpan ID sumber statis secara persis; beberapa nilai NULL diperbolehkan oleh unique constraint PostgreSQL. |
| `cover_image_path` | `text`, nullable | Kunci objek Storage yang kanonis; URL tampilan tetap berada di `cover_image`. |
| `cover_image_alt` | `text`, nullable | Teks alternatif foto. |
| `cover_image_credit` | `text`, nullable | Kredit/caption foto. |
| `cover_image_credit_url` | `text`, nullable | Tautan kredit; nilai statis saat ini NULL. |
| `keywords` | `text[]`, default array kosong | Kata kunci untuk pencarian dan metadata editorial. |
| `is_featured` | `boolean`, default false | Artikel pilihan. |
| `sort_order` | `integer`, default 0 | Mempertahankan urutan sumber statis. |
| `seo_title`, `seo_description` | `text`, nullable | Metadata SEO lama. |
| `archived_at` | `timestamptz`, nullable | Penanda arsip. |
| `archived_was_published` | `boolean`, nullable | Status publikasi sebelum arsip agar pemulihan dapat mengembalikan status dan `published_at` lama. |

Constraint arsip menuntut row yang diarsipkan tidak published dan menyimpan status sebelumnya. Operasi arsip mendatang harus mengisi `archived_at` dan `archived_was_published`, mengubah `is_published` menjadi false, serta mempertahankan `published_at`; pemulihan mengembalikan `is_published` dari snapshot, lalu membersihkan dua kolom arsip. Tidak ada `published_at` historis pada artikel statis, jadi jangan mengarang tanggal.

### Tabel baru

- `article_categories`: katalog kategori dengan UUID, slug unik, nama, urutan, dan timestamp.
- `article_category_assignments`: relasi artikel-kategori dengan `is_primary` dan urutan. Maksimal satu kategori primer per artikel; import mengisi tepat satu.
- `article_relations`: relasi artikel-ke-artikel dengan urutan, tanpa self-reference.
- `article_legacy_claims`: satu klaim per `legacy_key`, menyimpan slug statis dan FK restriktif ke `articles.legacy_key`. Klaim tetap ada saat row CMS draft atau archived; `ON DELETE RESTRICT` mencegah hapus permanen yang dapat membuat sumber statis kembali atau kehilangan konten.

FK `article_id`/`related_article_id` dibuat memakai tipe aktual `articles.id` yang dibaca dari katalog PostgreSQL. Draft menolak tipe ID yang tidak didukung, tidak unik, atau tidak menjadi kunci tunggal. Kategori memakai UUID terpisah. FK kategori dan artikel menggunakan `ON DELETE RESTRICT`; penghapusan harus melalui alur editorial/arsip yang dirancang, bukan cascade yang menghilangkan relasi tanpa tinjauan.

Semua tabel baru mengaktifkan RLS. Kategori dan claim dapat dibaca publik; claim hanya memuat key/slug, bukan isi. Assignment dan relasi hanya terbaca publik bila artikel terkait published dan tidak archived. Operasi tulis untuk tabel baru diberikan kepada `authenticated` namun dibatasi policy `is_ipama_admin()`. Migration tidak membuat atau mengganti policy pada `public.articles`, tidak memberi anon akses tulis, dan menambahkan grant `SELECT` saja untuk kolom metadata artikel yang perlu dibaca publik. Tetap periksa grants dan policy live sebelum menerapkan.

### Prasyarat preflight dalam draft

Sebelum DDL, draft memeriksa tabel/kolom dasar, tipe `content` dan `is_published`, tipe timestamp, kunci unik tunggal untuk `id` dan `slug`, RLS serta keberadaan policy operasi dasar, fungsi admin, kolom tambahan yang belum pernah dibuat, dan bahwa `articles` masih kosong. `row_security` dinonaktifkan secara lokal supaya pemeriksaan kosong/data rollback tidak tertipu oleh row yang tersembunyi; bila eksekutor tidak dapat melihat data penuh, transaksi harus gagal. Migration mengunci tabel artikel selama preflight/DDL dan rollback mengunci semua tabel terkait selama pemeriksaan data, untuk mencegah write bersamaan menghindari pemeriksaan. Jalankan pada maintenance window karena lock eksklusif dapat menahan pembacaan/penulisan. Ketidakcocokan menghentikan transaksi.

Pemeriksaan policy ini hanya memastikan policy dengan command dasar ada; **tidak** membuktikan `roles`, `USING`/`WITH CHECK`, grants efektif, atau bahwa admin dapat membaca seluruh draft dan mengelola seluruh artikel. Migration tidak mengganti policy artikel yang sudah ada. Tinjau definisi policy dan grants aktual di Supabase Dashboard sebelum menerapkan. Draft tidak idempotent: setelah sukses, pemanggilan ulang akan ditolak oleh guard kolom; jalankan hanya sekali melalui migration history yang ditinjau.

Grant pada kolom metadata `articles` hanya menambahkan `SELECT` untuk anon/authenticated (state pemulihan arsip hanya untuk authenticated). Tidak ada DML grant baru pada kolom artikel; kemampuan admin menulis metadata tersebut bergantung pada grant existing yang belum diverifikasi. Jangan menganggap admin dapat mengedit field baru sebelum hal ini diperiksa.

## 3. Manifest artikel statis

`legacy_key` mempertahankan nilai `id` statis persis. Row CMS tetap memakai ID primary key sesuai skema aktual; slug publik tidak berubah.

| Urut | Legacy ID / `legacy_key` | Slug lama | Judul | Kategori primer | Kategori terkait | Related slugs | Kata kunci | Featured | Sampul lokal | Alt | Kredit |
|---:|---|---|---|---|---|---|---|---|---|---|---|
| 0 | `pendakian-untuk-pemula` | `mengenal-dasar-pendakian-untuk-pemula` | Mengenal Dasar Pendakian Gunung untuk Pemula | Gunung Hutan (`gunung-hutan`) | Pendidikan Alam Bebas; Tips dan Pengetahuan | `etika-alam-bebas-tanpa-meninggalkan-jejak`; `menjaga-keselamatan-panjat-tebing`; `kerja-sama-tim-dalam-arung-jeram` | pendakian; gunung; persiapan; pemula; perjalanan | Ya | `src/assets/documentation/gunung-hutan/mabim-gh-navigation.webp` | Peserta Masa Bimbingan Gunung Hutan mempelajari navigasi di alam terbuka. | Dokumentasi IPAMA · Masa Bimbingan Gunung Hutan |
| 1 | `etika-alam-bebas` | `etika-alam-bebas-tanpa-meninggalkan-jejak` | Etika Alam Bebas: Hadir Tanpa Meninggalkan Jejak | Pendidikan Alam Bebas (`pendidikan-alam-bebas`) | Tips dan Pengetahuan; Lingkungan dan Konservasi | `menjaga-lingkungan-melalui-konservasi`; `peran-organisasi-pecinta-alam-dalam-pengabdian`; `mengenal-dasar-pendakian-untuk-pemula` | etika; alam bebas; sampah; satwa; lingkungan | Tidak | `src/assets/documentation/pradiklat/pradiklat-field-briefing.webp` | Peserta PRADIKLATSAR IPAMA berkumpul mengikuti arahan di luar ruang. | Dokumentasi IPAMA · PRADIKLATSAR |
| 2 | `keselamatan-panjat-tebing` | `menjaga-keselamatan-panjat-tebing` | Mengenal Keselamatan dalam Kegiatan Panjat Tebing | Rock Climbing (`rock-climbing`) | Pendidikan Alam Bebas; Tips dan Pengetahuan | `mengenal-dasar-pendakian-untuk-pemula`; `etika-alam-bebas-tanpa-meninggalkan-jejak`; `kerja-sama-tim-dalam-arung-jeram` | panjat tebing; rock climbing; keselamatan; pelatihan | Tidak | `src/assets/documentation/rock-climbing/mabim-rc-climber.webp` | Peserta Masa Bimbingan Rock Climbing memanjat tebing dengan perlengkapan pengaman. | Dokumentasi IPAMA · Masa Bimbingan Rock Climbing |
| 3 | `kerja-sama-arung-jeram` | `kerja-sama-tim-dalam-arung-jeram` | Kerja Sama Tim dalam Kegiatan Arung Jeram | Arung Jeram (`arung-jeram`) | Pendidikan Alam Bebas; Tips dan Pengetahuan | `menjaga-keselamatan-panjat-tebing`; `mengenal-dasar-pendakian-untuk-pemula`; `etika-alam-bebas-tanpa-meninggalkan-jejak` | arung jeram; sungai; kerja sama; keselamatan; tim | Tidak | `src/assets/documentation/arung-jeram/mabim-orad-rafting.webp` | Peserta Masa Bimbingan ORAD berada di perahu karet saat latihan pengarungan. | Dokumentasi IPAMA · Masa Bimbingan ORAD |
| 4 | `konservasi-lingkungan` | `menjaga-lingkungan-melalui-konservasi` | Menjaga Lingkungan melalui Upaya Konservasi | Lingkungan dan Konservasi (`lingkungan-konservasi`) | Kegiatan IPAMA; Tips dan Pengetahuan | `peran-organisasi-pecinta-alam-dalam-pengabdian`; `etika-alam-bebas-tanpa-meninggalkan-jejak`; `mengenal-dasar-pendakian-untuk-pemula` | konservasi; lingkungan; keanekaragaman hayati; masyarakat | Tidak | `src/assets/documentation/penanaman/penanaman-pohon-dokumentasi.webp` | Dokumentasi kegiatan Penanaman Pohon IPAMA di area terbuka. | Dokumentasi IPAMA · Kegiatan Penanaman |
| 5 | `pengabdian-organisasi` | `peran-organisasi-pecinta-alam-dalam-pengabdian` | Peran Organisasi Pecinta Alam dalam Pengabdian | Kegiatan IPAMA (`kegiatan-ipama`) | Lingkungan dan Konservasi; Pendidikan Alam Bebas | `menjaga-lingkungan-melalui-konservasi`; `etika-alam-bebas-tanpa-meninggalkan-jejak`; `mengenal-dasar-pendakian-untuk-pemula` | pengabdian; masyarakat; kolaborasi; pendidikan; organisasi | Tidak | `src/assets/documentation/penanaman/penanaman-pohon-8910.webp` | Anggota IPAMA mengikuti kegiatan penanaman pohon. | Dokumentasi IPAMA · Penanaman Pohon |

Semua enam excerpt diimpor apa adanya dari `articlesData.js`. Setiap artikel memiliki 7 content blocks dengan urutan `paragraph, heading, paragraph, list, heading, paragraph, paragraph`, sehingga totalnya 42 blok. Validasi langsung terhadap modul sumber (setelah asset imports di-resolve oleh Vite) mengonfirmasi jumlah tersebut; import harus menyalin setiap object/array block secara langsung dan mempertahankan teks, urutan, list-item, serta tanda baca. Jangan membangun ulang konten dari HTML atau excerpt.

### Excerpt yang harus disalin apa adanya

| Legacy ID | Excerpt |
|---|---|
| `pendakian-untuk-pemula` | Pendakian yang bertanggung jawab dimulai jauh sebelum langkah pertama di jalur: dengan persiapan, pemahaman risiko, dan sikap saling menjaga. |
| `etika-alam-bebas` | Menjelajahi alam berarti berbagi ruang dengan kehidupan lain dan masyarakat setempat. Sikap sederhana selama perjalanan dapat membantu menjaga keduanya. |
| `keselamatan-panjat-tebing` | Panjat tebing menuntut persiapan, komunikasi, dan keputusan yang cermat. Budaya keselamatan harus menjadi bagian dari setiap kegiatan, bukan pelengkap. |
| `kerja-sama-arung-jeram` | Pengarungan sungai adalah kegiatan kelompok yang menuntut komunikasi, disiplin, dan rasa saling percaya di bawah arahan pemandu yang kompeten. |
| `konservasi-lingkungan` | Kepedulian terhadap lingkungan akan lebih bermakna ketika berangkat dari kebutuhan setempat, didukung pengetahuan, dan dilanjutkan dengan tanggung jawab. |
| `pengabdian-organisasi` | Organisasi pecinta alam dapat berkontribusi melalui pembelajaran dan kolaborasi yang berangkat dari kebutuhan masyarakat, bukan asumsi dari luar. |

Kategori nyata yang dipakai adalah tujuh slug berikut (kategori antarmuka `all` bukan kategori database): `kegiatan-ipama`, `pendidikan-alam-bebas`, `gunung-hutan`, `rock-climbing`, `arung-jeram`, `lingkungan-konservasi`, `tips-dan-pengetahuan`. Dengan dua kategori terkait per artikel, hasil yang diharapkan adalah 7 kategori, 18 assignment kategori termasuk 6 primer, 18 relasi artikel, dan 6 claims.

### Metadata SEO dari `routeMetadata.js`

| Slug | SEO title | SEO description |
|---|---|---|
| `mengenal-dasar-pendakian-untuk-pemula` | Mengenal Dasar Pendakian Gunung untuk Pemula \| IPAMA | Persiapan, pemahaman risiko, dan sikap saling menjaga untuk pendakian gunung yang bertanggung jawab. |
| `etika-alam-bebas-tanpa-meninggalkan-jejak` | Etika Alam Bebas: Hadir Tanpa Meninggalkan Jejak \| IPAMA | Pelajari etika berkunjung ke alam bebas, menjaga lingkungan, dan menghormati ruang hidup bersama. |
| `menjaga-keselamatan-panjat-tebing` | Mengenal Keselamatan dalam Kegiatan Panjat Tebing \| IPAMA | Prinsip keselamatan, komunikasi, dan persiapan dalam kegiatan panjat tebing. |
| `kerja-sama-tim-dalam-arung-jeram` | Kerja Sama Tim dalam Kegiatan Arung Jeram \| IPAMA | Kerja sama tim, komunikasi, dan keselamatan sebagai dasar kegiatan arung jeram. |
| `menjaga-lingkungan-melalui-konservasi` | Menjaga Lingkungan melalui Upaya Konservasi \| IPAMA | Mengenal kepedulian terhadap lingkungan melalui upaya konservasi yang berkelanjutan. |
| `peran-organisasi-pecinta-alam-dalam-pengabdian` | Peran Organisasi Pecinta Alam dalam Pengabdian \| IPAMA | Gagasan tentang peran organisasi pecinta alam dalam belajar, kolaborasi, dan pengabdian masyarakat. |

`imageCreditUrl` seluruh artikel saat ini `null`. Tidak ada tanggal publikasi/penulis dalam data statis. Jika `published_at` mewajibkan nilai, hentikan import dan minta keputusan; jangan menciptakan tanggal publikasi historis.

## 4. Urutan import yang aman (belum dijalankan)

1. Tinjau migration SQL draft dan rollback. Di Supabase Dashboard, verifikasi tipe/constraint/index/FK tabel `articles`, status RLS, policies SELECT/INSERT/UPDATE/DELETE, grants, definisi `is_ipama_admin()`, konfigurasi bucket, batas tipe/ukuran, dan akses public URL. Jangan menerapkan jika ada perbedaan yang belum disetujui.
2. Pastikan kembali `articles` masih kosong dan keenam slug belum ada. Draft migration berhenti bila artikel CMS sudah muncul.
3. Terapkan migration schema hanya setelah persetujuan eksplisit; jangan gunakan key service-role di frontend.
4. Buat manifest import yang memetakan setiap `legacy_key` ke source article, kategori, related keys, SEO, dan sumber gambar. Validasi slug unik dan semua target related slug tersedia sebelum import.
5. Untuk setiap gambar, unggah salinan lokal ke path baru `articles/legacy/<legacy_key>/<uuid>.webp` menggunakan `upsert: false`. Bila path telah ada, buat UUID baru; jangan mengganti/menghapus objek lama. Catat object path dan URL publik yang dihasilkan.
6. Dalam satu transaksi import yang ditinjau terpisah, masukkan 6 artikel sebagai published dengan slug/ID legacy/content/metadata yang sama, `legacy_key` dari ID statis, `sort_order` 0-5, `is_featured=true` hanya untuk artikel pertama, serta category assignments, relations, dan claims. Gunakan ID CMS yang dikembalikan database untuk FK. Tidak ada `ON CONFLICT DO UPDATE`; jika ada konflik, hentikan dan rekonsiliasi manual.
7. Tetapkan `cover_image_path` ke object path baru dan `cover_image` ke URL publik yang dipakai renderer sekarang. Jangan ubah source images lokal.
8. Verifikasi 6 row, 6 slug lama yang persis sama, 6 legacy keys unik, jumlah relasi/kategori sesuai manifest, isi JSONB deep-equal terhadap sumber, status published, dan foto/alt/kredit/SEO. Uji semua 6 URL lama sebelum melanjutkan rollout.

## 5. Perubahan aplikasi yang harus menunggu tahap berikutnya

- Form admin perlu CRUD kategori/relasi, keywords, featured, urutan, alt/kredit, SEO, arsip, dan pemulihan; jangan mengizinkan hard-delete atas artikel legacy yang memiliki claim.
- Public hook perlu membaca `article_legacy_claims` dan menyaring fallback statis berdasarkan `legacy_key` (bukan hanya slug) bahkan ketika row CMS draft/archived. Error membaca claims tidak boleh menghapus konten statis tanpa notifikasi; penanganan kegagalan harus dirancang dan diuji.
- Mapper/public pages perlu memprioritaskan metadata CMS untuk kategori, keywords, featured, related articles, cover alt/kredit, serta SEO, dengan static metadata hanya sebagai fallback selama migrasi.
- Halaman daftar artikel perlu membaca kategori/featured/urutan CMS. Detail harus menghormati status archive dan tetap mempertahankan semua slug lama. Bila slug legacy boleh diedit, implementasikan redirect permanen/alias terlebih dahulu; jika belum, kunci slug legacy di admin.
- Jangan menghapus `articlesData.js` atau `routeMetadata.js` pada tahap import. Pertahankan fallback sampai query data CMS, metadata, claims, gambar, dan seluruh URL terverifikasi di lingkungan aplikasi.

## 6. Risiko, asumsi, dan hal yang belum terverifikasi

- **Skema/policy aktual artikel belum ada di repository.** SQL draft menggunakan preflight dan sengaja gagal tertutup, tetapi tipe ID, unique slug, policy admin-only, grants, dan constraint harus diperiksa di Supabase Dashboard sebelum penerapan.
- **HIGH — akses admin artikel belum terverifikasi.** Keberadaan policy saja tidak membuktikan admin bisa melihat draft atau menulis seluruh kolom; policy/grant aktual tidak ada dalam migration repository. Status penerapan tetap diblokir sampai pemeriksaan manual.
- **HIGH — klaim belum menekan fallback secara runtime.** Tabel claim hanya menyediakan sumber data; hook saat ini tidak membacanya. Draft migration sendiri tidak mencegah artikel statis muncul kembali setelah row CMS menjadi draft/archived. Jangan ubah status enam row atau menghapus fallback sebelum integrasi hook dan verifikasi rilis.
- **MEDIUM — migration bersifat one-shot, bukan idempotent.** Pemanggilan ulang setelah berhasil akan gagal aman pada guard kolom; gunakan migration history dan jangan menjalankannya manual berulang.
- **MEDIUM — tulis metadata admin bergantung pada privilege existing.** Draft tidak menambahkan grant `INSERT`/`UPDATE` pada kolom baru `articles` karena semantik policy live belum dibuktikan. Pastikan hak admin efektif untuk kolom baru sebelum membangun form edit metadata.
- Status tabel kosong dan ketersediaan bucket berasal dari kondisi yang diberikan pengguna, bukan pengukuran live dalam pekerjaan ini.
- Batas ukuran/MIME, bucket public/private, kebijakan upload, dan URL object belum diperiksa. Enam sumber WebP ada di repository; belum ada salinan Storage yang dibuat.
- CMS saat ini menggabungkan berdasarkan slug, sedangkan suppression draft/arsip butuh pembaruan hook yang belum termasuk tahap ini. Migration/claim sendirian tidak mengubah perilaku publik.
- Current `published_at` untuk artikel statis tidak tersedia. Jangan mengarang tanggal; tangani null sesuai tipe/constraint aktual.
- Rollback sengaja menolak jika tabel metadata/relasi/claim terisi atau kolom baru berisi nilai non-default. Setelah data import dimulai, pemulihan harus mempertahankan data; jangan memaksa rollback dengan `CASCADE` atau menghapus row/Storage.
- Existing UI memiliki tombol hapus. Dengan FK restriktif dan claim, delete artikel legacy akan gagal dengan aman; tahap UI berikutnya harus mengarahkan ke archive/restore.

Semua berkas di folder `supabase/drafts/` adalah bahan tinjauan saja dan belum diterapkan ke Supabase.
