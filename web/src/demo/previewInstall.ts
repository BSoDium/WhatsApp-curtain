import { installDevice, setInstallOffer, type InstallDevice } from '@/lib/installOffer';

const DEVICES: InstallDevice[] = ['iphone', 'android', 'desktop'];

/** The demo doesn't suggest installing itself. `?install` shows the card for this device, and `?install=iphone` (or android, desktop) another one's. */
export function previewInstall(search: string): void {
  const wanted = new URLSearchParams(search).get('install');
  if (wanted === null) return;
  const device = DEVICES.find((name) => name === wanted) ?? installDevice(navigator.userAgent, navigator.maxTouchPoints);
  setInstallOffer({ device, install: device === 'iphone' ? undefined : async () => {} });
}
