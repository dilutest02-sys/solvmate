import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client';

type PrismaGlobal = typeof globalThis & {
  __solvmatePrisma?: PrismaClient;
};

const globalForPrisma = globalThis as PrismaGlobal;

/**
 * Server-only Prisma client. DATABASE_URL is never exposed to client bundles.
 */
export function getPrismaClient(): PrismaClient {
  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) {
    throw new Error('DATABASE_URL is not configured.');
  }

  if (!globalForPrisma.__solvmatePrisma) {
    globalForPrisma.__solvmatePrisma = new PrismaClient({
      adapter: new PrismaPg({ connectionString }),
    });
  }
  return globalForPrisma.__solvmatePrisma;
}
