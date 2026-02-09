export interface TimelineDate {
  year: number;
  month: number;
  day: number;
  hour?: number;
  minute?: number;
  second?: number;
}

export const TIMELINE_EPOCH_YEAR = 1970;
export const DAY_SCALE = 1_000;
export const YEAR_SCALE = DAY_SCALE * 365.25;

export function parseTimelineDate(dateStr: string): TimelineDate {
  const match = dateStr.match(/^(-?\d+)-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}):(\d{2})(?:\.\d{3})?Z?)?$/);

  if (!match) {
    console.error('Invalid date format:', dateStr);
    return { year: TIMELINE_EPOCH_YEAR, month: 1, day: 1 };
  }

  const [, yearStr, monthStr, dayStr, hourStr, minuteStr, secondStr] = match;

  return {
    year: parseInt(yearStr, 10),
    month: parseInt(monthStr, 10),
    day: parseInt(dayStr, 10),
    hour: hourStr ? parseInt(hourStr, 10) : 0,
    minute: minuteStr ? parseInt(minuteStr, 10) : 0,
    second: secondStr ? parseInt(secondStr, 10) : 0,
  };
}

export function getDaysInMonth(year: number, month: number): number {
  const daysInMonth = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

  if (month === 2) {
    const isLeapYear = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
    return isLeapYear ? 29 : 28;
  }

  return daysInMonth[month - 1] || 30;
}

function daysFromCivil(year: number, month: number, day: number): number {
  let y = year;
  const m = month;

  y -= m <= 2 ? 1 : 0;
  const era = Math.floor(y / 400);
  const yoe = y - era * 400;
  const mp = m + (m > 2 ? -3 : 9);
  const doy = Math.floor((153 * mp + 2) / 5) + day - 1;
  const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;

  return era * 146097 + doe - 719468;
}

function civilFromDays(dayIndex: number): { year: number; month: number; day: number } {
  const z = dayIndex + 719468;
  const era = Math.floor(z / 146097);
  const doe = z - era * 146097;
  const yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365);
  const y = yoe + era * 400;
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100));
  const mp = Math.floor((5 * doy + 2) / 153);
  const d = doy - Math.floor((153 * mp + 2) / 5) + 1;
  const m = mp + (mp < 10 ? 3 : -9);
  const year = y + (m <= 2 ? 1 : 0);

  return { year, month: m, day: d };
}

export function timelineDateToTimestamp(date: TimelineDate): number {
  const dayIndex = daysFromCivil(date.year, date.month, date.day);
  let timestamp = dayIndex * DAY_SCALE;

  if (date.hour || date.minute || date.second) {
    const secondsInDay = 86400;
    const secondOfDay = (date.hour || 0) * 3600 + (date.minute || 0) * 60 + (date.second || 0);
    const fractionalDay = secondOfDay / secondsInDay;
    timestamp += fractionalDay * DAY_SCALE;
  }

  return timestamp;
}

export function timestampToTimelineDate(timestamp: number): TimelineDate {
  const dayIndex = Math.floor(timestamp / DAY_SCALE);
  const { year, month, day } = civilFromDays(dayIndex);

  return {
    year,
    month,
    day,
  };
}

export function getYearFromTimestamp(timestamp: number): number {
  return timestampToTimelineDate(timestamp).year;
}

const truncateDecimals = (number: number, digits: number): number => {
  const multiplier = Math.pow(10, digits);
  const truncatedNum = Math.trunc(number * multiplier);
  return truncatedNum / multiplier;
};

export function formatYear(year: number): string {
  if (year <= 0) {
    const bcYear = Math.abs(year) + 1;
    if (bcYear >= 1_000_000_000) {
      const billions = truncateDecimals(bcYear / 1_000_000_000, 2);
      return `${billions} Gya B.C.`;
    }
    if (bcYear >= 1_000_000) {
      const millions = truncateDecimals(bcYear / 1_000_000, 2);
      return `${millions} Mya B.C.`;
    }
    return `${truncateDecimals(bcYear, 0).toLocaleString()} B.C.`;
  }

  return formatYearValue(year);
}

function formatYearValue(absYear: number): string {
  if (absYear >= 1_000_000_000) {
    const billions = truncateDecimals(absYear / 1_000_000_000, 2);
    return `${billions} Gya`;
  }

  if (absYear >= 1_000_000) {
    const millions = truncateDecimals(absYear / 1_000_000, 2);
    return `${millions} Mya`;
  }

  return Math.round(absYear).toLocaleString();
}

export function formatTimelineDate(date: TimelineDate, style: 'short' | 'medium' | 'long' = 'medium'): string {
  const year = date.year;

  if (Math.abs(year) >= 100_000) {
    return formatYear(year);
  }

  if (Math.abs(year - TIMELINE_EPOCH_YEAR) < 10_000) {
    const monthNames =
      style === 'long'
        ? [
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
          ]
        : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    const monthName = monthNames[date.month - 1] || 'Jan';

    if (year <= 0) {
      const bcYear = Math.abs(year) + 1;
      return `${monthName} ${date.day}, ${bcYear} B.C.`;
    }

    return `${monthName} ${date.day}, ${year}`;
  }

  return formatYear(year);
}

export function getTimeRangeYears(startTimestamp: number, endTimestamp: number): number {
  return (endTimestamp - startTimestamp) / YEAR_SCALE;
}

export function yearToTimestamp(year: number): number {
  const dayIndex = daysFromCivil(year, 1, 1);
  return dayIndex * DAY_SCALE;
}
