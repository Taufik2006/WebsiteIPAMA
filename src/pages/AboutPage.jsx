import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import BotanicalCornerDecorations from '../components/BotanicalCornerDecorations.jsx'
import PageContent from '../components/PageContent.jsx'
import RoughUnderline from '../components/RoughUnderline.jsx'
import ImageWithSkeleton from '../components/media/ImageWithSkeleton.jsx'
import usePublishedPage from '../hooks/usePublishedPage.js'
import heroImage from '../assets/about-heroes/about-ipama-hero-dscf8880.jpg'
import profileImage from '../assets/documentation/open-recruitment/open-recruitment-group.webp'
import './AboutPage.css'

const missions = [
  'Membangun organisasi yang inklusif dan suportif.',
  'Menyelenggarakan pendidikan dan petualangan yang aman serta berkelanjutan.',
  'Melaksanakan pengabdian masyarakat untuk lingkungan dan kesejahteraan.',
  'Membangun kolaborasi dengan organisasi pecinta alam lainnya.',
  'Mengembangkan kepemimpinan dan manajemen organisasi.',
]

const goals = [
  'Menumbuhkan kecintaan terhadap alam dan seluruh isinya sebagai wujud kecintaan kepada Tuhan.',
  'Menjalin kerja sama dengan berbagai komponen masyarakat, kader konservasi, dan organisasi pecinta alam.',
  'Membentuk pribadi berbudi luhur, memiliki ketahanan fisik dan mental, serta pengetahuan untuk kemanusiaan.',
  'Meningkatkan pengetahuan melalui pendidikan dan pelatihan serta mengembangkan karakter dan kompetensi intelektual.',
]

const aboutHeroSequenceVariants = {
  hidden: {},
  visible: {},
}

const aboutHeroCopyVariants = {
  hidden: { opacity: 1 },
  visible: {
    opacity: 1,
    transition: { delayChildren: 0.06, staggerChildren: 0.13 },
  },
}

const aboutHeroItemVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.62, ease: [0.2, 0.65, 0.25, 1] },
  },
}

const aboutHeroHeadlineVariants = {
  hidden: { opacity: 0, y: 22 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.76, ease: [0.22, 0.61, 0.36, 1] },
  },
}

function SectionMarker({ index, label, light = false }) {
  return (
    <p className={`about-marker${light ? ' about-marker--light' : ''}`}>
      <span>{index}</span>
      <span className="about-marker__rule" aria-hidden="true" />
      <span>{label}</span>
    </p>
  )
}

function Reveal({ children, className = '', delay = 0 }) {
  const prefersReducedMotion = useReducedMotion()

  return (
    <motion.div
      className={`about-reveal ${className}`.trim()}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
      whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{ duration: 0.65, delay, ease: [0.2, 0.65, 0.25, 1] }}
    >
      {children}
    </motion.div>
  )
}

