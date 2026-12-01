-- Replace the Post/Tag join schema with localized articles and article drafts.
-- Existing posts, tags, media references, and unpublished drafts are preserved.

CREATE TEMP TABLE "_post_article_map" AS
SELECT
    "id" AS "post_id",
    gen_random_uuid() AS "article_id",
    gen_random_uuid() AS "variation_id"
FROM "Post";

CREATE TEMP TABLE "_tag_article_map" AS
SELECT "id" AS "tag_id", gen_random_uuid() AS "new_tag_id"
FROM "Tag";

CREATE TABLE "articles" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "account_id" TEXT NOT NULL,
    "featured_image" TEXT,
    "original_language" TEXT NOT NULL DEFAULT 'en',
    "status" TEXT NOT NULL DEFAULT 'draft',
    "last_updated" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "articles_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "articles_variations" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "article_id" UUID NOT NULL,
    "language" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "excerpt" TEXT,
    "summary" TEXT,
    "content" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'draft',
    "published_on" TIMESTAMP(3),
    "last_updated" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "articles_variations_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "articles_drafts" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "owner_id" TEXT NOT NULL,
    "article_id" UUID,
    "variation_id" UUID,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "excerpt" TEXT,
    "summary" TEXT,
    "content" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'draft',
    CONSTRAINT "articles_drafts_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "articles_tags" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "article_id" UUID NOT NULL,
    "tag_id" UUID NOT NULL,
    CONSTRAINT "articles_tags_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "tags" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    CONSTRAINT "tags_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "articles_variations_language_slug_key" ON "articles_variations"("language", "slug");
CREATE INDEX "articles_variations_article_id_language_idx" ON "articles_variations"("article_id", "language");
CREATE INDEX "articles_variations_status_published_on_idx" ON "articles_variations"("status", "published_on");
CREATE INDEX "articles_drafts_owner_id_status_idx" ON "articles_drafts"("owner_id", "status");
CREATE UNIQUE INDEX "articles_tags_article_id_tag_id_key" ON "articles_tags"("article_id", "tag_id");
CREATE INDEX "articles_tags_tag_id_idx" ON "articles_tags"("tag_id");
CREATE UNIQUE INDEX "tags_name_key" ON "tags"("name");

INSERT INTO "articles" ("id", "account_id", "featured_image", "original_language", "status", "last_updated")
SELECT
    mapping."article_id",
    CASE
        WHEN EXISTS (SELECT 1 FROM "accounts" WHERE "id" = post."ownedBy") THEN post."ownedBy"
        WHEN EXISTS (SELECT 1 FROM "accounts" WHERE "id" = post."draftedBy") THEN post."draftedBy"
        ELSE post."ownedBy"
    END,
    post."coverImage",
    'en',
    CASE WHEN post."publishedOn" IS NULL THEN 'draft' ELSE 'published' END,
    post."updatedOn"
FROM "Post" AS post
JOIN "_post_article_map" AS mapping ON mapping."post_id" = post."id";

INSERT INTO "articles_variations" (
    "id", "article_id", "language", "title", "slug", "excerpt", "summary", "content", "status", "published_on", "last_updated"
)
SELECT
    mapping."variation_id",
    mapping."article_id",
    'en',
    post."title",
    COALESCE(NULLIF(BTRIM(REGEXP_REPLACE(LOWER(post."title"), '[^a-z0-9]+', '-', 'g'), '-'), ''), 'article') || '-' || mapping."article_id"::TEXT,
    NULLIF(post."description", ''),
    NULLIF(post."description", ''),
    post."post",
    CASE WHEN post."publishedOn" IS NULL THEN 'draft' ELSE 'published' END,
    post."publishedOn",
    post."updatedOn"
FROM "Post" AS post
JOIN "_post_article_map" AS mapping ON mapping."post_id" = post."id";

INSERT INTO "articles_drafts" (
    "owner_id", "article_id", "variation_id", "slug", "title", "excerpt", "summary", "content", "status"
)
SELECT
    CASE
        WHEN EXISTS (SELECT 1 FROM "accounts" WHERE "id" = post."draftedBy") THEN post."draftedBy"
        WHEN EXISTS (SELECT 1 FROM "accounts" WHERE "id" = post."ownedBy") THEN post."ownedBy"
        ELSE post."draftedBy"
    END,
    mapping."article_id",
    mapping."variation_id",
    variation."slug",
    post."title",
    NULLIF(post."description", ''),
    NULLIF(post."description", ''),
    post."post",
    'draft'
FROM "Post" AS post
JOIN "_post_article_map" AS mapping ON mapping."post_id" = post."id"
JOIN "articles_variations" AS variation ON variation."id" = mapping."variation_id"
WHERE post."publishedOn" IS NULL;

INSERT INTO "tags" ("id", "name")
SELECT mapping."new_tag_id", tag."name"
FROM "Tag" AS tag
JOIN "_tag_article_map" AS mapping ON mapping."tag_id" = tag."id";

INSERT INTO "articles_tags" ("article_id", "tag_id")
SELECT post_map."article_id", tag_map."new_tag_id"
FROM "PostTag" AS post_tag
JOIN "_post_article_map" AS post_map ON post_map."post_id" = post_tag."postId"
JOIN "_tag_article_map" AS tag_map ON tag_map."tag_id" = post_tag."tagId";

INSERT INTO "tags" ("name")
SELECT DISTINCT BTRIM("category")
FROM "Post"
WHERE BTRIM("category") <> ''
ON CONFLICT ("name") DO NOTHING;

INSERT INTO "articles_tags" ("article_id", "tag_id")
SELECT post_map."article_id", tag."id"
FROM "Post" AS post
JOIN "_post_article_map" AS post_map ON post_map."post_id" = post."id"
JOIN "tags" AS tag ON LOWER(tag."name") = LOWER(BTRIM(post."category"))
ON CONFLICT ("article_id", "tag_id") DO NOTHING;

ALTER TABLE "Media" DROP CONSTRAINT IF EXISTS "Media_articleId_fkey";
UPDATE "Media" AS media
SET "articleId" = mapping."article_id"::TEXT
FROM "_post_article_map" AS mapping
WHERE media."articleId" = mapping."post_id";
ALTER TABLE "Media" ALTER COLUMN "articleId" TYPE UUID USING "articleId"::UUID;

ALTER TABLE "articles_variations"
    ADD CONSTRAINT "articles_variations_article_id_fkey"
    FOREIGN KEY ("article_id") REFERENCES "articles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "articles_drafts"
    ADD CONSTRAINT "articles_drafts_article_id_fkey"
    FOREIGN KEY ("article_id") REFERENCES "articles"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "articles_drafts"
    ADD CONSTRAINT "articles_drafts_variation_id_fkey"
    FOREIGN KEY ("variation_id") REFERENCES "articles_variations"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "articles_tags"
    ADD CONSTRAINT "articles_tags_article_id_fkey"
    FOREIGN KEY ("article_id") REFERENCES "articles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "articles_tags"
    ADD CONSTRAINT "articles_tags_tag_id_fkey"
    FOREIGN KEY ("tag_id") REFERENCES "tags"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Media" ALTER COLUMN "articleId" SET NOT NULL;
ALTER TABLE "Media"
    ADD CONSTRAINT "Media_articleId_fkey"
    FOREIGN KEY ("articleId") REFERENCES "articles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

DROP TABLE "PostTag";
DROP TABLE "Tag";
DROP TABLE "Post";
DROP TABLE "_tag_article_map";
DROP TABLE "_post_article_map";
