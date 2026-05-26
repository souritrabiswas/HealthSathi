import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Layers, Database, ShieldCheck, Cpu, Smartphone, Bell, Flame, RefreshCcw, Camera, Activity, Volume2, Sparkles, Server } from 'lucide-react';

export default function TechStackVisualization() {
  const [selectedNode, setSelectedNode] = useState<string | null>(null);

  const architectureNodes = [
    {
      id: "flutter",
      category: "Frontend View",
      name: "Flutter Framework Architecture",
      desc: "Cross-platform core rendering senior-friendly responsive visual nodes with high-performance 60FPS UI frameworks, multi-theme triggers & accessible components.",
      icon: <Smartphone className="w-5 h-5 text-sky-502" />,
      color: "border-sky-200 bg-sky-50 text-sky-850"
    },
    {
      id: "firebase-auth",
      category: "Backend Services",
      name: "Firebase Auth (Mobile OTP Gateway)",
      desc: "Secures identity credentials and integrates Google Single-Sign On / localized cellular SMS codes via automatic Firebase endpoints validation.",
      icon: <ShieldCheck className="w-5 h-5 text-amber-500" />,
      color: "border-amber-200 bg-amber-50 text-amber-80 * 2 font-bold"
    },
    {
      id: "firestore",
      category: "Database Services",
      name: "Firestore Database syncing",
      desc: "Stores and synchronizes real-time physiological logs, pill calendar histories, and active emergency coords across caregiver and patient screens instantaneously.",
      icon: <Database className="w-5 h-5 text-orange-502" />,
      color: "border-orange-200 bg-orange-50 text-orange-800"
    },
    {
      id: "gemini",
      category: "Generative AI",
      name: "Gemini 3.5 AI Routing Pipeline",
      desc: "Server-side context processing using deep medical prompts to extract high-risk severities, generate multi-lingual followups, and write caregiver summaries.",
      icon: <Cpu className="w-5 h-5 text-indigo-500" />,
      color: "border-indigo-200 bg-indigo-50 text-indigo-850"
    },
    {
      id: "vision-api",
      category: "Computer Vision",
      name: "Google Cloud Vision API",
      desc: "Performs OCR character reading scans over pill blisters, validating scanned names against active clinical prescription timelines safely.",
      icon: <Camera className="w-5 h-5 text-teal-500" />,
      color: "border-teal-200 bg-teal-50 text-teal-800"
    },
    {
      id: "tf-lite",
      category: "Client edge Processing",
      name: "TensorFlow Lite local AI",
      desc: "Compiles deep sleep statistics and blood pressure metrics offline on-device to predict wellness anomalies ahead of internet latency.",
      icon: <Activity className="w-5 h-5 text-rose-502 animate-pulse" />,
      color: "border-rose-200 bg-rose-50 text-rose-800"
    }
  ];

  return (
    <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-sm space-y-4">
      
      {/* Block titles */}
      <div className="flex items-center space-x-2 border-b pb-2.5 border-slate-50">
        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-700">
          <Layers className="w-4.5 h-4.5 text-slate-600" />
        </div>
        <div>
          <h4 className="text-xs font-extrabold uppercase tracking-widest text-slate-400">Architect Network Matrix</h4>
          <p className="text-[10px] text-slate-500 font-bold">Interactive scalable infrastructure blueprint (Click nodes)</p>
        </div>
      </div>

      {/* Grid mapping blocks */}
      <div className="grid grid-cols-2 gap-2.5">
        {architectureNodes.map((node) => (
          <button
            key={node.id}
            onClick={() => setSelectedNode(node.id === selectedNode ? null : node.id)}
            className={`p-3.5 border text-left rounded-2xl transition-all cursor-pointer select-none relative overflow-hidden group ${node.color} ${
              selectedNode === node.id 
                ? 'ring-2 ring-indigo-500 ring-offset-1 border-transparent shadow' 
                : 'hover:shadow-sm'
            }`}
          >
            <div className="flex items-center gap-2">
              <div className="shrink-0 group-hover:scale-110 transition-transform">{node.icon}</div>
              <div>
                <span className="text-[8px] uppercase tracking-wide opacity-75 font-bold block leading-none">{node.category}</span>
                <h5 className="text-[11px] font-extrabold leading-tight pt-1 text-slate-800">{node.name.split(' (')[0]}</h5>
              </div>
            </div>
            
            {/* Pulsing beacon if active */}
            {selectedNode === node.id && (
              <span className="absolute bottom-1 right-1 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-500"></span>
              </span>
            )}
          </button>
        ))}
      </div>

      {/* DETAILED EXPLANATION PANEL */}
      <AnimatePresence mode="wait">
        {selectedNode && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-slate-900 text-white rounded-2xl p-4 space-y-2.5 border border-slate-800"
          >
            {(() => {
              const nd = architectureNodes.find(n => n.id === selectedNode);
              if (!nd) return null;
              return (
                <>
                  <div className="flex justify-between items-center pb-2 border-b border-slate-800 text-xs">
                    <span className="text-teal-400 font-bold uppercase tracking-widest text-[9px]">{nd.category} Node details</span>
                    <button onClick={() => setSelectedNode(null)} className="text-slate-400 hover:text-white font-bold">&times;</button>
                  </div>
                  <div>
                    <h6 className="text-[13px] font-extrabold text-slate-100">{nd.name}</h6>
                    <p className="text-xs text-slate-400 pt-1 leading-normal font-sans font-medium">{nd.desc}</p>
                  </div>
                  <div className="flex items-center gap-1.5 text-[9px] text-slate-550 font-mono">
                    <Server className="w-3.5 h-3.5 text-teal-400" />
                    <span>Scale-ready microservices endpoint sync</span>
                  </div>
                </>
              );
            })()}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="bg-gradient-to-r from-teal-50 to-indigo-50 p-3 rounded-2xl flex items-center justify-between border border-teal-100/50">
        <div className="space-y-0.5">
          <span className="text-[9px] font-bold text-teal-800">Scaling Upward (Future Nodes)</span>
          <p className="text-[10px] text-slate-550 leading-tight">Apple HealthKit/Google Fit integration, offline SQLite fallbacks.</p>
        </div>
        <Sparkles className="w-5 h-5 text-indigo-500 animate-pulse" />
      </div>

    </div>
  );
}
