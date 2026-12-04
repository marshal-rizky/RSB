// Database access for the API functions.
// Production (Vercel): Neon Postgres over HTTP, DATABASE_URL=postgres://...
// Local development: PGlite (Postgres compiled to WASM), DATABASE_URL=pglite:./.data/pg
import { neon } from '@neondatabase/serverless';

export type Row = Record<string, unknown>;
export type Statement = { text: string; params?: unknown[] };

interface Driver {
  query(text: string, params: unknown[]): Promise<Row[]>;
  transaction(statements: Statement[]): Promise<void>;
}

let driver: Promise<Driver> | null = null;

function connect(): Promise<Driver> {
  const url = process.env.DATABASE_URL ?? '';
  if (!url) throw new HttpError(503, 'Database belum dikonfigurasi');

  if (url.startsWith('pglite:')) {
    const dataDir = url.slice('pglite:'.length);
    return Promise.all([import('@electric-sql/pglite'), import('node:fs')]).then(([{ PGlite }, fs]) => {
      fs.mkdirSync(dataDir, { recursive: true });
      const pg = new PGlite(dataDir);
      return {
        query: async (text, params) => (await pg.query<Row>(text, params)).rows,
        transaction: async (statements) => {
          await pg.transaction(async (tx) => {
            for (const s of statements) await tx.query(s.text, s.params ?? []);
          });
        },
      };
    });
  }

  const sql = neon(url);
  return Promise.resolve({
    query: (text, params) => sql.query(text, params) as Promise<Row[]>,
    transaction: async (statements) => {
      await sql.transaction(statements.map((s) => sql.query(s.text, s.params ?? [])));
    },
  });
}

function getDriver(): Promise<Driver> {
  driver ??= connect();
  return driver;
}

export async function query(text: string, params: unknown[] = []): Promise<Row[]> {
  return (await getDriver()).query(text, params);
}

/** Runs the statements in one transaction: all of them are saved, or none. */
export async function transaction(statements: Statement[]): Promise<void> {
  if (statements.length) await (await getDriver()).transaction(statements);
}

/** An error with an HTTP status, turned into a JSON response by handle() in http.ts. */
export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: unknown,
  ) {
    super(message);
  }
}
