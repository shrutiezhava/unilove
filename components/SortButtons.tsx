'use client';

import { SortType } from '@/types';
import { Flame, Clock, TrendingUp } from 'lucide-react';

interface SortButtonsProps {
  sortType: SortType;
  onSortChange: (sort: SortType) => void;
}

export default function SortButtons({ sortType, onSortChange }: SortButtonsProps) {
  const sorts: { id: SortType; label: string; icon: any }[] = [
    { id: 'hot', label: 'Hot', icon: Flame },
    { id: 'new', label: 'New', icon: Clock },
    { id: 'top', label: 'Top', icon: TrendingUp },
  ];

  return (
    <div className="flex gap-2">
      {sorts.map((sort) => {
        const Icon = sort.icon;
        return (
          <button
            key={sort.id}
            onClick={() => onSortChange(sort.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              sortType === sort.id
                ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white scale-105'
                : 'bg-dark-hover text-gray-400 hover:text-white'
            }`}
          >
            <Icon size={16} />
            {sort.label}
          </button>
        );
      })}
    </div>
  );
}


