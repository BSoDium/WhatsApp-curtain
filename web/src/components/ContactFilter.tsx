import { useEffect, useMemo, useRef, useState, type UIEvent } from 'react';
import { Command } from 'cmdk';
import { Check, ChevronsUpDown, UsersRound } from 'lucide-react';
import { CHOICE_CAPSULE } from '@/lib/choiceCapsule';
import { matchesQuery, matchingNumber, namesakeFinder, numberLabel } from '@/lib/contact';
import { FIELD_CAPSULE } from '@/lib/fieldCapsule';
import { focusFieldWithoutKeyboard } from '@/lib/popoverFocus';
import type { Contact } from '@/lib/types';
import { cn } from '@/lib/utils';
import { ContactAvatar } from './ContactAvatar';
import { GrowingPopover } from './GrowingPopover';
import { SearchField } from './SearchField';

interface ContactFilterProps {
  contacts: Contact[];
  // Empty for everyone.
  value: string;
  onValueChange: (contactId: string) => void;
}

const EVERYONE = 'All contacts';
const EVERYONE_KEY = 'all';
// Drawing thousands of rows at once would hold up the opening, so more are added as the end comes near.
const ROWS_PER_STEP = 40;
const LOAD_AHEAD_PX = 400;
const ROW = 'flex h-11 cursor-pointer items-center gap-2.5 rounded-lg px-2 select-none data-[selected=true]:bg-foreground/8';

/** Narrows the messages to one contact, found by name or number. */
export function ContactFilter({ contacts, value, onValueChange }: ContactFilterProps) {
  const [open, setOpen] = useState(false);
  const chosenName = value === '' ? EVERYONE : (contacts.find((contact) => contact.id === value)?.name ?? value);

  return (
    <GrowingPopover
      open={open}
      onOpenChange={setOpen}
      trigger={
        <button type="button" data-glass-skip="" aria-label={`Filter by contact: ${chosenName}`} className={cn(CHOICE_CAPSULE, FIELD_CAPSULE, 'sm:w-44')}>
          <span className="truncate">{chosenName}</span>
          <ChevronsUpDown className="size-3.5 shrink-0 stroke-[2.4] text-foreground/60" aria-hidden="true" />
        </button>
      }
      align="start"
      aria-label="Filter by contact"
      // One height for every search, or it would shrink and switch sides of its button while in use.
      className="h-96 max-h-(--radix-popover-content-available-height) w-80"
      onOpenAutoFocus={focusFieldWithoutKeyboard}
    >
      <ContactChoices
        contacts={contacts}
        value={value}
        onChoose={(contactId) => {
          setOpen(false);
          if (contactId !== value) onValueChange(contactId);
        }}
      />
    </GrowingPopover>
  );
}

// Mounted with the popover, so it always opens on an empty search.
function ContactChoices({ contacts, value, onChoose }: { contacts: Contact[]; value: string; onChoose: (contactId: string) => void }) {
  const [search, setSearch] = useState('');
  const [rowLimit, setRowLimit] = useState(ROWS_PER_STEP);
  const listRef = useRef<HTMLDivElement>(null);
  const hasNamesake = useMemo(() => namesakeFinder(contacts), [contacts]);
  const query = search.trim().toLowerCase();
  const matches = query === '' ? chosenFirst(contacts, value) : contacts.filter((contact) => matchesQuery(contact, query));

  function searchFor(next: string): void {
    setSearch(next);
    setRowLimit(ROWS_PER_STEP);
  }

  // Once the new results are drawn, cmdk still scrolls to the row that was highlighted before them, so this waits for it.
  useEffect(() => {
    const frame = requestAnimationFrame(() => listRef.current?.scrollTo({ top: 0 }));
    return () => cancelAnimationFrame(frame);
  }, [query]);

  function drawAhead({ currentTarget: list }: UIEvent<HTMLElement>): void {
    if (rowLimit < matches.length && list.scrollHeight - list.scrollTop - list.clientHeight < LOAD_AHEAD_PX) setRowLimit(rowLimit + ROWS_PER_STEP);
  }

  return (
    <Command label="Search by name or number" shouldFilter={false} defaultValue={value || EVERYONE_KEY} className="flex min-h-0 flex-1 flex-col outline-none">
      <div className="p-3 pb-2">
        {/* `asChild` hands the field what ties it to the highlighted row for a screen reader. */}
        <Command.Input asChild value={search} onValueChange={searchFor}>
          <SearchField label="Search by name or number" value={search} onValueChange={searchFor} />
        </Command.Input>
      </div>
      {query !== '' && matches.length === 0 && (
        <p role="status" className="flex flex-1 items-center justify-center px-4 pb-12 text-center text-muted-foreground">
          No contact matches.
        </p>
      )}
      <Command.List label="Contacts" ref={listRef} onScroll={drawAhead} className={cn('min-h-0 flex-1 scroll-py-2 overflow-y-auto overscroll-contain px-2 [overflow-anchor:none] pb-2', query !== '' && matches.length === 0 && 'hidden')}>
        {query === '' && (
          <Command.Item value={EVERYONE_KEY} className={ROW} onSelect={() => onChoose('')}>
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-foreground/10" aria-hidden="true">
              <UsersRound className="size-3.5" />
            </span>
            <span className="min-w-0 flex-1 truncate font-medium">{EVERYONE}</span>
            {value === '' && <ChosenMark />}
          </Command.Item>
        )}
        {matches.slice(0, rowLimit).map((contact) => {
          const number = numberFound(contact, query) ?? (hasNamesake(contact) ? contact.id : undefined);
          return (
            <Command.Item key={contact.id} value={contact.id} className={ROW} onSelect={() => onChoose(contact.id)}>
              <ContactAvatar contact={contact} size="sm" />
              <span className="min-w-0 flex-1 truncate font-medium">{contact.name}</span>
              {number && <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{numberLabel(number)}</span>}
              {contact.id === value && <ChosenMark />}
            </Command.Item>
          );
        })}
      </Command.List>
    </Command>
  );
}

function ChosenMark() {
  return <Check className="size-4 shrink-0" aria-label="Chosen" />;
}

function chosenFirst(contacts: Contact[], chosenId: string): Contact[] {
  const chosen = contacts.find((contact) => contact.id === chosenId);
  return chosen ? [chosen, ...contacts.filter((contact) => contact !== chosen)] : contacts;
}

/** The number a contact was found by, when their name doesn't match the search. */
function numberFound(contact: Contact, query: string): string | undefined {
  return contact.name.toLowerCase().includes(query) ? undefined : matchingNumber(contact, query);
}
