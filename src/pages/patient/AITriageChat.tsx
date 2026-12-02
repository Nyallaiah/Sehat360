import React, { useState, useRef, useEffect } from 'react';
import { useMockData } from '../../context/MockDataContext';
import { api } from '../../services/api';
import type { TriageResult } from '../../services/api';
import type { TriageAssessment } from '../../types';
import { BrainCircuit, Send, ShieldAlert, ArrowRight } from 'lucide-react';


interface AITriageChatProps {
  onNavigate: (page: string, params?: any) => void;
}

interface Message {
  sender: 'ai' | 'user';
  text: string;
  type?: 'form' | 'result';
  assessment?: TriageAssessment;
  backendTriage?: TriageResult;
}

export const AITriageChat: React.FC<AITriageChatProps> = ({ onNavigate }) => {
  const { submitTriageAssessment } = useMockData();
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: 'ai',
      text: 'Hello! I am the Sehat360 AI Triage Agent powered by Google Gemini AI. I evaluate symptom urgency, detect red-flag emergencies, and route you to the appropriate medical department. To get started, please confirm your age and gender:'
    },
    {
      sender: 'ai',
      text: '',
      type: 'form'
    }
  ]);

  const [age, setAge] = useState('30');
  const [gender, setGender] = useState('Male');
  const [symptomInput, setSymptomInput] = useState('');
  
  const [chatStep, setChatStep] = useState<'info' | 'symptoms' | 'complete'>('info');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleInfoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!age || isNaN(Number(age)) || Number(age) <= 0) return;

    setMessages((prev) => {
      const filtered = prev.filter(m => m.type !== 'form');
      return [
        ...filtered,
        { sender: 'user', text: `Age: ${age}, Gender: ${gender}` },
        { sender: 'ai', text: 'Thank you. Please describe your current symptoms in detail (e.g. severe chest pain, high fever with chills, persistent cough, breathlessness):' }
      ];
    });
    setChatStep('symptoms');
  };

  const handleSymptomSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!symptomInput.trim()) return;

    const symptoms = symptomInput;
    setSymptomInput('');

    // Add user message
    setMessages((prev) => [...prev, { sender: 'user', text: symptoms }]);
    setIsTyping(true);

    try {
      // Direct call to Python FastAPI backend Google Gemini AI Triage Engine
      const response = await api.triage.assess(symptoms, { age: Number(age), gender });
      const bt = response.triage;
      
      // Also record in local context for compatibility
      const assessment = await submitTriageAssessment(Number(age), gender, symptoms);
      
      setIsTyping(false);
      setMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: `Google Gemini AI Triage evaluation complete. Assigned Urgency: ${bt.urgency_level} (Score: ${bt.urgency_score}/100).`,
          type: 'result',
          assessment,
          backendTriage: bt
        }
      ]);
      setChatStep('complete');
    } catch (err) {
      setIsTyping(false);
    }
  };

  const handleReset = () => {
    setMessages([
      {
        sender: 'ai',
        text: 'Hello! I am the Sehat360 AI Triage Agent. I can evaluate the urgency of your symptoms and route you to the appropriate medical department. To get started, please confirm your age and gender:'
      },
      {
        sender: 'ai',
        text: '',
        type: 'form'
      }
    ]);
    setChatStep('info');
    setSymptomInput('');
  };

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-8.5rem)] flex flex-col bg-white border border-slate-200/50 rounded-2xl shadow-sm overflow-hidden">
      
      {/* Bot Chat Header */}
      <div className="bg-slate-900 text-white p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-cyan-700 rounded-xl text-white">
            <BrainCircuit className="h-5 w-5" />
          </div>
          <div>
            <span className="font-bold text-sm block">AI Triage Co-Pilot</span>
            <span className="text-[10px] text-cyan-200 flex items-center gap-1 font-medium">
              <span className="h-1.5 w-1.5 rounded-full bg-green-400 animate-ping" />
              Active Assessment Engine
            </span>
          </div>
        </div>
        <button
          onClick={handleReset}
          className="text-xs border border-slate-700 hover:bg-slate-800 px-3 py-1.5 rounded-lg transition-colors font-semibold"
        >
          Reset Session
        </button>
      </div>

      {/* Safety warning disclaimer */}
      <div className="bg-amber-50 border-b border-amber-100 p-3 flex gap-2 items-center text-amber-800 text-[11px] font-semibold">
        <ShieldAlert className="h-4.5 w-4.5 text-brand-warning shrink-0" />
        <span>Important Disclaimer: This tool does not provide medical diagnosis. Consult a licensed healthcare professional.</span>
      </div>

      {/* Message Feed Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
        
        {messages.map((m, i) => {
          const isAI = m.sender === 'ai';
          return (
            <div key={i} className={`flex ${isAI ? 'justify-start' : 'justify-end'} animate-in fade-in duration-200`}>
              
              {isAI && (
                <div className="h-8 w-8 rounded-lg bg-cyan-800 text-white flex items-center justify-center font-bold text-[10px] uppercase mr-2.5 mt-1 shrink-0">
                  AI
                </div>
              )}

              <div className="max-w-[85%] space-y-2">
                
                {/* Standard Text Bubble */}
                {m.text && (
                  <div className={`p-4 rounded-2xl text-xs font-semibold leading-relaxed ${
                    isAI 
                      ? 'bg-white border border-slate-200 text-slate-800' 
                      : 'bg-brand-primary text-white'
                  }`}>
                    {m.text}
                  </div>
                )}

                {/* Form layout */}
                {m.type === 'form' && (
                  <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm w-80 space-y-3">
                    <form onSubmit={handleInfoSubmit} className="space-y-3">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Age</label>
                        <input
                          type="number"
                          value={age}
                          onChange={(e) => setAge(e.target.value)}
                          className="block w-full border border-slate-200 px-3 py-2 rounded-xl text-xs focus:ring-1 focus:ring-brand-primary focus:outline-none"
                          placeholder="Age (years)"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Gender</label>
                        <select
                          value={gender}
                          onChange={(e) => setGender(e.target.value)}
                          className="block w-full border border-slate-200 px-3 py-2 rounded-xl text-xs focus:ring-1 focus:ring-brand-primary focus:outline-none"
                        >
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                      <button
                        type="submit"
                        className="w-full py-2 bg-brand-primary hover:bg-cyan-800 text-white font-bold rounded-xl text-xs transition-colors"
                      >
                        Confirm Patient Details
                      </button>
                    </form>
                  </div>
                )}

                {/* Diagnostic Result */}
                {m.type === 'result' && m.assessment && (
                  <div className="bg-white border-2 border-slate-200 rounded-2xl p-5 shadow-sm space-y-4 w-[420px]">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">AI Assessment Report</span>
                      <span className={`px-3 py-1 rounded-full text-xs font-extrabold border ${
                        m.assessment.urgencyScore === 'Critical'
                          ? 'bg-red-50 text-brand-danger border-red-100'
                          : m.assessment.urgencyScore === 'High'
                          ? 'bg-orange-50 text-orange-600 border-orange-100'
                          : m.assessment.urgencyScore === 'Medium'
                          ? 'bg-amber-50 text-brand-warning border-amber-100'
                          : 'bg-green-50 text-brand-success border-green-100'
                      }`}>
                        {m.assessment.urgencyScore}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Clinical Reasoning:</span>
                      <p className="text-xs font-semibold text-slate-700 leading-relaxed">{m.assessment.reasoning}</p>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Recommended Action:</span>
                      <p className="text-xs font-bold text-slate-900 bg-slate-50 p-2.5 rounded-xl border border-slate-100 leading-relaxed">
                        {m.assessment.recommendedAction}
                      </p>
                    </div>

                    <div className="flex justify-between items-center gap-4 bg-cyan-50/20 p-3 rounded-xl border border-cyan-100/50">
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider">Suggested Unit</span>
                        <span className="text-xs font-extrabold text-brand-primary">{m.assessment.departmentRouting}</span>
                      </div>
                      <button
                        onClick={() => onNavigate('appointments', {
                          prefilledSpecialty: m.assessment?.departmentRouting,
                          prefilledUrgency: m.assessment?.urgencyScore
                        })}
                        className="px-3.5 py-2 bg-brand-primary hover:bg-cyan-800 text-white text-[10px] font-bold rounded-lg transition-colors flex items-center gap-1 shrink-0"
                      >
                        Book {m.assessment.departmentRouting} Visit
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>

                    <p className="text-[9px] text-slate-400 italic text-center">
                      *Triage details added to your clinic charts queue. Review required by licensed Physician.
                    </p>
                  </div>
                )}

              </div>

            </div>
          );
        })}

        {/* Typing indicator */}
        {isTyping && (
          <div className="flex justify-start">
            <div className="h-8 w-8 rounded-lg bg-cyan-800 text-white flex items-center justify-center font-bold text-[10px] uppercase mr-2.5 mt-1 shrink-0">
              AI
            </div>
            <div className="bg-white border border-slate-200 p-3.5 rounded-2xl flex items-center gap-1 w-16">
              <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Input panel */}
      <div className="p-4 border-t border-slate-200 bg-white">
        <form
          onSubmit={handleSymptomSubmit}
          className="flex gap-2 items-center"
        >
          <input
            type="text"
            value={symptomInput}
            onChange={(e) => setSymptomInput(e.target.value)}
            disabled={chatStep === 'info' || chatStep === 'complete' || isTyping}
            className="flex-1 border border-slate-200 rounded-xl px-4 py-3 text-xs focus:ring-1 focus:ring-brand-primary focus:outline-none disabled:bg-slate-50 disabled:text-slate-400 font-semibold"
            placeholder={
              chatStep === 'info'
                ? 'Fill details to begin...'
                : chatStep === 'complete'
                ? 'Assessment finished. Reset to start a new chat.'
                : 'Type your symptoms here...'
            }
          />
          <button
            type="submit"
            disabled={chatStep === 'info' || chatStep === 'complete' || isTyping || !symptomInput.trim()}
            className="p-3 bg-brand-primary hover:bg-cyan-800 text-white rounded-xl transition-colors disabled:opacity-50 shrink-0"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>

    </div>
  );
};
