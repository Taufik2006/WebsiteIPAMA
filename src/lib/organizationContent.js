function bySortOrder(left, right) {
  return left.sort_order - right.sort_order || left.id.localeCompare(right.id)
}

function isValidMember(member) {
  return (
    member !== null &&
    typeof member === 'object' &&
    typeof member.id === 'string' &&
    typeof member.name === 'string' &&
    member.name.trim().length > 0 &&
    typeof member.role === 'string' &&
    member.role.trim().length > 0
  )
}

function normalizeUnitAlias(value) {
  return String(value ?? '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('id')
    .replace(/\b(divisi|unit|ipama)\b/g, '')
    .replace(/[^a-z0-9]+/g, '')
}

const DIVISION_ALIASES = {
  diklat: ['Pendidikan dan Latihan', 'Pendidikan dan Pelatihan'],
  litbang: ['Penelitian dan Pengembangan'],
  kamdis: ['Keamanan dan Disiplin'],
  perlog: ['Perbekalan dan Logistik', 'Perlengkapan dan Logistik'],
  humedia: [
    'Humas dan Media',
    'Hubungan Media dan Informasi',
    'Hubungan Masyarakat dan Media',
  ],
}

function staticDivisionAliases(division) {
  const knownAliases = DIVISION_ALIASES[normalizeUnitAlias(division.shortName)] ?? []

  return new Set(
    [division.id, division.shortName, division.name, ...knownAliases]
      .map(normalizeUnitAlias)
      .filter(Boolean),
  )
}

function cmsDivisionAliases(division) {
  return [division.shortName, division.name]
    .map(normalizeUnitAlias)
    .filter(Boolean)
}

function matchesDivision(cmsDivision, staticAliases) {
  return cmsDivisionAliases(cmsDivision).some((alias) =>
    staticAliases.has(alias),
  )
}

export function mergeOrganizationByUnit(cmsOrganization, staticOrganization) {
  if (!cmsOrganization) return staticOrganization

  const consumedCmsDivisionIds = new Set()
  const mergedDivisions = staticOrganization.organizationDivisions.map(
    (staticDivision) => {
      const aliases = staticDivisionAliases(staticDivision)
      const matchingCmsDivisions =
        cmsOrganization.organizationDivisions.filter((cmsDivision) =>
          matchesDivision(cmsDivision, aliases),
        )

      matchingCmsDivisions.forEach((division) =>
        consumedCmsDivisionIds.add(division.id),
      )

      const migratedDivisions = matchingCmsDivisions.filter(
        (division) => division.members.length > 0,
      )
      if (migratedDivisions.length === 0) return staticDivision

      const primaryCmsDivision = migratedDivisions[0]
      return {
        ...staticDivision,
        ...primaryCmsDivision,
        id: staticDivision.id,
        number: staticDivision.number,
        members: migratedDivisions.flatMap((division) => division.members),
      }
    },
  )

  const newCmsDivisions = cmsOrganization.organizationDivisions.filter(
    (division) => !consumedCmsDivisionIds.has(division.id),
  )

  return {
    advisor: cmsOrganization.advisor ?? staticOrganization.advisor,
    executiveTeam:
      cmsOrganization.executiveTeam.length > 0
        ? cmsOrganization.executiveTeam
        : staticOrganization.executiveTeam,
    organizationDivisions: [...mergedDivisions, ...newCmsDivisions].map(
      (division, index) => ({
        ...division,
        number: String(index + 1).padStart(2, '0'),
      }),
    ),
  }
}

export function mapPublishedOrganization(period, units, members, getPhotoUrl) {
  if (!period?.is_active || !period?.is_published) return null
  if (!Array.isArray(units) || !Array.isArray(members)) return null

  const validUnitTypes = new Set(['pembina', 'pengurus inti', 'unit'])
  const orderedUnits = units
    .filter(
      (unit) =>
        unit !== null &&
        typeof unit === 'object' &&
        unit.period_id === period.id &&
        typeof unit.id === 'string' &&
        typeof unit.name === 'string' &&
        unit.name.trim().length > 0 &&
        validUnitTypes.has(unit.unit_type),
    )
    .sort(bySortOrder)
  const membersByUnit = new Map(
    orderedUnits.map((unit) => [
      unit.id,
      members
        .filter(
          (member) =>
            member !== null &&
            typeof member === 'object' &&
            member.unit_id === unit.id &&
            member.period_id === period.id &&
            isValidMember(member),
        )
        .sort(bySortOrder),
    ]),
  )

  const advisorUnits = orderedUnits.filter(
    (unit) => unit.unit_type === 'pembina',
  )
  const executiveUnits = orderedUnits.filter(
    (unit) => unit.unit_type === 'pengurus inti',
  )
  const divisionUnits = orderedUnits.filter((unit) => unit.unit_type === 'unit')

  function mapMember(member, unit) {
    const mappedMember = {
      id: member.id,
      name: member.name,
      role: member.role,
      unit: unit.name,
      memberNumber: member.member_number || undefined,
      imageAlt: member.photo_alt || '',
    }

    if (member.photo_path) {
      const image = getPhotoUrl(member.photo_path)
      if (image) mappedMember.image = image
    }

    return mappedMember
  }

  const advisor = advisorUnits
    .map((unit) => {
      const member = membersByUnit.get(unit.id)[0]
      return member ? mapMember(member, unit) : null
    })
    .find(Boolean) ?? null
  const executiveTeam = executiveUnits.flatMap((unit) =>
    membersByUnit.get(unit.id).map((member) => mapMember(member, unit)),
  )
  const organizationDivisions = divisionUnits.map((unit, index) => {
    const shortName = unit.abbreviation || unit.name

    return {
      id: unit.id,
      number: String(index + 1).padStart(2, '0'),
      name: unit.name,
      shortName,
      description: unit.description || '',
      members: membersByUnit.get(unit.id).map((member) => ({
        ...mapMember(member, unit),
        unit: `${unit.name} (${shortName})`,
      })),
    }
  })

  return { advisor, executiveTeam, organizationDivisions }
}
