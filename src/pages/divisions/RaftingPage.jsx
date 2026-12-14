import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import BotanicalCornerDecorations from '../../components/BotanicalCornerDecorations.jsx'
import PageContent from '../../components/PageContent.jsx'
import usePublishedPage from '../../hooks/usePublishedPage.js'
import ImageWithSkeleton from '../../components/media/ImageWithSkeleton.jsx'
import raftingTeamImage from '../../assets/division-heroes/arung-jeram-header.jpg'
import raftingBriefingImage from '../../assets/documentation/arung-jeram/mabim-orad-riverside-briefing.webp'
import raftingPaddlePracticeImage from '../../assets/documentation/arung-jeram/mabim-orad-paddle-practice.webp'
import './RaftingPage.css'

const activities = [
  {
    title: 'Pengenalan Arung Jeram',
    description:
      'Memahami karakter kegiatan pengarungan sungai dan lingkungan perairan.',
  },
  {
    title: 'Teknik Dasar Mendayung',
    description:
      'Mengenal fungsi dayung dan koordinasi gerakan dalam tim.',
  },
  {
    title: 'Komunikasi dan Kerja Sama',
    description:
      'Memahami pentingnya komunikasi serta koordinasi antaranggota selama kegiatan.',
  },
  {
    title: 'Pengenalan Perahu dan Peralatan',
    description:
      'Mengenal perlengkapan umum yang digunakan dalam kegiatan arung jeram.',
  },
  {
    title: 'Karakteristik Sungai',
    description:
      'Mengenal karakter aliran sungai dan pentingnya memahami kondisi lingkungan perairan.',
  },
  {
    title: 'Keselamatan dan Konservasi',
    description:
      'Membangun kesadaran terhadap keselamatan kegiatan dan kelestarian ekosistem sungai.',
  },
]

const values = [
  'Kerja sama tim',
  'Komunikasi',
  'Disiplin dan tanggung jawab',
  'Keberanian yang terukur',
  'Kemampuan beradaptasi',
  'Kepedulian terhadap lingkungan sungai',
]

const safetyPrinciples = [
  'Memperhatikan kondisi lingkungan sungai.',
  'Memastikan kesiapan peserta sebelum kegiatan.',
  'Menggunakan perlengkapan keselamatan yang sesuai.',
  'Mengikuti pendampingan instruktur atau pemandu yang kompeten.',
  'Menjaga komunikasi dan koordinasi seluruh tim.',
  'Mengutamakan keselamatan dalam setiap keputusan.',
]

function SectionMarker({ index, label, light = false }) {
  return (
    <p className={`rafting-marker${light ? ' rafting-marker--light' : ''}`}>
      <span>{index}</span>
      <span className="rafting-marker__rule" aria-hidden="true" />
      <span>{label}</span>
    </p>
  )
}

function Reveal({ children, className = '', delay = 0, reduceMotion }) {
  return (
    <motion.div
      className={`rafting-reveal ${className}`.trim()}
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.6, delay, ease: [0.2, 0.65, 0.25, 1] }}
    >
      {children}
    </motion.div>
  )
}

