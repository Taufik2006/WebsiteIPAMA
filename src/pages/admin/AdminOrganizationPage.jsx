import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import OrganizationEditor from '../../components/admin/OrganizationEditor.jsx'
import { supabase } from '../../lib/supabase.js'
import './AdminArticles.css'
import './AdminOrganization.css'

async function fetchPeriods() {
  const { data, error } = await supabase
    .from('organization_periods')
    .select(
      'id,name,start_year,end_year,generation_name,is_active,is_published,created_at,updated_at',
    )
    .order('start_year', { ascending: false })
    .order('created_at', { ascending: false })

  if (error) throw error
  return data ?? []
}

async function fetchPeriodRecords(periodId) {
  const [unitsResult, membersResult] = await Promise.all([
    supabase
      .from('organization_units')
      .select(
        'id,period_id,name,abbreviation,unit_type,description,sort_order,created_at,updated_at',
      )
      .eq('period_id', periodId)
      .order('sort_order', { ascending: true })
      .order('id', { ascending: true }),
    supabase
      .from('organization_members')
      .select(
        'id,period_id,unit_id,name,role,member_number,photo_path,photo_alt,sort_order,created_at,updated_at',
      )
      .eq('period_id', periodId)
      .order('sort_order', { ascending: true })
      .order('id', { ascending: true }),
  ])

  if (unitsResult.error) throw unitsResult.error
  if (membersResult.error) throw membersResult.error

  return {
    units: unitsResult.data ?? [],
    members: membersResult.data ?? [],
  }
}

function formatPeriod(period) {
  return `${period.start_year}–${period.end_year}`
}

function sortByOrder(items) {
  return [...items].sort(
    (left, right) =>
      left.sort_order - right.sort_order || left.id.localeCompare(right.id),
  )
}

