import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { rmSync } from 'node:fs';

process.env.DB_PATH = 'data/test-strike-view.test.sqlite';

const { viewStrikes } = await import('./strike-view.ts');
const { handleBurst } = await import('../pipeline/moderation-pipeline.ts');
const { addMonitored, setEscalationEnabled } = await import('./monitored-contacts.ts');
const { getAuditLogPage, logMessage } = await import('./audit-log.ts');
const { createBlock, getActiveBlock, setUnblockAt } = await import('./blocks.ts');
const { markCorrection } = await import('./corrections.ts');
const { setSetting } = await import('./settings.ts');

const COOLDOWN_MS = 300_000;
setSetting('SHADOW_MODE', '0');
setSetting('STRIKE_THRESHOLD', '2');
setSetting('STRIKE_COOLDOWN_MS', String(COOLDOWN_MS));

after(() => {
  for (const ext of ['', '-wal', '-shm']) rmSync(`${process.env.DB_PATH}${ext}`, { force: true });
});

const FLAGGED = { ok: true, flagged: true, category: 'insult', reason: 'rude' } as const;
const PASSED = { ok: true, flagged: false, category: 'none', reason: '' } as const;

function send(contactId: string, texts: string[]) {
  const messages = texts.map((text) => ({ text, key: { id: `${contactId}-${text}` }, timestamp: Date.now() }));
  return handleBurst(
    { contactId, messages },
    {
      deleteForMe: async () => {},
      sendWarning: async () => {},
      block: async () => {},
      generateWarning: async () => ({ ok: true, text: 'Stop.' }),
      classify: async ({ message }) => (message.startsWith('bad') ? FLAGGED : PASSED),
    },
  );
}

function strikesOf(contactId: string) {
  const entries = getAuditLogPage({ contactId });
  const strikes = viewStrikes(entries);
  return Object.fromEntries(entries.map((entry) => [entry.message, strikes.get(entry.id)]));
}

function logOldStrike(contactId: string, createdAt: number): number {
  const id = logMessage({ contactId, direction: 'them', message: 'old', classification: FLAGGED, action: 'delete+warn', createdAt });
  logMessage({ contactId, direction: 'me', message: 'old warning', classification: PASSED, action: 'warning_sent', createdAt });
  return id;
}

test('a burst, its warning and what follows within the cooldown share one strike', async () => {
  const contact = 'burst@s.whatsapp.net';
  addMonitored(contact);
  await send(contact, ['bad 1', 'fine', 'bad 2']);
  await send(contact, ['bad 3']);

  const strikes = strikesOf(contact);

  assert.deepEqual(strikes['bad 1'], { id: strikes['bad 1']?.id, tally: { count: 1, limit: 2 }, messages: 3, blocked: false, undone: false });
  for (const message of ['bad 2', 'Stop.', 'bad 3']) assert.deepEqual(strikes[message], strikes['bad 1']);
  assert.equal(strikes.fine, undefined);
});

test('separate bursts have a strike each, and the last keeps its block even once that was changed by hand', async (t) => {
  const contact = 'blocked@s.whatsapp.net';
  addMonitored(contact);
  setSetting('STRIKE_COOLDOWN_MS', '0');
  t.after(() => setSetting('STRIKE_COOLDOWN_MS', String(COOLDOWN_MS)));
  await send(contact, ['bad 1']);
  await send(contact, ['bad 2']);
  setUnblockAt(getActiveBlock(contact)?.id ?? -1, null);

  const strikes = strikesOf(contact);

  assert.notEqual(strikes['bad 1']?.id, strikes['bad 2']?.id);
  assert.equal(strikes['bad 1']?.blocked, false);
  assert.equal(strikes['bad 2']?.blocked, true);
  assert.deepEqual(strikes['bad 2']?.tally, { count: 2, limit: 2 });
});

test('a strike has no limit for a contact who is never blocked automatically', async () => {
  const contact = 'never-blocked@s.whatsapp.net';
  addMonitored(contact);
  setEscalationEnabled(contact, false);
  await send(contact, ['bad 1']);

  assert.deepEqual(strikesOf(contact)['bad 1']?.tally, { count: 1, limit: null });
});

test('a strike whose every message was restored is undone', async () => {
  const contact = 'undone@s.whatsapp.net';
  addMonitored(contact);
  await send(contact, ['bad 1']);
  markCorrection(strikesOf(contact)['bad 1']?.id ?? -1, 'false_positive');

  assert.equal(strikesOf(contact)['bad 1']?.undone, true);
});

test('a strike from before the tally was recorded is still grouped, and still names its block', () => {
  const contact = 'old@s.whatsapp.net';
  const id = logOldStrike(contact, Date.now());
  createBlock(contact, null, id);

  assert.deepEqual(strikesOf(contact)['old warning'], { id, tally: null, messages: 1, blocked: true, undone: false });
});

test('a removal still waiting for its own warning is not counted in an older strike', () => {
  const contact = 'pending@s.whatsapp.net';
  logOldStrike(contact, Date.now() - 2 * COOLDOWN_MS);
  logMessage({ contactId: contact, direction: 'them', message: 'new', classification: FLAGGED, action: 'delete' });

  const strikes = strikesOf(contact);

  assert.equal(strikes.new, undefined);
  assert.equal(strikes.old?.messages, 1);
});

test('messages whose warning failed belong to no strike', () => {
  const contact = 'warn-failed@s.whatsapp.net';
  logOldStrike(contact, Date.now());
  logMessage({ contactId: contact, direction: 'them', message: 'first', classification: FLAGGED, action: 'warn_failed' });
  logMessage({ contactId: contact, direction: 'them', message: 'second', classification: FLAGGED, action: 'delete' });

  const strikes = strikesOf(contact);

  assert.equal(strikes.first, undefined);
  assert.equal(strikes.second, undefined);
});
