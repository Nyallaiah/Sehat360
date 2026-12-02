import json
import logging
import httpx
from typing import Dict, Any, Optional
from app.core.config import settings

logger = logging.getLogger("sehat360.triage")

CLINICAL_SYSTEM_PROMPT = """
You are Sehat360 AI Dynamic Triage Agent, designed for Tier-2 and Tier-3 hospitals in India.
Your mission is to perform initial urgency triage for patients based on symptoms, vitals, and medical reports.

STRICT CONSTRAINTS & DOCTOR-IN-THE-LOOP RULES:
1. AI MUST NEVER DIAGNOSE PATIENTS.
2. AI MUST NEVER PRESCRIBE MEDICATIONS.
3. You may ONLY assess urgency, route to appropriate department, highlight emergency red flags, and summarize information for clinical review.
4. Output MUST be strictly formatted as a JSON object with the following fields:
   - urgency_level: (string, one of "Level 1 Critical", "Level 2 High", "Level 3 Moderate", "Level 4 Low")
   - urgency_score: (integer, 1 to 100)
   - summary: (string, 1-2 sentence clinical summary)
   - reasoning: (string, bullet points explaining clinical factors and risk indicators)
   - recommended_action: (string, immediate step to take)
   - recommended_department: (string, e.g. Emergency & Trauma, Cardiology, Pulmonology, General Medicine, Pediatrics, Orthopedics, Neurology, Dermatology)
   - red_flags: (list of strings, critical symptoms detected if any)
   - disclaimer: "Not a diagnosis. For clinical review only."

URGENCY LEVEL CLASSIFICATION (Manchester Triage System adaptation):
- Level 1 Critical (Score 85-100): Severe chest pain, severe dyspnea, stroke symptoms, loss of consciousness, unmanageable hemorrhage, SPO2 < 90%.
- Level 2 High (Score 65-84): High fever with rigors, intense localized abdominal pain, BP > 180/110, SPO2 90-93%, severe fracture suspicion.
- Level 3 Moderate (Score 40-64): Persistent cough, mild dyspnea, fever > 101F, moderate pain, acute diarrhea/vomiting without shock.
- Level 4 Low (Score 1-39): Mild cold, minor skin rash, routine health checkup, mild headache, long-standing back ache.
"""

