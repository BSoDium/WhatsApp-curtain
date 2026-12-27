import { describe, expect, it, vi } from 'vitest';
import { isSameValue, settingChange } from './settingChange';
import type { Setting } from './types';

const setting = (patch: Partial<Setting>): Setting => ({ key: 'STRIKE_THRESHOLD', section: 'strikes', label: 'Strikes before a block', description: '', type: 'int', value: '3', default: '3', ...patch });

describe('isSameValue', () => {
  it.each([
    ['3', true],
    ['3.0', true],
    ['03', true],
    ['4', false],
    ['', false],
  ])('a stored 3 and a typed "%s": %s', (typed, same) => {
    expect(isSameValue(setting({}), typed)).toBe(same);
  });

  it('does not take an empty field for a stored 0', () => {
    expect(isSameValue(setting({ value: '0' }), ' ')).toBe(false);
  });

  it('compares text exactly', () => {
    expect(isSameValue(setting({ type: 'string', value: '1' }), '1.0')).toBe(false);
  });
});

describe('settingChange', () => {
  it('brings the old value back', async () => {
    const save = vi.fn(async () => {});
    await settingChange([], setting({}), '5', save).restore?.();
    expect(save).toHaveBeenCalledWith('3');
  });

  it('says which way a switch went', () => {
    const flag = setting({ type: 'bool', value: '0' });
    expect(settingChange([], flag, '1', async () => {}).outcome).toBe('Turned on');
    expect(settingChange([], flag, '0', async () => {}).outcome).toBe('Turned off');
  });

  it("can't bring back a secret, or an address whose key the server dropped", () => {
    const address = setting({ key: 'LLM_BASE_URL', type: 'string', value: 'https://a.example' });
    const key = setting({ key: 'LLM_API_KEY', type: 'string', secret: true, value: '••••' });
    expect(settingChange([address, key], key, '', async () => {})).toMatchObject({ outcome: 'Removed', restore: undefined });
    expect(settingChange([address, key], address, 'https://b.example', async () => {}).restore).toBeUndefined();
    expect(settingChange([address, { ...key, value: '' }], address, 'https://b.example', async () => {}).restore).toBeDefined();
  });
});
