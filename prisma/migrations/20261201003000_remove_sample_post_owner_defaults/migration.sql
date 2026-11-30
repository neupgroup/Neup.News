-- Remove sample owner defaults so new posts must specify their real account IDs.
ALTER TABLE "Post" ALTER COLUMN "draftedBy" DROP DEFAULT;
ALTER TABLE "Post" ALTER COLUMN "ownedBy" DROP DEFAULT;
