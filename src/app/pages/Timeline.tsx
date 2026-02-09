import { Box } from '@mantine/core';
import { useEffect, useMemo, useState } from 'react';
import { TimelineContainer } from '../timeline/components/TimelineContainer';
import { TimelineInstructions } from '../timeline/components/TimelineInstructions';
import { FilterModal } from '../timeline/components/filterModal';
import { useTimelineOrientation } from '../timeline/hooks/useTimelineOrientation';
import { parseTimelineData } from '../timeline/utils/loadTimelineData';
import timelineData from '../timeline/data/events.json';

const SELECTED_CATEGORIES_STORAGE_KEY = 'timeline.selectedCategories';

export default function Timeline() {
  const orientation = useTimelineOrientation();
  const events = useMemo(() => parseTimelineData(timelineData), []);

  const categories = useMemo(() => {
    return [...timelineData.categories].sort((a, b) => a.localeCompare(b));
  }, [events]);

  const eventCountsByCategory = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const event of events) {
      counts[event.category] = (counts[event.category] ?? 0) + 1;
    }
    return counts;
  }, [events]);

  const [selectedCategories, setSelectedCategories] = useState<string[] | null>(() => {
    if (typeof window === 'undefined') return null;
    const raw = window.localStorage.getItem(SELECTED_CATEGORIES_STORAGE_KEY);
    if (!raw) return null;
    try {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.every((v) => typeof v === 'string')) {
        const allowed = new Set(timelineData.categories);
        const sanitized = parsed.filter((c) => allowed.has(c));
        return sanitized.length ? sanitized : null;
      }
    } catch {
      // no op
    }
    return null;
  });

  useEffect(() => {
    if (selectedCategories === null) setSelectedCategories(categories);
  }, [categories, selectedCategories]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (selectedCategories === null) return;
    window.localStorage.setItem(SELECTED_CATEGORIES_STORAGE_KEY, JSON.stringify(selectedCategories));
  }, [selectedCategories]);

  const filteredEvents = useMemo(() => {
    if (selectedCategories === null) return events;
    const selected = new Set(selectedCategories);
    return events.filter((e) => selected.has(e.category));
  }, [events, selectedCategories]);

  return (
    <Box style={{ position: 'relative', height: '100%' }}>
      <TimelineContainer events={filteredEvents} />
      <TimelineInstructions orientation={orientation} />
      <FilterModal
        categories={categories}
        selectedCategories={selectedCategories ?? categories}
        onChangeSelectedCategories={(next) => setSelectedCategories(next)}
        eventCountsByCategory={eventCountsByCategory}
      />
    </Box>
  );
}
