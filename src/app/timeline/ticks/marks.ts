import type { ViewportState } from '../types';
import {
  DAY_SCALE,
  YEAR_SCALE,
  getDaysInMonth,
  timelineDateToTimestamp,
  timestampToTimelineDate,
  getTimeRangeYears,
} from '../utils/timelineDate';
import { calculateTickInterval } from './interval';
import { formatTickLabel } from './labels';

export function calculateTickMarks(
  viewport: ViewportState,
  containerSize: number,
  minTime?: number,
  maxTime?: number,
): Array<{ label: string; position: number }> {
  const halfViewport = (containerSize / 2) * viewport.scale;
  const startTime = viewport.centerTime - halfViewport;
  const endTime = viewport.centerTime + halfViewport;
  const timeRange = endTime - startTime;

  const interval = calculateTickInterval(timeRange, containerSize);

  const ticks: Array<{ label: string; position: number }> = [];
  const seenLabels = new Set<string>();
  let iterationCount = 0;
  let maxIterations = 10000;

  const isCalendarInterval =
    interval.type === 'day' ||
    interval.type === 'week' ||
    interval.type === 'month' ||
    interval.type === 'year' ||
    interval.type === 'decade' ||
    interval.type === 'century' ||
    interval.type === 'millennium' ||
    interval.type === 'deca-millennium' ||
    interval.type === 'hecto-millennium' ||
    interval.type === 'mega-millennium' ||
    interval.type === 'deca-mega-year' ||
    interval.type === 'hecto-mega-year' ||
    interval.type === 'giga-year';

  if (isCalendarInterval) {
    const stepDays =
      interval.type === 'week'
        ? Math.max(1, Math.round(interval.value / DAY_SCALE))
        : interval.type === 'day'
          ? Math.max(1, Math.round(interval.value / DAY_SCALE))
          : 0;

    const stepMonths = interval.type === 'month' ? Math.max(1, Math.round(interval.value / (YEAR_SCALE / 12))) : 0;
    const stepYears =
      interval.type === 'year' ||
      interval.type === 'decade' ||
      interval.type === 'century' ||
      interval.type === 'millennium' ||
      interval.type === 'deca-millennium' ||
      interval.type === 'hecto-millennium' ||
      interval.type === 'mega-millennium' ||
      interval.type === 'deca-mega-year' ||
      interval.type === 'hecto-mega-year' ||
      interval.type === 'giga-year'
        ? Math.max(1, Math.round(interval.value / YEAR_SCALE))
        : 0;

    const addDays = (date: { year: number; month: number; day: number }, days: number) => {
      let year = date.year;
      let month = date.month;
      let day = date.day;
      let remaining = days;

      while (remaining > 0) {
        const daysInMonth = getDaysInMonth(year, month);
        const daysLeftInMonth = daysInMonth - day;
        if (remaining <= daysLeftInMonth) {
          day += remaining;
          remaining = 0;
        } else {
          remaining -= daysLeftInMonth + 1;
          day = 1;
          month += 1;
          if (month > 12) {
            month = 1;
            year += 1;
          }
        }
      }

      return { year, month, day };
    };

    const addMonths = (date: { year: number; month: number; day: number }, months: number) => {
      let year = date.year;
      let month = date.month + months;
      while (month > 12) {
        month -= 12;
        year += 1;
      }
      const day = Math.min(date.day, getDaysInMonth(year, month));
      return { year, month, day };
    };

    const addYears = (date: { year: number; month: number; day: number }, years: number) => {
      const year = date.year + years;
      const day = Math.min(date.day, getDaysInMonth(year, date.month));
      return { year, month: date.month, day };
    };

    let currentDate = timestampToTimelineDate(startTime);

    if (interval.type === 'month') {
      currentDate = { year: currentDate.year, month: currentDate.month, day: 1 };
    }

    if (
      interval.type === 'year' ||
      interval.type === 'decade' ||
      interval.type === 'century' ||
      interval.type === 'millennium' ||
      interval.type === 'deca-millennium' ||
      interval.type === 'hecto-millennium' ||
      interval.type === 'mega-millennium' ||
      interval.type === 'deca-mega-year' ||
      interval.type === 'hecto-mega-year' ||
      interval.type === 'giga-year'
    ) {
      const intervalYears = Math.max(1, Math.round(interval.value / YEAR_SCALE));
      const alignedYear = Math.floor(currentDate.year / intervalYears) * intervalYears;
      currentDate = { year: alignedYear, month: 1, day: 1 };
    }

    let currentTick = timelineDateToTimestamp(currentDate);
    if (currentTick < startTime) {
      if (stepDays > 0) {
        currentDate = addDays(currentDate, stepDays);
      } else if (stepMonths > 0) {
        currentDate = addMonths(currentDate, stepMonths);
      } else if (stepYears > 0) {
        currentDate = addYears(currentDate, stepYears);
      }
      currentTick = timelineDateToTimestamp(currentDate);
    }

    iterationCount = 0;
    maxIterations = 10000;

    while (currentTick <= endTime && iterationCount < maxIterations) {
      const isWithinViewport = currentTick >= startTime;
      const isWithinTimeline =
        (minTime === undefined || currentTick >= minTime) && (maxTime === undefined || currentTick <= maxTime);

      if (isWithinViewport && isWithinTimeline) {
        const label = formatTickLabel(currentTick, interval);
        if (!seenLabels.has(label)) {
          seenLabels.add(label);
          const position = (currentTick - startTime) / timeRange;
          ticks.push({ label, position });
        }
      }

      if (stepDays > 0) {
        currentDate = addDays(currentDate, stepDays);
      } else if (stepMonths > 0) {
        currentDate = addMonths(currentDate, stepMonths);
      } else if (stepYears > 0) {
        currentDate = addYears(currentDate, stepYears);
      }

      currentTick = timelineDateToTimestamp(currentDate);
      iterationCount++;
    }
  } else {
    let currentTick = Math.floor(startTime / interval.value) * interval.value;
    if (currentTick < startTime) {
      const ticksToSkip = Math.floor((startTime - currentTick) / interval.value);
      if (ticksToSkip > 0) {
        currentTick += ticksToSkip * interval.value;
      }
    }

    iterationCount = 0;
    maxIterations = 10000;

    while (currentTick <= endTime && iterationCount < maxIterations) {
      const isWithinViewport = currentTick >= startTime;
      const isWithinTimeline =
        (minTime === undefined || currentTick >= minTime) && (maxTime === undefined || currentTick <= maxTime);

      if (isWithinViewport && isWithinTimeline) {
        const label = formatTickLabel(currentTick, interval);
        if (!seenLabels.has(label)) {
          seenLabels.add(label);
          const position = (currentTick - startTime) / timeRange;
          ticks.push({ label, position });
        }
      }

      currentTick += interval.value;
      iterationCount++;
    }
  }

  if (iterationCount >= maxIterations) {
    console.warn('Tick generation hit iteration limit. Some ticks may be missing.', {
      ticksGenerated: ticks.length,
      intervalType: interval.type,
    });
  }

  if (ticks.length === 0 && timeRange > 0) {
    console.warn('No ticks generated for current viewport.', {
      intervalType: interval.type,
      timeRangeYears: getTimeRangeYears(0, timeRange).toFixed(0),
    });
  }

  return ticks;
}
