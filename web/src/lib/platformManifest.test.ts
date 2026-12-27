import { expect, test } from 'vitest';
import { platformManifest } from './platformManifest';

const ANDROID = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 Chrome/159.0.0.0 Mobile Safari/537.36';
const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/159.0.0.0 Safari/537.36';

test('a dark phone gets the manifest with a dark background', () => {
  expect(platformManifest(ANDROID, true)).toBe('/manifest-dark.webmanifest');
});

test('a light phone keeps the manifest that the page links', () => {
  expect(platformManifest(ANDROID, false)).toBeNull();
});

test('a Mac gets its own icon in both themes', () => {
  expect(platformManifest(MAC, true)).toBe('/manifest-mac.webmanifest');
  expect(platformManifest(MAC, false)).toBe('/manifest-mac.webmanifest');
});
