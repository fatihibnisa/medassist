// Node.js side of the platform layer: SQLite file + uploads on disk.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

export const isWorker = false;
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

export function openDatabase(config) {
  const db = new DatabaseSync(config.dbFile);
  db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000; PRAGMA synchronous = NORMAL;');
  db.transaction = (fn) => {
    db.exec('BEGIN IMMEDIATE');
    try { const r = fn(); db.exec('COMMIT'); return r; }
    catch (e) { try { db.exec('ROLLBACK'); } catch { /* ignore */ } throw e; }
  };
  return db;
}

let uploadDir = '';
export function prepareDirs(dir) { uploadDir = dir; fs.mkdirSync(dir, { recursive: true }); }
const at = (name) => path.join(uploadDir, name);
export const saveFile = (name, buf) => fs.writeFileSync(at(name), buf, { mode: 0o640 });
export const readStored = (name) => (fs.existsSync(at(name)) ? fs.readFileSync(at(name)) : null);
export const removeStored = (name) => fs.rm(at(name), { force: true }, () => {});
export const hasStored = (name) => fs.existsSync(at(name));
export const sendStored = (res, name) => fs.createReadStream(at(name)).pipe(res);
