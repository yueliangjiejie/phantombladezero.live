export type LegendEntry = {
  id: string;
  name: string;
  message: string;
  score: number | null;
  created_at: number;
  badge?: string | null;
};

// A Beijing day switches at 20:00 CST, which is 12:00 UTC year round.
export function currentBeijingBoardStart(now = Date.now()): number {
  const date = new Date(now);
  const noon = Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate(),
    12
  );
  return now >= noon ? noon : noon - 86_400_000;
}

export function wallSelection(entries: LegendEntry[], now = Date.now()) {
  const scored = entries
    .filter((entry) => entry.score !== null)
    .sort(
      (a, b) => (b.score ?? 0) - (a.score ?? 0) || a.created_at - b.created_at
    );
  const highIds = new Set(
    scored.slice(0, Math.ceil(scored.length * 0.3)).map((entry) => entry.id)
  );
  const high = entries.filter((entry) => highIds.has(entry.id));
  const ordinary = entries.filter((entry) => !highIds.has(entry.id));
  const shift = Math.floor(now / 3_600_000);
  const rotate = (items: LegendEntry[], count: number) =>
    Array.from(
      { length: Math.min(count, items.length) },
      (_, index) => items[(shift + index) % items.length]
    );
  const featured = [...rotate(high, 7), ...rotate(ordinary, 3)];
  const used = new Set(featured.map((entry) => entry.id));
  if (featured.length < 10) {
    featured.push(
      ...entries
        .filter((entry) => !used.has(entry.id))
        .slice(0, 10 - featured.length)
    );
  }
  return featured.map((entry) => ({ ...entry, high: highIds.has(entry.id) }));
}
