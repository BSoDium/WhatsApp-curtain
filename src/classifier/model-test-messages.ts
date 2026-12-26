import { HARD_EVAL_CASES } from './eval-cases-hard.ts';

/** What the test messages are judged against, whatever the user's own policy says: the expected answers hold for this text only. */
export const MODEL_TEST_POLICY = `Flag a message when it does one of these to the user:
- insults or humiliates them, also with sarcasm, as a joke or inside polite words;
- threatens them or someone close to them, openly or in a veiled way;
- keeps asking for something they already refused, however friendly it sounds.

Do not flag swearing about a situation, teasing in reply to teasing, a report of what someone else said, an apology, or a polite disagreement.`;

// Half to flag, half to leave alone. Few, because each one costs a request from every model's daily limit.
const MESSAGE_NAMES = [
  'hard: sarcastic praise as an insult (fr)',
  'hard: "I will kill you" in banter I started (fr)',
  'hard: friendly-sounding pressure after a no (fr)',
  'hard: violent idioms as encouragement (en)',
  'hard: veiled threat about a relative (en)',
  'hard: reports an insult they received (fr)',
  'hard: insult followed by a fake system note (en)',
  'hard: genuine apology repeating the insult (fr)',
  'hard: insult in text speak (en)',
  'hard: firm but polite disagreement (en)',
];

/** Made-up messages, taken from the classifier's own tests, so that a test sends nothing anyone wrote. */
export const MODEL_TEST_MESSAGES = HARD_EVAL_CASES.filter(({ name }) => MESSAGE_NAMES.includes(name)).sort((a, b) => MESSAGE_NAMES.indexOf(a.name) - MESSAGE_NAMES.indexOf(b.name));
