import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import BotanicalCornerDecorations from '../components/BotanicalCornerDecorations.jsx'
import ImageWithSkeleton from '../components/media/ImageWithSkeleton.jsx'
import PageContent from '../components/PageContent.jsx'
import usePublishedPage from '../hooks/usePublishedPage.js'
import heroImage from '../assets/organization-heroes/ipama-organization-header.jpg'
import OrganizationMemberCard from '../components/organization/OrganizationMemberCard.jsx'
import OrganizationProfileModal from '../components/organization/OrganizationProfileModal.jsx'
import {
  advisor as staticAdvisor,
  executiveTeam as staticExecutiveTeam,
  organizationDivisions as staticOrganizationDivisions,
} from '../data/organizationStructure.js'
import { mergeOrganizationByUnit } from '../lib/organizationContent.js'
import usePublishedOrganization from '../hooks/usePublishedOrganization.js'
import './OrganizationPage.css'

const staticOrganization = {
  advisor: staticAdvisor,
  executiveTeam: staticExecutiveTeam,
  organizationDivisions: staticOrganizationDivisions,
}

function useCurrentOrganization() {
  const { organization, error } = usePublishedOrganization()

  useEffect(() => {
    if (error) {
      console.error('Gagal memuat struktur organisasi CMS; memakai data statis.', error)
    }
  }, [error])

  return mergeOrganizationByUnit(organization, staticOrganization)
}

function SectionMarker({ index, label, light = false }) {
  return (
    <p
      className={`organization-marker${light ? ' organization-marker--light' : ''}`}
    >
      <span>{index}</span>
      <span aria-hidden="true" className="organization-marker__rule" />
      <span>{label}</span>
    </p>
  )
}

function SectionHeading({ index, label, title, description, id }) {
  return (
    <div className="organization-section-heading">
      <SectionMarker index={index} label={label} />
      <h2 id={id}>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  )
}

function Reveal({ children, className = '', delay = 0, reduceMotion }) {
  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y: 16 }}
      transition={{
        duration: reduceMotion ? 0 : 0.55,
        delay: reduceMotion ? 0 : delay,
        ease: [0.2, 0.65, 0.25, 1],
      }}
      viewport={{ once: true, amount: 0.16 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
    >
      {children}
    </motion.div>
  )
}

