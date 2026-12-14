import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import BotanicalCornerDecorations from '../../components/BotanicalCornerDecorations.jsx'
import PageContent from '../../components/PageContent.jsx'
import usePublishedPage from '../../hooks/usePublishedPage.js'
import RoughUnderline from '../../components/RoughUnderline.jsx'
import ImageWithSkeleton from '../../components/media/ImageWithSkeleton.jsx'
import climbingTeamImage from '../../assets/division-heroes/rock-climbing-header.jpg'
import climbingPhotoImage from '../../assets/documentation/rock-climbing/mabim-rc-climber.webp'
import climbingGalleryImage from '../../assets/documentation/rock-climbing/mabim-rc-20250517-102527.webp'
import './RockClimbingPage.css'

const activities = [
  {
    title: 'Pengenalan Panjat Tebing',
    description:
      'Memahami dasar-dasar aktivitas panjat tebing, lingkungan pemanjatan, dan prinsip keselamatan.',
  },
  {
    title: 'Teknik Dasar Pemanjatan',
    description:
      'Mengenal teknik gerakan, keseimbangan tubuh, penggunaan pijakan, dan pengaturan posisi saat memanjat.',
  },
  {
    title: 'Pengenalan Peralatan',
    description:
      'Mempelajari fungsi dan penggunaan peralatan panjat tebing yang sesuai dengan kegiatan serta standar keselamatan.',
  },
  {
    title: 'Belaying dan Sistem Pengamanan',
    description:
      'Mengenal prinsip dasar pengamanan pemanjat, komunikasi, dan penggunaan sistem pengaman dengan pendampingan yang kompeten.',
  },
  {
    title: 'Latihan Fisik dan Teknik',
    description:
      'Mengembangkan kekuatan, fleksibilitas, koordinasi, dan kemampuan teknis yang mendukung kegiatan panjat tebing.',
  },
  {
    title: 'Etika dan Keselamatan',
    description:
      'Memahami tanggung jawab terhadap diri sendiri, rekan pemanjat, lingkungan, dan area pemanjatan.',
  },
]

const skills = [
  'Kekuatan fisik',
  'Keseimbangan',
  'Konsentrasi',
  'Koordinasi gerakan',
  'Keberanian yang terukur',
  'Kepercayaan terhadap rekan',
  'Disiplin',
  'Kesadaran keselamatan',
]

const safetyPrinciples = [
  'Persiapan sebelum kegiatan.',
  'Pemeriksaan kondisi peralatan.',
  'Pemahaman terhadap lingkungan pemanjatan.',
  'Komunikasi antaranggota.',
  'Pendampingan oleh orang yang kompeten.',
  'Kepatuhan terhadap prosedur keselamatan.',
]

function SectionMarker({ index, label, light = false }) {
  return (
    <p className={`climb-marker${light ? ' climb-marker--light' : ''}`}>
      <span>{index}</span>
      <span className="climb-marker__rule" aria-hidden="true" />
      <span>{label}</span>
    </p>
  )
}

function Reveal({ children, className = '', delay = 0, reduceMotion }) {
  return (
    <motion.div
      className={`climb-reveal ${className}`.trim()}
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.6, delay, ease: [0.2, 0.65, 0.25, 1] }}
    >
      {children}
    </motion.div>
  )
}

