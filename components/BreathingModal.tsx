import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

interface BreathingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const BreathingModal: React.FC<BreathingModalProps> = ({ isOpen, onClose }) => {
  const [instruction, setInstruction] = useState("Inhale");
  
  useEffect(() => {
    if (!isOpen) return;
    
    // 4-7-8 Breathing Technique Timing (scaled for simpler UI loop)
    // 4s Inhale, 4s Hold, 4s Exhale for simplicity in animation sync
    const interval = setInterval(() => {
        setInstruction(prev => {
            if (prev === "Inhale") return "Hold";
            if (prev === "Hold") return "Exhale";
            return "Inhale";
        });
    }, 4000); 

    return () => clearInterval(interval);
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-sm p-10 relative flex flex-col items-center">
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-full text-stone-400 hover:bg-stone-100 transition-colors"
        >
          <X size={24} />
        </button>

        <h3 className="text-xl font-heading font-bold text-stone-700 mb-12">Breathe with Me</h3>

        {/* Animation Circle */}
        <div className="relative flex items-center justify-center mb-12">
            {/* Outer expanding rings */}
            <div className="absolute w-64 h-64 bg-amber-100/50 rounded-full animate-breathe delay-75"></div>
            <div className="absolute w-52 h-52 bg-amber-200/50 rounded-full animate-breathe delay-100"></div>
            
            {/* Core Circle */}
            <div className="w-40 h-40 bg-gradient-to-br from-amber-300 to-orange-200 rounded-full shadow-lg flex items-center justify-center animate-breathe z-10 transition-all duration-[4000ms]">
                <span className="text-2xl font-bold text-white font-heading tracking-widest uppercase">
                    {instruction}
                </span>
            </div>
        </div>

        <p className="text-stone-500 text-center text-sm">
            Focus on the circle. Let your thoughts float away like clouds.
        </p>
      </div>
    </div>
  );
};

export default BreathingModal;
