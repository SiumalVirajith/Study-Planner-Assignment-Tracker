/**
 * Date and time helper utilities used across Dashboard, Calendar, Timeline, and Analytics.
 * Uses local calendar dates formatted as YYYY-MM-DD to avoid timezone drift.
 */

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WEEKDAYS_FULL = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

/**
 * Formats a Date object into YYYY-MM-DD using local time.
 */
export function toDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Parses a YYYY-MM-DD string safely into a local Date object (noon to avoid DST issues).
 */
export function parseDateKey(dateKey) {
  if (!dateKey || typeof dateKey !== 'string') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey.trim());
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const parsed = new Date(year, month, day, 12, 0, 0);

  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month ||
    parsed.getDate() !== day
  ) {
    return null;
  }
  return parsed;
}

/**
 * Returns a new YYYY-MM-DD string shifted by N days from the provided date or today.
 */
export function addDaysKey(days, baseDate = new Date()) {
  const copy = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate(), 12, 0, 0);
  copy.setDate(copy.getDate() + days);
  return toDateKey(copy);
}

/**
 * Formats a YYYY-MM-DD key as a readable label such as "Dec 21" or "Today".
 */
export function formatShortDate(dateKey) {
  const date = parseDateKey(dateKey);
  if (!date) return dateKey || 'No date';
  return `${SHORT_MONTHS[date.getMonth()]} ${date.getDate()}`;
}

/**
 * Formats a YYYY-MM-DD key as a full day header such as "Monday, Dec 21".
 */
export function formatFullDateHeader(dateKey) {
  const date = parseDateKey(dateKey);
  if (!date) return dateKey || 'Select Date';
  return `${WEEKDAYS_FULL[date.getDay()]}, ${SHORT_MONTHS[date.getMonth()]} ${date.getDate()}`;
}

/**
 * Returns a human-friendly due status label and urgency flag relative to today.
 */
export function getRelativeDueInfo(dateKey, completed = false) {
  const todayKey = toDateKey(new Date());
  const dueDate = parseDateKey(dateKey);
  const todayDate = parseDateKey(todayKey);

  if (!dueDate || !todayDate) {
    return { label: dateKey || 'Unscheduled', isOverdue: false, isDueToday: false };
  }

  const diffMs = dueDate.getTime() - todayDate.getTime();
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

  if (completed) {
    return { label: `Completed · ${formatShortDate(dateKey)}`, isOverdue: false, isDueToday: false };
  }
  if (diffDays < 0) {
    const overdueDays = Math.abs(diffDays);
    return {
      label: overdueDays === 1 ? 'Overdue by 1 day' : `Overdue by ${overdueDays} days`,
      isOverdue: true,
      isDueToday: false,
    };
  }
  if (diffDays === 0) {
    return { label: 'Due Today', isOverdue: false, isDueToday: true };
  }
  if (diffDays === 1) {
    return { label: 'Due Tomorrow', isOverdue: false, isDueToday: false };
  }
  if (diffDays <= 7) {
    return { label: `In ${diffDays} days · ${formatShortDate(dateKey)}`, isOverdue: false, isDueToday: false };
  }
  return { label: formatShortDate(dateKey), isOverdue: false, isDueToday: false };
}

/**
 * Formats 24-hour "HH:MM" time into 12-hour "hh:mm AM/PM" display.
 */
export function formatTime12h(time24) {
  if (!time24 || typeof time24 !== 'string') return '11:59 PM';
  const match = /^(\d{2}):(\d{2})$/.exec(time24.trim());
  if (!match) return time24;

  let hours = Number(match[1]);
  const minutes = match[2];
  const suffix = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${hours}:${minutes} ${suffix}`;
}

/**
 * Formats total minutes into readable hours/minutes, e.g. "2h 15m" or "45m".
 */
export function formatDurationMinutes(totalMinutes) {
  const mins = Math.max(0, Math.round(Number(totalMinutes) || 0));
  const hours = Math.floor(mins / 60);
  const rem = mins % 60;
  if (hours === 0) return `${rem}m`;
  if (rem === 0) return `${hours}h`;
  return `${hours}h ${rem}m`;
}

/**
 * Builds the 6-week (or 5-week) calendar grid cells for a given year and 0-indexed month.
 */
export function buildMonthGrid(year, month) {
  const firstDayOfMonth = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const leadingEmptyDays = firstDayOfMonth.getDay();

  const cells = [];
  for (let i = 0; i < leadingEmptyDays; i += 1) {
    cells.push({ key: `empty-start-${i}`, empty: true });
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const dateObj = new Date(year, month, day, 12, 0, 0);
    cells.push({
      key: toDateKey(dateObj),
      dateKey: toDateKey(dateObj),
      dayNumber: day,
      empty: false,
    });
  }

  while (cells.length % 7 !== 0) {
    cells.push({ key: `empty-end-${cells.length}`, empty: true });
  }

  return cells;
}

export function getMonthTitle(year, month) {
  return `${MONTH_NAMES[month]} ${year}`;
}

export function getLast7DaysKeys() {
  const list = [];
  for (let offset = -6; offset <= 0; offset += 1) {
    const key = addDaysKey(offset);
    const d = parseDateKey(key);
    list.push({
      dateKey: key,
      shortDay: WEEKDAYS_SHORT[d.getDay()],
      isToday: offset === 0,
    });
  }
  return list;
}

export { WEEKDAYS_SHORT };
