import React, { useState, useEffect } from 'react';
import { X, Sparkles, Loader2, Heart } from 'lucide-react';
import { CHEER_MESSAGES } from '../constants';
import { generateAICheer } from '../services/geminiService';

interface CheerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CheerModal: React.FC<CheerModalProps> = ({ isOpen, onClose }) => {
  const [message, setMessage] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const randomMsg = CHEER_MESSAGES[Math.floor(Math.random() * CHEER_MESSAGES.length)];
      setMessage(randomMsg);
    }
  }, [isOpen]);

  const handleGetFreshCheer = async () => {
    setIsGenerating(true);
    const freshMsg = await generateAICheer("user requested a boost");
    setMessage(freshMsg);
    setIsGenerating(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-stone-900/20 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-sm p-8 relative transform transition-all scale-100">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center bg-stone-100 rounded-full text-stone-400 hover:text-stone-600 hover:bg-stone-200 transition-colors"
        >
          <X size={18} />
        </button>
        
        <div className="flex flex-col items-center text-center space-y-6 py-2">
          <div className="w-20 h-20 bg-amber-50 text-amber-400 rounded-full flex items-center justify-center mb-2 ring-8 ring-amber-50/50">
            <Heart size={36} fill="currentColor" className="animate-pulse" />
          </div>
          
          <h3 className="text-2xl font-heading font-bold text-stone-800">For You</h3>
          
          <div className="min-h-[100px] flex items-center justify-center">
            <p className="text-xl font-medium text-stone-600 leading-relaxed font-heading">
              "{message}"
            </p>
          </div>

          <div className="flex flex-col w-full gap-3 pt-2">
             <button
              onClick={handleGetFreshCheer}
              disabled={isGenerating}
              className="w-full py-4 bg-stone-900 text-white font-bold rounded-2xl shadow-lg hover:shadow-xl hover:bg-black transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              {isGenerating ? <Loader2 className="animate-spin" /> : <Sparkles size={18} />}
              {isGenerating ? "Writing note..." : "New Message"}
            </button>
            
            <button
              onClick={onClose}
              className="w-full py-3 text-stone-400 font-semibold hover:bg-stone-50 rounded-xl transition-colors text-sm"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheerModal;