// Cloudflare side of the platform layer: everything lives in one Durable Object's SQLite storage.
import { Buffer } from 'node:buffer';

export const isWorker = true;
export const ROOT = '/';
const CHUNK = 1024 * 1024; // a SQLite value in a Durable Object is limited to 2 MB

let storage = null;
export function bindStorage(s) {
  storage = s;
  s.sql.exec('CREATE TABLE IF NOT EXISTS file_chunks (name TEXT NOT NULL, seq INTEGER NOT NULL, data BLOB NOT NULL, PRIMARY KEY (name, seq))');
  s.sql.exec('CREATE TABLE IF NOT EXISTS app_secrets (name TEXT PRIMARY KEY, value TEXT NOT NULL)');
}
const rows = (sql, args = []) => storage.sql.exec(sql, ...args).toArray();

/** The subset of node:sqlite's DatabaseSync that src/db.js uses. */
export function openDatabase() {
  return {
    exec: (sql) => { storage.sql.exec(sql); },
    prepare: (sql) => ({
      get: (...a) => rows(sql, a)[0],
      all: (...a) => rows(sql, a),
      run: (...a) => {
        rows(sql, a);
        const r = rows('SELECT changes() AS c, last_insert_rowid() AS id')[0];
        return { changes: r.c, lastInsertRowid: r.id };
      }
    }),
    transaction: (fn) => storage.transactionSync(fn),
    close: () => {}
  };
}

export function prepareDirs() {}
export function saveFile(name, buf) {
  storage.transactionSync(() => {
    for (let i = 0; i * CHUNK < buf.length; i++) rows('INSERT INTO file_chunks (name, seq, data) VALUES (?,?,?)', [name, i, new Uint8Array(buf.subarray(i * CHUNK, (i + 1) * CHUNK)).slice().buffer]);
  });
}
export function readStored(name) {
  const parts = rows('SELECT data FROM file_chunks WHERE name = ? ORDER BY seq', [name]);
  return parts.length ? Buffer.concat(parts.map((p) => Buffer.from(p.data))) : null;
}
export const removeStored = (name) => { rows('DELETE FROM file_chunks WHERE name = ?', [name]); };
export const hasStored = (name) => rows('SELECT 1 AS x FROM file_chunks WHERE name = ? LIMIT 1', [name]).length > 0;
export const sendStored = (res, name) => res.end(readStored(name));

/** A random secret created on first start and kept in storage (used when JWT_SECRET is not set). */
export function persistedSecret(name) {
  const found = rows('SELECT value FROM app_secrets WHERE name = ?', [name])[0];
  if (found) return found.value;
  const value = Buffer.from(crypto.getRandomValues(new Uint8Array(48))).toString('hex');
  rows('INSERT INTO app_secrets (name, value) VALUES (?,?)', [name, value]);
  return value;
}
