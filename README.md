# Neup.News

This app now uses Prisma as its only persistence layer.

## Setup

1. Copy `.env.example` to `.env` and set `DATABASE_URL`.
2. Run `npm install`.
3. Run `npm run prisma:push`.
4. Run `npm run dev`.

## Database Swaps

All app reads and writes now go through [src/lib/db/index.ts](/Users/neupkishor/Code/neup.news/src/lib/db/index.ts). To move from PostgreSQL to another Prisma-supported relational database later, keep the app code as-is and update the datasource in [prisma/schema.prisma](/Users/neupkishor/Code/neup.news/prisma/schema.prisma), point `DATABASE_URL` at the new database, and run the appropriate Prisma migration or push command.
