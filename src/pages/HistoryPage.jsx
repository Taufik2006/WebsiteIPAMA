import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import BotanicalCornerDecorations from '../components/BotanicalCornerDecorations.jsx'
import PageContent from '../components/PageContent.jsx'
import RoughUnderline from '../components/RoughUnderline.jsx'
import ImageWithSkeleton from '../components/media/ImageWithSkeleton.jsx'
import usePublishedPage from '../hooks/usePublishedPage.js'
import heroImage from '../assets/history-heroes/ipama-history-header.jpg'
import journeyImage from '../assets/documentation/diklatsar/diklatsar-field-teamwork.webp'
import './HistoryPage.css'

const phases = [
  {
    label: '2018',
    dateTime: '2018',
    title: 'Awal Mula Sebuah Gagasan',
    paragraphs: [
      'Perjalanan IPAMA bermula pada tahun 2018. Pada masa tersebut, Kang Rivan, Kang Wahyudin, dan Kang Alam memiliki gagasan untuk membentuk sebuah kelompok pecinta alam.',
      'Namun, gagasan tersebut belum dapat direalisasikan menjadi sebuah organisasi.',
    ],
  },
  {
    label: '2020',
    dateTime: '2020',
    title: 'Gagasan yang Kembali Dihidupkan',
    paragraphs: [
      'Pada tahun 2020, semangat pembentukan organisasi kembali muncul. Sebuah kelompok bernama Magenta dibentuk di bawah kepemimpinan Kang Wahyudin.',
      'Melalui pertemuan yang dilakukan secara daring menggunakan Zoom, disepakati pembentukan kepanitiaan untuk mulai merintis organisasi.',
    ],
    people: [
      {
        label: 'Kepanitiaan perintisan',
        names: [
          'Kang Ayi',
          'Kang Deba',
          'Kang Parhan Hilmi',
          'Kang Lutli',
          'Teh Muna',
          'Teh Atika',
          'Teh Yuni',
          'Teh Anisa',
          'Teh Diana',
          'Teh Rara',
        ],
      },
    ],
  },
  {
    label: 'Oktober 2020',
    dateTime: '2020-10',
    title: 'Langkah Awal Pendidikan Kepecintaalaman',
    paragraphs: [
      'Pada Oktober 2020, empat anggota mengikuti kegiatan Pendidikan dan Latihan Dasar (Diklatsar) yang diselenggarakan oleh Mapala Dewadaru.',
      'Dalam proses tersebut, organisasi juga memperoleh dukungan berupa syal dari anggota kehormatan.',
    ],
    people: [
      {
        label: 'Anggota yang mengikuti Diklatsar',
        names: ['Kang Parhan Hilmi', 'Kang Deni', 'Kang Aldi', 'Teh Muna'],
      },
      {
        label: 'Anggota kehormatan',
        names: ['Bapak Ahmad', 'Bapak Edih', 'Bapak Iwan', 'Bapak Edwin'],
      },
    ],
    note: 'Pendidikan dan Latihan Dasar bersama Mapala Dewadaru menjadi salah satu tonggak pendidikan kepecintaalaman IPAMA.',
  },
  {
    label: 'Setelah Oktober 2020',
    title: 'Perubahan Nama dan Kepemimpinan',
    paragraphs: [
      'Setelah kurang lebih tiga bulan berjalan, terjadi perubahan kepemimpinan setelah Kang Wahyudin mengundurkan diri dari posisi ketua. Kepemimpinan kemudian dilanjutkan oleh Kang Ayi.',
      'Pada fase ini, organisasi mengalami beberapa perubahan nama, mulai dari PPRPG Gempa hingga Mahagempa. Namun, pada masa tersebut organisasi belum memperoleh pengesahan resmi dari pihak kampus.',
    ],
  },
  {
    label: 'November 2021',
    dateTime: '2021-11',
    title: 'Camping Ceria dan Masa Perjalanan',
    paragraphs: [
      'Pada November 2021, organisasi melaksanakan kegiatan Camping Ceria di Baru Berem.',
      'Setelah periode tersebut, organisasi mengalami masa tidak aktif selama kurang lebih dua tahun. Kondisi ini dipengaruhi oleh keterbatasan keanggotaan serta kendala perizinan.',
    ],
  },
  {
    label: '2023',
    dateTime: '2023',
    title: 'Kebangkitan dan Pengesahan IPAMA',
    paragraphs: [
      'Pada tahun 2023, semangat untuk menghidupkan kembali organisasi mulai tumbuh melalui musyawarah dan kegiatan perekrutan terbuka.',
    ],
    keyPoints: [
      'Organisasi kembali diaktifkan melalui musyawarah dan kegiatan perekrutan terbuka.',
      'Kang Deni Hardiana menggantikan Kang Ayi sebagai ketua.',
      'Organisasi resmi menggunakan nama Ikatan Pecinta Alam Gema (IPAMA) setelah memperoleh Surat Keputusan (SK) dari pihak kampus.',
    ],
    featured: true,
  },
  {
    label: 'Setelah pengesahan resmi',
    title: 'Mengabdi dan Bergerak untuk Lingkungan',
    paragraphs: [
      'Setelah memperoleh pengesahan resmi, IPAMA mulai terlibat dalam berbagai kegiatan yang berorientasi pada kepedulian lingkungan dan pengabdian masyarakat.',
    ],
    keyPoints: [
      'Membantu penanganan bencana banjir bandang di Desa Sukawening, Garut.',
      'Berpartisipasi dalam penanaman 5.000 bibit di Arjasari bersama organisasi, masyarakat, dan warga setempat.',
    ],
  },
  {
    label: 'Perkembangan keanggotaan',
    title: 'Tumbuh Bersama Anggota Baru',
    paragraphs: [
      'Pada proses perekrutan pertama, terdapat 30 calon anggota. Dari proses tersebut, empat orang bertahan.',
      'Selanjutnya, terdapat penambahan anggota melalui jalur cabutan.',
      'Bersama anggota-anggota tersebut, IPAMA mulai menjalankan berbagai aktivitas, termasuk kegiatan tanggap bencana di Cianjur.',
    ],
    people: [
      {
        label: 'Anggota yang bertahan',
        names: ['Teh Wulan', 'Kang Padur', 'Kang Goni', 'Kang Rizki'],
      },
      {
        label: 'Anggota melalui jalur cabutan',
        names: [
          'Kang Bakew',
          'Kang Ryan',
          'Kang Jaldi',
          'Kang Dino',
          'Kang Iyus',
          'Kang Burung',
        ],
      },
    ],
  },
  {
    label: 'Penguatan organisasi',
    title: 'Membangun Fondasi Organisasi',
    paragraphs: [
      'Seiring perkembangannya, IPAMA mulai memperkuat fondasi organisasi melalui pembentukan struktur kepengurusan, perumusan moral dasar, serta penyusunan Anggaran Dasar dan Anggaran Rumah Tangga (AD/ART).',
      'Langkah ini menjadi bagian penting dalam membangun arah, tata kelola, dan keberlanjutan organisasi.',
    ],
  },
  {
    label: '2024',
    dateTime: '2024',
    title: 'Pengembangan dan Regenerasi',
    paragraphs: [
      'Pada tahun 2024, IPAMA melanjutkan proses pengembangan organisasi melalui kegiatan perekrutan anggota, open recruitment, pra-diklat, serta Pendidikan dan Latihan Dasar (Diklatsar).',
      'Berbagai kegiatan tersebut menjadi bagian dari upaya membangun regenerasi dan memperkuat kualitas anggota.',
    ],
  },
  {
    label: 'Hingga saat ini',
    title: 'Terus Bergerak, Terus Bertumbuh',
    paragraphs: [
      'Hingga saat ini, IPAMA terus berupaya mengembangkan organisasi, memperluas wawasan kepecintaalaman, mencari referensi, dan meningkatkan kualitas kegiatan.',
      'Salah satu kegiatan yang dijalankan adalah pendampingan MABIM sebagai bagian dari proses pembinaan dan pengenalan organisasi kepada generasi berikutnya.',
      'Dengan semangat Tangguh, Teguh, Tabah, IPAMA terus melanjutkan perjalanannya.',
    ],
  },
]

