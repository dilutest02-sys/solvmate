import { config } from 'dotenv';
import { defineConfig } from 'prisma/config';

// `.env.local` holds local Neon connection strings; `.env` remains the shared
// default. Loading `.env.local` first lets it override without copying secrets.
config({ path: '.env.local', quiet: true });
config({ quiet: true });

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  // A direct connection is preferred for migration DDL. Neon writes the direct
  // URL as DATABASE_URL_UNPOOLED; DIRECT_URL remains a manual override. Neither
  // URL is public. Leaving this undefined permits offline validation/type
  // generation; deploy still fails closed without a configured connection.
  datasource: {
    url:
      process.env.DIRECT_URL ??
      process.env.DATABASE_URL_UNPOOLED ??
      process.env.DATABASE_URL,
  },
});
