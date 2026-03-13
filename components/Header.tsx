'use client';

interface HeaderProps {
  search: string;
  onSearch: (val: string) => void;
}

export default function Header({ search, onSearch }: HeaderProps) {
  return (
    <header className="flex items-center gap-4 px-6 py-4 bg-[#C8102E]">
      {/* UH Logo */}
      <div className="flex-shrink-0 w-11 h-11 rounded-full bg-white flex items-center justify-center">
        <span className="text-[#C8102E] font-black text-sm leading-none">UH</span>
      </div>

      {/* Title */}
      <div className="flex-shrink-0">
        <h1 className="text-white font-bold text-xl leading-tight">Cougar Calendar</h1>
        <p className="text-red-200 text-xs">University of Houston — Spring 2026</p>
      </div>

      {/* Search bar */}
      <div className="flex-1 max-w-2xl mx-4">
        <input
          type="text"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="Search events..."
          className="w-full px-4 py-2.5 rounded-lg bg-black/30 text-white placeholder-gray-400 text-sm border border-white/10 focus:outline-none focus:border-white/30"
        />
      </div>

      {/* Menu button */}
      <button className="ml-auto flex-shrink-0 w-10 h-10 rounded-lg bg-black/30 flex items-center justify-center hover:bg-black/50 transition-colors">
        <span className="text-white text-lg leading-none">⋯</span>
      </button>
    </header>
  );
}
