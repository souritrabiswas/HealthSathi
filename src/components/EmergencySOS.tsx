import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldAlert, Crosshair, Phone, Play, X, UserMinus, Flame, Check, HelpCircle } from 'lucide-react';
import { AlertLog, AccessibilityConfig } from '../types';

interface EmergencySOSProps {
  onTriggerAlert: (alert: AlertLog) => void;
  accessConfig: AccessibilityConfig;
}

export default function EmergencySOS({ onTriggerAlert, accessConfig }: EmergencySOSProps) {
  const [sosActive, setSosActive] = useState(false);
  const [countdown, setCountdown] = useState(5);
  const [isSent, setIsSent] = useState(false);
  const [mockLocation, setMockLocation] = useState({ lat: 22.5726, lng: 88.3639 }); // Mock Kolkata coords
  const [dispatchStep, setDispatchStep] = useState<0 | 1 | 2 | 3>(0); // 0: Idle, 1: Ambulance dispatched, 2: En Route, 3: Arrived

  // Handle countdown interval
  useEffect(() => {
    let timerRef: NodeJS.Timeout;
    if (sosActive && countdown > 0 && !isSent) {
      timerRef = setInterval(() => {
        // Play tick sound if voice mode is on
        if (accessConfig.voiceGuide) {
          const u = new SpeechSynthesisUtterance(countdown.toString());
          u.rate = 1.3;
          window.speechSynthesis.speak(u);
        }
        setCountdown(prev => prev - 1);
      }, 1000);
    } else if (sosActive && countdown === 0 && !isSent) {
      triggerConfirmedAlert();
    }
    return () => clearInterval(timerRef);
  }, [sosActive, countdown, isSent]);

  // Handle fake ambulance movement simulation
  useEffect(() => {
    let dispatchTimer: NodeJS.Timeout;
    if (isSent && dispatchStep < 3) {
      dispatchTimer = setTimeout(() => {
        setDispatchStep(prev => (prev + 1) as any);
      }, 5000);
    }
    return () => clearTimeout(dispatchTimer);
  }, [isSent, dispatchStep]);

  // Simulate updating GPS coordinates as the elder moves slightly
  useEffect(() => {
    let locTimer: NodeJS.Timeout;
    if (isSent) {
      locTimer = setInterval(() => {
        setMockLocation(prev => ({
          lat: prev.lat + (Math.random() - 0.5) * 0.0002,
          lng: prev.lng + (Math.random() - 0.5) * 0.0002
        }));
      }, 3000);
    }
    return () => clearInterval(locTimer);
  }, [isSent]);

  const initiateSOS = () => {
    setSosActive(true);
    setCountdown(5);
    setIsSent(false);
    setDispatchStep(0);
    
    // Buzz device if possible
    if (accessConfig.vibrationFeedback && navigator.vibrate) {
      navigator.vibrate([100, 50, 100]);
    }
  };

  const cancelSOS = () => {
    setSosActive(false);
    setCountdown(5);
    setIsSent(false);
    
    // Announce cancel
    if (accessConfig.voiceGuide) {
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(new SpeechSynthesisUtterance("SOS Alarm has been cancelled."));
    }
  };

  const triggerConfirmedAlert = () => {
    setIsSent(true);

    const distressAlert: AlertLog = {
      id: `sos-${Date.now()}`,
      timestamp: new Date().toISOString(),
      type: 'emergency',
      message: "CRITICAL: Savitri Devi activated GPS Emergency SOS beacons. Live location tracking dispatch engaged.",
      resolved: false
    };

    onTriggerAlert(distressAlert);

    // Announce emergency call
    if (accessConfig.voiceGuide) {
      const u = new SpeechSynthesisUtterance("Emergency alarms active. Dispatched beacons to Rahul, and emergency services.");
      window.speechSynthesis.speak(u);
    }
  };

  const contacts = [
    { name: "Rahul Saha (Son)", phone: "+91 98765 43210", role: "Primary Caregiver" },
    { name: "Apollo Multispecialty Clinic", phone: "1066 / 033-2320-3040", role: "Hospital Care Desk" },
    { name: "Dr. Arpan Sen (Cardiologist)", phone: "+91 91102 34211", role: "Family Cardiologist" }
  ];

  return (
    <div className="space-y-4">
      
      {/* 1. GIANT DENSE EMERGENCY SOS BOARD */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm text-center relative overflow-hidden">
        
        <AnimatePresence mode="wait">
          {!sosActive ? (
            /* STATE A: IDLE, BIG GREEN/RED CALL Beacon trigger */
            <motion.div
              key="sos-idle"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="py-6 flex flex-col items-center justify-center space-y-6"
            >
              {/* Giant Red Pulsing Trigger Button */}
              <div className="relative flex items-center justify-center">
                <motion.div
                  animate={{ scale: [1, 1.25, 1] }}
                  transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
                  className="absolute w-44 h-44 bg-rose-500/10 rounded-full border border-rose-500/20"
                />
                <button
                  onClick={initiateSOS}
                  className="relative w-36 h-36 rounded-full bg-gradient-to-tr from-rose-600 to-rose-500 border-4 border-rose-400/35 hover:from-rose-755 hover:to-rose-600 text-white flex flex-col items-center justify-center shadow-2xl hover:shadow-rose-500/30 transition-transform active:scale-95 cursor-pointer"
                >
                  <ShieldAlert className="w-14 h-14" />
                  <span className="text-sm font-extrabold tracking-widest uppercase mt-1">TAP SOS</span>
                </button>
              </div>

              <div className="space-y-1 max-w-xs">
                <h4 className="text-md font-extrabold text-rose-800">One-Tap Emergency Assist</h4>
                <p className="text-xs text-slate-500 leading-normal font-medium">
                  Pressing triggers a 5s count. Afterward, beacons dispatch immediately to your son Rahul Saha and Dr. Sen.
                </p>
              </div>
            </motion.div>
          ) : !isSent ? (
            /* STATE B: ACTIVE COUNTDOWN PANEL */
            <motion.div
              key="sos-countdown"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="py-8 space-y-6 text-center"
            >
              <div className="space-y-1">
                <span className="text-xs font-bold text-rose-600 bg-rose-50 px-3 py-1 rounded-full uppercase tracking-wider">
                  Emergency Signals Pending
                </span>
                <h4 className="text-lg font-bold text-slate-800 pt-1">Beacons Dispatched In...</h4>
              </div>

              {/* Big digits countdown with loading spiral ring */}
              <div className="relative w-28 h-28 rounded-full border-4 border-rose-200 border-t-rose-600 animate-spin mx-auto flex items-center justify-center">
                <span className="text-5xl font-extrabold text-slate-800 absolute transform -rotate-0 [animation-duration:3s]">
                  {countdown}
                </span>
              </div>

              <button
                onClick={cancelSOS}
                className="px-6 py-3 bg-slate-900 text-white hover:bg-slate-800 rounded-2xl font-bold flex items-center justify-center gap-1.5 mx-auto shadow cursor-pointer text-xs"
              >
                <X className="w-4.5 h-4.5 text-rose-400" /> Cancel SOS Alert
              </button>
            </motion.div>
          ) : (
            /* STATE C: SOS DISPATCH ENGAGED TRACKERS */
            <motion.div
              key="sos-engaged"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="py-2 text-left space-y-4"
            >
              <div className="bg-rose-50 border border-rose-200 p-4 rounded-3xl flex justify-between items-center">
                <div className="space-y-0.5">
                  <span className="text-[9px] uppercase font-bold text-rose-700 bg-rose-100 px-2 py-0.5 rounded-full">
                    SOS beacons active
                  </span>
                  <h4 className="text-sm font-extrabold text-rose-900 pt-1">Caretakers Notified</h4>
                </div>
                <button
                  onClick={cancelSOS}
                  className="px-3 py-1.5 bg-rose-600 text-white hover:bg-rose-700 text-xs font-bold rounded-lg cursor-pointer"
                >
                  Cancel Distress
                </button>
              </div>

              {/* TELEMETRY GPS NODE COORDINATES */}
              <div className="bg-slate-900 text-white p-4 rounded-3xl space-y-2 font-mono text-xs">
                <div className="flex justify-between border-b border-slate-800 pb-1.5 text-emerald-400 font-bold">
                  <span className="flex items-center gap-1"><Crosshair className="w-4 h-4 animate-spin" /> Live Beacons GPS</span>
                  <span>Active</span>
                </div>
                <div className="flex justify-between text-[11px] text-slate-300">
                  <span>LAT: {mockLocation.lat.toFixed(6)}</span>
                  <span>LNG: {mockLocation.lng.toFixed(6)}</span>
                </div>
                <p className="text-[10px] text-slate-400">
                  Updates beamed every 3s via encrypted MQTT cellular beacons.
                </p>
              </div>

              {/* AMBULANCE DISPATCH MILESTONE MAPS */}
              <div className="border border-slate-100 rounded-3xl p-4 space-y-3 bg-slate-50">
                <span className="text-[9px] uppercase font-bold text-slate-400">Ambulance Routing System</span>
                
                <div className="relative flex justify-between items-center">
                  {/* Progress Connector line */}
                  <div className="absolute left-[15px] right-[15px] h-0.5 bg-slate-200 top-[14px]" />
                  <div
                    className="absolute left-[15px] h-0.5 bg-teal-500 top-[14px]"
                    style={{ width: `${(dispatchStep / 3) * 100}%` }}
                  />

                  {/* Step 1 */}
                  <div className="flex flex-col items-center space-y-1 relative z-10">
                    <div className={`w-7.5 h-7.5 rounded-full flex items-center justify-center text-xs font-bold ${dispatchStep >= 0 ? 'bg-teal-600 text-white' : 'bg-slate-200 text-slate-650'}`}>
                      {dispatchStep > 0 ? <Check className="w-4 h-4" /> : 1}
                    </div>
                    <span className="text-[10px] font-bold text-slate-600">Dispatched</span>
                  </div>

                  {/* Step 2 */}
                  <div className="flex flex-col items-center space-y-1 relative z-10">
                    <div className={`w-7.5 h-7.5 rounded-full flex items-center justify-center text-xs font-bold ${dispatchStep >= 1 ? 'bg-teal-600 text-white animate-pulse' : 'bg-slate-200 text-slate-650'}`}>
                      {dispatchStep > 1 ? <Check className="w-4 h-4" /> : 2}
                    </div>
                    <span className="text-[10px] font-bold text-slate-600">En Route</span>
                  </div>

                  {/* Step 3 */}
                  <div className="flex flex-col items-center space-y-1 relative z-10">
                    <div className={`w-7.5 h-7.5 rounded-full flex items-center justify-center text-xs font-bold ${dispatchStep >= 2 ? 'bg-teal-600 text-white animate-pulse' : 'bg-slate-200 text-slate-650'}`}>
                      {dispatchStep > 2 ? <Check className="w-4 h-4" /> : 3}
                    </div>
                    <span className="text-[10px] font-bold text-slate-600">Arriving</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>

      {/* 2. EMERGENCY CONTACT QUICK PANEL */}
      <div className="space-y-3">
        <h4 className="text-xs font-extrabold uppercase tracking-widest text-slate-400">Emergency Contacts Desk</h4>

        <div className="space-y-2">
          {contacts.map((c, i) => (
            <div key={i} className="bg-white border border-slate-100 rounded-2xl p-4 flex justify-between items-center shadow-sm">
              <div className="space-y-0.5">
                <span className="text-[9px] uppercase font-bold text-slate-400">{c.role}</span>
                <h5 className="text-sm font-bold text-slate-800 leading-none pt-0.5">{c.name}</h5>
                <p className="text-xs text-teal-600 font-mono pt-1 leading-none">{c.phone}</p>
              </div>
              <a
                href={`tel:${c.phone}`}
                onClick={(e) => {
                  e.preventDefault();
                  // Buzz and alert simulated popup instead of actual blocking call
                  if (accessConfig.voiceGuide) {
                    window.speechSynthesis.speak(new SpeechSynthesisUtterance("Calling " + c.name));
                  }
                  alert("Presentation Call System: Simulating connection to: " + c.name + " (" + c.phone + ")");
                }}
                className="w-10 h-10 rounded-2xl bg-teal-50 hover:bg-teal-100 text-teal-700 flex items-center justify-center transition-colors cursor-pointer border border-teal-100"
              >
                <Phone className="w-4.5 h-4.5" />
              </a>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