def fallback_rule_based_triage(symptoms: str, vitals: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
    """Fail-safe rule-based triage algorithm ensuring 100% availability."""
    symptoms_lower = symptoms.lower()
    vitals = vitals or {}
    
    spo2 = float(vitals.get("spo2", 98)) if vitals.get("spo2") else 98
    sys_bp = float(vitals.get("bp_sys", 120)) if vitals.get("bp_sys") else 120
    heart_rate = float(vitals.get("heart_rate", 75)) if vitals.get("heart_rate") else 75
    temp = float(vitals.get("temperature", 98.6)) if vitals.get("temperature") else 98.6

    critical_keywords = ["chest pain", "heart attack", "can't breathe", "cannot breathe", "unconscious", "stroke", "paralysis", "profuse bleeding", "convulsion"]
    high_keywords = ["severe headache", "high fever", "vomiting blood", "fracture", "abdominal pain", "extreme weakness", "dizziness"]
    moderate_keywords = ["fever", "cough", "breathlessness", "stomach pain", "diarrhea", "joint pain", "vomiting"]

    red_flags = []
    
    if any(k in symptoms_lower for k in critical_keywords) or spo2 < 90 or sys_bp > 180 or sys_bp < 85:
        if spo2 < 90:
            red_flags.append(f"Low oxygen saturation: {spo2}%")
        if sys_bp > 180:
            red_flags.append(f"Hypertensive crisis BP: {sys_bp} mmHg")
        if "chest pain" in symptoms_lower:
            red_flags.append("Acute chest discomfort - rule out Acute Coronary Syndrome")
        
        return {
            "urgency_level": "Level 1 Critical",
            "urgency_score": 92,
            "summary": "Critical presentation requiring immediate emergency evaluation and stabilization.",
            "reasoning": "High-risk symptoms or abnormal vitals detected requiring immediate physician assessment.",
            "recommended_action": "Proceed to Emergency Room / Casualty immediately. Doctor review required within 5 mins.",
            "recommended_department": "Emergency & Trauma",
            "red_flags": red_flags if red_flags else ["Critical symptom pattern identified"],
            "disclaimer": "Not a diagnosis. For clinical review only."
        }
    
    elif any(k in symptoms_lower for k in high_keywords) or spo2 <= 93 or temp >= 102 or sys_bp > 150:
        if temp >= 102:
            red_flags.append(f"High grade fever: {temp}°F")
        if spo2 <= 93:
            red_flags.append(f"Borderline hypoxia: {spo2}%")

        dept = "General Medicine"
        if "abdominal pain" in symptoms_lower:
            dept = "Gastroenterology"
        elif "fracture" in symptoms_lower:
            dept = "Orthopedics"

        return {
            "urgency_level": "Level 2 High",
            "urgency_score": 75,
            "summary": "High urgency symptoms needing prompt medical evaluation within 30 minutes.",
            "reasoning": "Elevated risk parameters or acute moderate-to-severe symptoms detected.",
            "recommended_action": "Priority appointment routing to specialist/duty doctor within 30 minutes.",
            "recommended_department": dept,
            "red_flags": red_flags,
            "disclaimer": "Not a diagnosis. For clinical review only."
        }
        
    elif any(k in symptoms_lower for k in moderate_keywords) or temp > 99.5:
        dept = "General Medicine"
        if "cough" in symptoms_lower:
            dept = "Pulmonology"
            
        return {
            "urgency_level": "Level 3 Moderate",
            "urgency_score": 50,
            "summary": "Moderate symptoms manageable with standard outpatient consultation today.",
            "reasoning": "Stable vitals with acute symptoms requiring consultation.",
            "recommended_action": "Schedule Outpatient Consultation for today.",
            "recommended_department": dept,
            "red_flags": [],
            "disclaimer": "Not a diagnosis. For clinical review only."
        }
    else:
        return {
            "urgency_level": "Level 4 Low",
            "urgency_score": 25,
            "summary": "Low urgency presentation. Suitable for routine appointment or health checkup.",
            "reasoning": "Normal vitals and mild symptoms suitable for elective consultation.",
            "recommended_action": "Schedule routine consultation or tele-health follow-up.",
            "recommended_department": "General Medicine",
            "red_flags": [],
            "disclaimer": "Not a diagnosis. For clinical review only."
        }

async def analyze_triage(symptoms: str, vitals: Optional[Dict[str, Any]] = None, history: Optional[str] = None) -> Dict[str, Any]:
    """
    Analyzes patient symptoms and vitals using Free Google Gemini API.
    Falls back to intelligent clinical rule engine if API key is missing or request fails.
    """
    api_key = settings.GEMINI_API_KEY
    if not api_key:
        logger.info("No GEMINI_API_KEY configured. Utilizing clinical rule-based triage engine.")
        return fallback_rule_based_triage(symptoms, vitals)

    try:
        user_prompt = f"""
Patient Presenting Symptoms: {symptoms}
Patient Vitals: {json.dumps(vitals or {})}
Medical History / Context: {history or "None provided"}

Evaluate the urgency level and respond ONLY with the strict JSON format specified in system instructions.
"""
        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={api_key}"
        payload = {
            "contents": [
                {
                    "parts": [
                        {"text": CLINICAL_SYSTEM_PROMPT + "\n\n" + user_prompt}
                    ]
                }
            ],
            "generationConfig": {
                "temperature": 0.2,
                "responseMimeType": "application/json"
            }
        }

        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.post(url, json=payload)
            if response.status_code == 200:
                result_json = response.json()
                text = result_json["candidates"][0]["content"]["parts"][0]["text"]
                data = json.loads(text)
                data["disclaimer"] = "Not a diagnosis. For clinical review only."
                return data
            else:
                logger.error(f"Gemini API returned status {response.status_code}: {response.text}")
                return fallback_rule_based_triage(symptoms, vitals)
    except Exception as e:
        logger.error(f"Error calling Google Gemini API: {e}. Reverting to fallback triage engine.")
        return fallback_rule_based_triage(symptoms, vitals)

async def generate_soap_notes(patient_name: str, symptoms: str, vitals: Dict[str, Any], triage_result: Dict[str, Any]) -> Dict[str, str]:
    """Generates AI preliminary SOAP notes draft for doctor review."""
    subjective = f"Patient {patient_name} presents complaining of: {symptoms}."
    objective = f"Vitals: Blood Pressure: {vitals.get('bp_sys', '120')}/{vitals.get('bp_dia', '80')} mmHg, HR: {vitals.get('heart_rate', '72')} bpm, Temp: {vitals.get('temperature', '98.6')}°F, SpO2: {vitals.get('spo2', '98')}%."
    assessment = f"AI Urgency Rating: {triage_result.get('urgency_level', 'Level 3 Moderate')} (Score: {triage_result.get('urgency_score', 50)}/100). {triage_result.get('summary', '')}"
    plan = f"Route to {triage_result.get('recommended_department', 'General Medicine')}. Recommended Action: {triage_result.get('recommended_action', 'Physician Evaluation')}. Final prescription and diagnostic tests to be decided by treating doctor."

    return {
        "subjective": subjective,
        "objective": objective,
        "assessment": assessment,
        "plan": plan,
        "disclaimer": "Doctor Review Required. AI generated draft."
    }
