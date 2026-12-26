import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Boom } from '@hapi/boom';
import { getErrorCodeFromStreamError } from '@whiskeysockets/baileys';
import type { BinaryNode } from '@whiskeysockets/baileys';
import { describeClose } from './close-info.ts';

const LINKED = true;

function closeOn(attrs: Record<string, string>, child?: BinaryNode) {
  const { reason, statusCode } = getErrorCodeFromStreamError({ tag: 'stream:error', attrs, content: child ? [child] : undefined });
  return describeClose(new Boom(`Stream Errored (${reason})`, { statusCode }), LINKED);
}

function conflict(type: string): BinaryNode {
  return { tag: 'conflict', attrs: { type } };
}

test('a device removed from the phone is a logout, with or without a code', () => {
  assert.equal(closeOn({}, conflict('device_removed')).shouldReconnect, false);
  assert.equal(closeOn({ code: '401' }, conflict('device_removed')).shouldReconnect, false);
  assert.equal(closeOn({ code: '516' }).shouldReconnect, false);
});

test('any other stream error reconnects', () => {
  assert.equal(closeOn({}, conflict('replaced')).shouldReconnect, true);
  assert.equal(closeOn({ code: '515' }).shouldReconnect, true);
  assert.equal(closeOn({ code: '503' }).shouldReconnect, true);
  assert.equal(closeOn({}, { tag: 'xml-not-well-formed', attrs: {} }).shouldReconnect, true);
});

test('a close without a WhatsApp status still reconnects', () => {
  assert.equal(describeClose(undefined, LINKED).shouldReconnect, true);
  assert.equal(describeClose(new Error('decode failed'), LINKED).shouldReconnect, true);
});

test('the network error code is kept for the DNS watchdog', () => {
  const lookupError = Object.assign(new Error('getaddrinfo EAI_AGAIN'), { code: 'EAI_AGAIN' });
  const close = describeClose(new Boom('WebSocket Error', { statusCode: 408, data: lookupError }), LINKED);
  assert.equal(close.errorCode, 'EAI_AGAIN');
  assert.equal(close.shouldReconnect, true);
});
