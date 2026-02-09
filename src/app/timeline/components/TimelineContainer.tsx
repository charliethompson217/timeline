import { useState, useMemo, useCallback, useEffect } from 'react';
import { useElementSize, useMergedRef } from '@mantine/hooks';
import { Box } from '@mantine/core';
import type { TimelineEvent } from '../types';
import { useTimelineOrientation } from '../hooks/useTimelineOrientation';
import { useTimelineControls } from '../hooks/useTimelineControls';
import { calculateVisibleEvents } from '../layout/visibleEvents';
import { prepareEventsForLayout } from '../layout/prepareEventsForLayout';
import { calculateTickMarks } from '../ticks/marks';
import { timelineDateToTimestamp, YEAR_SCALE, yearToTimestamp } from '../utils/timelineDate';
import {
  CARD_ESTIMATED_WIDTH,
  CARD_ESTIMATED_HEIGHT,
  CARD_AXIS_SPACING_BUFFER,
  CARD_STACK_SPACING_BUFFER,
} from '../constants';
import { calculateTickInterval } from '../ticks/interval';
import { DEBUG_OVERLAY_EVENT, getDebugOverlayEnabled } from '../../utils/debugSettings';
import { TimelineAxis } from './TimelineAxis';
import { EventCard, EventCardMeasurer } from './EventCard';
import { EventModal } from './EventModal';
import classes from './TimelineContainer.module.css';

interface TimelineContainerProps {
  events: TimelineEvent[];
}

export function TimelineContainer({ events }: TimelineContainerProps) {
  const orientation = useTimelineOrientation();
  const [selectedEvent, setSelectedEvent] = useState<TimelineEvent | null>(null);
  const [modalOpened, setModalOpened] = useState(false);
  const [cardSizes, setCardSizes] = useState<Record<string, { width: number; height: number }>>({});
  const [debugOverlayEnabled, setDebugOverlayEnabled] = useState(() => getDebugOverlayEnabled());
  const { ref: sizeRef, width, height } = useElementSize();

  const { initialCenterTime, initialScale, minTime, maxTime } = useMemo(() => {
    if (events.length === 0) {
      const centerYear = 2000;
      const viewYears = 100;
      return {
        initialCenterTime: yearToTimestamp(centerYear),
        initialScale: (viewYears * YEAR_SCALE) / (width || 1000),
        minTime: undefined,
        maxTime: undefined,
      };
    }

    const sortedDates = events.map((e) => timelineDateToTimestamp(e.date)).sort((a, b) => a - b);

    if (sortedDates.length === 0) {
      return {
        initialCenterTime: yearToTimestamp(2000),
        initialScale: (100 * YEAR_SCALE) / (width || 1000),
        minTime: undefined,
        maxTime: undefined,
      };
    }

    const minEventTime = sortedDates[0];
    const maxEventTime = sortedDates[sortedDates.length - 1];

    const viewYears = 100;
    const centerYear = 1975;
    const targetSize = width || 1000;

    const scale = (viewYears * YEAR_SCALE) / targetSize;

    const centerTime = yearToTimestamp(centerYear);

    return {
      initialCenterTime: centerTime,
      initialScale: scale,
      minTime: minEventTime,
      maxTime: maxEventTime,
    };
  }, [events, width]);

  const { viewport, handleMouseDown, handleTouchStart, containerRef } = useTimelineControls({
    initialCenterTime,
    initialScale,
    minTime,
    maxTime,
    marginBeforeStart: (orientation === 'horizontal' ? CARD_ESTIMATED_WIDTH : CARD_ESTIMATED_HEIGHT) / 2,
    marginAfterEnd: (orientation === 'horizontal' ? CARD_ESTIMATED_WIDTH : CARD_ESTIMATED_HEIGHT) / 2,
    zoomedOutStartMarginMultiplier: 2,
    zoomedOutEndMarginMultiplier: 2,
    orientation,
    containerSize: width || 1000,
  });

  const isHorizontal = orientation === 'horizontal';
  const containerSize = isHorizontal ? width : height;

  const preparedEvents = useMemo(() => prepareEventsForLayout(events), [events]);

  const visibleEvents = useMemo(() => {
    if (containerSize === 0) return [];
    const halfViewport = (containerSize / 2) * viewport.scale;
    const timeRange = halfViewport * 2;
    return calculateVisibleEvents({
      events: preparedEvents,
      viewport,
      orientation,
      containerSize,
      cardSizes,
      axisBuffer: CARD_AXIS_SPACING_BUFFER,
      stackBuffer: CARD_STACK_SPACING_BUFFER,
      tickInterval: calculateTickInterval(timeRange, containerSize),
    });
  }, [preparedEvents, viewport, orientation, containerSize, cardSizes]);

  const tickMarks = useMemo(() => {
    if (containerSize === 0) return [];
    return calculateTickMarks(viewport, containerSize, minTime, maxTime);
  }, [viewport, containerSize, minTime, maxTime]);

  const handleCardClick = (event: TimelineEvent) => {
    setSelectedEvent(event);
    setModalOpened(true);
  };

  const handleCardSizeChange = useCallback((eventId: string, size: { width: number; height: number }) => {
    setCardSizes((prev) => {
      const existing = prev[eventId];
      if (existing && existing.width === size.width && existing.height === size.height) {
        return prev;
      }
      return { ...prev, [eventId]: size };
    });
  }, []);

  const handleModalClose = () => {
    setModalOpened(false);
    setSelectedEvent(null);
  };

  useEffect(() => {
    const handleDebugToggle = (event: Event) => {
      if (event instanceof CustomEvent) {
        setDebugOverlayEnabled(Boolean(event.detail));
      }
    };
    window.addEventListener(DEBUG_OVERLAY_EVENT, handleDebugToggle);
    return () => window.removeEventListener(DEBUG_OVERLAY_EVENT, handleDebugToggle);
  }, []);

  const mergedRef = useMergedRef(sizeRef, containerRef);

  const eventsNeedingMeasurement = useMemo(() => events.filter((e) => !cardSizes[e.id]), [events, cardSizes]);

  return (
    <>
      <Box
        aria-hidden
        style={{
          position: 'absolute',
          left: -10000,
          top: 0,
          visibility: 'hidden',
          pointerEvents: 'none',
        }}
      >
        {/* Invisible card doubles as a way to measure card sizes. This is kinda a hacky solution to avoid guessing and recalculating the layout when the cards are rendered. */}
        {eventsNeedingMeasurement.map((event) => (
          <EventCardMeasurer key={`measure-${event.id}`} event={event} onSizeChange={handleCardSizeChange} />
        ))}
      </Box>
      <Box
        ref={mergedRef}
        className={classes.timelineContainer}
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          overflow: 'hidden',
          cursor: 'grab',
        }}
      >
        {/* Timeline axis with tick marks */}
        <TimelineAxis
          orientation={orientation}
          tickMarks={tickMarks}
          containerSize={containerSize}
          viewport={viewport}
          minTime={minTime}
          maxTime={maxTime}
        />

        {/* Event cards */}
        {visibleEvents.map((eventPos) => (
          <EventCard
            key={eventPos.event.id}
            event={eventPos.event}
            position={eventPos.axisPosition}
            offset={eventPos.offset}
            orientation={orientation}
            containerSize={containerSize}
            onCardClick={handleCardClick}
            debugInfo={debugOverlayEnabled ? eventPos.debug : undefined}
          />
        ))}
      </Box>

      {/* Event detail modal */}
      <EventModal event={selectedEvent} opened={modalOpened} onClose={handleModalClose} />
    </>
  );
}
