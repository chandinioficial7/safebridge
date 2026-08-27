import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { HospitalFacility } from '../../types';
import { soundManager } from '../../utils/audio';
import {
  Building2,
  BedDouble,
  Activity,
  HeartPulse,
  AlertTriangle,
  Plus,
  Minus,
  CheckCircle2,
  Droplet,
  Wind,
  ShieldAlert,
  Send,
} from 'lucide-react';

export const HospitalCapacityView: React.FC = () => {
  const {
    hospitals,
    updateHospitalBedCapacity,
    toggleHospitalDiversion,
    sendBroadcastAlert,
  } = useApp();

  const [bloodRequestSent, setBloodRequestSent] = useState<string | null>(null);

  const handleBloodReplenish = (hosp: HospitalFacility) => {
    soundManager.playRadioChirp();
    setBloodRequestSent(hosp.id);
    sendBroadcastAlert({
      title: `Emergency O- Negative Blood Surge Request: ${hosp.name}`,
      type: 'PUBLIC_HEALTH',
      level: 'warning',
      message: `Regional Red Cross and Blood Bank drone delivery dispatched 12 units of O- to ${hosp.name}.`,
      targetArea: hosp.address,
    });
    setTimeout(() => setBloodRequestSent(null), 4000);
  };

  return (
    <div id="hospital-capacity-container" className="space-y-6">
      
      {/* Top Banner Overview */}
      <div className="bg-gradient-to-r from-purple-950/80 via-slate-900 to-slate-900 border border-purple-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-purple-500/10 text-purple-400 border border-purple-500/20 uppercase tracking-wider">
              <Building2 className="w-3.5 h-3.5" />
              Regional Health Authority Hub
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Hospital ED, ICU & Resource Allocation
            </h2>
            <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
              Live bi-directional command interface for managing critical bed counts, ventilator pools, blood supplies, and emergency diversion statuses across all trauma centers.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:min-w-[260px]">
            <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 text-center">
              <span className="text-[10px] text-slate-400 font-bold uppercase">Total Available ICU</span>
              <p className="text-2xl font-black text-emerald-400 mt-1">
                {hospitals.reduce((acc, h) => acc + h.icuBedsAvailable, 0)}
              </p>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 text-center">
              <span className="text-[10px] text-slate-400 font-bold uppercase">On Diversion</span>
              <p className="text-2xl font-black text-red-400 mt-1">
                {hospitals.filter((h) => h.status === 'diverting').length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Facilities Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {hospitals.map((hosp) => {
          const isDiverting = hosp.status === 'diverting';

          return (
            <div
              key={hosp.id}
              className={`bg-slate-900/90 border rounded-3xl p-6 space-y-6 transition shadow-xl ${
                isDiverting
                  ? 'border-red-900/60 bg-red-950/20'
                  : 'border-slate-800 hover:border-slate-700'
              }`}
            >
              {/* Header: Name, Status & Diversion Toggle */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-slate-800/80 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-purple-400">
                      {hosp.type}
                    </span>
                    <span className="text-xs text-slate-500">• {hosp.phone}</span>
                  </div>
                  <h3 className="text-lg font-black text-white mt-1">{hosp.name}</h3>
                  <p className="text-xs text-slate-400">{hosp.address}</p>
                </div>

                {/* Diversion Switch Button */}
                <button
                  id={`diversion-toggle-${hosp.id}`}
                  onClick={() => toggleHospitalDiversion(hosp.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow ${
                    isDiverting
                      ? 'bg-red-600 text-white animate-pulse'
                      : 'bg-emerald-950 text-emerald-300 border border-emerald-800 hover:bg-emerald-900'
                  }`}
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>{isDiverting ? 'DIVERSION ACTIVE' : 'ACCEPTING EMS'}</span>
                </button>
              </div>

              {/* Resource Capacity Controller Counters */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                
                {/* ICU Beds */}
                <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col justify-between">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                    <span className="font-bold text-[10px] uppercase">ICU Beds</span>
                    <BedDouble className="w-3.5 h-3.5 text-emerald-400" />
                  </div>
                  <div className="flex items-baseline gap-1 my-1">
                    <span className={`text-2xl font-black ${hosp.icuBedsAvailable > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {hosp.icuBedsAvailable}
                    </span>
                    <span className="text-xs text-slate-500">/ {hosp.icuBedsTotal}</span>
                  </div>
                  <div className="flex items-center gap-1.5 mt-2">
                    <button
                      onClick={() => updateHospitalBedCapacity(hosp.id, 'icuBedsAvailable', -1)}
                      className="p-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 flex-1 flex justify-center"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => updateHospitalBedCapacity(hosp.id, 'icuBedsAvailable', 1)}
                      className="p-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 flex-1 flex justify-center"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* ER Bays */}
                <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col justify-between">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                    <span className="font-bold text-[10px] uppercase">ER Triage Bays</span>
                    <Activity className="w-3.5 h-3.5 text-sky-400" />
                  </div>
                  <div className="flex items-baseline gap-1 my-1">
                    <span className="text-2xl font-black text-sky-400">{hosp.erBaysAvailable}</span>
                    <span className="text-xs text-slate-500">/ {hosp.erBaysTotal}</span>
                  </div>
                  <div className="flex items-center gap-1.5 mt-2">
                    <button
                      onClick={() => updateHospitalBedCapacity(hosp.id, 'erBaysAvailable', -1)}
                      className="p-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 flex-1 flex justify-center"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => updateHospitalBedCapacity(hosp.id, 'erBaysAvailable', 1)}
                      className="p-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 flex-1 flex justify-center"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* Ventilators */}
                <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col justify-between">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                    <span className="font-bold text-[10px] uppercase">Ventilators</span>
                    <Wind className="w-3.5 h-3.5 text-purple-400" />
                  </div>
                  <div className="flex items-baseline gap-1 my-1">
                    <span className="text-2xl font-black text-purple-400">{hosp.ventilatorsAvailable}</span>
                    <span className="text-xs text-slate-500">Units</span>
                  </div>
                  <div className="flex items-center gap-1.5 mt-2">
                    <button
                      onClick={() => updateHospitalBedCapacity(hosp.id, 'ventilatorsAvailable', -1)}
                      className="p-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 flex-1 flex justify-center"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => updateHospitalBedCapacity(hosp.id, 'ventilatorsAvailable', 1)}
                      className="p-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 flex-1 flex justify-center"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>

              </div>

              {/* Blood Bank Reserves */}
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800/80 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
                    <Droplet className="w-4 h-4 text-rose-500" />
                    <span>Blood Bank Reserve Inventory</span>
                  </div>
                  
                  <button
                    onClick={() => handleBloodReplenish(hosp)}
                    className="text-[11px] font-bold text-rose-400 hover:text-rose-300 flex items-center gap-1"
                  >
                    <Send className="w-3 h-3" />
                    <span>{bloodRequestSent === hosp.id ? 'Emergency Courier Dispatched!' : 'Drone Restock'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-5 gap-2 text-center text-xs">
                  <div className="p-2 rounded-xl bg-rose-950/40 border border-rose-900/60">
                    <span className="text-[10px] text-rose-400 font-bold">O- Neg</span>
                    <p className="font-bold text-white mt-0.5">{hosp.bloodBank.oNeg} u</p>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-400 font-bold">O+ Pos</span>
                    <p className="font-bold text-white mt-0.5">{hosp.bloodBank.oPos} u</p>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-400 font-bold">A+ Pos</span>
                    <p className="font-bold text-white mt-0.5">{hosp.bloodBank.aPos} u</p>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-400 font-bold">B+ Pos</span>
                    <p className="font-bold text-white mt-0.5">{hosp.bloodBank.bPos} u</p>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-400 font-bold">AB+ Pos</span>
                    <p className="font-bold text-white mt-0.5">{hosp.bloodBank.abPos} u</p>
                  </div>
                </div>
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
};
