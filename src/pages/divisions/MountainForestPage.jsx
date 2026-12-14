import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import BotanicalCornerDecorations from '../../components/BotanicalCornerDecorations.jsx'
import PageContent from '../../components/PageContent.jsx'
import RoughUnderline from '../../components/RoughUnderline.jsx'
import ImageWithSkeleton from '../../components/media/ImageWithSkeleton.jsx'
import usePublishedPage from '../../hooks/usePublishedPage.js'
import mountainForestTeamImage from '../../assets/division-heroes/gunung-hutan-header.jpg'
import mountainForestTrailImage from '../../assets/documentation/gunung-hutan/mabim-gh-field-practice.webp'
import mountainForestMapImage from '../../assets/documentation/gunung-hutan/mabim-gh-navigation.webp'
import './MountainForestPage.css'

const activities = [
  {
    title: 'Pendakian Gunung',
    description:
      'Aktivitas perjalanan menuju kawasan pegunungan dengan memperhatikan persiapan, keselamatan, kondisi jalur, dan kelestarian lingkungan.',
  },
  {
    title: 'Eksplorasi Hutan',
    description:
      'Pengenalan lingkungan hutan, pengamatan kondisi alam, serta pembelajaran mengenai ekosistem dan keanekaragaman hayati.',
  },
  {
    title: 'Pendidikan Kepecintaalaman',
    description:
      'Pengembangan pengetahuan dan keterampilan dasar yang mendukung kegiatan di alam terbuka.',
  },
  {
    title: 'Navigasi Darat',
    description:
      'Pengenalan orientasi medan, pembacaan peta, dan pemahaman arah sebagai bagian dari keterampilan perjalanan.',
  },
  {
    title: 'Manajemen Perjalanan',
    description:
      'Pembelajaran mengenai perencanaan perjalanan, perlengkapan, pembagian tugas, dan pengelolaan risiko.',
  },
  {
    title: 'Konservasi Alam',
    description:
      'Membangun kepedulian terhadap kelestarian alam melalui perilaku bertanggung jawab selama berkegiatan.',
  },
]

const values = [
  'Kedisiplinan',
  'Kerja sama tim',
  'Ketahanan fisik dan mental',
  'Kepedulian lingkungan',
  'Tanggung jawab',
  'Kesadaran keselamatan',
]

function SectionMarker({ index, label, light = false }) {
  return (
    <p className={`mountain-marker${light ? ' mountain-marker--light' : ''}`}>
      <span>{index}</span>
      <span className="mountain-marker__rule" aria-hidden="true" />
      <span>{label}</span>
    </p>
  )
}

function Reveal({ children, className = '', delay = 0, reduceMotion }) {
  return (
    <motion.div
      className={`mountain-reveal ${className}`.trim()}
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.6, delay, ease: [0.2, 0.65, 0.25, 1] }}
    >
      {children}
    </motion.div>
  )
}