const milestones = [
  {
    index: '01',
    label: '2018',
    title: 'Gagasan awal pembentukan',
    description:
      'Gagasan membentuk kelompok pecinta alam muncul, meski belum dapat diwujudkan menjadi sebuah organisasi.',
  },
  {
    index: '02',
    label: 'Oktober 2020',
    title: 'Diklatsar Mapala Dewadaru',
    description:
      'Empat anggota mengikuti Pendidikan dan Latihan Dasar yang diselenggarakan Mapala Dewadaru.',
  },
  {
    index: '03',
    label: '2023',
    title: 'Pengesahan resmi IPAMA',
    description:
      'Organisasi resmi menggunakan nama Ikatan Pecinta Alam Gema (IPAMA) setelah memperoleh SK dari kampus.',
  },
  {
    index: '04',
    label: 'Pengabdian',
    title: 'Bergerak untuk lingkungan',
    description:
      'IPAMA terlibat dalam respons bencana di Desa Sukawening, Garut, dan penanaman 5.000 bibit di Arjasari.',
  },
]

function SectionMarker({ index, label, light = false }) {
  return (
    <p className={`history-marker${light ? ' history-marker--light' : ''}`}>
      <span>{index}</span>
      <span className="history-marker__rule" aria-hidden="true" />
      <span>{label}</span>
    </p>
  )
}

