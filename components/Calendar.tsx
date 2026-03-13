'use client';

import {
  startOfMonth, endOfMonth, startOfWeek, endOfWeek,
  eachDayOfInterval, format, isSameMonth, isSameDay,
  addMonths, subMonths, isToday,
} from 'date-fns';
import { formatDateKey } from '@/lib/events';

interface CalendarProps {
  currentMonth: Date;
  selectedDate: Date;
  datesWithEvents: Set<string>;
  onDateSelect: (date: Date) => void;
  onMonthChange: (date: Date) => void;
}

export default function Calendar({
  currentMonth,
  selectedDate,
  datesWithEvents,
  onDateSelect,
  onMonthChange,
}: CalendarProps) {
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calStart = startOfWeek(monthStart);
  const calEnd = endOfWeek(monthEnd);
  const days = eachDayOfInterval({ start: calStart, end: calEnd });
  const DOW = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

  return (
    <div className="p-4 select-none">
      {/* Month header */}
      <div className="flex items-center justify-between mb-4">
        <span className="font-bold text-white text-base">
          {format(currentMonth, 'MMMM yyyy')}
        </span>
        <div className="flex gap-1">
          <button
            onClick={() => onMonthChange(subMonths(currentMonth, 1))}
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white text-sm transition-colors"
          >
            ‹
          </button>
          <button
            onClick={() => onMonthChange(addMonths(currentMonth, 1))}
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white text-sm transition-colors"
          >
            ›
          </button>
        </div>
      </div>

      {/* Day-of-week headers */}
      <div className="grid grid-cols-7 mb-1">
        {DOW.map((d) => (
          <div key={d} className="text-center text-xs text-gray-500 font-medium py-1">
            {d}
          </div>
        ))}
      </div>

      {/* Day cells */}
      <div className="grid grid-cols-7">
        {days.map((day) => {
          const key = formatDateKey(day);
          const hasEvents = datesWithEvents.has(key);
          const isSelected = isSameDay(day, selectedDate);
          const isCurrentMonth = isSameMonth(day, currentMonth);
          const todayDay = isToday(day);

          return (
            <button
              key={key}
              onClick={() => onDateSelect(day)}
              className="relative flex flex-col items-center py-1 hover:bg-white/5 rounded transition-colors"
            >
              <span
                className={[
                  'w-7 h-7 flex items-center justify-center rounded-full text-sm font-medium transition-colors',
                  isSelected && todayDay ? 'bg-[#C8102E] text-white' :
                  isSelected ? 'bg-white text-black' :
                  todayDay ? 'bg-[#C8102E] text-white' :
                  isCurrentMonth ? 'text-white' : 'text-gray-600',
                ].join(' ')}
              >
                {format(day, 'd')}
              </span>
              {hasEvents && isCurrentMonth && (
                <span className="absolute bottom-0.5 w-1 h-1 rounded-full bg-[#C8102E]" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
