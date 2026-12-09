import raftingImage from '../assets/documentation/arung-jeram/mabim-orad-rafting.webp'
import diklatsarImage from '../assets/documentation/diklatsar/diklatsar-map-study.webp'
import pradiklatImage from '../assets/documentation/pradiklat/pradiklat-field-briefing.webp'
import climbingImage from '../assets/documentation/rock-climbing/mabim-rc-climber.webp'
import plantingImage from '../assets/documentation/penanaman/penanaman-pohon-dokumentasi.webp'
import diesNatalisImage from '../assets/documentation/dies-natalis/dies-natalis-kebersamaan.webp'

export const articleCategories = [
  { id: 'all', label: 'Semua kategori' },
  { id: 'kegiatan-ipama', label: 'Kegiatan IPAMA' },
  { id: 'pendidikan-alam-bebas', label: 'Pendidikan Alam Bebas' },
  { id: 'gunung-hutan', label: 'Gunung Hutan' },
  { id: 'rock-climbing', label: 'Rock Climbing' },
  { id: 'arung-jeram', label: 'Arung Jeram' },
  { id: 'lingkungan-konservasi', label: 'Lingkungan dan Konservasi' },
  { id: 'tips-dan-pengetahuan', label: 'Tips dan Pengetahuan' },
]

