import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { closeMessageSecretStores, openMessageSecretStore } from './message-secret-store.ts';

const DB_FILE = 'message-secrets.sqlite';
const RECORD = { secret: new Uint8Array([1, 2, 3]) };

async function withDir(run: (dir: string) => Promise<void> | void) {
  const dir = await mkdtemp(join(tmpdir(), 'message-secrets-'));
  try {
    await run(dir);
  } finally {
    closeMessageSecretStores();
    await rm(dir, { recursive: true, force: true });
  }
}

test('secrets survive a restart, and a null record deletes one', async () => {
  await withDir((dir) => {
    openMessageSecretStore(dir).set({ a: RECORD, b: RECORD });
    closeMessageSecretStores();

    const reopened = openMessageSecretStore(dir);
    assert.deepEqual([...reopened.listIds()], ['a', 'b']);
    reopened.set({ a: null });
    assert.deepEqual(reopened.get(['a']), {});
    assert.deepEqual(new Uint8Array(reopened.get(['b']).b.secret), RECORD.secret);
  });
});

test('a reconnect shares the connection the previous socket is still using', async () => {
  await withDir((dir) => assert.equal(openMessageSecretStore(dir), openMessageSecretStore(dir)));
});

test('a corrupt database is set aside and replaced by an empty one', async () => {
  await withDir(async (dir) => {
    await writeFile(join(dir, DB_FILE), 'not a database '.repeat(100));

    const store = openMessageSecretStore(dir);
    store.set({ a: RECORD });
    assert.deepEqual([...store.listIds()], ['a']);
    assert.ok((await readdir(dir)).some((name) => name.startsWith(`${DB_FILE}.corrupt-`)));
  });
});

test('a database that cannot be opened falls back to memory instead of throwing', async () => {
  await withDir(async (dir) => {
    await mkdir(join(dir, DB_FILE));

    const store = openMessageSecretStore(dir);
    store.set({ a: RECORD });
    assert.deepEqual([...store.listIds()], ['a']);
  });
});
