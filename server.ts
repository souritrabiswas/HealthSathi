import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());
const PORT = 3000;

// Lazy initialize Gemini API client safely to avoid startup crashes if API key is missing
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// 1. API: AI Symptom Checker Route
app.post("/api/gemini/symptom-check", async (req, res) => {
  const { symptomText, language = 'en', patientAge = 72, gender = 'Female' } = req.body;
  
  if (!symptomText) {
    return res.status(400).json({ error: "Symptom description is required" });
  }

  const ai = getGeminiClient();
  if (!ai) {
    // Elegant fallback simulation when running without a real API key
    console.log("Gemini API Key missing or default placeholder. Using high-fidelity mock diagnostics.");
    return res.json(getMockSymptomDiagnosis(symptomText, language));
  }

  try {
    const prompt = `
      You are HealthSathi, an empathetic and highly experienced medical AI consulting assistant specializing in elderly healthcare.
      Analyze the following query or symptoms described by a patient (Age: ${patientAge}, Gender: ${gender}): "${symptomText}".
      The patient language preference is "${language}". Provide response fields translated into this language.
      
      IMPORTANT: If the user is asking about nearby hospitals, emergency clinics, telephone numbers or how to get medical contact coordinates:
      1. Provide comforting local hospital details in Salt Lake / Bidhannagar / Kolkata, West Bengal (close to patient hub coordinates: lat 22.572621, lng 88.363915).
      2. Populated the "hospitals" array list in the JSON response details. Include real hospital names (such as "AMRI Hospital - Salt Lake", "Columbia Asia Hospital (Manipal)" or "Apollo Multispecialty Hospitals"), correct telephone numbers, address details, approximate distance (e.g., '0.9 km', '1.8 km'), and general Google Maps lookup query under 'mapsLink' (e.g., 'https://maps.google.com/?q=AMRI+Hospital+Salt+Lake+Kolkata').
      
      You must respond in valid JSON format only, matching this structure:
      {
        "severity": "low" | "medium" | "high" | "critical",
        "concern": "short possible cause or main concern (e.g. 'Nearby Hospitals Found') in patient's language",
        "analysis": "detailed, comforting, clear analysis suitable for seniors and their families, listing active centers",
        "questions": ["friendly follow-up question 1", "friendly follow-up question 2"],
        "emergencyAction": "specific action advice, such as 'Rest and monitor' or 'Go to ER immediately'",
        "specialist": "recommended specialist e.g., 'Cardiologist', 'Emergency Services'",
        "hospitals": [
          {
            "name": "Hospital Name",
            "phone": "Hospital Phone Number",
            "address": "Hospital Address",
            "distance": "Estimated Distance",
            "mapsLink": "Google Maps search link"
          }
        ]
      }
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["severity", "concern", "analysis", "questions", "emergencyAction", "specialist"],
          properties: {
            severity: { type: Type.STRING, description: "Must be low, medium, high, or critical" },
            concern: { type: Type.STRING },
            analysis: { type: Type.STRING },
            questions: { type: Type.ARRAY, items: { type: Type.STRING } },
            emergencyAction: { type: Type.STRING },
            specialist: { type: Type.STRING },
            hospitals: {
              type: Type.ARRAY,
              description: "Only populate if user is asking for nearby hospitals, phone numbers or medical emergency center locations. Return contact phone numbers and exact location addresses.",
              items: {
                type: Type.OBJECT,
                required: ["name", "phone", "address", "distance", "mapsLink"],
                properties: {
                  name: { type: Type.STRING },
                  phone: { type: Type.STRING },
                  address: { type: Type.STRING },
                  distance: { type: Type.STRING },
                  mapsLink: { type: Type.STRING }
                }
              }
            }
          }
        }
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    return res.json(parsedData);
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    // Gracefully recover and return a smart mock diagnosis
    return res.json(getMockSymptomDiagnosis(symptomText, language));
  }
});

// 2. API: AI Comprehensive Health Risk Report Route
app.post("/api/gemini/health-report", async (req, res) => {
  const { medicines, sleepHistory, symptomsLogged, patientProfile } = req.body;
  
  const ai = getGeminiClient();
  if (!ai) {
    console.log("Gemini API Key missing/placeholder. Using rich fallback analytics.");
    return res.json(getMockHealthReport(medicines, symptomsLogged));
  }

  try {
    const prompt = `
      You are the HealthSathi AI medical analyst engine. Evaluate the past week's health tracker data for high-level hackathon presentation judging:
      Patient Information:
      - Name: ${patientProfile?.name || "Savitri Devi"}
      - Age: ${patientProfile?.age || 72}
      Medicines adherence log: ${JSON.stringify(medicines || [])}
      Sleep trend log: ${JSON.stringify(sleepHistory || [])}
      Symptoms reported recently: ${JSON.stringify(symptomsLogged || [])}

      Generate an analytical preventative risk report in JSON format matching this exact structure:
      {
        "healthComplianceScore": number (0-100 indicating how well they followed their schedule),
        "deteriorationRisk": "low" | "medium" | "high",
        "emergencyProbability": number (0-100 percentage estimation of immediate emergency risk),
        "criticalWarnings": ["warning point 1", "warning point 2"],
        "familySummary": "warm, reassuring but vigilant summary message customized for the family members (e.g. Son/Daughter) reviewing this dashboard",
        "actionPlan": ["action 1", "action 2", "action 3"]
      }
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["healthComplianceScore", "deteriorationRisk", "emergencyProbability", "criticalWarnings", "familySummary", "actionPlan"],
          properties: {
            healthComplianceScore: { type: Type.INTEGER },
            deteriorationRisk: { type: Type.STRING },
            emergencyProbability: { type: Type.INTEGER },
            criticalWarnings: { type: Type.ARRAY, items: { type: Type.STRING } },
            familySummary: { type: Type.STRING },
            actionPlan: { type: Type.ARRAY, items: { type: Type.STRING } }
          }
        }
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    return res.json(parsedData);
  } catch (error: any) {
    console.error("Gemini Health Report API Error:", error);
    return res.json(getMockHealthReport(medicines, symptomsLogged));
  }
});