export const articles = [
  {
    id: 'pendakian-untuk-pemula',
    slug: 'mengenal-dasar-pendakian-untuk-pemula',
    title: 'Mengenal Dasar Pendakian Gunung untuk Pemula',
    category: 'Gunung Hutan',
    categoryId: 'gunung-hutan',
    relatedCategories: ['pendidikan-alam-bebas', 'tips-dan-pengetahuan'],
    excerpt:
      'Pendakian yang bertanggung jawab dimulai jauh sebelum langkah pertama di jalur: dengan persiapan, pemahaman risiko, dan sikap saling menjaga.',
    image: diklatsarImage,
    imageAlt: 'Peserta DIKLATSAR IPAMA mempelajari peta di alam terbuka.',
    imageCredit: 'Dokumentasi IPAMA · DIKLATSAR',
    imageCreditUrl: null,
    keywords: ['pendakian', 'gunung', 'persiapan', 'pemula', 'perjalanan'],
    isSample: true,
    isFeatured: true,
    relatedSlugs: [
      'etika-alam-bebas-tanpa-meninggalkan-jejak',
      'menjaga-keselamatan-panjat-tebing',
      'kerja-sama-tim-dalam-arung-jeram',
    ],
    content: [
      {
        type: 'paragraph',
        text: 'Pendakian gunung menawarkan ruang untuk belajar tentang alam, diri sendiri, dan kerja sama. Namun, pengalaman yang baik tidak hanya diukur dari tujuan yang dicapai. Kesiapan setiap orang, kondisi lingkungan, serta keputusan untuk melanjutkan atau berbalik sama pentingnya.',
      },
      {
        type: 'heading',
        text: 'Persiapan dimulai sebelum berangkat',
      },
      {
        type: 'paragraph',
        text: 'Kenali karakter umum rute dan aturan kawasan dari sumber resmi sebelum menyusun perjalanan. Rencana sebaiknya disesuaikan dengan kemampuan anggota, kondisi cuaca, durasi, serta akses bantuan. Sampaikan rencana kepada orang tepercaya dan pastikan seluruh anggota memahami tujuan bersama.',
      },
      {
        type: 'list',
        items: [
          'Periksa informasi rute, peraturan, dan kondisi cuaca melalui sumber yang dapat dipercaya.',
          'Sesuaikan perlengkapan, pakaian, makanan, dan air dengan kebutuhan perjalanan.',
          'Bicarakan pembagian peran, komunikasi, dan rencana jika kondisi berubah.',
          'Pilih pendamping berpengalaman dan jangan ragu mencari pelatihan yang sesuai.',
        ],
      },
      {
        type: 'heading',
        text: 'Kenali batas dan jaga lingkungan',
      },
      {
        type: 'paragraph',
        text: 'Selama perjalanan, pantau kondisi diri dan anggota kelompok. Kelelahan, cuaca yang memburuk, atau perubahan kondisi jalur perlu ditanggapi dengan tenang; mengubah rencana bukanlah kegagalan. Ikuti aturan kawasan, bawa kembali sampah, dan hindari tindakan yang mengganggu satwa maupun tumbuhan.',
      },
      {
        type: 'paragraph',
        text: 'Tulisan ini merupakan materi edukatif contoh, bukan panduan teknis untuk rute tertentu atau pengganti pendidikan dan pendampingan lapangan. Foto sampul berasal dari dokumentasi DIKLATSAR IPAMA.',
      },
    ],
  },
  {
    id: 'etika-alam-bebas',
    slug: 'etika-alam-bebas-tanpa-meninggalkan-jejak',
    title: 'Etika Alam Bebas: Hadir Tanpa Meninggalkan Jejak',
    category: 'Pendidikan Alam Bebas',
    categoryId: 'pendidikan-alam-bebas',
    relatedCategories: ['tips-dan-pengetahuan', 'lingkungan-konservasi'],
    excerpt:
      'Menjelajahi alam berarti berbagi ruang dengan kehidupan lain dan masyarakat setempat. Sikap sederhana selama perjalanan dapat membantu menjaga keduanya.',
    image: pradiklatImage,
    imageAlt: 'Peserta PRADIKLATSAR IPAMA berkumpul mengikuti arahan di luar ruang.',
    imageCredit: 'Dokumentasi IPAMA · PRADIKLATSAR',
    imageCreditUrl: null,
    keywords: ['etika', 'alam bebas', 'sampah', 'satwa', 'lingkungan'],
    isSample: true,
    relatedSlugs: [
      'menjaga-lingkungan-melalui-konservasi',
      'peran-organisasi-pecinta-alam-dalam-pengabdian',
      'mengenal-dasar-pendakian-untuk-pemula',
    ],
    content: [
      {
        type: 'paragraph',
        text: 'Ruang alam bukan sekadar latar untuk kegiatan luar ruang. Di dalamnya terdapat ekosistem, aturan kawasan, dan kehidupan masyarakat yang telah lebih dahulu hadir. Etika membantu kita menikmati perjalanan tanpa menganggap ruang tersebut sebagai milik pribadi.',
      },
      {
        type: 'heading',
        text: 'Kurangi jejak yang ditinggalkan',
      },
      {
        type: 'paragraph',
        text: 'Persiapan yang cermat dapat mengurangi dampak selama kegiatan. Bawa barang secukupnya, gunakan jalur yang diperbolehkan, dan rencanakan cara membawa kembali sampah. Hindari mengambil tumbuhan, memberi makan satwa, atau membuat suara yang dapat mengganggu kehidupan di sekitarnya.',
      },
      {
        type: 'list',
        items: [
          'Patuhi peraturan kawasan dan ikuti arahan pengelola setempat.',
          'Bawa kembali sampah dan gunakan sumber daya secara bijak.',
          'Jaga jarak dari satwa, jangan memberi makan, dan jangan merusak habitat.',
          'Hormati adat, privasi, serta kebutuhan masyarakat yang ditemui.',
        ],
      },
      {
        type: 'heading',
        text: 'Berbagi ruang dengan hormat',
      },
      {
        type: 'paragraph',
        text: 'Ketika bertemu warga atau kelompok lain, bersikaplah sopan dan tidak menganggap pengetahuan lokal sebagai sesuatu yang bisa diambil begitu saja. Mintalah izin sebelum memotret orang atau ruang privat, dan dengarkan arahan pihak yang bertanggung jawab atas kawasan.',
      },
      {
        type: 'paragraph',
        text: 'Prinsip-prinsip ini dapat disesuaikan dengan aturan setempat. Tulisan ini adalah contoh materi edukatif, bukan laporan kegiatan organisasi. Foto sampul berasal dari dokumentasi PRADIKLATSAR IPAMA.',
      },
    ],
  },
  {
    id: 'keselamatan-panjat-tebing',
    slug: 'menjaga-keselamatan-panjat-tebing',
    title: 'Mengenal Keselamatan dalam Kegiatan Panjat Tebing',
    category: 'Rock Climbing',
    categoryId: 'rock-climbing',
    relatedCategories: ['pendidikan-alam-bebas', 'tips-dan-pengetahuan'],
    excerpt:
      'Panjat tebing menuntut persiapan, komunikasi, dan keputusan yang cermat. Budaya keselamatan harus menjadi bagian dari setiap kegiatan, bukan pelengkap.',
    image: climbingImage,
    imageAlt: 'Peserta Masa Bimbingan Rock Climbing memanjat tebing dengan perlengkapan pengaman.',
    imageCredit: 'Dokumentasi IPAMA · Masa Bimbingan Rock Climbing',
    imageCreditUrl: null,
    keywords: ['panjat tebing', 'rock climbing', 'keselamatan', 'pelatihan'],
    isSample: true,
    relatedSlugs: [
      'mengenal-dasar-pendakian-untuk-pemula',
      'etika-alam-bebas-tanpa-meninggalkan-jejak',
      'kerja-sama-tim-dalam-arung-jeram',
    ],
    content: [
      {
        type: 'paragraph',
        text: 'Panjat tebing merupakan kegiatan dengan risiko yang perlu dipahami dan dikelola secara serius. Kemampuan fisik saja tidak cukup: peserta perlu belajar dari instruktur yang kompeten, memahami lingkungan kegiatan, dan mengikuti prosedur yang berlaku di lokasi.',
      },
      {
        type: 'heading',
        text: 'Bangun kebiasaan yang mengutamakan keselamatan',
      },
      {
        type: 'paragraph',
        text: 'Sebelum kegiatan, pastikan tingkat kesulitan sesuai dengan pengalaman peserta dan kondisi tebing. Peralatan perlu diperiksa oleh orang yang memahami penggunaannya, sementara komunikasi antaranggota harus jelas. Jika ada keraguan pada kondisi alat, cuaca, atau kemampuan tim, hentikan kegiatan dan mintalah penilaian dari pendamping yang berwenang.',
      },
      {
        type: 'list',
        items: [
          'Ikuti pelatihan dan arahan instruktur yang berpengalaman.',
          'Gunakan peralatan yang sesuai, terawat, dan diperiksa sebelum digunakan.',
          'Sepakati komunikasi serta pembagian peran sebelum memulai kegiatan.',
          'Kenali kondisi fisik peserta dan hentikan kegiatan saat situasi tidak aman.',
        ],
      },
      {
        type: 'heading',
        text: 'Pilih lingkungan belajar yang tepat',
      },
      {
        type: 'paragraph',
        text: 'Peserta pemula sebaiknya belajar dalam lingkungan terkontrol bersama pendamping yang kompeten, bukan mencoba teknik dari bacaan singkat. Pengelolaan risiko perlu mengikuti standar dan aturan lokasi, serta mempertimbangkan dampak kegiatan terhadap tebing dan lingkungan sekitarnya.',
      },
      {
        type: 'paragraph',
        text: 'Artikel ini hanya pengantar edukatif. Isinya bukan instruksi teknis, sertifikasi, atau pengganti pelatihan keselamatan panjat tebing. Foto sampul merupakan dokumentasi Masa Bimbingan Rock Climbing IPAMA.',
      },
    ],
  },
  {
    id: 'kerja-sama-arung-jeram',
    slug: 'kerja-sama-tim-dalam-arung-jeram',
    title: 'Kerja Sama Tim dalam Kegiatan Arung Jeram',
    category: 'Arung Jeram',
    categoryId: 'arung-jeram',
    relatedCategories: ['pendidikan-alam-bebas', 'tips-dan-pengetahuan'],
    excerpt:
      'Pengarungan sungai adalah kegiatan kelompok yang menuntut komunikasi, disiplin, dan rasa saling percaya di bawah arahan pemandu yang kompeten.',
    image: raftingImage,
    imageAlt: 'Peserta Masa Bimbingan ORAD berada di perahu karet saat latihan pengarungan.',
    imageCredit: 'Dokumentasi IPAMA · Masa Bimbingan ORAD',
    imageCreditUrl: null,
    keywords: ['arung jeram', 'sungai', 'kerja sama', 'keselamatan', 'tim'],
    isSample: true,
    relatedSlugs: [
      'menjaga-keselamatan-panjat-tebing',
      'mengenal-dasar-pendakian-untuk-pemula',
      'etika-alam-bebas-tanpa-meninggalkan-jejak',
    ],
    content: [
      {
        type: 'paragraph',
        text: 'Arung jeram mempertemukan peserta dengan lingkungan sungai yang dinamis. Kerja sama menjadi bagian penting karena setiap orang perlu mendengarkan arahan, memahami perannya, dan menjaga komunikasi. Pengalaman ini sebaiknya berlangsung bersama penyelenggara dan pemandu yang memahami kondisi setempat.',
      },
      {
        type: 'heading',
        text: 'Komunikasi adalah tanggung jawab bersama',
      },
      {
        type: 'paragraph',
        text: 'Sebelum kegiatan, peserta perlu menerima penjelasan tentang rencana, perlengkapan, dan aturan keselamatan dari pemandu. Sampaikan kondisi kesehatan, kekhawatiran, atau keterbatasan yang relevan. Selama kegiatan, tetap fokus pada arahan dan jangan bertindak sendiri di luar kesepakatan tim.',
      },
      {
        type: 'list',
        items: [
          'Pilih operator dan pemandu yang kompeten serta memahami kondisi sungai.',
          'Ikuti pengarahan keselamatan dan gunakan perlengkapan yang disediakan sesuai arahan.',
          'Sampaikan kondisi diri kepada pemandu sebelum kegiatan berlangsung.',
          'Jaga komunikasi, tetap bersama kelompok, dan ikuti instruksi selama pengarungan.',
        ],
      },
      {
        type: 'heading',
        text: 'Hormati sungai dan kondisi yang berubah',
      },
      {
        type: 'paragraph',
        text: 'Kondisi air dapat berubah, sehingga keputusan pemandu dan penyelenggara perlu dihormati. Kegiatan sebaiknya ditunda atau dihentikan jika penilaian keselamatan menunjukkan kondisi tidak memungkinkan. Hindari meninggalkan sampah dan perlakukan wilayah sungai dengan kepedulian yang sama seperti ruang alam lainnya.',
      },
      {
        type: 'paragraph',
        text: 'Tulisan ini merupakan materi contoh dan tidak memberikan panduan teknis pengarungan.',
      },
    ],
  },
  {
    id: 'konservasi-lingkungan',
    slug: 'menjaga-lingkungan-melalui-konservasi',
    title: 'Menjaga Lingkungan melalui Upaya Konservasi',
    category: 'Lingkungan dan Konservasi',
    categoryId: 'lingkungan-konservasi',
    relatedCategories: ['kegiatan-ipama', 'tips-dan-pengetahuan'],
    excerpt:
      'Kepedulian terhadap lingkungan akan lebih bermakna ketika berangkat dari kebutuhan setempat, didukung pengetahuan, dan dilanjutkan dengan tanggung jawab.',
    image: plantingImage,
    imageAlt: 'Dokumentasi kegiatan Penanaman Pohon IPAMA di area terbuka.',
    imageCredit: 'Dokumentasi IPAMA · Kegiatan Penanaman',
    imageCreditUrl: null,
    keywords: ['konservasi', 'lingkungan', 'keanekaragaman hayati', 'masyarakat'],
    isSample: true,
    relatedSlugs: [
      'peran-organisasi-pecinta-alam-dalam-pengabdian',
      'etika-alam-bebas-tanpa-meninggalkan-jejak',
      'mengenal-dasar-pendakian-untuk-pemula',
    ],
    content: [
      {
        type: 'paragraph',
        text: 'Konservasi bukan hanya tentang satu aksi yang terlihat, melainkan upaya menjaga alam dengan memahami hubungan antara ekosistem dan manusia. Bentuk kegiatan yang tepat sangat bergantung pada kondisi lingkungan serta kebutuhan masyarakat yang hidup di sekitarnya.',
      },
      {
        type: 'heading',
        text: 'Mulai dengan memahami konteks',
      },
      {
        type: 'paragraph',
        text: 'Sebelum merancang kegiatan, cari informasi dari sumber yang kompeten dan berdialog dengan pihak setempat. Penanaman, misalnya, perlu mempertimbangkan jenis tumbuhan yang sesuai, kondisi lahan, dan perawatan setelah kegiatan. Tanpa tindak lanjut, kegiatan sesaat belum tentu memberi manfaat jangka panjang.',
      },
      {
        type: 'list',
        items: [
          'Pelajari kondisi lingkungan dan aturan yang berlaku di lokasi.',
          'Libatkan masyarakat serta pihak yang memahami kebutuhan setempat.',
          'Gunakan pendekatan yang sesuai dengan ekosistem, bukan sekadar terlihat menarik.',
          'Rencanakan pemeliharaan dan evaluasi, bukan hanya kegiatan pada satu hari.',
        ],
      },
      {
        type: 'heading',
        text: 'Konsistensi lebih penting daripada seremoni',
      },
      {
        type: 'paragraph',
        text: 'Aksi sederhana seperti mengurangi sampah, berbagi pengetahuan, dan mendukung upaya lokal dapat menjadi bagian dari kepedulian yang berkelanjutan. Setiap program sebaiknya memiliki tujuan yang jelas, pembagian tanggung jawab, dan ukuran tindak lanjut yang realistis.',
      },
      {
        type: 'paragraph',
        text: 'Tulisan ini merupakan materi edukatif contoh dan tidak mengklaim rincian program konservasi tertentu. Foto sampul berasal dari arsip kegiatan Penanaman IPAMA.',
      },
    ],
  },
  {
    id: 'pengabdian-organisasi',
    slug: 'peran-organisasi-pecinta-alam-dalam-pengabdian',
    title: 'Peran Organisasi Pecinta Alam dalam Pengabdian',
    category: 'Kegiatan IPAMA',
    categoryId: 'kegiatan-ipama',
    relatedCategories: ['lingkungan-konservasi', 'pendidikan-alam-bebas'],
    excerpt:
      'Organisasi pecinta alam dapat berkontribusi melalui pembelajaran dan kolaborasi yang berangkat dari kebutuhan masyarakat, bukan asumsi dari luar.',
    image: diesNatalisImage,
    imageAlt: 'Anggota IPAMA berfoto bersama dengan bendera organisasi di acara Dies Natalis.',
    imageCredit: 'Dokumentasi IPAMA · Dies Natalis ke-4',
    imageCreditUrl: null,
    keywords: ['pengabdian', 'masyarakat', 'kolaborasi', 'pendidikan', 'organisasi'],
    isSample: true,
    relatedSlugs: [
      'menjaga-lingkungan-melalui-konservasi',
      'etika-alam-bebas-tanpa-meninggalkan-jejak',
      'mengenal-dasar-pendakian-untuk-pemula',
    ],
    content: [
      {
        type: 'paragraph',
        text: 'Pengabdian masyarakat bukan sekadar membawa program ke suatu tempat. Ia dimulai dengan kesediaan untuk mendengar, memahami kebutuhan yang disampaikan masyarakat, dan bekerja bersama pihak yang memiliki pengetahuan serta tanggung jawab di wilayah tersebut.',
      },
      {
        type: 'heading',
        text: 'Kolaborasi dimulai dari mendengar',
      },
      {
        type: 'paragraph',
        text: 'Organisasi mahasiswa dapat berperan sebagai mitra belajar dan penggerak partisipasi. Peran itu perlu dibangun melalui komunikasi terbuka, koordinasi dengan pemangku kepentingan, dan kesepakatan tentang tujuan. Program yang dirancang bersama akan lebih relevan dibanding kegiatan yang hanya berangkat dari dugaan penyelenggara.',
      },
      {
        type: 'list',
        items: [
          'Dengarkan kebutuhan serta pengetahuan masyarakat setempat.',
          'Tentukan tujuan dan pembagian peran bersama mitra yang kompeten.',
          'Pastikan kegiatan aman, sesuai kemampuan, dan menghormati konteks lokal.',
          'Sepakati tindak lanjut agar manfaat tidak berhenti saat kegiatan selesai.',
        ],
      },
      {
        type: 'heading',
        text: 'Belajar sambil bertanggung jawab',
      },
      {
        type: 'paragraph',
        text: 'Kegiatan pengabdian juga menjadi ruang untuk melatih kepemimpinan, kerja tim, dan kepedulian anggota. Refleksi setelah kegiatan membantu organisasi memahami apa yang berjalan baik dan apa yang perlu diperbaiki, tanpa membesar-besarkan dampak yang belum terukur.',
      },
      {
        type: 'paragraph',
        text: 'Artikel ini merupakan materi contoh dan tidak mengklaim adanya program pengabdian tertentu. Foto sampul adalah dokumentasi acara Dies Natalis IPAMA ke-4.',
      },
    ],
  },
]

export const featuredArticle = articles.find((article) => article.isFeatured)

export function articleMatchesCategory(article, categoryId) {
  return (
    categoryId === 'all' ||
    article.categoryId === categoryId ||
    article.relatedCategories.includes(categoryId)
  )
}
