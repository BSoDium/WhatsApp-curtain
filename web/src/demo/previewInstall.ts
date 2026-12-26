import { setInstallOffer, watchForInstallOffer, type InstallDevice } from '@/lib/installOffer';

const DEVICES: InstallDevice[] = ['iphone', 'android', 'desktop'];

/** The demo doesn't suggest installing itself. `?install` does, on every visit, wherever the browser can really install it. `?install=iphone` (or android, desktop) only shows what the card looks like there, and its button installs nothing. */
export function previewInstall(search: string): void {
  const wanted = new URLSearchParams(search).get('install');
  if (wanted === null) return;
  const device = DEVICES.find((name) => name === wanted);
  if (!device) {
    watchForInstallOffer({ again: true });
    return;
  }
  setInstallOffer({ device, install: device === 'iphone' ? undefined : async () => {} });
}
