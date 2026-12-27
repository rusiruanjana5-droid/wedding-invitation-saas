import { PrismaClient } from "@prisma/client";

// Retry transient Neon cold-start / connection errors (P1001, P1002, P1017)
const TRANSIENT_DB_ERROR =
  /P1001|P1002|P1017|can't reach database|server has closed the connection|connection.*(refused|reset|terminated)/i;

function isTransientDbError(e: unknown): boolean {
  if (!(e instanceof Error)) return false;
  const code = (e as { code?: string }).code ?? "";
  return TRANSIENT_DB_ERROR.test(`${code} ${e.message}`);
}

function createPrisma() {
  return new PrismaClient().$extends({
    query: {
      $allModels: {
        async $allOperations({ args, query }) {
          let attempt = 0;
          for (;;) {
            try {
              return await query(args);
            } catch (e) {
              attempt += 1;
              if (attempt > 3 || !isTransientDbError(e)) throw e;
              await new Promise((r) => setTimeout(r, 400 * attempt));
            }
          }
        },
      },
    },
  });
}

const globalForPrisma = globalThis as unknown as {
  prisma?: ReturnType<typeof createPrisma>;
};

export const prisma = globalForPrisma.prisma ?? createPrisma();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