function Reveal({ children, className = '', delay = 0, reduceMotion }) {
  return (
    <motion.div
      className={`history-reveal ${className}`.trim()}
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{ duration: 0.6, delay, ease: [0.2, 0.65, 0.25, 1] }}
    >
      {children}
    </motion.div>
  )
}

function PeopleGroups({ groups }) {
  return (
    <div className="history-people">
      {groups.map((group) => (
        <div className="history-people__group" key={group.label}>
          <p>{group.label}</p>
          <ul>
            {group.names.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

function HistoryEvent({ phase, index, reduceMotion }) {
  return (
    <motion.li
      className={`history-event${phase.featured ? ' history-event--featured' : ''}`}
      initial={reduceMotion ? false : { opacity: 0, y: 22 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.55,
        delay: index % 2 === 0 ? 0 : 0.08,
        ease: [0.2, 0.65, 0.25, 1],
      }}
    >
      <article className="history-event__content">
        <p className="history-event__date">
          {phase.dateTime ? (
            <time dateTime={phase.dateTime}>{phase.label}</time>
          ) : (
            <span>{phase.label}</span>
          )}
        </p>
        <h3>{phase.title}</h3>
        <div className="history-event__prose">
          {phase.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        {phase.people && <PeopleGroups groups={phase.people} />}
        {phase.keyPoints && (
          <ul className="history-event__key-points">
            {phase.keyPoints.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        )}
        {phase.note && <p className="history-event__note">{phase.note}</p>}
      </article>
      <span className="history-event__track" aria-hidden="true">
        <span>{String(index + 1).padStart(2, '0')}</span>
      </span>
    </motion.li>
  )
}

function HistoryPage() {
  const { page: cmsPage } = usePublishedPage('sejarah')
  const reduceMotion = useReducedMotion()

  return (
    <div className="history-page">
      <section className="history-hero" aria-labelledby="history-title">
        <ImageWithSkeleton
          className="history-hero__image ipama-hero-pan-mobile"
          src={heroImage}
          alt="Anggota IPAMA berfoto bersama pada kegiatan LPJ dan serah terima jabatan."
          fetchPriority="high"
          decoding="async"
          loading="eager"
          frameClassName="image-loading-frame--fill"
        />
        <div className="history-hero__shade" aria-hidden="true" />
        <div className="history-hero__inner">
          <div className="history-hero__topline">
            <span>Ikatan Pecinta Alam Gema</span>
          </div>
          <motion.div
            className="history-hero__copy"
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.2, 0.65, 0.25, 1] }}
          >
            <h1 className="ipama-hero-title" id="history-title">
              {cmsPage?.title || (
                <>
                  Sejarah
                  <span className="ipama-hero-title__accent">IPAMA</span>
                </>
              )}
            </h1>
            <p className="history-hero__description">
              {cmsPage?.description ||
                'Ringkasan awal pembentukan dan perkembangan organisasi IPAMA.'}
            </p>
          </motion.div>
        </div>
      </section>

      <section
        className="history-intro history-section botanical-corner-surface"
        aria-labelledby="history-intro-title"
      >
        <BotanicalCornerDecorations />
        <div className="history-container history-intro__grid">
          <Reveal className="history-intro__copy" reduceMotion={reduceMotion}>
            <SectionMarker index="01" label="Awal IPAMA" />
            <h2 id="history-intro-title">
              Bagaimana IPAMA Bermula?
            </h2>
            <PageContent
              page={cmsPage}
              fallback={
                <>
                  <p>
                    IPAMA tidak terbentuk dalam satu malam. Organisasi ini lahir
                    dari{' '}
                    <RoughUnderline duration={740}>
                      gagasan dan semangat
                    </RoughUnderline>{' '}
                    untuk membangun wadah bagi mahasiswa yang memiliki
                    ketertarikan terhadap alam dan kegiatan kepecintaalaman.
                  </p>
                  <p>
                    Dalam perjalanannya, IPAMA mengalami berbagai proses, mulai
                    dari pembentukan awal, perubahan identitas, masa vakum,
                    hingga akhirnya kembali berkembang dan memperoleh
                    pengakuan resmi dari kampus.
                  </p>
                  <p>
                    Setiap fase menjadi bagian penting yang membentuk IPAMA
                    hingga saat ini.
                  </p>
                </>
              }
            />
          </Reveal>

          <Reveal
            className="history-intro__visual"
            delay={0.12}
            reduceMotion={reduceMotion}
          >
            <figure className="history-photo">
              <ImageWithSkeleton
                src={journeyImage}
                alt="Peserta DIKLATSAR IPAMA bekerja bersama di area kegiatan."
                loading="lazy"
                decoding="async"
                frameClassName="image-loading-frame--fill"
              />
              <figcaption>
                <span>Tumbuh melalui pendidikan lapangan</span>
              </figcaption>
            </figure>
          </Reveal>
        </div>
      </section>

      <section
        className="history-timeline history-section nature-texture nature-texture--contours-left botanical-corner-surface"
        aria-labelledby="history-timeline-title"
      >
        <BotanicalCornerDecorations />
        <div className="history-container">
          <Reveal className="history-timeline__heading" reduceMotion={reduceMotion}>
            <SectionMarker index="02" label="Linimasa Sejarah" />
            <h2 id="history-timeline-title">Linimasa Sejarah IPAMA</h2>
            <p>
              Lihat urutan fase penting dalam sejarah IPAMA.
            </p>
          </Reveal>

          <ol className="history-timeline__list" aria-label="Linimasa sejarah IPAMA">
            {phases.map((phase, index) => (
              <HistoryEvent
                key={`${phase.label}-${phase.title}`}
                phase={phase}
                index={index}
                reduceMotion={reduceMotion}
              />
            ))}
          </ol>
          <p className="history-timeline__illustration-note">
            Tahun hanya dicantumkan pada fase yang memiliki informasi waktu
            dalam sumber sejarah.
          </p>
        </div>
      </section>

      <section
        className="history-highlights"
        aria-labelledby="history-highlights-title"
      >
        <div className="history-container history-highlights__grid">
          <Reveal
            className="history-highlights__intro"
            reduceMotion={reduceMotion}
          >
            <SectionMarker index="03" label="Momen Penting" light />
            <p className="history-highlights__count" aria-hidden="true">
              04
            </p>
            <h2 id="history-highlights-title">Momen Penting IPAMA</h2>
            <p>
              Beberapa momen yang menandai tumbuhnya gagasan, pendidikan,
              pengesahan, dan pengabdian IPAMA.
            </p>
          </Reveal>

          <ol className="history-highlights__list">
            {milestones.map((milestone, index) => (
              <motion.li
                key={milestone.index}
                initial={reduceMotion ? false : { opacity: 0, x: 16 }}
                whileInView={
                  reduceMotion ? undefined : { opacity: 1, x: 0 }
                }
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.5,
                  delay: index * 0.07,
                  ease: [0.2, 0.65, 0.25, 1],
                }}
              >
                <span className="history-highlights__index">
                  {milestone.index}
                </span>
                <div>
                  <p>{milestone.label}</p>
                  <h3>{milestone.title}</h3>
                  <span>{milestone.description}</span>
                </div>
              </motion.li>
            ))}
          </ol>
        </div>
      </section>

      <section
        className="history-closing"
        aria-labelledby="history-closing-title"
      >
        <div className="history-container history-closing__inner">
          <Reveal className="history-closing__copy" reduceMotion={reduceMotion}>
            <SectionMarker index="04" label="Perkembangan" light />
            <h2 id="history-closing-title">Perkembangan IPAMA</h2>
            <p>
              Sejarah bukan hanya tentang apa yang telah dilalui, tetapi juga
              tentang tanggung jawab untuk melanjutkan perjalanan. Bersama
              semangat Tangguh, Teguh, Tabah, IPAMA terus bergerak untuk alam,
              organisasi, dan masyarakat.
            </p>
          </Reveal>
          <Reveal
            className="history-closing__actions"
            delay={0.12}
            reduceMotion={reduceMotion}
          >
            <Link
              className="history-button history-button--gold ui-button ui-button--primary"
              to="/tentang"
            >
              Tentang IPAMA <span aria-hidden="true">↗</span>
            </Link>
            <Link
              className="history-button history-button--outline ui-button ui-button--glass-dark"
              to="/divisi/gunung-hutan"
            >
              Kenali Divisi Kami <span aria-hidden="true">↗</span>
            </Link>
          </Reveal>
        </div>
      </section>
    </div>
  )
}

export default HistoryPage
