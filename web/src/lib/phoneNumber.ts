import { parsePhoneNumberFromString } from 'libphonenumber-js/min';

const UNSPACED_NUMBER = /^\+\d+$/;
// Parsing is slow next to a lookup, and every contact without a name goes through it on every refresh.
const spacedNumbers = new Map<string, string>();

/** Spaces a number such as +33639980001 the way its country writes it. One that fits no country's numbering is kept as it is. */
export function spacePhoneNumber(number: string): string {
  const known = spacedNumbers.get(number);
  if (known !== undefined) return known;
  const parsed = parsePhoneNumberFromString(number);
  const spaced = parsed?.isPossible() ? parsed.formatInternational() : number;
  spacedNumbers.set(number, spaced);
  return spaced;
}

/** The server names a contact it has no name for by their number. */
export function readableName(name: string): string {
  return UNSPACED_NUMBER.test(name) ? spacePhoneNumber(name) : name;
}
