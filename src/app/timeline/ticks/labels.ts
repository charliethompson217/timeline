import { getYearFromTimestamp, YEAR_SCALE, timestampToTimelineDate } from '../utils/timelineDate';
import type { TickInterval } from './interval';

export function formatTickLabel(timestamp: number, interval: TickInterval): string {
  const year = getYearFromTimestamp(timestamp);
  const intervalYears = interval.value / YEAR_SCALE;
  const roundedYear = Math.floor(year / intervalYears) * intervalYears;
  const isBCE = roundedYear <= 0;

  switch (interval.type) {
    case 'giga-year': {
      const absYear = isBCE ? Math.abs(roundedYear) + 1 : roundedYear;
      const billions = Math.round(absYear / 1_000_000_000);
      return isBCE ? `${billions} Gya B.C.` : `${billions} Gya`;
    }

    case 'hecto-mega-year': {
      const absYear = isBCE ? Math.abs(roundedYear) + 1 : roundedYear;
      const millions = Math.round(absYear / 1_000_000);
      return isBCE ? `${millions} Mya B.C.` : `${millions} Mya`;
    }

    case 'deca-mega-year': {
      const absYear = isBCE ? Math.abs(roundedYear) + 1 : roundedYear;
      const millions = Math.round(absYear / 1_000_000);
      return isBCE ? `${millions} Mya B.C.` : `${millions} Mya`;
    }

    case 'mega-millennium':
    case 'hecto-millennium':
    case 'deca-millennium': {
      const absYear = isBCE ? Math.abs(roundedYear) + 1 : roundedYear;
      return isBCE ? `${absYear.toLocaleString()} B.C.` : absYear.toLocaleString();
    }

    case 'millennium': {
      const displayYear = isBCE ? Math.abs(roundedYear) + 1 : roundedYear;
      return isBCE ? `${displayYear.toLocaleString()} B.C.` : displayYear.toLocaleString();
    }

    case 'century': {
      if (isBCE) {
        const bcYear = Math.abs(roundedYear) + 1;
        const centuryDigits = Math.floor(bcYear / 100);
        return `${centuryDigits.toLocaleString()}00s B.C.`;
      }
      return `${roundedYear}s`;
    }

    case 'decade': {
      if (intervalYears >= 50) {
        const displayYear = isBCE ? Math.abs(roundedYear) + 1 : roundedYear;
        return isBCE ? `${displayYear.toLocaleString()} B.C.` : displayYear.toLocaleString();
      }
      if (isBCE) {
        const bcYear = Math.abs(roundedYear) + 1;
        const decadeDigits = Math.floor(bcYear / 10);
        return `${decadeDigits.toLocaleString()}0s B.C.`;
      }
      return `${roundedYear}s`;
    }

    case 'year': {
      const displayYear = isBCE ? Math.abs(roundedYear) + 1 : roundedYear;
      return isBCE ? `${displayYear.toLocaleString()} B.C.` : displayYear.toString();
    }

    case 'month': {
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const date = timestampToTimelineDate(timestamp);
      const monthName = monthNames[date.month - 1] || 'Jan';
      return date.year <= 0 ? `${monthName} ${Math.abs(date.year) + 1} B.C.` : `${monthName} ${date.year}`;
    }

    case 'week':
    case 'day': {
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const date = timestampToTimelineDate(timestamp);
      const monthName = monthNames[date.month - 1] || 'Jan';
      return date.year <= 0
        ? `${monthName} ${date.day}, ${Math.abs(date.year) + 1} B.C.`
        : `${monthName} ${date.day}, ${date.year}`;
    }

    default: {
      const displayYear = isBCE ? Math.abs(roundedYear) + 1 : roundedYear;
      return isBCE ? `${displayYear.toLocaleString()} B.C.` : displayYear.toString();
    }
  }
}
