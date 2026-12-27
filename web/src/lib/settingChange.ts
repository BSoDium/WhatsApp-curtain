import type { SavedChange } from './saveFeedback';
import type { Setting } from './types';

/** Whether saving this would change nothing. A number typed another way, such as 3.0 for 3, is still the same number. */
export function isSameValue(setting: Setting, value: string): boolean {
  if (value === setting.value) return true;
  return setting.type !== 'string' && value.trim() !== '' && Number(value) === Number(setting.value);
}

function outcomeOf({ type, secret }: Setting, value: string): string {
  if (type === 'bool') return value === '1' ? 'Turned on' : 'Turned off';
  return secret && value === '' ? 'Removed' : 'Saved';
}

/** The old value of a secret never reaches the browser. The server also drops the API key when the address changes, so going back would leave the address without its key. */
function canRestore(settings: Setting[], setting: Setting): boolean {
  if (setting.secret) return false;
  return setting.key !== 'LLM_BASE_URL' || !settings.some(({ key, value }) => key === 'LLM_API_KEY' && value !== '');
}

export function settingChange(settings: Setting[], setting: Setting, value: string, save: (value: string) => Promise<unknown>): SavedChange {
  return {
    label: setting.label,
    outcome: outcomeOf(setting, value),
    from: setting.value,
    to: value,
    restore: canRestore(settings, setting) ? () => save(setting.value) : undefined,
  };
}
