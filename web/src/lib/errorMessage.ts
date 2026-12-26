const BOTH_FAILED = 'Neither the API nor the local model could answer.';
const SERVER_FAILED = 'Something went wrong on the server. Try again in a moment.';
const APP_UNREACHABLE = "Curtain can't be reached. Check your connection, then try again.";
const APP_STARTING = "Curtain isn't answering yet. It may be restarting, so try again in a minute.";

// The first match wins, so a text that lists several failures comes before the failures it lists. Those also appear in the activity list, long after they happened, hence the past tense.
const FRIENDLY_TEXTS: readonly [RegExp, string][] = [
  [/; local fallback: /, BOTH_FAILED],
  [/^\S+: .+; \S+: /s, 'None of the API models could answer.'],
  [/^(failed to fetch|load failed|networkerror)/i, APP_UNREACHABLE],
  [/^request failed \(50[234]\)$/i, APP_STARTING],
  [/^(request failed \(5\d\d\)|internal error)$/i, SERVER_FAILED],
  [/^(request failed \(403\)|forbidden)$/i, "This Tailscale account isn't allowed to use Curtain."],
  [/^request body too large$/, 'This text is too long.'],
  [/^not monitored$/, "This contact isn't moderated any more."],
  [/^audit log entry not found$/, "This message isn't in the activity list any more."],
  [/returned 40[13]\b/, 'The API refused the key.'],
  [/returned 402\b/, 'The API account had no credit left.'],
  [/returned 404\b/, 'The API found nothing at this address, or no model with this name.'],
  [/returned 429\b/, "The API's usage limit was reached."],
  [/returned 5\d\d\b/, 'The API had a problem of its own.'],
  [/API base URL is not set/, 'No API address is set.'],
  [/API model is not set/, 'No API model is chosen.'],
  [/connection (closed|lost|terminated)/i, "WhatsApp wasn't connected."],
  [/timed? ?out/i, 'The answer took too long.'],
  [/fetch failed|ECONNREFUSED|ECONNRESET|ENOTFOUND|EAI_AGAIN/, "The AI model's server couldn't be reached."],
];

/** Puts an error's technical text in words for the person using the app. Text it doesn't know is kept, as a sentence. */
export function friendlyError(text: string): string {
  const known = FRIENDLY_TEXTS.find(([pattern]) => pattern.test(text));
  if (known) return known[1];
  const sentence = text.charAt(0).toUpperCase() + text.slice(1);
  return /[.!?]$/.test(sentence) ? sentence : `${sentence}.`;
}

export function rawErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export function errorMessage(error: unknown): string {
  return friendlyError(rawErrorMessage(error));
}
