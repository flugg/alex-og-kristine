import { defineConfig } from 'drizzle-kit';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/lib/database/schemas',
  out: './src/lib/database/migrations',
  dbCredentials: {
    url: process.env.DATABASE_URL as string,
  },
});
