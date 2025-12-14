'use client';

import { FeedTab } from '@/types';

interface FeedTabsProps {
  activeTab: FeedTab;
  onTabChange: (tab: FeedTab) => void;
}

export default function FeedTabs({ activeTab, onTabChange }: FeedTabsProps) {
  const tabs: { id: FeedTab; label: string }[] = [
    { id: 'for-you', label: 'For You' },
    { id: 'academics', label: 'Academics' },
    { id: 'confessions', label: 'Confessions' },
    { id: 'placements', label: 'Placements' },
  ];

  return (
    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all ${
            activeTab === tab.id
              ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white scale-105'
              : 'bg-dark-hover text-gray-400 hover:text-white'
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}


