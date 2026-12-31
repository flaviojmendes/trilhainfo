export function localDay(date = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function addDays(day: string, days: number): string {
  const [year, month, date] = day.split('-').map(Number);
  return localDay(new Date(year, month - 1, date + days));
}

/** The Monday of the week a day belongs to. */
export function weekStart(day: string): string {
  const [year, month, date] = day.split('-').map(Number);
  return addDays(day, -((new Date(year, month - 1, date).getDay() + 6) % 7));
}