function RockClimbingPage() {
  const { page: cmsPage } = usePublishedPage('rock-climbing')
  const reduceMotion = useReducedMotion()

  return (
    <div className="rock-climbing">
      <section className="climb-hero" aria-labelledby="climb-hero-title">
        <motion.div
          initial={reduceMotion ? false : { scale: 1.045 }}
          animate={reduceMotion ? undefined : { scale: 1 }}
          style={{ position: 'absolute', inset: 0 }}
          transition={{ duration: 1.2, ease: [0.2, 0.65, 0.25, 1] }}
        >
          <ImageWithSkeleton
            className="climb-hero__image ipama-hero-pan-mobile"
            src={climbingTeamImage}
            alt="Peserta Masa Bimbingan Rock Climbing berfoto bersama di area latihan panjat."
            fetchPriority="high"
            decoding="async"
            loading="eager"
            frameClassName="image-loading-frame--fill"
          />
        </motion.div>
        <div className="climb-hero__shade" aria-hidden="true" />
        <div className="climb-hero__contours" aria-hidden="true" />
        <span className="ipama-photo-glow ipama-photo-glow--hero" aria-hidden="true" />
        <div className="climb-container climb-hero__inner">
          <div className="climb-hero__topline">
            <span>IPAMA</span>
          </div>

          <motion.div
            className="climb-hero__copy"
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
            transition={{
              duration: 0.8,
              delay: 0.1,
              ease: [0.2, 0.65, 0.25, 1],
            }}
          >
            <h1 id="climb-hero-title">
              {cmsPage?.title || (
                <>
                  <span>Rock</span>
                  <span>Climbing</span>
                </>
              )}
            </h1>
            <p className="climb-hero__subheading">
              Kegiatan panjat tebing IPAMA.
            </p>
            <p className="climb-hero__description">
              {cmsPage?.description ||
                'Rock Climbing merupakan ruang bagi anggota IPAMA untuk mengenal dan mengembangkan keterampilan panjat tebing melalui pembelajaran teknik, penguasaan peralatan, kerja sama, serta kesadaran terhadap keselamatan.'}
            </p>
          </motion.div>

          <div className="climb-hero__foot">
            <div>
              <a
                className="climb-hero__scroll ui-button ui-button--glass-dark ui-button--compact"
                href="#climb-introduction"
              >
                JELAJAHI HALAMAN <span aria-hidden="true">↓</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      <section
        className="climb-introduction climb-section botanical-corner-surface"
        id="climb-introduction"
        aria-labelledby="climb-introduction-title"
      >
        <BotanicalCornerDecorations />
        <div className="climb-container climb-introduction__layout">
          <Reveal
            className="climb-introduction__copy"
            reduceMotion={reduceMotion}
          >
            <SectionMarker index="01" label="Tentang Divisi" />
            <h2 id="climb-introduction-title">
              Tentang Divisi Rock Climbing
            </h2>
            <PageContent
              page={cmsPage}
              fallback={
                <>
                  <p>
                    Panjat tebing merupakan aktivitas yang memadukan kekuatan
                    fisik, teknik, konsentrasi, dan pengambilan keputusan.
                    Setiap gerakan membutuhkan perencanaan serta pemahaman
                    terhadap kondisi medan dan keselamatan.
                  </p>
                  <p>
                    Melalui Divisi Rock Climbing, anggota IPAMA memiliki ruang
                    untuk mempelajari keterampilan panjat tebing, membangun
                    kepercayaan diri, dan mengembangkan{' '}
                    <RoughUnderline duration={660} variant={1}>
                      kerja sama
                    </RoughUnderline>{' '}
                    dalam kegiatan di alam terbuka.
                  </p>
                </>
              }
            />
          </Reveal>

          <Reveal
            className="climb-introduction__visual"
            delay={0.12}
            reduceMotion={reduceMotion}
          >
            <figure className="climb-photo">
              <ImageWithSkeleton
                src={climbingPhotoImage}
                alt="Peserta Masa Bimbingan Rock Climbing memanjat tebing dengan tali pengaman."
                className="climb-photo__image"
                loading="lazy"
                decoding="async"
                frameClassName="image-loading-frame--fill"
              />
              <span className="ipama-photo-glow" aria-hidden="true" />
              <figcaption>
                <span>Teknik, fokus, dan kesadaran medan</span>
              </figcaption>
            </figure>
          </Reveal>
        </div>
      </section>

      <section
        className="climb-activities climb-section botanical-corner-surface"
        aria-labelledby="climb-activities-title"
      >
        <BotanicalCornerDecorations />
        <div className="climb-container">
          <div className="climb-activities__heading">
            <Reveal reduceMotion={reduceMotion}>
              <SectionMarker index="02" label="Kegiatan Divisi" />
              <h2 id="climb-activities-title">Kegiatan Rock Climbing</h2>
            </Reveal>
            <Reveal delay={0.12} reduceMotion={reduceMotion}>
              <p>
                Setiap proses dalam panjat tebing merupakan kesempatan untuk
                mengembangkan keterampilan, memahami teknik, dan membangun
                kesadaran keselamatan.
              </p>
            </Reveal>
          </div>

          <ol className="climb-activities__list">
            {activities.map((activity, index) => (
              <motion.li
                className="climb-activity"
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
                <span className="climb-activity__number">0{index + 1}</span>
                <h3>{activity.title}</h3>
                <p>{activity.description}</p>
              </motion.li>
            ))}
          </ol>
          <p className="climb-activities__note">
            Kategori ini merupakan gambaran umum pembelajaran Rock Climbing,
            bukan daftar kegiatan resmi yang telah dilaksanakan IPAMA.
          </p>
        </div>
      </section>

      <section
        className="climb-skills climb-section"
        aria-labelledby="climb-skills-title"
      >
        <div className="climb-container climb-skills__layout">
          <Reveal className="climb-skills__heading" reduceMotion={reduceMotion}>
            <SectionMarker index="03" label="Pembelajaran" light />
            <h2 id="climb-skills-title">Keterampilan Panjat Tebing</h2>
            <p>
              Panjat tebing memberi ruang untuk melatih kemampuan diri,
              kepercayaan, dan kedisiplinan. Nilai-nilai ini bukan sertifikasi
              atau klaim kompetensi resmi anggota.
            </p>
          </Reveal>

          <ol className="climb-skills__list">
            {skills.map((skill, index) => (
              <motion.li
                key={skill}
                initial={reduceMotion ? false : { opacity: 0, x: 14 }}
                whileInView={reduceMotion ? undefined : { opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.45,
                  delay: (index % 2) * 0.08,
                  ease: [0.2, 0.65, 0.25, 1],
                }}
              >
                <span>0{index + 1}</span>
                <h3>{skill}</h3>
              </motion.li>
            ))}
          </ol>
        </div>
      </section>

      <section
        className="climb-safety climb-section botanical-corner-surface"
        aria-labelledby="climb-safety-title"
      >
        <BotanicalCornerDecorations />
        <div className="climb-container climb-safety__layout">
          <Reveal className="climb-safety__heading" reduceMotion={reduceMotion}>
            <SectionMarker index="04" label="Keselamatan" />
            <p className="climb-eyebrow climb-safety__eyebrow">
              PRINSIP UMUM
            </p>
            <h2 id="climb-safety-title">Keselamatan Panjat Tebing</h2>
            <p className="climb-safety__description">
              Dalam panjat tebing, keselamatan merupakan bagian yang tidak
              terpisahkan dari setiap aktivitas. Pemahaman terhadap peralatan,
              kondisi jalur, komunikasi, dan prosedur pengamanan harus menjadi
              perhatian utama.
            </p>
          </Reveal>

          <Reveal
            className="climb-safety__content"
            delay={0.12}
            reduceMotion={reduceMotion}
          >
            <ol className="climb-safety__list">
              {safetyPrinciples.map((principle, index) => (
                <li key={principle}>
                  <span>0{index + 1}</span>
                  <p>{principle}</p>
                </li>
              ))}
            </ol>
            <p className="climb-safety__disclaimer">
              Prinsip umum ini tidak menggantikan pelatihan, pendampingan orang
              yang kompeten, atau prosedur keselamatan resmi.
            </p>
          </Reveal>
        </div>
      </section>

      <section
        className="climb-gallery climb-section"
        aria-labelledby="climb-gallery-title"
      >
        <div className="climb-container climb-gallery__layout">
          <Reveal className="climb-gallery__copy" reduceMotion={reduceMotion}>
            <SectionMarker index="05" label="Dokumentasi" light />
            <h2 id="climb-gallery-title">Galeri Rock Climbing</h2>
            <p>
              Lihat dokumentasi kegiatan Masa Bimbingan Rock Climbing IPAMA.
            </p>
            <Link
              className="climb-text-link ui-button ui-button--glass-dark ui-button--compact"
              to="/galeri"
            >
              Lihat Galeri Lengkap <span aria-hidden="true">↗</span>
            </Link>
          </Reveal>

          <Reveal
            className="climb-gallery__empty"
            delay={0.12}
            reduceMotion={reduceMotion}
          >
            <ImageWithSkeleton
              className="climb-gallery__photo"
              src={climbingGalleryImage}
              alt="Peserta Masa Bimbingan Rock Climbing berlatih di area panjat dengan perlengkapan keselamatan."
              loading="lazy"
              decoding="async"
              frameClassName="image-loading-frame--fill"
            />
            <div className="climb-gallery__empty-top">
              <span>ARSIP VISUAL / ROCK CLIMBING</span>
              <span aria-hidden="true">—</span>
            </div>
            <div className="climb-gallery__empty-mark" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            <div>
              <h3>Latihan teknik di area panjat.</h3>
              <p>
                Dokumentasi kegiatan Masa Bimbingan Rock Climbing IPAMA.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <section
        className="climb-closing nature-texture nature-texture--paper-grain"
        aria-labelledby="climb-closing-title"
      >
        <div className="climb-container climb-closing__layout">
          <Reveal className="climb-closing__copy" reduceMotion={reduceMotion}>
            <SectionMarker index="06" label="Jelajahi IPAMA" light />
            <h2 id="climb-closing-title">
              Lihat Divisi Lain di IPAMA
            </h2>
            <p>
              Di balik setiap gerakan terdapat proses belajar, keberanian,
              kedisiplinan, dan tanggung jawab. Terus berkembang, saling
              mendukung, dan tetap mengutamakan keselamatan.
            </p>
          </Reveal>
          <Reveal
            className="climb-closing__actions"
            delay={0.12}
            reduceMotion={reduceMotion}
          >
            <Link
              className="climb-button climb-button--gold ui-button ui-button--primary"
              to="/tentang"
            >
              Tentang IPAMA <span aria-hidden="true">↗</span>
            </Link>
            <Link
              className="climb-button climb-button--outline ui-button ui-button--glass-dark"
              to="/divisi/gunung-hutan"
            >
              Jelajahi Divisi Lain <span aria-hidden="true">↗</span>
            </Link>
          </Reveal>
        </div>
      </section>
    </div>
  )
}

export default RockClimbingPage
