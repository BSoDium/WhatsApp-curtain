export type GlassLook = 'glass' | 'solid';
export type GlassReason = 'fast' | 'slow' | 'transparency' | 'untested';

interface GlassFacts {
  // Null until someone picks the look that isn't recommended.
  override: GlassLook | null;
  // Null until the benchmark has run.
  fast: boolean | null;
  reducedTransparency: boolean;
}

export interface GlassChoice {
  look: GlassLook;
  recommended: GlassLook;
  reason: GlassReason;
}

function reasonFor({ fast, reducedTransparency }: GlassFacts): GlassReason {
  if (reducedTransparency) return 'transparency';
  if (fast === null) return 'untested';
  return fast ? 'fast' : 'slow';
}

/** What suits this device, and what it is set to. */
export function chooseGlass(facts: GlassFacts): GlassChoice {
  const reason = reasonFor(facts);
  const recommended = reason === 'fast' || reason === 'untested' ? 'glass' : 'solid';
  return { look: facts.override ?? recommended, recommended, reason };
}