function RaftingPage() {
  const { page: cmsPage } = usePublishedPage('arung-jeram')
  const reduceMotion = useReducedMotion()

  return (
    <div className="rafting-page">
      <section className="rafting-hero" aria-labelledby="rafting-hero-title">
        <motion.div
          initial={reduceMotion ? false : { scale: 1.04 }}
          animate={reduceMotion ? undefined : { scale: 1 }}
          style={{ position: 'absolute', inset: 0 }}
          transition={{ duration: 1.2, ease: [0.2, 0.65, 0.25, 1] }}
        >
          <ImageWithSkeleton
            className="rafting-hero__image ipama-hero-pan-mobile"
            src={raftingTeamImage}
            alt="Peserta Masa Bimbingan ORAD berada di perahu karet saat latihan pengarungan."
            fetchPriority="high"
            decoding="async"
            loading="eager"
            frameClassName="image-loading-frame--fill"
          />
        </motion.div>
        <div className="rafting-hero__shade" aria-hidden="true" />
        <div className="rafting-hero__contours" aria-hidden="true" />
        <span className="ipama-photo-glow ipama-photo-glow--hero" aria-hidden="true" />

        <div className="rafting-container rafting-hero__inner">
          <div className="rafting-hero__topline">
            <span>IPAMA</span>
          </div>

          <motion.div
            className="rafting-hero__copy"
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
            transition={{
              duration: 0.8,
              delay: 0.1,
              ease: [0.2, 0.65, 0.25, 1],
            }}
          >
            <h1 id="rafting-hero-title">
              {cmsPage?.title || (
                <>
                  <span>ARUNG</span>
                  <span>JERAM</span>
                </>
              )}
            </h1>
            <p className="rafting-hero__subtitle">
              {cmsPage?.description || 'Kegiatan dan pembelajaran arung jeram di IPAMA.'}
            </p>
            <div className="rafting-hero__actions">
              <a
                className="rafting-button rafting-button--gold ui-button ui-button--primary"
                href="#rafting-intro"
              >
                Jelajahi Divisi <span aria-hidden="true">↓</span>
              </a>
              <Link
                className="rafting-button rafting-button--outline ui-button ui-button--glass-dark"
                to="/divisi/gunung-hutan"
              >
                Lihat Divisi Lain <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </motion.div>

        </div>
      </section>

      <section
        className="rafting-intro rafting-section botanical-corner-surface"
        id="rafting-intro"
        aria-labelledby="rafting-intro-title"
      >
        <BotanicalCornerDecorations />
        <div className="rafting-container rafting-intro__layout">
          <Reveal className="rafting-intro__copy" reduceMotion={reduceMotion}>
            <SectionMarker index="01" label="Tentang Divisi" />
            <h2 id="rafting-intro-title">
            Tentang Divisi Arung Jeram
            </h2>
            <PageContent
              page={cmsPage}
              fallback={
                <>
                  <p>
                    Arung jeram merupakan kegiatan pengarungan sungai
                    menggunakan perahu karet dengan memanfaatkan aliran dan
                    karakter arus sungai. Kegiatan ini membutuhkan kerja sama
                    tim, komunikasi, kesiapan fisik, serta pemahaman terhadap
                    keselamatan selama pengarungan.
                  </p>
                  <p>
                    Melalui divisi Arung Jeram, anggota dapat mengenal
                    lingkungan sungai, memahami karakter kegiatan pengarungan,
                    dan mengembangkan sikap disiplin, tanggung jawab, serta
                    kepedulian terhadap kelestarian alam.
                  </p>
                </>
              }
            />
          </Reveal>

          <Reveal
            className="rafting-intro__visual"
            delay={0.12}
            reduceMotion={reduceMotion}
          >
            <figure className="rafting-photo">
              <ImageWithSkeleton
                src={raftingBriefingImage}
                alt="Peserta Masa Bimbingan ORAD berkumpul di tepi sungai dengan perlengkapan keselamatan."
                className="rafting-photo__image"
                loading="lazy"
                decoding="async"
                frameClassName="image-loading-frame--fill"
              />
              <span className="ipama-photo-glow" aria-hidden="true" />
              <figcaption>
                <span>Pembekalan sebelum kegiatan di sungai</span>
              </figcaption>
            </figure>
          </Reveal>
        </div>
      </section>

      <section
        className="rafting-activities rafting-section botanical-corner-surface"
        aria-labelledby="rafting-activities-title"
      >
        <BotanicalCornerDecorations />
        <div className="rafting-container">
          <div className="rafting-activities__heading">
            <Reveal reduceMotion={reduceMotion}>
              <SectionMarker index="02" label="Kegiatan Divisi" />
              <h2 id="rafting-activities-title">Kegiatan Arung Jeram</h2>
            </Reveal>
            <Reveal delay={0.12} reduceMotion={reduceMotion}>
              <p>
                Setiap proses pengarungan merupakan kesempatan untuk memahami
                aliran sungai, koordinasi tim, dan tanggung jawab bersama.
              </p>
            </Reveal>
          </div>

          <ol className="rafting-activities__list">
            {activities.map((activity, index) => (
              <motion.li
                className="rafting-activity"
                key={activity.title}
                initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.18 }}
                whileHover={reduceMotion ? undefined : { y: -3 }}
                transition={{
                  duration: 0.5,
                  delay: (index % 3) * 0.07,
                  ease: [0.2, 0.65, 0.25, 1],
                }}
              >
                <span className="rafting-activity__number">0{index + 1}</span>
                <h3>{activity.title}</h3>
                <p>{activity.description}</p>
              </motion.li>
            ))}
          </ol>
          <p className="rafting-activities__note">
            Kategori ini merupakan gambaran umum ruang pembelajaran, bukan
            daftar kegiatan resmi yang telah dilaksanakan IPAMA.
          </p>
        </div>
      </section>

      <section
        className="rafting-safety rafting-section"
        aria-labelledby="rafting-safety-title"
      >
        <div className="rafting-container rafting-safety__layout">
          <Reveal className="rafting-safety__heading" reduceMotion={reduceMotion}>
            <SectionMarker index="03" label="Keselamatan" light />
            <p className="rafting-eyebrow rafting-safety__eyebrow">
              TANGGUNG JAWAB BERSAMA
            </p>
            <h2 id="rafting-safety-title">
              Keselamatan dalam Kegiatan Arung Jeram
            </h2>
            <p>
              Setiap kegiatan pengarungan sungai harus dilakukan dengan
              memperhatikan kondisi lingkungan, kesiapan peserta, penggunaan
              perlengkapan keselamatan yang sesuai, serta pendampingan
              instruktur atau pemandu yang kompeten.
            </p>
            <p>
              Keselamatan bukan sekadar bagian dari persiapan, tetapi merupakan
              tanggung jawab seluruh anggota tim.
            </p>
          </Reveal>

          <Reveal
            className="rafting-safety__content"
            delay={0.12}
            reduceMotion={reduceMotion}
          >
            <ol className="rafting-safety__list">
              {safetyPrinciples.map((principle, index) => (
                <li key={principle}>
                  <span>0{index + 1}</span>
                  <p>{principle}</p>
                </li>
              ))}
            </ol>
            <p className="rafting-safety__disclaimer">
              Informasi ini merupakan pengenalan kesadaran keselamatan, bukan
              pengganti pelatihan, pengarahan keselamatan, atau pendampingan
              profesional.
            </p>
          </Reveal>
        </div>
      </section>

      <section
        className="rafting-values rafting-section botanical-corner-surface"
        aria-labelledby="rafting-values-title"
      >
        <BotanicalCornerDecorations />
        <div className="rafting-container rafting-values__layout">
          <Reveal className="rafting-values__heading" reduceMotion={reduceMotion}>
            <SectionMarker index="04" label="Pembelajaran" />
            <h2 id="rafting-values-title">
              Hal yang Dipelajari dari Arung Jeram
            </h2>
          </Reveal>

          <Reveal
            className="rafting-values__body"
            delay={0.12}
            reduceMotion={reduceMotion}
          >
            <div className="rafting-values__graphic" aria-hidden="true">
              <span>TEAM</span>
              <span>+</span>
              <span>FLOW</span>
            </div>
            <ol className="rafting-values__list">
              {values.map((value, index) => (
                <li key={value}>
                  <span>0{index + 1}</span>
                  <p>{value}</p>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>

      <section
        className="rafting-gallery rafting-section botanical-corner-surface"
        aria-labelledby="rafting-gallery-title"
      >
        <BotanicalCornerDecorations />
        <div className="rafting-container rafting-gallery__layout">
          <Reveal className="rafting-gallery__copy" reduceMotion={reduceMotion}>
            <SectionMarker index="05" label="Dokumentasi" />
            <h2 id="rafting-gallery-title">
              Galeri Arung Jeram
            </h2>
            <p>
              Beberapa momen pembelajaran Masa Bimbingan ORAD dalam arsip
              dokumentasi IPAMA.
            </p>
            <Link
              className="rafting-text-link ui-button ui-button--glass-surface ui-button--compact"
              to="/galeri"
            >
              Lihat Galeri <span aria-hidden="true">↗</span>
            </Link>
          </Reveal>

          <Reveal
            className="rafting-gallery__empty"
            delay={0.12}
            reduceMotion={reduceMotion}
          >
            <ImageWithSkeleton
              className="rafting-gallery__photo"
              src={raftingPaddlePracticeImage}
              alt="Peserta Masa Bimbingan ORAD berlatih gerakan dayung bersama di tepi sungai."
              loading="lazy"
              decoding="async"
              frameClassName="image-loading-frame--fill"
            />
            <div className="rafting-gallery__empty-mark" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            <div>
              <p className="rafting-gallery__status">MASA BIMBINGAN ORAD</p>
              <h3>Belajar bergerak bersama.</h3>
              <p>
                Peserta berlatih koordinasi dayung sebagai bagian dari kegiatan
                di sungai.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <section
        className="rafting-closing nature-texture nature-texture--field-map"
        aria-labelledby="rafting-closing-title"
      >
        <div className="rafting-container rafting-closing__layout">
          <Reveal className="rafting-closing__copy" reduceMotion={reduceMotion}>
            <SectionMarker index="06" label="Jelajahi IPAMA" light />
            <h2 id="rafting-closing-title">
              Kenali Divisi Lain di IPAMA
            </h2>
            <p>
              Lihat divisi lain dan informasi pendaftaran anggota IPAMA.
            </p>
          </Reveal>
          <Reveal
            className="rafting-closing__actions"
            delay={0.12}
            reduceMotion={reduceMotion}
          >
            <Link
              className="rafting-button rafting-button--outline ui-button ui-button--glass-dark"
              to="/divisi/rock-climbing"
            >
              Kenali Divisi Lain <span aria-hidden="true">↗</span>
            </Link>
            <Link
              className="rafting-button rafting-button--gold ui-button ui-button--primary"
              to="/pendaftaran"
            >
              Gabung Bersama IPAMA <span aria-hidden="true">↗</span>
            </Link>
          </Reveal>
        </div>
      </section>
    </div>
  )
}

export default RaftingPage
