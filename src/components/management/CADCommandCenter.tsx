import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { EmergencyIncident, ResponderUnit, IncidentStatus } from '../../types';
import { InteractiveEmergencyMap } from '../common/InteractiveEmergencyMap';
import { soundManager } from '../../utils/audio';
import {
  LayoutDashboard,
  Radio,
  Ambulance,
  PhoneCall,
  Activity,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Navigation,
  Building2,
  Filter,
  Flame,
  Car,
  HeartPulse,
  Send,
  Zap,
} from 'lucide-react';

export const CADCommandCenter: React.FC = () => {
  const {
    incidents,
    responderUnits,
    hospitals,
    selectedIncidentId,
    setSelectedIncidentId,
    assignUnitToIncident,
    assignHospitalToIncident,
    updateIncidentStatus,
  } = useApp();

  const [severityFilter, setSeverityFilter] = useState<string>('all');

  const selectedIncident = incidents.find((i) => i.id === selectedIncidentId) || incidents[0];

  const filteredIncidents = incidents.filter((inc) => {
    if (severityFilter === 'all') return true;
    if (severityFilter === 'critical') return inc.severity === 'P1_CRITICAL';
    if (severityFilter === 'active') return inc.status !== 'resolved';
    return true;
  });

  const availableUnits = responderUnits.filter((u) => u.status === 'available');

  const statusPipeline: { id: IncidentStatus; label: string }[] = [
    { id: 'dispatching', label: '1. Dispatching' },
    { id: 'en_route', label: '2. En Route' },
    { id: 'on_scene', label: '3. On Scene' },
    { id: 'transporting', label: '4. Transporting' },
    { id: 'arrived_hospital', label: '5. Hospital Arrival' },
    { id: 'resolved', label: '6. Resolved' },
  ];

  return (
    <div id="cad-command-center-container" className="space-y-6">
      
      {/* Top CAD Stats Header */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
          <span className="text-[10px] text-slate-400 font-bold uppercase">Active CAD Calls</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-black text-white">{incidents.filter((i) => i.status !== 'resolved').length}</span>
            <span className="text-xs text-red-400 font-bold">{incidents.filter((i) => i.severity === 'P1_CRITICAL').length} Critical P1</span>
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
          <span className="text-[10px] text-slate-400 font-bold uppercase">EMS Units Deployed</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-black text-sky-400">{responderUnits.filter((u) => u.status !== 'available').length}</span>
            <span className="text-xs text-slate-400">/ {responderUnits.length} Total Units</span>
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
          <span className="text-[10px] text-slate-400 font-bold uppercase">Avg Response Time</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-black text-emerald-400">5.8</span>
            <span className="text-xs text-emerald-400/80">mins (Target &lt;8m)</span>
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
          <span className="text-[10px] text-slate-400 font-bold uppercase">Open Trauma Beds</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-black text-purple-400">
              {hospitals.reduce((acc, h) => acc + h.icuBedsAvailable, 0)}
            </span>
            <span className="text-xs text-slate-400">ICU Beds Regional</span>
          </div>
        </div>
      </div>

      {/* Main CAD Split Screen: Incident Queue + Active Call Command Terminal */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Incoming Calls Queue (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-3">
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Radio className="w-4 h-4 text-indigo-400 animate-pulse" />
                <h3 className="text-sm font-bold text-white">911 CAD Call Queue</h3>
              </div>
              <div className="flex items-center gap-1">
                {['all', 'active', 'critical'].map((f) => (
                  <button
                    key={f}
                    onClick={() => setSeverityFilter(f)}
                    className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${
                      severityFilter === f ? 'bg-indigo-600 text-white' : 'bg-slate-950 text-slate-400'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            {/* Incidents Scroll List */}
            <div className="space-y-2.5 max-h-[640px] overflow-y-auto pr-1">
              {filteredIncidents.map((inc) => {
                const isSelected = inc.id === selectedIncidentId;
                const isCritical = inc.severity === 'P1_CRITICAL';

                return (
                  <div
                    key={inc.id}
                    id={`cad-item-${inc.id}`}
                    onClick={() => setSelectedIncidentId(inc.id)}
                    className={`p-3.5 rounded-xl border cursor-pointer transition ${
                      isSelected
                        ? 'bg-slate-800 border-indigo-500 shadow-lg'
                        : 'bg-slate-950/80 border-slate-800/80 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${
                          isCritical ? 'bg-red-500 animate-ping' : 'bg-amber-400'
                        }`}></span>
                        <span className="text-xs font-mono font-bold text-white">{inc.code}</span>
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                        isCritical ? 'bg-red-950 text-red-400 border border-red-800' : 'bg-slate-800 text-slate-300'
                      }`}>
                        {inc.severity.split('_')[1]}
                      </span>
                    </div>

                    <h4 className="text-xs font-bold text-slate-200 truncate">
                      {inc.patientName} ({inc.patientAge}y) • {inc.category.toUpperCase()}
                    </h4>
                    <p className="text-[11px] text-slate-400 truncate mt-0.5">{inc.location.address}</p>

                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-800/60 text-[10px] text-slate-400 font-mono">
                      <span className="capitalize text-indigo-300 font-bold">{inc.status.replace('_', ' ')}</span>
                      <span>ETA: <strong className="text-white">{inc.etaMinutes}m</strong></span>
                    </div>
                  </div>
                );
              })}
            </div>

          </div>
        </div>

        {/* Right Column: CAD Active Call Dispatch Console (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          
          {selectedIncident ? (
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-6">
              
              {/* Incident Header & Live Status */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded bg-red-600 text-white font-mono">
                      {selectedIncident.code}
                    </span>
                    <span className="text-xs font-bold text-slate-400">{selectedIncident.timestamp}</span>
                  </div>
                  <h2 className="text-xl font-black text-white mt-1">
                    {selectedIncident.patientName} ({selectedIncident.patientAge}y, {selectedIncident.patientGender})
                  </h2>
                  <p className="text-xs text-slate-300">
                    Location: <strong className="text-white">{selectedIncident.location.address}</strong> ({selectedIncident.location.landmark})
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">Caller:</span>
                  <a
                    href={`tel:${selectedIncident.callerPhone}`}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono font-bold"
                  >
                    <PhoneCall className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{selectedIncident.callerPhone}</span>
                  </a>
                </div>
              </div>

              {/* AI CAD Triage Summary Alert */}
              {selectedIncident.aiTriageSummary && (
                <div className="p-3.5 rounded-xl bg-indigo-950/60 border border-indigo-600/40 text-xs flex items-start gap-2.5">
                  <Zap className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-indigo-300">AI Dispatch Recommendation:</strong>
                    <p className="text-slate-300 mt-0.5">{selectedIncident.aiTriageSummary}</p>
                  </div>
                </div>
              )}

              {/* Status Pipeline Step-Tracker */}
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">
                  Incident CAD Workflow Progression
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-1.5">
                  {statusPipeline.map((step) => (
                    <button
                      key={step.id}
                      onClick={() => updateIncidentStatus(selectedIncident.id, step.id)}
                      className={`py-2 px-2 rounded-xl text-[11px] font-bold border transition ${
                        selectedIncident.status === step.id
                          ? 'bg-indigo-600 border-indigo-400 text-white shadow-lg'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {step.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Unit Assignment & Hospital Pairing */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Assign Responder Unit */}
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-sky-400 uppercase">Assigned EMS Unit</span>
                    <Ambulance className="w-4 h-4 text-sky-400" />
                  </div>

                  <select
                    value={selectedIncident.assignedUnitId || ''}
                    onChange={(e) => assignUnitToIncident(selectedIncident.id, e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                  >
                    <option value="">-- Select Available Unit --</option>
                    {responderUnits.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.callSign} - {u.name} ({u.status})
                      </option>
                    ))}
                  </select>

                  <p className="text-[11px] text-slate-400">
                    Assigning a unit immediately pings the mobile telemetry terminal and maps turn-by-turn routing.
                  </p>
                </div>

                {/* Assign Receiving Hospital */}
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-purple-400 uppercase">Receiving Trauma Facility</span>
                    <Building2 className="w-4 h-4 text-purple-400" />
                  </div>

                  <select
                    value={selectedIncident.assignedHospitalId || ''}
                    onChange={(e) => assignHospitalToIncident(selectedIncident.id, e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                  >
                    <option value="">-- Select Trauma Center --</option>
                    {hospitals.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.name} ({h.icuBedsAvailable} ICU Beds, {h.driveTimeMin}m drive)
                      </option>
                    ))}
                  </select>

                  <p className="text-[11px] text-slate-400">
                    Auto-reserves ER bay and alerts on-call trauma surgeon team of inbound transport.
                  </p>
                </div>
              </div>

              {/* Interactive Vector Radar Map */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                  Live Dispatch Tactical Map
                </span>
                <InteractiveEmergencyMap
                  hospitals={hospitals}
                  units={responderUnits}
                  incidents={incidents}
                  activeIncident={selectedIncident}
                  className="w-full h-80"
                />
              </div>

            </div>
          ) : (
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-12 text-center text-slate-400">
              Select an incident from the CAD queue to view details and dispatch resources.
            </div>
          )}

        </div>

      </div>

    </div>
  );
};
