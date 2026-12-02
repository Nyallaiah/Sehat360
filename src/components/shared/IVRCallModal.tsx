import React, { useState, useEffect } from 'react';
import { Phone, PhoneOff, Volume2, Globe, Mic, Clock, Check, PhoneCall, RefreshCw, X } from 'lucide-react';

export interface IVRCallData {
  patientName: string;
  patientPhone: string;
  medicineName: string;
  dosage: string;
  timeSlot: string;
}

interface IVRCallModalProps {
  isOpen: boolean;
  onClose: () => void;
  callData?: IVRCallData | null;
  onCallCompleted?: (status: 'taken' | 'snoozed' | 'transferred' | 'missed') => void;
}

export const IVRCallModal: React.FC<IVRCallModalProps> = ({
  isOpen,
  onClose,
  callData,
  onCallCompleted
}) => {
  const defaultCallData: IVRCallData = {
    patientName: 'Aarav Sharma',
    patientPhone: '+91 98765 43210',
    medicineName: 'Paracetamol 500mg',
    dosage: '1 Tablet after lunch',
    timeSlot: '02:00 PM'
  };

  const activeData = callData || defaultCallData;

  // Language state default to 'te' (Telugu - తెలుగు)
  const [lang, setLang] = useState<'en' | 'te'>('te');
  
  // Call status state
  const [callState, setCallState] = useState<'ringing' | 'connected' | 'speaking' | 'awaiting_input' | 'completed' | 'ended'>('ringing');
  const [callDuration, setCallDuration] = useState(0);
  const [userResponse, setUserResponse] = useState<'taken' | 'snoozed' | 'transferred' | null>(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  // Pre-load Web Speech Voices
  useEffect(() => {
    if ('speechSynthesis' in window) {
      const loadVoices = () => {
        window.speechSynthesis.getVoices();
      };
      loadVoices();
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, []);

  // Female Voice Speech Synthesis Helper (Clear Telugu Slang & Warm Accent)
  const speakText = (text: string, languageCode: 'en-IN' | 'te-IN', phoneticFallbackText?: string) => {
    if (!('speechSynthesis' in window)) return;

    window.speechSynthesis.cancel(); // Stop prior audio

    const voices = window.speechSynthesis.getVoices();
    let textToSpeak = text;

    const utterance = new SpeechSynthesisUtterance();
    utterance.rate = 0.85;  // Clear, relaxed speaking pace for clear Telugu words
    utterance.pitch = 1.22; // Feminine pitch frequency for clear lady voice

    // List of female voice identifiers across browsers (Google, Microsoft, Apple, Android)
    const femaleKeywords = [
      'female', 'woman', 'lady', 'sunita', 'shruti', 'kavya', 'heera', 
      'neerja', 'veena', 'zira', 'samantha', 'victoria', 'google', 'natural'
    ];

    if (languageCode === 'te-IN') {
      // 1. Look for Native Telugu Female Voice
      let teVoice = voices.find(v => 
        (v.lang.toLowerCase().includes('te') || v.name.toLowerCase().includes('telugu')) &&
        femaleKeywords.some(kw => v.name.toLowerCase().includes(kw))
      );

      // 2. Or any Native Telugu voice
      if (!teVoice) {
        teVoice = voices.find(v => v.lang.toLowerCase().includes('te') || v.name.toLowerCase().includes('telugu'));
      }

      if (teVoice) {
        utterance.voice = teVoice;
        utterance.lang = 'te-IN';
        textToSpeak = text;
      } else {
        // 3. Fallback for systems without native te-IN pack:
        // Find Indian Female Voice (e.g., Google Indian English Female / Microsoft Heera / Microsoft Neerja)
        const inFemaleVoice = voices.find(v => 
          (v.lang.includes('en-IN') || v.lang.includes('hi-IN') || v.lang.includes('en')) &&
          femaleKeywords.some(kw => v.name.toLowerCase().includes(kw))
        ) || voices.find(v => v.lang.includes('en-IN') || v.lang.includes('hi-IN') || v.lang.includes('en'));

        if (inFemaleVoice) utterance.voice = inFemaleVoice;
        utterance.lang = 'en-IN';
        textToSpeak = phoneticFallbackText || text;
      }
    } else {
      // English Female Voice
      const enFemaleVoice = voices.find(v => 
        (v.lang.includes('en-IN') || v.lang.includes('en-US') || v.lang.includes('en')) &&
        femaleKeywords.some(kw => v.name.toLowerCase().includes(kw))
      ) || voices.find(v => v.lang.includes('en-IN') || v.lang.includes('en-US'));

      if (enFemaleVoice) utterance.voice = enFemaleVoice;
      utterance.lang = 'en-IN';
    }

    utterance.text = textToSpeak;
    utterance.onstart = () => setIsPlayingAudio(true);
    utterance.onend = () => setIsPlayingAudio(false);
    utterance.onerror = () => setIsPlayingAudio(false);

    window.speechSynthesis.speak(utterance);
  };

  // Reset states on open
  useEffect(() => {
    if (!isOpen) {
      setCallState('ringing');
      setCallDuration(0);
      setUserResponse(null);
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      return;
    }
    setCallState('ringing');
  }, [isOpen]);

  // Duration Counter when call connected
  useEffect(() => {
    let interval: any = null;
    if (callState === 'connected' || callState === 'speaking' || callState === 'awaiting_input') {
      interval = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [callState]);

  // Trigger Speech when connected or language changes
  useEffect(() => {
    if (callState === 'connected') {
      const timer = setTimeout(() => {
        setCallState('speaking');
        playIVRVoicePrompt();
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [callState, lang]);

  const playIVRVoicePrompt = () => {
    if (lang === 'en') {
      const script = `Hello ${activeData.patientName}, this is your automated Sehat 360 health assistant. It is time to take your scheduled tablet: ${activeData.medicineName}. Have you taken your tablet? Press 1 if taken. Press 2 to remind in 15 minutes. Press 3 to speak to a doctor.`;
      speakText(script, 'en-IN');
    } else {
      // Natural Telugu Female Slang Script (Polite, clear, conversational Telugu)
      const teluguScript = `నమస్కారమండీ ${activeData.patientName} గారూ, నేను సేహత్ 360 హెల్త్ అసిస్టెంట్‌ని మాట్లాడుతున్నాను. మీ మందులు వేసుకునే సమయం అయిందండీ. మీ మందు ${activeData.medicineName} టాబ్లెట్ వేసుకున్నారా అండీ? టాబ్లెట్ వేసుకుంటే 1 నొక్కండి, 15 నిమిషాల తర్వాత గుర్తుచేయడానికి 2 నొక్కండి, డాక్టర్‌తో మాట్లాడటానికి 3 నొక్కండి.`;
      const phoneticScript = `Namaskaram andi ${activeData.patientName} garu, nenu Sehat 360 health assistant ni matladuthunnanu. Mee mandhulu vesukune samayam ayindandi. Mee tablet ${activeData.medicineName} vesukunnara andi? Tablet vesukunnanu ante 1 nokkandi, 15 nimishalu aagi gurthu cheyataniki 2 nokkandi. Doctor tho matladaniki 3 nokkandi.`;
      
      speakText(teluguScript, 'te-IN', phoneticScript);
    }
    setCallState('awaiting_input');
  };

  const handleAcceptCall = () => {
    setCallState('connected');
  };

  const handleDeclineCall = () => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setCallState('ended');
    const declineMsg = lang === 'en' 
      ? 'Call declined by patient.' 
      : 'సరేనండీ, కాల్ నిరాకరించబడింది.';
    const declinePhonetic = 'Sarenandi, call nirakarinchabadindi.';
    speakText(declineMsg, lang === 'en' ? 'en-IN' : 'te-IN', declinePhonetic);

    if (onCallCompleted) onCallCompleted('missed');

    setTimeout(() => {
      onClose();
    }, 1200);
  };

  const handleKeyPress = (key: '1' | '2' | '3') => {
    if (key === '1') {
      setUserResponse('taken');
      setCallState('completed');
      const confirmationMsg = lang === 'en' 
        ? `Thank you ${activeData.patientName}! Your tablet consumption for ${activeData.medicineName} has been recorded. Stay healthy!`
        : `చాలా ధన్యవాదాలండీ ${activeData.patientName} గారూ! మీ మందు ${activeData.medicineName} వేసుకున్నట్లు నమోదైంది. జాగ్రత్తగా ఉండండి, ఆరోగ్యంగా ఉండండి!`;
      const confirmationPhonetic = `Chala dhanyavadamulandhi ${activeData.patientName} garu! Mee tablet ${activeData.medicineName} vesukunnatlu namodaindi. Jagratthaga undandi, aarogyamga undandi!`;

      speakText(confirmationMsg, lang === 'en' ? 'en-IN' : 'te-IN', confirmationPhonetic);
      if (onCallCompleted) onCallCompleted('taken');
    } else if (key === '2') {
      setUserResponse('snoozed');
      setCallState('completed');
      const snoozeMsg = lang === 'en'
        ? `Okay, we will call you again in 15 minutes to remind you to take ${activeData.medicineName}. Please do not skip your dose.`
        : `సరేనండీ, 15 నిమిషాల తర్వాత మళ్లీ కాల్ చేసి మీ మందు గురించి గుర్తుచేస్తాము. మందులు మరచిపోకండీ.`;
      const snoozePhonetic = `Sarenandi, 15 nimishalu aagi malli call chesi mee tablet gurinchi gurthu chesthamu. Mandhulu marachipokandi.`;

      speakText(snoozeMsg, lang === 'en' ? 'en-IN' : 'te-IN', snoozePhonetic);
      if (onCallCompleted) onCallCompleted('snoozed');
    } else if (key === '3') {
      setUserResponse('transferred');
      setCallState('completed');
      const transferMsg = lang === 'en'
        ? `Transferring your call to the Sehat360 medical helpline. Please hold.`
        : `సరేనండీ, మీ కాల్ సీహత్ 360 మెడికల్ హెల్ప్‌లైన్‌కు అనుసంధానించబడుతోంది. దయచేసి లైన్లోనే ఉండండీ.`;
      const transferPhonetic = `Sarenandi, mee call Sehat 360 medical helpline ki connect avuthondi. Dayachesi linelone undandi.`;

      speakText(transferMsg, lang === 'en' ? 'en-IN' : 'te-IN', transferPhonetic);
      if (onCallCompleted) onCallCompleted('transferred');
    }
  };

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
      
      {/* Smartphone Call Container */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-sm w-full shadow-2xl overflow-hidden flex flex-col text-white relative border-4 border-slate-800 animate-in zoom-in-95 duration-300 min-h-[610px]">
        
        {/* Phone Notch & Speaker */}
        <div className="h-6 bg-slate-950 flex items-center justify-center relative shrink-0">
          <div className="w-16 h-1.5 bg-slate-800 rounded-full" />
          <button 
            onClick={handleDeclineCall}
            className="absolute right-3 text-slate-500 hover:text-white p-1"
            title="Decline Call"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Top Language Toggle Switch */}
        <div className="p-4 bg-slate-900/90 border-b border-slate-800/80 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-semibold">
            <Globe className="h-3.5 w-3.5 text-cyan-400" />
            <span>Lady Voice Mode:</span>
          </div>

          <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => {
                setLang('te');
                if (callState === 'speaking' || callState === 'awaiting_input') playIVRVoicePrompt();
              }}
              className={`px-3 py-1 text-[11px] font-extrabold rounded-lg transition-all ${
                lang === 'te' ? 'bg-cyan-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
              }`}
            >
              తెలుగు (Telugu)
            </button>
            <button
              onClick={() => {
                setLang('en');
                if (callState === 'speaking' || callState === 'awaiting_input') playIVRVoicePrompt();
              }}
              className={`px-3 py-1 text-[11px] font-extrabold rounded-lg transition-all ${
                lang === 'en' ? 'bg-cyan-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
              }`}
            >
              English
            </button>
          </div>
        </div>

        {/* Main Call Screen View */}
        <div className="flex-1 p-6 flex flex-col items-center justify-between text-center space-y-4">
          
          {/* Caller Identity & Lady Voice Assistant Badge */}
          <div className="space-y-2 mt-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-cyan-950/60 border border-cyan-800/50 rounded-full text-cyan-400 text-[10px] font-extrabold uppercase tracking-wider">
              <PhoneCall className="h-3 w-3 animate-pulse text-pink-400" />
              👩‍⚕️ Sehat360 Lady IVR Assistant
            </div>

            <h2 className="text-xl font-black text-white">{activeData.patientName}</h2>
            <p className="text-xs text-slate-400 font-mono">{activeData.patientPhone}</p>

            {/* Call Status Indicator */}
            <div className="pt-1">
              {callState === 'ringing' && (
                <span className="text-xs font-bold text-amber-400 animate-pulse flex items-center justify-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400 animate-ping" />
                  Incoming IVR Call... Ringing
                </span>
              )}
              {(callState === 'connected' || callState === 'speaking' || callState === 'awaiting_input') && (
                <span className="text-xs font-bold text-emerald-400 flex items-center justify-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  Connected • {formatTimer(callDuration)}
                </span>
              )}
              {callState === 'completed' && (
                <span className="text-xs font-bold text-cyan-400">IVR Response Recorded</span>
              )}
              {callState === 'ended' && (
                <span className="text-xs font-bold text-red-400">Call Declined / Ended</span>
              )}
            </div>
          </div>

          {/* Animated Voice Equalizer / Waveform & Speaker Play Button */}
          <div className="w-full bg-slate-950/80 border border-slate-800 p-4 rounded-2xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold text-pink-300 uppercase tracking-wider flex items-center gap-1">
                <Volume2 className="h-3 w-3" /> Female Voice Engine
              </span>
              <button
                onClick={playIVRVoicePrompt}
                className="px-2.5 py-1 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-[10px] font-bold transition-all flex items-center gap-1 shadow-xs"
              >
                <Volume2 className="h-3 w-3" />
                Play Telugu Voice
              </button>
            </div>

            <div className="flex items-center justify-center gap-1 h-8">
              {[40, 75, 100, 60, 90, 45, 80, 65, 30, 85].map((height, i) => (
                <div
                  key={i}
                  className={`w-1.5 rounded-full transition-all duration-300 ${
                    isPlayingAudio ? 'bg-cyan-400 animate-bounce' : 'bg-slate-700'
                  }`}
                  style={{ height: isPlayingAudio ? `${height}%` : '20%', animationDelay: `${i * 80}ms` }}
                />
              ))}
            </div>

            <div className="flex items-center justify-between text-[10px] text-slate-400 font-bold border-t border-slate-800/60 pt-2">
              <span>Tablet Dose: <strong className="text-white">{activeData.medicineName}</strong></span>
              <span>Time: <strong className="text-cyan-400">{activeData.timeSlot}</strong></span>
            </div>
          </div>

          {/* Dynamic Script Display in Polite Telugu Slang */}
          <div className="w-full bg-slate-950 p-4 rounded-2xl border border-slate-800 text-left space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold text-cyan-400 uppercase tracking-wider flex items-center gap-1">
                <Volume2 className="h-3 w-3" />
                Lady Voice Script ({lang === 'te' ? 'తెలుగు' : 'English'})
              </span>
              <button 
                onClick={playIVRVoicePrompt} 
                className="text-[10px] text-slate-400 hover:text-cyan-400 font-bold flex items-center gap-1"
                title="Replay Voice"
              >
                <RefreshCw className="h-3 w-3" /> Replay Voice
              </button>
            </div>

            <p className="text-slate-200 font-medium leading-relaxed italic text-[11px] bg-slate-900/90 p-3 rounded-xl border border-slate-800">
              {lang === 'te' ? (
                `"నమస్కారమండీ ${activeData.patientName} గారూ, నేను సేహత్ 360 హెల్త్ అసిస్టెంట్‌ని మాట్లాడుతున్నాను. మీ మందులు వేసుకునే సమయం అయిందండీ. మీ మందు ${activeData.medicineName} టాబ్లెట్ వేసుకున్నారా అండీ?"`
              ) : (
                `"Hello ${activeData.patientName}, this is your automated Sehat 360 health assistant. It is time to take your medicine: ${activeData.medicineName}. Have you taken your tablet?"`
              )}
            </p>
          </div>

          {/* Call Controls depend on Call State */}
          {callState === 'ringing' ? (
            /* RINGING STATE: Dual Accept & Decline Buttons */
            <div className="w-full space-y-3 pt-1">
              <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block text-center">
                Incoming IVR Call - Select Action
              </span>

              <div className="grid grid-cols-2 gap-3">
                {/* Accept Call Button */}
                <button
                  onClick={handleAcceptCall}
                  className="py-3 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs rounded-2xl transition-all shadow-lg flex flex-col items-center justify-center gap-1"
                >
                  <Phone className="h-5 w-5 animate-bounce" />
                  <span>Answer Call</span>
                  <span className="text-[9px] text-emerald-100 font-medium">కాల్ ఎత్తు (వాయిస్ పలే చేయి)</span>
                </button>

                {/* Decline Call Button */}
                <button
                  onClick={handleDeclineCall}
                  className="py-3 px-4 bg-red-600 hover:bg-red-700 text-white font-black text-xs rounded-2xl transition-all shadow-lg flex flex-col items-center justify-center gap-1"
                >
                  <PhoneOff className="h-5 w-5" />
                  <span>Decline Call</span>
                  <span className="text-[9px] text-red-100 font-medium">నిరాకరించు / వద్దనుకో</span>
                </button>
              </div>
            </div>
          ) : (
            /* CONNECTED / ACTIVE STATE: Keypad and End Call */
            <div className="w-full space-y-3 pt-1">
              
              {/* Interactive Keypad Input Buttons */}
              <div className="space-y-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block text-center">
                  Patient Phone Keypad Input
                </span>

                <div className="grid grid-cols-1 gap-2">
                  
                  {/* Option 1: Yes, Tablet Taken */}
                  <button
                    onClick={() => handleKeyPress('1')}
                    className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-between border ${
                      userResponse === 'taken'
                        ? 'bg-emerald-600 border-emerald-400 text-white shadow-lg'
                        : 'bg-emerald-950/40 hover:bg-emerald-900/60 border-emerald-800/80 text-emerald-300'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="h-6 w-6 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 flex items-center justify-center font-mono font-black text-xs">1</span>
                      <div className="text-left">
                        <span className="block font-bold">Yes, I have taken tablet</span>
                        <span className="block text-[10px] text-emerald-400/90">అవునండీ, మందు వేసుకున్నాను</span>
                      </div>
                    </div>
                    <Check className="h-4 w-4 text-emerald-400" />
                  </button>

                  {/* Option 2: Snooze 15 Mins */}
                  <button
                    onClick={() => handleKeyPress('2')}
                    className={`w-full py-2 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-between border ${
                      userResponse === 'snoozed'
                        ? 'bg-amber-600 border-amber-400 text-white shadow-lg'
                        : 'bg-amber-950/40 hover:bg-amber-900/60 border-amber-800/80 text-amber-300'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="h-6 w-6 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-300 flex items-center justify-center font-mono font-black text-xs">2</span>
                      <div className="text-left">
                        <span className="block font-bold">Remind me in 15 minutes</span>
                        <span className="block text-[10px] text-amber-400/90">15 నిమిషాల తర్వాత గుర్తుచేయండీ</span>
                      </div>
                    </div>
                    <Clock className="h-4 w-4 text-amber-400" />
                  </button>

                  {/* Option 3: Speak to Doctor */}
                  <button
                    onClick={() => handleKeyPress('3')}
                    className={`w-full py-2 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-between border ${
                      userResponse === 'transferred'
                        ? 'bg-cyan-600 border-cyan-400 text-white shadow-lg'
                        : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="h-6 w-6 rounded-lg bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 flex items-center justify-center font-mono font-black text-xs">3</span>
                      <div className="text-left">
                        <span className="block font-bold">Speak to Doctor / Helpline</span>
                        <span className="block text-[10px] text-slate-400">వైద్యుడితో లేదా హెల్ప్‌లైన్‌తో మాట్లాడండి</span>
                      </div>
                    </div>
                    <Mic className="h-4 w-4 text-cyan-400" />
                  </button>

                </div>
              </div>

              {/* Decline / End Call Red Button */}
              <div className="pt-1 w-full shrink-0">
                <button
                  onClick={handleDeclineCall}
                  className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-2xl font-black text-xs transition-colors flex items-center justify-center gap-2 shadow-lg"
                >
                  <PhoneOff className="h-4 w-4" />
                  Decline / End Call (నిరాకరించు / కాల్ ముగించు)
                </button>
              </div>

            </div>
          )}

        </div>

      </div>

    </div>
  );
};
