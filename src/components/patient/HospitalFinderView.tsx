import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { HospitalFacility } from '../../types';
import { InteractiveEmergencyMap } from '../common/InteractiveEmergencyMap';
import {
  Hospital,
  Building2,
  Navigation,
  Phone,
  BedDouble,
  HeartPulse,
  Activity,
  Clock,
  CheckCircle2,
  AlertCircle,
  Filter,
  Search,
  Sparkles,
} from 'lucide-react';

export const HospitalFinderView: React.FC = () => {
  const { hospitals, updateHospitalBedCapacity } = useApp();
  const [filterType, setFilterType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [preRegisteredHospId, setPreRegisteredHospId] = useState<string | null>(null);

  const filteredHospitals = hospitals.filter((h) => {
    const matchesSearch = h.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          h.specialties.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()));
    if (filterType === 'all') return matchesSearch;
    if (filterType === 'trauma1') return matchesSearch && h.type.includes('Level 1');
    if (filterType === 'cardiac') return matchesSearch && (h.type.includes('Cardiac') || h.specialties.some(s => s.includes('Cath')));
    if (filterType === 'pediatric') return matchesSearch && (h.type.includes('Pediatric') || h.specialties.some(s => s.includes('PICU')));
    return matchesSearch;
  });

  const handlePreRegister = (hosp: HospitalFacility) => {
    setPreRegisteredHospId(hosp.id);
    if (hosp.icuBedsAvailable > 0) {
      updateHospitalBedCapacity(hosp.id, 'icuBedsAvailable', -1);
    }
  };

  return (
    <div id="hospital-finder-container" className="space-y-6">
      
      {/* Search & Filter Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 backdrop-blur-md space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Hospital className="w-5 h-5 text-purple-400" />
              <h2 className="text-lg font-bold text-white">Live Emergency Hospital & ICU Bed Directory</h2>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Live telemetry feed from regional trauma centers with real-time bed availability and diversion status.
            </p>
          </div>

          {/* Filter Chips */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'all', label: 'All Centers' },
              { id: 'trauma1', label: 'Level 1 Trauma' },
              { id: 'cardiac', label: 'Cardiac Cath' },
              { id: 'pediatric', label: 'Pediatric' },
            ].map((chip) => (
              <button
                key={chip.id}
                onClick={() => setFilterType(chip.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                  filterType === chip.id
                    ? 'bg-purple-600 text-white shadow-md'
                    : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>

        {/* Search input */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by hospital name, specialty (e.g. Stroke, Burn Unit, STEMI)..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
          />
        </div>
      </div>

      {/* Grid: Map + Hospital Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Interactive Map */}
        <div className="space-y-4">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-white">Trauma Centers Map</h3>
              <span className="text-xs text-purple-400 font-bold">{filteredHospitals.length} Facilities</span>
            </div>
            <InteractiveEmergencyMap
              hospitals={filteredHospitals}
              className="w-full h-80"
            />
          </div>

          {/* Diversion Status Info Banner */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 text-xs space-y-2">
            <div className="flex items-center gap-2 text-amber-400 font-bold">
              <AlertCircle className="w-4 h-4" />
              <span>Regional Diversion Alert System</span>
            </div>
            <p className="text-slate-400 leading-relaxed">
              When hospitals enter <strong className="text-red-400">Diversion</strong> status due to ICU capacity, ambulances are rerouted automatically through SafeBridge CAD algorithms.
            </p>
          </div>
        </div>

        {/* Right 2 Columns: Hospital Cards List */}
        <div className="lg:col-span-2 space-y-4">
          {filteredHospitals.map((hosp) => {
            const isPreRegistered = preRegisteredHospId === hosp.id;
            const isDiverting = hosp.status === 'diverting';

            return (
              <div
                key={hosp.id}
                id={`hosp-card-${hosp.id}`}
                className={`bg-slate-900/90 border rounded-2xl p-5 space-y-4 transition hover:border-slate-700 ${
                  isDiverting
                    ? 'border-red-900/60 bg-red-950/20'
                    : 'border-slate-800'
                }`}
              >
                {/* Card Top */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        isDiverting
                          ? 'bg-red-600 text-white animate-pulse'
                          : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                      }`}>
                        {isDiverting ? 'On Diversion (Full)' : 'Accepting Trauma Patients'}
                      </span>
                      <span className="text-xs text-slate-400 font-mono">
                        {hosp.distanceKm} km • {hosp.driveTimeMin} min drive
                      </span>
                    </div>

                    <h3 className="text-lg font-black text-white">{hosp.name}</h3>
                    <p className="text-xs text-slate-400 flex items-center gap-1">
                      <Building2 className="w-3.5 h-3.5 text-slate-500" />
                      <span>{hosp.address}</span>
                    </p>
                  </div>

                  {/* Pre-Register Button */}
                  <div className="flex items-center gap-2">
                    <a
                      href={`tel:${hosp.phone}`}
                      className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
                      title="Direct Line to ER Triage"
                    >
                      <Phone className="w-4 h-4" />
                    </a>

                    <button
                      id={`pre-reg-btn-${hosp.id}`}
                      disabled={isDiverting || isPreRegistered}
                      onClick={() => handlePreRegister(hosp)}
                      className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-lg ${
                        isPreRegistered
                          ? 'bg-emerald-600 text-white'
                          : isDiverting
                          ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                          : 'bg-purple-600 hover:bg-purple-500 text-white'
                      }`}
                    >
                      {isPreRegistered ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Pre-Registered & Bed Reserved</span>
                        </>
                      ) : (
                        <>
                          <Navigation className="w-4 h-4" />
                          <span>Pre-Register Arrival</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Live Capacity Indicators */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-950/80 p-3.5 rounded-xl border border-slate-800/80 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-500 block uppercase font-bold">ICU Capacity</span>
                    <p className="font-bold text-white mt-0.5">
                      <strong className={hosp.icuBedsAvailable > 0 ? 'text-emerald-400' : 'text-red-400'}>
                        {hosp.icuBedsAvailable}
                      </strong> / {hosp.icuBedsTotal} Open
                    </p>
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-500 block uppercase font-bold">ER Triage Bays</span>
                    <p className="font-bold text-white mt-0.5">
                      <strong className="text-sky-400">{hosp.erBaysAvailable}</strong> / {hosp.erBaysTotal} Open
                    </p>
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-500 block uppercase font-bold">Ventilators</span>
                    <p className="font-bold text-white mt-0.5">
                      <strong className="text-purple-400">{hosp.ventilatorsAvailable}</strong> Units
                    </p>
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-500 block uppercase font-bold">O- Negative Blood</span>
                    <p className="font-bold text-white mt-0.5">
                      <strong className="text-rose-400">{hosp.bloodBank.oNeg}</strong> Units
                    </p>
                  </div>
                </div>

                {/* Specialties tags */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {hosp.specialties.map((spec, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-0.5 rounded-md bg-slate-800 text-[11px] text-slate-300 border border-slate-700/60"
                    >
                      {spec}
                    </span>
                  ))}
                </div>

              </div>
            );
          })}
        </div>

      </div>

    </div>
  );
};
