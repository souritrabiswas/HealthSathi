import { useState } from 'react';
import { motion } from 'motion/react';
import { Accessibility, Type, Eye, Volume2, Flame, HelpCircle } from 'lucide-react';
import { AccessibilityConfig } from '../types';

interface AccessibilityControlsProps {
  config: AccessibilityConfig;
  onChange: (newConfig: AccessibilityConfig) => void;
}

export default function AccessibilityControls({ config, onChange }: AccessibilityControlsProps) {
  const [isOpen, setIsOpen] = useState(false);

  const toggleFontSize = () => {
    let nextLevel: 'normal' | 'large' | 'extra-large' = 'normal';
    if (config.fontSizeLevel === 'normal') nextLevel = 'large';
    else if (config.fontSizeLevel === 'large') nextLevel = 'extra-large';
    
    // Announce setting if voice guide is on
    announce(`Font size changed to ${nextLevel}`);
    onChange({ ...config, fontSizeLevel: nextLevel });
  };

  const toggleContrast = () => {
    const nextState = !config.highContrast;
    announce(`High contrast mode ${nextState ? 'turned on' : 'turned off'}`);
    onChange({ ...config, highContrast: nextState });
  };

  const toggleVoice = () => {
    const nextState = !config.voiceGuide;
    if (nextState) {
      setTimeout(() => {
        const synth = window.speechSynthesis;
        if (synth) {
          const utterance = new SpeechSynthesisUtterance("Voice guidance enabled. I will read important medical alerts and reminders aloud.");
          utterance.rate = 0.9; // Elderly-friendly readable rate
          synth.speak(utterance);
        }
      }, 200);
    }
    onChange({ ...config, voiceGuide: nextState });
  };

  const toggleVibration = () => {
    const nextState = !config.vibrationFeedback;
    if (nextState && navigator.vibrate) {
      navigator.vibrate(200); // Buzz physically!
    }
    announce(`Vibration alarms ${nextState ? 'enabled' : 'disabled'}`);
    onChange({ ...config, vibrationFeedback: nextState });
  };

  const announce = (text: string) => {
    if (config.voiceGuide) {
      const synth = window.speechSynthesis;
      if (synth) {
        synth.cancel(); // Terminate ongoing lines
        const u = new SpeechSynthesisUtterance(text);
        u.rate = 0.9;
        synth.speak(u);
      }
    }
  };

  return (
    <div className="w-full bg-slate-900 text-white px-4 py-3 rounded-2xl flex flex-col space-y-2 shadow-lg z-30 transition-all border border-slate-800">
      <div className="flex justify-between items-center">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-full bg-teal-500/20 flex items-center justify-center border border-teal-500/30">
            <Accessibility className="w-4.5 h-4.5 text-teal-400" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wide">Senior Citizen Ease Panel</h4>
            <p className="text-[10px] text-slate-400">One-tap tools for sight & sound accessibility</p>
          </div>
        </div>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="text-xs font-bold text-teal-400 hover:text-teal-300 bg-slate-800 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
        >
          {isOpen ? 'Close Tools' : 'Open Controls'}
        </button>
      </div>

      {isOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800"
        >
          {/* FontSize button */}
          <button
            onClick={toggleFontSize}
            className={`p-2.5 rounded-xl border flex flex-col items-center justify-center text-center transition-all cursor-pointer ${
              config.fontSizeLevel !== 'normal'
                ? 'bg-teal-600 border-teal-400 font-bold text-white shadow-md'
                : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-755'
            }`}
          >
            <Type className="w-5 h-5 mb-1 text-teal-300" />
            <span className="text-xs font-bold">Text Size</span>
            <span className="text-[9px] text-teal-100 opacity-80 uppercase font-sans">
              {config.fontSizeLevel.replace('-', ' ')}
            </span>
          </button>

          {/* High Contrast button */}
          <button
            onClick={toggleContrast}
            className={`p-2.5 rounded-xl border flex flex-col items-center justify-center text-center transition-all cursor-pointer ${
              config.highContrast
                ? 'bg-amber-500 border-amber-300 font-bold text-slate-950 shadow-md'
                : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-755'
            }`}
          >
            <Eye className="w-5 h-5 mb-1 text-amber-300" />
            <span className="text-xs font-bold">Gold Contrast</span>
            <span className="text-[9px] uppercase font-sans font-semibold">
              {config.highContrast ? 'Active' : 'Normal'}
            </span>
          </button>

          {/* Voice Guide button */}
          <button
            onClick={toggleVoice}
            className={`p-2.5 rounded-xl border flex flex-col items-center justify-center text-center transition-all cursor-pointer ${
              config.voiceGuide
                ? 'bg-blue-600 border-blue-400 font-bold text-white shadow-md'
                : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-755'
            }`}
          >
            <Volume2 className="w-5 h-5 mb-1 text-blue-300 animate-pulse" />
            <span className="text-xs font-bold">Voice Support</span>
            <span className="text-[9px] text-blue-100 opacity-80 uppercase font-sans">
              {config.voiceGuide ? 'Speaking ON' : 'Muted'}
            </span>
          </button>

          {/* Vibration Buzz helper */}
          <button
            onClick={toggleVibration}
            className={`p-2.5 rounded-xl border flex flex-col items-center justify-center text-center transition-all cursor-pointer ${
              config.vibrationFeedback
                ? 'bg-emerald-600 border-emerald-400 font-bold text-white shadow-md'
                : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-755'
            }`}
          >
            <Flame className="w-5 h-5 mb-1 text-emerald-300" />
            <span className="text-xs font-bold">Alert Vibrations</span>
            <span className="text-[9px] text-emerald-100 opacity-80 uppercase font-sans">
              {config.vibrationFeedback ? 'Active' : 'Disabled'}
            </span>
          </button>
        </motion.div>
      )}
    </div>
  );
}