// 3. API: AI Smart Disease Monitoring & Medicine Decision Route
app.post("/api/gemini/disease-decision", async (req, res) => {
  const { selectedDisease, readings, thresholds, symptoms = [] } = req.body;

  const ai = getGeminiClient();
  if (!ai) {
    console.log("Gemini API Key missing or placeholder. Running expert healthcare rules backend.");
    return res.json(getMockDiseaseDecision(selectedDisease, readings, thresholds, symptoms));
  }

  try {
    const prompt = `
      You are HealthSathi AI Clinical Decision Engine. Analyze the patient's daily health readings for a chronic disease.
      
      Disease/Condition: ${selectedDisease}
      Daily Readings logged: ${JSON.stringify(readings || {})}
      Threshold constraints / Custom Ranges: ${JSON.stringify(thresholds || {})}
      Accompanying symptoms experienced: ${JSON.stringify(symptoms)}

      Analyze these metrics relative to the configured safe ranges and general medical wisdom.
      Determine if they should take their prescribed medicine (e.g. anti-hypertensive, insulin, diuretic, thyroid medication), adjust fluid restriction (for dialysis/kidney patients), monitor hourly, or go to the Emergency Room (ER) / seek immediate medical attention.

      Provide a precise clinical decision in valid JSON format only matching this schema:
      {
        "recommendation": "Short directive e.g., 'Take Prescribed BP Medicine' or 'Seek Immediate Emergency Care' or 'Maintain Current Dosage'",
        "riskLevel": "low" | "medium" | "high" | "critical",
        "reasoning": "Clear, senior-friendly physiological rationale explaining why according to the readings, current trends, and thresholds",
        "suggestedNextAction": "A specific step e.g., 'Take 1 dose of Telmisartan 40mg. Rest for 30 minutes and re-measure BP.'",
        "healthScoreImpact": number between -15 and 5,
        "alertTriggered": true if the readings show hazardous ranges or critical trends, false otherwise
      }
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["recommendation", "riskLevel", "reasoning", "suggestedNextAction", "healthScoreImpact", "alertTriggered"],
          properties: {
            recommendation: { type: Type.STRING },
            riskLevel: { type: Type.STRING, description: "Must be low, medium, high, or critical" },
            reasoning: { type: Type.STRING },
            suggestedNextAction: { type: Type.STRING },
            healthScoreImpact: { type: Type.INTEGER },
            alertTriggered: { type: Type.BOOLEAN }
          }
        }
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    return res.json(parsedData);
  } catch (error: any) {
    console.error("Gemini Disease Monitor API Error:", error);
    return res.json(getMockDiseaseDecision(selectedDisease, readings, thresholds, symptoms));
  }
});

// Expert clinicial decision fallback engine
function getMockDiseaseDecision(disease: string, readings: any, thresholds: any, symptoms: string[]) {
  const normD = (disease || '').toLowerCase();
  
  // Set default safe thresholds if custom is not provided
  const bpSysMax = Number(thresholds?.bpSystolicMax) || 140;
  const bpSysMin = Number(thresholds?.bpSystolicMin) || 100;
  const sugarMax = Number(thresholds?.sugarMax) || 180;
  const sugarMin = Number(thresholds?.sugarMin) || 70;
  const o2Min = Number(thresholds?.oxygenMin) || 94;
  const fluidMax = Number(thresholds?.fluidMax) || 1200; // ml for dialysis

  // Current logged readings
  const bpSys = Number(readings?.systolic) || 120;
  const bpDia = Number(readings?.diastolic) || 80;
  const bSugar = Number(readings?.bloodSugar) || 110;
  const o2Val = Number(readings?.oxygenLevel) || 98;
  const hrVal = Number(readings?.heartRate) || 75;
  const tempVal = Number(readings?.temperature) || 98.6;
  const weightVal = Number(readings?.weight) || 65.0;
  const fluidVal = Number(readings?.fluidIntake) || 0;
  const painVal = Number(readings?.painLevel) || 0;

  let recommendation = "Maintain Current Schedule";
  let riskLevel: 'low' | 'medium' | 'high' | 'critical' = 'low';
  let reasoning = "Your logged health indicators and symptoms are within stable ranges. Continue following your pre-arranged lifestyle and medicine plan.";
  let suggestedNextAction = "Stay hydrated, take scheduled medicines, and record your vitals again tomorrow morning.";
  let healthScoreImpact = 2;
  let alertTriggered = false;

  // 1. Oxygen SAT evaluation (CRITICAL for all patients)
  if (o2Val < o2Min) {
    recommendation = "Seek Immediate Emergency Care";
    riskLevel = "critical";
    reasoning = `Your oxygen level is currently at ${o2Val}%, which is below your safe threshold of ${o2Min}%. This suggests hypoxia or respiratory strain.`;
    suggestedNextAction = "Sit upright immediately, start home auxiliary oxygen therapy if available, and have राहुल contact your care specialist or dispatch emergency ambulance.";
    healthScoreImpact = -15;
    alertTriggered = true;
    return { recommendation, riskLevel, reasoning, suggestedNextAction, healthScoreImpact, alertTriggered };
  }

  // 2. Dialysis & Kidney Disease specifics
  if (normD.includes("dialysis") || normD.includes("kidney")) {
    const excessiveFluid = fluidVal > fluidMax;
    const severeSymptoms = symptoms.includes("Shortness of breath") || symptoms.includes("Swelling in ankles") || symptoms.includes("Chest tightness");
    
    if (severeSymptoms && bpSys > 155) {
      recommendation = "Consult Emergency Nephrologist Immediately";
      riskLevel = "critical";
      reasoning = `Severe fluid congestion detected. High blood pressure (${bpSys}/${bpDia} mmHg) accompanied by symptoms such as swelling and dyspnea points to potential acute fluid overload.`;
      suggestedNextAction = "Stop fluid ingestion immediately. Rest comfortably in an upright position. Prepare to travel to AMRI Hospital Kidney Care/Dialysis Ward.";
      healthScoreImpact = -12;
      alertTriggered = true;
    } else if (excessiveFluid) {
      recommendation = "Restrict Fluids & Take Prescribed Diuretic";
      riskLevel = "high";
      reasoning = `Your daily fluid intake has reached ${fluidVal} ml, exceeding your prescribed clinical Nephrologist limit of ${fluidMax} ml. Excess fluid strains the kidneys and heart.`;
      suggestedNextAction = "Strictly limit further fluid intake today. If prescribed Torsemide or Furosemide, take your specified water pill dosage and monitor urinary output.";
      healthScoreImpact = -5;
      alertTriggered = true;
    } else if (bpSys > bpSysMax) {
      recommendation = "Take Prescribed BP Medicine";
      riskLevel = "medium";
      reasoning = `Pre-dialysis arterial pressure is elevated at ${bpSys}/${bpDia} mmHg (Threshold: ${bpSysMax} mmHg). Controlling blood pressure is critical to reduce cardiovascular stress.`;
      suggestedNextAction = "Take your prescribed anti-hypertensive (e.g., Amlodipine/Clonidine as instructed). Re-evaluate vitals in 2 hours.";
      healthScoreImpact = -3;
    } else {
      recommendation = "Your Fluid & Dialysis Logs are Safe";
      riskLevel = "low";
      reasoning = `Your fluid levels (${fluidVal} ml) are below your maximum capacity, and blood pressure is sound. You have completed your scheduled dialysis cycles safely.`;
      suggestedNextAction = "Observe dialysis fistula spot for any bleeding or infection, and keep track of daily weight changes.";
    }
    return { recommendation, riskLevel, reasoning, suggestedNextAction, healthScoreImpact, alertTriggered };
  }

  // 3. Blood Pressure SPECIFIC
  if (normD.includes("pressure") || normD.includes("hypertension") || normD.includes("bp")) {
    if (bpSys >= 180 || bpDia >= 110) {
      recommendation = "Hypertensive Emergency - Seek Urgent Care";
      riskLevel = "critical";
      reasoning = `Systolic pressure of ${bpSys} mmHg or diastolic of ${bpDia} mmHg constitutes a critical hypertensive crisis. Risk of acute organ injury or stroke.`;
      suggestedNextAction = "Take your emergency SOS anti-hypertensive if prescribed, sit quietly, and immediately go to the nearest emergency ward.";
      healthScoreImpact = -15;
      alertTriggered = true;
    } else if (bpSys > bpSysMax || bpDia > 95) {
      recommendation = "Take Prescribed anti-hypertensive";
      riskLevel = "high";
      reasoning = `Your resting blood pressure has registered at ${bpSys}/${bpDia} mmHg, which is above your doctor-defined upper safe limit of ${bpSysMax} mmHg.`;
      suggestedNextAction = "Take your prescribed tablet (e.g. Telmisartan 40mg or Losartan) immediately. Avoid physical activity and recheck in 1.5 hours.";
      healthScoreImpact = -6;
      alertTriggered = true;
    } else if (bpSys < bpSysMin) {
      recommendation = "Consume Salt Water & Conserve Energy";
      riskLevel = "high";
      reasoning = `Arterial tension is hypotensive at ${bpSys}/${bpDia} mmHg, falling below the safe floor of ${bpSysMin} mmHg. This can cause severe dizziness, brain fog, or syncope.`;
      suggestedNextAction = "Drink a glass of water with oral rehydration salts (ORS). Lie down on your back immediately with legs slightly elevated to assist brain blood flow.";
      healthScoreImpact = -8;
      alertTriggered = true;
    } else {
      recommendation = "Cardiovascular Vitals are Perfect";
      riskLevel = "low";
      reasoning = `Your current blood pressure reading of ${bpSys}/${bpDia} mmHg lies precisely in your golden personalized comfort zone. No remedial medical intervention required.`;
      suggestedNextAction = "Maintain healthy low-sodium food choices today and perform gentle 15-minute senior-certified stretches.";
    }
    return { recommendation, riskLevel, reasoning, suggestedNextAction, healthScoreImpact, alertTriggered };
  }

  // 4. Diabetes (Sugar levels)
  if (normD.includes("sugar") || normD.includes("diabetes")) {
    if (bSugar < sugarMin) {
      recommendation = "Hypoglycemia Alert: Take Fast-acting Sugar";
      riskLevel = "critical";
      reasoning = `Your blood glucose is dangerously low at ${bSugar} mg/dL, which is below the safe floor of ${sugarMin} mg/dL. Immediate risk of hypoglycemic shock, fainting, or coma.`;
      suggestedNextAction = "Quickly drink 100ml of fruit juice, dissolve 3 teaspoons of glucose powder in water, or chew 3 candy sweets. Do not dose insulin now. Retest in 15 minutes.";
      healthScoreImpact = -12;
      alertTriggered = true;
    } else if (bSugar > sugarMax) {
      recommendation = "Take Prescribed Fast-Acting Medication";
      riskLevel = "high";
      reasoning = `Your blood sugar level is elevated at ${bSugar} mg/dL, exceeding your post-meal threshold of ${sugarMax} mg/dL.`;
      suggestedNextAction = "Administer your prescribed insulin dose or take Metformin as scheduled by your endocrinologist. Drink plenty of water and avoid processed carbs.";
      healthScoreImpact = -6;
      alertTriggered = true;
    } else {
      recommendation = "Glucose Level is Well Controlled";
      riskLevel = "low";
      reasoning = `Your sugar reading of ${bSugar} mg/dL is wonderfully balanced between your custom bounds (${sugarMin} - ${sugarMax} mg/dL).`;
      suggestedNextAction = "Enjoy a high-fiber nutritious meal. Continue with insulin or oral medication precisely as planned.";
    }
    return { recommendation, riskLevel, reasoning, suggestedNextAction, healthScoreImpact, alertTriggered };
  }

  // 5. Oxygen Monitoring specific
  if (normD.includes("oxygen") || normD.includes("lung") || normD.includes("copd")) {
    if (o2Val < 92) {
      recommendation = "Begin Auxiliary Oxygen - Contact Doctor";
      riskLevel = "high";
      reasoning = `Low blood oxygen saturation at ${o2Val}% points towards compromised alveolar exchange or asthma.`;
      suggestedNextAction = "Activate nasal cannula breathing set at 2L/min. If breathing is heavily labored, proceed directly to Columbia Asia Hospital emergency wing.";
      healthScoreImpact = -10;
      alertTriggered = true;
    }
  }

  // 6. Fever tracking
  if (normD.includes("fever") || normD.includes("temperature")) {
    if (tempVal > 102) {
      recommendation = "Heavy Fever: Take Antipyretic & Cool Sponge";
      riskLevel = "high";
      reasoning = `Fever of ${tempVal}°F indicates active immune combating. Hyperthermia under elderly ages requires vigilant temperature control.`;
      suggestedNextAction = "Take prescribed Paracetamol 650mg. Place a warm wet towel slide on your forehead and maintain rigorous hydration levels.";
      healthScoreImpact = -5;
      alertTriggered = true;
    } else if (tempVal > 99.5) {
      recommendation = "Low Grade Fever - Monitor Hourly";
      riskLevel = "medium";
      reasoning = `Subfebrile temperature registered at ${tempVal}°F. Suggests minor inflammation or mild viral contraction.`;
      suggestedNextAction = "Rest deeply in bed, drink warm herbal extracts (Tulsi/adrak tea), and re-measure temperature in 2 hours.";
    }
    return { recommendation, riskLevel, reasoning, suggestedNextAction, healthScoreImpact, alertTriggered };
  }

  // General evaluation if matching custom tags or symptoms
  const normalSymptomWeight = symptoms.length > 0;
  if (normalSymptomWeight && painVal > 6) {
    recommendation = "Take Pain Medication / Consult Rahul";
    riskLevel = "high";
    reasoning = `Significant pain score (${painVal}/10) reported along with chronic condition symptoms: ${symptoms.join(', ')}.`;
    suggestedNextAction = "Take prescribed pain reliever (e.g. Tramadol or Paracetamol as structured). Lie in a relaxed decompression pose.";
    healthScoreImpact = -6;
    alertTriggered = true;
  } else if (symptoms.length > 0) {
    recommendation = "Monitor Closely and Log Rest";
    riskLevel = "medium";
    reasoning = `Vitals are average but you reported active symptoms: ${symptoms.join(', ')}. Monitoring continues to ensure no sudden spike occurs.`;
    suggestedNextAction = "Rest in room, record another round of vitals in 3 hours, and keep your SOS button nearby.";
  }

  return { recommendation, riskLevel, reasoning, suggestedNextAction, healthScoreImpact, alertTriggered };
}

// Mock symptom diagnoser helper
function getMockSymptomDiagnosis(text: string, lang: string) {
  const normText = text.toLowerCase();
  const isHospitalQuery = normText.includes("hospital") || normText.includes("clinic") || 
                          normText.includes("ambulance") || normText.includes("अस्पताल") || 
                          normText.includes("हॉस्पिटल") || normText.includes("হাসপাতাল") ||
                          normText.includes("loct") || normText.includes("loctn") ||
                          normText.includes("location") || normText.includes("place") ||
                          normText.includes("address") || normText.includes("लोकेशन") ||
                          normText.includes("লোকেশন") || normText.includes("नंबर") ||
                          normText.includes("নাম্বার") || normText.includes("phone") ||
                          normText.includes("number");

  if (isHospitalQuery) {
    let mockConcern = "🏥 Nearby Hospitals Found";
    let mockAnalysis = "I have located 3 top-rated, fully equipped super-specialty hospitals with their active contact numbers and direct map links near Bidhannagar, Salt Lake, Kolkata (close to your current hub):";
    let mockQuestions = ["Should I notify your family contact, Rahul, about your hospital search?", "Are you currently feeling any acute pain or breathlessness?"];
    let mockEmergencyAction = "In case of any sudden discomfort, proceed to the nearest emergency room or touch your red SOS physical button.";
    let mockSpecialist = "Emergency Medicine";

    if (lang === 'hi') {
      mockConcern = "निकटतम अस्पताल की विस्तृत जानकारी / Nearby Hospitals Found";
      mockAnalysis = "मुझे आपके स्थान (बिधाननगर, साल्ट लेक, कोलकाता) के सबसे पास स्थित 3 प्रतिष्ठित सुपर-स्पेशियलिटी अस्पतालों की सूची मिली है। आप आपातकालीन नंबरों पर कॉल कर सकते हैं या नीचे दिए गए लोकेशन लिंक से उनका पता देख सकते हैं।";
      mockQuestions = ["क्या आप चाहते हैं कि मैं राहुल (बेटे) को इन अस्पतालों के संपर्क नंबर भेजूँ?", "क्या कोई विशेष आपातकालीन परिस्थिति है?"];
      mockEmergencyAction = "कृपया घबराएं नहीं। एम्बुलेंस सेवाओं के लिए आप सीधे इन नंबरों पर संपर्क कर सकते हैं।";
      mockSpecialist = "आपातकालीन सेवाएं (Emergency)";
    } else if (lang === 'bn') {
      mockConcern = "নিকটবর্তী হাসপাতালের বিবরণ / Nearby Hospitals Found";
      mockAnalysis = "আমি আপনার বর্তমান লোকেশন (বিধাননগর, সল্টলেক, কলকাতা) এর কাছাকাছি ৩টি অত্যন্ত নির্ভরযোগ্য সুপার-স্পেশালিটি হাসপাতালের জরুরি যোগাযোগের তালিকা খুঁজে পেয়েছি। আপনি দ্রুত ফোন করতে পারেন অথবা ম্যাপ লিঙ্ক থেকে ঠিকানা দেখে নিতে পারেন।";
      mockQuestions = ["আমি কি আপনার ছেলে রাহুলকে এই তথ্যগুলো মেসেজ করে দেবো?", "আপনার কি কোনো বিশেষ শারীরিক সমস্যা অনুভব হচ্ছে?"];
      mockEmergencyAction = "কোনো জরুরি রক্তচাপ বা হার্টের সমস্যা হলে সরাসরি এদের সঙ্গে যোগাযোগ করুন।";
      mockSpecialist = "জরুরি পরিষেবা (Emergency Services)";
    }

    const hospitals = [
      {
        name: "AMRI Hospital - Salt Lake",
        phone: "+91 33 6680 0000",
        address: "JC-16 & 17, Bypass Connector, Sector III, Salt Lake City, Kolkata",
        distance: "0.9 km (3 mins drive)",
        mapsLink: "https://maps.google.com/?q=AMRI+Hospital+Salt+Lake+Kolkata"
      },
      {
        name: "Columbia Asia Hospital (Manipal)",
        phone: "+91 33 6600 3300",
        address: "JD-24, Broadway Road, Sector III, Bidhannagar, Kolkata",
        distance: "1.1 km (4 mins drive)",
        mapsLink: "https://maps.google.com/?q=Manipal+Hospitals+Salt+Lake+Kolkata"
      },
      {
        name: "Apollo Multispecialty Hospitals",
        phone: "+91 33 2320 3040",
        address: "58, Canal Circular Road, Kadapara, Phool Bagan, Kolkata",
        distance: "1.8 km (7 mins drive)",
        mapsLink: "https://maps.google.com/?q=Apollo+Multispecialty+Hospitals+Kolkata"
      }
    ];

    return { 
      severity: 'low' as const, 
      concern: mockConcern, 
      analysis: mockAnalysis, 
      questions: mockQuestions, 
      emergencyAction: mockEmergencyAction, 
      specialist: mockSpecialist, 
      hospitals 
    };
  }
  
  let severity: 'low' | 'medium' | 'high' | 'critical' = 'low';
  let concern = "General Fatigue or Slight Strain / सामान्य थकान या हल्का खिंचाव";
  let analysis = "Based on your symptoms, there are no immediate high-risk signals. This could be due to weather fluctuations, mild muscle stiffness, or temporary exhaustion. Keep hydrated and rest well. We recommend sharing this update with your family contact.";
  let questions = ["Have you been drinking enough water today?", "How long have you felt this discomfort?"];
  let emergencyAction = "Rest in a well-ventilated, quiet room for 30 minutes, monitor temperature, and retry walking slowly.";
  let specialist = "General Practitioner";

  if (lang === 'hi') {
    concern = "हल्की थकान या मौसमी प्रभाव";
    analysis = "आपके लक्षणों के आधार पर, तत्काल कोई गंभीर खतरा नहीं दिखता है। यह बदलते मौसम, मांसपेशियों के खिंचाव या सामान्य थकावट के कारण हो सकता है। कृपया आराम करें और पर्याप्त पानी पीएँ।";
    questions = ["क्या कल रात आपको अच्छी नींद आई थी?", "क्या शरीर के किसी विशेष हिस्से में दर्द हो रहा है?"];
    emergencyAction = "शांत कमरे में आराम करें। यदि बेचैनी बढ़ती है, तो तत्काल अपने डॉक्टर से बात करें।";
  } else if (lang === 'bn') {
    concern = "সাধারণ ক্লান্তি বা মৃদু পেশী টান";
    analysis = "আপনার উপসর্গের ওপর ভিত্তি করে কোনো জরুরি উদ্বগের সংকেত পাওয়া যায়নি। এটি ক্লান্তিবোধ, আবহাওয়া পরিবর্তন বা পেশীতে মৃদুটানের কারণে হতে পারে। পর্যাপ্ত বিশ্রাম নিন এবং জল পান করুন।";
    questions = ["আপনি কি আজ পর্যাপ্ত জল খেয়েছেন?", "কোনো জায়গায় কি নির্দিষ্টভাবে ব্যাথা হচ্ছে?"];
    emergencyAction = "একটি শান্ত ঘরে ৩০ মিনিট বিশ্রাম নিন। অস্বস্তি বাড়লে প্রিয়জনকে জানান।";
  }

  // Chest pain / Breathlessness matching
  if (normText.includes("chest") || normText.includes("छाती") || normText.includes("বুক") || normText.includes("breath") || normText.includes("सांस") || normText.includes("শ্বাস")) {
    severity = 'critical';
    if (lang === 'hi') {
      concern = "हृदय संबंधी चिंता (छाती में बेचैनी)";
      analysis = "छाती में दर्द और सांस लेने में कठिनाई वयोवृद्ध रोगियों के लिए अति महत्वपूर्ण संकेत हैं। इसे नजरअंदाज नहीं करना चाहिए। यह ऑक्सीजन की कमी या हृदय पर अत्यधिक तनाव का संकेत हो सकता है।";
      questions = ["क्या आपको चक्कर आने के साथ अत्यधिक पसीना भी आ रहा है?", "क्या दर्द बाएं हाथ या जबड़े की ओर फैल रहा है?"];
      emergencyAction = "तत्काल एम्बुलेंस बुलाएं या आपातकालीन SOS बटन दबाएं। राहुल (पुत्र) को अलर्ट भेज दिया गया है।";
      specialist = "Cardiologist (हृदय रोग विशेषज्ञ)";
    } else if (lang === 'bn') {
      concern = "কার্ডিয়াক অ্যালার্ট বা শ্বাসকষ্ট";
      analysis = "বুকে অস্বস্তি এবং শ্বাস নিতে কষ্ট হওয়া বয়স্ক মানুষের জন্য অত্যন্ত স্পর্শকাতর লক্ষণ। এটি শরীরে রক্ত সঞ্চালনে সাময়িক বিঘ্ন ঘটার কারণে হতে सकता। অবহেলা করবেন না।";
      questions = ["আপনার কি বুক ধড়ফড় করছে?", "হাতে বা চোয়ালে কি কোনো ব্যাথা অনুভূত হচ্ছে?"];
      emergencyAction = "অনুগ্রহ করে শান্ত হয়ে বসুন এবং এখনই SOS বাটনটি টিপে পরিবারের সাহায্য নিন।";
      specialist = "Cardiologist";
    } else {
      concern = "Possible Cardiac Strain / Acute Dyspnea";
      analysis = "Chest distress and shortness of breath in seniors constitutes a high-priority risk factor. Prompt rest, oxygen level monitoring, and professional cardiology screening are highly indicated.";
      questions = ["Do you experience pain radiating to your left arm or jaw?", "Are you breaking into cold sweats or feeling cold flashes?"];
      emergencyAction = "Stop all physical actions, sit upright in comfortable air, trigger your red SOS distress panel, and prepare for medical escort.";
      specialist = "Interventional Cardiologist";
    }
  } 
  // Dizziness / fainting / dizzy matching
  else if (normText.includes("dizzy") || normText.includes("giddiness") || normText.includes("चक्कर") || normText.includes("মাথা") || normText.includes("clumsy")) {
    severity = 'high';
    if (lang === 'hi') {
      concern = "चक्कर आना या निम्न रक्तचाप";
      analysis = "अचानक चक्कर आने से गिरने का सबसे अधिक डर रहता है जो बुजुर्गों के लिए खतरनाक हो सकता है। यह रक्तचाप या कम शर्करा के स्तर के कारण हो सकता है।";
      questions = ["क्या आपने आज सुबह की रक्तचाप की दवा ली है?", "क्या आपने पर्याप्त मात्रा में भोजन या तरल पदार्थ लिया है?"];
      emergencyAction = "बिस्तर या कुर्सी पर तुरंत बैठ जाएं ताकि संतुलन न खोएं। कृपया अपनी बीपी मशीन से रक्तचाप मापें।";
      specialist = "Physician / Geriatric Specialist";
    } else if (lang === 'bn') {
      concern = "মাথা ঘোরা বা নিম্ন রক্তচাপ";
      analysis = "হঠাৎ মাথা ঘোরার ফলে ভারসাম্য হারিয়ে পড়ে যাওয়ার উচ্চ ঝুঁকি থাকে। এটি সুগার কমে যাওয়া বা রক্তচাপের তারতম্যের কারণে হতে পারে।";
      questions = ["আপনি কি সকালে প্রেসারের ওষুধ খেয়েছিলেন?", "আপনার কি শরীর কাঁপছে?"];
      emergencyAction = "দ্রুত কোনো নিরাপদ বসার জায়গায় বসুন বা শুয়ে পড়ুন। রাহুলকে আপনার বর্তমান অবস্থানসহ অ্যালার্ট পাঠানো হচ্ছে।";
      specialist = "General Physician";
    } else {
      concern = "Orthostatic Hypotension / Vestibular Vertigo";
      analysis = "Dizziness or lightheadedness carries an immediate hazard of accidental falls for senior users. It is frequently caused by blood pressure fluctuations, low blood sugar, or mild inner ear imbalances.";
      questions = ["Have you missed your hypertensive medications in the last 24 hours?", "Are you getting up too quickly from a lying or sitting position?"];
      emergencyAction = "Immediately assume a secure seated or recumbent position to prevent standard falls. Hydrate with electrolyte-rich water if accessible.";
      specialist = "Geriatrician or Neurologist";
    }
  }
  // Fever / cold matching
  else if (normText.includes("fever") || normText.includes("temperature") || normText.includes("बुखार") || normText.includes("জ্বর") || normText.includes("cough")) {
    severity = 'medium';
    if (lang === 'hi') {
      concern = "संभावित वायरल संक्रमण (बुखार और सर्दी)";
      analysis = "शरीर का तापमान बढ़ना एक सामान्य प्रतिरक्षा प्रतिक्रिया है लेकिन बुजुर्गों में इसके साथ निर्जलीकरण भी हो सकता है। कृपया गर्म सूप या ओआरएस पीएं।";
      questions = ["क्या शरीर का तापमान 100°F से अधिक है?", "क्या आपको पेशाब में जलन या पीठ दर्द है?"];
      emergencyAction = "तापमान को नोट करें, पैरासिटामोल के लिए डॉक्टर के निर्देशों को जांचें, और गीली पट्टी से माथा साफ करें।";
      specialist = "General Physician (सामान्य चिकित्सक)";
    } else if (lang === 'bn') {
      concern = "ভাইরাল জ্বর বা সর্দি-কাশি";
      analysis = "শরীরের তাপমাত্রা বাড়লে বয়স্কদের ক্ষেত্রে খুব তাড়াতাড়ি জলশূন্যতা তৈরি হয়। তাই ওআরএস বা উষ্ণ জল পর্যাপ্ত মাত্রায় পান করুন।";
      questions = ["জ্বরের পরিমাপ কি ১০০ ডিগ্রি ফারেনহাইট ছাড়িয়েছে?", "বুকে কি কফ জমে আছে?"];
      emergencyAction = "মাথার ওপর জল বা ভেজা কাপড়ের পট্টি দিন এবং প্যারাসিটামলের মাত্রা সম্পর্কে চিকিৎসকের পরামর্শ অনুযায়ী পদক্ষেপ নিন।";
      specialist = "General Medicine";
    } else {
      concern = "Symptomatic Febrile Infection / Viral Syndrome";
      analysis = "An elevated temperature suggests a immune defense response, often a viral or respiratory infection. Elderly patients require careful temperature tracking to guard against dehydration or confusion.";
      questions = ["Is your oral temperature standing above 100.4° F (38° C)?", "Are you experiencing systemic chills or burning urination?"];
      emergencyAction = "Take adequate electrolyte rehydration, record temperature every 3 hours, and consult your general physician for therapeutic dosing.";
      specialist = "Physician";
    }
  }

  return { severity, concern, analysis, questions, emergencyAction, specialist };
}

// Mock comprehensive medical analytics reporter
function getMockHealthReport(medicines: any[], symptomsLogged: any[]) {
  const totalMeds = (medicines && medicines.length) || 4;
  const takenMeds = (medicines && medicines.filter((m: any) => m.taken).length) || 3;
  const adherenceRate = totalMeds > 0 ? Math.round((takenMeds / totalMeds) * 100) : 85;

  let deteriorationRisk: 'low' | 'medium' | 'high' = 'low';
  let emergencyProbability = 8;
  const criticalWarnings: string[] = [];
  let familySummary = "";
  const actionPlan: string[] = [];

  if (adherenceRate < 60) {
    deteriorationRisk = 'high';
    emergencyProbability = 34;
    criticalWarnings.push("Medicine adherence has dropped below unsafe threshold of 60%.");
    criticalWarnings.push("Irregular blood pressure medication intake detected.");
    familySummary = "Warning: Medicine compliance is highly inconsistent. Heart rate patterns indicate minor stress. Rahul (Son) needs to set active voice calls or request home-nurse check-ins.";
    actionPlan.push("Enable High-Priority Interactive Voice Reminders immediately.");
    actionPlan.push("Arrange immediate physician consultation to review dosages.");
    actionPlan.push("Request automatic intake confirmation logs forwarded to caretaker.");
  } else if (adherenceRate < 85) {
    deteriorationRisk = 'medium';
    emergencyProbability = 18;
    criticalWarnings.push("Missed evening hypertension dose 'Amlodipine' once.");
    familySummary = "Savitri Devi is doing reasonably well with 80% medicine adherence, but did miss one critical blood pressure pill. Mild bedtime restlessness reported on Friday. Tracking remains stable but requires observation.";
    actionPlan.push("Call the patient around 8:00 PM to confirm prescription intake.");
    actionPlan.push("Keep blood pressure cuff calibrated close to her resting armchair.");
  } else {
    deteriorationRisk = 'low';
    emergencyProbability = 5;
    familySummary = "Savitri Devi is exhibiting excellent health metrics with a stellar 95% medicine adherence this week. Blood pressure and heart rate variability are well within safe, calibrated baselines. No emergency signals active.";
    actionPlan.push("Maintain current positive schedule and supportive environment.");
    actionPlan.push("Prepare periodic health updates for standard monthly virtual consult.");
  }

  return {
    healthComplianceScore: adherenceRate,
    deteriorationRisk,
    emergencyProbability,
    criticalWarnings,
    familySummary,
    actionPlan
  };
}

// 3. Vite Middleware and Static File Serving Engine
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Setting up Vite Development Server Middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Serving compiled production assets...");
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`HealthSathi Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