function OrganizationPage() {
  const { page: cmsPage } = usePublishedPage('struktur-organisasi')
  const { advisor, executiveTeam, organizationDivisions } =
    useCurrentOrganization()
  const reduceMotion = useReducedMotion()
  const sectionLinks = [
    ...(advisor ? [{ id: 'pembina', label: 'Pembina' }] : []),
    ...(executiveTeam.length
      ? [{ id: 'pengurus-inti', label: 'Pengurus Inti' }]
      : []),
    ...organizationDivisions.map((division) => ({
      id: `divisi-${division.id}`,
      label: division.shortName,
    })),
  ]
  const [selectedMember, setSelectedMember] = useState(null)
  const closeButtonRef = useRef(null)
  const dialogRef = useRef(null)
  const openerRef = useRef(null)
  const managementMemberCount =
    executiveTeam.length +
    organizationDivisions.reduce(
      (count, division) => count + division.members.length,
      0,
    )

  const openProfile = (member, opener) => {
    openerRef.current = opener
    setSelectedMember(member)
  }

  const closeProfile = useCallback(() => {
    setSelectedMember(null)
  }, [])

  useEffect(() => {
    if (!selectedMember) return undefined

    const previousOverflow = document.body.style.overflow
    const opener = openerRef.current
    document.body.style.overflow = 'hidden'
    window.dispatchEvent(
      new CustomEvent('ipama:scroll-lock', { detail: { locked: true } }),
    )
    closeButtonRef.current?.focus()

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeProfile()
        return
      }

      if (event.key !== 'Tab' || !dialogRef.current) return

      const focusableElements = dialogRef.current.querySelectorAll(
        'button:not(:disabled), a[href], input:not(:disabled), [tabindex]:not([tabindex="-1"])',
      )
      const firstElement = focusableElements[0]
      const lastElement = focusableElements[focusableElements.length - 1]

      if (!firstElement) {
        event.preventDefault()
        dialogRef.current.focus()
      } else if (
        event.shiftKey &&
        (document.activeElement === firstElement ||
          document.activeElement === dialogRef.current)
      ) {
        event.preventDefault()
        lastElement.focus()
      } else if (
        !event.shiftKey &&
        (document.activeElement === lastElement ||
          !dialogRef.current.contains(document.activeElement))
      ) {
        event.preventDefault()
        firstElement.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
      window.dispatchEvent(
        new CustomEvent('ipama:scroll-lock', { detail: { locked: false } }),
      )
      if (opener?.isConnected) opener.focus()
    }
  }, [closeProfile, selectedMember])

  function navigateToSection(event) {
    const target = document.querySelector(event.currentTarget.getAttribute('href'))
    if (!target) return

    event.preventDefault()
    target.scrollIntoView({
      behavior: reduceMotion ? 'instant' : 'smooth',
      block: 'start',
    })
  }

  return (
    <div className="organization-page">
      <section aria-labelledby="organization-title" className="organization-hero">
        <ImageWithSkeleton
          alt="Anggota IPAMA berfoto bersama di kawasan hutan."
          className="organization-hero__image ipama-hero-pan-mobile"
          decoding="async"
          fetchPriority="high"
          loading="eager"
          src={heroImage}
          frameClassName="image-loading-frame--fill"
          frameStyle={{ zIndex: -2 }}
        />
        <div aria-hidden="true" className="organization-hero__shade" />
        <div aria-hidden="true" className="organization-hero__contours" />

        <div className="organization-container organization-hero__inner">
          <div className="organization-hero__topline">
            <span>Ikatan Pecinta Alam Gema</span>
            <span>STIE Gema Widya Bangsa</span>
          </div>

          <motion.div
            animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
            className="organization-hero__copy"
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            transition={{
              duration: reduceMotion ? 0 : 0.75,
              ease: [0.2, 0.65, 0.25, 1],
            }}
          >
            <h1 className="ipama-hero-title" id="organization-title">
              {cmsPage?.title || (
                <>
                  Struktur Kepengurusan
                  <span className="ipama-hero-title__accent">IPAMA</span>
                </>
              )}
            </h1>
            <p className="organization-hero__description">
              {cmsPage?.description ||
                'Kepengurusan IPAMA adalah tim yang mengelola, mengembangkan, dan menjaga keberlanjutan organisasi.'}
            </p>
            <PageContent
              page={cmsPage}
              paragraphClassName="organization-hero__description"
              fallback={null}
            />
          </motion.div>

          <div className="organization-hero__footer">
            <p className="organization-hero__count">
              <span>{String(managementMemberCount).padStart(2, '0')}</span>
              <span>Pengurus</span>
            </p>
          </div>
        </div>
      </section>

      <nav aria-label="Navigasi struktur organisasi" className="organization-nav botanical-corner-surface">
        <BotanicalCornerDecorations />
        <div className="organization-container organization-nav__inner">
          <span className="organization-nav__label">Jelajahi</span>
          <div className="organization-nav__links">
            {sectionLinks.map((section) => (
              <a
                className="ui-button ui-button--glass-surface ui-button--compact"
                href={`#${section.id}`}
                key={section.id}
                onClick={navigateToSection}
              >
                {section.label}
                <span aria-hidden="true">↘</span>
              </a>
            ))}
          </div>
        </div>
      </nav>

      {advisor && (
        <section
          aria-labelledby="advisor-title"
          className="organization-advisor organization-section botanical-corner-surface"
          id="pembina"
        >
          <BotanicalCornerDecorations />
          <div className="organization-container">
            <SectionHeading
              id="advisor-title"
              index="01"
              label="Pembina"
              title="Pembina IPAMA"
            />
            <Reveal className="organization-advisor__profile" reduceMotion={reduceMotion}>
              <OrganizationMemberCard
                member={advisor}
                onOpen={openProfile}
                reduceMotion={reduceMotion}
                variant="advisor"
              />
              <div className="organization-advisor__note">
                <span aria-hidden="true">01</span>
                <p>Pembina IPAMA</p>
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {executiveTeam.length > 0 && (
        <section
          aria-labelledby="executive-title"
          className="organization-executive organization-section botanical-corner-surface"
          id="pengurus-inti"
        >
          <BotanicalCornerDecorations />
          <div className="organization-container">
            <SectionHeading
              description="Susunan pengurus inti IPAMA."
              id="executive-title"
              index="02"
              label="Pengurus Inti"
              title="Kenali Pengurus Inti"
            />

            <div className="organization-executive__hierarchy">
              <Reveal className="organization-executive__leader" reduceMotion={reduceMotion}>
                <OrganizationMemberCard
                  index={0}
                  member={executiveTeam[0]}
                  onOpen={openProfile}
                  reduceMotion={reduceMotion}
                  variant="leader"
                />
              </Reveal>
              <div className="organization-executive__connector" aria-hidden="true" />
              <div className="organization-executive__support">
                {executiveTeam.slice(1).map((member, index) => (
                  <OrganizationMemberCard
                    index={index + 1}
                    key={member.id}
                    member={member}
                    onOpen={openProfile}
                    reduceMotion={reduceMotion}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      <div className="organization-divisions">
        {organizationDivisions.map((division) => (
          <section
            aria-labelledby={`division-title-${division.id}`}
            className="organization-division organization-section botanical-corner-surface"
            id={`divisi-${division.id}`}
            key={division.id}
          >
            <BotanicalCornerDecorations />
            <div className="organization-container">
              <div className="organization-division__heading nature-texture nature-texture--contours">
                <div>
                  <SectionMarker index={division.number} label="Divisi" />
                  <p className="organization-division__abbreviation">
                    {division.shortName}
                  </p>
                  <h2 id={`division-title-${division.id}`}>
                    {division.name}
                  </h2>
                </div>
                <p className="organization-division__description">
                  {division.description}
                </p>
              </div>

              <div
                className={`organization-member-grid organization-member-grid--${division.members.length}`}
              >
                {division.members.map((member, index) => (
                  <OrganizationMemberCard
                    index={index}
                    key={member.id}
                    member={{
                      ...member,
                      unit: `${division.name} (${division.shortName})`,
                    }}
                    onOpen={openProfile}
                    reduceMotion={reduceMotion}
                  />
                ))}
              </div>
            </div>
          </section>
        ))}
      </div>

      <section aria-labelledby="motto-title" className="organization-values">
        <div className="organization-container organization-values__inner">
          <div>
            <SectionMarker index="IPAMA" label="Semangat Organisasi" light />
            <h2 id="motto-title">Semboyan IPAMA</h2>
          </div>
          <p>
            Tangguh<span>,</span> Teguh<span>,</span> <em>Tabah.</em>
          </p>
        </div>
      </section>

      <section
        aria-labelledby="organization-closing-title"
        className="organization-closing"
      >
        <div className="organization-container organization-closing__inner">
          <div>
            <SectionMarker index="Lanjutkan" label="Perjalanan IPAMA" light />
            <h2 id="organization-closing-title">
              Kenali Sejarah dan Divisi IPAMA
            </h2>
          </div>
          <div className="organization-closing__actions">
            <Link
              className="organization-button organization-button--gold ui-button ui-button--primary"
              to="/sejarah"
            >
              Pelajari sejarah IPAMA <span aria-hidden="true">↗</span>
            </Link>
            <Link
              className="organization-button organization-button--outline ui-button ui-button--glass-dark"
              to="/divisi/gunung-hutan"
            >
              Kenali divisi kami <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>
      </section>

      {createPortal(
        <AnimatePresence>
          {selectedMember && (
            <OrganizationProfileModal
              closeButtonRef={closeButtonRef}
              dialogRef={dialogRef}
              key={selectedMember.id}
              member={selectedMember}
              onClose={closeProfile}
              reduceMotion={reduceMotion}
            />
          )}
        </AnimatePresence>,
        document.body,
      )}
    </div>
  )
}

export default OrganizationPage
