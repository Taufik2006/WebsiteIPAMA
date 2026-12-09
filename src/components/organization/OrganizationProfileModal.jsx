import { motion } from 'motion/react'
import { OrganizationPortrait } from './OrganizationMemberCard.jsx'

function OrganizationProfileModal({
  member,
  closeButtonRef,
  dialogRef,
  onClose,
  reduceMotion,
}) {
  if (!member) return null

  const transition = {
    duration: reduceMotion ? 0 : 0.24,
    ease: [0.2, 0.65, 0.25, 1],
  }

  return (
    <motion.div
      animate={{ opacity: 1 }}
      className="organization-profile-overlay"
      exit={{ opacity: 0 }}
      initial={reduceMotion ? false : { opacity: 0 }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      role="presentation"
      transition={transition}
    >
      <motion.section
        aria-describedby="organization-profile-note"
        aria-labelledby="organization-profile-name"
        aria-modal="true"
        className="organization-profile-dialog"
        exit={reduceMotion ? undefined : { opacity: 0, y: 10, scale: 0.985 }}
        initial={reduceMotion ? false : { opacity: 0, y: 14, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        ref={dialogRef}
        role="dialog"
        transition={transition}
      >
        <div className="organization-profile-dialog__top">
          <p>PROFIL KEPENGURUSAN IPAMA</p>
          <button
            aria-label="Tutup profil"
            className="organization-profile-dialog__close"
            onClick={onClose}
            ref={closeButtonRef}
            type="button"
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>

        <div className="organization-profile-dialog__content">
          <OrganizationPortrait member={member} size="modal" />
          <div className="organization-profile-dialog__details">
            <p className="organization-profile-dialog__role">{member.role}</p>
            <h2 id="organization-profile-name">{member.name}</h2>
            <dl>
              <div>
                <dt>Bagian</dt>
                <dd>{member.unit}</dd>
              </div>
              {member.memberNumber && (
                <div>
                  <dt>Nomor anggota</dt>
                  <dd>{member.memberNumber}</dd>
                </div>
              )}
            </dl>
            <p
              className="organization-profile-dialog__note"
              id="organization-profile-note"
            >
              {member.image
                ? 'Foto diambil dari dokumentasi kepengurusan IPAMA.'
                : 'Foto profil resmi belum tersedia.'}
            </p>
          </div>
        </div>
      </motion.section>
    </motion.div>
  )
}

export default OrganizationProfileModal
