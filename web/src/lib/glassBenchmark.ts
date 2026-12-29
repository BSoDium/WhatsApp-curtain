import { getGlassEngine, settled, type GlassLens, type GlassView } from '@/components/liquid-glass/engine';
import { PANEL_GLASS } from '@/lib/glassLook';

// Half of a frame at 30 a second, which is where a phone in low power mode holds every page. The rest is for the page itself.
const FRAME_LIMIT_MS = 16;
const FRAMES_PER_ROUND = 4;
// Only a device that hasn't passed yet needs another round. They are spread out, so that one busy moment can't cover them all.
const MAX_ROUNDS = 5;
const PAUSE_MS = 2000;

// The profile menu, the largest glass that moves.
const WIDTH_PX = 320;
const HEIGHT_PX = 360;
const MARGIN_PX = 40;
const RADIUS_PX = 24;
const DESIGN_HEIGHT = 120;

const WHITE: GlassLens['color'] = [1, 1, 1];

function paintPage(back: CanvasRenderingContext2D): void {
  back.fillStyle = '#ffffff';
  back.fillRect(0, 0, WIDTH_PX + MARGIN_PX * 2, HEIGHT_PX + MARGIN_PX * 2);
}

const MENU: GlassLens = {
  left: 0,
  top: 0,
  width: WIDTH_PX + MARGIN_PX * 2,
  height: HEIGHT_PX + MARGIN_PX * 2,
  unit: HEIGHT_PX / DESIGN_HEIGHT,
  cx: MARGIN_PX + WIDTH_PX / 2,
  cy: MARGIN_PX + HEIGHT_PX / 2,
  hx: WIDTH_PX / 2,
  hy: HEIGHT_PX / 2,
  radius: RADIUS_PX,
  bodyX: 0,
  bevel: 10,
  shadow: 0.05,
  shadowSoftness: 26,
  shadowOffset: 8,
  strength: 1,
  color: WHITE,
  surface: WHITE,
  edgeClear: 0.2,
  refraction: { paint: paintPage, refract: 0, magnify: 0, dispersion: 0, blurCenter: 0.35, blurEdge: 2.2, frost: PANEL_GLASS.tint, blur: PANEL_GLASS.blur },
  cursorLight: false,
  screenX: 0,
  screenY: 0,
};

/** Draws the menu's glass off the page and times each frame until the graphics chip is done with it. */
function timeFrames(): Promise<number[]> {
  const engine = getGlassEngine();
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const pixel = document.createElement('canvas').getContext('2d');
  if (!engine || !ctx || !pixel) return Promise.resolve([]);

  return new Promise((resolve) => {
    const times: number[] = [];
    let startedAt = 0;
    const view: GlassView = {
      canvas,
      ctx,
      dirty: true,
      visible: true,
      step: () => times.length < FRAMES_PER_ROUND,
      lens: () => {
        startedAt = performance.now();
        return MENU;
      },
      drawn: () => {
        // Drawing only queues the work, and the engine puts it on the canvas later still. Reading a pixel waits for it.
        pixel.drawImage(settled(canvas), MENU.cx, MENU.cy, 1, 1, 0, 0, 1, 1);
        pixel.getImageData(0, 0, 1, 1);
        times.push(performance.now() - startedAt);
        if (times.length === FRAMES_PER_ROUND) finish();
      },
      lost: () => finish(),
    };
    function finish(): void {
      engine?.remove(view);
      resolve(times);
    }
    engine.add(view);
  });
}

/**
 * Whether this device draws glass fast enough to move it. Null when it couldn't be measured.
 *
 * Other work can only make a frame slower, never faster, so one fast frame is
 * proof enough, and the device only fails when every frame of every round was slow.
 */
export async function drawsGlassFast(timeRound = timeFrames, pauseMs = PAUSE_MS): Promise<boolean | null> {
  let measured = false;
  for (let round = 0; round < MAX_ROUNDS; round++) {
    if (round > 0) await new Promise((resolve) => setTimeout(resolve, pauseMs));
    const times = await timeRound();
    if (times.some((time) => time <= FRAME_LIMIT_MS)) return true;
    measured ||= times.length > 0;
  }
  return measured ? false : null;
}
