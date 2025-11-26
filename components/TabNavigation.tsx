import React from 'react';
import { Home, BarChart2, Settings, Droplets } from 'lucide-react';
import { Tab } from '../types';

interface TabNavigationProps {
  currentTab: Tab;
  setTab: (tab: Tab) => void;
  streak: number;
  isWatering: boolean;
}

const TabNavigation: React.FC<TabNavigationProps> = ({ currentTab, setTab, streak, isWatering }) => {
  // Logic to render the dynamic garden icon
  const renderGardenIcon = () => {
    // Stage 0: Seed underground (Streak 0)
    // Stage 1: Sprout (Streak 1-2)
    // Stage 2: Growing (Streak 3-6)
    // Stage 3: Tree (Streak 7+)
    
    const isSeed = streak === 0;
    const isSprout = streak > 0 && streak < 3;
    const isGrowing = streak >= 3 && streak < 7;
    const isTree = streak >= 7;

    return (
      <div className={`relative flex items-center justify-center w-8 h-8 transition-transform duration-500 ${isWatering ? 'scale-110' : ''}`}>
        {/* Watering Animation */}
        {isWatering && (
           <div className="absolute -top-10 left-1/2 -translate-x-1/2 z-20 animate-in fade-in zoom-in duration-300 pointer-events-none">
               <div className="text-2xl animate-[gentle-bounce_0.5s_infinite]">🚿</div>
               <div className="absolute top-6 left-1 text-blue-400">
                   <Droplets size={12} className="animate-bounce" />
               </div>
           </div>
        )}

        {/* SVG Visualization */}
        <svg viewBox="0 0 24 24" className="w-10 h-10 overflow-visible mt-1">
            {/* The Ground/Soil Line (Small representation) */}
            <path 
                d="M-4 22H28" 
                stroke="#78350f" 
                strokeWidth="2"
                className="opacity-50"
            />
            
            {/* The Seed (Underground) */}
            <circle 
                cx="12" 
                cy={isSeed ? "22" : "19"} 
                r={isSeed ? "2" : "0"} 
                fill="#fcd34d" 
                className="transition-all duration-700"
            />

            {/* Sprout (Appears > 0) */}
            <path 
                d="M12 19 Q12 10 8 8" 
                stroke="#22c55e" 
                strokeWidth="2"
                fill="none"
                strokeLinecap="round"
                className={`transition-all duration-700 origin-bottom ${isSprout || isGrowing || isTree ? 'opacity-100 scale-100' : 'opacity-0 scale-y-0'}`}
            />
            <path 
                d="M12 19 Q12 12 16 10" 
                stroke="#22c55e"
                strokeWidth="2"
                fill="none"
                strokeLinecap="round"
                className={`transition-all duration-700 delay-100 origin-bottom ${isSprout || isGrowing || isTree ? 'opacity-100 scale-100' : 'opacity-0 scale-y-0'}`}
            />

            {/* Flower/Tree (Appears > 3) */}
            <circle 
                cx="8" cy="8" r="3" 
                className={`fill-rose-400 transition-all duration-700 delay-300 ${isGrowing || isTree ? 'opacity-100 scale-100' : 'opacity-0 scale-0'}`} 
            />
            <circle 
                cx="16" cy="10" r="2.5" 
                className={`fill-amber-400 transition-all duration-700 delay-500 ${isTree ? 'opacity-100 scale-100' : 'opacity-0 scale-0'}`} 
            />
        </svg>
      </div>
    );
  };

  const navBtnClass = (isActive: boolean) => 
    `flex flex-col items-center justify-center p-3 rounded-xl transition-all duration-300 w-14 h-14 ${
      isActive ? 'text-amber-500 bg-amber-50' : 'text-stone-400 hover:text-stone-600 hover:bg-stone-50'
    }`;

  return (
    <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50">
      <div className="bg-white/95 backdrop-blur-md border border-stone-200 rounded-2xl px-2 py-2 shadow-[0_8px_30px_rgb(0,0,0,0.08)] flex gap-2 items-center">
        
        {/* Home Tab */}
        <button
          onClick={() => setTab(Tab.HOME)}
          className={navBtnClass(currentTab === Tab.HOME)}
        >
          <Home size={24} strokeWidth={currentTab === Tab.HOME ? 2.5 : 2} />
        </button>

        {/* THE GROWTH GARDEN (Center Piece) */}
        <button 
            onClick={() => setTab(Tab.GARDEN)}
            className={`${navBtnClass(currentTab === Tab.GARDEN)} !overflow-visible`}
        >
            {renderGardenIcon()}
        </button>

        {/* Insights Tab */}
        <button
          onClick={() => setTab(Tab.INSIGHTS)}
          className={navBtnClass(currentTab === Tab.INSIGHTS)}
        >
          <BarChart2 size={24} strokeWidth={currentTab === Tab.INSIGHTS ? 2.5 : 2} />
        </button>

        {/* Settings Tab */}
        <button
          onClick={() => setTab(Tab.SETTINGS)}
          className={navBtnClass(currentTab === Tab.SETTINGS)}
        >
          <Settings size={24} strokeWidth={currentTab === Tab.SETTINGS ? 2.5 : 2} />
        </button>

      </div>
    </div>
  );
};

export default TabNavigation;