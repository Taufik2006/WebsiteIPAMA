import { useEffect, useRef, useState } from 'react'
import { supabase } from '../../lib/supabase.js'

const PHOTO_TYPES = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
}

function PeriodForm({ period, onSave, onCancel, saving }) {
  const [form, setForm] = useState(() => ({
    name: period?.name ?? '',
    start_year: period?.start_year ?? new Date().getFullYear(),
    end_year: period?.end_year ?? new Date().getFullYear(),
    generation_name: period?.generation_name ?? '',
    is_active: period?.is_active ?? false,
    is_published: period?.is_published ?? false,
  }))

  function updateField(event) {
    const { name, type, checked, value } = event.target
    setForm((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    onSave({
      ...form,
      start_year: Number(form.start_year),
      end_year: Number(form.end_year),
      generation_name: form.generation_name.trim() || null,
    })
  }

  return (
    <form className="admin-organization__form" onSubmit={handleSubmit}>
      <label className="admin-organization__field">
        Nama periode
        <input
          maxLength={120}
          name="name"
          onChange={updateField}
          required
          value={form.name}
        />
      </label>
      <div className="admin-organization__field-row">
        <label className="admin-organization__field">
          Tahun awal
          <input
            min="1"
            name="start_year"
            onChange={updateField}
            required
            step="1"
            type="number"
            value={form.start_year}
          />
        </label>
        <label className="admin-organization__field">
          Tahun akhir
          <input
            min="1"
            name="end_year"
            onChange={updateField}
            required
            step="1"
            type="number"
            value={form.end_year}
          />
        </label>
      </div>
      <label className="admin-organization__field">
        Nama angkatan <span>(opsional)</span>
        <input
          maxLength={120}
          name="generation_name"
          onChange={updateField}
          value={form.generation_name}
        />
      </label>
      <label className="admin-organization__check">
        <input
          checked={form.is_published}
          name="is_published"
          onChange={updateField}
          type="checkbox"
        />
        <span>Terbitkan periode ke website</span>
      </label>
      <label className="admin-organization__check">
        <input
          checked={form.is_active}
          name="is_active"
          onChange={updateField}
          type="checkbox"
        />
        <span>Jadikan periode aktif</span>
      </label>
      <p className="admin-organization__hint">
        Hanya satu periode dapat aktif. Periode lama tidak dihapus; nonaktifkan
        dan lepaskan publikasi untuk mengarsipkannya.
      </p>
      <div className="admin-organization__form-actions">
        <button
          className="admin-login__secondary"
          disabled={saving}
          onClick={onCancel}
          type="button"
        >
          Batal
        </button>
        <button className="admin-login__submit" disabled={saving} type="submit">
          {saving ? 'Menyimpan…' : 'Simpan periode'}
        </button>
      </div>
    </form>
  )
}

function UnitForm({ periodId, unit, nextSortOrder, onSave, onCancel, saving }) {
  const [form, setForm] = useState(() => ({
    name: unit?.name ?? '',
    abbreviation: unit?.abbreviation ?? '',
    unit_type: unit?.unit_type ?? 'unit',
    description: unit?.description ?? '',
    sort_order: unit?.sort_order ?? nextSortOrder,
  }))

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    onSave({
      period_id: periodId,
      name: form.name.trim(),
      abbreviation: form.abbreviation.trim() || null,
      unit_type: form.unit_type,
      description: form.description.trim() || null,
      sort_order: Number(form.sort_order),
    })
  }

  return (
    <form className="admin-organization__form" onSubmit={handleSubmit}>
      <label className="admin-organization__field">
        Nama unit
        <input
          maxLength={120}
          name="name"
          onChange={updateField}
          required
          value={form.name}
        />
      </label>
      <div className="admin-organization__field-row">
        <label className="admin-organization__field">
          Jenis unit
          <select
            name="unit_type"
            onChange={updateField}
            value={form.unit_type}
          >
            <option value="pembina">Pembina</option>
            <option value="pengurus inti">Pengurus Inti</option>
            <option value="unit">Unit / Divisi internal</option>
          </select>
        </label>
        <label className="admin-organization__field">
          Singkatan <span>(opsional)</span>
          <input
            maxLength={40}
            name="abbreviation"
            onChange={updateField}
            value={form.abbreviation}
          />
        </label>
      </div>
      <label className="admin-organization__field">
        Deskripsi <span>(opsional)</span>
        <textarea
          maxLength={500}
          name="description"
          onChange={updateField}
          rows={3}
          value={form.description}
        />
      </label>
      <label className="admin-organization__field admin-organization__field--short">
        Urutan tampil
        <input
          min="0"
          name="sort_order"
          onChange={updateField}
          required
          step="1"
          type="number"
          value={form.sort_order}
        />
      </label>
      <div className="admin-organization__form-actions">
        <button
          className="admin-login__secondary"
          disabled={saving}
          onClick={onCancel}
          type="button"
        >
          Batal
        </button>
        <button className="admin-login__submit" disabled={saving} type="submit">
          {saving ? 'Menyimpan…' : 'Simpan unit'}
        </button>
      </div>
    </form>
  )
}

function MemberForm({
  periodId,
  member,
  units,
  defaultUnitId,
  nextSortOrder,
  onSave,
  onCancel,
  saving,
}) {
  const [form, setForm] = useState(() => ({
    unit_id: member?.unit_id ?? defaultUnitId,
    name: member?.name ?? '',
    role: member?.role ?? '',
    member_number: member?.member_number ?? '',
    photo_path: member?.photo_path ?? '',
    photo_alt: member?.photo_alt ?? '',
    sort_order: member?.sort_order ?? nextSortOrder,
  }))
  const [photoFile, setPhotoFile] = useState(null)
  const [photoPreview, setPhotoPreview] = useState(null)
  const [fileError, setFileError] = useState('')
  const [formError, setFormError] = useState('')
  const photoInputRef = useRef(null)
  const previewUrl =
    (photoPreview?.file === photoFile && photoPreview.url) ||
    (form.photo_path
      ? supabase.storage
          .from('ipama-media')
          .getPublicUrl(form.photo_path).data.publicUrl
      : '')

  useEffect(
    () => () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview.url)
    },
    [photoPreview],
  )

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  function handlePhotoChange(event) {
    const file = event.target.files?.[0]
    setFileError('')
    if (!file) return

    if (!Object.hasOwn(PHOTO_TYPES, file.type)) {
      setPhotoFile(null)
      setPhotoPreview(null)
      setFileError('Gunakan gambar JPEG, PNG, WebP, atau AVIF.')
      event.target.value = ''
      return
    }

    setPhotoFile(file)
    setPhotoPreview({ file, url: URL.createObjectURL(file) })
  }

  function handleSubmit(event) {
    event.preventDefault()
    setFormError('')

    if ((photoFile || form.photo_path) && !form.photo_alt.trim()) {
      setFormError('Teks alternatif wajib diisi jika foto digunakan.')
      return
    }

    onSave({
      ...form,
      period_id: periodId,
      name: form.name.trim(),
      role: form.role.trim(),
      member_number: form.member_number.trim() || null,
      photo_alt: form.photo_alt.trim() || null,
      sort_order: Number(form.sort_order),
      photo_file: photoFile,
    })
  }

  return (
    <form className="admin-organization__form" onSubmit={handleSubmit}>
      <label className="admin-organization__field">
        Unit organisasi
        <select
          name="unit_id"
          onChange={updateField}
          required
          value={form.unit_id}
        >
          {units.map((unit) => (
            <option key={unit.id} value={unit.id}>
              {unit.name} · {unit.unit_type}
            </option>
          ))}
        </select>
      </label>
      <div className="admin-organization__field-row">
        <label className="admin-organization__field">
          Nama anggota
          <input
            maxLength={160}
            name="name"
            onChange={updateField}
            required
            value={form.name}
          />
        </label>
        <label className="admin-organization__field">
          Jabatan
          <input
            maxLength={120}
            name="role"
            onChange={updateField}
            required
            value={form.role}
          />
        </label>
      </div>
      <div className="admin-organization__field-row">
        <label className="admin-organization__field">
          Nomor anggota <span>(opsional)</span>
          <input
            maxLength={80}
            name="member_number"
            onChange={updateField}
            value={form.member_number}
          />
        </label>
        <label className="admin-organization__field admin-organization__field--short">
          Urutan tampil
          <input
            min="0"
            name="sort_order"
            onChange={updateField}
            required
            step="1"
            type="number"
            value={form.sort_order}
          />
        </label>
      </div>
      <div className="admin-organization__photo-editor">
        <div className="admin-organization__photo-preview">
          {previewUrl ? (
            <img alt="" src={previewUrl} />
          ) : (
            <span>Belum ada foto</span>
          )}
        </div>
        <div className="admin-organization__photo-controls">
          <label className="admin-organization__file">
            Pilih foto
            <input
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={handlePhotoChange}
              ref={photoInputRef}
              type="file"
            />
          </label>
          {(photoFile || form.photo_path) && (
            <button
              className="admin-organization__text-button is-danger"
              onClick={() => {
                setPhotoFile(null)
                setPhotoPreview(null)
                if (photoInputRef.current) photoInputRef.current.value = ''
                setForm((current) => ({
                  ...current,
                  photo_path: '',
                  photo_alt: '',
                }))
                setFileError('')
              }}
              type="button"
            >
              Hapus foto
            </button>
          )}
          <p>Format: JPEG, PNG, WebP, atau AVIF.</p>
          {fileError && (
            <p className="admin-organization__inline-error" role="alert">
              {fileError}
            </p>
          )}
        </div>
      </div>
      <label className="admin-organization__field">
        Teks alternatif foto
        <input
          maxLength={250}
          name="photo_alt"
          onChange={updateField}
          value={form.photo_alt}
        />
      </label>
      {formError && (
        <p className="admin-organization__inline-error" role="alert">
          {formError}
        </p>
      )}
      <div className="admin-organization__form-actions">
        <button
          className="admin-login__secondary"
          disabled={saving}
          onClick={onCancel}
          type="button"
        >
          Batal
        </button>
        <button className="admin-login__submit" disabled={saving} type="submit">
          {saving ? 'Menyimpan…' : 'Simpan anggota'}
        </button>
      </div>
    </form>
  )
}

