import React, { useState, useEffect } from 'react';
import { FIRST_AID_GUIDES, FirstAidGuide } from '../../data/firstAidData';
import { soundManager } from '../../utils/audio';
import {
  HeartPulse,
  Activity,
  AlertTriangle,
  ShieldAlert,
  Wind,
  Brain,
  Flame,
  Play,
  Square,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Volume2,
  VolumeX,
} from 'lucide-react';

export const FirstAidAssistantView: React.FC = () => {
  const [selectedGuideId, setSelectedGuideId] = useState<string>('cpr-adult');
  const [isMetronomeActive, setIsMetronomeActive] = useState<boolean>(false);
  const [metronomeCount, setMetronomeCount] = useState<number>(0);
  const [cprBpm, setCprBpm] = useState<number>(110);

  // Breathing Box Pacer State
  const [breathingPhase, setBreathingPhase] = useState<'Inhale' | 'Hold' | 'Exhale' | 'Rest'>('Inhale');
  const [breathingSeconds, setBreathingSeconds] = useState<number>(4);
  const [isBreathingActive, setIsBreathingActive] = useState<boolean>(false);

  // AI Triage Assistant State
  const [symptomQuery, setSymptomQuery] = useState<string>('');
  const [aiTriageResult, setAiTriageResult] = useState<{
    urgency: 'IMMEDIATE 911' | 'URGENT CARE' | 'FIRST AID AT HOME';
    recommendedGuideId: string;
    advice: string;
    keyActions: string[];
  } | null>(null);

  const selectedGuide = FIRST_AID_GUIDES.find((g) => g.id === selectedGuideId) || FIRST_AID_GUIDES[0];

  // CPR Metronome Controller
  const toggleCPRMetronome = () => {
    if (isMetronomeActive) {
      soundManager.stopCPRMetronome();
      setIsMetronomeActive(false);
    } else {
      setIsMetronomeActive(true);
      setMetronomeCount(0);
      soundManager.startCPRMetronome(cprBpm, () => {
        setMetronomeCount((prev) => prev + 1);
      });
    }
  };

  useEffect(() => {
    return () => {
      soundManager.stopCPRMetronome();
    };
  }, []);

  // Breathing Pacer Controller
  useEffect(() => {
    if (!isBreathingActive) return;

    const phases: ('Inhale' | 'Hold' | 'Exhale' | 'Rest')[] = ['Inhale', 'Hold', 'Exhale', 'Rest'];
    let phaseIndex = 0;
    let sec = 4;

    const interval = setInterval(() => {
      sec -= 1;
      if (sec <= 0) {
        phaseIndex = (phaseIndex + 1) % 4;
        setBreathingPhase(phases[phaseIndex]);
        sec = 4;
      }
      setBreathingSeconds(sec);
    }, 1000);

    return () => clearInterval(interval);
  }, [isBreathingActive]);

  // Fast AI Triage analysis
  const handleAITriage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!symptomQuery.trim()) return;

    const q = symptomQuery.toLowerCase();
    if (q.includes('chest') || q.includes('heart') || q.includes('passed out') || q.includes('unconscious') || q.includes('breathing stopped')) {
      setAiTriageResult({
        urgency: 'IMMEDIATE 911',
        recommendedGuideId: 'cpr-adult',
        advice: 'Possible cardiac arrest or acute coronary syndrome. Check responsiveness immediately and initiate chest compressions if unbreathing.',
        keyActions: ['Call 911 / SafeBridge SOS immediately', 'Begin 100-120 BPM CPR compressions', 'Locate nearest public AED defibrillator'],
      });
      setSelectedGuideId('cpr-adult');
    } else if (q.includes('blood') || q.includes('cut') || q.includes('bleed') || q.includes('wound') || q.includes('gash')) {
      setAiTriageResult({
        urgency: 'IMMEDIATE 911',
        recommendedGuideId: 'severe-bleeding',
        advice: 'Active severe hemorrhage detected. Prevent hypovolemic shock with continuous direct pressure and tourniquet.',
        keyActions: ['Expose wound completely', 'Apply 2-handed bodyweight pressure with sterile dressing', 'Apply tourniquet 2-3 inches above limb wound'],
      });
      setSelectedGuideId('severe-bleeding');
    } else if (q.includes('chok') || q.includes('food stuck') || q.includes('throat') || q.includes('gag')) {
      setAiTriageResult({
        urgency: 'IMMEDIATE 911',
        recommendedGuideId: 'choking-heimlich',
        advice: 'Airway obstruction. If unable to speak or cough, administer 5 firm back blows followed by 5 abdominal thrusts.',
        keyActions: ['Ask if they can speak or cough', 'Deliver 5 sharp back blows between shoulder blades', 'Perform 5 inward/upward Heimlich thrusts'],
      });
      setSelectedGuideId('choking-heimlich');
    } else if (q.includes('droop') || q.includes('speech') || q.includes('slur') || q.includes('arm weak') || q.includes('stroke')) {
      setAiTriageResult({
        urgency: 'IMMEDIATE 911',
        recommendedGuideId: 'stroke-fast',
        advice: 'Suspected acute ischemic or hemorrhagic stroke. Time is brain: thrombolytic window is critical within 3 hours.',
        keyActions: ['Perform F.A.S.T test (Face, Arms, Speech, Time)', 'Do NOT give aspirin, food, or water', 'Trigger SOS and record exact symptom onset time'],
      });
      setSelectedGuideId('stroke-fast');
    } else if (q.includes('burn') || q.includes('fire') || q.includes('scald') || q.includes('hot water')) {
      setAiTriageResult({
        urgency: 'URGENT CARE',
        recommendedGuideId: 'burn-trauma',
        advice: 'Thermal burn. Cool with clean running tap water for a full 20 minutes to halt subcutaneous thermal tissue injury.',
        keyActions: ['Cool with cool running water for 20 mins', 'Remove constricting jewelry immediately', 'Cover loosely with clean plastic cling wrap'],
      });
      setSelectedGuideId('burn-trauma');
    } else if (q.includes('panic') || q.includes('hyperventilat') || q.includes('anxiety') || q.includes('dizzy')) {
      setAiTriageResult({
        urgency: 'FIRST AID AT HOME',
        recommendedGuideId: 'panic-breathing',
        advice: 'Acute hyperventilation / panic response. Guide patient through synchronized diaphragmatic box breathing.',
        keyActions: ['Sit comfortably with feet flat on the floor', 'Follow the 4-4-4-4 Box Breathing visual pacer', 'Engage 5-4-3-2-1 sensory grounding technique'],
      });
      setSelectedGuideId('panic-breathing');
    } else {
      setAiTriageResult({
        urgency: 'URGENT CARE',
        recommendedGuideId: 'cpr-adult',
        advice: 'Keep patient calm, monitor airway and circulation. If condition deteriorates, trigger emergency SOS.',
        keyActions: ['Assess consciousness and breathing', 'Place in recovery position if unconscious but breathing', 'Keep warm and monitor vitals'],
      });
    }
  };

  return (
    <div id="first-aid-assistant-container" className="space-y-6">
      
      {/* AI Symptom Emergency Triage Bar */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 sm:p-6 backdrop-blur-md">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="w-5 h-5 text-sky-400" />
          <h2 className="text-base sm:text-lg font-bold text-white">
            AI Emergency First Aid & Symptom Triage
          </h2>
        </div>
        <p className="text-xs text-slate-400 mb-4">
          Type what is happening (e.g. &quot;person collapsed and not breathing&quot;, &quot;deep wound spurting blood&quot;, &quot;child choking on candy&quot;, &quot;severe allergic bee sting&quot;):
        </p>

        <form onSubmit={handleAITriage} className="flex flex-col sm:flex-row gap-2">
          <input
            id="symptom-input"
            type="text"
            value={symptomQuery}
            onChange={(e) => setSymptomQuery(e.target.value)}
            placeholder="Describe the emergency or symptoms here..."
            className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
          />
          <button
            id="triage-submit-btn"
            type="submit"
            className="px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition flex items-center justify-center gap-2 shadow-lg"
          >
            <Sparkles className="w-4 h-4" />
            <span>Instant Triage Guide</span>
          </button>
        </form>

        {/* AI Result Card */}
        {aiTriageResult && (
          <div className="mt-4 p-4 rounded-xl bg-slate-950 border border-sky-500/40 space-y-3 animate-fade-in">
            <div className="flex items-center justify-between">
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${
                aiTriageResult.urgency === 'IMMEDIATE 911'
                  ? 'bg-red-600 text-white animate-pulse'
                  : 'bg-amber-500 text-slate-950 font-bold'
              }`}>
                {aiTriageResult.urgency}
              </span>
              <span className="text-xs text-slate-400">Target Protocol: <strong className="text-white">{selectedGuide.title}</strong></span>
            </div>

            <p className="text-xs text-slate-200 font-medium">{aiTriageResult.advice}</p>

            <div className="space-y-1.5 pt-1">
              {aiTriageResult.keyActions.map((action, idx) => (
                <div key={idx} className="flex items-center gap-2 text-xs text-sky-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{action}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Guide Selection Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-7 gap-2">
        {FIRST_AID_GUIDES.map((guide) => (
          <button
            key={guide.id}
            id={`guide-btn-${guide.id}`}
            onClick={() => {
              setSelectedGuideId(guide.id);
              if (guide.id !== 'cpr-adult' && isMetronomeActive) {
                soundManager.stopCPRMetronome();
                setIsMetronomeActive(false);
              }
            }}
            className={`p-3 rounded-xl border text-left transition-all ${
              selectedGuideId === guide.id
                ? 'bg-slate-800 border-sky-500 text-white shadow-lg'
                : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <span className="text-[10px] font-bold uppercase tracking-wider block text-slate-500 mb-1 truncate">
              {guide.category}
            </span>
            <p className="text-xs font-bold truncate">{guide.title}</p>
          </button>
        ))}
      </div>

      {/* Active Guide Content Container */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Columns: Step-by-Step Instructions */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6">
            
            {/* Guide Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-4 mb-4">
              <div>
                <span className="text-xs font-bold uppercase text-sky-400 tracking-wider">
                  {selectedGuide.category}
                </span>
                <h3 className="text-xl font-extrabold text-white mt-0.5">
                  {selectedGuide.title}
                </h3>
              </div>
              <span className={`self-start sm:self-auto text-[11px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${
                selectedGuide.emergencyLevel === 'IMMEDIATE'
                  ? 'bg-red-950 text-red-400 border border-red-800'
                  : 'bg-amber-950 text-amber-400 border border-amber-800'
              }`}>
                {selectedGuide.emergencyLevel} PRIORITY
              </span>
            </div>

            <p className="text-xs text-slate-300 mb-6 leading-relaxed">
              {selectedGuide.summary}
            </p>

            {/* Steps List */}
            <div className="space-y-4">
              {selectedGuide.steps.map((step) => (
                <div
                  key={step.number}
                  className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-4 space-y-2 hover:border-slate-700 transition"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex items-center justify-center w-7 h-7 rounded-full bg-sky-600 text-white font-bold text-xs shrink-0">
                      {step.number}
                    </span>
                    <h4 className="text-sm font-bold text-white">{step.title}</h4>
                  </div>

                  <p className="text-xs text-slate-300 pl-10 leading-relaxed">
                    {step.description}
                  </p>

                  {step.warning && (
                    <div className="ml-10 p-2.5 rounded-lg bg-red-950/60 border border-red-800/60 text-[11px] text-red-300 flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                      <span>{step.warning}</span>
                    </div>
                  )}

                  {step.tip && (
                    <div className="ml-10 p-2.5 rounded-lg bg-sky-950/60 border border-sky-800/60 text-[11px] text-sky-300 flex items-start gap-2">
                      <HelpCircle className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                      <span>{step.tip}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Do Not Do / Critical Warnings Box */}
            {selectedGuide.doNotDo && selectedGuide.doNotDo.length > 0 && (
              <div className="mt-6 p-4 rounded-xl bg-red-950/40 border border-red-900/60 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-red-400 uppercase tracking-wider">
                  <ShieldAlert className="w-4 h-4" />
                  <span>Critical Pitfalls & Do Not Do</span>
                </div>
                <ul className="space-y-1 text-xs text-red-200/90 pl-5 list-disc">
                  {selectedGuide.doNotDo.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

          </div>
        </div>

        {/* Right Column: Interactive CPR Metronome or Breathing Pacer */}
        <div className="space-y-4">
          
          {/* CPR Metronome Interactive Widget */}
          {selectedGuide.hasMetronome && (
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4 text-center">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <HeartPulse className="w-5 h-5 text-red-400 animate-pulse" />
                  <h4 className="text-sm font-bold text-white">Audio CPR Metronome</h4>
                </div>
                <span className="text-xs font-mono text-slate-400">{cprBpm} BPM Target</span>
              </div>

              {/* Visual Compression Pulsing Heart */}
              <div className="relative py-4 flex flex-col items-center justify-center">
                <div className={`w-32 h-32 rounded-full border-4 flex flex-col items-center justify-center transition-transform duration-100 ${
                  isMetronomeActive
                    ? 'border-red-500 bg-red-950/50 shadow-[0_0_30px_rgba(239,68,68,0.4)] scale-105'
                    : 'border-slate-800 bg-slate-950'
                }`}>
                  <span className="text-3xl font-black text-white font-mono">
                    {metronomeCount}
                  </span>
                  <span className="text-[10px] uppercase font-bold text-slate-400 mt-1">
                    Compressions
                  </span>
                </div>

                {isMetronomeActive && (
                  <span className="text-xs text-red-400 font-bold mt-3 animate-pulse">
                    PUSH HARD & FAST (2 INCHES DEEP)
                  </span>
                )}
              </div>

              {/* Metronome Controls */}
              <div className="space-y-3">
                <button
                  id="cpr-metronome-toggle-btn"
                  onClick={toggleCPRMetronome}
                  className={`w-full py-3.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition ${
                    isMetronomeActive
                      ? 'bg-rose-600 hover:bg-rose-700 text-white'
                      : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  }`}
                >
                  {isMetronomeActive ? (
                    <>
                      <Square className="w-4 h-4 fill-current" />
                      <span>Stop CPR Metronome</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 fill-current" />
                      <span>Start 110 BPM CPR Rhythm</span>
                    </>
                  )}
                </button>

                <div className="flex items-center justify-between text-xs text-slate-400 px-2">
                  <span>Speed:</span>
                  <div className="flex items-center gap-2">
                    {[100, 110, 120].map((bpm) => (
                      <button
                        key={bpm}
                        onClick={() => {
                          setCprBpm(bpm);
                          if (isMetronomeActive) {
                            soundManager.startCPRMetronome(bpm, () => setMetronomeCount((prev) => prev + 1));
                          }
                        }}
                        className={`px-2 py-1 rounded text-[11px] font-bold ${
                          cprBpm === bpm ? 'bg-slate-700 text-white' : 'bg-slate-950 text-slate-400'
                        }`}
                      >
                        {bpm}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Crisis Box Breathing Pacer Widget */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4 text-center">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Wind className="w-5 h-5 text-teal-400" />
                <h4 className="text-sm font-bold text-white">4-4-4-4 Box Breathing</h4>
              </div>
              <span className="text-xs text-teal-400 font-bold">Panic / Calming</span>
            </div>

            <div className="py-4 flex flex-col items-center justify-center">
              <div className={`w-32 h-32 rounded-full border-4 flex flex-col items-center justify-center transition-all duration-1000 ${
                isBreathingActive && breathingPhase === 'Inhale'
                  ? 'border-teal-400 bg-teal-950/60 scale-110 shadow-[0_0_25px_rgba(45,212,191,0.4)]'
                  : isBreathingActive && breathingPhase === 'Hold'
                  ? 'border-sky-400 bg-sky-950/60 scale-110'
                  : isBreathingActive && breathingPhase === 'Exhale'
                  ? 'border-indigo-400 bg-indigo-950/60 scale-90'
                  : 'border-slate-800 bg-slate-950 scale-100'
              }`}>
                <span className="text-sm font-bold uppercase tracking-wider text-teal-300">
                  {isBreathingActive ? breathingPhase : 'Ready'}
                </span>
                {isBreathingActive && (
                  <span className="text-2xl font-black text-white font-mono mt-1">
                    {breathingSeconds}s
                  </span>
                )}
              </div>
            </div>

            <button
              id="breathing-toggle-btn"
              onClick={() => setIsBreathingActive(!isBreathingActive)}
              className={`w-full py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition ${
                isBreathingActive
                  ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  : 'bg-teal-600 hover:bg-teal-500 text-white'
              }`}
            >
              {isBreathingActive ? 'Pause Breathing Pacer' : 'Start 4-Second Calming Pacer'}
            </button>
          </div>

          {/* Direct 911 Hotline Shortcut */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-300 mb-2">
              <AlertCircle className="w-4 h-4 text-red-400" />
              <span>Condition Deteriorating?</span>
            </div>
            <p className="text-xs text-slate-400 mb-3">
              If the patient loses consciousness, becomes unresponsive, or shows blue lips/fingers, trigger instant SOS immediately.
            </p>
            <a
              href="tel:911"
              className="block w-full text-center py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-lg transition"
            >
              Direct Emergency Line (911)
            </a>
          </div>

        </div>

      </div>

    </div>
  );
};
