import { ChevronRight } from 'lucide-react';
import { ContactAvatar } from './ContactAvatar';
import { countOf } from '@/lib/countOf';
import type { Contact, WeekRecap } from '@/lib/types';

const MAX_CONTACTS = 5;

interface RecapContactsProps {
  senders: WeekRecap['contacts'];
  // For their photos.
  contacts: Contact[];
  onViewHistory: (contactId: string) => void;
}

function withPhoto({ id, name }: WeekRecap['contacts'][number], contacts: Contact[]): Contact {
  return { ...(contacts.find((contact) => contact.id === id) ?? { id, lastMessageAt: null, isSelf: false, allowSelf: false }), name };
}

/** Who the hidden messages came from. A row opens that contact's messages in Activity. */
export function RecapContacts({ senders, contacts, onViewHistory }: RecapContactsProps) {
  const others = senders.length - MAX_CONTACTS;
  return (
    <section aria-label="Who they came from" className="overflow-hidden rounded-2xl bg-group pt-3 pb-1">
      <h2 className="px-4 pb-1 text-[0.9375rem] leading-5 font-medium text-muted-foreground">Who they came from</h2>
      <ul>
        {senders.slice(0, MAX_CONTACTS).map((sender) => (
          <li key={sender.id} className="group/row">
            <button type="button" onClick={() => onViewHistory(sender.id)} className="flex w-full cursor-pointer items-center gap-3 pl-4 text-left outline-none hover:bg-group-hover focus-visible:bg-group-hover">
              <ContactAvatar contact={withPhoto(sender, contacts)} />
              <span className="flex min-w-0 flex-1 items-center gap-2 border-t py-3 pr-3 group-first/row:border-transparent">
                <span className="min-w-0 flex-1 truncate font-medium">{sender.name}</span>
                <span className="text-muted-foreground tabular-nums" aria-label={countOf(sender.count, 'message')}>
                  {sender.count}
                </span>
                <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              </span>
            </button>
          </li>
        ))}
      </ul>
      {others > 0 && <p className="ml-15 border-t py-3 text-sm text-muted-foreground">{`And ${countOf(others, 'other')}`}</p>}
    </section>
  );
}
