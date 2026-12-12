import { PrismaPg } from '@prisma/adapter-pg';
import prismaPkg from '@prisma/client';
import pg from 'pg';
import env from './env.js';
import logger from './logger.js';

const { PrismaClient } = prismaPkg;
const { Pool } = pg;

let pool = null;
let prismaClient = null;

function resolveDatabaseUrl() {
  return env.isTest ? env.TEST_DATABASE_URL : env.DATABASE_URL;
}

function shouldUseSsl(connectionString) {
  return (
    connectionString.includes('supabase.co') ||
    connectionString.includes('supabase.com') ||
    connectionString.includes('sslmode=require')
  );
}

/**
 * Returns the singleton pg.Pool configured for PostgreSQL / Supabase.
 */
export function getPool() {
  if (pool) {
    return pool;
  }

  const connectionString = resolveDatabaseUrl();

  pool = new Pool({
    connectionString,
    max: env.DB_POOL_MAX,
    connectionTimeoutMillis: 5000,
    idleTimeoutMillis: 30000,
    ssl: shouldUseSsl(connectionString) ? { rejectUnauthorized: false } : undefined,
  });

  pool.on('error', (err) => {
    logger.error({ err }, 'Unexpected PostgreSQL pool error');
  });

  return pool;
}

/**
 * Returns the singleton PrismaClient backed by the pg driver adapter.
 */
export function getPrismaClient() {
  if (prismaClient) {
    return prismaClient;
  }

  const adapter = new PrismaPg(getPool());

  prismaClient = new PrismaClient({
    adapter,
    log: env.isTest ? [] : env.isDevelopment ? ['warn', 'error'] : ['error'],
  });

  return prismaClient;
}

export async function connectDatabase(maxRetries = 3, retryDelayMs = 1500) {
  const prisma = getPrismaClient();

  for (let attempt = 1; attempt <= maxRetries; attempt += 1) {
    try {
      await prisma.$queryRaw`SELECT 1`;
      logger.info(
        {
          provider: 'postgresql-prisma',
          supabaseHosted: shouldUseSsl(resolveDatabaseUrl()),
        },
        'Database connection established'
      );
      return prisma;
    } catch (error) {
      logger.error(
        { err: error, attempt, maxRetries },
        'Failed to connect to PostgreSQL database'
      );

      if (attempt === maxRetries) {
        throw error;
      }

      await new Promise((resolve) => setTimeout(resolve, retryDelayMs));
    }
  }

  return prisma;
}

export async function checkDatabaseHealth() {
  const prisma = getPrismaClient();
  await prisma.$queryRaw`SELECT 1`;

  return {
    status: 'connected',
    orm: 'prisma',
    supabaseHosted: shouldUseSsl(resolveDatabaseUrl()),
  };
}

export async function disconnectDatabase() {
  if (prismaClient) {
    await prismaClient.$disconnect();
    prismaClient = null;
  }

  if (pool) {
    await pool.end();
    pool = null;
  }

  logger.info('Database connection closed');
}
