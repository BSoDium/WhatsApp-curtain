import { motion, useReducedMotion } from 'motion/react';

const ICON_URL = '/icons/icon-192.png';
const TILES = 15;
const OWN_TILE = 7;
const LAND_SPRING = { type: 'spring', visualDuration: 0.45, bounce: 0.45, delay: 0.28 } as const;

/** A home screen with blank neighbours, fading out towards the edges, on which the app's icon lands. */
export function InstallArt() {
  const reduceMotion = useReducedMotion();
  return (
    <div aria-hidden="true" className="[@media(max-height:28rem)]:hidden -mx-4 -mt-4 flex h-44 items-center justify-center overflow-hidden mask-[radial-gradient(closest-side,black_35%,transparent)]">
      <div className="grid shrink-0 grid-cols-5 gap-5">
        {Array.from({ length: TILES }, (_, index) => (
          <div key={index} className="size-16 rounded-[1rem] bg-foreground/7">
            {index === OWN_TILE && (
              <motion.img
                src={ICON_URL}
                alt=""
                draggable={false}
                className="size-full rounded-[inherit] shadow-lg shadow-black/15"
                initial={reduceMotion ? false : { scale: 1.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={LAND_SPRING}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
