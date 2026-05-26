import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, BrainCircuit, Calendar, ShieldCheck, Languages, ArrowRight, UserCheck, Star, Users, Phone, Smartphone } from 'lucide-react';
import { UserRole } from '../types';

interface SplashAndOnboardingProps {
  onComplete: (role: UserRole) => void;
}

export default function SplashAndOnboarding({ onComplete }: SplashAndOnboardingProps) {
  const [step, setStep] = useState<'splash' | 'onboarding' | 'auth'>('splash');
  const [onboardIndex, setOnboardIndex] = useState(0);
  const [authMode, setAuthMode] = useState<'options' | 'otp' | 'register'>('options');
  const [phone, setPhone] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>('elderly');

  const onboardingSlides = [
    {
      title: "AI Symptom Checker",
      desc: "Describe how you feel in English, Hindi, or Bengali. Our medical-grade AI immediately estimates safety parameters and guides your actions.",
      icon: <BrainCircuit className="w-16 h-16 text-teal-600" />,
      bg: "from-teal-50 to-teal-100"
    },
    {
      title: "Smart Pill Timelines",
      desc: "Large accessible buttons help seniors confirm daily intake. Visual calendars monitor missed doses and generate family compliance metrics.",
      icon: <Calendar className="w-16 h-16 text-blue-600" />,
      bg: "from-blue-50 to-blue-100"
    },
    {
      title: "Emergency SOS Alerts",
      desc: "One-tap emergency activator instantly pings family members, streams GPS locations, and can dispatch priority ambulance backup.",
      icon: <ShieldCheck className="w-16 h-16 text-emerald-600" />,
      bg: "from-emerald-50 to-emerald-100"
    },
    {
      title: "Your Language, Your Voice",
      desc: "Command your assistant hands-free with clean localized voice algorithms designed for natural Indian regional speech patterns.",
      icon: <Languages className="w-16 h-16 text-indigo-600" />,
      bg: "from-indigo-50 to-indigo-100"
    }
  ];

  const handleNextOnboard = () => {
    if (onboardIndex < onboardingSlides.length - 1) {
      setOnboardIndex(onboardIndex + 1);
    } else {
      setStep('auth');
    }
  };

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.length >= 10) {
      setOtpSent(true);
      // Auto fill a simulated OTP for high convenience in demo
      setTimeout(() => {
        setOtpCode('821948');
      }, 800);
    }
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode.length === 6) {
      onComplete(selectedRole);
    }
  };

  const skipToDemo = (role: UserRole) => {
    onComplete(role);
  };

  return (
    <div className="absolute inset-0 z-50 overflow-y-auto bg-slate-50 flex flex-col items-center justify-center font-sans">
      <div className="w-full max-w-md min-h-[90vh] bg-white flex flex-col justify-between p-6 shadow-2xl relative border-x border-[#f1f5f9]">
        
        {/* TOP ACCENTS */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-teal-500 via-blue-500 to-indigo-500" />

        {/* SCREEN 1: SPLASH SCREEN */}
        <AnimatePresence mode="wait">
          {step === 'splash' && (
            <motion.div
              key="splash-screen"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex flex-col items-center justify-center space-y-8 my-auto"
            >
              {/* Animated pulsating circles background */}
              <div className="relative flex items-center justify-center">
                <motion.div
                  animate={{ scale: [1, 1.4, 1] }}
                  transition={{ repeat: Infinity, duration: 2.5, ease: "easeInOut" }}
                  className="absolute w-44 h-44 rounded-full bg-teal-500/10 border border-teal-300/20"
                />
                <motion.div
                  animate={{ scale: [1, 1.25, 1] }}
                  transition={{ repeat: Infinity, duration: 2, ease: "easeInOut", delay: 0.3 }}
                  className="absolute w-32 h-32 rounded-full bg-blue-500/10 border border-blue-300/20"
                />
                <div className="relative w-24 h-24 rounded-3xl bg-gradient-to-tr from-teal-500 to-blue-600 flex items-center justify-center shadow-lg shadow-teal-500/35">
                  <Heart className="w-12 h-12 text-white stroke-[2.5]" />
                </div>
              </div>

              {/* Logo text & Tagline */}
              <div className="space-y-3 text-center">
                <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 font-sans">
                  Health<span className="text-teal-600">Sathi</span>
                </h1>
                <p className="text-sm font-medium tracking-wide text-slate-500 uppercase">
                  Your AI Health Companion for Safer Living
                </p>
              </div>

              {/* Taglines */}
              <div className="px-6 py-3 bg-teal-50/60 rounded-full border border-teal-100/50">
                <p className="text-xs font-semibold text-teal-800 text-center flex items-center gap-1.5 justify-center">
                  <Star className="w-3.5 h-3.5 fill-teal-500 text-teal-500" />
                  National Google Hackathon Demo Version
                </p>
              </div>

              {/* Loading & Enter trigger */}
              <div className="w-full pt-12 space-y-4">
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setStep('onboarding')}
                  className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold tracking-wide hover:bg-slate-800 shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  Launch App Preview <ArrowRight className="w-5 h-5" />
                </motion.button>
                
                <p className="text-[11px] text-center text-slate-400">
                  Secured by server-side Gemini 3.5 & Google Cloud Ecosystem
                </p>
              </div>
            </motion.div>
          )}

          {/* SCREEN 2: ONBOARDING */}
          {step === 'onboarding' && (
            <motion.div
              key="onboard-screen"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="flex-1 flex flex-col justify-between"
            >
              <div className="w-full flex justify-between items-center py-2">
                <span className="text-xs font-bold text-teal-600 bg-teal-50 px-2.5 py-1 rounded-full">
                  HealthSathi Demo Guide
                </span>
                <button 
                  onClick={() => setStep('auth')}
                  className="text-xs font-semibold text-slate-400 underline hover:text-slate-600"
                >
                  Skip to Login
                </button>
              </div>

              <div className="flex-1 flex flex-col justify-center items-center py-6 text-center">
                <motion.div
                  key={onboardIndex}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.3 }}
                  className={`w-32 h-32 rounded-full bg-gradient-to-tr ${onboardingSlides[onboardIndex].bg} flex items-center justify-center shadow-inner mb-8`}
                >
                  {onboardingSlides[onboardIndex].icon}
                </motion.div>

                <motion.h2
                  key={`h-${onboardIndex}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-2xl font-extrabold text-slate-800 px-2"
                >
                  {onboardingSlides[onboardIndex].title}
                </motion.h2>

                <motion.p
                  key={`p-${onboardIndex}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="text-sm mt-4 text-slate-500 leading-relaxed max-w-sm px-4"
                >
                  {onboardingSlides[onboardIndex].desc}
                </motion.p>
              </div>

              {/* Dots and CTA buttons */}
              <div className="space-y-6">
                <div className="flex justify-center space-x-2">
                  {onboardingSlides.map((_, i) => (
                    <div
                      key={i}
                      className={`h-2 rounded-full transition-all duration-300 ${onboardIndex === i ? 'w-6 bg-teal-600' : 'w-2 bg-slate-200'}`}
                    />
                  ))}
                </div>

                <div className="flex gap-4">
                  {onboardIndex > 0 && (
                    <button
                      onClick={() => setOnboardIndex(onboardIndex - 1)}
                      className="px-5 py-3.5 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200"
                    >
                      Back
                    </button>
                  )}
                  <button
                    onClick={handleNextOnboard}
                    className="flex-1 py-3.5 bg-gradient-to-r from-teal-600 to-blue-600 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:from-teal-700 hover:to-blue-700 shadow-md"
                  >
                    {onboardIndex === onboardingSlides.length - 1 ? 'Get Started' : 'Next'} <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* SCREEN 3: AUTH LOGIN & ROLES OPTIONS */}
          {step === 'auth' && (
            <motion.div
              key="auth-screen"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex-1 flex flex-col justify-between"
            >
              <div className="text-center space-y-2">
                <h2 className="text-3xl font-extrabold text-slate-900">Secure Access</h2>
                <p className="text-xs text-slate-500">Firebase Authentication Gateway Integration</p>
              </div>

              {/* DEMO-READY QUICK ROLES (EXCELLENT FOR PRESENTATIONS) */}
              <div className="bg-gradient-to-r from-teal-50 to-blue-50 border border-teal-100 rounded-2xl p-4 space-y-3">
                <h3 className="text-xs font-bold text-teal-800 uppercase tracking-widest text-center flex items-center justify-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-teal-600 text-teal-600" /> Demo Quick Access Role Selection
                </h3>
                <p className="text-[11px] text-teal-800 text-center leading-normal">
                  Toggle roles easily here to experience the dual family syncing interface.
                </p>
                <div className="grid grid-cols-2 gap-2 pt-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedRole('elderly');
                      skipToDemo('elderly');
                    }}
                    className="p-3 bg-white hover:bg-teal-50 border border-slate-200 hover:border-teal-400 rounded-xl flex flex-col items-center justify-center text-center transition-all cursor-pointer shadow-sm group"
                  >
                    <UserCheck className="w-6 h-6 text-teal-600 mb-1 group-hover:scale-110 transition-transform" />
                    <span className="text-[11px] font-bold text-slate-800">Savitri Devi</span>
                    <span className="text-[9px] text-slate-400">Aging Patient View</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedRole('family');
                      skipToDemo('family');
                    }}
                    className="p-3 bg-white hover:bg-blue-50 border border-slate-200 hover:border-blue-400 rounded-xl flex flex-col items-center justify-center text-center transition-all cursor-pointer shadow-sm group"
                  >
                    <Users className="w-6 h-6 text-blue-600 mb-1 group-hover:scale-110 transition-transform" />
                    <span className="text-[11px] font-bold text-slate-800">Rahul Saha</span>
                    <span className="text-[9px] text-slate-400">Son Dashboard</span>
                  </button>
                </div>
              </div>

              {/* FIREBASE EMAIL/OTP LOGIN SHELL */}
              <div className="space-y-4 my-4">
                {authMode === 'options' && (
                  <div className="space-y-3">
                    <button
                      onClick={() => setAuthMode('otp')}
                      className="w-full py-3.5 border border-slate-200 rounded-xl text-slate-700 font-bold hover:bg-slate-50 transition-colors flex items-center justify-center gap-2"
                    >
                      <Smartphone className="w-5 h-5 text-slate-600" />
                      Sign In with Mobile & OTP
                    </button>
                    
                    <button
                      onClick={() => skipToDemo('elderly')}
                      className="w-full py-3.5 bg-slate-900 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-slate-800 transition-colors"
                    >
                      Continue with Google Account
                    </button>
                  </div>
                )}

                {authMode === 'otp' && (
                  <form onSubmit={otpSent ? handleVerifyOtp : handleSendOtp} className="space-y-3">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500 uppercase">Mobile Number</label>
                      <div className="relative">
                        <span className="absolute left-3 top-3.5 text-slate-400 font-bold text-sm">+91</span>
                        <input
                          type="tel"
                          disabled={otpSent}
                          placeholder="98765 43210"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                          className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500 disabled:opacity-50"
                          required
                        />
                      </div>
                    </div>

                    {otpSent && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-1"
                      >
                        <div className="flex justify-between items-center">
                          <label className="text-xs font-bold text-slate-500 uppercase">Simulated OTP Code</label>
                          <span className="text-[10px] text-teal-600 font-bold bg-teal-50 px-1.5 py-0.5 rounded animate-pulse">Auto-injected code</span>
                        </div>
                        <input
                          type="text"
                          maxLength={6}
                          placeholder="Enter 6-digit OTP"
                          value={otpCode}
                          onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                          className="w-full py-3 text-center border border-slate-200 rounded-xl text-lg font-bold text-slate-800 space-x-2 focus:outline-none focus:ring-2 focus:ring-teal-500"
                          required
                        />
                        <div className="flex justify-between py-1 text-[11px] text-slate-400">
                          <span>Resend OTP in 24 seconds</span>
                          <button type="button" onClick={() => setOtpSent(false)} className="text-teal-600 font-bold underline">Change Number</button>
                        </div>
                      </motion.div>
                    )}

                    <div className="flex gap-2.5 pt-2">
                      <button
                        type="button"
                        onClick={() => { setAuthMode('options'); setOtpSent(false); }}
                        className="px-4 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200"
                      >
                        Back
                      </button>
                      <button
                        type="submit"
                        className="flex-1 py-3 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-bold text-center transition-colors shadow"
                      >
                        {otpSent ? 'Confirm and Login' : 'Send One-Time OTP'}
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {/* SECURITY ASSURANCES */}
              <div className="text-center space-y-1">
                <p className="text-[10px] text-slate-400">
                  Demo includes automated routing state sync.
                </p>
                <div className="flex items-center justify-center gap-1 text-[10px] font-semibold text-teal-700">
                  <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
                  HIPAA-Compliant Encrypted Channel
                </div>
              </div>

            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
