import { TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { WIDE_HEADER } from '@/lib/activityLayout';
import { cn } from '@/lib/utils';

const HEAD = 'h-9 px-4 text-muted-foreground';

/** Names the columns of a wide messages table and sets their widths, above its cards. */
export function ActivityColumns({ className }: { className?: string }) {
  return (
    <TableHeader className={cn(WIDE_HEADER, className)}>
      <TableRow className="border-0 hover:bg-transparent">
        <TableHead className={cn(HEAD, 'w-38')}>When</TableHead>
        <TableHead className={cn(HEAD, 'w-36')}>Contact</TableHead>
        <TableHead className={cn(HEAD, 'w-42')}>Action</TableHead>
        <TableHead className={cn(HEAD, 'w-44')}>Judged by</TableHead>
        <TableHead className={HEAD}>Message</TableHead>
      </TableRow>
    </TableHeader>
  );
}
