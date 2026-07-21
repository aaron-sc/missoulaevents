export type QuickRange = "today" | "tomorrow" | "weekend" | "week";

export const QUICK_RANGES: { key: QuickRange; label: string }[] = [
  { key: "today", label: "Today" },
  { key: "tomorrow", label: "Tomorrow" },
  { key: "weekend", label: "This Weekend" },
  { key: "week", label: "Next 7 Days" },
];

function startOfUTCDay(d: Date): Date {
  return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
}

export function resolveQuickRange(range?: string): { from?: Date; to?: Date } {
  const today = startOfUTCDay(new Date());
  const addDays = (d: Date, n: number) => new Date(d.getTime() + n * 86400000);

  switch (range) {
    case "today":
      return { from: today, to: addDays(today, 1) };
    case "tomorrow": {
      const tomorrow = addDays(today, 1);
      return { from: tomorrow, to: addDays(tomorrow, 1) };
    }
    case "weekend": {
      const day = today.getUTCDay(); // 0 = Sun
      const daysUntilFri = (5 - day + 7) % 7;
      const fri = addDays(today, daysUntilFri);
      return { from: fri, to: addDays(fri, 3) };
    }
    case "week":
      return { from: today, to: addDays(today, 7) };
    default:
      return {};
  }
}
