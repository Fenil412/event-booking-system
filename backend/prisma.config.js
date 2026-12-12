import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { defineConfig } from 'prisma/config';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const initialNodeEnv = process.env.NODE_ENV;
dotenv.config({ path: path.resolve(__dirname, '.env'), override: true, quiet: true });
if (initialNodeEnv === 'test') {
  process.env.NODE_ENV = 'test';
}

const datasourceUrl =
  process.env.NODE_ENV === 'test'
    ? process.env.TEST_DATABASE_URL || process.env.DATABASE_URL
    : process.env.DIRECT_URL || process.env.DATABASE_URL;

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'node prisma/seed.js',
  },
  ...(datasourceUrl ? { datasource: { url: datasourceUrl } } : {}),
});
