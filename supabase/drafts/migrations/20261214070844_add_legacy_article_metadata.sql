-- DRAFT ONLY. Do not apply until the live articles schema, grants, and RLS
-- policies have been reviewed against the preflight checklist in the import plan.
-- This file is intentionally outside supabase/migrations/.
-- One-shot migration: a second run after success safely aborts at the added-column
-- guard; use migration history rather than treating this script as idempotent.
--
-- Additive schema only: this migration does not import articles, change any
-- existing articles policy, or access Supabase Storage.

BEGIN;

-- Refuse silent RLS-filtered preflight checks when run without BYPASSRLS.
SET LOCAL row_security = off;

DO $legacy_article_preflight$
DECLARE
  v_articles regclass := to_regclass('public.articles');
  v_column text;
  v_type text;
  v_attnum smallint;
  v_operation text;
  v_rls_enabled boolean;
  v_admin_returns_boolean boolean;
  v_required_columns text[] := ARRAY[
    'id',
    'title',
    'slug',
    'excerpt',
    'cover_image',
    'content',
    'is_published',
    'published_at',
    'created_at',
    'updated_at'
  ];
  v_new_columns text[] := ARRAY[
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
      'Preflight failed: public.articles does not exist. Review the live schema before applying this draft.';
  END IF;

  -- Prevent a concurrent insert between the empty-table check and ALTER TABLE.
  EXECUTE 'LOCK TABLE public.articles IN ACCESS EXCLUSIVE MODE';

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
        'Preflight failed: required public.articles column "%" is missing.',
        v_column;
    END IF;
  END LOOP;

  FOREACH v_column IN ARRAY v_new_columns LOOP
    IF EXISTS (
      SELECT 1
      FROM pg_attribute
      WHERE attrelid = v_articles
        AND attname = v_column
        AND attnum > 0
        AND NOT attisdropped
    ) THEN
      RAISE EXCEPTION
        'Preflight failed: public.articles column "%" already exists; investigate prior/manual changes.',
        v_column;
    END IF;
  END LOOP;

  SELECT format_type(a.atttypid, a.atttypmod)
  INTO v_type
  FROM pg_attribute AS a
  WHERE a.attrelid = v_articles
    AND a.attname = 'id'
    AND a.attnum > 0
    AND NOT a.attisdropped;

  IF v_type NOT IN ('uuid', 'smallint', 'integer', 'bigint', 'text', 'character varying', 'character')
    AND v_type !~ '^character varying\([0-9]+\)$'
    AND v_type !~ '^character\([0-9]+\)$'
  THEN
    RAISE EXCEPTION
      'Preflight failed: public.articles.id has unsupported type "%". Review the draft FK definitions.',
      v_type;
  END IF;

  SELECT a.attnum
  INTO v_attnum
  FROM pg_attribute AS a
  WHERE a.attrelid = v_articles
    AND a.attname = 'id'
    AND a.attnum > 0
    AND NOT a.attisdropped;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_index AS i
    WHERE i.indrelid = v_articles
      AND i.indisunique
      AND i.indisvalid
      AND i.indisready
      AND i.indpred IS NULL
      AND i.indexprs IS NULL
      AND i.indnkeyatts = 1
      AND i.indkey[0] = v_attnum
  ) THEN
    RAISE EXCEPTION
      'Preflight failed: public.articles.id is not backed by a single-column unique or primary-key index.';
  END IF;

  SELECT a.attnum
  INTO v_attnum
  FROM pg_attribute AS a
  WHERE a.attrelid = v_articles
    AND a.attname = 'slug'
    AND a.attnum > 0
    AND NOT a.attisdropped;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_index AS i
    WHERE i.indrelid = v_articles
      AND i.indisunique
      AND i.indisvalid
      AND i.indisready
      AND i.indpred IS NULL
      AND i.indexprs IS NULL
      AND i.indnkeyatts = 1
      AND i.indkey[0] = v_attnum
  ) THEN
    RAISE EXCEPTION
      'Preflight failed: public.articles.slug is not protected by a single-column unique index; review URL uniqueness before continuing.';
  END IF;

  FOREACH v_column IN ARRAY ARRAY['title', 'slug', 'excerpt', 'cover_image'] LOOP
    SELECT format_type(a.atttypid, a.atttypmod)
    INTO v_type
    FROM pg_attribute AS a
    WHERE a.attrelid = v_articles
      AND a.attname = v_column
      AND a.attnum > 0
      AND NOT a.attisdropped;

    IF v_type NOT IN ('text', 'character varying', 'character')
      AND v_type !~ '^character varying\([0-9]+\)$'
      AND v_type !~ '^character\([0-9]+\)$'
    THEN
      RAISE EXCEPTION
        'Preflight failed: public.articles.% has unsupported type "%".',
        v_column,
        v_type;
    END IF;
  END LOOP;

  SELECT t.typname
  INTO v_type
  FROM pg_attribute AS a
  JOIN pg_type AS t ON t.oid = a.atttypid
  WHERE a.attrelid = v_articles
    AND a.attname = 'content'
    AND a.attnum > 0
    AND NOT a.attisdropped;

  IF v_type <> 'jsonb' THEN
    RAISE EXCEPTION
      'Preflight failed: public.articles.content must be jsonb, found "%".',
      v_type;
  END IF;

  SELECT t.typname
  INTO v_type
  FROM pg_attribute AS a
  JOIN pg_type AS t ON t.oid = a.atttypid
  WHERE a.attrelid = v_articles
    AND a.attname = 'is_published'
    AND a.attnum > 0
    AND NOT a.attisdropped;

  IF v_type <> 'bool' THEN
    RAISE EXCEPTION
      'Preflight failed: public.articles.is_published must be boolean, found "%".',
      v_type;
  END IF;

  SELECT format_type(a.atttypid, a.atttypmod)
  INTO v_type
  FROM pg_attribute AS a
  WHERE a.attrelid = v_articles
    AND a.attname = 'published_at'
    AND a.attnum > 0
    AND NOT a.attisdropped;

  IF v_type NOT IN ('timestamp with time zone', 'timestamp without time zone') THEN
    RAISE EXCEPTION
      'Preflight failed: public.articles.published_at must be a timestamp, found "%".',
      v_type;
  END IF;

  SELECT c.relrowsecurity
  INTO v_rls_enabled
  FROM pg_class AS c
  WHERE c.oid = v_articles;

  IF v_rls_enabled IS DISTINCT FROM true THEN
    RAISE EXCEPTION
      'Preflight failed: RLS is not enabled on public.articles. Review access controls before continuing.';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'articles'
      AND cmd IN ('SELECT', 'ALL')
  ) THEN
    RAISE EXCEPTION
      'Preflight failed: no SELECT policy exists on public.articles.';
  END IF;

  FOREACH v_operation IN ARRAY ARRAY['INSERT', 'UPDATE', 'DELETE'] LOOP
    IF NOT EXISTS (
      SELECT 1
      FROM pg_policies
      WHERE schemaname = 'public'
        AND tablename = 'articles'
        AND cmd IN (v_operation, 'ALL')
    ) THEN
      RAISE EXCEPTION
        'Preflight failed: no % policy exists on public.articles.',
        v_operation;
    END IF;
  END LOOP;

  SELECT p.prorettype = 'boolean'::regtype
  INTO v_admin_returns_boolean
  FROM pg_proc AS p
  WHERE p.oid = to_regprocedure('public.is_ipama_admin()');

  IF v_admin_returns_boolean IS DISTINCT FROM true THEN
    RAISE EXCEPTION
      'Preflight failed: public.is_ipama_admin() is missing or does not return boolean.';
  END IF;

  IF EXISTS (SELECT 1 FROM public.articles LIMIT 1) THEN
    RAISE EXCEPTION
      'Preflight failed: public.articles is no longer empty. Review current CMS rows before applying the migration draft.';
  END IF;
