import { NextRequest, NextResponse } from 'next/server';
import { UHEvent, Category, CATEGORY_COLORS } from '@/types/events';

const CALENDAR_ID = 'a5416dfe-c9ae-4be3-a3e0-f4dbf2a14e34';
const API_BASE = `https://api.calendar.moderncampus.net/pubcalendar/${CALENDAR_ID}`;

interface MCEvent {
  id: string;
  title: string;
  description: string;
  descriptionText: string;
  startDatetime?: string; // e.g. "2026-03-12T14:00"
  endDatetime?: string;
  category: string; // UUID
  categoryName: string;
  location?: string;
  locationRoom?: string;
  organizer?: string;
  image?: string;
  imageAltText?: string;
  tags: string[];
  featured: boolean;
  recurring: boolean;
  status: string;
  ticketOption?: string;
  ticketUrl?: string;
}

function inferCategory(event: MCEvent): Category {
  const title = event.title.toLowerCase();
  const catName = (event.categoryName || '').toLowerCase();
  const tags = event.tags.map((t) => t.toLowerCase());
  const desc = (event.descriptionText || '').toLowerCase();
  const all = [title, catName, desc, ...tags].join(' ');

  // Use specific sport names to avoid false positives (e.g. "AI Track", "game theory")
  const sportKeywords = [
    'baseball', 'basketball', 'football', 'soccer', 'volleyball',
    'tennis', 'softball', 'swimming', 'track and field', 'cross country',
    'golf ', 'wrestling', 'lacrosse', 'rowing', 'triathlon', 'esports',
  ];
  if (
    catName.includes('athlet') ||
    sportKeywords.some((k) => all.includes(k)) ||
    (title.includes('cougar') && title.includes(' vs ')) ||
    all.includes('uhcougars') ||
    tags.includes('athletics')
  ) {
    return 'Athletics';
  }

  if (
    catName.includes('career') ||
    all.includes('career fair') ||
    all.includes('job fair') ||
    all.includes('internship') ||
    all.includes('recruiting') ||
    all.includes('employer') ||
    all.includes('resume workshop') ||
    all.includes('interview prep') ||
    all.includes('handshake') ||
    tags.includes('career')
  ) {
    return 'Career';
  }

  if (
    catName.includes('recreation') ||
    catName.includes('wellness') ||
    catName.includes('health') ||
    all.includes('mental health') ||
    all.includes('wellness') ||
    all.includes('fitness') ||
    all.includes('yoga') ||
    all.includes('meditation') ||
    all.includes('counseling') ||
    all.includes('crwc') ||
    all.includes('recreation center') ||
    all.includes('lifeguard') ||
    tags.includes('health') ||
    tags.includes('wellness')
  ) {
    return 'Health & Wellness';
  }

  if (
    catName.includes('lecture') ||
    catName.includes('research') ||
    catName.includes('academic') ||
    catName.includes('kgmca') ||
    all.includes('lecture') ||
    all.includes('symposium') ||
    all.includes('dissertation') ||
    all.includes('colloquium') ||
    all.includes('commencement') ||
    all.includes('graduation') ||
    all.includes('scholarship') ||
    all.includes('research') ||
    all.includes('seminar') ||
    all.includes('conference') ||
    tags.includes('lectures and conferences') ||
    tags.includes('academics')
  ) {
    return 'Academic';
  }

  if (
    catName.includes('dsa') ||
    catName.includes('student') ||
    catName.includes('club') ||
    catName.includes('organization') ||
    all.includes('club meeting') ||
    all.includes('student org') ||
    all.includes('social') ||
    all.includes('festival') ||
    all.includes('orientation') ||
    all.includes('welcome') ||
    all.includes('networking') ||
    tags.includes('students') ||
    tags.includes('community')
  ) {
    return 'Social';
  }

  return 'Academic';
}

function toISODate(dt: string | undefined): string {
  if (!dt) return new Date().toISOString().slice(0, 19);
  return dt.length === 16 ? dt + ':00' : dt;
}

let idCounter = 0;

function transformEvent(raw: MCEvent): UHEvent {
  const category = inferCategory(raw);
  const locationParts = [raw.location, raw.locationRoom].filter(Boolean);
  return {
    id: idCounter++,
    title: raw.title,
    description: raw.descriptionText || '',
    location: locationParts.join(' — ') || 'University of Houston',
    category,
    color: CATEGORY_COLORS[category],
    instances: [
      {
        start: toISODate(raw.startDatetime),
        end: toISODate(raw.endDatetime),
      },
    ],
    url: `https://www.uh.edu/calendar/`,
    image: raw.image,
  };
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const keyword = searchParams.get('keyword') || '';

  // Fetch 90 days of events
  const start = new Date();
  const end = new Date();
  end.setDate(end.getDate() + 90);

  const formatDate = (d: Date) => d.toISOString().split('T')[0];

  const params = new URLSearchParams({
    start: formatDate(start),
    end: formatDate(end),
    count: '200',
  });

  if (keyword) params.set('search', keyword);

  try {
    const res = await fetch(`${API_BASE}/events?${params.toString()}`, {
      headers: {
        Accept: 'application/json',
        Referer: 'https://www.uh.edu/calendar/',
        Origin: 'https://www.uh.edu',
      },
      next: { revalidate: 300 },
    });

    if (!res.ok) {
      throw new Error(`API returned ${res.status}`);
    }

    const data: MCEvent[] = await res.json();
    idCounter = 0;
    const events: UHEvent[] = data
      .filter((e) => e.status === 'CONFIRMED' && e.startDatetime)
      .map(transformEvent);

    return NextResponse.json({ events, total: events.length });
  } catch (err) {
    console.error('Failed to fetch UH events:', err);
    return NextResponse.json(
      { events: [], total: 0, error: 'Failed to fetch events' },
      { status: 500 }
    );
  }
}
