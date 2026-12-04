BEGIN;

-- AlterTable
ALTER TABLE "core_spaces" ADD COLUMN     "is_slug_auto" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "slug" TEXT;

-- AlterTable
ALTER TABLE "core_users" ADD COLUMN     "is_slug_auto" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "slug" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "core_spaces_slug_key" ON "core_spaces"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "core_users_slug_key" ON "core_users"("slug");

DO $$
DECLARE
  "table_name" TEXT;
  "fallback" TEXT;
  "row" RECORD;
  "base" TEXT;
  "candidate" TEXT;
  "suffix" INTEGER;
  "taken" BOOLEAN;
BEGIN
  FOR "table_name", "fallback" IN
    VALUES ('core_users', 'user'), ('core_spaces', 'space')
  LOOP
    FOR "row" IN EXECUTE format('SELECT "id", "name" FROM %I ORDER BY "created_at", "id"', "table_name")
    LOOP
      "base" := lower(regexp_replace(normalize("row"."name", NFKD), U&'[\0300-\036F]', '', 'g') COLLATE "C");
      "base" := trim(BOTH '-' FROM regexp_replace("base" COLLATE "C", '[^a-z0-9]+', '-', 'g'));
      "base" := coalesce(nullif(rtrim(left("base", 100), '-'), ''), "fallback");
      IF "base" COLLATE "C" ~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$' THEN
        "base" := "fallback" || '-' || "base";
      END IF;

      "candidate" := "base";
      "suffix" := 1;
      LOOP
        EXECUTE format('SELECT EXISTS (SELECT 1 FROM %I WHERE "slug" = $1)', "table_name")
          INTO "taken" USING "candidate";
        EXIT WHEN NOT "taken";
        "candidate" := "base" || '-' || "suffix";
        "suffix" := "suffix" + 1;
      END LOOP;

      EXECUTE format('UPDATE %I SET "slug" = $1 WHERE "id" = $2', "table_name")
        USING "candidate", "row"."id";
    END LOOP;
  END LOOP;
END $$;

ALTER TABLE "core_spaces" ALTER COLUMN "slug" SET NOT NULL;
ALTER TABLE "core_users" ALTER COLUMN "slug" SET NOT NULL;

COMMIT;
