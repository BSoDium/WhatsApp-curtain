/** The page showing between two cards of the messages table, whose rows cannot have a margin. One cell, because a narrow table has a single column. */
export function ActivityCardGap() {
  return (
    <tr aria-hidden="true">
      <td className="h-2 p-0 @[64rem]:h-3" />
    </tr>
  );
}