END;
$legacy_article_preflight$;

ALTER TABLE public.articles
  ADD COLUMN legacy_key text,
  ADD COLUMN cover_image_path text,
  ADD COLUMN cover_image_alt text,
  ADD COLUMN cover_image_credit text,
  ADD COLUMN cover_image_credit_url text,
  ADD COLUMN keywords text[] NOT NULL DEFAULT ARRAY[]::text[],
  ADD COLUMN is_featured boolean NOT NULL DEFAULT false,
  ADD COLUMN sort_order integer NOT NULL DEFAULT 0,
  ADD COLUMN seo_title text,
  ADD COLUMN seo_description text,
  ADD COLUMN archived_at timestamptz,
  ADD COLUMN archived_was_published boolean,
  ADD CONSTRAINT articles_legacy_key_nonblank
    CHECK (legacy_key IS NULL OR length(btrim(legacy_key)) > 0),
  ADD CONSTRAINT articles_legacy_key_unique UNIQUE (legacy_key),
  ADD CONSTRAINT articles_cover_image_path_is_storage_path
    CHECK (
      cover_image_path IS NULL
      OR (
        length(btrim(cover_image_path)) > 0
        AND left(cover_image_path, 1) <> '/'
        AND cover_image_path !~* '^https?://'
      )
    ),
  ADD CONSTRAINT articles_cover_image_alt_nonblank
    CHECK (cover_image_alt IS NULL OR length(btrim(cover_image_alt)) > 0),
  ADD CONSTRAINT articles_cover_image_credit_nonblank
    CHECK (cover_image_credit IS NULL OR length(btrim(cover_image_credit)) > 0),
  ADD CONSTRAINT articles_cover_image_credit_url_nonblank
    CHECK (
      cover_image_credit_url IS NULL
      OR length(btrim(cover_image_credit_url)) > 0
    ),
  ADD CONSTRAINT articles_keywords_no_null_elements
    CHECK (array_position(keywords, NULL) IS NULL),
  ADD CONSTRAINT articles_sort_order_nonnegative
    CHECK (sort_order >= 0),
  ADD CONSTRAINT articles_seo_title_nonblank
    CHECK (seo_title IS NULL OR length(btrim(seo_title)) > 0),
  ADD CONSTRAINT articles_seo_description_nonblank
    CHECK (seo_description IS NULL OR length(btrim(seo_description)) > 0),
  ADD CONSTRAINT articles_archive_state_consistent
    CHECK (
      (archived_at IS NULL AND archived_was_published IS NULL)
      OR (
        archived_at IS NOT NULL
        AND archived_was_published IS NOT NULL
        AND is_published = false
      )
    );

