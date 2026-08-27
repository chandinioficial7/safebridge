import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { soundManager } from '../../utils/audio';
import {
  ArrowRightLeft,
  Navigation,
  Battery,
  Plane,
  HeartPulse,
  Droplet,
  Clock,
  CheckCircle2,
  Building2,
  AlertTriangle,
  Play,
  Send,
  Zap,
} from 'lucide-react';

interface DroneMission {
  id: string;
  droneCallSign: string;
  payload: string;
  source: string;
  destination: string;
  status: 'in_flight' | 'landing' | 'standby' | 'completed';
  battery: number;
  altitudeM: number;
  speedKmh: number;
  etaMin: number;
}

export const InterHospitalTransferView: React.FC = () => {
  const { hospitals } = useApp();

  const [droneMissions, setDroneMissions] = useState<DroneMission[]>([
    {
      id: 'dm-101',
      droneCallSign: 'AERO-DEFIB-01',
      payload: 'Automated AED & Epinephrine Kit',
      source: 'St. Jude Helipad Hub',
      destination: 'Market St Civic Park',
      status: 'in_flight',
      battery: 84,
      altitudeM: 120,
      speedKmh: 92,
      etaMin: 3,
    },
    {
      id: 'dm-102',
      droneCallSign: 'AERO-BLOOD-04',
      payload: '4 Units O- Negative Packed RBCs',
      source: 'Regional Blood Center',
      destination: 'Northgate Community Hospital',
      status: 'in_flight',
      battery: 76,
      altitudeM: 145,
      speedKmh: 105,
      etaMin: 6,
    },
  ]);

  const [transferOrigin, setTransferOrigin] = useState<string>(hospitals[3]?.id || 'hosp-4');
  const [transferTarget, setTransferTarget] = useState<string>(hospitals[0]?.id || 'hosp-1');
  const [transferReason, setTransferReason] = useState<string>('Unstable Aortic Dissection requiring Level 1 Cardiothoracic OR');
  const [newTransferCreated, setNewTransferCreated] = useState<boolean>(false);

  const handleLaunchDrone = (payloadName: string) => {
    soundManager.playRadioChirp();
    const newMission: DroneMission = {
      id: `dm-${Date.now().toString().slice(-3)}`,
      droneCallSign: `AERO-EXP-${Math.floor(10 + Math.random() * 90)}`,
      payload: payloadName,
      source: 'St. Jude Metropolitan Trauma Center',
      destination: 'Emergency Scene / Clinic',
      status: 'in_flight',
      battery: 98,
      altitudeM: 110,
      speedKmh: 98,
      etaMin: 4,
    };
    setDroneMissions([newMission, ...droneMissions]);
  };

  const handleInitiateTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    soundManager.playRadioChirp();
    setNewTransferCreated(true);
    setTimeout(() => setNewTransferCreated(false), 4000);
  };

  return (
    <div id="inter-hospital-transfer-container" className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-sky-950/80 via-slate-900 to-slate-900 border border-sky-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-sky-500/10 text-sky-400 border border-sky-500/20 uppercase tracking-wider">
              <ArrowRightLeft className="w-3.5 h-3.5" />
              Golden Hour Emergency Logistics
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Inter-Hospital Transfer & Drone Logistics Hub
            </h2>
            <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
              Coordinate critical patient bed-to-bed transfers, air medevac routes, and automated autonomous drone delivery for blood and life-saving equipment.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleLaunchDrone('Emergency O- Blood Units (2x)')}
              className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-lg transition flex items-center gap-1.5"
            >
              <Droplet className="w-4 h-4" />
              <span>Launch Blood Drone</span>
            </button>
            <button
              onClick={() => handleLaunchDrone('Automated AED & Trauma Kit')}
              className="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs shadow-lg transition flex items-center gap-1.5"
            >
              <Plane className="w-4 h-4" />
              <span>Deploy AED Drone</span>
            </button>
          </div>
        </div>
      </div>

      {/* Grid: Active Drone Missions + Inter-Hospital Transfer Dispatch Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Active Autonomous Drone Missions (6 cols) */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Plane className="w-5 h-5 text-sky-400" />
                <h3 className="text-sm font-bold text-white">Active Autonomous Drone Flights</h3>
              </div>
              <span className="text-xs font-mono text-emerald-400 font-bold">
                {droneMissions.length} Active in Sky
              </span>
            </div>

            <div className="space-y-3">
              {droneMissions.map((drone) => (
                <div
                  key={drone.id}
                  className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-3 shadow-lg"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-sky-400 font-mono uppercase tracking-wider">
                        {drone.droneCallSign}
                      </span>
                      <h4 className="text-sm font-bold text-white mt-0.5">{drone.payload}</h4>
                    </div>

                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800 uppercase animate-pulse">
                      In Flight ({drone.etaMin}m ETA)
                    </span>
                  </div>

                  <div className="text-xs text-slate-400 space-y-1 font-mono text-[11px]">
                    <div className="flex justify-between">
                      <span>Origin:</span>
                      <span className="text-slate-200">{drone.source}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Target:</span>
                      <span className="text-sky-300 font-bold">{drone.destination}</span>
                    </div>
                  </div>

                  {/* Flight Telemetry Strip */}
                  <div className="grid grid-cols-3 gap-2 bg-slate-900 p-2.5 rounded-xl border border-slate-800/60 text-center text-xs">
                    <div>
                      <span className="text-[9px] text-slate-500 uppercase font-bold">Speed</span>
                      <p className="font-bold text-white font-mono">{drone.speedKmh} km/h</p>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-500 uppercase font-bold">Altitude</span>
                      <p className="font-bold text-white font-mono">{drone.altitudeM} m</p>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-500 uppercase font-bold">Battery</span>
                      <p className="font-bold text-emerald-400 font-mono">{drone.battery}%</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

          </div>
        </div>

        {/* Right Column: Inter-Hospital Critical Transfer Request Form (6 cols) */}
        <div className="lg:col-span-6 space-y-4">
          <form onSubmit={handleInitiateTransfer} className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
              <ArrowRightLeft className="w-5 h-5 text-purple-400" />
              <h3 className="text-sm font-bold text-white">Create Inter-Facility Emergency Transfer</h3>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs text-slate-400 block mb-1">Origin Facility (Referring Hospital)</label>
                <select
                  value={transferOrigin}
                  onChange={(e) => setTransferOrigin(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white"
                >
                  {hospitals.map((h) => (
                    <option key={h.id} value={h.id}>{h.name} ({h.type})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">Destination Facility (Receiving Specialty Center)</label>
                <select
                  value={transferTarget}
                  onChange={(e) => setTransferTarget(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white"
                >
                  {hospitals.map((h) => (
                    <option key={h.id} value={h.id}>{h.name} ({h.icuBedsAvailable} ICU Beds Open)</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">Clinical Indication & Golden Hour Priority</label>
                <textarea
                  rows={2}
                  value={transferReason}
                  onChange={(e) => setTransferReason(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">Transport Vehicle Mode</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    className="p-2.5 rounded-xl bg-slate-800 border border-sky-500 text-xs font-bold text-white text-center"
                  >
                    Critical Care ALS
                  </button>
                  <button
                    type="button"
                    className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-medium text-slate-400 text-center"
                  >
                    Air Medevac Chopper
                  </button>
                  <button
                    type="button"
                    className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-medium text-slate-400 text-center"
                  >
                    Mobile ICU (MICU)
                  </button>
                </div>
              </div>

              {newTransferCreated && (
                <div className="p-3 bg-emerald-950/60 border border-emerald-500/40 rounded-xl text-xs text-emerald-300 flex items-center gap-2 animate-fade-in">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Transfer Approved & Golden Hour Fast-Track Route Reserved.</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-lg transition"
              >
                Authorize Patient Inter-Hospital Transfer
              </button>
            </div>
          </form>
        </div>

      </div>

    </div>
  );
};
