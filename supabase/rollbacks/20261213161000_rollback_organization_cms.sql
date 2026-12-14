BEGIN;

-- Manual rollback for 20261213161000_create_organization_cms.sql.
-- Run only after exporting/retaining any required data.
-- This script deliberately refuses to drop non-empty tables.

DO $organization_cms_rollback$
BEGIN
  IF EXISTS (SELECT 1 FROM public.organization_members LIMIT 1)
    OR EXISTS (SELECT 1 FROM public.organization_units LIMIT 1)
    OR EXISTS (SELECT 1 FROM public.organization_periods LIMIT 1)
  THEN
    RAISE EXCEPTION
      'Rollback refused: export or retain organization CMS data before dropping these tables.';
  END IF;
END;
$organization_cms_rollback$;

DROP TABLE public.organization_members;
DROP TABLE public.organization_units;
DROP TABLE public.organization_periods;
DROP FUNCTION public.set_organization_cms_timestamps();

COMMIT;
