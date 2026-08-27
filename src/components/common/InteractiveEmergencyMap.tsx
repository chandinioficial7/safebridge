import React, { useState } from 'react';
import { HospitalFacility, ResponderUnit, EmergencyIncident } from '../../types';
import { Navigation, AlertTriangle, Building2, Radio, Car, HeartPulse, ExternalLink } from 'lucide-react';

interface MapProps {
  hospitals?: HospitalFacility[];
  units?: ResponderUnit[];
  incidents?: EmergencyIncident[];
  activeIncident?: EmergencyIncident | null;
  onSelectHospital?: (hospital: HospitalFacility) => void;
  onSelectIncident?: (incident: EmergencyIncident) => void;
  onSelectUnit?: (unit: ResponderUnit) => void;
  mode?: 'patient' | 'dispatch';
  className?: string;
}

export const InteractiveEmergencyMap: React.FC<MapProps> = ({
  hospitals = [],
  units = [],
  incidents = [],
  activeIncident = null,
  onSelectHospital,
  onSelectIncident,
  onSelectUnit,
  mode = 'patient',
  className = '',
}) => {
  const [selectedPin, setSelectedPin] = useState<{ type: string; id: string; title: string; desc: string } | null>(null);
  const liveLocation = activeIncident?.location;

  if (liveLocation && liveLocation.lat !== 0 && liveLocation.lng !== 0) {
    const coordinates = `${liveLocation.lat},${liveLocation.lng}`;
    const mapUrl = `https://www.google.com/maps?q=${encodeURIComponent(coordinates)}&z=16&output=embed`;
    const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(coordinates)}`;
    return (
      <div id="interactive-emergency-map" className={`relative overflow-hidden rounded-2xl border border-slate-700/60 bg-slate-950 shadow-xl ${className}`}>
        <iframe title="Live emergency location on Google Maps" src={mapUrl} className="h-[400px] w-full md:h-[480px]" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        <div className="absolute left-3 top-3 z-20 max-w-[calc(100%-1.5rem)] rounded-lg border border-slate-700 bg-slate-900/95 px-3 py-2 text-xs text-slate-100 shadow-lg backdrop-blur-md"><div className="flex items-center gap-2 font-mono"><span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />LIVE GPS LOCK</div><p className="mt-1 font-mono text-sky-300">{liveLocation.lat.toFixed(6)}, {liveLocation.lng.toFixed(6)}</p><p className="mt-1 truncate text-slate-300">{liveLocation.address}</p></div>
        <a href={directionsUrl} target="_blank" rel="noreferrer" className="absolute bottom-3 right-3 z-20 flex items-center gap-1 rounded-lg bg-slate-900/95 px-3 py-2 text-xs font-bold text-white shadow-lg hover:bg-slate-800"><ExternalLink className="w-3.5 h-3.5" />Open in Google Maps</a>
      </div>
    );
  }

  return (
    <div id="interactive-emergency-map" className={`relative overflow-hidden rounded-2xl border border-slate-700/60 bg-slate-950 select-none shadow-xl ${className}`}>
      {/* Map Graphic Grid / Roads */}
      <svg className="absolute inset-0 w-full h-full opacity-40 pointer-events-none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="grid-pattern" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#334155" strokeWidth="0.8" />
          </pattern>
          <linearGradient id="route-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="50%" stopColor="#ef4444" />
            <stop offset="100%" stopColor="#10b981" />
          </linearGradient>
        </defs>
        
        <rect width="100%" height="100%" fill="url(#grid-pattern)" />
        
        {/* Major Expressways / Arterials */}
        <path d="M 0 120 Q 200 180 500 140 T 1000 200" fill="none" stroke="#475569" strokeWidth="6" strokeLinecap="round" opacity="0.6" />
        <path d="M 120 0 Q 180 300 240 600" fill="none" stroke="#475569" strokeWidth="5" strokeLinecap="round" opacity="0.6" />
        <path d="M 600 0 Q 550 250 750 600" fill="none" stroke="#475569" strokeWidth="5" strokeLinecap="round" opacity="0.6" />
        <path d="M 0 420 Q 450 350 1000 480" fill="none" stroke="#475569" strokeWidth="4" strokeLinecap="round" opacity="0.5" />

        {/* River / Coast line feature */}
        <path d="M 0 500 C 300 460, 450 560, 700 520 S 950 580, 1100 560" fill="none" stroke="#0284c7" strokeWidth="18" opacity="0.25" />

        {/* Active Incident Route Line (if user or selected incident is active) */}
        {activeIncident && (
          <g>
            <path
              d="M 50% 50% Q 42% 40% 38% 32%"
              fill="none"
              stroke="#ef4444"
              strokeWidth="3"
              strokeDasharray="6 4"
              className="animate-pulse"
            />
          </g>
        )}
      </svg>

      {/* Dynamic Map HUD Overlays */}
      <div className="absolute top-3 left-3 z-20 flex items-center gap-2 bg-slate-900/90 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-700 text-xs font-mono text-slate-300">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
        </span>
        <span>GPS RADAR: 37.7749° N, 122.4194° W</span>
        <span className="text-slate-500">|</span>
        <span className="text-emerald-400">SAT-LINK LOCK (9/9)</span>
      </div>

      <div className="absolute top-3 right-3 z-20 flex items-center gap-2">
        <div className="bg-slate-900/90 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-700 text-xs text-slate-300 flex items-center gap-2">
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block"></span>
            <span>Critical Incident</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-500 inline-block"></span>
            <span>EMS Unit</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span>
            <span>Trauma Center</span>
          </div>
        </div>
      </div>

      {/* Map Interactive Pins Layer */}
      <div className="relative w-full h-[400px] md:h-[480px]">
        {/* Hospitals Pins */}
        {hospitals.map((hosp) => (
          <div
            key={hosp.id}
            onClick={() => {
              setSelectedPin({
                type: 'Hospital',
                id: hosp.id,
                title: hosp.name,
                desc: `${hosp.type} • ${hosp.icuBedsAvailable} ICU Beds • ${hosp.driveTimeMin} min ETA (${hosp.distanceKm} km)`,
              });
              if (onSelectHospital) onSelectHospital(hosp);
            }}
            style={{ left: `${hosp.coordinates.x}%`, top: `${hosp.coordinates.y}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer group z-10"
          >
            <div className={`relative p-2 rounded-xl border shadow-lg transition-transform transform group-hover:scale-110 ${
              hosp.status === 'diverting'
                ? 'bg-rose-950/90 border-rose-500 text-rose-300'
                : 'bg-emerald-950/90 border-emerald-500 text-emerald-300'
            }`}>
              <Building2 className="w-5 h-5" />
              <span className="absolute -top-2 -right-2 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500 text-slate-950">
                {hosp.icuBedsAvailable} ICU
              </span>
            </div>
            <div className="absolute left-1/2 -translate-x-1/2 top-full mt-1.5 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900/95 text-white text-xs px-2.5 py-1 rounded-md border border-slate-700 whitespace-nowrap shadow-xl z-30 pointer-events-none">
              <p className="font-semibold">{hosp.name}</p>
              <p className="text-[11px] text-slate-400">{hosp.type} • {hosp.driveTimeMin} mins away</p>
            </div>
          </div>
        ))}

        {/* Responder Units Pins */}
        {units.map((unit, idx) => {
          const unitPos = [
            { x: 48, y: 42 },
            { x: 62, y: 35 },
            { x: 30, y: 72 },
            { x: 74, y: 56 },
          ][idx % 4];

          return (
            <div
              key={unit.id}
              onClick={() => {
                setSelectedPin({
                  type: 'Responder Unit',
                  id: unit.id,
                  title: `${unit.name} (${unit.callSign})`,
                  desc: `Status: ${unit.status.toUpperCase()} • Paramedics: ${unit.paramedicNames.join(', ')} • ${unit.speedKmh} km/h`,
                });
                if (onSelectUnit) onSelectUnit(unit);
              }}
              style={{ left: `${unitPos.x}%`, top: `${unitPos.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer group z-10"
            >
              <div className="relative p-2 rounded-full bg-sky-600 border-2 border-white text-white shadow-xl group-hover:scale-110 transition-transform">
                {unit.type === 'Air_Rescue' ? (
                  <Navigation className="w-4 h-4 rotate-45" />
                ) : (
                  <Radio className="w-4 h-4" />
                )}
                {unit.status === 'en_route' && (
                  <span className="absolute -inset-1 rounded-full border-2 border-sky-400 animate-ping opacity-60"></span>
                )}
              </div>
              <div className="absolute left-1/2 -translate-x-1/2 top-full mt-1.5 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900/95 text-white text-xs px-2 py-1 rounded border border-slate-700 whitespace-nowrap shadow-xl z-30 pointer-events-none">
                <p className="font-semibold">{unit.callSign}</p>
                <p className="text-[10px] text-sky-400 capitalize">{unit.status.replace('_', ' ')} ({unit.speedKmh} km/h)</p>
              </div>
            </div>
          );
        })}

        {/* Incidents Pins */}
        {incidents.map((inc, idx) => {
          const incPos = [
            { x: 50, y: 50 },
            { x: 45, y: 58 },
            { x: 70, y: 28 },
          ][idx % 3];

          const isCritical = inc.severity === 'P1_CRITICAL';

          return (
            <div
              key={inc.id}
              onClick={() => {
                setSelectedPin({
                  type: 'Emergency Incident',
                  id: inc.id,
                  title: `${inc.code}: ${inc.patientName} (${inc.category.toUpperCase()})`,
                  desc: `${inc.description} • Status: ${inc.status.toUpperCase()} • ETA: ${inc.etaMinutes} min`,
                });
                if (onSelectIncident) onSelectIncident(inc);
              }}
              style={{ left: `${incPos.x}%`, top: `${incPos.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer group z-20"
            >
              <div className="relative">
                <div className={`p-2.5 rounded-full border-2 border-white text-white shadow-2xl transition-transform group-hover:scale-125 ${
                  isCritical ? 'bg-red-600 animate-bounce' : 'bg-amber-500'
                }`}>
                  {inc.category === 'cardiac' ? (
                    <HeartPulse className="w-5 h-5" />
                  ) : inc.category === 'accident' ? (
                    <Car className="w-5 h-5" />
                  ) : (
                    <AlertTriangle className="w-5 h-5" />
                  )}
                </div>
                <span className={`absolute -inset-2 rounded-full border-2 ${
                  isCritical ? 'border-red-500 animate-ping' : 'border-amber-400'
                } opacity-75`}></span>
              </div>
              <div className="absolute left-1/2 -translate-x-1/2 top-full mt-1.5 opacity-0 group-hover:opacity-100 transition-opacity bg-red-950/95 text-white text-xs px-2.5 py-1.5 rounded-md border border-red-500/50 whitespace-nowrap shadow-xl z-30 pointer-events-none">
                <p className="font-bold text-red-300">{inc.code} - {inc.patientName}</p>
                <p className="text-[11px] text-slate-300">{inc.category.toUpperCase()} • ETA {inc.etaMinutes} min</p>
              </div>
            </div>
          );
        })}

        {/* Current User Location Pin (Patient GPS) */}
        <div style={{ left: '50%', top: '50%' }} className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none z-30">
          <div className="relative flex items-center justify-center">
            <div className="w-6 h-6 rounded-full bg-blue-500 border-2 border-white shadow-lg flex items-center justify-center">
              <div className="w-2.5 h-2.5 rounded-full bg-white animate-pulse"></div>
            </div>
            <div className="absolute -inset-4 rounded-full border border-blue-400/50 animate-ping"></div>
          </div>
          <div className="absolute top-7 left-1/2 -translate-x-1/2 bg-blue-900/90 text-blue-100 text-[10px] font-bold px-2 py-0.5 rounded border border-blue-400 whitespace-nowrap shadow">
            YOU ARE HERE
          </div>
        </div>
      </div>

      {/* Selected Pin Info Card (Bottom Overlay) */}
      {selectedPin && (
        <div className="absolute bottom-3 left-3 right-3 bg-slate-900/95 border border-slate-700/80 rounded-xl p-3.5 flex items-start justify-between backdrop-blur-md z-30 shadow-2xl">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-800 text-sky-400 border border-slate-700">
                {selectedPin.type}
              </span>
              <h4 className="text-sm font-bold text-white">{selectedPin.title}</h4>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">{selectedPin.desc}</p>
          </div>
          <button
            onClick={() => setSelectedPin(null)}
            className="text-slate-400 hover:text-white text-xs px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 ml-2"
          >
            Close
          </button>
        </div>
      )}
    </div>
  );
};
