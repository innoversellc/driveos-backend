import { DateTime } from 'luxon';
export const DEFAULT_TIME_ZONE = 'America/New_York';
export function toDateOnly(dateISO: string, zone = DEFAULT_TIME_ZONE): Date {
  return DateTime.fromISO(dateISO, { zone }).startOf('day').toUTC().toJSDate();
}
export function toTimeOnly(timeHHmm: string): Date {
  const [h, m] = timeHHmm.split(':').map(Number);
  return new Date(Date.UTC(1970, 0, 1, h, m));
}
export function toDateTime(dateISO: string, timeHHmm: string): Date {
  const [h, m] = timeHHmm.split(':').map(Number);
  return DateTime.fromISO(dateISO, { zone: 'utc' }).set({ hour: h, minute: m, second: 0 }).toJSDate();
}
