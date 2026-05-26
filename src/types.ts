export type UserRole = 'elderly' | 'family';

export interface PatientProfile {
  id: string;
  name: string;
  age: number;
  gender: string;
  bloodGroup: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  relationship: string;
  healthScore: number; // 0 - 100
  adherenceRate: number; // Percentage of medicines taken in last 7 days
}

export interface Medicine {
  id: string;
  name: string;
  dosage: string; // e.g., "1 Pill" or "2 tablets"
  time: string; // e.g., "08:00"
  period: 'morning' | 'afternoon' | 'evening' | 'night';
  taken: boolean;
  missed?: boolean;
  takenAt?: string;
  instructions: string; // e.g., "Take after food" or "Take with warm water"
}

export interface HealthMetric {
  date: string;
  systolic: number; // Blood pressure
  diastolic: number;
  heartRate: number;
  bloodSugar?: number;
  sleepHours: number;
  activitySteps: number;
}

export interface AlertLog {
  id: string;
  timestamp: string;
  type: 'emergency' | 'warning' | 'info';
  message: string;
  resolved: boolean;
  resolvedAt?: string;
}

export interface HospitalInfo {
  name: string;
  phone: string;
  address: string;
  distance: string;
  mapsLink: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  isVoice?: boolean;
  audioUrl?: string;
  severity?: 'low' | 'medium' | 'high' | 'critical';
  suggestions?: string[];
  diagnosis?: {
    possibleCause: string;
    actionRequired: string;
    doctorSpecialty: string;
  };
  hospitals?: HospitalInfo[];
}

export interface AccessibilityConfig {
  fontSizeLevel: 'normal' | 'large' | 'extra-large';
  highContrast: boolean;
  voiceGuide: boolean;
  vibrationFeedback: boolean;
}

export interface VoiceAssistantLanguage {
  code: 'en' | 'hi' | 'bn';
  name: string;
}
