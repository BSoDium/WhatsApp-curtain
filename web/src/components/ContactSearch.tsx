import { useRef } from 'react';
import { useFindShortcut } from '@/lib/useFindShortcut';
import { Search } from 'lucide-react';
import { GlassInput } from '@/components/liquid-glass/glass-input';
import { FIELD_GLASS } from '@/lib/glassLook';
import { useSolidGlass } from '@/lib/solidGlass';
import { SearchField } from './SearchField';

interface ContactSearchProps {
  query: string;
  onQueryChange: (query: string) => void;
  // The browser's own search would miss the contacts that aren't drawn, so its shortcut comes here.
  takesFindShortcut: boolean;
}

const LABEL = 'Search by name or number';

/** The page's search field: glass whose clear button parts from it as a drop. */
export function ContactSearch({ query, onQueryChange, takesFindShortcut }: ContactSearchProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  useFindShortcut(inputRef, takesFindShortcut);

  const solid = useSolidGlass();
  const shared = { ref: inputRef, 'aria-keyshortcuts': 'Meta+F Control+F', value: query, onValueChange: onQueryChange };

  if (!solid) {
    return <GlassInput {...FIELD_GLASS} {...shared} type="search" placeholder={LABEL} aria-label={LABEL} clearLabel="Clear search" start={<Search aria-hidden="true" />} className="w-full" inputClassName="[&::-webkit-search-cancel-button]:hidden" />;
  }
  return <SearchField {...shared} label={LABEL} className="bg-group dark:bg-group" />;
}
