'use client';

import { UHEvent, GroupedEvents, CATEGORY_COLORS } from '@/types/events';
import { addDays, isToday, isTomorrow, format } from 'date-fns';
import { formatDateKey, isSameDateKey } from '@/lib/events';

interface ComingUpProps {
  grouped: GroupedEvents;
  onDateSelect: (date: Date) => void;
}

function shortDateLabel(date: Date): string {
  if (isToday(date)) return `Today, ${format(date, 'MMM d')}`;
  if (isTomorrow(date)) return `Tomorrow, ${format(date, 'MMM d')}`;
  return format(date, 'EEE, MMM d');
}

export default function ComingUp({ grouped, onDateSelect }: ComingUpProps) {
  const today = new Date();
  const upcoming: { date: Date; events: UHEvent[] }[] = [];

  for (let i = 0; i < 14; i++) {
    const d = addDays(today, i);
    const key = formatDateKey(d);
    if (grouped[key] && grouped[key].length > 0) {
      const sorted = [...grouped[key]].sort((a, b) => {
        const aInst = a.instances.find((inst) => isSameDateKey(inst.start, d));
        const bInst = b.instances.find((inst) => isSameDateKey(inst.start, d));
        if (!aInst || !bInst) return 0;
        return aInst.start.localeCompare(bInst.start);
      });
      upcoming.push({ date: d, events: sorted });
    }
    if (upcoming.length >= 6) break;
  }

  return (
    <div className="px-4 pb-4">
      <h3 className="text-xs font-semibold text-gray-500 tracking-widest uppercase mb-3">
        Coming Up
      </h3>
      <div className="space-y-4">
        {upcoming.map(({ date, events }) => (
          <div key={formatDateKey(date)}>
            <p className="text-xs text-gray-500 mb-1">{shortDateLabel(date)}</p>
            {events.slice(0, 2).map((event) => (
              <button
                key={event.id}
                onClick={() => onDateSelect(date)}
                className="w-full text-left mb-1 group"
              >
                <p className="text-white text-sm font-medium leading-snug group-hover:text-gray-300 transition-colors line-clamp-1">
                  {event.title}
                </p>
                <span
                  className="inline-block mt-0.5 px-2 py-0.5 rounded-full text-xs border"
                  style={{
                    color: CATEGORY_COLORS[event.category],
                    borderColor: CATEGORY_COLORS[event.category] + '55',
                    backgroundColor: CATEGORY_COLORS[event.category] + '15',
                  }}
                >
                  {event.category}
                </span>
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
