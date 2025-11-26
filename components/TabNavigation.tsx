import React from 'react';
import { Home, BarChart2, Settings } from 'lucide-react';
import { Tab } from '../types';

interface TabNavigationProps {
  currentTab: Tab;
  setTab: (tab: Tab) => void;
}

const TabNavigation: React.FC<TabNavigationProps> = ({ currentTab, setTab }) => {
  const tabs = [
    { id: Tab.HOME, icon: Home, label: 'Today' },
    { id: Tab.INSIGHTS, icon: BarChart2, label: 'Insights' },
    { id: Tab.SETTINGS, icon: Settings, label: 'Settings' },
  ];

  return (
    <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50 w-auto">
      <div className="bg-white/90 backdrop-blur-md border border-stone-200 rounded-full px-6 py-3 shadow-[0_8px_30px_rgb(0,0,0,0.08)] flex gap-8 items-center">
        {tabs.map((item) => {
          const isActive = currentTab === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`flex flex-col items-center gap-1 transition-all duration-300 relative ${
                isActive ? 'text-amber-500 -translate-y-1' : 'text-stone-400 hover:text-stone-600'
              }`}
            >
              <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
              {isActive && (
                 <span className="absolute -bottom-5 text-[10px] font-bold tracking-wide text-amber-500 opacity-0 animate-[fade-in_0.3s_forwards]">
                     
                 </span>
              )}
               {isActive && <div className="absolute -bottom-2 w-1 h-1 bg-amber-500 rounded-full"></div>}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default TabNavigation;