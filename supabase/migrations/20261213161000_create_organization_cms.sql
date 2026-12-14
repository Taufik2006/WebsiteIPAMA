BEGIN;

-- Organization CMS schema. Review-only until explicitly applied.
-- This migration creates new tables and does not modify existing tables,
-- policies, or the is_ipama_admin() function.

CREATE TABLE public.organization_periods (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  start_year integer NOT NULL,
  end_year integer NOT NULL,
  generation_name text,
  is_active boolean NOT NULL DEFAULT false,
  is_published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT organization_periods_name_not_blank
    CHECK (length(btrim(name)) > 0),
  CONSTRAINT organization_periods_generation_name_not_blank
    CHECK (
      generation_name IS NULL
      OR length(btrim(generation_name)) > 0
    ),
  CONSTRAINT organization_periods_start_year_positive
    CHECK (start_year > 0),
  CONSTRAINT organization_periods_year_range_valid
    CHECK (end_year >= start_year)
);

CREATE UNIQUE INDEX organization_periods_one_active_idx
  ON public.organization_periods (is_active)
  WHERE is_active;

CREATE TABLE public.organization_units (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  period_id uuid NOT NULL,
  name text NOT NULL,
  abbreviation text,
  unit_type text NOT NULL,
  description text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT organization_units_period_fk
    FOREIGN KEY (period_id)
    REFERENCES public.organization_periods (id)
    ON UPDATE RESTRICT
    ON DELETE RESTRICT,
  CONSTRAINT organization_units_period_id_unique
    UNIQUE (period_id, id),
  CONSTRAINT organization_units_name_not_blank
    CHECK (length(btrim(name)) > 0),
  CONSTRAINT organization_units_abbreviation_not_blank
    CHECK (abbreviation IS NULL OR length(btrim(abbreviation)) > 0),
  CONSTRAINT organization_units_type_valid
    CHECK (unit_type IN ('pembina', 'pengurus inti', 'unit')),
  CONSTRAINT organization_units_sort_order_nonnegative
    CHECK (sort_order >= 0)
);

CREATE INDEX organization_units_period_order_idx
  ON public.organization_units (period_id, sort_order, id);

CREATE TABLE public.organization_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  period_id uuid NOT NULL,
  unit_id uuid NOT NULL,
  name text NOT NULL,
  role text NOT NULL,
  member_number text,
  photo_path text,
  photo_alt text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT organization_members_period_fk
    FOREIGN KEY (period_id)
    REFERENCES public.organization_periods (id)
    ON UPDATE RESTRICT
    ON DELETE RESTRICT,
  CONSTRAINT organization_members_unit_period_fk
    FOREIGN KEY (period_id, unit_id)
    REFERENCES public.organization_units (period_id, id)
    ON UPDATE RESTRICT
    ON DELETE RESTRICT,
  CONSTRAINT organization_members_name_not_blank
    CHECK (length(btrim(name)) > 0),
  CONSTRAINT organization_members_role_not_blank
    CHECK (length(btrim(role)) > 0),
  CONSTRAINT organization_members_member_number_not_blank
    CHECK (member_number IS NULL OR length(btrim(member_number)) > 0),
  CONSTRAINT organization_members_photo_path_is_storage_path
    CHECK (
      photo_path IS NULL
      OR (
        length(btrim(photo_path)) > 0
        AND left(photo_path, 1) <> '/'
        AND photo_path !~* '^https?://'
      )
    ),
  CONSTRAINT organization_members_photo_alt_required
    CHECK (
      photo_path IS NULL
      OR (photo_alt IS NOT NULL AND length(btrim(photo_alt)) > 0)
    ),
  CONSTRAINT organization_members_sort_order_nonnegative
    CHECK (sort_order >= 0)
);

CREATE INDEX organization_members_period_unit_order_idx
  ON public.organization_members (period_id, unit_id, sort_order, id);

CREATE INDEX organization_members_period_member_number_idx
  ON public.organization_members (period_id, member_number)
  WHERE member_number IS NOT NULL;

CREATE FUNCTION public.set_organization_cms_timestamps()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = pg_catalog
AS $organization_cms_timestamps$
BEGIN
  IF TG_OP = 'UPDATE' THEN
    NEW.created_at := OLD.created_at;
  END IF;

  NEW.updated_at := pg_catalog.now();
  RETURN NEW;
END;
$organization_cms_timestamps$;

REVOKE ALL ON FUNCTION public.set_organization_cms_timestamps()
  FROM PUBLIC, anon, authenticated;

CREATE TRIGGER organization_periods_set_timestamps
  BEFORE INSERT OR UPDATE ON public.organization_periods
  FOR EACH ROW
  EXECUTE FUNCTION public.set_organization_cms_timestamps();

CREATE TRIGGER organization_units_set_timestamps
  BEFORE INSERT OR UPDATE ON public.organization_units
  FOR EACH ROW
  EXECUTE FUNCTION public.set_organization_cms_timestamps();

CREATE TRIGGER organization_members_set_timestamps
  BEFORE INSERT OR UPDATE ON public.organization_members
  FOR EACH ROW
  EXECUTE FUNCTION public.set_organization_cms_timestamps();

ALTER TABLE public.organization_periods ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organization_units ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organization_members ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE
  public.organization_periods,
  public.organization_units,
  public.organization_members
FROM PUBLIC, anon, authenticated;

GRANT SELECT ON TABLE
  public.organization_periods,
  public.organization_units,
  public.organization_members
TO anon;

GRANT SELECT, INSERT, UPDATE ON TABLE public.organization_periods
  TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public.organization_units,
  public.organization_members
TO authenticated;

CREATE POLICY organization_periods_public_read
  ON public.organization_periods
  FOR SELECT
  TO anon, authenticated
  USING (is_active AND is_published);

CREATE POLICY organization_periods_admin_read
  ON public.organization_periods
  FOR SELECT
  TO authenticated
  USING (public.is_ipama_admin());

CREATE POLICY organization_periods_admin_insert
  ON public.organization_periods
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_ipama_admin());

CREATE POLICY organization_periods_admin_update
  ON public.organization_periods
  FOR UPDATE
  TO authenticated
  USING (public.is_ipama_admin())
  WITH CHECK (public.is_ipama_admin());

CREATE POLICY organization_units_public_read
  ON public.organization_units
  FOR SELECT
  TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.organization_periods AS period
      WHERE period.id = organization_units.period_id
        AND period.is_active
        AND period.is_published
    )
  );

CREATE POLICY organization_units_admin_all
  ON public.organization_units
  FOR ALL
  TO authenticated
  USING (public.is_ipama_admin())
  WITH CHECK (public.is_ipama_admin());

CREATE POLICY organization_members_public_read
  ON public.organization_members
  FOR SELECT
  TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.organization_periods AS period
      WHERE period.id = organization_members.period_id
        AND period.is_active
        AND period.is_published
    )
  );

CREATE POLICY organization_members_admin_all
  ON public.organization_members
  FOR ALL
  TO authenticated
  USING (public.is_ipama_admin())
  WITH CHECK (public.is_ipama_admin());

COMMIT;
