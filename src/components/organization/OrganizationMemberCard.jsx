import { motion } from 'motion/react'
import ImageWithSkeleton from '../media/ImageWithSkeleton.jsx'

export function OrganizationPortrait({ member, size = 'card' }) {
  return (
    <span
      aria-hidden={member?.image ? undefined : true}
      className={`organization-portrait organization-portrait--${size}`}
    >
      {member?.image ? (
        <ImageWithSkeleton
          alt={member.imageAlt ?? ''}
          className="organization-portrait__image"
          decoding="async"
          loading="lazy"
          src={member.image}
          frameClassName="image-loading-frame--fill"
        />
      ) : (
        <>
          <svg
            className="organization-portrait__figure"
            fill="none"
            viewBox="0 0 120 140"
          >
            <circle cx="60" cy="43" r="24" />
            <path d="M17 136c2-31 18-48 43-48s41 17 43 48" />
          </svg>
          <span className="organization-portrait__caption">
            Foto resmi belum tersedia
          </span>
        </>
      )}
    </span>
  )
}

function OrganizationMemberCard({
  member,
  variant = 'standard',
  index = 0,
  reduceMotion,
  onOpen,
}) {
  return (
    <motion.button
      aria-haspopup="dialog"
      aria-label={`Lihat profil ${member.name}, ${member.role}`}
      className={`organization-member-card organization-member-card--${variant}`}
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      onClick={(event) => onOpen(member, event.currentTarget)}
      transition={{
        duration: reduceMotion ? 0 : 0.48,
        delay: reduceMotion ? 0 : Math.min(index * 0.055, 0.22),
        ease: [0.2, 0.65, 0.25, 1],
      }}
      type="button"
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      whileHover={reduceMotion ? undefined : { y: -4 }}
      whileTap={reduceMotion ? undefined : { scale: 0.97 }}
      viewport={{ once: true, amount: 0.15 }}
    >
      <OrganizationPortrait member={member} />
      <span className="organization-member-card__body">
        <span className="organization-member-card__role">{member.role}</span>
        <span className="organization-member-card__name">{member.name}</span>
        {member.memberNumber && (
          <span className="organization-member-card__number">
            {member.memberNumber}
          </span>
        )}
        <span className="organization-member-card__action">
          Lihat profil <span aria-hidden="true">↗</span>
        </span>
      </span>
    </motion.button>
  )
}

export default OrganizationMemberCard