function OrganizationEditor({
  editor,
  periodId,
  units,
  nextSortOrder,
  onSave,
  onCancel,
  saving,
}) {
  if (!editor) return null

  const isEditing = Boolean(editor.entity)
  const editorTitle = {
    period: `${isEditing ? 'Edit' : 'Tambah'} periode`,
    unit: `${isEditing ? 'Edit' : 'Tambah'} unit organisasi`,
    member: `${isEditing ? 'Edit' : 'Tambah'} anggota`,
  }[editor.type]

  return (
    <section
      aria-labelledby="admin-organization-editor-title"
      className="admin-organization__editor"
    >
      <div className="admin-organization__section-heading">
        <div>
          <p className="admin-dashboard__eyebrow">IPAMA / Editor</p>
          <h2 id="admin-organization-editor-title">{editorTitle}</h2>
        </div>
        <button
          aria-label="Tutup editor"
          className="admin-organization__close"
          disabled={saving}
          onClick={onCancel}
          type="button"
        >
          ×
        </button>
      </div>
      {editor.type === 'period' && (
        <PeriodForm
          key={`period-${editor.entity?.id ?? 'new'}`}
          onCancel={onCancel}
          onSave={onSave}
          period={editor.entity}
          saving={saving}
        />
      )}
      {editor.type === 'unit' && (
        <UnitForm
          key={`unit-${editor.entity?.id ?? 'new'}`}
          nextSortOrder={nextSortOrder}
          onCancel={onCancel}
          onSave={onSave}
          periodId={periodId}
          saving={saving}
          unit={editor.entity}
        />
      )}
      {editor.type === 'member' && (
        <MemberForm
          defaultUnitId={editor.defaultUnitId}
          key={`member-${editor.entity?.id ?? 'new'}`}
          member={editor.entity}
          nextSortOrder={nextSortOrder}
          onCancel={onCancel}
          onSave={onSave}
          periodId={periodId}
          saving={saving}
          units={units}
        />
      )}
    </section>
  )
}

export default OrganizationEditor
