'use client';

import { useEffect, useRef } from 'react';
import { UHEvent, GroupedEvents, Category } from '@/types/events';
import { addDays, isToday, isTomorrow, format } from 'date-fns';
import { formatDateKey, isSameDateKey } from '@/lib/events';
import EventCard from './EventCard';

interface EventListProps {
  grouped: GroupedEvents;
  selectedDate: Date;
  category: Category;
}

function sectionLabel(date: Date): string {
  if (isToday(date)) return `Today — ${format(date, 'EEEE, MMMM d')}`;
  if (isTomorrow(date)) return `Tomorrow — ${format(date, 'EEEE, MMMM d')}`;
  return format(date, 'EEEE, MMMM d');
}

function getFilteredEventsForDate(events: UHEvent[], category: Category, date: Date): UHEvent[] {
  const filtered = category === 'All' ? events : events.filter((e) => e.category === category);
  return filtered.filter((e) => e.instances.some((i) => isSameDateKey(i.start, date)));
}

export default function EventList({ grouped, selectedDate, category }: EventListProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // Build days to show: from selected date forward (up to 30 days)
  const daysToShow: Date[] = [];
  for (let i = 0; i < 30; i++) {
    const d = addDays(selectedDate, i);
    const key = formatDateKey(d);
    if (grouped[key]) daysToShow.push(d);
  }

  useEffect(() => {
    containerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [selectedDate]);

  if (daysToShow.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center text-gray-500 text-sm">
        No events found for this date range.
      </div>
    );
  }

  return (
    <div ref={containerRef} className="flex-1 overflow-y-auto px-6 py-4 space-y-6">
      {daysToShow.map((day) => {
        const key = formatDateKey(day);
        const events = getFilteredEventsForDate(grouped[key] || [], category, day);
        if (events.length === 0) return null;

        // Sort by start time string (ISO string comparison works for same-day times)
        const sorted = [...events].sort((a, b) => {
          const aInst = a.instances.find((i) => isSameDateKey(i.start, day));
          const bInst = b.instances.find((i) => isSameDateKey(i.start, day));
          if (!aInst || !bInst) return 0;
          return aInst.start.localeCompare(bInst.start);
        });

        return (
          <section key={key}>
            <h2 className="text-sm font-semibold text-gray-300 mb-3 pb-2 border-b border-white/10">
              {sectionLabel(day)}
            </h2>
            <div className="space-y-2">
              {sorted.map((event) => (
                <EventCard key={`${event.id}-${key}`} event={event} date={day} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
