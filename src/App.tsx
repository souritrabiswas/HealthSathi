import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Bot, Calendar, Sparkles, ShieldCheck, Bell, LogOut, Settings, UserCheck, ShieldAlert, Cpu, Accessibility, ShieldX, Home, Activity, TrendingUp } from 'lucide-react';

// Core imports
import { UserRole, Medicine, AlertLog, AccessibilityConfig } from './types';
import { INITIAL_PATIENT, INITIAL_MEDICINES, INITIAL_ALERTS } from './data/mockData';

// Component imports
import SplashAndOnboarding from './components/SplashAndOnboarding';
import AccessibilityControls from './components/AccessibilityControls';
import SymptomChecker from './components/SymptomChecker';
import MedicineScheduler from './components/MedicineScheduler';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import EmergencySOS from './components/EmergencySOS';
import FamilyDashboard from './components/FamilyDashboard';
import VoiceAssistantPanel from './components/VoiceAssistantPanel';
import TechStackVisualization from './components/TechStackVisualization';
import DiseaseMonitor from './components/DiseaseMonitor';

export default function App() {
  // Funnel: splash/onboarding login vs logged-in
  const [sessionCompleted, setSessionCompleted] = useState(false);
  const [currentUserRole, setCurrentUserRole] = useState<UserRole>('elderly');

  // Shared state logs
  const [medicines, setMedicines] = useState<Medicine[]>(INITIAL_MEDICINES);
  const [alerts, setAlerts] = useState<AlertLog[]>(INITIAL_ALERTS);

  // Active navigation tabs
  const [activePatientTab, setActivePatientTab] = useState<'home' | 'symptoms' | 'pill-schedule' | 'analytics' | 'sos' | 'health-monitor'>('home');
  const [activeFamilyTab, setActiveFamilyTab] = useState<'supervision' | 'charts' | 'infrastructure'>('supervision');

  // Accessibility configuration
  const [accessConfig, setAccessConfig] = useState<AccessibilityConfig>({
    fontSizeLevel: 'normal',
    highContrast: false,
    voiceGuide: false,
    vibrationFeedback: true
  });

  // Keep a banner alerts indicator trigger if anything goes critical
  const [bannerAlert, setBannerAlert] = useState<string | null>(null);

  // Listen to emergency state updates
  useEffect(() => {
    const activeSos = alerts.some(al => al.type === 'emergency' && !al.resolved);
    if (activeSos) {
      setBannerAlert("CRITICAL ALERT: Emergency beacon is broadcasting. Caretaker notified.");
    } else {
      setBannerAlert(null);
    }
  }, [alerts]);

  const handleLoginComplete = (role: UserRole) => {
    setCurrentUserRole(role);
    setSessionCompleted(true);
    
    // Announce login
    setTimeout(() => {
      if (accessConfig.voiceGuide) {
        const text = role === 'elderly' 
          ? "Welcome back Savitri Devi. Your health score is stable at 88 percent. Rest well." 
          : "Family caretaker supervision panel active. Ready to monitor Savitri Devi's logs.";
        window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
      }
    }, 400);
  };

  const logoutAndReset = () => {
    setSessionCompleted(false);
    setActivePatientTab('home');
    setActiveFamilyTab('supervision');
    setMedicines(INITIAL_MEDICINES);
    setAlerts(INITIAL_ALERTS);
    window.speechSynthesis?.cancel();
  };

  const handleNewAlert = (alert: AlertLog) => {
    setAlerts(prev => [alert, ...prev]);
  };

  const handleClearSos = () => {
    // Resolve any active emergency alert
    const resolved = alerts.map(al => {
      if (al.type === 'emergency' && !al.resolved) {
        return { ...al, resolved: true, resolvedAt: new Date().toISOString() };
      }
      return al;
    });
    setAlerts(resolved);
  };

  // Switch font size css helper
  const getFontSizeClass = () => {
    if (accessConfig.fontSizeLevel === 'large') return 'text-lg';
    if (accessConfig.fontSizeLevel === 'extra-large') return 'text-xl';
    return 'text-sm';
  };

  const getHeadingSizeClass = () => {
    if (accessConfig.fontSizeLevel === 'large') return 'text-2xl';
    if (accessConfig.fontSizeLevel === 'extra-large') return 'text-3xl';
    return 'text-xl';
  };

  return (
    <div className={`w-full min-h-screen font-sans transition-colors duration-300 ${
      accessConfig.highContrast 
        ? 'bg-[#121212] text-white' 
        : 'bg-[#F1F5F9] text-slate-800'
    }`}>
      
      {/* PHONE SIMULATION wrapper block layout */}
      <div className={`w-full max-w-md mx-auto min-h-screen flex flex-col justify-between shadow-2xl relative border-x transition-colors duration-300 overflow-hidden ${
        accessConfig.highContrast
          ? 'bg-[#141414] border-[#333333] text-amber-400'
          : 'bg-[#fafbfe]/90 backdrop-blur-md border-[#eceff5]'
      }`}>

        {/* Background Decorative Glows */}
        {!accessConfig.highContrast && (
          <>
            <div className="absolute top-[-80px] left-[-80px] w-[260px] h-[260px] bg-blue-100 rounded-full blur-[80px] opacity-60 pointer-events-none z-0" />
            <div className="absolute bottom-[-80px] right-[-80px] w-[260px] h-[260px] bg-teal-100 rounded-full blur-[80px] opacity-60 pointer-events-none z-0" />
          </>
        )}

        <AnimatePresence mode="wait">
          {!sessionCompleted ? (
            /* FUNNEL 1: INTRO SPLASH & LOGIN SELECTORS */
            <SplashAndOnboarding onComplete={handleLoginComplete} />
          ) : (
            /* FUNNEL 2: MAIN COMPLIANT FULL-STACK INTERFACES */
            <motion.div
              key="main-applet"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex-1 flex flex-col justify-between min-h-screen"
            >
              
              {/* COMPLEX HEADER WITH ACTION TO swap roles easily */}
              <div className={`px-4 py-3.5 border-b shadow-sm flex justify-between items-center ${
                accessConfig.highContrast
                  ? 'bg-black border-[#333333]'
                  : 'bg-white border-[#f1f5f9]'
              }`}>
                <div className="flex items-center space-x-2">
                  <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-teal-500 to-blue-600 flex items-center justify-center shadow shadow-teal-500/15">
                    <Heart className="w-5.5 h-5.5 text-white animate-pulse" />
                  </div>
                  <div>
                    <span className="text-[9px] uppercase font-bold tracking-wider text-slate-400 block leading-none">HealthSathi</span>
                    <button
                      onClick={() => {
                        const nextRole: UserRole = currentUserRole === 'elderly' ? 'family' : 'elderly';
                        setCurrentUserRole(nextRole);
                      }}
                      className="text-xs font-black tracking-tight text-slate-800 hover:text-teal-600 flex items-center gap-1 cursor-pointer"
                      title="Click to quickly switch roles in demo"
                    >
                      {currentUserRole === 'elderly' ? '👵 Savitri Devi' : '👦 Rahul Saha (Son)'}
                      <span className="text-[9px] bg-slate-100 hover:bg-slate-200 text-slate-500 px-1.5 py-0.5 rounded uppercase font-bold border border-slate-200/50">Switch</span>
                    </button>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  {/* Accessibility indicator indicator */}
                  <div className="w-7 h-7 rounded-lg bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-700 font-bold text-xs" title="Senior mode active">
                    <Accessibility className="w-4 h-4 text-teal-600" />
                  </div>

                  <button
                    onClick={logoutAndReset}
                    className="w-8 h-8 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 flex items-center justify-center transition-colors border border-rose-100 cursor-pointer"
                    title="Exit and reset demo state"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* DYNAMIC EMERGENCY GLOW BANNER */}
              {bannerAlert && (
                <div className="bg-rose-600 text-white text-[11px] font-bold px-4 py-2 flex items-center justify-between shadow-inner animate-pulse">
                  <span>{bannerAlert}</span>
                  <button 
                    onClick={handleClearSos} 
                    className="bg-rose-900 border border-rose-500 hover:bg-rose-800 px-2 py-0.5 rounded text-[10px] uppercase cursor-pointer"
                  >
                    Resolve
                  </button>
                </div>
              )}

              {/* MAIN INTERACTIVE PAGE VIEWPORTS CONTAINER */}
              <div className="flex-1 p-4 space-y-4 pb-24 overflow-y-auto">
                <AccessibilityControls config={accessConfig} onChange={(cfg) => setAccessConfig(cfg)} />

                {/* ROLE BRANCH 1: ELDERLY PARENT WORKSPACE */}
                {currentUserRole === 'elderly' ? (
                  <>
                    {activePatientTab === 'home' && (
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                        
                        {/* PERSONALIZED greeting card */}
                        <div className="space-y-1">
                          <h2 className={`${getHeadingSizeClass()} font-extrabold tracking-tight`}>
                            Pranam, <span className="text-teal-600">Savitri Devi</span>
                          </h2>
                          <p className="text-xs text-slate-500 leading-normal font-semibold">
                            Today is Sunday, May 24, 2026. Follow your wellness triggers.
                          </p>
                        </div>

                        {/* TODAY STATE CARD: MEDICATION INTAKE TRACKER METRICS  */}
                        <div className="grid grid-cols-2 gap-3 relative z-10">
                          <div className="bg-white/85 backdrop-blur-md border border-white/50 rounded-[2rem] p-5 flex flex-col justify-between shadow-sm relative overflow-hidden">
                            {/* Decorative badge glow */}
                            <div className="absolute -top-6 -right-6 w-16 h-16 bg-teal-100/30 rounded-full blur-md" />
                            <div>
                              <span className="text-[10px] uppercase font-bold text-slate-400">Pill Adherence</span>
                              <h3 className="text-3xl font-extrabold text-teal-600 pt-0.5 font-display">
                                {Math.round((medicines.filter(m => m.taken).length / medicines.length) * 100)}%
                              </h3>
                            </div>
                            <p className="text-[10px] text-slate-500 pt-2 font-semibold">Compliance stable</p>
                          </div>

                          <div className="bg-white/85 backdrop-blur-md border border-white/50 rounded-[2rem] p-5 flex flex-col justify-between shadow-sm relative overflow-hidden">
                            <div>
                              <span className="text-[10px] uppercase font-bold text-slate-400">Emergency Status</span>
                              <h3 className="text-lg font-bold text-green-600 pt-1.5 flex items-center gap-1 leading-none font-display">
                                <ShieldCheck className="w-5 h-5 text-green-500" /> SAFE
                              </h3>
                            </div>
                            <p className="text-[10px] text-slate-500 pt-2 font-semibold">Rahul active on call</p>
                          </div>
                        </div>

                        {/* QUICK SYMPTOMS ACTION COMPILER TRIGGER */}
                        <div className="bg-gradient-to-tr from-teal-500/10 to-emerald-500/5 backdrop-blur border border-teal-500/20 rounded-[2rem] p-5 flex items-center justify-between relative overflow-hidden z-10">
                          <div className="space-y-1 max-w-[210px]">
                            <h4 className="text-sm font-extrabold text-teal-950 flex items-center gap-1 font-display">
                              <Sparkles className="w-4 h-4 text-teal-600 animate-pulse" /> Emergency Symptom Checker
                            </h4>
                            <p className="text-[11px] text-slate-550 leading-normal font-semibold">
                              Feeling chest pain, vertigo, or coughing? Talk to your AI Doctor companion right now.
                            </p>
                          </div>
                          <button
                            onClick={() => setActivePatientTab('symptoms')}
                            className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4.5 py-3 rounded-2xl flex items-center gap-1 shadow-md cursor-pointer transition-transform active:scale-95 shrink-0"
                          >
                            Ask AI
                          </button>
                        </div>

                        {/* TODAY MEDICINES TIMELINE SNIPPET */}
                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <h4 className="text-xs font-extrabold uppercase tracking-widest text-slate-400">Medication Timelines</h4>
                            <button onClick={() => setActivePatientTab('pill-schedule')} className="text-xs font-bold text-teal-600 hover:underline">
                              See All {medicines.length} Pills
                            </button>
                          </div>
                          <MedicineScheduler medicines={medicines} onUpdateMedicines={(m) => setMedicines(m)} accessConfig={accessConfig} />
                        </div>

                        {/* DEVELOPER SHOWCASES INSTRUCTION BLOCK FOR JUDGES */}
                        <div className="bg-indigo-50 border border-indigo-100 rounded-3xl p-4 space-y-2">
                          <h5 className="text-xs font-extrabold text-indigo-950 flex items-center gap-1">
                            <Cpu className="w-4.5 h-4.5 text-indigo-600 animate-spin" /> Hackathon Judge Quick Tip
                          </h5>
                          <p className="text-[11px] text-indigo-900 leading-normal font-medium">
                            To simulate a health deterioration risk, click **Miss** on any pill to trigger a missed dose, then open the **AI Health Risk** tab or **Caretaker Son view** to see our Gemini engine analyze it in real time!
                          </p>
                        </div>

                      </motion.div>
                    )}

                    {activePatientTab === 'symptoms' && (
                      <SymptomChecker accessConfig={accessConfig} />
                    )}

                    {activePatientTab === 'pill-schedule' && (
                      <div className="space-y-4">
                        <div className="space-y-1">
                          <h3 className={`${getHeadingSizeClass()} font-extrabold tracking-tight`}>Pill Calendar Dashboard</h3>
                          <p className="text-xs text-slate-500 leading-normal font-semibold">Track daily capsules and execute optical scanner scans.</p>
                        </div>
                        <MedicineScheduler medicines={medicines} onUpdateMedicines={(m) => setMedicines(m)} accessConfig={accessConfig} />
                      </div>
                    )}

                    {activePatientTab === 'analytics' && (
                      <div className="space-y-4">
                        <div className="space-y-1">
                          <h3 className={`${getHeadingSizeClass()} font-extrabold tracking-tight`}>Health Risk & Metrics</h3>
                          <p className="text-xs text-slate-500 leading-normal font-semibold">Integrates standard daily physiological readouts and predictive analytics.</p>
                        </div>
                        <AnalyticsDashboard medicines={medicines} />
                      </div>
                    )}

                    {activePatientTab === 'health-monitor' && (
                      <div className="space-y-4">
                        <DiseaseMonitor 
                          accessConfig={accessConfig} 
                          onNewAlert={handleNewAlert} 
                        />
                      </div>
                    )}

                    {activePatientTab === 'sos' && (
                      <div className="space-y-4">
                        <div className="space-y-1">
                          <h3 className={`${getHeadingSizeClass()} font-extrabold tracking-tight`}>Safety SOS Console</h3>
                          <p className="text-xs text-slate-500 leading-normal font-semibold">Tap to dispatch medical sirens and location coordinates.</p>
                        </div>
                        <EmergencySOS onTriggerAlert={handleNewAlert} accessConfig={accessConfig} />
                      </div>
                    )}

                    {/* FLOATING VOICE ASSISTANT MIC NODE */}
                    <VoiceAssistantPanel
                      currentLang={accessConfig.voiceGuide ? 'hi' : 'en'}
                      accessConfig={accessConfig}
                      onExecuteCommand={(actionText) => {
                        console.log("Speech triggered actions parsed:", actionText);
                        const clean = actionText.toLowerCase();
                        if (clean.includes("medicine") || clean.includes("take") || clean.includes("दवा") || clean.includes("ওষুধ")) {
                          setActivePatientTab('pill-schedule');
                        } else if (clean.includes("son") || clean.includes("rahul") || clean.includes("बेटा") || clean.includes("আমার ছেলে")) {
                          setActivePatientTab('sos');
                        } else if (clean.includes("dizzy") || clean.includes("weak") || clean.includes("चक्कर") || clean.includes("মাথা")) {
                          setActivePatientTab('symptoms');
                        } else if (clean.includes("report") || clean.includes("स्वास्थ्य") || clean.includes("রিপোর্ট")) {
                          setActivePatientTab('analytics');
                        } else if (clean.includes("monitor") || clean.includes("sugar") || clean.includes("pressure") || clean.includes("dialysis") || clean.includes("vitals")) {
                          setActivePatientTab('health-monitor');
                        }
                      }}
                    />
                  </>
                ) : (
                  /* ROLE BRANCH 2: FAMILY MEMBER CARETAKER WORKSPACE (Rahul's Supervision logs) */
                  <>
                    {activeFamilyTab === 'supervision' && (
                      <FamilyDashboard medicines={medicines} alerts={alerts} onClearSos={handleClearSos} />
                    )}

                    {activeFamilyTab === 'charts' && (
                      <div className="space-y-4">
                        <div className="space-y-1">
                          <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">Savitri Devi Health Graphs</h3>
                          <p className="text-xs text-slate-400">Weekly physiological readouts and BP timeline grids.</p>
                        </div>
                        <AnalyticsDashboard medicines={medicines} />
                      </div>
                    )}

                    {activeFamilyTab === 'infrastructure' && (
                      <div className="space-y-4">
                        <div className="space-y-1">
                          <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">Google Hackathon Architecture</h3>
                          <p className="text-xs text-slate-400">Details our technical services, databases, and microprocessing modules.</p>
                        </div>
                        <TechStackVisualization />
                      </div>
                    )}
                  </>
                )}

              </div>

              {/* PERSISTENT ACCESSIBLE BOTTOM NAVIGATION TABS */}
              <div className={`fixed bottom-4 inset-x-4 max-w-[390px] mx-auto h-16 rounded-[1.5rem] border flex justify-around items-center z-30 transition-colors duration-300 shadow-xl ${
                accessConfig.highContrast
                  ? 'fixed bottom-0 inset-x-0 max-w-md rounded-none border-t border-b-0 bg-black border-[#333333]'
                  : 'bg-white/85 backdrop-blur-md border-slate-200/60'
              }`}>
                {currentUserRole === 'elderly' ? (
                  /* PATIENT TABS NAVIGATION DOCK */
                  <>
                    <button
                      onClick={() => setActivePatientTab('home')}
                      className={`flex flex-col items-center justify-center w-12 h-full transition-colors cursor-pointer ${
                        activePatientTab === 'home' ? 'text-teal-600' : 'text-slate-400 hover:text-slate-600'
                      }`}
                    >
                      <Home className="w-5 h-5" />
                      <span className="text-[9px] font-bold mt-1">Sathi</span>
                    </button>

                    <button
                      onClick={() => setActivePatientTab('symptoms')}
                      className={`flex flex-col items-center justify-center w-12 h-full transition-colors cursor-pointer ${
                        activePatientTab === 'symptoms' ? 'text-teal-600' : 'text-slate-400 hover:text-slate-600'
                      }`}
                    >
                      <Bot className="w-5 h-5 animate-pulse" />
                      <span className="text-[9px] font-bold mt-1">Ask Sathi</span>
                    </button>

                    <button
                      onClick={() => setActivePatientTab('pill-schedule')}
                      className={`flex flex-col items-center justify-center w-12 h-full transition-colors cursor-pointer ${
                        activePatientTab === 'pill-schedule' ? 'text-teal-600' : 'text-slate-400 hover:text-slate-600'
                      }`}
                    >
                      <Calendar className="w-5 h-5" />
                      <span className="text-[9px] font-bold mt-1">Pill Log</span>
                    </button>

                    <button
                      onClick={() => setActivePatientTab('health-monitor')}
                      className={`flex flex-col items-center justify-center w-12 h-full transition-colors cursor-pointer ${
                        activePatientTab === 'health-monitor' ? 'text-teal-600' : 'text-slate-400 hover:text-slate-600'
                      }`}
                    >
                      <Activity className="w-5 h-5 animate-pulse" />
                      <span className="text-[9px] font-bold mt-1">Monitor</span>
                    </button>

                    <button
                      onClick={() => setActivePatientTab('analytics')}
                      className={`flex flex-col items-center justify-center w-12 h-full transition-colors cursor-pointer ${
                        activePatientTab === 'analytics' ? 'text-teal-600' : 'text-slate-400 hover:text-slate-600'
                      }`}
                    >
                      <TrendingUp className="w-5 h-5" />
                      <span className="text-[9px] font-bold mt-1">AI Report</span>
                    </button>

                    <button
                      onClick={() => setActivePatientTab('sos')}
                      className={`flex flex-col items-center justify-center w-12 h-full transition-colors cursor-pointer ${
                        activePatientTab === 'sos' ? 'text-rose-600 font-bold' : 'text-slate-400 hover:text-rose-500'
                      }`}
                    >
                      <ShieldAlert className="w-5.5 h-5.5" />
                      <span className="text-[9px] font-bold mt-1 uppercase text-rose-500">SOS</span>
                    </button>
                  </>
                ) : (
                  /* CARETAKER SON FAMILY TABS NAVIGATION DOCK */
                  <>
                    <button
                      onClick={() => setActiveFamilyTab('supervision')}
                      className={`flex flex-col items-center justify-center w-24 h-full transition-colors cursor-pointer ${
                        activeFamilyTab === 'supervision' ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'
                      }`}
                    >
                      <UserCheck className="w-5 h-5" />
                      <span className="text-[9px] font-bold mt-1">Supervision</span>
                    </button>

                    <button
                      onClick={() => setActiveFamilyTab('charts')}
                      className={`flex flex-col items-center justify-center w-24 h-full transition-colors cursor-pointer ${
                        activeFamilyTab === 'charts' ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'
                      }`}
                    >
                      <Activity className="w-5 h-5" />
                      <span className="text-[9px] font-bold mt-1">Vitals Log</span>
                    </button>

                    <button
                      onClick={() => setActiveFamilyTab('infrastructure')}
                      className={`flex flex-col items-center justify-center w-24 h-full transition-colors cursor-pointer ${
                        activeFamilyTab === 'infrastructure' ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'
                      }`}
                    >
                      <Cpu className="w-5 h-5" />
                      <span className="text-[9px] font-bold mt-1">System Tech</span>
                    </button>
                  </>
                )}
              </div>

            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
