export const newRowId = () => crypto.randomUUID();

export function moveItem<Item>(items: Item[], from: number, to: number): Item[] {
  const next = items.filter((_, index) => index !== from);
  next.splice(to, 0, items[from]!);
  return next;
}
