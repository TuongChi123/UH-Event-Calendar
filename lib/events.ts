import { UHEvent, GroupedEvents, Category } from '@/types/events';

export async function fetchEvents(keyword?: string): Promise<UHEvent[]> {
  const params = new URLSearchParams({ days: '90' });
  if (keyword) params.set('keyword', keyword);

  const res = await fetch(`/api/events?${params.toString()}`);
  if (!res.ok) return [];
  const data = await res.json();
  return data.events as UHEvent[];
}

// Extract date portion "yyyy-MM-dd" from an ISO-like string "2026-03-12T14:00:00"
// without any timezone conversion (API times are already in local Houston time)
function toDateKey(isoStr: string): string {
  return isoStr.slice(0, 10);
}

export function groupEventsByDate(events: UHEvent[]): GroupedEvents {
  const grouped: GroupedEvents = {};
  for (const event of events) {
    for (const inst of event.instances) {
      const dateKey = toDateKey(inst.start);
      if (!grouped[dateKey]) grouped[dateKey] = [];
      if (!grouped[dateKey].find((e) => e.id === event.id)) {
        grouped[dateKey].push(event);
      }
    }
  }
  return grouped;
}

export function getEventsForDate(grouped: GroupedEvents, date: Date): UHEvent[] {
  const key = formatDateKey(date);
  return grouped[key] || [];
}

export function filterByCategory(events: UHEvent[], category: Category): UHEvent[] {
  if (category === 'All') return events;
  return events.filter((e) => e.category === category);
}

export function getDatesWithEvents(grouped: GroupedEvents): Set<string> {
  return new Set(Object.keys(grouped));
}

// Format a JS Date to "yyyy-MM-dd" in LOCAL time (no UTC conversion)
export function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// Format time directly from the ISO string (avoids timezone shifting)
// Input: "2026-03-12T14:00:00"  Output: "2:00 PM"
export function formatTimeFromISO(isoStr: string): string {
  const timePart = isoStr.slice(11, 16); // "14:00"
  if (!timePart || !timePart.includes(':')) return '';
  const [hStr, mStr] = timePart.split(':');
  const h = parseInt(hStr, 10);
  const m = mStr;
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${h12}:${m} ${ampm}`;
}

// Check if an ISO string matches a given Date (by date key only, no tz conversion)
export function isSameDateKey(isoStr: string, date: Date): boolean {
  return toDateKey(isoStr) === formatDateKey(date);
}
