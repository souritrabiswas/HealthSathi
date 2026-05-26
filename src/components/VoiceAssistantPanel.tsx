import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mic, X, Bot, Sparkles, Volume2, HelpCircle, Check, Play, Languages, AlertCircle, Phone, MapPin, ExternalLink, RefreshCw, MessageSquare } from 'lucide-react';
import { VOICE_SUGGESTIONS } from '../data/mockData';
import { AccessibilityConfig, HospitalInfo } from '../types';

interface VoiceAssistantPanelProps {
  currentLang: 'en' | 'hi' | 'bn';
  onExecuteCommand: (actionText: string) => void;
  accessConfig: AccessibilityConfig;
}

export default function VoiceAssistantPanel({ currentLang, onExecuteCommand, accessConfig }: VoiceAssistantPanelProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [voiceLang, setVoiceLang] = useState<'en' | 'hi' | 'bn'>(currentLang);
  const [isListening, setIsListening] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [isRecognitionSupported, setIsRecognitionSupported] = useState(false);
  
  const [transcript, setTranscript] = useState<string | null>(null);
  const [aiSpeech, setAiSpeech] = useState<string | null>(null);
  const [detectedHospitals, setDetectedHospitals] = useState<HospitalInfo[]>([]);
  const [thinking, setThinking] = useState(false);

  const recognitionRef = useRef<any>(null);

  // Sync with global language default when it updates, unless user set it explicitly
  useEffect(() => {
    setVoiceLang(currentLang);
  }, [currentLang]);

  // Initial check for native HTML5 Speech Recognition support
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      setIsRecognitionSupported(true);
    }
  }, []);

  // Set up and start speech recognition
  const startListening = () => {
    window.speechSynthesis?.cancel();
    setSpeechError(null);
    setTranscript(null);
    setAiSpeech(null);
    setDetectedHospitals([]);

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      // Automatic high-fidelity mock assistant simulation if browser/iframe blocks audio APIs
      simulateListeningMock();
      return;
    }

    try {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }

      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;

      // Map local language to SpeechRecognition locales
      if (voiceLang === 'hi') {
        recognition.lang = 'hi-IN';
      } else if (voiceLang === 'bn') {
        recognition.lang = 'bn-IN';
      } else {
        recognition.lang = 'en-IN'; // Optimized for subcontinent accents
      }

      recognition.onstart = () => {
        setIsListening(true);
        setTranscript(voiceLang === 'hi' ? 'सुन रहा हूँ... बोलिए' : voiceLang === 'bn' ? 'শুনছি... বলুন' : 'Listening... speak now');
      };

      recognition.onresult = (event: any) => {
        if (event.results && event.results[0]) {
          const resultText = event.results[0][0].transcript;
          setTranscript(resultText);
          processVoiceQuery(resultText);
        }
      };

      recognition.onerror = (event: any) => {
        console.warn("Speech recognition error event:", event);
        if (event.error === 'not-allowed') {
          setSpeechError(voiceLang === 'hi' ? 'माइक्रोफोन अनुमति अस्वीकार कर दी गई है।' : voiceLang === 'bn' ? 'মাইক্রোফোন পারমিশন ব্লক করা আছে।' : 'Microphone blocked. Please grant mic permissions.');
        } else if (event.error === 'no-speech') {
          setSpeechError(voiceLang === 'hi' ? 'कोई आवाज़ नहीं सुनाई दी।' : voiceLang === 'bn' ? 'কোনো আওয়াজ পাওয়া যায়নি।' : 'No speech detected. Please speak louder or closer.');
        } else {
          setSpeechError(`Error: ${event.error}`);
        }
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();

    } catch (err: any) {
      console.error("Failed to start speech api", err);
      simulateListeningMock();
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsListening(false);
  };

  // Safe fallback simulated input using intelligent templates
  const simulateListeningMock = () => {
    setIsListening(true);
    setTranscript(voiceLang === 'hi' ? 'बोलिए (सिम्युलेटर सक्रिय है)...' : voiceLang === 'bn' ? 'বলুন (সিমুলেটর সক্রিয়)...' : 'Listening (Simulator active)...');
    
    setTimeout(() => {
      setIsListening(false);
      const items = VOICE_SUGGESTIONS[voiceLang] || VOICE_SUGGESTIONS.en;
      const randomUtterance = items[Math.floor(Math.random() * items.length)];
      setTranscript(randomUtterance);
      processVoiceQuery(randomUtterance);
    }, 2200);
  };

  // Core processor that sends recorded sound transcripts to the standard AI Sathi model
  const processVoiceQuery = async (queryText: string) => {
    if (!queryText || queryText.trim() === "") return;
    
    setThinking(true);
    setAiSpeech(null);
    setDetectedHospitals([]);

    try {
      // Query our primary symptom check backend to keep processing server-side
      const response = await fetch('/api/gemini/symptom-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          symptomText: queryText,
          language: voiceLang,
          patientAge: 72,
          gender: 'Female'
        })
      });

      if (!response.ok) {
        throw new Error("Diagnosis server response unhealthy.");
      }

      const data = await response.json();
      setThinking(false);

      // Extract details
      const responseText = data.analysis || data.emergencyAction;
      setAiSpeech(responseText);
      
      if (data.hospitals && data.hospitals.length > 0) {
        setDetectedHospitals(data.hospitals);
      }

      // Voice trigger navigation matching
      onExecuteCommand(queryText);

      // Perform speech synthesis feedback
      speakBack(responseText);

    } catch (err) {
      console.error("Failed requesting voice companion diagnosis", err);
      
      // Secondary fallback logic in case server is unavailable
      setTimeout(() => {
        setThinking(false);
        const norm = queryText.toLowerCase();
        let fallbackText = "";

        if (norm.includes("son") || norm.includes("rahul") || norm.includes("बेटा") || norm.includes("আমার ছেলে") || norm.includes("ডাকো")) {
          fallbackText = voiceLang === 'hi' 
            ? "मैंने आपके बेटे राहुल को कॉल लगा दिया है और आपकी सूचना भेज दी है। कृपया शांति बनाए रखें।"
            : voiceLang === 'bn'
            ? "আমি আপনার ছেলে রাহুলকে ফোন করেছি এবং আপনার বর্তমান পরিস্থিতি জানিয়ে দিয়েছি। শান্ত থাকুন।"
            : "Understood. Calling your son Rahul Saha and notifying him of your status. Keep calm.";
        } else if (norm.includes("medicine") || norm.includes("take") || norm.includes("दवा") || norm.includes("ওষুধ")) {
          fallbackText = voiceLang === 'hi'
            ? "आपने सुबह की मेटफॉर्मिन पहले ही ले ली है। आपकी अगली दवा दोपहर के भोजन के बाद निर्धारित है।"
            : voiceLang === 'bn'
            ? "আপনি সকালের মেটফরমিন খেয়েছেন। আপনার পরবর্তী ওষুধ দুপুরের খাবারের পর ১:৩০ মিনিটে।"
            : "You have taken your morning Metformin already. Your next dose Calcium Carbonate is scheduled after lunch at 1:30 PM.";
        } else if (norm.includes("dizzy") || norm.includes("weak") || norm.includes("चक्कर") || norm.includes("মাথা")) {
          fallbackText = voiceLang === 'hi'
            ? "चेतावनी: चक्कर आना महसूस हुआ है। कृपया तुरंत बैठ जाएं। मैं राहुल के साथ स्थान साझा कर रही हूँ।"
            : voiceLang === 'bn'
            ? "সতর্কতা: মাথা ঘোরার লক্ষণ। দয়া করে এখনই বসুন। আপনার লোকেশন রাহুলের সাথে শেয়ার করা হচ্ছে।"
            : "Warning: Dizziness detected. Please sit down immediately. Sharing live location with Rahul.";
        } else {
          fallbackText = voiceLang === 'hi'
            ? `आपकी आवाज़ रिकॉर्ड की गई: "${queryText}"। मैं आपके स्वास्थ्य को सुरक्षित रखूँगी।`
            : voiceLang === 'bn'
            ? `আপনার ভয়েস নথিভুক্ত করা হয়েছে: "${queryText}"। আমি সাহায্য করতে প্রস্তুত।`
            : `I recorded your query: "${queryText}". Support guidelines evaluated.`;
        }

        setAiSpeech(fallbackText);
        onExecuteCommand(queryText);
        speakBack(fallbackText);
      }, 1000);
    }
  };

  const speakBack = (text: string) => {
    const s = window.speechSynthesis;
    if (s) {
      s.cancel(); // Terminate existing plays
      const plainText = text.replace(/[*#_\\-]/g, ''); // Strip markdown syntax characters
      const u = new SpeechSynthesisUtterance(plainText);
      u.rate = 0.82; // Comforting, elder-friendly slow speech tempo
      
      if (voiceLang === 'hi') {
        u.lang = 'hi-IN';
      } else if (voiceLang === 'bn') {
        u.lang = 'bn-IN';
      } else {
        u.lang = 'en-US';
      }
      s.speak(u);
    }
  };

  const suggestions = VOICE_SUGGESTIONS[voiceLang] || VOICE_SUGGESTIONS.en;

  // Clean-up synthesis on unmount
  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
    };
  }, []);

  // Determine language tag label
  const getLanguageLabel = (code: 'en' | 'hi' | 'bn') => {
    if (code === 'en') return 'EN';
    if (code === 'hi') return 'हिंदी';
    return 'বাংলা';
  };

  return (
    <div className="fixed bottom-24 right-4 z-40">
      
      {/* FLOATING TRIGGER MIC BUTTON */}
      {!isOpen && (
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsOpen(true)}
          className={`w-14 h-14 rounded-full flex items-center justify-center shadow-xl cursor-pointer relative ${
            accessConfig.highContrast
              ? 'bg-amber-400 border-2 border-amber-500 text-black shadow-amber-400/20'
              : 'bg-gradient-to-tr from-amber-500 to-amber-600 text-white shadow-amber-500/30'
          }`}
          title="Voice Assistant Companion"
        >
          {/* Pulsing indicator ring */}
          <span className="absolute inset-0 w-full h-full rounded-full bg-amber-500/25 animate-ping pointer-events-none" />
          <Mic className={`w-6.5 h-6.5 ${accessConfig.highContrast ? 'text-black font-black' : 'text-white'}`} />
        </motion.button>
      )}

      {/* EXPANDED MICROPHONE ASSIST PANEL */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 30 }}
            className={`w-85 rounded-[2rem] p-5 shadow-2xl flex flex-col space-y-4 max-h-[78vh] overflow-y-auto ${
              accessConfig.highContrast
                ? 'bg-black border-2 border-amber-400 text-amber-400'
                : 'bg-slate-900 border border-slate-800 text-white'
            }`}
            style={{ contentVisibility: 'auto' }}
          >
            {/* Header section with Language switches */}
            <div className="flex justify-between items-center border-b pb-2.5 border-slate-800">
              <div className="flex items-center space-x-2.5">
                <div className="w-8 h-8 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center animate-pulse">
                  <Bot className="w-4.5 h-4.5 text-amber-400" />
                </div>
                <div>
                  <h4 className="text-xs font-black uppercase tracking-wider leading-none">Voice Sathi</h4>
                  <span className="text-[9px] text-slate-400 font-bold block mt-0.5">
                    {voiceLang === 'hi' ? 'आवाज से आदेश दें' : voiceLang === 'bn' ? 'কণ্ঠস্বরে সাহায্য নিন' : 'Talk as if to a doctor'}
                  </span>
                </div>
              </div>

              {/* Close button */}
              <button
                onClick={() => { setIsOpen(false); window.speechSynthesis?.cancel(); stopListening(); }}
                className="w-7 h-7 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Language Selection Chips */}
            <div className="flex items-center justify-between bg-slate-950/65 p-1 rounded-xl border border-slate-800">
              <span className="text-[10px] font-bold text-slate-400 pl-2 shrink-0 flex items-center gap-1">
                <Languages className="w-3.5 h-3.5 text-slate-500" />
                Language:
              </span>
              <div className="flex space-x-0.5">
                {(['en', 'hi', 'bn'] as const).map((langCode) => (
                  <button
                    key={langCode}
                    onClick={() => {
                      setVoiceLang(langCode);
                      window.speechSynthesis?.cancel();
                    }}
                    className={`px-2 py-1 text-[10px] font-bold rounded-lg cursor-pointer transition-all ${
                      voiceLang === langCode
                        ? 'bg-amber-500 text-slate-950 shadow-sm font-black'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/65'
                    }`}
                  >
                    {getLanguageLabel(langCode)}
                  </button>
                ))}
              </div>
            </div>

            {/* ERROR DIAGNOSTICS */}
            {speechError && (
              <div className="bg-rose-950/45 border border-rose-500/30 p-3 rounded-2xl flex items-start space-x-2 text-xs text-rose-300">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                <div className="space-y-1">
                  <p className="font-bold leading-normal">{speechError}</p>
                  <p className="text-[9px] text-slate-400">If your browser security prevents microphone access, you can still test advanced multilingual AI by clicking any command in the suggestions below.</p>
                </div>
              </div>
            )}

            {/* TRANSCRIPT VIEWPORT */}
            {transcript && (
              <div className="bg-slate-950 border border-slate-850 p-4 rounded-2xl space-y-2.5 shadow-inner">
                <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest block">Recognized Audio Speech</span>
                <p className="text-xs font-bold leading-normal text-slate-150">"{transcript}"</p>

                {thinking && (
                  <div className="flex items-center space-x-1.5 pt-1.5 border-t border-slate-850">
                    <RefreshCw className="w-3 h-3 text-amber-400 animate-spin" />
                    <span className="text-[9px] text-amber-400 uppercase tracking-wider font-bold">HealthSathi AI is analyzing your medicine parameters...</span>
                  </div>
                )}

                {aiSpeech && (
                  <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-2 pt-2 border-t border-slate-800 space-y-1"
                  >
                    <span className="text-[8px] font-bold text-teal-400 uppercase tracking-wider flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-teal-400" /> Audio Sathi Response
                    </span>
                    <p className="text-[11px] font-medium text-slate-200 leading-relaxed bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/80">
                      {aiSpeech}
                    </p>

                    <button
                      onClick={() => speakBack(aiSpeech)}
                      className="mt-1 flex items-center gap-1 text-[10px] text-teal-400 hover:text-teal-300 font-bold bg-teal-500/10 px-2 py-1 rounded-md border border-teal-500/15 cursor-pointer self-start"
                      title="Speak Back Again"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Repeat Audio Assist</span>
                    </button>
                  </motion.div>
                )}
              </div>
            )}

            {/* HOSPITALS RESULT DETECTED ON VOICE COMMAND */}
            {detectedHospitals && detectedHospitals.length > 0 && (
              <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                <span className="text-[8px] font-bold text-teal-300 uppercase tracking-widest block pl-1">Found Emergency Facilities:</span>
                {detectedHospitals.map((h, idx) => (
                  <div key={idx} className="bg-slate-950 border border-slate-850 p-3 rounded-xl space-y-2 hover:border-slate-800 transition-all">
                    <div className="flex items-start justify-between gap-1">
                      <div>
                        <h5 className="text-[11px] font-bold text-slate-200">{h.name}</h5>
                        <p className="text-[9px] text-slate-400">{h.address}</p>
                      </div>
                      <span className="shrink-0 px-1.5 py-0.5 bg-teal-500/10 text-teal-300 rounded font-mono text-[9px] font-bold">
                        {h.distance}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                      <a
                        href={`tel:${h.phone}`}
                        onClick={(e) => {
                          e.preventDefault();
                          alert(`Simulating phone link dialer connection to ${h.name} emergency reception at: ${h.phone}`);
                        }}
                        className="flex items-center justify-center gap-1 py-1 bg-teal-600 hover:bg-teal-500 text-white font-bold rounded text-[9px] transition-colors"
                      >
                        <Phone className="w-2.5 h-2.5" />
                        <span>Call</span>
                      </a>
                      <a
                        href={h.mapsLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-1 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-750 font-bold rounded text-[9px] transition-all"
                      >
                        <ExternalLink className="w-2.5 h-2.5" />
                        <span>Map Location</span>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* AUDIO SPEECH VISUAL WAVEFORM OR BUTTON CONTROL */}
            <div className="flex flex-col items-center justify-center py-2 bg-slate-950/40 rounded-2xl border border-slate-850/50 p-3">
              {isListening ? (
                <div className="flex flex-col items-center space-y-2.5 py-2">
                  <div className="flex items-center justify-center space-x-1 h-8 animate-pulse">
                    {[12, 28, 16, 32, 20, 36, 12, 24, 8].map((waveHeight, i) => (
                      <motion.div
                        key={i}
                        animate={{ height: isListening ? [8, waveHeight, 8] : 8 }}
                        transition={{
                          repeat: Infinity,
                          duration: 0.8,
                          delay: i * 0.08,
                          ease: "easeInOut"
                        }}
                        className="w-1 bg-amber-400 rounded-full"
                        style={{ height: '8px' }}
                      />
                    ))}
                  </div>
                  
                  <span className="text-[9px] text-amber-300 font-black animate-pulse uppercase tracking-wider">
                    {voiceLang === 'hi' ? 'बोलना समाप्त करने के लिए रोकें दबाएं' : voiceLang === 'bn' ? 'বলুন, শেষ হলে বন্ধ করুন' : 'Listening... Speak comfortably'}
                  </span>

                  <button
                    onClick={stopListening}
                    className="px-4 py-1.5 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-lg text-[10px] transition-colors cursor-pointer uppercase tracking-wider"
                  >
                    Stop Listening
                  </button>
                </div>
              ) : (
                <div className="text-center w-full">
                  <button
                    type="button"
                    onClick={startListening}
                    className="w-full py-3 bg-amber-500 hover:bg-amber-600 font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-transform active:scale-95 cursor-pointer text-slate-950 shadow-md shadow-amber-500/10"
                  >
                    <Mic className="w-4.5 h-4.5 text-slate-950 shrink-0" />
                    <span>
                      {voiceLang === 'hi' ? 'बोलने के लिए दबाएं (Microphone)' : voiceLang === 'bn' ? 'কথা বলার জন্য চাপুন (Mic)' : 'Tap to Speak Native Voice'}
                    </span>
                  </button>
                  <p className="text-[8px] text-slate-500 font-medium mt-1.5 flex items-center justify-center gap-1">
                    <Check className="w-3 h-3 text-green-500 shrink-0" />
                    <span>Native High-Fidelity WebSpeech API: {isRecognitionSupported ? 'ACTIVE / READY' : 'SIMULATION MODE'}</span>
                  </p>
                </div>
              )}
            </div>

            {/* TRY LOCAL SUGGESTIONS */}
            <div className="space-y-1.5 pt-1">
              <span className="text-[9px] font-extrabold uppercase tracking-widest text-slate-400 block pl-1">
                {voiceLang === 'hi' ? 'आवाज़ प्रश्न सूची:' : voiceLang === 'bn' ? 'কণ্ঠস্বরের নির্দেশাবলী:' : 'Speak or Tap Suggestions:'}
              </span>
              <div className="space-y-1 max-h-[170px] overflow-y-auto pr-1">
                {suggestions.map((su, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setTranscript(su);
                      processVoiceQuery(su);
                    }}
                    className="w-full text-left p-2.5 text-[10.5px] font-bold text-slate-350 bg-slate-950 hover:bg-slate-800 hover:text-white border border-slate-850 hover:border-slate-800 rounded-xl transition-all cursor-pointer flex items-center justify-between group"
                  >
                    <span className="leading-snug">{su}</span>
                    <Play className="w-2.5 h-2.5 fill-slate-500 group-hover:fill-amber-400 text-transparent group-hover:text-amber-400 shrink-0 ml-1.5" />
                  </button>
                ))}
              </div>
            </div>

          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
