'use client';

import { UHEvent, CATEGORY_COLORS } from '@/types/events';
import { isSameDateKey, formatTimeFromISO } from '@/lib/events';

interface EventCardProps {
  event: UHEvent;
  date: Date;
}

export default function EventCard({ event, date }: EventCardProps) {
  const inst = event.instances.find((i) => isSameDateKey(i.start, date));
  const timeStr = inst ? formatTimeFromISO(inst.start) : '';
  const catColor = CATEGORY_COLORS[event.category];

  return (
    <div className="flex items-stretch gap-4 p-4 rounded-xl bg-[#2C2C2E] hover:bg-[#3A3A3C] transition-colors cursor-pointer">
      {/* Time */}
      <div className="flex-shrink-0 w-20 text-sm text-gray-400 font-medium pt-0.5 whitespace-nowrap">
        {timeStr}
      </div>

      {/* Color bar */}
      <div
        className="flex-shrink-0 w-1 rounded-full"
        style={{ backgroundColor: catColor }}
      />

      {/* Content */}
      <div className="flex-1 min-w-0">
        <h3 className="text-white font-semibold text-sm leading-snug mb-0.5 line-clamp-2">
          {event.title}
        </h3>
        {event.location && (
          <p className="text-gray-400 text-xs mb-2 truncate">{event.location}</p>
        )}
        <span
          className="inline-block px-2.5 py-0.5 rounded-full text-xs font-medium border"
          style={{
            color: catColor,
            borderColor: catColor + '55',
            backgroundColor: catColor + '15',
          }}
        >
          {event.category}
        </span>
      </div>

      {event.url && (
        <a
          href={event.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="flex-shrink-0 self-center text-gray-600 hover:text-gray-300 text-lg leading-none transition-colors"
          title="View on UH website"
        >
          ↗
        </a>
      )}
    </div>
  );
}