CREATE TABLE public.article_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT article_categories_slug_nonblank
    CHECK (length(btrim(slug)) > 0),
  CONSTRAINT article_categories_name_nonblank
    CHECK (length(btrim(name)) > 0),
  CONSTRAINT article_categories_sort_order_nonnegative
    CHECK (sort_order >= 0)
);

DO $create_article_relation_tables$
DECLARE
  v_articles regclass := to_regclass('public.articles');
  v_article_id_type text;
BEGIN
  SELECT format_type(a.atttypid, a.atttypmod)
  INTO v_article_id_type
  FROM pg_attribute AS a
  WHERE a.attrelid = v_articles
    AND a.attname = 'id'
    AND a.attnum > 0
    AND NOT a.attisdropped;

  EXECUTE format($ddl$
    CREATE TABLE public.article_category_assignments (
      article_id %1$s NOT NULL,
      category_id uuid NOT NULL,
      is_primary boolean NOT NULL DEFAULT false,
      sort_order integer NOT NULL DEFAULT 0,
      created_at timestamptz NOT NULL DEFAULT now(),
      CONSTRAINT article_category_assignments_pk
        PRIMARY KEY (article_id, category_id),
      CONSTRAINT article_category_assignments_article_fk
        FOREIGN KEY (article_id)
        REFERENCES public.articles (id)
        ON UPDATE RESTRICT ON DELETE RESTRICT,
      CONSTRAINT article_category_assignments_category_fk
        FOREIGN KEY (category_id)
        REFERENCES public.article_categories (id)
        ON UPDATE RESTRICT ON DELETE RESTRICT,
      CONSTRAINT article_category_assignments_sort_order_nonnegative
        CHECK (sort_order >= 0)
    )
  $ddl$, v_article_id_type);

  EXECUTE format($ddl$
    CREATE TABLE public.article_relations (
      article_id %1$s NOT NULL,
      related_article_id %1$s NOT NULL,
      sort_order integer NOT NULL DEFAULT 0,
      created_at timestamptz NOT NULL DEFAULT now(),
      CONSTRAINT article_relations_pk
        PRIMARY KEY (article_id, related_article_id),
      CONSTRAINT article_relations_article_fk
        FOREIGN KEY (article_id)
        REFERENCES public.articles (id)
        ON UPDATE RESTRICT ON DELETE RESTRICT,
      CONSTRAINT article_relations_related_article_fk
        FOREIGN KEY (related_article_id)
        REFERENCES public.articles (id)
        ON UPDATE RESTRICT ON DELETE RESTRICT,
      CONSTRAINT article_relations_no_self_reference
        CHECK (article_id <> related_article_id),
      CONSTRAINT article_relations_sort_order_nonnegative
        CHECK (sort_order >= 0)
    )
  $ddl$, v_article_id_type);

  EXECUTE format($ddl$
    CREATE TABLE public.article_legacy_claims (
      legacy_key text PRIMARY KEY,
      slug text NOT NULL UNIQUE,
      claimed_at timestamptz NOT NULL DEFAULT now(),
      CONSTRAINT article_legacy_claims_legacy_key_fk
        FOREIGN KEY (legacy_key)
        REFERENCES public.articles (legacy_key)
        ON UPDATE RESTRICT ON DELETE RESTRICT,
      CONSTRAINT article_legacy_claims_slug_nonblank
        CHECK (length(btrim(slug)) > 0)
    )
  $ddl$);
