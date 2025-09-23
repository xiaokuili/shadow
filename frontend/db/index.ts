import 'dotenv/config';
import { drizzle } from 'drizzle-orm/libsql';
import { createClient } from '@libsql/client';

// Use SQLite via libsql. Set DB_FILE_NAME to a file URL, e.g. file:./data.sqlite
const url = process.env.DB_FILE_NAME || 'file:./data.sqlite';
export const client = createClient({ url });
export const db = drizzle(client);
