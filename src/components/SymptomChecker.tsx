import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bot, User, Mic, Send, Speech, Sparkles, AlertTriangle, Languages, ChevronRight, Volume2, PlusCircle, CheckCircle, Phone, MapPin, ExternalLink } from 'lucide-react';
import { ChatMessage, AccessibilityConfig } from '../types';

interface SymptomCheckerProps {
  accessConfig: AccessibilityConfig;
}

export default function SymptomChecker({ accessConfig }: SymptomCheckerProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "ai-1",
      sender: "ai",
      text: "Namaste, I am your HealthSathi Assistant. How can I help you today? Feel free to describe any symptoms, pain, or discomfort you are feeling. You can also press the orange Microphone button to dictate your concern.",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputMsg, setInputMsg] = useState("");
  const [selectedLang, setSelectedLang] = useState<'en' | 'hi' | 'bn'>('en');
  const [isRecording, setIsRecording] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputMsg("");
    setIsThinking(true);

    try {
      const response = await fetch("/api/gemini/symptom-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          symptomText: textToSend,
          language: selectedLang,
          patientAge: 72,
          gender: "Female"
        })
      });

      if (!response.ok) {
        throw new Error("Failed to communicate with healthcare assistant");
      }

      const data = await response.json();
      
      const aiResponse: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: "ai",
        text: data.analysis,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        severity: data.severity,
        suggestions: data.questions,
        diagnosis: {
          possibleCause: data.concern,
          actionRequired: data.emergencyAction,
          doctorSpecialty: data.specialist
        },
        hospitals: data.hospitals
      };

      setMessages(prev => [...prev, aiResponse]);

      // If voice guide is enabled, speak out the core concern and immediate emergency instruction
      if (accessConfig.voiceGuide) {
        speakResponse(data.concern + ". " + data.emergencyAction);
      }

    } catch (error) {
      console.error("Diagnosis error:", error);
      const fallbackMs: ChatMessage = {
        id: `ai-err-${Date.now()}`,
        sender: "ai",
        text: "I experienced a connection lag. However, for safety: if you have sudden chest discomfort, shortness of breath, please sit down immediately and notify Rahul Saha via your distress button.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        severity: "high"
      };
      setMessages(prev => [...prev, fallbackMs]);
    } finally {
      setIsThinking(false);
    }
  };

  const simulateSpeechMock = () => {
    setIsRecording(true);
    let countdown = 3;
    const intervalRef = setInterval(() => {
      countdown -= 1;
      if (countdown === 0) {
        clearInterval(intervalRef);
        setIsRecording(false);
        // Fill sample message depending on selected language
        let dictMsg = "I feel dizzy, lightheaded, and my fingers feel cold.";
        if (selectedLang === 'hi') dictMsg = "मुझे चक्कर आ रहे हैं और बहुत कमजोरी लग रही है।";
        if (selectedLang === 'bn') dictMsg = "আমার মাথা ঘুরছে আর শরীরটা কাঁপছে।";
        
        setInputMsg(dictMsg);
      }
    }, 1000);
  };

  const speakResponse = (speechText: string) => {
    const synth = window.speechSynthesis;
    if (synth) {
      synth.cancel();
      const cleanText = speechText.replace(/[*#]/g, '');
      const u = new SpeechSynthesisUtterance(cleanText);
      u.rate = 0.85;
      if (selectedLang === 'hi') u.lang = 'hi-IN';
      else if (selectedLang === 'bn') u.lang = 'bn-IN';
      else u.lang = 'en-US';
      synth.speak(u);
    }
  };

  const quickSymptoms = [
    { label: "Chest pain", text: "I have pain in chest.", lang: 'en' },
    { label: "Dizziness", text: "I feel very dizzy.", lang: 'en' },
    { label: "चक्कर आना", text: "मुझे बहुत चक्कर आ रहे हैं", lang: 'hi' },
    { label: "মাথা ঘোরা", text: "আমার মাথা ঘুরছে", lang: 'bn' },
  ];

  return (
    <div className="flex-1 flex flex-col justify-between h-[80vh] relative bg-slate-900 text-white rounded-[2rem] border border-slate-800 overflow-hidden shadow-2xl relative z-10">
      
      {/* HEADER SECTION */}
      <div className="bg-slate-900 border-b border-slate-800 text-white px-4 py-3 flex justify-between items-center shadow-sm">
        <div className="flex items-center space-x-2">
          <div className="w-10 h-10 rounded-full bg-teal-500/20 border border-teal-500/30 flex items-center justify-center animate-pulse">
            <Bot className="w-5.5 h-5.5 text-teal-300" />
          </div>
          <div>
            <h3 className="text-sm font-bold tracking-tight">AI Sathi Consulting</h3>
            <div className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-ping" />
              <span className="text-[10px] text-slate-350 font-medium">Ready in English, हिंदी, বাংলা</span>
            </div>
          </div>
        </div>

        {/* Localized selections */}
        <div className="flex rounded-xl border border-slate-800 overflow-hidden text-[10px] bg-slate-950 font-bold">
          <button
            onClick={() => setSelectedLang('en')}
            className={`px-3 py-1 font-bold transition-all cursor-pointer ${selectedLang === 'en' ? 'bg-teal-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
          >
            EN
          </button>
          <button
            onClick={() => setSelectedLang('hi')}
            className={`px-3 py-1 font-bold transition-all cursor-pointer ${selectedLang === 'hi' ? 'bg-teal-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
          >
            हिंदी
          </button>
          <button
            onClick={() => setSelectedLang('bn')}
            className={`px-3 py-1 font-bold transition-all cursor-pointer ${selectedLang === 'bn' ? 'bg-teal-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
          >
            বাংলা
          </button>
        </div>
      </div>

      {/* CHAT LOGS AND CARDS AREA */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-900/50">
        {messages.map((m, index) => (
          <div key={m.id} className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}>
            <div className="flex items-center gap-1.5 text-[10px] text-slate-400 mb-1 px-1">
              {m.sender === 'ai' ? <Bot className="w-3 h-3 text-teal-500" /> : <User className="w-3 h-3 text-slate-450" />}
              <span>{m.sender === 'ai' ? 'HealthSathi AI' : 'Savitri Devi'}</span>
              <span>•</span>
              <span>{m.timestamp}</span>
            </div>

            {/* Bubble layout */}
            <div className={`max-w-[85%] rounded-2xl p-3 shadow-md relative ${
              m.sender === 'user'
                ? 'bg-gradient-to-r from-teal-500 to-teal-600 text-white rounded-tr-none text-xs font-semibold'
                : 'bg-slate-800 border border-slate-800 text-slate-100 rounded-tl-none font-sans text-xs'
            }`}>
              <p className="leading-relaxed whitespace-pre-line">{m.text}</p>
              
              {m.sender === 'ai' && (
                <button
                  onClick={() => speakResponse(m.text)}
                  className="absolute bottom-1 right-2 w-5 h-5 flex items-center justify-center text-slate-400 hover:text-teal-400 rounded-full transition-colors bg-slate-900 border border-slate-850 cursor-pointer"
                  title="Speak message aloud"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* RISK DIAGNOSIS COMPREHENSIVE CARD (IF ATTACHED) */}
            {m.sender === 'ai' && m.diagnosis && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`mt-2 w-full max-w-[85%] border rounded-2xl p-3.5 space-y-3 shadow-lg ${
                  m.severity === 'critical'
                    ? 'bg-rose-950/45 border-rose-500/30'
                    : m.severity === 'high'
                    ? 'bg-amber-955/45 border-amber-500/30 bg-amber-950/45'
                    : 'bg-emerald-950/45 border-emerald-500/30'
                }`}
              >
                {/* Visual Risk header */}
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <div className="flex items-center space-x-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${
                      m.severity === 'critical' ? 'bg-rose-500 animate-ping' : m.severity === 'high' ? 'bg-amber-500 animate-pulse' : 'bg-green-500'
                    }`} />
                    <span className={`text-[10px] font-bold uppercase tracking-wider ${
                      m.severity === 'critical' ? 'text-rose-400' : m.severity === 'high' ? 'text-amber-400' : 'text-green-400'
                    }`}>
                      {m.severity} Risk Warning
                    </span>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full text-white ${
                    m.severity === 'critical' ? 'bg-rose-500/20' : m.severity === 'high' ? 'bg-amber-500/20' : 'bg-teal-500/20'
                  }`}>
                    {m.diagnosis.doctorSpecialty}
                  </span>
                </div>

                {/* Patient Diagnosis insights */}
                <div className="space-y-1 bg-slate-900/40 p-2.5 rounded-xl border border-white/5 shadow-sm">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Concern Identified</span>
                  <p className="text-xs font-bold text-slate-100 leading-normal">{m.diagnosis.possibleCause}</p>
                </div>

                {/* Emergency instruction */}
                <div className="space-y-1 bg-slate-900/40 p-2.5 rounded-xl border border-white/5 shadow-sm">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Clinical Action Plan</span>
                  <p className="text-xs font-medium text-slate-250 leading-normal flex items-start gap-1">
                    <AlertTriangle className={`w-3.5 h-3.5 shrink-0 relative top-0.5 ${
                      m.severity === 'critical' ? 'text-rose-400' : 'text-amber-450 text-amber-400'
                    }`} />
                    {m.diagnosis.actionRequired}
                  </p>
                </div>

                {/* Suggested follow-up questions */}
                {m.suggestions && m.suggestions.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest pl-1 block">Help AI Refine Diagnosis:</span>
                    <div className="space-y-1">
                      {m.suggestions.slice(0, 2).map((s, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleSendMessage(s)}
                          className="w-full text-left text-[10px] font-bold text-slate-350 bg-slate-900/60 hover:bg-slate-800 border border-slate-800/80 hover:border-teal-500 p-2 rounded-lg flex items-center justify-between transition-all group shadow-sm cursor-pointer"
                        >
                          <span>{s}</span>
                          <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-teal-400" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {m.sender === 'ai' && m.hospitals && m.hospitals.length > 0 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mt-2 w-full max-w-[85%] border border-slate-800 rounded-2xl bg-slate-950 p-4 space-y-3 shadow-lg"
              >
                <div className="flex items-center space-x-2 border-b border-slate-800 pb-2">
                  <div className="w-6 h-6 rounded-full bg-teal-500/20 border border-teal-500/30 flex items-center justify-center">
                    <MapPin className="w-3.5 h-3.5 text-teal-300 animate-pulse" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-teal-300">
                    {selectedLang === 'hi' ? 'आसपास के आपातकालीन अस्पताल' : selectedLang === 'bn' ? 'নিকটবর্তী জরুরি হাসপাতাল সমূহ' : 'Nearby Emergency Hospitals'}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {m.hospitals.map((h, hIdx) => (
                    <div key={hIdx} className="bg-slate-900 border border-slate-800/80 p-3 rounded-xl flex flex-col justify-between space-y-2.5 hover:border-slate-700/80 transition-all">
                      <div className="flex items-start justify-between gap-1.5">
                        <div className="space-y-0.5">
                          <h4 className="text-xs font-bold text-slate-100">{h.name}</h4>
                          <p className="text-[10px] text-slate-400 font-medium leading-relaxed">{h.address}</p>
                        </div>
                        <span className="shrink-0 px-2 py-0.5 rounded-full bg-teal-500/15 border border-teal-500/20 text-[9px] font-bold text-teal-300">
                          {h.distance}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-0.5">
                        <a
                          href={`tel:${h.phone}`}
                          onClick={(e) => {
                            e.preventDefault();
                            alert(`Simulating phone link dialer connection to ${h.name} emergency reception at: ${h.phone}`);
                          }}
                          className="flex items-center justify-center gap-1.5 py-1.5 bg-teal-650 hover:bg-teal-600 bg-teal-600 hover:bg-teal-500 text-white font-bold rounded-lg text-[10px] transition-colors cursor-pointer text-center"
                        >
                          <Phone className="w-3 h-3" />
                          <span>{selectedLang === 'hi' ? 'कॉल करें' : selectedLang === 'bn' ? 'কল করুন' : 'Call Booth'}</span>
                        </a>

                        <a
                          href={h.mapsLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-center gap-1.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-755 font-bold rounded-lg text-[10px] transition-all cursor-pointer text-center"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span>{selectedLang === 'hi' ? 'लोकेशन' : selectedLang === 'bn' ? 'ম্যাপ দেখুন' : 'View Location'}</span>
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        ))}

        {/* AI typing state indicator */}
        {isThinking && (
          <div className="flex flex-col items-start">
            <span className="text-[10px] text-slate-450 mb-1 px-1">Sathi Assistant Analyst</span>
            <div className="bg-slate-900 border border-slate-800 rounded-2xl rounded-tl-none p-4 flex items-center space-x-3 shadow-md">
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-teal-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                <div className="w-2 h-2 bg-teal-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
                <div className="w-2 h-2 bg-teal-300 rounded-full animate-bounce" />
              </div>
              <span className="text-xs font-bold text-slate-350">Sathi standard diagnosis pending...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* QUICK SUGGESTIONS BUBBLES */}
      <div className="px-4 py-2 bg-slate-950 border-t border-slate-850/60 overflow-x-auto flex space-x-1.5 scrollbar-thin">
        {quickSymptoms.map((qs, i) => (
          <button
            key={i}
            onClick={() => {
              setSelectedLang(qs.lang as 'en' | 'hi' | 'bn');
              handleSendMessage(qs.text);
            }}
            className="shrink-0 px-3 py-1 bg-slate-900 hover:bg-teal-950 border border-slate-800 hover:border-teal-700 rounded-full text-xs font-semibold text-slate-300 hover:text-teal-450 transition-colors cursor-pointer"
          >
            {qs.label}
          </button>
        ))}
      </div>

      {/* MOCK SPEECH PROGRESS OVERLAY */}
      <AnimatePresence>
        {isRecording && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-slate-950/95 flex flex-col items-center justify-center space-y-6 z-40 text-white"
          >
            <div className="text-center space-y-2">
              <span className="text-xs font-bold text-amber-500 tracking-widest uppercase">HealthSathi Voice Assistant</span>
              <h4 className="text-lg font-bold">Listening Local Dialect...</h4>
              <p className="text-xs text-slate-400">Speak now as you would to a home doctor.</p>
            </div>

            {/* Simulated sound waveform */}
            <div className="flex items-center justify-center space-x-2.5 h-16">
              {[0, 1, 2, 3, 4, 1, 2, 3, 4, 1, 0].map((h, i) => (
                <motion.div
                  key={i}
                  animate={{ height: isRecording ? [16, 48, 16] : 16 }}
                  transition={{ repeat: Infinity, duration: 1 + i * 0.1, ease: 'easeInOut' }}
                  className="w-1.5 h-12 bg-gradient-to-t from-teal-400 to-blue-500 rounded-full"
                />
              ))}
            </div>

            <button
              onClick={() => setIsRecording(false)}
              className="px-6 py-2.5 bg-rose-600 text-xs font-bold rounded-full hover:bg-rose-500 shadow border border-rose-450 cursor-pointer"
            >
              Cancel Listening
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* TYPING INPUT FIELD CONSOLE */}
      <div className="p-3 bg-slate-950 border-t border-slate-850 flex items-center space-x-2">
        {/* Mock speech mic button */}
        <button
          onClick={simulateSpeechMock}
          className="w-12 h-12 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white flex items-center justify-center shadow-md shadow-amber-500/10 cursor-pointer shrink-0 transition-transform hover:scale-105 active:scale-95 border border-amber-600/30"
          title="Press to talk (Simulator)"
        >
          <Mic className="w-5.5 h-5.5" />
        </button>

        <input
          type="text"
          value={inputMsg}
          onChange={(e) => setInputMsg(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') handleSendMessage(inputMsg); }}
          placeholder={
            selectedLang === 'hi' 
              ? "अपनी बीमारी के लक्षण यहाँ लिखें..." 
              : selectedLang === 'bn' 
              ? "আপনার শারীরিক অসুস্থতা এখানে লিখুন..." 
              : "Describe symptoms e.g., 'crushing chest pain'..."
          }
          className="flex-1 bg-slate-900 border border-slate-800 rounded-2xl px-4 py-3 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-teal-500 max-h-12 text-white placeholder-slate-400"
        />

        <button
          onClick={() => handleSendMessage(inputMsg)}
          disabled={!inputMsg.trim()}
          className="w-12 h-12 rounded-2xl bg-teal-600 text-white flex items-center justify-center shrink-0 shadow shadow-teal-600/10 hover:bg-teal-700 disabled:bg-slate-900 disabled:text-slate-550 disabled:border-slate-800/80 border border-teal-500/20 cursor-pointer transition-colors"
        >
          <Send className="w-5 h-5" />
        </button>
      </div>

    </div>
  );
}
