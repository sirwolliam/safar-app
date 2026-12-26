/**
 * tripDate.js — Safar
 *
 * The one place the app works out "today" and handles calendar days: the trip
 * date (safar_departure_date_v1), calendar events and dhikr history.
 *
 * A calendar day is stored as "YYYY-MM-DD" in the phone's own timezone.
 * Never pass one to new Date(): that reads it as midnight UTC, which is the day
 * before anywhere west of UTC. Never get one from toISOString(): that is the
 * day in UTC. Timestamps (createdAt and similar) are moments, not days, and
 * toISOString() is right for those.
 */

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Local midnight on that day, or null if the value is missing or not a real date.
 * A full ISO timestamp (saved by an older date picker) is also understood, and
 * means the day it fell on in the phone's timezone.
 */
export function parseTripDate(value) {
  if (typeof value !== "string") return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (m) {
    const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
    const dt = new Date(y, mo - 1, d);
    return dt.getMonth() === mo - 1 && dt.getDate() === d ? dt : null;
  }
  if (!/^\d{4}-\d{2}-\d{2}T/.test(value)) return null;
  const at = new Date(value);
  return isNaN(at.getTime()) ? null : new Date(at.getFullYear(), at.getMonth(), at.getDate());
}

/** "YYYY-MM-DD" for a Date's local calendar day: the format to store. */
export function toTripDateString(date) {
  const mo = String(date.getMonth() + 1).padStart(2, "0");
  const d  = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${mo}-${d}`;
}

/** Today on the phone's clock, as "YYYY-MM-DD". */
export function todayString(now = new Date()) {
  return toTripDateString(now);
}

/** "YYYY-MM-DD" moved by n days. Plain calendar arithmetic, no timezone involved. */
export function addDays(dateStr, n) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + n));
  const pad2 = (v) => String(v).padStart(2, "0");
  return `${dt.getUTCFullYear()}-${pad2(dt.getUTCMonth() + 1)}-${pad2(dt.getUTCDate())}`;
}

/** 1 on 1 January. Counted in calendar days, so it changes at midnight all year. */
export function dayOfYear(now = new Date()) {
  const utcDay = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((utcDay - Date.UTC(now.getFullYear(), 0, 1)) / DAY_MS) + 1;
}

/**
 * Whole calendar days from today to the trip: 0 on the day, negative after it,
 * null if there is no valid date. Counted in UTC so clock changes can't add a day.
 */
export function daysUntilTrip(value, now = new Date()) {
  const trip = parseTripDate(value);
  if (!trip) return null;
  const utcDay = (dt) => Date.UTC(dt.getFullYear(), dt.getMonth(), dt.getDate());
  return Math.round((utcDay(trip) - utcDay(now)) / DAY_MS);
}
