const MAC_MANIFEST = '/manifest-mac.webmanifest';
const DARK_MANIFEST = '/manifest-dark.webmanifest';

/** The manifest for this device, or null for the one the page already links. */
export function platformManifest(userAgent: string, isDark: boolean): string | null {
  // Chrome puts the maskable icon both in the Mac Dock and on Android, and a glyph large enough for the Dock gets too close to the edge of a round Android icon.
  if (userAgent.includes('Macintosh')) return MAC_MANIFEST;
  // Chrome ignores `color_scheme_dark`, and an installed Android app keeps `background_color` as the colour of its launch screen and window.
  return isDark ? DARK_MANIFEST : null;
}

export function applyPlatformManifest(): void {
  const manifest = platformManifest(navigator.userAgent, window.matchMedia('(prefers-color-scheme: dark)').matches);
  if (manifest) document.querySelector('link[rel="manifest"]')?.setAttribute('href', manifest);
}
