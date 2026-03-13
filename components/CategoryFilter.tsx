'use client';

import { Category, CATEGORY_COLORS } from '@/types/events';

const CATEGORIES: Category[] = ['All', 'Athletics', 'Career', 'Academic', 'Social', 'Health & Wellness'];

interface CategoryFilterProps {
  active: Category;
  onChange: (cat: Category) => void;
}

export default function CategoryFilter({ active, onChange }: CategoryFilterProps) {
  return (
    <div className="flex items-center gap-2 px-6 py-3 overflow-x-auto scrollbar-hide border-b border-white/10">
      {CATEGORIES.map((cat) => {
        const isActive = cat === active;
        const color = cat === 'All' ? '#ffffff' : CATEGORY_COLORS[cat];
        return (
          <button
            key={cat}
            onClick={() => onChange(cat)}
            style={
              isActive
                ? { backgroundColor: color, color: cat === 'All' ? '#1a1a1a' : '#1a1a1a', borderColor: color }
                : { borderColor: color + '66', color: color }
            }
            className="flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium border transition-all hover:opacity-90"
          >
            {cat}
          </button>
        );
      })}
    </div>
  );
}
