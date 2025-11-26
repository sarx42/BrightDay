import React, { useState, useEffect } from 'react';
import { 
  Sun, 
  CloudRain, 
  Sparkles,
  Calendar as CalendarIcon,
  Trash2,
  ChevronRight,
  Heart,
  Smile,
  Meh,
  Frown,
  Zap,
  Coffee,
  Wind,
  PenLine,
  Shuffle,
  Download,
  Cloud
} from 'lucide-react';
import { BarChart, Bar, Tooltip as RechartsTooltip, ResponsiveContainer, Cell } from 'recharts';

import { AppData, Tab, LogStatus, DailyEntry } from './types';
import { QUOTES, SUCCESS_MESSAGES, SLIP_MESSAGES } from './constants';
import { loadData, saveData, calculateStreak } from './services/storage';
import { generateWeeklyInsight, generateReflectionPrompt } from './services/geminiService';

import TabNavigation from './components/TabNavigation';
import CheerModal from './components/CheerModal';
import BreathingModal from './components/BreathingModal';

const App: React.FC = () => {
  // -- State --
  const [currentTab, setCurrentTab] = useState<Tab>(Tab.HOME);
  const [data, setData] = useState<AppData>({ entries: {}, longestStreak: 0, habitName: "My Daily Habit" });
  const [isCheerOpen, setIsCheerOpen] = useState(false);
  const [isBreathingOpen, setIsBreathingOpen] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [insightText, setInsightText] = useState<string>("");
  
  // New States for Features
  const [reflectionPrompt, setReflectionPrompt] = useState<string | null>(null);
  const [gratitudeInput, setGratitudeInput] = useState("");
  const [randomGratitude, setRandomGratitude] = useState<string | null>(null);
  const [isEditingHabit, setIsEditingHabit] = useState(false);
  const [tempHabitName, setTempHabitName] = useState("");
  
  // Watering Animation State
  const [isWatering, setIsWatering] = useState(false);

  // -- Helpers --
  const getTodayISO = () => new Date().toISOString().split('T')[0];

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 18) return "Good Afternoon";
    return "Good Evening";
  };

  // -- Effects --
  useEffect(() => {
    const loaded = loadData();
    setData(loaded);
    setTempHabitName(loaded.habitName || "My Daily Habit");
  }, []);

  useEffect(() => {
    saveData(data);
  }, [data]);
  
  // Fetch AI insight when tab changes to insights
  useEffect(() => {
      if (currentTab === Tab.INSIGHTS && !insightText) {
          const dates = Object.keys(data.entries).sort().reverse().slice(0, 7);
          const entries = dates.map(d => data.entries[d]);
          if (entries.length > 0) {
            generateWeeklyInsight(entries).then(setInsightText);
          } else {
            setInsightText("Start logging to see your personalized insights here!");
          }
      }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTab]);

  // -- Actions --
  const handleLog = (status: LogStatus) => {
    // Haptic Feedback
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      if (status === 'success') {
        navigator.vibrate([10, 50, 10]); // Pleasant success pattern
      } else {
        navigator.vibrate(30); // Simple acknowledgement
      }
    }

    const today = getTodayISO();
    const newData = { ...data };
    const existingEntry = newData.entries[today];

    // Merge with existing to preserve mood if set
    newData.entries[today] = {
      ...existingEntry,
      date: today,
      status,
    };

    const currentStreak = calculateStreak(newData.entries);
    if (currentStreak > newData.longestStreak) {
      newData.longestStreak = currentStreak;
    }

    setData(newData);

    const list = status === 'success' ? SUCCESS_MESSAGES : SLIP_MESSAGES;
    setFeedback(list[Math.floor(Math.random() * list.length)]);
    
    // Trigger Watering Animation on Success AND Navigate to Garden
    if (status === 'success') {
        setCurrentTab(Tab.GARDEN); // Go to garden page
        setIsWatering(true);
        setTimeout(() => setIsWatering(false), 4000);
    }

    setTimeout(() => setFeedback(null), 3000);
  };

  const handleMoodLog = async (mood: string) => {
    // Light Haptic Feedback
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(15);
    }

    const today = getTodayISO();
    const newData = { ...data };
    const existingEntry = newData.entries[today];

    newData.entries[today] = {
      ...(existingEntry || { date: today }), 
      mood
    };

    setData(newData);

    // Smart Reflection for negative moods
    if (['tired', 'sad', 'down'].includes(mood)) {
        const prompt = await generateReflectionPrompt(mood);
        setReflectionPrompt(prompt);
    } else {
        setReflectionPrompt(null);
    }
  };

  const saveGratitude = () => {
      if (!gratitudeInput.trim()) return;
      const today = getTodayISO();
      const newData = { ...data };
      newData.entries[today] = {
          ...(newData.entries[today] || { date: today }),
          gratitude: gratitudeInput
      };
      setData(newData);
      setGratitudeInput("");
      
      if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(20);
  };

  const pickRandomGratitude = () => {
      const allGratitudes = (Object.values(data.entries) as DailyEntry[])
        .filter(e => e.gratitude && e.gratitude.length > 0)
        .map(e => e.gratitude);
      
      if (allGratitudes.length > 0) {
          const random = allGratitudes[Math.floor(Math.random() * allGratitudes.length)];
          setRandomGratitude(random as string);
      } else {
          setRandomGratitude("No memories in the jar yet. Add one today!");
      }
  };

  const saveHabitName = () => {
      setData({ ...data, habitName: tempHabitName });
      setIsEditingHabit(false);
  };

  const handleExportData = () => {
    const entries = (Object.values(data.entries) as DailyEntry[]).sort((a, b) => a.date.localeCompare(b.date));
    
    if (entries.length === 0) {
      alert("No data to export yet!");
      return;
    }

    const headers = ["Date", "Status", "Mood", "Gratitude"];
    const csvContent = [
      headers.join(","),
      ...entries.map(e => {
        const status = e.status || "";
        const mood = e.mood || "";
        const gratitude = e.gratitude ? `"${e.gratitude.replace(/"/g, '""')}"` : ""; // Escape quotes
        return `${e.date},${status},${mood},${gratitude}`;
      })
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `brightday_export_${getTodayISO()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const calculateCurrentStreak = () => calculateStreak(data.entries);

  // -- Components --

  const renderHome = () => {
    const today = getTodayISO();
    const todayEntry = data.entries[today];
    // We pass streak to TabNavigation now, not rendering it here
    const quote = QUOTES[Math.floor(Math.random() * QUOTES.length)];

    const moods = [
        { 
            id: 'great', 
            icon: Zap, 
            label: 'Great', 
            activeClass: 'bg-amber-100 ring-2 ring-amber-400',
            textClass: 'text-amber-900',
            iconClass: 'text-amber-500 bg-amber-50', 
            activeIconClass: 'bg-white text-amber-600'
        },
        { 
            id: 'happy', 
            icon: Smile, 
            label: 'Happy', 
            activeClass: 'bg-emerald-100 ring-2 ring-emerald-400',
            textClass: 'text-emerald-900',
            iconClass: 'text-emerald-500 bg-emerald-50',
            activeIconClass: 'bg-white text-emerald-600'
        },
        { 
            id: 'okay', 
            icon: Meh, 
            label: 'Okay', 
            activeClass: 'bg-blue-100 ring-2 ring-blue-400',
            textClass: 'text-blue-900',
            iconClass: 'text-blue-500 bg-blue-50',
            activeIconClass: 'bg-white text-blue-600'
        },
        { 
            id: 'tired', 
            icon: Coffee, 
            label: 'Tired', 
            activeClass: 'bg-stone-200 ring-2 ring-stone-400',
            textClass: 'text-stone-800',
            iconClass: 'text-stone-500 bg-stone-100',
            activeIconClass: 'bg-white text-stone-600'
        },
        { 
            id: 'sad', 
            icon: Frown, 
            label: 'Down', 
            activeClass: 'bg-rose-100 ring-2 ring-rose-400',
            textClass: 'text-rose-900',
            iconClass: 'text-rose-500 bg-rose-50',
            activeIconClass: 'bg-white text-rose-600'
        },
    ];

    return (
      <div className="space-y-6 animate-in fade-in duration-700 pb-32 pt-6">
        {/* Header Section */}
        <div className="flex justify-between items-start px-2">
            <div>
                <h1 className="text-3xl font-heading font-bold text-stone-800">{getGreeting()}</h1>
                <p className="text-stone-500 mt-1">Ready to grow today?</p>
            </div>
            
            {/* Simple Date Badge */}
            <div className="bg-white border border-stone-100 shadow-sm rounded-2xl px-4 py-2 text-center">
                 <p className="text-xs font-bold text-stone-400 uppercase tracking-wider">{new Date().toLocaleDateString('en-US', { month: 'short' })}</p>
                 <p className="text-xl font-heading font-bold text-stone-800">{new Date().getDate()}</p>
            </div>
        </div>

        {/* Quote Card */}
        <div className="bg-white p-6 rounded-3xl shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-stone-100 relative overflow-hidden">
            <div className="absolute -right-6 -top-6 text-stone-50 opacity-50">
                <Sparkles size={100} />
            </div>
            <p className="text-stone-600 font-medium leading-relaxed italic relative z-10">
                "{quote.text}"
            </p>
        </div>

        {/* Breathing Tool Button */}
        <button 
            onClick={() => setIsBreathingOpen(true)}
            className="w-full bg-blue-50 hover:bg-blue-100 text-blue-600/80 font-semibold py-3 rounded-2xl flex items-center justify-center gap-2 transition-colors"
        >
            <Wind size={18} />
            Take a Moment to Breathe
        </button>

        {/* Main Action Area */}
        <div>
            <div className="flex justify-between items-center px-2 mb-4">
                 <h2 className="text-lg font-heading font-semibold text-stone-700">{data.habitName}</h2>
            </div>
            
            {feedback ? (
                <div className="bg-white/80 backdrop-blur-sm p-8 rounded-3xl border border-stone-100 text-center animate-in zoom-in duration-300 shadow-sm">
                    <Heart className="mx-auto text-rose-400 mb-3 animate-bounce-soft" size={32} />
                    <p className="text-stone-800 font-medium text-lg">{feedback}</p>
                </div>
            ) : (todayEntry?.status) ? (
                <div className="bg-stone-100 p-8 rounded-3xl text-center border border-stone-200">
                    <h3 className="text-xl font-bold text-stone-700 mb-2">You're all set for today!</h3>
                    <p className="text-stone-500 mb-6">Your garden is growing nicely.</p>
                    <button 
                        onClick={() => setIsCheerOpen(true)}
                        className="bg-white text-stone-600 px-6 py-3 rounded-full font-semibold shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-2 mx-auto"
                    >
                        <Sparkles size={18} className="text-amber-400" />
                        Need a boost?
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4">
                    <button
                        onClick={() => handleLog('success')}
                        className="group relative p-6 rounded-3xl bg-gradient-to-br from-amber-200 to-orange-100 border border-white shadow-[0_4px_20px_rgba(251,191,36,0.15)] hover:shadow-[0_8px_30px_rgba(251,191,36,0.25)] transition-all transform hover:-translate-y-1"
                    >
                        <div className="flex items-center justify-between">
                            <div className="text-left">
                                <h3 className="font-heading font-bold text-amber-900 text-xl">I Did It!</h3>
                                <p className="text-amber-800/70 text-sm mt-1">Water my habit garden</p>
                            </div>
                            <div className="w-12 h-12 bg-white/50 rounded-full flex items-center justify-center text-amber-600">
                                <Sun size={28} />
                            </div>
                        </div>
                    </button>

                    <button
                        onClick={() => handleLog('slip')}
                        className="group relative p-6 rounded-3xl bg-white border border-stone-200 shadow-sm hover:shadow-md transition-all transform hover:-translate-y-1"
                    >
                        <div className="flex items-center justify-between">
                            <div className="text-left">
                                <h3 className="font-heading font-bold text-stone-700 text-xl">Not Today</h3>
                                <p className="text-stone-500 text-sm mt-1">Resting is part of growth</p>
                            </div>
                            <div className="w-12 h-12 bg-stone-100 rounded-full flex items-center justify-center text-stone-400 group-hover:text-rose-400 transition-colors">
                                <CloudRain size={24} />
                            </div>
                        </div>
                    </button>
                </div>
            )}
        </div>

        {/* Mood Tracking Section */}
        <div className="bg-white p-6 rounded-3xl shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-stone-100">
            <div className="mb-4">
                <h2 className="text-lg font-heading font-semibold text-stone-700">How are you feeling?</h2>
                <p className="text-stone-400 text-sm">Track your emotional journey</p>
            </div>
            
            <div className="flex justify-between gap-2 overflow-x-auto no-scrollbar py-2">
                {moods.map((m) => {
                    const Icon = m.icon;
                    const isSelected = todayEntry?.mood === m.id;
                    return (
                        <button
                            key={m.id}
                            onClick={() => handleMoodLog(m.id)}
                            className={`flex flex-col items-center gap-2 p-3 min-w-[4.5rem] rounded-2xl transition-all duration-300 border border-transparent ${
                                isSelected 
                                    ? `${m.activeClass} ${m.textClass} scale-105 shadow-sm` 
                                    : 'bg-stone-50 hover:bg-stone-100 text-stone-400 hover:text-stone-600'
                            }`}
                        >
                            <div className={`p-2 rounded-full transition-colors ${isSelected ? m.activeIconClass : m.iconClass}`}>
                                <Icon size={20} />
                            </div>
                            <span className="text-xs font-bold">{m.label}</span>
                        </button>
                    )
                })}
            </div>

            {/* Smart Reflection Prompt */}
            {reflectionPrompt && (
                <div className="mt-6 bg-stone-50 p-4 rounded-xl border border-stone-100 animate-in fade-in slide-in-from-top-2">
                    <p className="text-stone-600 text-sm italic">
                        "{reflectionPrompt}"
                    </p>
                </div>
            )}
        </div>

        {/* Gratitude Jar Input */}
        <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-6 rounded-3xl border border-white shadow-sm">
            <div className="flex items-center gap-2 mb-3 text-purple-800">
                <PenLine size={18} />
                <h2 className="font-heading font-semibold">Gratitude Jar</h2>
            </div>
            <div className="relative">
                <input 
                    type="text" 
                    value={todayEntry?.gratitude || gratitudeInput}
                    onChange={(e) => setGratitudeInput(e.target.value)}
                    placeholder="One good thing that happened..."
                    className="w-full bg-white/60 border-none rounded-xl p-4 pr-12 text-stone-700 placeholder:text-stone-400 focus:ring-2 focus:ring-purple-200 transition-all"
                    disabled={!!todayEntry?.gratitude}
                />
                {!todayEntry?.gratitude && gratitudeInput && (
                    <button 
                        onClick={saveGratitude}
                        className="absolute right-2 top-2 p-2 bg-purple-100 text-purple-600 rounded-lg hover:bg-purple-200 transition-colors"
                    >
                        <ChevronRight size={18} />
                    </button>
                )}
            </div>
        </div>

      </div>
    );
  };

  const renderGarden = () => {
    const streak = calculateCurrentStreak();
    const isSeed = streak === 0;
    const isSprout = streak > 0 && streak < 3;
    const isGrowing = streak >= 3 && streak < 7;
    const isTree = streak >= 7;

    return (
        <div className="fixed inset-0 z-0 flex flex-col bg-sky-200 animate-in fade-in duration-700">
             {/* SKY SECTION */}
             <div className="flex-1 relative overflow-hidden">
                <div className="absolute top-10 right-10 text-amber-300 animate-[spin_10s_linear_infinite]">
                    <Sun size={80} fill="currentColor" strokeWidth={0} />
                </div>
                <div className="absolute top-20 left-10 text-white/60 animate-[bounce_8s_infinite]">
                    <Cloud size={60} fill="currentColor" />
                </div>
                <div className="absolute top-32 right-32 text-white/40 animate-[bounce_12s_infinite]">
                    <Cloud size={40} fill="currentColor" />
                </div>

                {/* Watering Can Animation - Floating big */}
                {isWatering && (
                    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 transition-all duration-500">
                         <div className="text-9xl animate-[gentle-bounce_0.8s_infinite] origin-top-right rotate-[-20deg]">
                             🚿
                         </div>
                         <div className="absolute top-[80px] left-[-20px] flex flex-col gap-2">
                             <span className="text-4xl animate-[bounce_0.4s_infinite] text-blue-400">💧</span>
                             <span className="text-4xl animate-[bounce_0.5s_infinite] text-blue-400 delay-75">💧</span>
                             <span className="text-4xl animate-[bounce_0.6s_infinite] text-blue-400 delay-150">💧</span>
                         </div>
                    </div>
                )}
             </div>

             {/* SOIL SECTION */}
             <div className="h-1/2 bg-[#5d4037] relative w-full border-t-8 border-[#4e342e]">
                 {/* Soil Texture Dots */}
                 <div className="absolute inset-0 opacity-20" style={{backgroundImage: 'radial-gradient(#8d6e63 1px, transparent 1px)', backgroundSize: '20px 20px'}}></div>
                 
                 {/* MAIN PLANT SVG */}
                 <div className="absolute left-1/2 -top-[160px] -translate-x-1/2 w-80 h-[320px] pointer-events-none">
                     <svg viewBox="0 0 100 200" className="w-full h-full overflow-visible">
                        {/* UNDERGROUND ROOTS */}
                        <g className="transition-all duration-1000">
                            <path 
                                d="M50 100 Q 50 130 50 150" 
                                stroke="#a1887f" 
                                strokeWidth={isSeed ? "0" : "2"} 
                                fill="none"
                                className="transition-all duration-1000 delay-500"
                            />
                             <path 
                                d="M50 120 Q 30 130 35 150" 
                                stroke="#a1887f" 
                                strokeWidth={isGrowing || isTree ? "1.5" : "0"} 
                                fill="none"
                                className="transition-all duration-1000 delay-700"
                            />
                            <path 
                                d="M50 120 Q 70 130 65 150" 
                                stroke="#a1887f" 
                                strokeWidth={isGrowing || isTree ? "1.5" : "0"} 
                                fill="none"
                                className="transition-all duration-1000 delay-700"
                            />
                        </g>

                        {/* SEED */}
                        <circle 
                            cx="50" 
                            cy={isSeed ? "110" : "100"} 
                            r={isSeed ? "6" : "0"}
                            fill="#fcd34d"
                            className="transition-all duration-1000"
                        />

                        {/* ABOVE GROUND PLANT */}
                        {/* Sprout Stem */}
                        <path 
                            d="M50 100 Q 50 60 40 50" 
                            stroke="#4ade80" 
                            strokeWidth="4" 
                            fill="none" 
                            strokeLinecap="round"
                            className={`transition-all duration-1000 origin-bottom ${!isSeed ? 'scale-y-100' : 'scale-y-0'}`}
                        />
                         <path 
                            d="M50 100 Q 50 70 60 60" 
                            stroke="#4ade80" 
                            strokeWidth="4" 
                            fill="none" 
                            strokeLinecap="round"
                            className={`transition-all duration-1000 origin-bottom delay-200 ${isGrowing || isTree ? 'scale-y-100' : 'scale-y-0'}`}
                        />
                        
                        {/* Leaves */}
                        <path 
                             d="M40 50 Q 20 40 20 60 Q 30 70 40 50"
                             fill="#22c55e"
                             className={`transition-all duration-1000 delay-300 ${!isSeed ? 'opacity-100' : 'opacity-0 scale-0'}`}
                        />
                        <path 
                             d="M60 60 Q 80 50 80 70 Q 70 80 60 60"
                             fill="#22c55e"
                             className={`transition-all duration-1000 delay-500 ${isGrowing || isTree ? 'opacity-100' : 'opacity-0 scale-0'}`}
                        />

                        {/* Flower/Fruits for Tree Stage */}
                        <circle cx="40" cy="50" r="5" fill="#fb7185" className={`transition-all duration-1000 delay-700 ${isGrowing || isTree ? 'opacity-100' : 'opacity-0'}`} />
                        <circle cx="60" cy="60" r="6" fill="#fbbf24" className={`transition-all duration-1000 delay-1000 ${isTree ? 'opacity-100' : 'opacity-0'}`} />
                     </svg>
                 </div>

                 {/* Stats on Soil */}
                 <div className="absolute bottom-32 w-full text-center text-stone-300/60 font-mono text-sm">
                     <p>ROOT SYSTEM HEALTH: {streak > 0 ? 'HEALTHY' : 'DORMANT'}</p>
                     <p className="text-xs mt-1">DEPTH: {streak * 10}mm</p>
                 </div>
             </div>
             
             {/* Back Button (Floating) */}
             <button 
                onClick={() => setCurrentTab(Tab.HOME)}
                className="absolute top-6 left-6 bg-white/30 backdrop-blur-md p-3 rounded-full text-stone-800 hover:bg-white/50 transition-colors z-50"
             >
                <ChevronRight className="rotate-180" size={24} />
             </button>
        </div>
    );
  }

  const renderInsights = () => {
    // Generate last 7 days data for chart
    const last7Days: any[] = [];
    for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const iso = d.toISOString().split('T')[0];
        const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
        const entry = data.entries[iso];
        
        let value = 0; // 0 = no entry, 1 = slip, 2 = success
        if (entry && entry.status) {
            value = entry.status === 'success' ? 2 : 1;
        }
        
        last7Days.push({ day: dayName, value, date: iso, status: entry?.status });
    }

    // Monthly Calendar Logic
    const currentDate = new Date();
    const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
    const monthDays = [];
    for(let i = 1; i <= daysInMonth; i++) {
        const d = new Date(currentDate.getFullYear(), currentDate.getMonth(), i);
        const iso = d.toISOString().split('T')[0];
        monthDays.push({
            day: i,
            iso: iso,
            entry: data.entries[iso]
        });
    }

    const successCount = (Object.values(data.entries) as DailyEntry[]).filter(e => e.status === 'success').length;
    
    return (
        <div className="space-y-6 animate-in slide-in-from-right duration-500 pb-32 pt-6">
            <div className="flex items-center justify-between px-2">
                <h2 className="text-2xl font-heading font-bold text-stone-800">Your Journey</h2>
                <div className="bg-stone-100 p-2 rounded-full">
                    <CalendarIcon className="text-stone-500" size={20} />
                </div>
            </div>

            {/* Weekly Summary Card */}
            <div className="bg-white p-6 rounded-3xl shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-stone-100">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-stone-600 font-semibold">This Week</h3>
                    <span className="text-xs font-bold text-stone-400 bg-stone-50 px-2 py-1 rounded-md">LAST 7 DAYS</span>
                </div>
                
                <div className="h-40 w-full mb-4">
                     <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={last7Days}>
                            <RechartsTooltip 
                                cursor={{fill: 'transparent'}}
                                content={(props: any) => {
                                    if (props.active && props.payload && props.payload.length) {
                                        const tooltipData = props.payload[0].payload as { status?: string };
                                        return (
                                            <div className="bg-stone-800 text-white text-xs py-1 px-3 rounded-lg shadow-xl">
                                                {tooltipData.status === 'success' ? 'Perfect!' : tooltipData.status === 'slip' ? 'Skipped' : 'No Log'}
                                            </div>
                                        );
                                    }
                                    return null;
                                }}
                            />
                            <Bar dataKey="value" radius={[6, 6, 6, 6]}>
                                {last7Days.map((entry, index) => (
                                    <Cell 
                                        key={`cell-${index}`} 
                                        fill={
                                            entry.value === 2 ? '#fbbf24' :  // Amber-400 (Success)
                                            entry.value === 1 ? '#e7e5e4' :  // Stone-200 (Slip/Neutral)
                                            '#f5f5f4'                        // Stone-100 (Empty)
                                        } 
                                    />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
                
                {/* Auto-generated Insight */}
                <div className="bg-stone-50 p-4 rounded-2xl flex gap-3 items-start">
                    <Sparkles size={16} className="text-amber-500 mt-1 shrink-0" />
                    <p className="text-sm text-stone-600 leading-relaxed italic">
                        {insightText || "Analyzing your patterns..."}
                    </p>
                </div>
            </div>

            {/* Time Travel Calendar (Monthly View) */}
            <div className="bg-white p-6 rounded-3xl shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-stone-100">
                <h3 className="text-stone-600 font-semibold mb-4">This Month</h3>
                <div className="grid grid-cols-7 gap-2">
                    {monthDays.map((md) => (
                        <div 
                            key={md.iso} 
                            className={`aspect-square rounded-full flex items-center justify-center text-xs font-medium
                                ${md.entry?.status === 'success' ? 'bg-amber-400 text-white' : 
                                  md.entry?.status === 'slip' ? 'bg-rose-200 text-rose-700' :
                                  'bg-stone-100 text-stone-400'
                                }
                            `}
                        >
                            {md.day}
                        </div>
                    ))}
                </div>
            </div>

            {/* Gratitude Jar - Memory Lane */}
            <div className="bg-gradient-to-r from-purple-100 to-pink-100 p-6 rounded-3xl shadow-sm border border-white">
                 <div className="flex justify-between items-center mb-4">
                    <h3 className="font-heading font-bold text-purple-900">Gratitude Jar</h3>
                    <button 
                        onClick={pickRandomGratitude}
                        className="bg-white text-purple-600 p-2 rounded-full shadow-sm hover:scale-105 transition-transform"
                    >
                        <Shuffle size={18} />
                    </button>
                 </div>
                 
                 <div className="bg-white/60 p-6 rounded-2xl min-h-[100px] flex items-center justify-center text-center">
                    {randomGratitude ? (
                        <p className="text-purple-800 font-medium font-heading">"{randomGratitude}"</p>
                    ) : (
                        <p className="text-purple-400/70 text-sm">Shake the jar to remember a good moment.</p>
                    )}
                 </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-4">
                 <div className="bg-white p-5 rounded-3xl border border-stone-100 shadow-sm">
                    <p className="text-stone-400 text-xs font-bold uppercase tracking-wider mb-1">Total Wins</p>
                    <p className="text-3xl text-stone-800 font-heading font-bold">{successCount}</p>
                 </div>
                 <div className="bg-white p-5 rounded-3xl border border-stone-100 shadow-sm">
                    <p className="text-stone-400 text-xs font-bold uppercase tracking-wider mb-1">Longest Streak</p>
                    <p className="text-3xl text-amber-500 font-heading font-bold">{data.longestStreak}</p>
                 </div>
            </div>
        </div>
    );
  };

  const renderSettings = () => (
      <div className="h-[70vh] flex flex-col items-center justify-center animate-in fade-in pb-32">
          <div className="w-24 h-24 bg-white rounded-full shadow-lg flex items-center justify-center mb-6 text-stone-300">
             <Heart size={40} fill="currentColor" />
          </div>
          <h2 className="text-2xl font-heading font-bold text-stone-800 mb-2">BrightDay</h2>
          <p className="text-stone-500 mb-12">Version 2.7</p>
          
          <div className="w-full max-w-xs space-y-4">
               {/* Habit Customization */}
              <div className="w-full bg-white border border-stone-200 p-4 rounded-xl">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-bold text-stone-400 uppercase">Your Habit</span>
                    {!isEditingHabit && (
                        <button onClick={() => setIsEditingHabit(true)} className="text-amber-500 text-xs font-bold">EDIT</button>
                    )}
                  </div>
                  {isEditingHabit ? (
                      <div className="flex gap-2">
                          <input 
                            value={tempHabitName}
                            onChange={(e) => setTempHabitName(e.target.value)}
                            className="w-full bg-stone-50 rounded px-2 py-1 text-stone-800 outline-none border border-stone-200 focus:border-amber-400"
                          />
                          <button onClick={saveHabitName} className="text-green-600 font-bold text-xs">SAVE</button>
                      </div>
                  ) : (
                      <p className="text-lg font-heading font-semibold text-stone-700">{data.habitName}</p>
                  )}
              </div>

              <button className="w-full bg-white border border-stone-200 p-4 rounded-xl flex items-center justify-between text-stone-600 hover:bg-stone-50 transition-colors">
                  <span>Notifications</span>
                  <ChevronRight size={18} />
              </button>

              <button 
                onClick={handleExportData}
                className="w-full bg-white border border-stone-200 p-4 rounded-xl flex items-center justify-between text-stone-600 hover:bg-stone-50 transition-colors"
              >
                  <span className="flex items-center gap-2"><Download size={18} /> Export Data (CSV)</span>
                  <ChevronRight size={18} />
              </button>
              
              <button 
                onClick={() => {
                    if(window.confirm("Are you sure you want to reset your progress? This cannot be undone.")) {
                        setData({ entries: {}, longestStreak: 0, habitName: "My Daily Habit" });
                        localStorage.clear();
                    }
                }}
                className="w-full bg-white border border-rose-100 p-4 rounded-xl flex items-center justify-center text-rose-500 hover:bg-rose-50 transition-colors"
              >
                  <span className="flex items-center gap-2"><Trash2 size={16} /> Reset Data</span>
              </button>
          </div>
      </div>
  );

  return (
    <div className="min-h-screen bg-[#fafaf9] text-stone-800 selection:bg-amber-100">
        <div className="max-w-md mx-auto min-h-screen relative flex flex-col">
            {/* Top Navigation / Brand (Hidden in Garden Mode) */}
            {currentTab !== Tab.GARDEN && (
                <header className="px-6 pt-6 pb-2 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <div className="bg-amber-400 p-1.5 rounded-lg text-white">
                            <Sun size={18} fill="currentColor" />
                        </div>
                        <span className="font-heading font-bold text-lg text-stone-700 tracking-tight">BrightDay</span>
                    </div>
                    <button 
                        onClick={() => setIsCheerOpen(true)}
                        className="w-10 h-10 bg-white rounded-full shadow-sm flex items-center justify-center text-stone-400 hover:text-amber-500 transition-colors"
                    >
                        <Sparkles size={20} />
                    </button>
                </header>
            )}

            <main className="flex-1 px-4">
                {currentTab === Tab.HOME && renderHome()}
                {currentTab === Tab.INSIGHTS && renderInsights()}
                {currentTab === Tab.SETTINGS && renderSettings()}
                {currentTab === Tab.GARDEN && renderGarden()}
            </main>

            <TabNavigation 
                currentTab={currentTab} 
                setTab={setCurrentTab} 
                streak={calculateCurrentStreak()}
                isWatering={isWatering}
            />

            <CheerModal 
                isOpen={isCheerOpen} 
                onClose={() => setIsCheerOpen(false)} 
            />
            
            <BreathingModal 
                isOpen={isBreathingOpen}
                onClose={() => setIsBreathingOpen(false)}
            />
        </div>
    </div>
  );
};

export default App;