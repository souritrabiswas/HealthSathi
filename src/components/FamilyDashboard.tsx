import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Users, AlertTriangle, CheckCircle, BarChart3, User, RefreshCcw, Smartphone, ShieldCheck, Heart, Sparkles, BrainCircuit } from 'lucide-react';
import { Medicine, AlertLog, PatientProfile } from '../types';
import { INITIAL_PATIENT } from '../data/mockData';

interface FamilyDashboardProps {
  medicines: Medicine[];
  alerts: AlertLog[];
  patientProfile?: PatientProfile;
  onClearSos: () => void;
}

export default function FamilyDashboard({ medicines, alerts, patientProfile = INITIAL_PATIENT, onClearSos }: FamilyDashboardProps) {
  const [loading, setLoading] = useState(false);
  const [digest, setDigest] = useState<string>("");
  const [adherenceScore, setAdherenceScore] = useState(patientProfile.adherenceRate);

  useEffect(() => {
    generateFamilyAIDigest();
  }, [medicines]);

  const generateFamilyAIDigest = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/gemini/health-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          medicines,
          patientProfile
        })
      });

      if (!response.ok) throw new Error("AI analysis failed");
      const data = await response.json();
      setDigest(data.familySummary);
      setAdherenceScore(data.healthComplianceScore);
    } catch (err) {
      console.error("AI report compilation error:", err);
      // Fail-proof mock statement
      const taken = medicines.filter(m => m.taken).length;
      const rate = Math.round((taken / medicines.length) * 100);
      setAdherenceScore(rate);
      setDigest(`Elderly profile Savitri Devi is tracking at ${rate}% adherence. She took other required medications but missed one evening dose. Heart metrics indicate stable resting ranges of 71 BPM. Continuous observation is advised.`);
    } finally {
      setLoading(false);
    }
  };

  const hasSosAlert = alerts.some(al => al.type === 'emergency' && !al.resolved);

  return (
    <div className="space-y-4">
      
      {/* 1. SOS RED ALERT FLASH OVERLAY FOR RAHUL */}
      {hasSosAlert && (
        <motion.div
          animate={{ scale: [1, 1.02, 1] }}
          transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
          className="bg-rose-600 border-2 border-rose-400 text-white p-5 rounded-3xl space-y-3 shadow-lg shadow-rose-600/35"
        >
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-6 h-6 text-white animate-bounce" />
            <div>
              <h4 className="text-sm font-black tracking-wide uppercase">ACTIVE DISTRESS ALARM DETECTED</h4>
              <p className="text-[11px] text-rose-100 font-semibold">Savitri Devi has pushed the physical SOS trigger!</p>
            </div>
          </div>
          <p className="text-[11px] text-white/90">
            Emergency beacons list active. Her live GPS signal indicates proximity to coordinates: lat 22.572621, lng 88.363915 (Kolkata base station).
          </p>

          <div className="flex gap-2.5 pt-1">
            <button
              onClick={onClearSos}
              className="px-4 py-2 bg-white text-rose-700 font-bold rounded-xl text-xs hover:bg-slate-50 cursor-pointer shadow-sm"
            >
              Clear SOS State from Son Panel
            </button>
            <a
              href="tel:+919876543210"
              onClick={(e) => { e.preventDefault(); alert("Simulating phone dial call to emergency ambulance dispatch center at 102."); }}
              className="flex-1 py-2 text-center bg-rose-500 hover:bg-rose-455 text-white font-bold border border-rose-400/30 rounded-xl text-xs cursor-pointer"
            >
              Dispatch Rescue Team Call
            </a>
          </div>
        </motion.div>
      )}

      {/* 2. ELDERLY OVERVIEW HERO HEADER */}
      <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b pb-3.5 border-slate-50">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-700 border border-slate-200">
              <User className="w-6 h-6 text-slate-600" />
            </div>
            <div>
              <span className="text-[9px] uppercase font-bold text-slate-400">Supervised Patient profile</span>
              <h4 className="text-md font-bold text-slate-800 leading-none pt-0.5">{patientProfile.name}</h4>
              <p className="text-xs text-slate-500 font-medium pt-1">Age: {patientProfile.age} • Female • blood {patientProfile.bloodGroup}</p>
            </div>
          </div>

          <div className="text-right">
            <span className="text-[9px] uppercase font-bold text-slate-400">Weekly adherence</span>
            <h5 className="text-lg font-black text-teal-600 leading-none pt-0.5">{adherenceScore}%</h5>
          </div>
        </div>

        {/* Quick status dots */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-slate-50 p-3 rounded-2xl flex items-center space-x-2.5">
            <div className="w-2.5 h-2.5 bg-green-500 rounded-full animate-ping" />
            <div>
              <span className="text-[9px] uppercase font-bold text-slate-400">Device Link Status</span>
              <h6 className="text-xs font-bold text-slate-800">Sathi Smart Hub Online</h6>
            </div>
          </div>

          <div className="bg-slate-50 p-3 rounded-2xl flex items-center space-x-2.5">
            <Heart className="w-5 h-5 text-teal-600" />
            <div>
              <span className="text-[9px] uppercase font-bold text-slate-400">Last Metrics Sync</span>
              <h6 className="text-xs font-bold text-slate-800">4 minutes ago</h6>
            </div>
          </div>
        </div>
      </div>

      {/* 3. GEMINI DRAFTED WEEKLY DIGEST REPORT COMPILER */}
      <div className="bg-gradient-to-tr from-slate-900 via-slate-850 to-slate-800 text-white rounded-3xl p-5 shadow-lg space-y-4 relative border border-slate-700">
        <div className="absolute top-2 right-2 flex items-center gap-1 bg-indigo-500/20 text-indigo-300 font-bold text-[9px] px-2 py-0.5 rounded-full uppercase border border-indigo-500/30">
          <BrainCircuit className="w-3 h-3 text-indigo-300 animate-pulse" /> Sathi AI Digest
        </div>

        <div>
          <span className="text-[9px] uppercase font-bold text-teal-400 tracking-wider">Caretaker Clinical Summary</span>
          <h4 className="text-sm font-bold text-slate-200 pt-0.5">Automated Weekly Health Report</h4>
        </div>

        {loading ? (
          <div className="py-4 flex items-center space-x-2 text-xs font-bold text-slate-400">
            <RefreshCcw className="w-4 h-4 text-teal-400 animate-spin" />
            <span>Sathi compiling weekly adherence reports...</span>
          </div>
        ) : (
          <p className="text-xs text-slate-350 leading-relaxed font-sans font-medium whitespace-pre-line">
            {digest}
          </p>
        )}

        <div className="pt-2 border-t border-slate-800 flex justify-between items-center text-[10px] text-slate-400">
          <span>Re-analyzed upon daily checklist marks</span>
          <button
            onClick={generateFamilyAIDigest}
            className="text-xs font-bold text-teal-400 hover:text-teal-300 px-2 py-1 bg-slate-800/80 rounded border border-slate-755 cursor-pointer flex items-center gap-1.5"
          >
            <RefreshCcw className="w-3 h-3" /> Refresh Report
          </button>
        </div>
      </div>

      {/* 4. REAL-TIME ACTIVITY ALERTS HISTORY LOG */}
      <div className="space-y-3">
        <h4 className="text-xs font-extrabold uppercase tracking-widest text-slate-400">Activity & Alerts Log</h4>

        <div className="space-y-2">
          {alerts.map((al) => (
            <div key={al.id} className="bg-white border border-slate-100 rounded-2xl p-4 flex justify-between items-start shadow-sm">
              <div className="space-y-0.5 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${al.type === 'emergency' ? 'bg-red-500' : al.type === 'warning' ? 'bg-amber-400' : 'bg-blue-400'}`} />
                  <span className={`text-[10px] font-bold uppercase tracking-wider ${al.type === 'emergency' ? 'text-rose-600' : al.type === 'warning' ? 'text-amber-800' : 'text-slate-500'}`}>
                    {al.type} Log
                  </span>
                </div>
                <p className="text-xs font-bold text-slate-800 leading-normal">{al.message}</p>
                <span className="text-[9px] font-mono text-slate-400 block pt-1">
                  Logged: {new Date(al.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
