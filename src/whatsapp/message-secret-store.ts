import { renameSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { BufferJSON } from '@whiskeysockets/baileys';
import type { MessageSecretRecord } from '@whiskeysockets/baileys';
import { createLogger } from '../cli/logger.ts';

const logger = createLogger('message-secrets');

const DB_FILE = 'message-secrets.sqlite';
const IN_MEMORY = ':memory:';
const CORRUPT_SUFFIX = 'corrupt';
const WAL_SUFFIXES = ['-wal', '-shm'];
const SQLITE_CORRUPT = 11;
const SQLITE_NOTADB = 26;

export interface MessageSecretStore {
  get: (ids: string[]) => Record<string, MessageSecretRecord>;
  set: (records: Record<string, MessageSecretRecord | null>) => void;
  listIds: () => Iterable<string>;
}

interface OpenStore extends MessageSecretStore {
  close: () => void;
}

function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

function isCorrupt(err: unknown): boolean {
  const { errcode } = err as { errcode?: number };
  return errcode === SQLITE_CORRUPT || errcode === SQLITE_NOTADB;
}

function openDatabase(path: string): DatabaseSync {
  const db = new DatabaseSync(path);
  try {
    db.exec('PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL;');
    db.exec('CREATE TABLE IF NOT EXISTS message_secrets (id TEXT PRIMARY KEY, record TEXT NOT NULL) WITHOUT ROWID;');
    return db;
  } catch (err) {
    db.close();
    throw err;
  }
}

function setAside(path: string): void {
  const quarantinePath = `${path}.${CORRUPT_SUFFIX}-${Date.now()}`;
  renameSync(path, quarantinePath);
  for (const suffix of WAL_SUFFIXES) {
    try {
      renameSync(`${path}${suffix}`, `${quarantinePath}${suffix}`);
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code !== 'ENOENT') throw err;
    }
  }
  logger.error({ quarantinedTo: quarantinePath }, 'stored message secrets are corrupt; starting an empty store');
}

function openOrFallBack(path: string): DatabaseSync {
  try {
    try {
      return openDatabase(path);
    } catch (err) {
      if (!isCorrupt(err)) throw err;
      setAside(path);
      return openDatabase(path);
    }
  } catch (err) {
    logger.error({ error: errorMessage(err) }, 'could not open the message secret store; keeping secrets in memory until the next restart');
    return openDatabase(IN_MEMORY);
  }
}

function createStore(db: DatabaseSync): OpenStore {
  const select = db.prepare('SELECT record FROM message_secrets WHERE id = ?');
  const upsert = db.prepare('INSERT INTO message_secrets (id, record) VALUES (?, ?) ON CONFLICT (id) DO UPDATE SET record = excluded.record');
  const remove = db.prepare('DELETE FROM message_secrets WHERE id = ?');
  const selectIds = db.prepare('SELECT id FROM message_secrets');

  return {
    get: (ids) => {
      const found: Record<string, MessageSecretRecord> = {};
      for (const id of ids) {
        const row = select.get(id);
        if (row) found[id] = JSON.parse(String(row.record), BufferJSON.reviver);
      }
      return found;
    },
    set: (records) => {
      db.exec('BEGIN IMMEDIATE');
      try {
        for (const [id, record] of Object.entries(records)) {
          if (record) upsert.run(id, JSON.stringify(record, BufferJSON.replacer));
          else remove.run(id);
        }
        db.exec('COMMIT');
      } catch (err) {
        if (db.isTransaction) db.exec('ROLLBACK');
        throw err;
      }
    },
    listIds: () => selectIds.all().map(({ id }) => String(id)),
    close: () => db.close(),
  };
}

const openStores = new Map<string, OpenStore>();

/**
 * Where Baileys keeps the secret of every message it sees, which it needs to
 * read a later encrypted edit of that message. One small database in `dir`
 * rather than a file per message, shared by every reconnect of the process.
 *
 * Never throws on open: a corrupt file is renamed aside, and any other failure
 * falls back to memory, because losing secrets must not keep WhatsApp offline.
 */
export function openMessageSecretStore(dir: string): MessageSecretStore {
  const opened = openStores.get(dir);
  if (opened) return opened;
  const store = createStore(openOrFallBack(join(dir, DB_FILE)));
  openStores.set(dir, store);
  return store;
}

/** For graceful shutdown and tests; a later open of the same directory starts a new connection. */
export function closeMessageSecretStores(): void {
  for (const store of openStores.values()) store.close();
  openStores.clear();
}
