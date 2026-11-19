import { PrismaClient } from '@prisma/client';
import { logger } from '../config/logger';

let prisma: PrismaClient;

export function getPrismaClient(): PrismaClient {
  if (!prisma) {
    prisma = new PrismaClient({
      log: [
        { level: 'query', emit: 'event' },
        { level: 'error', emit: 'stdout' },
        { level: 'warn', emit: 'stdout' },
      ],
    });

    if (process.env.NODE_ENV === 'development') {
      (prisma as any).$on('query', (e: any) => {
        logger.debug(`Query: ${e.query} (${e.duration}ms)`);
      });
    }
  }
  return prisma;
}

export async function checkDatabaseConnection(): Promise<boolean> {
  try {
    const client = getPrismaClient();
    await client.$queryRaw`SELECT 1`;
    return true;
  } catch (err) {
    logger.error('Database connection failed', { error: (err as Error).message });
    return false;
  }
}

export async function disconnectDatabase(): Promise<void> {
  if (prisma) {
    await prisma.$disconnect();
  }
}

export { prisma };

