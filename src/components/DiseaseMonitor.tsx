import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Activity, Sliders, ClipboardList, Heart, Flame, AlertTriangle, 
  ShieldCheck, ShieldAlert, Volume2, Sparkles, Clock, RefreshCw, 
  Phone, Trash2, Plus, Check, Droplet, Thermometer, TrendingUp, 
  ChevronRight, Mic, Play, Settings, Save, Bell, UserCheck
} from 'lucide-react';
import { AccessibilityConfig, HospitalInfo } from '../types';

interface DiseaseMonitorProps {
  accessConfig: AccessibilityConfig;
  onNewAlert: (alert: { id: string; timestamp: string; type: 'emergency' | 'warning' | 'info'; message: string; resolved: boolean }) => void;
  onUpdateHealthScore?: (score: number) => void;
}

interface DiseaseTemplate {
  id: string;
  name: string;
  desc: string;
  icon: string;
  color: string;
  bgColor: string;
  borderColor: string;
  textColor: string;
  vitals: string[];
}

export default function DiseaseMonitor({ accessConfig, onNewAlert, onUpdateHealthScore }: DiseaseMonitorProps) {
  // Preconfigured diseases templates
  const diseaseTemplates: DiseaseTemplate[] = [
    {
      id: 'dialysis',
      name: 'Dialysis & Kidney',
      desc: 'Track fluid restriction, pre/post weights, and thrice-daily BP logs.',
      icon: '🌊',
      color: 'bg-blue-500',
      bgColor: 'from-blue-500/10 to-blue-600/5',
      borderColor: 'border-blue-500/20 hover:border-blue-500/40',
      textColor: 'text-blue-400',
      vitals: ['BP', 'Fluid Intake', 'Body Weight', 'Fistula check']
    },
    {
      id: 'blood-pressure',
      name: 'Hypertension (BP)',
      desc: 'Record systolic/diastolic arterial pressures and receive pill reminders.',
      icon: '❤️',
      color: 'bg-rose-500',
      bgColor: 'from-rose-500/10 to-rose-600/5',
      borderColor: 'border-rose-500/20 hover:border-[#F43F5E]/40',
      textColor: 'text-rose-400',
      vitals: ['BP', 'Heart Rate', 'Salt Level']
    },
    {
      id: 'diabetes',
      name: 'Diabetes Care',
      desc: 'Log fasting and post-meal glucose readouts to guide insulin doses.',
      icon: '🩸',
      color: 'bg-emerald-500',
      bgColor: 'from-emerald-500/10 to-emerald-600/5',
      borderColor: 'border-emerald-500/20 hover:border-emerald-500/40',
      textColor: 'text-emerald-450',
      vitals: ['Blood Glucose', 'Carb intake', 'Activity Steps']
    },
    {
      id: 'oxygen-lung',
      name: 'Oxygen / COPD',
      desc: 'Monitor blood oxygen saturation (SpO2%) and breathing rate.',
      icon: '🫁',
      color: 'bg-cyan-500',
      bgColor: 'from-cyan-500/10 to-cyan-600/5',
      borderColor: 'border-cyan-500/20 hover:border-cyan-500/40',
      textColor: 'text-cyan-400',
      vitals: ['Oxygen Saturation', 'Breathing Rate', 'Pulse']
    },
    {
      id: 'fever-tracking',
      name: 'Infection & Fever',
      desc: 'Perform body temperature logging to manage paracetamol routines.',
      icon: '🌡️',
      color: 'bg-amber-500',
      bgColor: 'from-amber-500/10 to-amber-600/5',
      borderColor: 'border-amber-500/20 hover:border-amber-500/40',
      textColor: 'text-amber-450',
      vitals: ['Temperature', 'Chills level', 'Pain Rating']
    }
  ];

  // Active state handlers
  const [selectedDiseaseId, setSelectedDiseaseId] = useState<string>('dialysis');
  const [activeSegment, setActiveSegment] = useState<'track' | 'analytics' | 'thresholds'>('track');
  
  // 1. Reading inputs
  const [bpSystolic, setBpSystolic] = useState<number>(132);
  const [bpDiastolic, setBpDiastolic] = useState<number>(84);
  const [bloodGlucose, setBloodGlucose] = useState<number>(115);
  const [oxygenSat, setOxygenSat] = useState<number>(97);
  const [heartRate, setHeartRate] = useState<number>(76);
  const [temperature, setTemperature] = useState<number>(98.6);
  const [bodyWeight, setBodyWeight] = useState<number>(64.8);
  const [fluidIntake, setFluidIntake] = useState<number>(450); // ml
  const [painScale, setPainScale] = useState<number>(2); // 0 - 10
  
  // Symptoms states
  const [availableSymptoms, setAvailableSymptoms] = useState<string[]>([
    "Mild Headache", "Lightheadedness", "Swelling in ankles", 
    "Shortness of breath", "Muscle fatigue", "Mild cough"
  ]);
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  
  // Custom disease thresholds
  const [thresholds, setThresholds] = useState({
    bpSystolicMax: 140,
    bpSystolicMin: 100,
    sugarMax: 180,
    sugarMin: 70,
    oxygenMin: 94,
    fluidMax: 1200 // ml water
  });

  // Saved clinical history list for UI charts preview (mocking past logs)
  const [historyLogs, setHistoryLogs] = useState([
    { date: 'May 22', bps: 122, bpd: 78, sugar: 98, o2: 98, fluid: 800, weight: 64.2 },
    { date: 'May 23', bps: 128, bpd: 81, sugar: 145, o2: 97, fluid: 1100, weight: 64.5 },
    { date: 'May 24', bps: 135, bpd: 83, sugar: 160, o2: 96, fluid: 1320, weight: 64.7 },
    { date: 'May 25', bps: 130, bpd: 80, sugar: 110, o2: 98, fluid: 950, weight: 64.6 },
    { date: 'May 26', bps: 132, bpd: 84, sugar: 115, o2: 97, fluid: 450, weight: 64.8 },
  ]);

  // AI Decision Recommendation Output
  const [loadingDecision, setLoadingDecision] = useState(false);
  const [decisionOutput, setDecisionOutput] = useState<{
    recommendation: string;
    riskLevel: 'low' | 'medium' | 'high' | 'critical';
    reasoning: string;
    suggestedNextAction: string;
    healthScoreImpact: number;
    alertTriggered: boolean;
  } | null>({
    recommendation: "Maintain Current Schedule",
    riskLevel: "low",
    reasoning: "Your pre-dialysis arterial vitals, current weight fluctuations (+0.6 kg weekly), and post-meal glucose logs are comfortably normal. You are keeping hydrated within limits.",
    suggestedNextAction: "Record your pre-lunch weight and strictly watch additional tea intake to stay under your 1200 ml Nephrologist-defined fluid limit.",
    healthScoreImpact: 2,
    alertTriggered: false
  });

  // Vocal simulation state
  const [vocalStatus, setVocalStatus] = useState<string | null>(null);

  // Sync symptoms checkbox
  const toggleSymptom = (s: string) => {
    if (selectedSymptoms.includes(s)) {
      setSelectedSymptoms(prev => prev.filter(item => item !== s));
    } else {
      setSelectedSymptoms(prev => [...prev, s]);
    }
  };

  // Submit and fetch from backend endpoint
  const checkVitalsDecision = async () => {
    setLoadingDecision(true);
    try {
      const activeTemplate = diseaseTemplates.find(t => t.id === selectedDiseaseId);
      const readingsData = {
        systolic: bpSystolic,
        diastolic: bpDiastolic,
        bloodSugar: bloodGlucose,
        oxygenLevel: oxygenSat,
        heartRate: heartRate,
        temperature: temperature,
        weight: bodyWeight,
        fluidIntake: fluidIntake,
        painLevel: painScale
      };

      const res = await fetch('/api/gemini/disease-decision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          selectedDisease: activeTemplate?.name || selectedDiseaseId,
          readings: readingsData,
          thresholds: thresholds,
          symptoms: selectedSymptoms
        })
      });

      if (!res.ok) throw new Error("Decision endpoint failure.");

      const decision = await res.json();
      setDecisionOutput(decision);

      // Speak result if voice guide is on
      if (accessConfig.voiceGuide) {
        const speakText = `Health-Sathi recommendation: ${decision.recommendation}. Clinical reason: ${decision.reasoning}`;
        window.speechSynthesis?.cancel();
        window.speechSynthesis?.speak(new SpeechSynthesisUtterance(speakText));
      }

      // If alert triggered, notify family
      if (decision.alertTriggered) {
        const notificationMsg = `Urgent Vitals Alert for Savitri Devi: Checked under ${activeTemplate?.name}. Result: ${decision.recommendation}. Readings: ${bpSystolic}/${bpDiastolic} BP, ${fluidIntake} ml Fluids.`;
        onNewAlert({
          id: 'alert-' + Date.now(),
          timestamp: new Date().toISOString(),
          type: decision.riskLevel === 'critical' ? 'emergency' : 'warning',
          message: notificationMsg,
          resolved: false
        });
      }

      // Save to trend history
      const newHistory = {
        date: 'Today',
        bps: bpSystolic,
        bpd: bpDiastolic,
        sugar: bloodGlucose,
        o2: oxygenSat,
        fluid: fluidIntake,
        weight: bodyWeight
      };

      setHistoryLogs(prev => {
        // Keep last 5 entries, swap out 'Today' if already exists
        const cleaned = prev.filter(h => h.date !== 'Today');
        return [...cleaned, newHistory];
      });

    } catch (err) {
      console.error("Vitals decision fetching error:", err);
    } finally {
      setLoadingDecision(false);
    }
  };

  // Audio Speech Simulation to help elderly user verbalize vitals logging
  const runVoiceSimulation = () => {
    window.speechSynthesis?.cancel();
    setVocalStatus("Listening to your voice...");
    
    // Announce instruction
    if (accessConfig.voiceGuide) {
      const u = new SpeechSynthesisUtterance("Please speak your current readings or symptom details comfortably.");
      window.speechSynthesis.speak(u);
    }

    setTimeout(() => {
      // Simulate recognized speech text
      let simulatedStatement = "";
      if (selectedDiseaseId === 'dialysis') {
        simulatedStatement = `I had blood pressure of 145 over 92, drank a cup of warm tea of 250 ml, and my ankle is slightly swelling up.`;
        setBpSystolic(145);
        setBpDiastolic(92);
        setFluidIntake(prev => prev + 250);
        if (!selectedSymptoms.includes("Swelling in ankles")) {
          setSelectedSymptoms(prev => [...prev, "Swelling in ankles"]);
        }
      } else if (selectedDiseaseId === 'diabetes') {
        simulatedStatement = `Fasting glucose test done. It is 195 milligram and I feel a little headache.`;
        setBloodGlucose(195);
        if (!selectedSymptoms.includes("Mild Headache")) {
          setSelectedSymptoms(prev => [...prev, "Mild Headache"]);
        }
      } else {
        simulatedStatement = `My blood pressure is fine at 120, oxygen looks great at 98 percent, but feeling fatigued today.`;
        setBpSystolic(120);
        setOxygenSat(98);
        if (!selectedSymptoms.includes("Muscle fatigue")) {
          setSelectedSymptoms(prev => [...prev, "Muscle fatigue"]);
        }
      }

      setVocalStatus(`Understood: "${simulatedStatement}"`);
      
      // Auto compute after simulated speech intake
      setTimeout(() => {
        setVocalStatus(null);
        checkVitalsDecision();
      }, 1800);

    }, 2800);
  };

  // Save modified dynamic thresholds
  const handleSaveThresholds = () => {
    if (accessConfig.voiceGuide) {
      window.speechSynthesis?.speak(new SpeechSynthesisUtterance("Clinical safety bounds saved. The system will alert you instantly if any reading crosses these limits."));
    }
    alert("Vitals threshold bounds updated successfully!");
    setActiveSegment('track');
  };

  // Pre-load suitable symptoms based on Selected Disease template
  useEffect(() => {
    if (selectedDiseaseId === 'dialysis') {
      setAvailableSymptoms(["Shortness of breath", "Swelling in ankles", "Severe back pain", "Nausea", "Chest stiffness", "Fistula itching"]);
    } else if (selectedDiseaseId === 'blood-pressure') {
      setAvailableSymptoms(["Severe headache", "Vertigo/Dizziness", "Blurry vision", "Chest pain", "Nose bleeding", "Fatigue"]);
    } else if (selectedDiseaseId === 'diabetes') {
      setAvailableSymptoms(["Extreme thirst", "Frequent urination", "Headache", "Sweating", "Shakiness/Tremor", "Irritability"]);
    } else if (selectedDiseaseId === 'oxygen-lung') {
      setAvailableSymptoms(["Mild wheezing", "Chronic cough", "Breath tightness", "Feverish", "Phlegm color change"]);
    } else {
      setAvailableSymptoms(["Chills", "Heavy shivering", "Severe sweating", "Ankle aches", "Coughing", "Low Energy"]);
    }
    // Clear selection on change to avoid overlapping disease symptoms mismatch
    setSelectedSymptoms([]);
  }, [selectedDiseaseId]);

  // Color selection triggers
  const getRiskColor = (risk: string) => {
    if (risk === 'critical') return { bg: 'bg-rose-500/20 border-rose-500 text-rose-400', icon: '🔥' };
    if (risk === 'high') return { bg: 'bg-amber-500/20 border-amber-500 text-amber-300', icon: '⚠️' };
    if (risk === 'medium') return { bg: 'bg-blue-500/10 border-blue-400 text-blue-300', icon: '📊' };
    return { bg: 'bg-emerald-500/10 border-emerald-400 text-green-400', icon: '✅' };
  };

  return (
    <div id="disease-monitor-root" className="space-y-4">
      {/* SECTION HEADER CARDS */}
      <div className="space-y-1">
        <h3 className="text-xl font-black text-slate-800 tracking-tight flex items-center gap-1.5">
          <Activity className="w-5.5 h-5.5 text-teal-600 animate-pulse" />
          <span>Sathi Vitals Monitor</span>
        </h3>
        <p className="text-xs text-slate-505 font-semibold text-slate-400 leading-normal">
          AI decision support engine for dialysis, blood sugar, COPD, and blood pressure.
        </p>
      </div>

      {/* DISSESE PICKER CARDS TRACK */}
      <div className="flex gap-2.5 overflow-x-auto pb-1 scrolls-none max-w-full">
        {diseaseTemplates.map((template) => {
          const isSelected = selectedDiseaseId === template.id;
          return (
            <button
              key={template.id}
              onClick={() => setSelectedDiseaseId(template.id)}
              className={`flex-shrink-0 w-[140px] p-3.5 rounded-2xl border text-left cursor-pointer transition-all ${
                isSelected
                  ? 'bg-slate-900 border-teal-500 text-white shadow-md shadow-teal-500/10'
                  : 'bg-white border-slate-200/60 hover:bg-slate-50 text-slate-700'
              }`}
            >
              <div className="flex justify-between items-center mb-1.5">
                <span className="text-xl">{template.icon}</span>
                {isSelected && (
                  <span className="w-2 h-2 rounded-full bg-teal-400 animate-ping" />
                )}
              </div>
              <h4 className="text-[11px] font-extrabold tracking-tight truncate leading-tight uppercase">
                {template.name}
              </h4>
              <p className={`text-[9px] line-clamp-2 mt-1 leading-normal ${isSelected ? 'text-slate-350' : 'text-slate-400'}`}>
                {template.desc}
              </p>
            </button>
          );
        })}
      </div>

      {/* INTERIOR TABS: TRACK VS ANALYTICS VS SAFELIMITS */}
      <div className="flex items-center justify-between bg-white border border-slate-200/50 p-1 rounded-xl shadow-sm">
        <button
          onClick={() => setActiveSegment('track')}
          className={`flex-1 py-1.5 text-xs font-bold rounded-lg cursor-pointer transition-all flex items-center justify-center gap-1 ${
            activeSegment === 'track'
              ? 'bg-teal-600 text-white shadow-inner font-black'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <ClipboardList className="w-3.5 h-3.5" />
          Log Vitals
        </button>

        <button
          onClick={() => setActiveSegment('analytics')}
          className={`flex-1 py-1.5 text-xs font-bold rounded-lg cursor-pointer transition-all flex items-center justify-center gap-1 ${
            activeSegment === 'analytics'
              ? 'bg-teal-600 text-white shadow-inner font-black'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5" />
          Live Trend
        </button>

        <button
          onClick={() => setActiveSegment('thresholds')}
          className={`flex-1 py-1.5 text-xs font-bold rounded-lg cursor-pointer transition-all flex items-center justify-center gap-1 ${
            activeSegment === 'thresholds'
              ? 'bg-teal-600 text-white shadow-inner font-black'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <Settings className="w-3.5 h-3.5" />
          Safe Ranges
        </button>
      </div>

      {/* INTERACTIVE SEGMENT: TRACK OR LOG VITALS */}
      {activeSegment === 'track' && (
        <div className="space-y-4">
          
          {/* HIGH POLISHED MANUAL INPUT SYSTEM */}
          <div className="bg-white border border-slate-200/60 p-5 rounded-[2rem] shadow-sm space-y-4">
            
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <span className="text-[10px] font-black uppercase tracking-wider text-teal-600">
                Daily Measurement Intake Form
              </span>
              
              {/* Voice Assist simulation button to bypass typing */}
              <button
                onClick={runVoiceSimulation}
                className="flex items-center gap-1 px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black rounded-lg text-[10px] shadow-sm animate-pulse cursor-pointer transition-all"
              >
                <Mic className="w-3.5 h-3.5 text-slate-950" />
                Simulate Oral Log
              </button>
            </div>

            {vocalStatus && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-amber-50 border border-amber-200 text-amber-900 rounded-xl p-3 flex items-center justify-center space-x-2 text-[11px] font-bold"
              >
                <div className="w-2.5 h-2.5 bg-amber-500 rounded-full animate-ping" />
                <span>{vocalStatus}</span>
              </motion.div>
            )}

            <div className="grid grid-cols-2 gap-3.5">
              
              {/* Conditionally reveal inputs based on Selected Template requirements */}
              {selectedDiseaseId === 'dialysis' && (
                <>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 block uppercase">Systolic BP (mmHg)</label>
                    <div className="flex items-center space-x-1.5">
                      <input
                        type="number"
                        value={bpSystolic}
                        onChange={(e) => setBpSystolic(Number(e.target.value))}
                        className="w-full bg-slate-50 border border-slate-200 h-10 px-3 rounded-lg text-sm font-semibold text-slate-800"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 block uppercase">Diastolic BP (mmHg)</label>
                    <input
                      type="number"
                      value={bpDiastolic}
                      onChange={(e) => setBpDiastolic(Number(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-200 h-10 px-3 rounded-lg text-sm font-semibold text-slate-800"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 block uppercase">Fluid Intake (ml)</label>
                    <div className="flex items-center gap-1">
                      <button 
                        onClick={() => setFluidIntake(prev => Math.max(0, prev - 100))}
                        className="w-8 h-8 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold"
                      >
                        -
                      </button>
                      <span className="w-14 text-center font-bold text-xs">{fluidIntake} ml</span>
                      <button 
                        onClick={() => setFluidIntake(prev => prev + 150)}
                        className="w-8 h-8 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold flex items-center justify-center"
                        title="Add Water Cup (150ml)"
                      >
                        <Droplet className="w-3.5 h-3.5 text-blue-500" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 block uppercase">Weight (kg)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={bodyWeight}
                      onChange={(e) => setBodyWeight(Number(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-200 h-10 px-3 rounded-lg text-sm font-semibold text-slate-800"
                    />
                  </div>
                </>
              )}

              {selectedDiseaseId === 'blood-pressure' && (
                <>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 block uppercase">Systolic BP (mmHg)</label>
                    <input
                      type="number"
                      value={bpSystolic}
                      onChange={(e) => setBpSystolic(Number(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-200 h-10 px-3 rounded-lg text-sm font-semibold text-slate-800"
                    />
                  </div>
                  
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 block uppercase">Diastolic BP (mmHg)</label>
                    <input
                      type="number"
                      value={bpDiastolic}
                      onChange={(e) => setBpDiastolic(Number(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-200 h-10 px-3 rounded-lg text-sm font-semibold text-slate-800"
                    />
                  </div>

                  <div className="space-y-1 col-span-2">
                    <label className="text-[10px] font-bold text-slate-400 block uppercase">Heart Rate (bpm)</label>
                    <div className="flex items-center space-x-3">
                      <input 
                        type="range" 
                        min="50" 
                        max="140" 
                        value={heartRate} 
                        onChange={(e) => setHeartRate(Number(e.target.value))}
                        className="flex-1 accent-teal-600"
                      />
                      <span className="font-mono text-xs font-bold text-teal-600 shrink-0">{heartRate} bpm</span>
                    </div>
                  </div>
                </>
              )}

              {selectedDiseaseId === 'diabetes' && (
                <>
                  <div className="space-y-1 col-span-2">
                    <label className="text-[10px] font-bold text-slate-400 block uppercase">Blood Glucose (mg/dL)</label>
                    <div className="flex items-center space-x-3">
                      <input 
                        type="range" 
                        min="50" 
                        max="350" 
                        value={bloodGlucose} 
                        onChange={(e) => setBloodGlucose(Number(e.target.value))}
                        className="flex-1 accent-teal-600"
                      />
                      <span className="font-mono text-xs font-bold text-teal-600 shrink-0">{bloodGlucose} mg/dL</span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 block uppercase">Post-Meal Hours</label>
                    <select className="w-full bg-slate-50 border border-slate-200 h-10 px-3 rounded-lg text-xs font-semibold">
                      <option>Fasting (Morning Empty Stomach)</option>
                      <option>2 Hours Post Lunch</option>
                      <option>Bedtime Vitals</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 block uppercase">Steps Daily</label>
                    <input
                      type="number"
                      defaultValue={4200}
                      className="w-full bg-slate-50 border border-slate-200 h-10 px-3 rounded-lg text-sm font-semibold text-slate-800"
                    />
                  </div>
                </>
              )}

              {selectedDiseaseId === 'oxygen-lung' && (
                <>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 block uppercase">Oxygen Level (SpO2 %)</label>
                    <div className="flex items-center gap-1.5">
                      <button 
                        onClick={() => setOxygenSat(prev => Math.max(80, prev - 1))}
                        className="w-8 h-8 rounded bg-slate-100 hover:bg-slate-200 font-bold"
                      >
                        -
                      </button>
                      <span className="w-12 text-center font-bold text-sm text-cyan-600">{oxygenSat}%</span>
                      <button 
                        onClick={() => setOxygenSat(prev => Math.min(100, prev + 1))}
                        className="w-8 h-8 rounded bg-slate-100 hover:bg-slate-200 font-bold"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 block uppercase">Pulse Saturation</label>
                    <input
                      type="number"
                      value={heartRate}
                      onChange={(e) => setHeartRate(Number(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-200 h-10 px-3 rounded-lg text-sm font-semibold"
                    />
                  </div>
                </>
              )}

              {selectedDiseaseId === 'fever-tracking' && (
                <>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 block uppercase">Body Temp (°F)</label>
                    <div className="flex items-center gap-1.5">
                      <button 
                        onClick={() => setTemperature(prev => Number((prev - 0.2).toFixed(1)))}
                        className="w-8 h-8 rounded bg-slate-100 hover:bg-slate-200 font-bold"
                      >
                        -
                      </button>
                      <span className="w-16 text-center font-bold text-sm text-amber-650">{temperature}°F</span>
                      <button 
                        onClick={() => setTemperature(prev => Number((prev + 0.2).toFixed(1)))}
                        className="w-8 h-8 rounded bg-slate-100 hover:bg-slate-200 font-bold"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 block uppercase">Pain Rating (0-10)</label>
                    <input
                      type="number"
                      min="0"
                      max="10"
                      value={painScale}
                      onChange={(e) => setPainScale(Number(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-200 h-10 px-3 rounded-lg text-sm font-semibold"
                    />
                  </div>
                </>
              )}

            </div>

            {/* SYMPTOMS LOG INTEGRATOR */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <span className="text-[10px] font-bold text-slate-400 block uppercase">
                Select Active Symptoms Experienced:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {availableSymptoms.map((sm, smIdx) => {
                  const isChecked = selectedSymptoms.includes(sm);
                  return (
                    <button
                      key={smIdx}
                      onClick={() => toggleSymptom(sm)}
                      className={`text-[10px] font-bold px-2.5 py-1.5 rounded-full cursor-pointer transition-colors ${
                        isChecked 
                          ? 'bg-teal-600 text-white' 
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {isChecked ? '✓ ' : ''}{sm}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* SUBMIT TRIGGERS */}
            <button
              onClick={checkVitalsDecision}
              disabled={loadingDecision}
              className="w-full py-3.5 bg-slate-900 hover:bg-slate-800 text-white font-extrabold rounded-2xl text-xs flex items-center justify-center gap-1.5 transition-transform active:scale-95 cursor-pointer shadow-sm disabled:opacity-50"
            >
              {loadingDecision ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-white" />
                  <span>Sathi is evaluating vitals...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4.5 h-4.5 text-amber-400" />
                  <span>Validate & Check Medicine Decision</span>
                </>
              )}
            </button>

          </div>

          {/* AI MEDICINE RECOMMENDATION RESULTS CARD */}
          <AnimatePresence mode="wait">
            {decisionOutput && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className={`border rounded-[2rem] p-5.5 space-y-4 shadow-md relative overflow-hidden ${
                  getRiskColor(decisionOutput.riskLevel).bg
                }`}
              >
                {/* Visual Glow indicators */}
                <div className="absolute top-0 right-0 w-24 h-24 bg-teal-500/5 blur-xl pointer-events-none rounded-full" />
                
                <div className="flex justify-between items-center border-b border-white/10 pb-3">
                  <div className="flex items-center space-x-2">
                    <span className="text-xl shrink-0">{getRiskColor(decisionOutput.riskLevel).icon}</span>
                    <div>
                      <span className="text-[8px] font-black uppercase tracking-widest text-slate-500 block leading-none">
                        Clinical AI Recommendation
                      </span>
                      <h4 className="text-sm font-black tracking-tight uppercase leading-snug">
                        {decisionOutput.recommendation}
                      </h4>
                    </div>
                  </div>
                  
                  <span className={`px-2.5 py-0.5 rounded text-[8px] font-extrabold tracking-widest uppercase border ${
                    decisionOutput.riskLevel === 'critical' || decisionOutput.riskLevel === 'high'
                      ? 'border-rose-500/40 text-rose-300 bg-rose-500/10'
                      : 'border-green-500/45 text-green-300 bg-green-500/10'
                  }`}>
                    {decisionOutput.riskLevel} risk
                  </span>
                </div>

                <div className="space-y-3">
                  <div className="space-y-1">
                    <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 block">Assessment Rationale</span>
                    <p className="text-xs leading-relaxed font-semibold text-slate-800">
                      {decisionOutput.reasoning}
                    </p>
                  </div>

                  <div className="space-y-2 p-3 bg-white/60 rounded-2xl border border-white/50 space-y-1">
                    <span className="text-[9px] font-extrabold uppercase tracking-widest text-[#0D9488] flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" /> SUGGESTED ACTION DIRECTIVE:
                    </span>
                    <p className="text-xs leading-normal font-bold text-slate-900">
                      {decisionOutput.suggestedNextAction}
                    </p>
                  </div>

                  {decisionOutput.alertTriggered && (
                    <div className="flex items-start space-x-2 bg-rose-500/10 border border-rose-500/20 p-3 rounded-2xl">
                      <ShieldX className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      <div className="space-y-0.5">
                        <span className="text-[10px] font-black uppercase text-rose-300">ALERT BROADCASTED SUCCESSFULLY</span>
                        <p className="text-[9px] text-rose-400 font-bold">Your caretaker Rahul (Son) has been sent pre-filled vitals reports on his mobile dashboard dashboard automatically.</p>
                      </div>
                    </div>
                  )}
                </div>

                {decisionOutput.riskLevel === 'critical' && (
                  <div className="flex space-x-2 pt-1">
                    <a
                      href="tel:+913366800000"
                      onClick={(e) => {
                        e.preventDefault();
                        alert("Calling Emergency AMRI Salt Lake Nephrology Ward Receptionist at +91 33 6680 0000...");
                      }}
                      className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-black text-[11px] rounded-xl text-center flex items-center justify-center gap-1 cursor-pointer transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5" /> Emergency Sathi Dialer
                    </a>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      )}

      {/* INTERACTIVE SEGMENT: LIVE TREND GRAPHS */}
      {activeSegment === 'analytics' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200/60 p-5 rounded-[2rem] shadow-sm space-y-4">
            
            <div className="flex justify-between items-center border-b pb-2.5 border-slate-100">
              <span className="text-[10px] font-black uppercase tracking-wider text-teal-600">Weekly Health Metric Trend</span>
              <span className="text-[9px] font-bold text-slate-400">Past 5 Days Vitals Logged</span>
            </div>

            {/* CUSTOM HISTORIC ACCORDION ACCENTS */}
            <div className="space-y-4">
              
              {/* BP or Glucose visual trend list */}
              {selectedDiseaseId === 'dialysis' && (
                <div className="space-y-1.5">
                  <span className="text-[9px] font-extrabold uppercase text-slate-400 block pl-1">Daily Fluid Fluid Limits Tracker (ml)</span>
                  {/* Dynamic SVG bar custom chart */}
                  <div className="h-28 bg-slate-50 border border-slate-100 rounded-2xl p-3.5 flex items-end justify-between gap-1.5 relative">
                    {/* Limit threshold indicator dotted line */}
                    <div className="absolute top-[40%] inset-x-0 border-t border-dashed border-red-500/50 flex justify-end pr-2 pointer-events-none">
                      <span className="text-[8px] font-extrabold text-red-500 uppercase bg-slate-50 px-1 -translate-y-2">MAX {thresholds.fluidMax}ml</span>
                    </div>

                    {historyLogs.map((h, i) => {
                      const isExcess = h.fluid > thresholds.fluidMax;
                      const heightPercent = Math.min(100, (h.fluid / 1500) * 100);
                      return (
                        <div key={i} className="flex-1 flex flex-col items-center group relative cursor-pointer h-full justify-end">
                          <span className="text-[8px] font-extrabold text-slate-500 opacity-0 group-hover:opacity-100 absolute -top-4 bg-slate-800 text-white px-1.5 py-0.5 rounded transition-all">{h.fluid}ml</span>
                          <div 
                            style={{ height: `${heightPercent}%` }} 
                            className={`w-4.5 rounded-t-md transition-all ${isExcess ? 'bg-rose-500' : 'bg-blue-500'}`}
                          />
                          <span className="text-[9px] font-bold text-slate-400 mt-2">{h.date}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {selectedDiseaseId === 'blood-pressure' && (
                <div className="space-y-1.5">
                  <span className="text-[9px] font-extrabold uppercase text-slate-400 block pl-1">Blood Pressure Trend (mmHg)</span>
                  {/* High quality custom SVG chart */}
                  <div className="h-32 bg-slate-50 border border-slate-100 rounded-2xl p-4 flex items-end justify-between relative">
                    <div className="absolute top-[45%] inset-x-0 border-t border-dashed border-teal-500/25 pointer-events-none" />
                    {historyLogs.map((h, i) => {
                      const sysPercent = Math.min(100, (h.bps / 200) * 100);
                      const diaPercent = Math.min(100, (h.bpd / 200) * 100);
                      return (
                        <div key={i} className="flex-1 flex flex-col items-center justify-end h-full">
                          <div className="w-3.5 bg-slate-200/80 rounded-t-sm h-full flex flex-col justify-end overflow-hidden">
                            <div style={{ height: `${sysPercent}%` }} className="w-full bg-teal-600 rounded-t-sm" />
                          </div>
                          <span className="text-[8px] font-bold text-slate-500 mt-1">{h.bps}/{h.bpd}</span>
                          <span className="text-[9px] font-bold text-slate-400 mt-1">{h.date}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {selectedDiseaseId === 'diabetes' && (
                <div className="space-y-1.5">
                  <span className="text-[9px] font-extrabold uppercase text-slate-400 block pl-1">Blood Glucose Level Trend (mg/dL)</span>
                  <div className="h-28 bg-slate-50 border border-slate-100 rounded-2xl p-3 flex items-end justify-between relative">
                    <div className="absolute top-[50%] inset-x-0 border-t border-dashed border-emerald-500/40 pointer-events-none" />
                    {historyLogs.map((h, i) => {
                      const levelHeight = Math.min(100, (h.sugar / 300) * 100);
                      const isExtreme = h.sugar > thresholds.sugarMax || h.sugar < thresholds.sugarMin;
                      return (
                        <div key={i} className="flex-1 flex flex-col items-center justify-end h-full">
                          <span className="text-[8px] font-black text-emerald-800">{h.sugar}</span>
                          <div 
                            style={{ height: `${levelHeight}%` }} 
                            className={`w-4.5 rounded-t-md ${isExtreme ? 'bg-amber-500' : 'bg-emerald-500'}`}
                          />
                          <span className="text-[9px] font-bold text-slate-400 mt-2">{h.date}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* HEALTH compliance card scores summaries */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="p-3.5 bg-slate-50 border border-slate-100 rounded-2xl flex flex-col justify-between">
                  <div>
                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-wider block">Average Compliance</span>
                    <h5 className="text-xl font-bold text-teal-600 font-mono">92%</h5>
                  </div>
                  <p className="text-[9px] text-slate-400 font-semibold pt-1">Reading schedule adherent</p>
                </div>

                <div className="p-3.5 bg-slate-50 border border-slate-100 rounded-2xl flex flex-col justify-between">
                  <div>
                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-wider block">Fluctuations</span>
                    <h5 className="text-sm font-bold text-slate-800">LOW STABILITY</h5>
                  </div>
                  <p className="text-[9px] text-slate-400 font-semibold pt-1">Minor systolic elevation</p>
                </div>
              </div>

            </div>

          </div>
        </div>
      )}

      {/* INTERACTIVE SEGMENT: SAFELIMITS THRESHOLDS */}
      {activeSegment === 'thresholds' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200/60 p-5 rounded-[2rem] shadow-sm space-y-4">
            
            <div className="flex justify-between items-center border-b pb-2.5 border-slate-100">
              <span className="text-[10px] font-black uppercase tracking-wider text-teal-600">
                Custom Threshold Constraints
              </span>
              <span className="text-[9px] text-[#0D9488] font-bold flex items-center gap-0.5">
                <UserCheck className="w-3 h-3 text-teal-650" /> Doctor Prescribed
              </span>
            </div>

            <p className="text-[10px] text-slate-500 leading-normal">
              Modify the safe ranges below using the inputs. If any recorded vitals go outside these boundaries, the HealthSathi AI triggers alert notifications to your caregiver automatically.
            </p>

            <div className="space-y-3 pt-1">
              
              <div className="grid grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="text-[9px] font-extrabold text-slate-400 uppercase block">Max Systolic BP</label>
                  <input
                    type="number"
                    value={thresholds.bpSystolicMax}
                    onChange={(e) => setThresholds({ ...thresholds, bpSystolicMax: Number(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-200 h-9 px-2.5 rounded-lg text-xs font-semibold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-extrabold text-slate-400 uppercase block">Min Systolic BP</label>
                  <input
                    type="number"
                    value={thresholds.bpSystolicMin}
                    onChange={(e) => setThresholds({ ...thresholds, bpSystolicMin: Number(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-200 h-9 px-2.5 rounded-lg text-xs font-semibold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-extrabold text-slate-400 uppercase block">Max Blood Sugar</label>
                  <input
                    type="number"
                    value={thresholds.sugarMax}
                    onChange={(e) => setThresholds({ ...thresholds, sugarMax: Number(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-200 h-9 px-2.5 rounded-lg text-xs font-semibold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-extrabold text-slate-400 uppercase block">Min Blood Sugar</label>
                  <input
                    type="number"
                    value={thresholds.sugarMin}
                    onChange={(e) => setThresholds({ ...thresholds, sugarMin: Number(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-200 h-9 px-2.5 rounded-lg text-xs font-semibold"
                  />
                </div>

                <div className="space-y-1 col-span-2">
                  <label className="text-[9px] font-extrabold text-slate-400 uppercase block">Daily Fluid Limit (ml)</label>
                  <input
                    type="number"
                    value={thresholds.fluidMax}
                    onChange={(e) => setThresholds({ ...thresholds, fluidMax: Number(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-200 h-9 px-2.5 rounded-lg text-xs font-semibold"
                  />
                </div>
              </div>

              <button
                onClick={handleSaveThresholds}
                className="w-full py-2.5 bg-teal-600 hover:bg-teal-500 text-white font-extrabold rounded-xl text-xs flex items-center justify-center gap-1 cursor-pointer transition-all mt-2.5 shadow-sm"
              >
                <Save className="w-4 h-4 text-white" />
                <span>Save Clinician Bounds</span>
              </button>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}

interface ShieldXProps {
  className?: string;
}

function ShieldX({ className }: ShieldXProps) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className || "w-5 h-5"}
    >
      <path d="M20 13c0 5-3.5 7.5-7.66 9.7a1 1 0 0 1-.68 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 .76-.97l8-2a1 1 0 0 1 .48 0l8 2A1 1 0 0 1 20 6v7z" />
      <path d="m14.5 9.5-5 5" />
      <path d="m9.5 9.5 5 5" />
    </svg>
  );
}