function AdminOrganizationPage() {
  const [periods, setPeriods] = useState([])
  const [selectedPeriodId, setSelectedPeriodId] = useState('')
  const [units, setUnits] = useState([])
  const [members, setMembers] = useState([])
  const [editor, setEditor] = useState(null)
  const [loadingPeriods, setLoadingPeriods] = useState(true)
  const [recordsPeriodId, setRecordsPeriodId] = useState('')
  const [saving, setSaving] = useState(false)
  const [busyId, setBusyId] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const selectedPeriod = periods.find(
    (period) => period.id === selectedPeriodId,
  )
  const orderedUnits = useMemo(() => sortByOrder(units), [units])
  const orderedMembers = useMemo(() => sortByOrder(members), [members])
  const membersByUnit = useMemo(() => {
    const grouped = new Map(orderedUnits.map((unit) => [unit.id, []]))
    orderedMembers.forEach((member) => {
      grouped.get(member.unit_id)?.push(member)
    })
    return grouped
  }, [orderedMembers, orderedUnits])

  const loadPeriods = useCallback(async (preferredId = '') => {
    setLoadingPeriods(true)
    setError('')

    try {
      const data = await fetchPeriods()
      setPeriods(data)
      setSelectedPeriodId((currentId) => {
        if (preferredId && data.some((period) => period.id === preferredId)) {
          return preferredId
        }
        if (currentId && data.some((period) => period.id === currentId)) {
          return currentId
        }
        return data.find((period) => period.is_active)?.id ?? data[0]?.id ?? ''
      })
      return data
    } catch (loadError) {
      setError(loadError.message || 'Periode organisasi gagal dimuat.')
      return null
    } finally {
      setLoadingPeriods(false)
    }
  }, [])

  useEffect(() => {
    let active = true

    fetchPeriods()
      .then((data) => {
        if (!active) return
        setPeriods(data)
        setSelectedPeriodId((currentId) => {
          if (currentId && data.some((period) => period.id === currentId)) {
            return currentId
          }
          return data.find((period) => period.is_active)?.id ?? data[0]?.id ?? ''
        })
        setError('')
      })
      .catch((loadError) => {
        if (active) {
          setError(loadError.message || 'Periode organisasi gagal dimuat.')
        }
      })
      .finally(() => {
        if (active) setLoadingPeriods(false)
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!selectedPeriodId) return undefined

    let active = true

    fetchPeriodRecords(selectedPeriodId)
      .then(({ units: loadedUnits, members: loadedMembers }) => {
        if (!active) return
        setUnits(loadedUnits)
        setMembers(loadedMembers)
        setRecordsPeriodId(selectedPeriodId)
      })
      .catch((loadError) => {
        if (active) {
          setUnits([])
          setMembers([])
          setRecordsPeriodId(selectedPeriodId)
          setError(loadError.message || 'Unit dan anggota gagal dimuat.')
        }
      })

    return () => {
      active = false
    }
  }, [selectedPeriodId])

  const isRecordsLoading =
    Boolean(selectedPeriodId && recordsPeriodId !== selectedPeriodId)

  function showError(message) {
    setNotice('')
    setError(message)
  }

  function updatePeriodInList(updatedPeriod) {
    setPeriods((current) =>
      current.map((period) =>
        period.id === updatedPeriod.id ? updatedPeriod : period,
      ),
    )
  }

  async function savePeriod(values) {
    setSaving(true)
    setError('')
    setNotice('')

    const editedPeriod = editor.entity
    let previousActivePeriodId = ''

    try {
      if (
        !Number.isInteger(values.start_year) ||
        !Number.isInteger(values.end_year) ||
        values.start_year < 1 ||
        values.end_year < values.start_year
      ) {
        throw new Error('Rentang tahun periode harus berupa bilangan bulat yang valid.')
      }

      if (values.is_active) {
        const { data: activePeriod, error: activeQueryError } = await supabase
          .from('organization_periods')
          .select('id')
          .eq('is_active', true)
          .maybeSingle()

        if (activeQueryError) throw activeQueryError

        if (activePeriod && activePeriod.id !== editedPeriod?.id) {
          const { error: deactivateError } = await supabase
            .from('organization_periods')
            .update({ is_active: false })
            .eq('id', activePeriod.id)
            .select('id')
            .single()

          if (deactivateError) throw deactivateError
          previousActivePeriodId = activePeriod.id
        }
      }

      const result = editedPeriod
        ? await supabase
            .from('organization_periods')
            .update(values)
            .eq('id', editedPeriod.id)
            .select(
              'id,name,start_year,end_year,generation_name,is_active,is_published,created_at,updated_at',
            )
            .single()
        : await supabase
            .from('organization_periods')
            .insert(values)
            .select(
              'id,name,start_year,end_year,generation_name,is_active,is_published,created_at,updated_at',
            )
            .single()

      if (result.error) throw result.error

      setEditor(null)
      setNotice(
        result.data.is_published
          ? 'Periode berhasil disimpan dan diterbitkan.'
          : 'Periode berhasil disimpan sebagai draft.',
      )
      await loadPeriods(result.data.id)
    } catch (saveError) {
      let message = saveError.message || 'Periode gagal disimpan.'

      if (previousActivePeriodId) {
        const { error: restoreError } = await supabase
          .from('organization_periods')
          .update({ is_active: true })
          .eq('id', previousActivePeriodId)
          .select('id')
          .single()

        if (restoreError) {
          message += ` Periode aktif sebelumnya gagal dipulihkan: ${restoreError.message}`
        }
      }

      showError(message)
    } finally {
      setSaving(false)
    }
  }

  async function updatePeriod(period, changes, successMessage) {
    setBusyId(period.id)
    setError('')
    setNotice('')

    try {
      const { data, error: updateError } = await supabase
        .from('organization_periods')
        .update(changes)
        .eq('id', period.id)
        .select(
          'id,name,start_year,end_year,generation_name,is_active,is_published,created_at,updated_at',
        )
        .single()

      if (updateError) throw updateError
      updatePeriodInList(data)
      setNotice(successMessage)
    } catch (updateError) {
      showError(updateError.message || 'Periode gagal diperbarui.')
    } finally {
      setBusyId('')
    }
  }

  async function activatePeriod(period) {
    setBusyId(period.id)
    setError('')
    setNotice('')
    let previousActivePeriodId = ''

    try {
      const { data: activePeriod, error: activeQueryError } = await supabase
        .from('organization_periods')
        .select('id')
        .eq('is_active', true)
        .maybeSingle()

      if (activeQueryError) throw activeQueryError

      if (activePeriod && activePeriod.id !== period.id) {
        const { error: deactivateError } = await supabase
          .from('organization_periods')
          .update({ is_active: false })
          .eq('id', activePeriod.id)
          .select('id')
          .single()

        if (deactivateError) throw deactivateError
        previousActivePeriodId = activePeriod.id
      }

      const { data, error: activateError } = await supabase
        .from('organization_periods')
        .update({ is_active: true })
        .eq('id', period.id)
        .select(
          'id,name,start_year,end_year,generation_name,is_active,is_published,created_at,updated_at',
        )
        .single()

      if (activateError) throw activateError

      setPeriods((current) =>
        current.map((entry) => ({
          ...entry,
          is_active: entry.id === data.id,
        })),
      )
      setNotice(
        'Periode aktif berhasil diganti. Periode lama tetap tersimpan sebagai riwayat.',
      )
    } catch (activateError) {
      let message = activateError.message || 'Periode gagal diaktifkan.'
      if (previousActivePeriodId) {
        const { error: restoreError } = await supabase
          .from('organization_periods')
          .update({ is_active: true })
          .eq('id', previousActivePeriodId)
          .select('id')
          .single()

        if (restoreError) {
          message += ` Periode aktif sebelumnya gagal dipulihkan: ${restoreError.message}`
        }
      }
      showError(message)
    } finally {
      setBusyId('')
    }
  }

  async function archivePeriod(period) {
    const confirmed = window.confirm(
      `Arsipkan periode ${period.name}? Periode akan dinonaktifkan dan tidak ditampilkan ke publik, tetapi datanya tetap tersimpan.`,
    )
    if (!confirmed) return

    await updatePeriod(
      period,
      { is_active: false, is_published: false },
      'Periode diarsipkan dan tetap tersimpan sebagai riwayat.',
    )
  }

  async function saveUnit(values) {
    setSaving(true)
    setError('')
    setNotice('')

    try {
      if (!Number.isInteger(values.sort_order) || values.sort_order < 0) {
        throw new Error('Urutan unit harus berupa bilangan bulat nol atau lebih.')
      }

      if (
        values.unit_type === 'pembina' &&
        units.some(
          (unit) =>
            unit.unit_type === 'pembina' && unit.id !== editor.entity?.id,
        )
      ) {
        throw new Error('Periode ini hanya dapat memiliki satu unit Pembina.')
      }

      const result = editor.entity
        ? await supabase
            .from('organization_units')
            .update(values)
            .eq('id', editor.entity.id)
            .select('*')
            .single()
        : await supabase
            .from('organization_units')
            .insert(values)
            .select('*')
            .single()

      if (result.error) throw result.error

      setUnits((current) =>
        sortByOrder([
          ...current.filter((unit) => unit.id !== result.data.id),
          result.data,
        ]),
      )
      setEditor(null)
      setNotice('Unit organisasi berhasil disimpan.')
    } catch (saveError) {
      showError(saveError.message || 'Unit organisasi gagal disimpan.')
    } finally {
      setSaving(false)
    }
  }

  async function deleteUnit(unit) {
    if (membersByUnit.get(unit.id)?.length) {
      showError('Pindahkan atau hapus anggota unit ini terlebih dahulu.')
      return
    }

    if (!window.confirm(`Hapus unit “${unit.name}”?`)) return

    setBusyId(unit.id)
    setError('')
    setNotice('')

    try {
      const { error: deleteError } = await supabase
        .from('organization_units')
        .delete()
        .eq('id', unit.id)
        .select('id')
        .single()

      if (deleteError) throw deleteError

      setUnits((current) => current.filter((entry) => entry.id !== unit.id))
      setNotice('Unit organisasi berhasil dihapus.')
    } catch (deleteError) {
      showError(
        deleteError.message ||
          'Unit tidak dapat dihapus. Pastikan unit tidak memiliki anggota.',
      )
    } finally {
      setBusyId('')
    }
  }

  async function uploadMemberPhoto(file, periodId) {
    const extension = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
      'image/avif': 'avif',
    }[file.type]
    if (!extension) {
      throw new Error('Gunakan gambar JPEG, PNG, WebP, atau AVIF.')
    }

    const path = `organization/members/${periodId}/${crypto.randomUUID()}.${extension}`
    const { data, error: uploadError } = await supabase.storage
      .from('ipama-media')
      .upload(path, file, {
        cacheControl: '3600',
        contentType: file.type,
        upsert: false,
      })

    if (uploadError) throw uploadError
    return data.path
  }

  async function removeMemberPhoto(path) {
    if (!path) return null

    const { error: removeError } = await supabase.storage
      .from('ipama-media')
      .remove([path])

    return removeError
  }

  async function saveMember(values) {
    setSaving(true)
    setError('')
    setNotice('')
    let uploadedPath = ''

    try {
      const targetUnit = units.find((unit) => unit.id === values.unit_id)
      if (!targetUnit) throw new Error('Pilih unit organisasi yang valid.')
      if (!Number.isInteger(values.sort_order) || values.sort_order < 0) {
        throw new Error('Urutan anggota harus berupa bilangan bulat nol atau lebih.')
      }
      if (
        targetUnit.unit_type === 'pembina' &&
        members.some(
          (member) =>
            member.unit_id === targetUnit.id &&
            member.id !== editor.entity?.id,
        )
      ) {
        throw new Error('Unit Pembina hanya mendukung satu anggota pada tampilan saat ini.')
      }

      let photoPath = values.photo_path || null
      if (values.photo_file) {
        uploadedPath = await uploadMemberPhoto(
          values.photo_file,
          values.period_id,
        )
        photoPath = uploadedPath
      }

      if (photoPath && !values.photo_alt) {
        throw new Error('Teks alternatif wajib diisi jika foto digunakan.')
      }

      const payload = {
        period_id: values.period_id,
        unit_id: values.unit_id,
        name: values.name,
        role: values.role,
        member_number: values.member_number,
        photo_path: photoPath,
        photo_alt: photoPath ? values.photo_alt : null,
        sort_order: values.sort_order,
      }
      const result = editor.entity
        ? await supabase
            .from('organization_members')
            .update(payload)
            .eq('id', editor.entity.id)
            .select('*')
            .single()
        : await supabase
            .from('organization_members')
            .insert(payload)
            .select('*')
            .single()

      if (result.error) throw result.error

      setMembers((current) =>
        sortByOrder([
          ...current.filter((member) => member.id !== result.data.id),
          result.data,
        ]),
      )
      setEditor(null)
      const previousPhotoPath = editor.entity?.photo_path
      if (previousPhotoPath && previousPhotoPath !== result.data.photo_path) {
        const cleanupError = await removeMemberPhoto(previousPhotoPath)
        setNotice(
          cleanupError
            ? `Data anggota tersimpan, tetapi foto lama gagal dihapus: ${cleanupError.message}`
            : 'Data anggota dan foto berhasil disimpan.',
        )
      } else {
        setNotice('Data anggota berhasil disimpan.')
      }
    } catch (saveError) {
      let message = saveError.message || 'Data anggota gagal disimpan.'
      if (uploadedPath) {
        const cleanupError = await removeMemberPhoto(uploadedPath)
        if (cleanupError) {
          message += ` Foto yang gagal tersimpan juga tidak dapat dibersihkan: ${cleanupError.message}`
        }
      }
      showError(message)
    } finally {
      setSaving(false)
    }
  }

  async function deleteMember(member) {
    if (
      !window.confirm(
        `Hapus data anggota ${member.name}? Tindakan ini tidak dapat dibatalkan.`,
      )
    ) {
      return
    }

    setBusyId(member.id)
    setError('')
    setNotice('')

    try {
      const { error: deleteError } = await supabase
        .from('organization_members')
        .delete()
        .eq('id', member.id)
        .select('id')
        .single()

      if (deleteError) throw deleteError
      setMembers((current) => current.filter((entry) => entry.id !== member.id))

      const cleanupError = await removeMemberPhoto(member.photo_path)
      setNotice(
        cleanupError
          ? `Anggota dihapus, tetapi foto gagal dihapus dari Storage: ${cleanupError.message}`
          : 'Data anggota berhasil dihapus.',
      )
    } catch (deleteError) {
      showError(deleteError.message || 'Data anggota gagal dihapus.')
    } finally {
      setBusyId('')
    }
  }

  async function retryLoading() {
    const refreshedPeriods = await loadPeriods()
    if (!refreshedPeriods) return

    const targetPeriod =
      refreshedPeriods.find((period) => period.id === selectedPeriodId) ??
      refreshedPeriods.find((period) => period.is_active) ??
      refreshedPeriods[0]

    if (!targetPeriod) {
      setUnits([])
      setMembers([])
      setRecordsPeriodId('')
      setError('')
      return
    }

    if (targetPeriod.id !== selectedPeriodId) {
      setSelectedPeriodId(targetPeriod.id)
      return
    }

    setRecordsPeriodId('')
    try {
      const { units: nextUnits, members: nextMembers } =
        await fetchPeriodRecords(targetPeriod.id)
      setUnits(nextUnits)
      setMembers(nextMembers)
      setRecordsPeriodId(targetPeriod.id)
      setError('')
    } catch (loadError) {
      setUnits([])
      setMembers([])
      setRecordsPeriodId(targetPeriod.id)
      setError(loadError.message || 'Data organisasi gagal dimuat.')
    }
  }

  const nextUnitOrder =
    orderedUnits.reduce((highest, unit) => Math.max(highest, unit.sort_order), -1) +
    1

  function nextMemberOrder(unitId) {
    return (
      orderedMembers
        .filter((member) => member.unit_id === unitId)
        .reduce((highest, member) => Math.max(highest, member.sort_order), -1) +
      1
    )
  }

  const activePeriodId = periods.find((period) => period.is_active)?.id

  return (
    <main className="admin-organization admin-dashboard__main">
      <div className="admin-articles__topline">
        <Link className="admin-articles__back" to="/admin">
          ← Ringkasan
        </Link>
        <button
          className="admin-login__submit admin-organization__add"
          onClick={() => setEditor({ type: 'period', entity: null })}
          type="button"
        >
          + Tambah periode
        </button>
      </div>

      <div className="admin-dashboard__heading">
        <div>
          <p className="admin-dashboard__eyebrow">IPAMA / Organisasi</p>
          <h1>Struktur organisasi</h1>
          <p className="admin-articles__description">
            Kelola periode, unit, dan data pengurus. Perubahan pada periode
            aktif yang diterbitkan akan langsung tampil di website.
          </p>
        </div>
      </div>

      {notice && (
        <p className="admin-articles__notice" role="status">
          {notice}
        </p>
      )}
      {error && (
        <p className="admin-articles__error" role="alert">
          {error}
          <button
            onClick={() => void retryLoading()}
            type="button"
          >
            Coba lagi
          </button>
        </p>
      )}

      <OrganizationEditor
        editor={editor}
        nextSortOrder={
          editor?.type === 'unit'
            ? nextUnitOrder
            : editor?.type === 'member'
              ? nextMemberOrder(editor.defaultUnitId ?? editor.entity?.unit_id)
              : 0
        }
        onCancel={() => setEditor(null)}
        onSave={
          editor?.type === 'period'
            ? savePeriod
            : editor?.type === 'unit'
              ? saveUnit
              : saveMember
        }
        periodId={selectedPeriodId}
        saving={saving}
        units={orderedUnits}
      />

      <section
        aria-busy={loadingPeriods}
        aria-labelledby="admin-organization-periods-title"
        className="admin-organization__panel"
      >
        <div className="admin-organization__section-heading">
          <div>
            <p className="admin-dashboard__eyebrow">Tahap 1 / Periode</p>
            <h2 id="admin-organization-periods-title">Periode kepengurusan</h2>
          </div>
        </div>

        {loadingPeriods ? (
          <p className="admin-organization__empty" aria-live="polite">
            Memuat periode…
          </p>
        ) : periods.length === 0 ? (
          <div className="admin-organization__empty">
            <h3>Belum ada periode CMS</h3>
            <p>Data struktur statis website tetap digunakan sebagai fallback.</p>
            <button
              className="admin-login__submit admin-organization__add"
              onClick={() => setEditor({ type: 'period', entity: null })}
              type="button"
            >
              + Buat periode pertama
            </button>
          </div>
        ) : (
          <div className="admin-organization__period-list">
            {periods.map((period) => (
              <article
                className={`admin-organization__period-card${period.id === selectedPeriodId ? ' is-selected' : ''}`}
                key={period.id}
              >
                <button
                  aria-pressed={period.id === selectedPeriodId}
                  className="admin-organization__period-select"
                  onClick={() => {
                    setSelectedPeriodId(period.id)
                    setEditor(null)
                    setError('')
                    setNotice('')
                  }}
                  type="button"
                >
                  <span className="admin-organization__period-title">
                    {period.name}
                  </span>
                  <span className="admin-organization__period-meta">
                    {formatPeriod(period)}
                    {period.generation_name
                      ? ` · ${period.generation_name}`
                      : ''}
                  </span>
                  <span className="admin-organization__badges">
                    <span
                      className={`admin-articles__status${period.is_published ? ' is-published' : ' is-draft'}`}
                    >
                      {period.is_published ? 'Published' : 'Draft'}
                    </span>
                    <span
                      className={`admin-organization__active-badge${period.is_active ? ' is-active' : ''}`}
                    >
                      {period.is_active ? 'Aktif' : 'Tidak aktif'}
                    </span>
                  </span>
                </button>
                <div className="admin-organization__period-actions">
                  <button
                    className="admin-articles__action"
                    disabled={busyId === period.id}
                    onClick={() =>
                      setEditor({ type: 'period', entity: period })
                    }
                    type="button"
                  >
                    Edit
                  </button>
                  {!period.is_active && (
                    <button
                      className="admin-articles__action"
                      disabled={busyId === period.id}
                      onClick={() => void activatePeriod(period)}
                      type="button"
                    >
                      Jadikan aktif
                    </button>
                  )}
                  <button
                    className="admin-articles__action"
                    disabled={busyId === period.id}
                    onClick={() =>
                      void updatePeriod(
                        period,
                        { is_published: !period.is_published },
                        period.is_published
                          ? 'Periode disimpan sebagai draft.'
                          : 'Periode berhasil diterbitkan.',
                      )
                    }
                    type="button"
                  >
                    {period.is_published ? 'Jadikan draft' : 'Terbitkan'}
                  </button>
                  <button
                    className="admin-articles__action is-danger"
                    disabled={busyId === period.id}
                    onClick={() => void archivePeriod(period)}
                    type="button"
                  >
                    Arsipkan
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
        <p className="admin-organization__hint">
          Riwayat periode tetap tersimpan. Policy database tidak memberikan
          hak hapus untuk periode; gunakan Arsipkan untuk menyembunyikannya dari
          pengunjung.
        </p>
      </section>

      {selectedPeriod && (
        <>
          <div className="admin-organization__selected-summary">
            <div>
              <p className="admin-dashboard__eyebrow">
                {formatPeriod(selectedPeriod)}
                {selectedPeriod.generation_name
                  ? ` / ${selectedPeriod.generation_name}`
                  : ''}
              </p>
              <h2>{selectedPeriod.name}</h2>
            </div>
            {selectedPeriod.is_active && selectedPeriod.is_published && (
              <p className="admin-organization__live-note">
                Perubahan pada periode ini langsung tampil di website.
              </p>
            )}
          </div>

          <section
              aria-busy={isRecordsLoading}
            aria-labelledby="admin-organization-units-title"
            className="admin-organization__panel"
          >
            <div className="admin-organization__section-heading">
              <div>
                <p className="admin-dashboard__eyebrow">Tahap 2 / Unit</p>
                <h2 id="admin-organization-units-title">Unit organisasi</h2>
              </div>
              <button
                className="admin-login__submit admin-organization__add"
                disabled={isRecordsLoading || !selectedPeriodId}
                onClick={() => setEditor({ type: 'unit', entity: null })}
                type="button"
              >
                + Tambah unit
              </button>
            </div>
            {orderedUnits.length === 0 && !isRecordsLoading ? (
              <p className="admin-organization__empty">
                Belum ada unit pada periode ini.
              </p>
            ) : (
              <div className="admin-organization__table-wrap">
                <table className="admin-organization__table">
                  <thead>
                    <tr>
                      <th>Unit</th>
                      <th>Jenis</th>
                      <th>Anggota</th>
                      <th>Urutan</th>
                      <th><span className="visually-hidden">Aksi</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {orderedUnits.map((unit) => (
                      <tr key={unit.id}>
                        <td data-label="Unit">
                          <span className="admin-articles__title">
                            {unit.name}
                          </span>
                          {unit.abbreviation && (
                            <span className="admin-articles__slug">
                              {unit.abbreviation}
                            </span>
                          )}
                        </td>
                        <td data-label="Jenis">{unit.unit_type}</td>
                        <td data-label="Anggota">
                          {membersByUnit.get(unit.id)?.length ?? 0}
                        </td>
                        <td data-label="Urutan">{unit.sort_order}</td>
                        <td
                          className="admin-organization__actions"
                          data-label="Aksi"
                        >
                          <button
                            className="admin-articles__action"
                            onClick={() =>
                              setEditor({ type: 'unit', entity: unit })
                            }
                            type="button"
                          >
                            Edit
                          </button>
                          <button
                            className="admin-articles__action is-danger"
                            disabled={busyId === unit.id}
                            onClick={() => void deleteUnit(unit)}
                            type="button"
                          >
                            Hapus
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section
            aria-busy={isRecordsLoading}
            aria-labelledby="admin-organization-members-title"
            className="admin-organization__panel"
          >
            <div className="admin-organization__section-heading">
              <div>
                <p className="admin-dashboard__eyebrow">Tahap 3 / Anggota</p>
                <h2 id="admin-organization-members-title">Anggota dan pengurus</h2>
              </div>
              <button
                className="admin-login__submit admin-organization__add"
                disabled={isRecordsLoading || orderedUnits.length === 0}
                onClick={() =>
                  setEditor({
                    type: 'member',
                    entity: null,
                    defaultUnitId: orderedUnits[0]?.id ?? '',
                  })
                }
                type="button"
              >
                + Tambah anggota
              </button>
            </div>
            {isRecordsLoading ? (
              <p className="admin-organization__empty" aria-live="polite">
                Memuat unit dan anggota…
              </p>
            ) : orderedMembers.length === 0 ? (
              <p className="admin-organization__empty">
                Belum ada anggota pada periode ini.
              </p>
            ) : (
              <div className="admin-organization__table-wrap">
                <table className="admin-organization__table">
                  <thead>
                    <tr>
                      <th>Anggota</th>
                      <th>Jabatan / Unit</th>
                      <th>Nomor anggota</th>
                      <th>Urutan</th>
                      <th><span className="visually-hidden">Aksi</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {orderedMembers.map((member) => {
                      const unit = units.find(
                        (entry) => entry.id === member.unit_id,
                      )
                      return (
                        <tr key={member.id}>
                          <td data-label="Anggota">
                            <span className="admin-articles__title">
                              {member.name}
                            </span>
                            <span className="admin-articles__slug">
                              {member.photo_path
                                ? 'Foto tersedia'
                                : 'Tanpa foto'}
                            </span>
                          </td>
                          <td data-label="Jabatan / Unit">
                            {member.role}
                            <span className="admin-articles__slug">
                              {unit?.name ?? 'Unit tidak ditemukan'}
                            </span>
                          </td>
                          <td data-label="Nomor anggota">
                            {member.member_number || '—'}
                          </td>
                          <td data-label="Urutan">{member.sort_order}</td>
                          <td
                            className="admin-organization__actions"
                            data-label="Aksi"
                          >
                            <button
                              className="admin-articles__action"
                              onClick={() =>
                                setEditor({
                                  type: 'member',
                                  entity: member,
                                })
                              }
                              type="button"
                            >
                              Edit
                            </button>
                            <button
                              className="admin-articles__action is-danger"
                              disabled={busyId === member.id}
                              onClick={() => void deleteMember(member)}
                              type="button"
                            >
                              {busyId === member.id
                                ? 'Menghapus…'
                                : 'Hapus'}
                            </button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
          {activePeriodId !== selectedPeriod.id && (
            <p className="admin-organization__hint">
              Periode ini belum aktif. Perubahannya belum menggantikan data
              yang tampil pada halaman publik.
            </p>
          )}
        </>
      )}

      {!loadingPeriods && periods.length === 0 && (
        <p className="admin-organization__hint">
          Buat periode terlebih dahulu sebelum menambah unit dan anggota.
        </p>
      )}
    </main>
  )
}

export default AdminOrganizationPage
