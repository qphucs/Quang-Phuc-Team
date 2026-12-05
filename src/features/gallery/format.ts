const VN = "Asia/Ho_Chi_Minh";

/** "Tháng 12/2026" for a photo's date, in Vietnam time. */
export function monthLabel(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: VN, month: "numeric", year: "numeric" }).formatToParts(
    date,
  );
  const month = parts.find((p) => p.type === "month")?.value ?? "";
  const year = parts.find((p) => p.type === "year")?.value ?? "";
  return `Tháng ${month}/${year}`;
}

/** yyyy-mm-dd in Vietnam time, for date inputs. */
export function dateInputValue(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: VN, year: "numeric", month: "2-digit", day: "2-digit" }).format(
    date,
  );
}

/** Groups items (already sorted) into consecutive month sections. */
export function groupByMonth<T extends { takenAt: Date }>(items: T[]): { label: string; items: T[] }[] {
  const groups: { label: string; items: T[] }[] = [];
  for (const item of items) {
    const label = monthLabel(item.takenAt);
    const last = groups[groups.length - 1];
    if (last && last.label === label) last.items.push(item);
    else groups.push({ label, items: [item] });
  }
  return groups;
}
