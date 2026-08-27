import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { soundManager } from '../../utils/audio';
import {
  Activity,
  HeartPulse,
  Pill,
  Syringe,
  Send,
  Plus,
  Clock,
  CheckCircle2,
  AlertTriangle,
  UserCheck,
  Building2,
  Radio,
  FileSpreadsheet,
} from 'lucide-react';

export const ParamedicTelemetryView: React.FC = () => {
  const {
    incidents,
    selectedIncidentId,
    setSelectedIncidentId,
    updateIncidentVitals,
    addMedicalLogEntry,
    hospitals,
  } = useApp();

  const selectedIncident = incidents.find((i) => i.id === selectedIncidentId) || incidents[0];
  const assignedHospital = hospitals.find((h) => h.id === selectedIncident?.assignedHospitalId) || hospitals[0];

  // Quick Drug & Intervention Form State
  const [medAction, setMedAction] = useState<string>('Aspirin Chewable 324mg PO');
  const [medResponse, setMedResponse] = useState<string>('Patient tolerated well. Chest pain score reduced from 9 to 6.');
  const [adminName, setAdminName] = useState<string>('Lt. Brody, NRP');

  // Interactive Vitals State adjustment
  const [hr, setHr] = useState<number>(selectedIncident?.vitals.heartRate || 108);
  const [spo2, setSpo2] = useState<number>(selectedIncident?.vitals.spo2 || 94);
  const [systolic, setSystolic] = useState<number>(selectedIncident?.vitals.systolicBP || 118);
  const [diastolic, setDiastolic] = useState<number>(selectedIncident?.vitals.diastolicBP || 76);
  const [gcs, setGcs] = useState<number>(selectedIncident?.vitals.gcsScore || 15);

  const handleUpdateVitals = (e: React.FormEvent) => {
    e.preventDefault();
    soundManager.playHeartBeep(hr > 120 || spo2 < 90);
    updateIncidentVitals({
      heartRate: hr,
      spo2: spo2,
      systolicBP: systolic,
      diastolicBP: diastolic,
      gcsScore: gcs,
    });
  };

  const handleAddIntervention = (e: React.FormEvent) => {
    e.preventDefault();
    if (!medAction.trim()) return;

    soundManager.playRadioChirp();
    addMedicalLogEntry({
      adminBy: adminName,
      action: medAction,
      response: medResponse,
    });

    setMedAction('');
    setMedResponse('');
  };

  const quickMeds = [
    'Aspirin 324mg PO',
    'Nitroglycerin 0.4mg SL',
    'High-Flow O2 Non-Rebreather 15L',
    'Fentanyl 50mcg IV Push',
    'Normal Saline 500mL Bolus IV',
    'Epinephrine 1:1,000 0.3mg IM',
    'Naloxone (Narcan) 2mg IN',
  ];

  return (
    <div id="paramedic-telemetry-container" className="space-y-6">
      
      {/* Incident Selector Strip */}
      <div className="flex items-center gap-3 overflow-x-auto bg-slate-900/90 border border-slate-800 p-3 rounded-2xl no-scrollbar">
        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider pl-2 whitespace-nowrap">
          Active Patient:
        </span>
        {incidents.filter(i => i.status !== 'resolved').map((inc) => (
          <button
            key={inc.id}
            onClick={() => {
              setSelectedIncidentId(inc.id);
              setHr(inc.vitals.heartRate);
              setSpo2(inc.vitals.spo2);
              setSystolic(inc.vitals.systolicBP);
              setDiastolic(inc.vitals.diastolicBP);
              setGcs(inc.vitals.gcsScore);
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
              inc.id === selectedIncident?.id
                ? 'bg-emerald-600 text-white shadow-md'
                : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            {inc.code} - {inc.patientName} ({inc.category})
          </button>
        ))}
      </div>

      {selectedIncident && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left Column: Live Monitors & Waveform Simulation (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            
            {/* Monitor Box */}
            <div className="bg-black border-2 border-emerald-500/60 rounded-3xl p-6 shadow-[0_0_40px_rgba(16,185,129,0.15)] space-y-6">
              
              {/* Monitor Top Status */}
              <div className="flex items-center justify-between border-b border-emerald-950 pb-3 text-emerald-400 font-mono text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
                  <span className="font-bold">ZOLL X-SERIES TELEMETRY STREAM</span>
                </div>
                <span>SYNCED TO {assignedHospital.name.toUpperCase()}</span>
              </div>

              {/* Dynamic ECG Waveform Canvas */}
              <div className="relative h-28 bg-slate-950/90 rounded-2xl border border-emerald-900/60 overflow-hidden flex items-center">
                <svg className="w-full h-full" preserveAspectRatio="none" viewBox="0 0 500 100">
                  <path
                    d="M 0 50 L 50 50 L 60 48 L 70 52 L 80 50 L 100 50 L 110 30 L 115 85 L 125 15 L 135 60 L 145 50 L 170 50 L 185 45 L 200 50 L 250 50 L 260 48 L 270 52 L 280 50 L 300 50 L 310 30 L 315 85 L 325 15 L 335 60 L 345 50 L 370 50 L 385 45 L 400 50 L 450 50 L 460 48 L 470 52 L 480 50 L 500 50"
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="drop-shadow-[0_0_8px_rgba(16,185,129,0.8)]"
                  />
                </svg>
                <div className="absolute top-2 left-3 text-[10px] font-mono text-emerald-400">
                  LEAD II: {selectedIncident.vitals.ecgRhythm.toUpperCase()}
                </div>
              </div>

              {/* Vitals Numeric Indicators */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-slate-950 p-3.5 rounded-2xl border border-emerald-900/60 font-mono">
                  <span className="text-[10px] text-emerald-400/80 font-bold block uppercase">Heart Rate</span>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-3xl font-black text-emerald-400">{selectedIncident.vitals.heartRate}</span>
                    <span className="text-xs text-emerald-600">BPM</span>
                  </div>
                </div>

                <div className="bg-slate-950 p-3.5 rounded-2xl border border-sky-900/60 font-mono">
                  <span className="text-[10px] text-sky-400/80 font-bold block uppercase">SpO2 Oxygen</span>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-3xl font-black text-sky-400">{selectedIncident.vitals.spo2}</span>
                    <span className="text-xs text-sky-600">%</span>
                  </div>
                </div>

                <div className="bg-slate-950 p-3.5 rounded-2xl border border-yellow-900/60 font-mono">
                  <span className="text-[10px] text-yellow-400/80 font-bold block uppercase">Blood Pressure</span>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-2xl font-black text-yellow-400">
                      {selectedIncident.vitals.systolicBP}/{selectedIncident.vitals.diastolicBP}
                    </span>
                  </div>
                </div>

                <div className="bg-slate-950 p-3.5 rounded-2xl border border-purple-900/60 font-mono">
                  <span className="text-[10px] text-purple-400/80 font-bold block uppercase">GCS Scale</span>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-3xl font-black text-purple-400">{selectedIncident.vitals.gcsScore}</span>
                    <span className="text-xs text-purple-600">/ 15</span>
                  </div>
                </div>
              </div>

            </div>

            {/* Adjust Vitals Form (Paramedic control) */}
            <form onSubmit={handleUpdateVitals} className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                  Update En-Route Vitals Measurements
                </h4>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow transition"
                >
                  Broadcast Vitals
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">HR (BPM)</label>
                  <input
                    type="number"
                    value={hr}
                    onChange={(e) => setHr(parseInt(e.target.value) || 0)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">SpO2 (%)</label>
                  <input
                    type="number"
                    value={spo2}
                    onChange={(e) => setSpo2(parseInt(e.target.value) || 0)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Systolic / Diastolic</label>
                  <div className="flex gap-1">
                    <input
                      type="number"
                      value={systolic}
                      onChange={(e) => setSystolic(parseInt(e.target.value) || 0)}
                      className="w-1/2 bg-slate-950 border border-slate-800 rounded-xl px-2 py-1.5 text-xs text-white"
                    />
                    <input
                      type="number"
                      value={diastolic}
                      onChange={(e) => setDiastolic(parseInt(e.target.value) || 0)}
                      className="w-1/2 bg-slate-950 border border-slate-800 rounded-xl px-2 py-1.5 text-xs text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Glasgow Coma (3-15)</label>
                  <input
                    type="number"
                    min="3"
                    max="15"
                    value={gcs}
                    onChange={(e) => setGcs(parseInt(e.target.value) || 15)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white"
                  />
                </div>
              </div>
            </form>

          </div>

          {/* Right Column: Pre-Hospital Drug Admin & Treatment Log (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            
            {/* Treatment Administration Card */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Syringe className="w-5 h-5 text-sky-400" />
                <h4 className="text-sm font-bold text-white">Log Field Treatment / Medication</h4>
              </div>

              {/* Quick Medication Pills */}
              <div className="space-y-1.5">
                <span className="text-[10px] text-slate-500 font-bold uppercase">Quick Protocols</span>
                <div className="flex flex-wrap gap-1.5">
                  {quickMeds.map((qm, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setMedAction(qm)}
                      className="px-2.5 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 text-[10px] text-sky-300 border border-slate-800 transition"
                    >
                      {qm}
                    </button>
                  ))}
                </div>
              </div>

              <form onSubmit={handleAddIntervention} className="space-y-3 pt-2">
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Intervention / Drug Action</label>
                  <input
                    type="text"
                    required
                    value={medAction}
                    onChange={(e) => setMedAction(e.target.value)}
                    placeholder="e.g. Aspirin 324mg PO administered"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Patient Response / Observation</label>
                  <input
                    type="text"
                    required
                    value={medResponse}
                    onChange={(e) => setMedResponse(e.target.value)}
                    placeholder="e.g. Pain decreased, breathing stable"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>

                <div className="flex items-center justify-between pt-1">
                  <input
                    type="text"
                    value={adminName}
                    onChange={(e) => setAdminName(e.target.value)}
                    className="w-40 bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-slate-300"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs shadow-lg transition flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Log & Sync to ER</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Medical Logs History */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                  En-Route EMR Timeline ({selectedIncident.medicalLogs.length})
                </span>
                <span className="text-[10px] text-emerald-400 font-mono">Synced to ER</span>
              </div>

              <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                {selectedIncident.medicalLogs.map((log) => (
                  <div key={log.id} className="p-3 bg-slate-950 rounded-xl border border-slate-800/80 text-xs space-y-1">
                    <div className="flex items-center justify-between text-slate-400 font-mono text-[10px]">
                      <span>{log.timestamp} • {log.adminBy}</span>
                    </div>
                    <p className="font-bold text-white">{log.action}</p>
                    <p className="text-slate-400 text-[11px]">{log.response}</p>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>
      )}

    </div>
  );
};
