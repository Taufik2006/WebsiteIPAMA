import { useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { Link } from 'react-router-dom'
import BotanicalCornerDecorations from '../components/BotanicalCornerDecorations.jsx'
import PageContent from '../components/PageContent.jsx'
import usePublishedPage from '../hooks/usePublishedPage.js'
import ImageWithSkeleton from '../components/media/ImageWithSkeleton.jsx'
import RoughUnderline from '../components/RoughUnderline.jsx'
import educationImage from '../assets/documentation/open-recruitment/open-recruitment-group.webp'
import conservationImage from '../assets/documentation/penanaman/penanaman-pohon-dokumentasi.webp'
import mountainImage from '../assets/documentation/gunung-hutan/mabim-gh-navigation.webp'
import climbingImage from '../assets/documentation/rock-climbing/mabim-rc-climber.webp'
import raftingImage from '../assets/documentation/arung-jeram/mabim-orad-rafting.webp'
import expeditionImage from '../assets/documentation/pradiklat/pradiklat-field-briefing.webp'
import './RegistrationPage.css'

const REGISTRATION_FORM_URL = 'https://forms.gle/M1BisgF9EPxRTaid7'

const benefits = [
  {
    number: '01',
    icon: 'learn',
    title: 'Belajar dan Berkembang',
    description:
      'Mengembangkan pengetahuan, keterampilan, dan karakter melalui pengalaman berorganisasi.',
  },
  {
    number: '02',
    icon: 'nature',
    title: 'Mengenal Alam Lebih Dekat',
    description:
      'Mengenal lingkungan sekaligus menumbuhkan kepedulian terhadap kelestarian alam.',
  },
  {
    number: '03',
    icon: 'together',
    title: 'Membangun Kebersamaan',
    description:
      'Menumbuhkan solidaritas, kerja sama, dan persaudaraan bersama anggota lain.',
  },
  {
    number: '04',
    icon: 'compass',
    title: 'Pengalaman dan Pengabdian',
    description:
      'Mendapat ruang belajar melalui petualangan dan kontribusi sosial yang bertanggung jawab.',
  },
]

const divisions = [
  {
    number: '01',
    title: 'Gunung Hutan',
    description:
      'Mengenal perjalanan di kawasan hutan dan pegunungan dengan kesiapan serta kepedulian terhadap lingkungan.',
    image: mountainImage,
    alt: 'Peserta Masa Bimbingan Gunung Hutan belajar membaca peta di lapangan.',
    credit: 'Dokumentasi IPAMA · Masa Bimbingan Gunung Hutan',
    href: '/divisi/gunung-hutan',
  },
  {
    number: '02',
    title: 'Rock Climbing',
    description:
      'Mengenal dunia panjat tebing dengan perhatian pada pembelajaran, pendampingan, dan keselamatan.',
    image: climbingImage,
    alt: 'Peserta Masa Bimbingan Rock Climbing memanjat tebing dengan perlengkapan pengaman.',
    credit: 'Dokumentasi IPAMA · Masa Bimbingan Rock Climbing',
    href: '/divisi/rock-climbing',
  },
  {
    number: '03',
    title: 'Arung Jeram',
    description:
      'Mengenal lingkungan sungai, kerja tim, dan kegiatan pengarungan yang bertanggung jawab.',
    image: raftingImage,
    alt: 'Peserta Masa Bimbingan ORAD berlatih pengarungan menggunakan perahu karet.',
    credit: 'Dokumentasi IPAMA · Masa Bimbingan ORAD',
    href: '/divisi/arung-jeram',
  },
]

const steps = [
  {
    number: '01',
    title: 'Kenali IPAMA',
    description:
      'Pelajari profil, nilai, dan informasi organisasi melalui halaman Tentang IPAMA.',
    link: { label: 'Tentang IPAMA', href: '/tentang' },
  },
  {
    number: '02',
    title: 'Isi Formulir Pendaftaran',
    description:
      'Buka Google Forms resmi IPAMA dan lengkapi informasi yang diminta di sana.',
    registration: true,
  },
  {
    number: '03',
    title: 'Ikuti Informasi Selanjutnya',
    description:
      'Setelah mengirim formulir, perhatikan informasi dan arahan dari pihak organisasi.',
  },
]

const frequentlyAskedQuestions = [
  {
    question: 'Apa itu IPAMA?',
    answer:
      'IPAMA (Ikatan Pecinta Alam Gema) adalah organisasi mahasiswa pecinta alam dari STIE Gema Widya Bangsa.',
  },
  {
    question: 'Apa saja divisi yang ada di IPAMA?',
    answer:
      'Informasi organisasi mencantumkan tiga divisi: Gunung Hutan, Rock Climbing, dan Arung Jeram.',
    divisionLinks: divisions,
  },
  {
    question: 'Bagaimana cara bergabung dengan IPAMA?',
    answer:
      'Isi formulir pendaftaran resmi melalui Google Forms. Setelah itu, ikuti informasi dan arahan dari pihak organisasi.',
    registration: true,
  },
  {
    question: 'Di mana saya bisa mendapatkan informasi pendaftaran?',
    answer:
      'Gunakan formulir resmi di bawah ini sebagai titik awal. Website belum mencantumkan kontak resmi lain yang dapat kami verifikasi.',
    registration: true,
  },
]

function RegistrationLink({ children, className }) {
  return (
    <a
      className={className}
      href={REGISTRATION_FORM_URL}
      rel="noopener noreferrer"
      target="_blank"
    >
      {children}
    </a>
  )
}

function BenefitIcon({ name }) {
  const iconContent = {
    learn: (
      <>
        <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z" />
        <path d="M4 5.5v16M8 7h8M8 11h7" />
      </>
    ),
    nature: (
      <>
        <path d="M20.5 3.5c-8.6.1-14 3.7-14 9.3A5.7 5.7 0 0 0 12.2 18c5.1 0 8.1-5.8 8.3-14.5Z" />
        <path d="M3.5 21c3.4-5.2 7.2-8.3 13-11.2" />
      </>
    ),
    together: (
      <>
        <circle cx="9" cy="8" r="3" />
        <circle cx="17" cy="9" r="2.5" />
        <path d="M3.5 20a5.5 5.5 0 0 1 11 0M14 15.5a4.8 4.8 0 0 1 6.5 4.5" />
      </>
    ),
    compass: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m15.8 8.2-2.2 5.4-5.4 2.2 2.2-5.4zM12 2v2M22 12h-2M12 22v-2M2 12h2" />
      </>
    ),
  }

  return (
    <svg
      aria-hidden="true"
      className="registration-benefit__icon"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.5"
      viewBox="0 0 24 24"
    >
      {iconContent[name]}
    </svg>
  )
}