function AboutPage() {
  const { page: cmsPage } = usePublishedPage('tentang')
  const prefersReducedMotion = useReducedMotion()

  return (
    <div className="about-page">
      <section className="about-hero" aria-labelledby="about-title">
        <ImageWithSkeleton
          className="about-hero__image ipama-hero-pan-mobile"
          src={heroImage}
          alt="Anggota IPAMA berfoto bersama dalam kegiatan serah terima jabatan dan laporan pertanggungjawaban."
          fetchPriority="high"
          decoding="async"
          loading="eager"
          frameClassName="image-loading-frame--fill"
        />
        <div className="about-hero__shade" aria-hidden="true" />
        <motion.div
          className="about-hero__inner"
          variants={aboutHeroSequenceVariants}
          initial={prefersReducedMotion ? 'visible' : 'hidden'}
          whileInView={prefersReducedMotion ? undefined : 'visible'}
          viewport={{ once: true, amount: 0.15 }}
        >
          <motion.div
            className="about-hero__topline"
            variants={aboutHeroItemVariants}
          >
            <span>IPAMA</span>
            <span>STIE Gema Widya Bangsa</span>
          </motion.div>
          <motion.div
            className="about-hero__copy"
            variants={aboutHeroCopyVariants}
          >
            <motion.h1
              className="ipama-hero-title"
              id="about-title"
              variants={aboutHeroHeadlineVariants}
            >
              {cmsPage?.title || (
                <>
                  Tentang
                  <span className="ipama-hero-title__accent">IPAMA</span>
                </>
              )}
            </motion.h1>
            <motion.p
              className="about-hero__name"
              variants={aboutHeroItemVariants}
            >
              Ikatan Pecinta Alam Gema
            </motion.p>
            <motion.p
              className="about-hero__description"
              variants={aboutHeroItemVariants}
            >
              {cmsPage?.description ||
                'Organisasi mahasiswa untuk belajar mencintai alam, bertumbuh bersama, dan mengabdi dengan tanggung jawab.'}
            </motion.p>
            <motion.div
              className="about-hero__actions"
              variants={aboutHeroItemVariants}
            >
              <a
                className="about-button about-button--gold ui-button ui-button--primary"
                href="#profil-organisasi"
              >
                Kenali IPAMA <span aria-hidden="true">↓</span>
              </a>
              <Link
                className="about-text-link ui-button ui-button--glass-dark ui-button--compact"
                to="/pendaftaran"
              >
                Pendaftaran anggota <span aria-hidden="true">↗</span>
              </Link>
            </motion.div>
          </motion.div>
        </motion.div>
      </section>

      <section
        className="about-profile about-section botanical-corner-surface"
        id="profil-organisasi"
        aria-labelledby="about-profile-title"
      >
        <BotanicalCornerDecorations />
        <div className="about-section__inner about-profile__grid">
          <Reveal className="about-profile__copy">
            <SectionMarker index="01" label="PROFIL ORGANISASI" />
            <p className="about-kicker">Ikatan Pecinta Alam Gema</p>
            <h2 id="about-profile-title">Profil IPAMA</h2>
            <PageContent
              page={cmsPage}
              fallback={
                <>
                  <p>
                    IPAMA adalah organisasi mahasiswa pecinta alam dari STIE
                    Gema Widya Bangsa. Organisasi ini berorientasi pada
                    kecintaan terhadap{' '}
                    <RoughUnderline variant={1}>alam dan lingkungan</RoughUnderline>{' '}
                    serta pendidikan dan pengembangan kemampuan
                    kepecintaalaman.
                  </p>
                  <p>
                    Petualangan yang bertanggung jawab, pengabdian kepada
                    masyarakat, dan pengembangan karakter serta kepemimpinan
                    menjadi bagian dari arah IPAMA.
                  </p>
                </>
              }
            />
          </Reveal>

          <Reveal className="about-profile__visual" delay={0.12}>
            <figure className="about-photo">
              <ImageWithSkeleton
                src={profileImage}
                alt="Peserta Open Recruitment IPAMA berfoto bersama."
                loading="lazy"
                decoding="async"
                frameClassName="image-loading-frame--fill"
              />
              <figcaption>
                <span>Ruang untuk bertumbuh bersama</span>
              </figcaption>
            </figure>
          </Reveal>
        </div>
      </section>

      <section className="about-identity" aria-labelledby="about-identity-title">
        <div className="about-identity__inner">
          <Reveal className="about-identity__label">
            <SectionMarker index="02" label="IDENTITAS ORGANISASI" light />
            <p id="about-identity-title">Nama dan Semboyan IPAMA</p>
          </Reveal>
          <Reveal className="about-identity__content" delay={0.1}>
            <div className="about-identity__name">
              <span className="about-small-label">NAMA ORGANISASI</span>
              <h2>Ikatan Pecinta Alam Gema</h2>
            </div>
            <div className="about-identity__motto">
              <span className="about-small-label">SEMBOYAN</span>
              <p>
                Tangguh<span>,</span> Teguh<span>,</span>
                <br />
                <em>Tabah.</em>
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <section
        className="about-values about-section botanical-corner-surface"
        id="visi-misi"
        aria-labelledby="about-values-title"
      >
        <BotanicalCornerDecorations />
        <div className="about-section__inner">
          <Reveal className="about-values__heading">
            <SectionMarker index="03" label="ARAH ORGANISASI" />
            <h2 id="about-values-title">Visi dan misi</h2>
          </Reveal>

          <div className="about-values__grid">
            <Reveal className="about-vision">
              <span className="about-small-label">VISI</span>
              <p>
                Menjadi organisasi mahasiswa pecinta alam yang terdepan dalam
                menjaga dan melestarikan lingkungan serta menginspirasi
                generasi muda untuk mencintai alam melalui pendidikan,
                petualangan, dan pengabdian masyarakat.
              </p>
              <span className="about-vision__index" aria-hidden="true">
                IPAMA / 01
              </span>
            </Reveal>

            <div className="about-mission">
              <div className="about-mission__heading">
                <span className="about-small-label">MISI</span>
                <p>Langkah untuk mewujudkan visi bersama.</p>
              </div>
              <ol className="about-numbered-list">
                {missions.map((mission, index) => (
                  <motion.li
                    key={mission}
                    initial={
                      prefersReducedMotion ? false : { opacity: 0, x: 14 }
                    }
                    whileInView={
                      prefersReducedMotion ? undefined : { opacity: 1, x: 0 }
                    }
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.45,
                      delay: index * 0.055,
                      ease: [0.2, 0.65, 0.25, 1],
                    }}
                  >
                    <span className="about-numbered-list__index">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span>{mission}</span>
                  </motion.li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      <section
        className="about-goals about-section botanical-corner-surface"
        id="tujuan"
        aria-labelledby="about-goals-title"
      >
        <BotanicalCornerDecorations />
        <div className="about-section__inner about-goals__grid">
          <Reveal className="about-goals__heading">
            <SectionMarker index="04" label="TUJUAN ORGANISASI" />
            <h2 id="about-goals-title">Tujuan IPAMA</h2>
            <p>
              Empat tujuan yang menjadi landasan pengembangan anggota dan
              organisasi.
            </p>
          </Reveal>

          <ol className="about-numbered-list about-numbered-list--goals">
            {goals.map((goal, index) => (
              <motion.li
                key={goal}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                whileInView={
                  prefersReducedMotion ? undefined : { opacity: 1, y: 0 }
                }
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.45,
                  delay: index * 0.055,
                  ease: [0.2, 0.65, 0.25, 1],
                }}
              >
                <span className="about-numbered-list__index">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span>{goal}</span>
              </motion.li>
            ))}
          </ol>
        </div>
      </section>

      <section className="about-join" aria-labelledby="about-join-title">
        <div className="about-join__inner">
          <Reveal className="about-join__copy">
            <SectionMarker index="05" label="LANGKAH BERIKUTNYA" light />
            <h2 id="about-join-title">
              Yuk, Bergabung
              <br />
              dengan IPAMA!
            </h2>
          </Reveal>
          <Reveal className="about-join__action" delay={0.1}>
            <p>
              Pelajari informasi pendaftaran anggota melalui halaman resmi
              IPAMA.
            </p>
            <Link
              className="about-button about-button--light ui-button ui-button--primary"
              to="/pendaftaran"
            >
              Lihat pendaftaran <span aria-hidden="true">↗</span>
            </Link>
          </Reveal>
        </div>
      </section>
    </div>
  )
}

export default AboutPage
