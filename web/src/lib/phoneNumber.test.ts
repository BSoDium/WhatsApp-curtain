import { expect, test } from 'vitest';
import { readableName, spacePhoneNumber } from './phoneNumber';

test.each([
  ['+33639980001', '+33 6 39 98 00 01'],
  ['+12025550143', '+1 202 555 0143'],
  ['+442079460018', '+44 20 7946 0018'],
])('spaces %s as its country does', (number, spaced) => {
  expect(spacePhoneNumber(number)).toBe(spaced);
});

test('keeps what is not a phone number', () => {
  expect(spacePhoneNumber('+999')).toBe('+999');
  expect(spacePhoneNumber('+123456789012345678')).toBe('+123456789012345678');
});

test('only a name that is a bare number is spaced', () => {
  expect(readableName('+33639980001')).toBe('+33 6 39 98 00 01');
  expect(readableName('Alice +33639980001')).toBe('Alice +33639980001');
});
