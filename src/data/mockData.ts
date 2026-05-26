import { PatientProfile, Medicine, HealthMetric, AlertLog, VoiceAssistantLanguage } from '../types';

export const INITIAL_PATIENT: PatientProfile = {
  id: "P01",
  name: "Savitri Devi",
  age: 72,
  gender: "Female",
  bloodGroup: "O+",
  emergencyContactName: "Rahul Saha",
  emergencyContactPhone: "+91 98765 43210",
  relationship: "Son",
  healthScore: 88,
  adherenceRate: 91
};

export const INITIAL_MEDICINES: Medicine[] = [
  {
    id: "m1",
    name: "Metformin ER 500mg",
    dosage: "1 Pill",
    time: "08:15",
    period: "morning",
    taken: true,
    takenAt: "08:20",
    instructions: "Take with breakfast"
  },
  {
    id: "m2",
    name: "Amlodipine Besylate 5mg",
    dosage: "1 Pill",
    time: "09:00",
    period: "morning",
    taken: true,
    takenAt: "09:05",
    instructions: "Take after meal to control blood pressure"
  },
  {
    id: "m3",
    name: "Calcium carbonate + Vit D3",
    dosage: "1 Softgel",
    time: "13:30",
    period: "afternoon",
    taken: false,
    instructions: "Take after lunch with milk"
  },
  {
    id: "m4",
    name: "Atorvastatin 20mg",
    dosage: "1 Tablet",
    time: "21:30",
    period: "night",
    taken: false,
    instructions: "Take before bedtime for cholesterol control"
  }
];

export const HISTORICAL_METRICS: HealthMetric[] = [
  { date: "May 15", systolic: 122, diastolic: 80, heartRate: 72, sleepHours: 6.8, activitySteps: 3400, bloodSugar: 110 },
  { date: "May 16", systolic: 125, diastolic: 82, heartRate: 75, sleepHours: 7.2, activitySteps: 4100, bloodSugar: 115 },
  { date: "May 17", systolic: 128, diastolic: 81, heartRate: 78, sleepHours: 6.5, activitySteps: 3200, bloodSugar: 121 },
  { date: "May 18", systolic: 130, diastolic: 85, heartRate: 74, sleepHours: 5.9, activitySteps: 2800, bloodSugar: 130 }, // Stress day
  { date: "May 19", systolic: 124, diastolic: 83, heartRate: 71, sleepHours: 7.0, activitySteps: 4500, bloodSugar: 118 },
  { date: "May 20", systolic: 121, diastolic: 79, heartRate: 69, sleepHours: 7.5, activitySteps: 5100, bloodSugar: 108 },
  { date: "May 21", systolic: 123, diastolic: 80, heartRate: 72, sleepHours: 7.1, activitySteps: 4800, bloodSugar: 112 },
  { date: "May 22", systolic: 126, diastolic: 82, heartRate: 73, sleepHours: 6.9, activitySteps: 4200, bloodSugar: 116 },
  { date: "May 23", systolic: 122, diastolic: 78, heartRate: 70, sleepHours: 7.3, activitySteps: 4900, bloodSugar: 105 },
  { date: "May 24", systolic: 124, diastolic: 81, heartRate: 71, sleepHours: 7.2, activitySteps: 4600, bloodSugar: 110 }
];

export const INITIAL_ALERTS: AlertLog[] = [
  {
    id: "a1",
    timestamp: "2026-05-24T09:05:00Z",
    type: "info",
    message: "Morning medications (Metformin, Amlodipine) taken successfully.",
    resolved: true,
    resolvedAt: "2026-05-24T09:05:00Z"
  },
  {
    id: "a2",
    timestamp: "2026-05-23T14:15:00Z",
    type: "warning",
    message: "Calcium dose was missed or delayed beyond 45 minutes.",
    resolved: true,
    resolvedAt: "2026-05-23T14:40:00Z"
  },
  {
    id: "a3",
    timestamp: "2026-05-18T22:00:00Z",
    type: "emergency",
    message: "SOS pressed. Rahul Saha notified. Ambulance dispatch was standby. Cancelled by user in 45 seconds.",
    resolved: true,
    resolvedAt: "2026-05-18T22:01:00Z"
  }
];

export const MO_LANGUAGES: VoiceAssistantLanguage[] = [
  { code: 'en', name: 'English' },
  { code: 'hi', name: 'हिंदी (Hindi)' },
  { code: 'bn', name: 'বাংলা (Bengali)' }
];

export const VOICE_SUGGESTIONS = {
  en: [
    "What medicine should I take now?",
    "Call my son Rahul",
    "I feel dizzy and weak",
    "Show my health report"
  ],
  hi: [
    "मुझे अभी कौन सी दवा लेनी है?",
    "मेरे बेटे राहुल को बुलाओ",
    "मुझे चक्कर आ रहे हैं",
    "मेरी स्वास्थ्य रिपोर्ट दिखाओ"
  ],
  bn: [
    "আমার এখন কোন ওষুধটা খাওয়া উচিত?",
    "আমার ছেলে রাহুলকে ডাকো",
    "আমার মাথা ঘুরছে আর দুর্বল লাগছে",
    "আমার স্বাস্থ্যের রিপোর্ট দেখাও"
  ]
};
