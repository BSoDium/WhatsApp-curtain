import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { TitleBarDragArea } from './components/TitleBarDragArea.tsx'
import { DemoBanner } from './demo/DemoBanner.tsx'
import { crowd, crowdSizeFromUrl } from './demo/crowd.ts'
import { createSeededBackend } from './demo/history.ts'
import { installDemoApi } from './demo/installDemoApi.ts'
import { previewInstall } from './demo/previewInstall.ts'
import { startSimulator } from './demo/simulator.ts'
import { initKeyboardOverlay } from './lib/keyboardOverlay.ts'
import { applyPlatformManifest } from './lib/platformManifest.ts'
import { initSystemTheme } from './lib/theme.ts'
import App from './App.tsx'

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Root element was not found');

const backend = createSeededBackend(Date.now(), crowd(crowdSizeFromUrl(window.location.search)));
installDemoApi(backend);
startSimulator(backend);
initSystemTheme();
initKeyboardOverlay();
<<<<<<< HEAD
applyPlatformManifest();
=======
applyMacManifest();
previewInstall(window.location.search);
>>>>>>> origin/main

createRoot(rootElement).render(
  <StrictMode>
    <TitleBarDragArea />
    <App />
    <DemoBanner />
  </StrictMode>,
)