function RegistrationPage() {
  const { page: cmsPage } = usePublishedPage('pendaftaran')
  const [openQuestion, setOpenQuestion] = useState(0)
  const reduceMotion = useReducedMotion()
  const revealTransition = reduceMotion
    ? { duration: 0 }
    : { duration: 0.48, ease: [0.2, 0.65, 0.25, 1] }

  return (
    <div className="registration-page">
      <section
        aria-labelledby="registration-hero-title"
        className="registration-hero"
      >
        <div className="registration-container registration-hero__inner">
          <motion.div
            animate={{ opacity: 1, y: 0 }}
            className="registration-hero__copy"
            initial={reduceMotion ? false : { opacity: 0, y: 22 }}
            transition={revealTransition}
          >
            <h1 id="registration-hero-title">
              {cmsPage?.title || (
                <>
                  Yuk,
                  <br />
                  <em>Bergabung</em>
                  <br />
                  dengan IPAMA!
                </>
              )}
            </h1>
            <p className="registration-hero__description">
              {cmsPage?.description ||
                'Bukan sekadar tentang perjalanan ke alam bebas, tetapi juga tentang proses belajar, membangun keberanian, mempererat persaudaraan, dan tumbuh bersama.'}
            </p>
            <div className="registration-hero__actions">
              <RegistrationLink className="registration-button registration-button--gold ui-button ui-button--primary">
                Daftar Sekarang <span aria-hidden="true">↗</span>
              </RegistrationLink>
              <Link
                className="registration-button registration-button--outline ui-button ui-button--glass-dark"
                to="/tentang"
              >
                Kenali IPAMA <span aria-hidden="true">→</span>
              </Link>
            </div>
          </motion.div>

          <motion.figure
            animate={{ opacity: 1, clipPath: 'inset(0 0 0 0)' }}
            className="registration-hero__visual"
            initial={
              reduceMotion
                ? false
                : { opacity: 0, clipPath: 'inset(0 0 8% 8%)' }
            }
            transition={{ ...revealTransition, delay: reduceMotion ? 0 : 0.12 }}
          >
            <ImageWithSkeleton
              alt="Peserta Open Recruitment IPAMA berfoto bersama."
              className="registration-hero__image ipama-hero-pan-mobile"
              decoding="async"
              fetchPriority="high"
              src={educationImage}
              loading="eager"
              frameClassName="image-loading-frame--fill"
            />
          </motion.figure>
        </div>
      </section>

      <section
        aria-labelledby="registration-benefits-title"
        className="registration-benefits nature-texture nature-texture--contours botanical-corner-surface"
      >
        <BotanicalCornerDecorations />
        <div className="registration-container registration-benefits__inner">
          <motion.figure
            className="registration-benefits__visual"
            initial={reduceMotion ? false : { opacity: 0, x: -18 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={revealTransition}
          >
            <ImageWithSkeleton
              alt="Anggota IPAMA mengikuti kegiatan Penanaman Pohon."
              className="registration-benefits__image"
              decoding="async"
              loading="lazy"
              src={conservationImage}
              frameClassName="image-loading-frame--fill"
            />
          </motion.figure>

          <div className="registration-benefits__content">
            <p className="registration-eyebrow">
              <span>01</span>
              <span aria-hidden="true" className="registration-eyebrow__rule" />
              <span>MENGAPA BERGABUNG?</span>
            </p>
            <h2 id="registration-benefits-title">
              Manfaat Bergabung dengan IPAMA
            </h2>
            <PageContent
              page={cmsPage}
              paragraphClassName="registration-benefits__intro"
              fallback={
                <p className="registration-benefits__intro">
                  Kepecintaalaman membuka ruang untuk belajar,{' '}
                  <RoughUnderline duration={740} variant={1}>
                    bekerja sama
                  </RoughUnderline>
                  , dan memberi perhatian lebih pada alam serta sesama.
                </p>
              }
            />
            <div className="registration-benefits__list">
              {benefits.map((benefit, index) => (
                <motion.article
                  className="registration-benefit"
                  initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                  key={benefit.number}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{
                    ...revealTransition,
                    delay: reduceMotion ? 0 : index * 0.07,
                  }}
                >
                  <span className="registration-benefit__number">
                    {benefit.number}
                  </span>
                  <BenefitIcon name={benefit.icon} />
                  <div>
                    <h3>{benefit.title}</h3>
                    <p>{benefit.description}</p>
                  </div>
                </motion.article>
              ))}
            </div>
            <p className="registration-benefits__footnote">
              Pengalaman yang terbentuk bergantung pada proses dan keterlibatan
              anggota; halaman ini tidak menjanjikan agenda atau program tertentu.
            </p>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="registration-divisions-title"
        className="registration-divisions"
      >
        <div className="registration-container">
          <div className="registration-divisions__heading">
            <div>
              <p className="registration-eyebrow registration-eyebrow--light">
                <span>02</span>
                <span aria-hidden="true" className="registration-eyebrow__rule" />
                <span>RUANG KEGIATAN</span>
              </p>
              <h2 id="registration-divisions-title">
                Kenali Divisi IPAMA
              </h2>
            </div>
            <p>
              Kenali bidang kepecintaalaman IPAMA melalui dokumentasi kegiatan
              Gunung Hutan, Rock Climbing, dan Arung Jeram.
            </p>
          </div>

          <div className="registration-divisions__grid">
            {divisions.map((division, index) => (
              <motion.article
                className="registration-division"
                initial={reduceMotion ? false : { opacity: 0, y: 22 }}
                key={division.number}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.16 }}
                transition={{
                  ...revealTransition,
                  delay: reduceMotion ? 0 : index * 0.08,
                }}
              >
                <div className="registration-division__media">
                  <ImageWithSkeleton
                    alt={division.alt}
                    className="registration-division__image"
                    decoding="async"
                    loading="lazy"
                    src={division.image}
                    frameClassName="image-loading-frame--fill"
                  />
                </div>
                <div className="registration-division__body">
                  <p className="registration-division__category">
                    {division.number} — IPAMA
                  </p>
                  <h3>{division.title}</h3>
                  <p>{division.description}</p>
                  <div className="registration-division__links">
                    <Link
                      className="ui-button ui-button--glass-dark ui-button--compact"
                      to={division.href}
                    >
                      Pelajari Divisi <span aria-hidden="true">↗</span>
                    </Link>
                    <span>
                      {division.credit}
                    </span>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <section
        aria-labelledby="registration-steps-title"
        className="registration-steps botanical-corner-surface"
      >
        <BotanicalCornerDecorations />
        <div className="registration-container registration-steps__inner">
          <div className="registration-steps__heading">
            <p className="registration-eyebrow">
              <span>03</span>
              <span aria-hidden="true" className="registration-eyebrow__rule" />
              <span>ALUR PENDAFTARAN</span>
            </p>
            <h2 id="registration-steps-title">
              Cara Mendaftar di IPAMA
            </h2>
            <p>
              Tidak ada tahapan tambahan yang dicantumkan di halaman ini. Ikuti
              informasi resmi dari pengurus setelah mengisi formulir.
            </p>
          </div>

          <ol className="registration-steps__list">
            {steps.map((step) => (
              <li className="registration-step" key={step.number}>
                <span className="registration-step__number">{step.number}</span>
                <div className="registration-step__content">
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                  {step.registration ? (
                    <RegistrationLink className="registration-step__link ui-button ui-button--glass-surface ui-button--compact">
                      Buka formulir resmi <span aria-hidden="true">↗</span>
                    </RegistrationLink>
                  ) : step.link ? (
                    <Link
                      className="registration-step__link ui-button ui-button--glass-surface ui-button--compact"
                      to={step.link.href}
                    >
                      {step.link.label} <span aria-hidden="true">→</span>
                    </Link>
                  ) : null}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        aria-labelledby="registration-faq-title"
        className="registration-faq botanical-corner-surface"
      >
        <BotanicalCornerDecorations />
        <div className="registration-container registration-faq__inner">
          <div className="registration-faq__heading">
            <p className="registration-eyebrow">
              <span>04</span>
              <span aria-hidden="true" className="registration-eyebrow__rule" />
              <span>FAQ</span>
            </p>
            <h2 id="registration-faq-title">
              Pertanyaan Umum
            </h2>
            <p>
              Jawaban berdasarkan informasi yang tersedia. Informasi kontak
              pengurus belum dicantumkan di website.
            </p>
          </div>

          <div className="registration-faq__list">
            {frequentlyAskedQuestions.map((item, index) => {
              const isOpen = openQuestion === index
              const answerId = `registration-faq-answer-${index}`
              const buttonId = `registration-faq-question-${index}`

              return (
                <article className="registration-faq__item" key={item.question}>
                  <h3>
                    <button
                      aria-controls={answerId}
                      aria-expanded={isOpen}
                      className="registration-faq__question ui-button ui-button--disclosure ui-button--glass-surface"
                      id={buttonId}
                      onClick={() =>
                        setOpenQuestion(isOpen ? -1 : index)
                      }
                      type="button"
                    >
                      <span className="registration-faq__number">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span>{item.question}</span>
                      <span
                        aria-hidden="true"
                        className={`registration-faq__toggle${isOpen ? ' is-open' : ''}`}
                      >
                        +
                      </span>
                    </button>
                  </h3>
                  <motion.div
                    animate={{
                      height: isOpen ? 'auto' : 0,
                      opacity: isOpen ? 1 : 0,
                    }}
                    aria-hidden={!isOpen}
                    className="registration-faq__answer"
                    id={answerId}
                    inert={!isOpen}
                    initial={false}
                    role="region"
                    aria-labelledby={buttonId}
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : { duration: 0.28, ease: [0.2, 0.65, 0.25, 1] }
                    }
                  >
                    <div className="registration-faq__answer-inner">
                      <p>{item.answer}</p>
                      {item.divisionLinks && (
                        <div className="registration-faq__division-links">
                          {item.divisionLinks.map((division) => (
                            <Link
                              className="ui-button ui-button--glass-surface ui-button--compact"
                              key={division.number}
                              to={division.href}
                            >
                              {division.title}
                            </Link>
                          ))}
                        </div>
                      )}
                      {item.registration && (
                        <RegistrationLink className="registration-faq__form-link ui-button ui-button--glass-surface ui-button--compact">
                          Buka Google Forms resmi <span aria-hidden="true">↗</span>
                        </RegistrationLink>
                      )}
                    </div>
                  </motion.div>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section
        aria-labelledby="registration-cta-title"
        className="registration-cta"
      >
        <div className="registration-container registration-cta__inner">
          <div className="registration-cta__copy">
            <p className="registration-eyebrow registration-eyebrow--light">
              <span>PENDAFTARAN ANGGOTA</span>
              <span aria-hidden="true" className="registration-eyebrow__rule" />
              <span>BERSAMA IPAMA</span>
            </p>
            <h2 id="registration-cta-title">
              Mulai Pendaftaran Anggota
            </h2>
            <p>
              Jadilah bagian dari keluarga besar IPAMA. Mari belajar, bertualang,
              dan berkontribusi bersama untuk alam dan sesama.
            </p>
            <RegistrationLink className="registration-button registration-button--gold ui-button ui-button--primary">
              Mulai Pendaftaran <span aria-hidden="true">↗</span>
            </RegistrationLink>
          </div>

          <figure className="registration-cta__visual">
            <ImageWithSkeleton
              alt="Peserta PRADIKLATSAR IPAMA mengikuti arahan di area luar ruang."
              className="registration-cta__image"
              decoding="async"
              loading="lazy"
              src={expeditionImage}
              frameClassName="image-loading-frame--fill"
            />
            <figcaption>
              <span>BERANGKAT DENGAN RASA INGIN TAHU</span>
              <span>PRADIKLATSAR IPAMA</span>
            </figcaption>
          </figure>
        </div>
      </section>
    </div>
  )
}

export default RegistrationPage
