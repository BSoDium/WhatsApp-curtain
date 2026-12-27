import { beforeEach, expect, test, vi } from 'vitest';

const drawsGlassFast = vi.hoisted(() => vi.fn<() => Promise<boolean | null>>());
vi.mock('@/lib/glassBenchmark', () => ({ drawsGlassFast }));

/** Loads the module anew, as a page load does. */
async function visit() {
  vi.resetModules();
  return import('./solidGlass');
}

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener: vi.fn() }));
  vi.stubGlobal('requestIdleCallback', (task: () => void) => task());
  drawsGlassFast.mockReset();
});

test('tests a device once and keeps the answer', async () => {
  drawsGlassFast.mockResolvedValue(false);
  const first = await visit();
  first.testNewDevice();
  await vi.waitFor(() => expect(first.prefersSolidGlass()).toBe(true));
  const second = await visit();
  second.testNewDevice();
  expect(second.prefersSolidGlass()).toBe(true);
  expect(drawsGlassFast).toHaveBeenCalledTimes(1);
});

test('keeps a choice against the recommendation, until the recommended look is chosen', async () => {
  localStorage.setItem('glass-speed', 'slow');
  (await visit()).chooseGlassLook('glass');
  const next = await visit();
  expect(next.prefersSolidGlass()).toBe(false);
  next.chooseGlassLook('solid');
  expect(localStorage.getItem('glass-look')).toBeNull();
});

test('tries again on the next visit when nothing could be measured', async () => {
  drawsGlassFast.mockResolvedValue(null);
  await (await visit()).testGlassSpeed();
  expect(localStorage.getItem('glass-speed')).toBeNull();
});
