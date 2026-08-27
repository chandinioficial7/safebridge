import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { EmergencyCategory } from '../../types';
import { InteractiveEmergencyMap } from '../common/InteractiveEmergencyMap';
import {
  ShieldAlert,
  PhoneCall,
  HeartPulse,
  Car,
  Flame,
  Wind,
  Brain,
  Baby,
  Activity,
  AlertCircle,
  Clock,
  Radio,
  CheckCircle2,
  Share2,
  XCircle,
  FileText,
  Ambulance,
  Building2,
  UserCheck,
  Zap,
} from 'lucide-react';

export const EmergencySOSView: React.FC = () => {
  const {
    activeUserIncident,
    sosCountdown,
    initiateSOSTrigger,
    cancelSOSTrigger,
    resolveActiveIncident,
    hospitals,
    responderUnits,
    medicalProfile,
    notifySafetyContacts,
    userLocation,
    locationStatus,
    locationError,
    requestUserLocation,
  } = useApp();

  const [selectedCategory, setSelectedCategory] = useState<EmergencyCategory>('cardiac');
  const [customNote, setCustomNote] = useState<string>('');
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [isCalling, setIsCalling] = useState<boolean>(false);

  const categories: { id: EmergencyCategory; label: string; icon: React.ReactNode; color: string }[] = [
    { id: 'cardiac', label: 'Chest Pain / Heart', icon: <HeartPulse className="w-5 h-5" />, color: 'bg-red-500/10 border-red-500/30 text-red-400 hover:bg-red-500/20' },
    { id: 'accident', label: 'Vehicle Crash / Injury', icon: <Car className="w-5 h-5" />, color: 'bg-amber-500/10 border-amber-500/30 text-amber-400 hover:bg-amber-500/20' },
    { id: 'respiratory', label: 'Severe Breathing / Asthma', icon: <Wind className="w-5 h-5" />, color: 'bg-sky-500/10 border-sky-500/30 text-sky-400 hover:bg-sky-500/20' },
    { id: 'bleeding', label: 'Severe Bleeding / Trauma', icon: <ShieldAlert className="w-5 h-5" />, color: 'bg-rose-500/10 border-rose-500/30 text-rose-400 hover:bg-rose-500/20' },
    { id: 'stroke', label: 'Stroke / Numbness (F.A.S.T)', icon: <Brain className="w-5 h-5" />, color: 'bg-purple-500/10 border-purple-500/30 text-purple-400 hover:bg-purple-500/20' },
    { id: 'fire', label: 'Fire / Chemical Hazmat', icon: <Flame className="w-5 h-5" />, color: 'bg-orange-500/10 border-orange-500/30 text-orange-400 hover:bg-orange-500/20' },
  ];

  const assignedUnit = activeUserIncident
    ? responderUnits.find((u) => u.id === activeUserIncident.assignedUnitId) || responderUnits[0]
    : null;

  const assignedHospital = activeUserIncident
    ? hospitals.find((h) => h.id === activeUserIncident.assignedHospitalId) || hospitals[0]
    : null;

  const handleShareLiveTrack = () => {
    const coordinates = userLocation ? `${userLocation.lat},${userLocation.lng}` : 'location pending';
    navigator.clipboard?.writeText(
      `[SafeBridge Emergency] Live SOS Broadcast for ${medicalProfile.fullName}. GPS: ${coordinates}. Medical Passport ID: ${medicalProfile.qrId}. Assigned: Unit ALS-402.`
    );
    setCopiedLink(true);
    notifySafetyContacts('Emergency SOS Shared to Safety Circle');
    setTimeout(() => setCopiedLink(false), 3000);
  };

  return (
    <div id="emergency-sos-container" className="space-y-6">
      
      {/* 3-Second Safeguard Overlay when countdown is active */}
      {sosCountdown !== null && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center animate-fade-in">
          <div className="relative mb-6">
            <div className="w-36 h-36 rounded-full border-4 border-red-500 flex items-center justify-center bg-red-950/50 shadow-[0_0_50px_rgba(239,68,68,0.5)]">
              <span className="text-6xl font-black text-red-400 animate-ping">
                {sosCountdown}
              </span>
            </div>
            <div className="absolute -inset-4 rounded-full border-2 border-red-500/40 animate-spin"></div>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-2">
            Broadcasting 911 SafeBridge SOS...
          </h2>
          <p className="text-sm text-slate-300 max-w-md mb-8">
            Locking high-precision GPS coordinates, notifying nearest paramedic squad, and beaming your Medical ID.
          </p>

          <button
            id="cancel-sos-countdown-btn"
            onClick={cancelSOSTrigger}
            className="flex items-center gap-2 px-8 py-3.5 rounded-full bg-slate-800 hover:bg-slate-700 text-white font-bold border border-slate-600 shadow-xl transition active:scale-95"
          >
            <XCircle className="w-5 h-5 text-rose-400" />
            <span>Cancel SOS (False Alarm)</span>
          </button>
        </div>
      )}

      {locationStatus !== 'ready' && !activeUserIncident && (
        <div className={`rounded-xl border p-3 text-sm ${locationStatus === 'denied' || locationStatus === 'error' ? 'border-amber-500/40 bg-amber-950/30 text-amber-200' : 'border-sky-500/30 bg-sky-950/30 text-sky-200'}`}>
          <div className="flex items-center justify-between gap-3"><span>{locationStatus === 'requesting' ? 'Capturing your live GPS location…' : locationError || 'Share your location so an SOS uses your real latitude and longitude.'}</span><button onClick={() => void requestUserLocation()} disabled={locationStatus === 'requesting'} className="shrink-0 rounded-lg border border-sky-400/50 px-3 py-1.5 text-xs font-bold hover:bg-sky-500/10 disabled:opacity-50">{locationStatus === 'requesting' ? 'Locating…' : 'Use my location'}</button></div>
        </div>
      )}

      {/* Active Incident Live Tracker View */}
      {activeUserIncident ? (
        <div className="space-y-6">
          {/* Top Banner Alert */}
          <div className="bg-red-950/60 border-2 border-red-500/80 rounded-2xl p-5 shadow-2xl backdrop-blur-md">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-red-600 text-white animate-pulse">
                  <Ambulance className="w-7 h-7" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-red-600 text-white uppercase tracking-wider">
                      {activeUserIncident.severity.replace('_', ' ')}
                    </span>
                    <span className="text-xs font-mono text-red-300">{activeUserIncident.code}</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-white mt-1">
                    EMS Unit Dispatched • ETA {activeUserIncident.etaMinutes} Minutes
                  </h2>
                  <p className="text-xs text-slate-300 mt-1">
                    Location: <span className="text-white font-medium">{activeUserIncident.location.address}</span> ({activeUserIncident.location.landmark})
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  id="share-sos-location-btn"
                  onClick={handleShareLiveTrack}
                  className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition"
                >
                  <Share2 className="w-4 h-4 text-sky-400" />
                  <span>{copiedLink ? 'Copied & Sent!' : 'Share Live GPS'}</span>
                </button>

                <button
                  id="call-dispatcher-btn"
                  onClick={() => setIsCalling(!isCalling)}
                  className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg transition"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>{isCalling ? 'Connected (00:34)' : 'Call Paramedic'}</span>
                </button>

                <button
                  id="resolve-incident-btn"
                  onClick={resolveActiveIncident}
                  className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-rose-950 text-slate-400 hover:text-rose-300 text-xs font-semibold border border-slate-800 transition"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Resolve / Arrived</span>
                </button>
              </div>
            </div>
          </div>

          {/* Map + Dispatch Telemetry Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Live Interactive Map (2 Columns) */}
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
                    <h3 className="text-sm font-bold text-white">Live Emergency Responder Radar</h3>
                  </div>
                  <span className="text-xs text-slate-400 font-mono">Unit Speed: {assignedUnit?.speedKmh || 48} km/h</span>
                </div>

                <InteractiveEmergencyMap
                  hospitals={hospitals}
                  units={responderUnits}
                  incidents={[activeUserIncident]}
                  activeIncident={activeUserIncident}
                  className="w-full"
                />
              </div>

              {/* Paramedic & Hospital Pairing Card */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Assigned Responder Unit */}
                <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 flex items-start gap-3">
                  <div className="p-2.5 rounded-xl bg-sky-950 border border-sky-600/40 text-sky-400">
                    <Ambulance className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-sky-400">Assigned First Responders</span>
                    <h4 className="text-sm font-bold text-white mt-0.5">{assignedUnit?.name || 'Medic 402 ALS'}</h4>
                    <p className="text-xs text-slate-300 mt-1">Crew: {assignedUnit?.paramedicNames.join(', ')}</p>
                    <div className="flex items-center gap-3 mt-2 text-[11px] text-slate-400">
                      <span>Status: <strong className="text-sky-300 capitalize">{assignedUnit?.status.replace('_', ' ')}</strong></span>
                      <span>Callsign: <strong className="text-white">{assignedUnit?.callSign}</strong></span>
                    </div>
                  </div>
                </div>

                {/* Assigned Receiving Hospital */}
                <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 flex items-start gap-3">
                  <div className="p-2.5 rounded-xl bg-purple-950 border border-purple-600/40 text-purple-400">
                    <Building2 className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-purple-400">Receiving Trauma Center</span>
                    <h4 className="text-sm font-bold text-white mt-0.5">{assignedHospital?.name || 'St. Jude Trauma Center'}</h4>
                    <p className="text-xs text-slate-300 mt-1">{assignedHospital?.type} • Bed Reserved</p>
                    <div className="flex items-center gap-3 mt-2 text-[11px] text-slate-400">
                      <span>ICU Beds: <strong className="text-emerald-400">{assignedHospital?.icuBedsAvailable} Open</strong></span>
                      <span>Drive: <strong className="text-white">{assignedHospital?.driveTimeMin} min</strong></span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Live Vitals Telemetry & Medical ID Beam */}
            <div className="space-y-4">
              
              {/* Telemetry Stream */}
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
                  <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-emerald-400 animate-pulse" />
                    <h3 className="text-sm font-bold text-white">Live Patient Vitals Feed</h3>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 font-mono">
                    LIVE SYNC
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800/80">
                    <span className="text-[10px] text-slate-400 font-medium">Heart Rate</span>
                    <div className="flex items-baseline gap-1 mt-1">
                      <span className="text-2xl font-black text-red-400">{activeUserIncident.vitals.heartRate}</span>
                      <span className="text-xs text-slate-500">BPM</span>
                    </div>
                    <span className="text-[10px] text-red-400/80 font-mono">{activeUserIncident.vitals.ecgRhythm}</span>
                  </div>

                  <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800/80">
                    <span className="text-[10px] text-slate-400 font-medium">SpO2 Oxygen</span>
                    <div className="flex items-baseline gap-1 mt-1">
                      <span className="text-2xl font-black text-sky-400">{activeUserIncident.vitals.spo2}</span>
                      <span className="text-xs text-slate-500">%</span>
                    </div>
                    <span className="text-[10px] text-emerald-400 font-mono">High-Flow O2</span>
                  </div>

                  <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800/80">
                    <span className="text-[10px] text-slate-400 font-medium">Blood Pressure</span>
                    <div className="flex items-baseline gap-1 mt-1">
                      <span className="text-xl font-bold text-white">
                        {activeUserIncident.vitals.systolicBP}/{activeUserIncident.vitals.diastolicBP}
                      </span>
                      <span className="text-xs text-slate-500">mmHg</span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono">MAP: 97</span>
                  </div>

                  <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800/80">
                    <span className="text-[10px] text-slate-400 font-medium">Respiration / GCS</span>
                    <div className="flex items-baseline gap-1 mt-1">
                      <span className="text-xl font-bold text-purple-300">
                        {activeUserIncident.vitals.respiratoryRate}/m
                      </span>
                      <span className="text-xs text-slate-500">GCS {activeUserIncident.vitals.gcsScore}/15</span>
                    </div>
                    <span className="text-[10px] text-emerald-400 font-mono">Conscious</span>
                  </div>
                </div>
              </div>

              {/* Transmitted Medical Passport Summary */}
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
                  <UserCheck className="w-4 h-4 text-emerald-400" />
                  <span>Transmitted Medical ID to En-Route Paramedics</span>
                </div>

                <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/80 text-xs space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Patient:</span>
                    <span className="font-semibold text-white">{medicalProfile.fullName} ({medicalProfile.age}y, {medicalProfile.bloodType})</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Allergies:</span>
                    <span className="font-bold text-red-400">{medicalProfile.allergies.join(', ')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Chronic:</span>
                    <span className="text-slate-200">{medicalProfile.chronicConditions.join(', ')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">EpiPen/Inhaler:</span>
                    <span className="text-amber-300">Carried on person</span>
                  </div>
                </div>

                {/* Dispatch Logs */}
                <div className="border-t border-slate-800 pt-3">
                  <span className="text-[11px] font-bold text-slate-400 block mb-2">CAD Incident Timeline</span>
                  <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                    {activeUserIncident.medicalLogs.map((log) => (
                      <div key={log.id} className="text-[11px] bg-slate-950 p-2 rounded border border-slate-800/60">
                        <div className="flex justify-between text-slate-400 font-mono text-[10px]">
                          <span>{log.timestamp} • {log.adminBy}</span>
                        </div>
                        <p className="text-slate-200 font-medium mt-0.5">{log.action}</p>
                        <p className="text-slate-400 text-[10px]">{log.response}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      ) : (
        /* Standby / Panic Button Trigger View */
        <div className="space-y-8">
          
          {/* Main Giant Panic Button Hero Card */}
          <div className="relative overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-b from-slate-900 to-slate-950 p-8 sm:p-12 text-center shadow-2xl">
            {/* Background glow radial */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-red-600/10 rounded-full blur-3xl pointer-events-none"></div>

            <div className="relative z-10 max-w-xl mx-auto space-y-6">
              
              <div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-red-500/10 text-red-400 border border-red-500/20 uppercase tracking-wider mb-2">
                  <Zap className="w-3.5 h-3.5" />
                  Instant Emergency Response
                </span>
                <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                  One-Tap Emergency SOS
                </h1>
                <p className="text-sm text-slate-400 mt-2">
                  Pressing SOS immediately dispatches the nearest ambulance, alerts your emergency contacts, and transmits your vital medical passport to the receiving trauma center.
                </p>
              </div>

              {/* Big Tactical SOS Button with 3D tactility */}
              <div className="flex justify-center py-4">
                <button
                  id="main-sos-panic-btn"
                  onClick={() => initiateSOSTrigger(selectedCategory, customNote)}
                  className="group relative flex flex-col items-center justify-center w-52 h-52 sm:w-60 sm:h-60 rounded-full bg-gradient-to-br from-red-500 via-red-600 to-rose-700 text-white font-black shadow-[0_15px_40px_rgba(225,29,72,0.5)] border-4 border-red-300 hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer"
                >
                  {/* Pulsing ring animation */}
                  <span className="absolute -inset-3 rounded-full border-2 border-red-500/60 animate-ping pointer-events-none"></span>
                  <span className="absolute -inset-6 rounded-full border border-red-500/30 animate-pulse pointer-events-none"></span>

                  <ShieldAlert className="w-16 h-16 sm:w-20 sm:h-20 mb-2 drop-shadow-md transition-transform group-hover:rotate-6" />
                  <span className="text-3xl sm:text-4xl tracking-wider drop-shadow-lg">SOS</span>
                  <span className="text-[11px] font-bold text-red-100 uppercase tracking-widest mt-1">
                    Hold / Tap to Trigger
                  </span>
                </button>
              </div>

              <div className="flex items-center justify-center gap-6 text-xs text-slate-400">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  3s Cancel Safeguard
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Auto GPS Lock
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Medical ID Synced
                </span>
              </div>
            </div>
          </div>

          {/* Quick Emergency Category Selector */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">Select Emergency Type (Optional shortcut for Faster Triage)</h3>
              <span className="text-xs text-slate-400">Default: Chest Pain / Cardiac</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  id={`cat-btn-${cat.id}`}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`flex flex-col items-center p-3.5 rounded-xl border text-center transition-all ${
                    selectedCategory === cat.id
                      ? 'bg-red-600 text-white border-red-400 shadow-lg scale-102 font-bold'
                      : `${cat.color} border-slate-800`
                  }`}
                >
                  <div className="mb-2">{cat.icon}</div>
                  <span className="text-xs leading-tight">{cat.label}</span>
                </button>
              ))}
            </div>

            {/* Optional Context Note */}
            <div className="pt-2">
              <input
                id="emergency-notes-input"
                type="text"
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                placeholder="Optional quick notes: e.g. 'Patient collapsed in kitchen, breathing heavily'..."
                className="w-full bg-slate-900/90 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-red-500"
              />
            </div>
          </div>

          {/* Nearest Emergency Services Preview Strip */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4 flex items-center gap-3">
              <div className="p-3 rounded-xl bg-emerald-950 border border-emerald-700/40 text-emerald-400">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase">Closest Trauma Center</span>
                <p className="text-xs font-bold text-white mt-0.5">{hospitals[0]?.name}</p>
                <p className="text-[11px] text-emerald-400">{hospitals[0]?.driveTimeMin} min drive • {hospitals[0]?.icuBedsAvailable} ICU beds open</p>
              </div>
            </div>

            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4 flex items-center gap-3">
              <div className="p-3 rounded-xl bg-sky-950 border border-sky-700/40 text-sky-400">
                <Ambulance className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase">Nearest Available EMS Squad</span>
                <p className="text-xs font-bold text-white mt-0.5">{responderUnits[0]?.name}</p>
                <p className="text-[11px] text-sky-400">Est. Arrival: 4–6 mins • Station 14</p>
              </div>
            </div>

            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4 flex items-center gap-3">
              <div className="p-3 rounded-xl bg-purple-950 border border-purple-700/40 text-purple-400">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase">Emergency Medical ID</span>
                <p className="text-xs font-bold text-white mt-0.5">{medicalProfile.fullName} ({medicalProfile.bloodType})</p>
                <p className="text-[11px] text-purple-400">Allergies: {medicalProfile.allergies.length} registered</p>
              </div>
            </div>
          </div>

        </div>
      )}
    </div>
  );
};
