-- DRAFT ONLY. Do not apply until the matching draft migration has been applied.
-- This rollback refuses to remove any imported article metadata or related rows.
-- It never deletes rows from public.articles or existing Storage objects.

BEGIN;

-- Fail rather than let RLS hide rows from the rollback safety checks.
SET LOCAL row_security = off;

DO $legacy_article_rollback_preflight$
DECLARE
  v_articles regclass := to_regclass('public.articles');
  v_column text;
  v_required_columns text[] := ARRAY[
    'legacy_key',
    'cover_image_path',
    'cover_image_alt',
    'cover_image_credit',
    'cover_image_credit_url',
    'keywords',
    'is_featured',
    'sort_order',
    'seo_title',
    'seo_description',
    'archived_at',
    'archived_was_published'
  ];
BEGIN
  IF v_articles IS NULL THEN
    RAISE EXCEPTION
      'Rollback refused: public.articles does not exist.';
  END IF;

  IF to_regclass('public.article_categories') IS NULL
    OR to_regclass('public.article_category_assignments') IS NULL
    OR to_regclass('public.article_relations') IS NULL
    OR to_regclass('public.article_legacy_claims') IS NULL
  THEN
    RAISE EXCEPTION
      'Rollback refused: one or more draft migration tables are missing; inspect the schema before proceeding.';
  END IF;

  -- Keep metadata and relation rows stable between safety checks and DROP statements.
  LOCK TABLE
    public.articles,
    public.article_categories,
    public.article_category_assignments,
    public.article_relations,
    public.article_legacy_claims
  IN ACCESS EXCLUSIVE MODE;

  FOREACH v_column IN ARRAY v_required_columns LOOP
    IF NOT EXISTS (
      SELECT 1
      FROM pg_attribute
      WHERE attrelid = v_articles
        AND attname = v_column
        AND attnum > 0
        AND NOT attisdropped
    ) THEN
      RAISE EXCEPTION
        'Rollback refused: expected public.articles column "%" is missing.',
        v_column;
    END IF;
  END LOOP;

  IF EXISTS (SELECT 1 FROM public.article_legacy_claims LIMIT 1)
    OR EXISTS (SELECT 1 FROM public.article_relations LIMIT 1)
    OR EXISTS (SELECT 1 FROM public.article_category_assignments LIMIT 1)
    OR EXISTS (SELECT 1 FROM public.article_categories LIMIT 1)
  THEN
    RAISE EXCEPTION
      'Rollback refused: one or more new tables contain data. Export/retain that data and do not drop these tables.';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.articles
    WHERE legacy_key IS NOT NULL
      OR cover_image_path IS NOT NULL
      OR cover_image_alt IS NOT NULL
      OR cover_image_credit IS NOT NULL
      OR cover_image_credit_url IS NOT NULL
      OR cardinality(keywords) <> 0
      OR is_featured
      OR sort_order <> 0
      OR seo_title IS NOT NULL
      OR seo_description IS NOT NULL
      OR archived_at IS NOT NULL
      OR archived_was_published IS NOT NULL
  ) THEN
    RAISE EXCEPTION
      'Rollback refused: public.articles contains metadata, archive state, or legacy mappings that would be removed.';
  END IF;
END;
$legacy_article_rollback_preflight$;

DROP TABLE public.article_legacy_claims;
DROP TABLE public.article_relations;
DROP TABLE public.article_category_assignments;
DROP TABLE public.article_categories;
DROP FUNCTION public.set_article_category_updated_at();

ALTER TABLE public.articles
  DROP CONSTRAINT articles_archive_state_consistent,
  DROP CONSTRAINT articles_seo_description_nonblank,
  DROP CONSTRAINT articles_seo_title_nonblank,
  DROP CONSTRAINT articles_sort_order_nonnegative,
  DROP CONSTRAINT articles_keywords_no_null_elements,
  DROP CONSTRAINT articles_cover_image_credit_url_nonblank,
  DROP CONSTRAINT articles_cover_image_credit_nonblank,
  DROP CONSTRAINT articles_cover_image_alt_nonblank,
  DROP CONSTRAINT articles_cover_image_path_is_storage_path,
  DROP CONSTRAINT articles_legacy_key_unique,
  DROP CONSTRAINT articles_legacy_key_nonblank,
  DROP COLUMN archived_was_published,
  DROP COLUMN archived_at,
  DROP COLUMN seo_description,
  DROP COLUMN seo_title,
  DROP COLUMN sort_order,
  DROP COLUMN is_featured,
  DROP COLUMN keywords,
  DROP COLUMN cover_image_credit_url,
  DROP COLUMN cover_image_credit,
  DROP COLUMN cover_image_alt,
  DROP COLUMN cover_image_path,
  DROP COLUMN legacy_key;

COMMIT;
