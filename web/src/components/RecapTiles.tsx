import { Ban, PhoneOff, ScanSearch, TriangleAlert } from 'lucide-react';
import { StatTile } from './StatTile';
import { cn } from '@/lib/utils';
import type { TileLook } from '@/lib/statTiles';
import type { WeekRecap } from '@/lib/types';

type CountKey = 'checked' | 'warnings' | 'blocks' | 'nuisanceCalls';

const TILES: (TileLook & { key: CountKey })[] = [
  { key: 'checked', label: 'Checked', icon: ScanSearch },
  { key: 'warnings', label: 'Warnings', icon: TriangleAlert, tone: 'warning' },
  { key: 'blocks', label: 'Blocks', icon: Ban, tone: 'warning' },
  { key: 'nuisanceCalls', label: 'Nuisance calls', icon: PhoneOff, tone: 'warning' },
];

/** Its columns go by the container around it. `className` can change them, and make the tiles fill a taller column. */
export function RecapTiles({ recap, className }: { recap: WeekRecap | null; className?: string }) {
  return (
    <dl className={cn('grid grid-cols-2 gap-2 @xl:grid-cols-4 @xl:gap-3', className)} aria-busy={!recap}>
      {TILES.map((tile) => (
        <StatTile key={tile.key} def={tile} value={recap && recap[tile.key]} />
      ))}
    </dl>
  );
}
