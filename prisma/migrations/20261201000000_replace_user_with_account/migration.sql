-- Replace the app-specific user cache with the Account model used by @neup/shared.
DROP TABLE IF EXISTS "User";

CREATE TABLE "accounts" (
    "id" TEXT NOT NULL,
    "neupid" TEXT,
    "type" TEXT NOT NULL,
    "display_name" TEXT,
    "display_image" TEXT,
    "status" TEXT NOT NULL DEFAULT 'active',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "accounts_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "accounts_neupid_key" ON "accounts"("neupid");