function MountainForestPage() {
  const { page: cmsPage } = usePublishedPage('gunung-hutan')
  const reduceMotion = useReducedMotion()

  return (
    <div className="mountain-forest">
      <section
        className="mountain-hero"
        aria-labelledby="mountain-hero-title"
      >
        <ImageWithSkeleton
          className="mountain-hero__image ipama-hero-pan-mobile"
          src={mountainForestTeamImage}
          alt="Peserta Masa Bimbingan Gunung Hutan berfoto bersama di kawasan hutan."
          fetchPriority="high"
          decoding="async"
          loading="eager"
          frameClassName="image-loading-frame--fill"
        />
        <div className="mountain-hero__shade" aria-hidden="true" />
        <div className="mountain-hero__contours" aria-hidden="true" />
        <span className="ipama-photo-glow ipama-photo-glow--hero" aria-hidden="true" />

        <div className="mountain-container mountain-hero__inner">
          <div className="mountain-hero__topline">
            <span>IPAMA</span>
          </div>

          <motion.div
            className="mountain-hero__copy"
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.2, 0.65, 0.25, 1] }}
          >
            <h1 id="mountain-hero-title">
              {cmsPage?.title || (
                <>
                  Gunung <em>Hutan</em>
                </>
              )}
            </h1>
            <p className="mountain-hero__subheading">
              Kegiatan dan pembelajaran Gunung Hutan IPAMA.
            </p>
            <p className="mountain-hero__description">
              {cmsPage?.description ||
                'Divisi Gunung Hutan menjadi ruang bagi anggota IPAMA untuk mengenal, menjelajahi, dan memahami alam melalui kegiatan pendakian, eksplorasi hutan, serta pembelajaran kepecintaalaman.'}
            </p>
          </motion.div>

          <div className="mountain-hero__foot">
            <div>
              <a
                className="mountain-hero__scroll ui-button ui-button--glass-dark ui-button--compact"
                href="#mountain-intro"
              >
                JELAJAHI HALAMAN <span aria-hidden="true">↓</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      <section
        className="mountain-intro mountain-section botanical-corner-surface"
        id="mountain-intro"
        aria-labelledby="mountain-intro-title"
      >
        <BotanicalCornerDecorations />
        <div className="mountain-container mountain-intro__grid">
          <Reveal className="mountain-intro__copy" reduceMotion={reduceMotion}>
            <SectionMarker index="01" label="Tentang Divisi" />
            <h2 id="mountain-intro-title">
              Tentang Divisi Gunung Hutan
            </h2>
            <PageContent
              page={cmsPage}
              fallback={
                <>
                  <p>
                    Gunung dan hutan merupakan ruang pembelajaran yang
                    mempertemukan manusia dengan alam secara langsung. Melalui
                    divisi ini, anggota IPAMA dapat mengembangkan pengetahuan,
                    keterampilan, kedisiplinan, dan kepedulian terhadap
                    lingkungan.
                  </p>
                  <p>
                    Setiap perjalanan bukan hanya tentang mencapai tujuan,
                    tetapi juga tentang{' '}
                    <RoughUnderline>memahami kondisi alam</RoughUnderline>,
                    menjaga keselamatan, bekerja sama, serta bertanggung jawab
                    terhadap lingkungan yang dijelajahi.
                  </p>
                </>
              }
            />
          </Reveal>

          <Reveal
            className="mountain-intro__visual"
            delay={0.12}
            reduceMotion={reduceMotion}
          >
            <figure className="mountain-photo">
              <ImageWithSkeleton
                src={mountainForestTrailImage}
                alt="Peserta Masa Bimbingan Gunung Hutan berlatih simulasi pertolongan di area hutan."
                className="mountain-photo__image"
                loading="lazy"
                decoding="async"
                frameClassName="image-loading-frame--fill"
              />
              <span className="ipama-photo-glow" aria-hidden="true" />
              <figcaption>
                <span>Latihan bersama di medan hutan</span>
              </figcaption>
            </figure>
          </Reveal>
        </div>
      </section>

      <section
        className="mountain-activities mountain-section botanical-corner-surface"
        aria-labelledby="mountain-activities-title"
      >
        <BotanicalCornerDecorations />
        <div className="mountain-container">
          <div className="mountain-activities__heading">
            <Reveal reduceMotion={reduceMotion}>
              <SectionMarker index="02" label="Kegiatan Divisi" />
              <h2 id="mountain-activities-title">Kegiatan Gunung Hutan</h2>
            </Reveal>
            <Reveal delay={0.12} reduceMotion={reduceMotion}>
              <p>
                Berbagai aktivitas dapat menjadi bagian dari proses
                pembelajaran dan pengembangan keterampilan anggota di alam
                terbuka.
              </p>
            </Reveal>
          </div>

          <ol className="mountain-activities__list">
            {activities.map((activity, index) => (
              <motion.li
                className="mountain-activity"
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
                <span className="mountain-activity__number">
                  0{index + 1}
                </span>
                <h3>{activity.title}</h3>
                <p>{activity.description}</p>
              </motion.li>
            ))}
          </ol>
          <p className="mountain-activities__note">
            Aktivitas di atas merupakan gambaran umum pembelajaran divisi,
            bukan daftar kegiatan resmi yang telah dilaksanakan IPAMA.
          </p>
        </div>
      </section>

      <section
        className="mountain-values mountain-section"
        aria-labelledby="mountain-values-title"
      >
        <div className="mountain-container mountain-values__layout">
          <Reveal className="mountain-values__heading" reduceMotion={reduceMotion}>
            <SectionMarker index="03" label="Pembelajaran" light />
            <h2 id="mountain-values-title">
              Pembelajaran di Gunung dan Hutan
            </h2>
            <p>
              Pengalaman di alam terbuka menjadi kesempatan untuk berlatih
              dengan sadar, saling mendukung, dan bertanggung jawab.
            </p>
          </Reveal>
          <ol className="mountain-values__list">
            {values.map((value, index) => (
              <motion.li
                key={value}
                initial={reduceMotion ? false : { opacity: 0, x: 14 }}
                whileInView={reduceMotion ? undefined : { opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: 0.45,
                  delay: (index % 2) * 0.08,
                  ease: [0.2, 0.65, 0.25, 1],
                }}
              >
                <span>0{index + 1}</span>
                <h3>{value}</h3>
              </motion.li>
            ))}
          </ol>
        </div>
      </section>

      <section
        className="mountain-gallery mountain-section botanical-corner-surface"
        aria-labelledby="mountain-gallery-title"
      >
        <BotanicalCornerDecorations />
        <div className="mountain-container mountain-gallery__layout">
          <Reveal className="mountain-gallery__copy" reduceMotion={reduceMotion}>
            <SectionMarker index="04" label="Dokumentasi" />
            <h2 id="mountain-gallery-title">Galeri Gunung Hutan</h2>
            <p>
              Lihat dokumentasi kegiatan Divisi Gunung Hutan IPAMA.
            </p>
            <Link
              className="mountain-text-link ui-button ui-button--glass-surface ui-button--compact"
              to="/galeri"
            >
              Lihat Galeri Lengkap <span aria-hidden="true">↗</span>
            </Link>
          </Reveal>

          <Reveal
            className="mountain-gallery__empty"
            delay={0.12}
            reduceMotion={reduceMotion}
          >
            <ImageWithSkeleton
              className="mountain-gallery__photo"
              src={mountainForestMapImage}
              alt="Peserta Masa Bimbingan Gunung Hutan mempelajari peta di lapangan."
              loading="lazy"
              decoding="async"
              frameClassName="image-loading-frame--fill"
            />
            <div className="mountain-gallery__empty-top">
              <span>ARSIP VISUAL / GUNUNG HUTAN</span>
              <span aria-hidden="true">—</span>
            </div>
            <div className="mountain-gallery__empty-mark" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            <div>
              <h3>Belajar navigasi di alam terbuka.</h3>
              <p>
                Dokumentasi kegiatan Masa Bimbingan Gunung Hutan IPAMA.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <section
        className="mountain-closing nature-texture nature-texture--contours"
        aria-labelledby="mountain-closing-title"
      >
        <div className="mountain-container mountain-closing__inner">
          <Reveal className="mountain-closing__copy" reduceMotion={reduceMotion}>
            <SectionMarker index="05" label="Peduli Lingkungan" light />
            <h2 id="mountain-closing-title">
              Menjaga Alam saat Berkegiatan
            </h2>
            <p>
              Setiap kegiatan di alam perlu dilakukan dengan kesadaran,
              tanggung jawab, dan kepedulian terhadap lingkungan.
            </p>
          </Reveal>
          <Reveal
            className="mountain-closing__actions"
            delay={0.12}
            reduceMotion={reduceMotion}
          >
            <Link
              className="mountain-button mountain-button--gold ui-button ui-button--primary"
              to="/tentang"
            >
              Tentang IPAMA <span aria-hidden="true">↗</span>
            </Link>
            <Link
              className="mountain-button mountain-button--outline ui-button ui-button--glass-dark"
              to="/divisi/rock-climbing"
            >
              Jelajahi Divisi Lain <span aria-hidden="true">↗</span>
            </Link>
          </Reveal>
        </div>
      </section>
    </div>
  )
}

export default MountainForestPage
