import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  motion,
  useAnimationControls,
  useReducedMotion,
} from 'motion/react'
import BotanicalCornerDecorations from '../components/BotanicalCornerDecorations.jsx'
import PageContent from '../components/PageContent.jsx'
import RoughUnderline from '../components/RoughUnderline.jsx'
import ImageWithSkeleton from '../components/media/ImageWithSkeleton.jsx'
import usePublishedPage from '../hooks/usePublishedPage.js'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import identityImage from '../assets/home/ipama-logo-documentation.png'
import heroImage from '../assets/home/ipama-hero-group.jpg'
import mountainForestDocumentation from '../assets/documentation/gunung-hutan/mabim-gh-team.webp'
import treePlantingDocumentation from '../assets/documentation/penanaman/penanaman-pohon-home-9129.webp'
import rockClimbingDocumentation from '../assets/documentation/rock-climbing/mabim-rc-team.webp'
import raftingDocumentation from '../assets/documentation/arung-jeram/mabim-orad-rafting.webp'
import leaf01 from '../assets/home/forest-leaf-01.svg'
import leaf02 from '../assets/home/forest-leaf-02.svg'
import leaf03 from '../assets/home/forest-leaf-03.svg'
import leaf04 from '../assets/home/forest-leaf-04.svg'
import leaf05 from '../assets/home/forest-leaf-05.svg'
import leaf06 from '../assets/home/forest-leaf-06.svg'
import leaf07 from '../assets/home/forest-leaf-07.svg'
import leaf08 from '../assets/home/forest-leaf-08.svg'
import './HomePage.css'

const fallingLeafAssets = [
  { image: leaf01, left: 7, size: '2.6rem', mobileSize: '1.05rem' },
  { image: leaf02, left: 19, size: '3.2rem', mobileSize: '1.2rem' },
  { image: leaf03, left: 34, size: '2.8rem', mobileSize: '1.1rem' },
  { image: leaf04, left: 49, size: '3.5rem', mobileSize: '1.25rem' },
  { image: leaf05, left: 63, size: '2.4rem', mobileSize: '1rem' },
  { image: leaf06, left: 75, size: '2.9rem', mobileSize: '1.15rem' },
  { image: leaf07, left: 87, size: '2.5rem', mobileSize: '1.05rem' },
  { image: leaf08, left: 95, size: '3.1rem', mobileSize: '1.2rem' },
]

const leafFallEasings = [
  'cubic-bezier(0.35, 0, 0.65, 1)',
  'cubic-bezier(0.4, 0.08, 0.68, 0.96)',
  'cubic-bezier(0.32, 0.04, 0.72, 0.9)',
  'cubic-bezier(0.38, 0.12, 0.62, 0.94)',
]

function randomBetween(min, max) {
  return min + Math.random() * (max - min)
}

function createRandomPhases(count) {
  const phases = Array.from(
    { length: count },
    (_, index) => (index + Math.random()) / count,
  )

  for (let index = phases.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    const phase = phases[index]
    phases[index] = phases[swapIndex]
    phases[swapIndex] = phase
  }

  return phases
}

function createLeafFlight() {
  const direction = Math.random() < 0.5 ? -1 : 1
  const rotationStart = randomBetween(-35, 35)
  let rotation = rotationStart
  const rotations = Array.from({ length: 4 }, () => {
    rotation += direction * randomBetween(70, 150)
    return `${rotation.toFixed(1)}deg`
  })
  const sway = Array.from({ length: 4 }, () =>
    `${randomBetween(-4.5, 4.5).toFixed(1)}vw`,
  )
  const mobileSway = Array.from({ length: 4 }, () =>
    `${randomBetween(-3, 3).toFixed(1)}vw`,
  )
  const opacity = randomBetween(0.48, 0.64)

  return {
    duration: `${randomBetween(20, 33).toFixed(1)}s`,
    mobileDuration: `${randomBetween(25, 38).toFixed(1)}s`,
    sway,
    mobileSway,
    opacity: opacity.toFixed(2),
    mobileOpacity: (opacity * randomBetween(0.68, 0.76)).toFixed(2),
    easing: leafFallEasings[
      Math.floor(Math.random() * leafFallEasings.length)
    ],
    rotationStart: `${rotationStart.toFixed(1)}deg`,
    rotations,
  }
}

