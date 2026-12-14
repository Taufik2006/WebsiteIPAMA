import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { mapPublishedOrganization } from '../lib/organizationContent.js'

async function fetchPublishedOrganization() {
  const { data: period, error: periodError } = await supabase
    .from('organization_periods')
    .select(
      'id,name,start_year,end_year,generation_name,is_active,is_published',
    )
    .eq('is_active', true)
    .eq('is_published', true)
    .maybeSingle()

  if (periodError) throw periodError
  if (!period) return null

  const [unitsResult, membersResult] = await Promise.all([
    supabase
      .from('organization_units')
      .select('id,period_id,name,abbreviation,unit_type,description,sort_order')
      .eq('period_id', period.id)
      .order('sort_order', { ascending: true })
      .order('id', { ascending: true }),
    supabase
      .from('organization_members')
      .select(
        'id,period_id,unit_id,name,role,member_number,photo_path,photo_alt,sort_order',
      )
      .eq('period_id', period.id)
      .order('sort_order', { ascending: true })
      .order('id', { ascending: true }),
  ])

  if (unitsResult.error) throw unitsResult.error
  if (membersResult.error) throw membersResult.error

  return mapPublishedOrganization(
    period,
    unitsResult.data ?? [],
    membersResult.data ?? [],
    (path) =>
      supabase.storage.from('ipama-media').getPublicUrl(path).data.publicUrl,
  )
}

function usePublishedOrganization() {
  const [result, setResult] = useState(null)

  useEffect(() => {
    let active = true

    fetchPublishedOrganization()
      .then((organization) => {
        if (active) setResult({ organization, error: null })
      })
      .catch((error) => {
        if (active) setResult({ organization: null, error })
      })

    return () => {
      active = false
    }
  }, [])

  return {
    organization: result?.organization ?? null,
    loading: result === null,
    error: result?.error ?? null,
  }
}

export default usePublishedOrganization