END;
$create_article_relation_tables$;

CREATE UNIQUE INDEX article_category_assignments_one_primary_idx
  ON public.article_category_assignments (article_id)
  WHERE is_primary;

CREATE INDEX article_category_assignments_category_order_idx
  ON public.article_category_assignments (category_id, sort_order, article_id);

CREATE INDEX article_relations_related_article_idx
  ON public.article_relations (related_article_id, article_id);

CREATE FUNCTION public.set_article_category_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = pg_catalog
AS $article_category_updated_at$
BEGIN
  IF TG_OP = 'UPDATE' THEN
    NEW.created_at := OLD.created_at;
  END IF;

  NEW.updated_at := pg_catalog.now();
  RETURN NEW;
END;
$article_category_updated_at$;

REVOKE ALL ON FUNCTION public.set_article_category_updated_at()
  FROM PUBLIC, anon, authenticated;

CREATE TRIGGER article_categories_set_updated_at
  BEFORE INSERT OR UPDATE ON public.article_categories
  FOR EACH ROW
  EXECUTE FUNCTION public.set_article_category_updated_at();

ALTER TABLE public.article_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.article_category_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.article_relations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.article_legacy_claims ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE
  public.article_categories,
  public.article_category_assignments,
  public.article_relations,
  public.article_legacy_claims
FROM PUBLIC, anon, authenticated;

GRANT SELECT ON TABLE
  public.article_categories,
  public.article_category_assignments,
  public.article_relations,
  public.article_legacy_claims
TO anon, authenticated;

GRANT INSERT, UPDATE, DELETE ON TABLE
  public.article_categories,
  public.article_category_assignments,
  public.article_relations,
  public.article_legacy_claims
TO authenticated;

-- These grants are read-only and remain subject to the existing articles RLS.
GRANT SELECT (
  legacy_key,
  cover_image_path,
  cover_image_alt,
  cover_image_credit,
  cover_image_credit_url,
  keywords,
  is_featured,
  sort_order,
  seo_title,
  seo_description,
  archived_at
) ON TABLE public.articles TO anon, authenticated;

-- Archive restoration state is administrative and is not exposed to anon.
GRANT SELECT (archived_was_published)
  ON TABLE public.articles TO authenticated;

CREATE POLICY article_categories_public_read
  ON public.article_categories
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY article_categories_admin_all
  ON public.article_categories
  FOR ALL
  TO authenticated
  USING (public.is_ipama_admin())
  WITH CHECK (public.is_ipama_admin());

CREATE POLICY article_category_assignments_public_read
  ON public.article_category_assignments
  FOR SELECT
  TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.articles AS article
      WHERE article.id = article_category_assignments.article_id
        AND article.is_published
        AND article.archived_at IS NULL
    )
  );

CREATE POLICY article_category_assignments_admin_all
  ON public.article_category_assignments
  FOR ALL
  TO authenticated
  USING (public.is_ipama_admin())
  WITH CHECK (public.is_ipama_admin());

CREATE POLICY article_relations_public_read
  ON public.article_relations
  FOR SELECT
  TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.articles AS source_article
      JOIN public.articles AS related_article
        ON related_article.id = article_relations.related_article_id
      WHERE source_article.id = article_relations.article_id
        AND source_article.is_published
        AND source_article.archived_at IS NULL
        AND related_article.is_published
        AND related_article.archived_at IS NULL
    )
  );

CREATE POLICY article_relations_admin_all
  ON public.article_relations
  FOR ALL
  TO authenticated
  USING (public.is_ipama_admin())
  WITH CHECK (public.is_ipama_admin());

-- Claims contain only the legacy key and slug needed to suppress static
-- fallbacks; they do not expose article content or grant write access.
CREATE POLICY article_legacy_claims_public_read
  ON public.article_legacy_claims
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY article_legacy_claims_admin_all
  ON public.article_legacy_claims
  FOR ALL
  TO authenticated
  USING (public.is_ipama_admin())
  WITH CHECK (public.is_ipama_admin());

COMMIT;
