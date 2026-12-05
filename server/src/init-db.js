// Idempotent database initialisation: applies sql/schema.sql (all statements
// use IF NOT EXISTS) so it is safe to run on every deploy. Used by the hosted
// start command; can also be run manually with `npm run db:init`.
import 'dotenv/config';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { pool } from './db.js';

const here = dirname(fileURLToPath(import.meta.url));
const schemaPath = join(here, '..', 'sql', 'schema.sql');

try {
  const schema = readFileSync(schemaPath, 'utf8');
  await pool.query(schema);
  console.log('Database schema is up to date.');
} catch (err) {
  console.error('Database init failed:', err.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