function getFallingLeafStyles(leaf) {
  return {
    '--leaf-size': leaf.size,
    '--leaf-mobile-size': leaf.mobileSize,
    '--leaf-duration': leaf.duration,
    '--leaf-mobile-duration': leaf.mobileDuration,
    '--leaf-delay': leaf.delay,
    '--leaf-mobile-delay': leaf.mobileDelay,
    '--leaf-opacity': leaf.opacity,
    '--leaf-mobile-opacity': leaf.mobileOpacity,
    '--leaf-easing': leaf.easing,
    '--leaf-sway-one': leaf.sway[0],
    '--leaf-sway-two': leaf.sway[1],
    '--leaf-sway-three': leaf.sway[2],
    '--leaf-sway-four': leaf.sway[3],
    '--leaf-mobile-sway-one': leaf.mobileSway[0],
    '--leaf-mobile-sway-two': leaf.mobileSway[1],
    '--leaf-mobile-sway-three': leaf.mobileSway[2],
    '--leaf-mobile-sway-four': leaf.mobileSway[3],
    '--leaf-rotation-start': leaf.rotationStart,
    '--leaf-rotation-one': leaf.rotations[0],
    '--leaf-rotation-two': leaf.rotations[1],
    '--leaf-rotation-three': leaf.rotations[2],
    '--leaf-rotation-end': leaf.rotations[3],
  }
}

function createFallingLeaves() {
  const desktopPhases = createRandomPhases(fallingLeafAssets.length)
  const mobilePhases = createRandomPhases(Math.ceil(fallingLeafAssets.length / 2))

  return fallingLeafAssets.map((leaf, index) => {
    const flight = createLeafFlight()
    const mobilePhase = mobilePhases[Math.floor(index / 2)]
    const left = Math.max(
      4,
      Math.min(94, leaf.left + randomBetween(-1.5, 1.5)),
    )

    return {
      ...leaf,
      ...flight,
      left: `${left.toFixed(1)}%`,
      delay: `${(-desktopPhases[index] * Number.parseFloat(flight.duration)).toFixed(2)}s`,
      mobileDelay: `${(-mobilePhase * Number.parseFloat(flight.mobileDuration)).toFixed(2)}s`,
    }
  })
}

function handleFallingLeafIteration(event) {
  const leaf = event.target

  if (
    !(leaf instanceof HTMLImageElement) ||
    !leaf.classList.contains('home-hero__leaf')
  ) {
    return
  }

  const flight = createLeafFlight()
  const styles = getFallingLeafStyles({
    ...flight,
    size: leaf.style.getPropertyValue('--leaf-size'),
    mobileSize: leaf.style.getPropertyValue('--leaf-mobile-size'),
    delay: `${randomBetween(0.8, 3.8).toFixed(2)}s`,
    mobileDelay: `${randomBetween(2, 5.5).toFixed(2)}s`,
  })

  leaf.style.animationName = 'none'
  Object.entries(styles).forEach(([property, value]) => {
    leaf.style.setProperty(property, value)
  })

  requestAnimationFrame(() => {
    if (leaf.isConnected) {
      leaf.style.animationName = 'home-leaf-fall'
    }
  })
}

const divisions = [
  {
    name: 'Gunung Hutan',
    index: '01',
    description: 'Jelajah gunung dan hutan',
    image: mountainForestDocumentation,
    alt: 'Peserta Masa Bimbingan Gunung Hutan berfoto bersama di kawasan hutan.',
    credit: 'Masa Bimbingan Gunung Hutan',
    to: '/divisi/gunung-hutan',
    style: 'featured',
  },
  {
    name: 'Rock Climbing',
    index: '02',
    description: 'Tebing dan pemanjatan',
    image: rockClimbingDocumentation,
    alt: 'Peserta Masa Bimbingan Rock Climbing berfoto bersama di area latihan.',
    credit: 'Masa Bimbingan Rock Climbing',
    to: '/divisi/rock-climbing',
    style: 'rock',
  },
  {
    name: 'Arung Jeram',
    index: '03',
    description: 'Sungai dan jeram',
    image: raftingDocumentation,
    alt: 'Peserta Masa Bimbingan ORAD berada di perahu karet saat latihan pengarungan.',
    credit: 'Masa Bimbingan ORAD',
    to: '/divisi/arung-jeram',
    style: 'rafting',
  },
]

const mottos = ['Tangguh', 'Teguh', 'Tabah']

