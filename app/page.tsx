'use client';

import { useState, useEffect, useCallback } from 'react';
import { format } from 'date-fns';
import { UHEvent, GroupedEvents, Category } from '@/types/events';
import { groupEventsByDate, getDatesWithEvents } from '@/lib/events';
import Header from '@/components/Header';
import CategoryFilter from '@/components/CategoryFilter';
import Calendar from '@/components/Calendar';
import EventList from '@/components/EventList';
import ComingUp from '@/components/ComingUp';

export default function Home() {
  const [events, setEvents] = useState<UHEvent[]>([]);
  const [grouped, setGrouped] = useState<GroupedEvents>({});
  const [datesWithEvents, setDatesWithEvents] = useState<Set<string>>(new Set());
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
  const [category, setCategory] = useState<Category>('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadEvents = useCallback(async (keyword?: string) => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({ days: '90' });
      if (keyword) params.set('keyword', keyword);
      const res = await fetch(`/api/events?${params.toString()}`);
      if (!res.ok) throw new Error('Failed to fetch');
      const data = await res.json();
      const evts: UHEvent[] = data.events;
      setEvents(evts);
      const g = groupEventsByDate(evts);
      setGrouped(g);
      setDatesWithEvents(getDatesWithEvents(g));
    } catch {
      setError('Could not load events. Please try again later.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  // Debounced search
  useEffect(() => {
    if (search === '') return;
    const timer = setTimeout(() => {
      loadEvents(search);
    }, 400);
    return () => clearTimeout(timer);
  }, [search, loadEvents]);

  // Filter grouped by category for display
  const filteredGrouped: GroupedEvents = {};
  if (category === 'All') {
    Object.assign(filteredGrouped, grouped);
  } else {
    for (const [date, evts] of Object.entries(grouped)) {
      const filtered = evts.filter((e) => e.category === category);
      if (filtered.length > 0) filteredGrouped[date] = filtered;
    }
  }

  const filteredDates = new Set(Object.keys(filteredGrouped));

  return (
    <div className="flex flex-col h-screen bg-[#1C1C1E] text-white overflow-hidden">
      <Header search={search} onSearch={setSearch} />
      <CategoryFilter active={category} onChange={setCategory} />

      <div className="flex flex-1 overflow-hidden">
        {/* Left sidebar */}
        <aside className="w-80 flex-shrink-0 flex flex-col border-r border-white/10 overflow-y-auto">
          <Calendar
            currentMonth={currentMonth}
            selectedDate={selectedDate}
            datesWithEvents={filteredDates}
            onDateSelect={(d) => {
              setSelectedDate(d);
              setCurrentMonth(d);
            }}
            onMonthChange={setCurrentMonth}
          />
          <div className="border-t border-white/10 mt-2" />
          {loading ? (
            <div className="flex items-center justify-center p-6 text-gray-500 text-sm">
              Loading events...
            </div>
          ) : (
            <ComingUp grouped={filteredGrouped} onDateSelect={setSelectedDate} />
          )}
        </aside>

        {/* Main content */}
        <main className="flex-1 flex flex-col overflow-hidden">
          {loading ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <div className="w-8 h-8 border-2 border-[#C8102E] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                <p className="text-gray-400 text-sm">Loading UH events...</p>
              </div>
            </div>
          ) : error ? (
            <div className="flex-1 flex items-center justify-center text-center px-8">
              <div>
                <p className="text-red-400 text-sm mb-3">{error}</p>
                <button
                  onClick={() => loadEvents()}
                  className="px-4 py-2 bg-[#C8102E] rounded-lg text-sm font-medium hover:bg-red-700 transition-colors"
                >
                  Retry
                </button>
              </div>
            </div>
          ) : events.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-gray-500 text-sm">
              No events found{search ? ` for "${search}"` : ''}.
            </div>
          ) : (
            <EventList
              grouped={filteredGrouped}
              selectedDate={selectedDate}
              category={category}
            />
          )}
        </main>
      </div>
    </div>
  );
}