function WordLine({ children, className = '', liquidGlass = false }) {
  const words = children.split(' ')

  return (
    <span className={`home-word-line ${className}`.trim()}>
      {words.map((word, index) => (
        <span className="home-word-mask" key={`${word}-${index}`}>
          <span
            className={`home-word${liquidGlass ? ' home-word--liquid-glass' : ''}`}
          >
            {word}
            {liquidGlass && (
              <>
                <span className="home-word__depth" aria-hidden="true">
                  {word}
                </span>
                <span className="home-word__edge" aria-hidden="true">
                  {word}
                </span>
              </>
            )}
          </span>
          {index < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </span>
  )
}

function SectionMarker({ index, label, light = false }) {
  return (
    <p className={`home-section-marker${light ? ' home-section-marker--light' : ''}`}>
      <span>{index}</span>
      <span className="home-section-marker__rule" aria-hidden="true" />
      <span>{label}</span>
    </p>
  )
}

function DivisionLink({ division, prefersReducedMotion }) {
  return (
    <motion.article
      className={`home-division home-division--${division.style}`}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
      whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      whileHover={prefersReducedMotion ? undefined : { y: -4 }}
      transition={{ duration: 0.55, ease: [0.2, 0.65, 0.25, 1] }}
    >
      <Link
        className="home-division__link"
        to={division.to}
        aria-label={`Jelajahi Divisi ${division.name}`}
      >
        <figure className="home-division__media">
          <ImageWithSkeleton
            className="home-division__photo home-image-reveal"
            src={division.image}
            alt={division.alt}
            loading="lazy"
            decoding="async"
            frameClassName="image-loading-frame--fill"
          />
          <span className="ipama-photo-glow" aria-hidden="true" />
        </figure>
        <div className="home-division__details">
          <div className="home-division__eyebrow">
            <span>DIVISI {division.index}</span>
            <span className="home-division__arrow" aria-hidden="true">↗</span>
          </div>
          <div>
            <p className="home-division__description">{division.description}</p>
            <h3 className="home-division__name">{division.name}</h3>
          </div>
          <span className="home-division__link-label">Jelajahi divisi</span>
        </div>
      </Link>
    </motion.article>
  )
}

function HomePage() {
  const { page: cmsPage } = usePublishedPage('home')
  const pageRef = useRef(null)
  const prefersReducedMotion = useReducedMotion()
  const [fallingLeaves] = useState(createFallingLeaves)
  const heroMainRef = useRef(null)
  const identityLogoControls = useAnimationControls()
  const identityLogoAnimationRef = useRef(false)

  async function animateIdentityLogo() {
    if (prefersReducedMotion || identityLogoAnimationRef.current) return

    identityLogoAnimationRef.current = true

    try {
      await identityLogoControls.start({
        rotate: [0, 120, 260, 360],
        scale: [1, 1.07, 0.97, 1],
        y: [0, -6, 2, 0],
        transition: {
          duration: 0.9,
          times: [0, 0.36, 0.72, 1],
          ease: [0.22, 0.65, 0.25, 1],
        },
      })
    } finally {
      identityLogoControls.set({ rotate: 0, scale: 1, y: 0 })
      identityLogoAnimationRef.current = false
    }
  }

  useEffect(() => {
    const heroMain = heroMainRef.current
    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    if (!heroMain || reduceMotion) return undefined

    const textElements = heroMain.querySelectorAll(
      '.home-hero__title .home-word, .home-hero__intro, .home-hero__actions',
    )
    const entrance = gsap.fromTo(
      textElements,
      { y: 22, autoAlpha: 0 },
      {
        y: 0,
        autoAlpha: 1,
        duration: 0.75,
        stagger: 0.075,
        delay: 0.12,
        ease: 'power3.out',
        clearProps: 'transform,opacity,visibility',
      },
    )

    return () => entrance.kill()
  }, [])

  useEffect(() => {
    const root = pageRef.current
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (!root || reduceMotion) return undefined

    const context = gsap.context(() => {
      root.querySelectorAll('.home-word-line').forEach((line) => {
        if (line.closest('.home-hero')) return

        gsap.fromTo(
          line.querySelectorAll('.home-word'),
          { yPercent: 112, autoAlpha: 0 },
          {
            yPercent: 0,
            autoAlpha: 1,
            duration: 0.95,
            stagger: 0.08,
            ease: 'power4.out',
            scrollTrigger: {
              trigger: line,
              start: 'top 88%',
              toggleActions: 'play none none reverse',
            },
          },
        )
      })

      root.querySelectorAll('[data-home-reveal]').forEach((element) => {
        gsap.fromTo(
          element,
          { y: 24, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.75,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: element,
              start: 'top 88%',
              once: true,
            },
          },
        )
      })

      root.querySelectorAll('.home-image-reveal').forEach((image) => {
        gsap.fromTo(
          image,
          { clipPath: 'inset(5% 4% 0)' },
          {
            clipPath: 'inset(0)',
            ease: 'none',
            scrollTrigger: {
              trigger: image,
              start: 'top 92%',
              end: 'top 48%',
              scrub: 0.65,
            },
          },
        )
      })
    }, root)

    const responsiveAnimations = gsap.matchMedia()
    responsiveAnimations.add('(min-width: 760px)', () => {
      const hero = root.querySelector('.home-hero')
      const imageTrack = root.querySelector('.home-hero__media')

      gsap.to(imageTrack, {
        yPercent: 4,
        scale: 1.04,
        ease: 'none',
        scrollTrigger: {
          trigger: hero,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.8,
        },
      })
    })

    const refreshFrame = window.requestAnimationFrame(() => ScrollTrigger.refresh())

    return () => {
      window.cancelAnimationFrame(refreshFrame)
      responsiveAnimations.revert()
      context.revert()
    }
  }, [])

  return (
    <div className="ipama-home" ref={pageRef}>
      <section
        className="home-hero"
        aria-labelledby="home-hero-title"
      >
        <div className="home-hero__media" aria-hidden="true">
          <ImageWithSkeleton
            className="home-hero__image ipama-hero-pan-mobile"
            src={heroImage}
            alt=""
            fetchPriority="high"
            decoding="async"
            loading="eager"
            frameClassName="image-loading-frame--fill"
          />
        </div>
        <div className="home-hero__shade" aria-hidden="true" />
        <div
          className="home-hero__leaves"
          aria-hidden="true"
          onAnimationIteration={handleFallingLeafIteration}
        >
          {fallingLeaves.map((leaf, index) => (
            <img
              alt=""
              className="home-hero__leaf"
              decoding="async"
              draggable="false"
              key={`leaf-${index}`}
              src={leaf.image}
              style={{
                '--leaf-left': leaf.left,
                ...getFallingLeafStyles(leaf),
              }}
            />
          ))}
        </div>

        <div className="home-hero__content">
          <motion.div className="home-hero__main" ref={heroMainRef}>
            <p className="home-eyebrow home-eyebrow--light home-hero__eyebrow">
              UNIT KEGIATAN MAHASISWA
            </p>
            <h1 className="home-hero__title" id="home-hero-title">
              <WordLine liquidGlass>{cmsPage?.title || 'IPAMA'}</WordLine>
            </h1>
            <p className="home-hero__subtitle">IKATAN PECINTA ALAM GEMA</p>
            <p className="home-hero__intro">
              {cmsPage?.description ||
                'Penasaran dengan IPAMA? Yuk, kenali perjalanan, kegiatan, dan cerita kami lebih dekat!'}
            </p>
            <div className="home-hero__actions">
              <Link
                className="home-button home-button--gold ui-button ui-button--primary"
                to="/tentang"
              >
                Tentang IPAMA <span aria-hidden="true">↗</span>
              </Link>
              <Link
                className="home-hero__text-link ui-button ui-button--glass-dark ui-button--compact"
                to="/pendaftaran"
              >
                Gabung bersama <span aria-hidden="true">→</span>
              </Link>
            </div>
          </motion.div>

        </div>
      </section>

      <section className="home-intro botanical-corner-surface" id="identitas" aria-labelledby="home-intro-title">
        <BotanicalCornerDecorations />
        <div className="home-section-wrap">
          <div className="home-intro__marker" data-home-reveal>
            <SectionMarker index="01" label="MENGENAL IPAMA" />
          </div>
          <div className="home-intro__layout">
            <div className="home-intro__copy" data-home-reveal>
              <p className="home-eyebrow">IKATAN PECINTA ALAM GEMA</p>
              <h2 className="home-heading" id="home-intro-title">
                <WordLine>Yuk, Kenalan</WordLine>
                <WordLine className="home-heading__serif">dengan IPAMA!</WordLine>
              </h2>
              <PageContent
                page={cmsPage}
                paragraphClassName="home-intro__description"
                fallback={
                  <p className="home-intro__description">
                    IPAMA adalah Ikatan Pecinta Alam Gema dari STIE Gema Widya
                    Bangsa. Sebuah ruang untuk mengenal alam, bertumbuh, dan
                    menumbuhkan kepedulian.
                  </p>
                }
              />
              <Link
                className="home-underlined-link ui-button ui-button--glass-surface ui-button--compact"
                to="/tentang"
              >
                Kenali organisasi <span aria-hidden="true">↗</span>
              </Link>
            </div>
            <figure className="home-intro__visual">
              <motion.button
                animate={identityLogoControls}
                aria-label="Putar logo IPAMA"
                className="home-intro__logo-button"
                initial={false}
                onClick={animateIdentityLogo}
                type="button"
              >
                <img
                  alt=""
                  className="home-intro__logo"
                  decoding="async"
                  draggable="false"
                  loading="lazy"
                  src={identityImage}
                />
              </motion.button>
            </figure>
          </div>
        </div>
      </section>

      <div className="home-expedition-flow">
        <section className="home-values" aria-labelledby="home-values-title">
          <div className="home-section-wrap">
            <div className="home-values__header">
              <SectionMarker index="02" label="SEMBOYAN" light />
              <div data-home-reveal>
                <p className="home-eyebrow home-eyebrow--light">TIGA KATA PEGANGAN</p>
                <h2 className="home-values__title" id="home-values-title">
                  Semboyan IPAMA
                </h2>
              </div>
            </div>
            <div className="home-values__list">
              {mottos.map((motto, index) => (
                <motion.div
                  className="home-value"
                  key={motto}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                  whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 0.5, delay: index * 0.08, ease: 'easeOut' }}
                >
                  <span className="home-value__index">0{index + 1}</span>
                  <span>{motto}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <section className="home-divisions" aria-labelledby="home-divisions-title">
          <div className="home-section-wrap">
            <div className="home-divisions__header">
              <SectionMarker index="03" label="JALUR JELAJAH" light />
              <div data-home-reveal>
                <p className="home-eyebrow home-eyebrow--light">TIGA DIVISI</p>
                <h2 className="home-heading home-heading--light" id="home-divisions-title">
                  <WordLine>Kenali Divisi</WordLine>
                  <WordLine className="home-heading__serif">IPAMA</WordLine>
                </h2>
              </div>
              <p className="home-divisions__intro">
                Kenali tiga divisi IPAMA dan jalur jelajahnya.
              </p>
            </div>

            <div className="home-divisions__composition">
              <DivisionLink
                division={divisions[0]}
                prefersReducedMotion={prefersReducedMotion}
              />
              <div className="home-divisions__secondary">
                {divisions.slice(1).map((division) => (
                  <DivisionLink
                    division={division}
                    key={division.index}
                    prefersReducedMotion={prefersReducedMotion}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="home-fieldnotes" aria-labelledby="home-fieldnotes-title">
          <div className="home-section-wrap home-fieldnotes__layout">
            <figure className="home-fieldnotes__visual">
              <ImageWithSkeleton
                className="home-fieldnotes__photo home-image-reveal"
                src={treePlantingDocumentation}
                alt="Anggota IPAMA berkumpul di area hutan dalam kegiatan penanaman pohon."
                loading="lazy"
                decoding="async"
                frameClassName="image-loading-frame--fill"
              />
              <span className="ipama-photo-glow" aria-hidden="true" />
            </figure>
            <div className="home-fieldnotes__copy">
              <SectionMarker index="04" label="PENANAMAN POHON" light />
              <div data-home-reveal>
                <p className="home-eyebrow home-eyebrow--light">MENJAGA KELESTARIAN ALAM</p>
                <h2 className="home-heading home-heading--light" id="home-fieldnotes-title">
                  Menanam Harapan, Merawat Masa Depan
                </h2>
                <p className="home-fieldnotes__description">
                  Bersama menanam pohon sebagai langkah nyata{' '}
                  <RoughUnderline duration={720}>menjaga lingkungan</RoughUnderline> dan merawat
                  alam untuk generasi mendatang.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>

      <section className="home-join" aria-labelledby="home-join-title">
        <div className="home-section-wrap">
          <div className="home-join__top">
            <SectionMarker index="05" label="PENDAFTARAN ANGGOTA" light />
          </div>
          <div className="home-join__body">
            <div data-home-reveal>
              <p className="home-eyebrow home-eyebrow--light">LANGKAH BERIKUTNYA</p>
              <h2 className="home-join__title" id="home-join-title">
                <WordLine>Yuk, Bergabung</WordLine>
                <WordLine className="home-join__title-emphasis">dengan IPAMA!</WordLine>
              </h2>
              <p className="home-join__description">
                Ikatan Pecinta Alam Gema · STIE Gema Widya Bangsa
              </p>
            </div>
            <Link
              className="home-button home-button--gold home-join__button ui-button ui-button--primary"
              to="/pendaftaran"
            >
              Gabung bersama <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

export default HomePage
