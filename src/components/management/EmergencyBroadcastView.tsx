import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { BroadcastAlert } from '../../types';
import {
  Siren,
  AlertTriangle,
  Radio,
  Send,
  Trash2,
  CheckCircle2,
  Clock,
  MapPin,
  Flame,
  CloudRain,
  ShieldAlert,
} from 'lucide-react';

export const EmergencyBroadcastView: React.FC = () => {
  const { broadcasts, sendBroadcastAlert, dismissBroadcastAlert } = useApp();

  const [title, setTitle] = useState<string>('');
  const [type, setType] = useState<BroadcastAlert['type']>('MCI_ALERT');
  const [level, setLevel] = useState<BroadcastAlert['level']>('critical');
  const [targetArea, setTargetArea] = useState<string>('Downtown Metro & Waterfront Sector');
  const [message, setMessage] = useState<string>('');

  const handleBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;

    sendBroadcastAlert({
      title,
      type,
      level,
      message,
      targetArea,
    });

    setTitle('');
    setMessage('');
  };

  const presetBroadcasts = [
    {
      title: 'Mass Casualty Incident (MCI) Level 2 Protocol',
      type: 'MCI_ALERT' as const,
      level: 'critical' as const,
      area: 'Market Street Commercial Corridor',
      msg: 'Multi-vehicle collision with structure impact. All available ALS units and air medevac report to CAD Sector 4.',
    },
    {
      title: 'Severe Flash Flood & Road Blockage Alert',
      type: 'WEATHER' as const,
      level: 'warning' as const,
      area: 'Bayshore Expressway Underpasses',
      msg: 'Rapidly rising water levels. Underpass closed. All non-emergency civilian traffic avoid Sector 2.',
    },
    {
      title: 'St. Jude Trauma Bay Surge Alert',
      type: 'HOSPITAL_DIVERSION' as const,
      level: 'warning' as const,
      area: 'Metro East District',
      msg: 'St. Jude Trauma center receiving high influx. Non-trauma transports reroute to City Memorial.',
    },
  ];

  return (
    <div id="emergency-broadcast-container" className="space-y-6">
      
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-rose-950/80 via-slate-900 to-slate-900 border border-rose-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-rose-600 text-white animate-pulse">
            <Siren className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Civil Protection & Mass Emergency Broadcast Network
            </h2>
            <p className="text-xs text-slate-300 mt-1">
              Issue high-priority EAS / Wireless Emergency Alerts (WEA) across civilian phones, sirens, and ambulance CAD terminals.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Broadcast Creation Console (6 cols) */}
        <div className="lg:col-span-6 space-y-4">
          <form onSubmit={handleBroadcast} className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
            <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-3 flex items-center gap-2">
              <Radio className="w-4 h-4 text-rose-400" />
              <span>Compose Public Emergency Alert</span>
            </h3>

            {/* Presets */}
            <div className="space-y-1.5">
              <span className="text-[10px] text-slate-500 font-bold uppercase">Quick Incident Templates</span>
              <div className="flex flex-wrap gap-1.5">
                {presetBroadcasts.map((p, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setTitle(p.title);
                      setType(p.type);
                      setLevel(p.level);
                      setTargetArea(p.area);
                      setMessage(p.msg);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 text-[10px] text-rose-300 border border-slate-800 transition"
                  >
                    {p.title.split(' ')[0]} {p.title.split(' ')[1]}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs text-slate-400 block mb-1">Broadcast Headline</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. FLASH FLOOD EMERGENCY: Seek Higher Ground"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-slate-400 block mb-1">Alert Classification</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                >
                  <option value="MCI_ALERT">Mass Casualty Incident (MCI)</option>
                  <option value="WEATHER">Severe Weather / Flood</option>
                  <option value="TRAFFIC">Major Road Hazard</option>
                  <option value="HOSPITAL_DIVERSION">Hospital Diversion Surge</option>
                  <option value="PUBLIC_HEALTH">Public Health Emergency</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">Priority Tier</label>
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                >
                  <option value="critical">Critical (Loud Siren Alarm)</option>
                  <option value="warning">Warning (High Priority)</option>
                  <option value="info">Info Advisory</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs text-slate-400 block mb-1">Target Geographic Zone / Sector</label>
              <input
                type="text"
                value={targetArea}
                onChange={(e) => setTargetArea(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white"
              />
            </div>

            <div>
              <label className="text-xs text-slate-400 block mb-1">Message Body (Civilian Instructions)</label>
              <textarea
                required
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="State exact hazard details and immediate protective actions..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black text-xs shadow-lg transition flex items-center justify-center gap-2"
            >
              <Siren className="w-4 h-4" />
              <span>Transmitting Siren & Mass Civilian Broadcast</span>
            </button>
          </form>
        </div>

        {/* Right Column: Active Broadcasts List (6 cols) */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white">Active Airwave Broadcasts ({broadcasts.filter(b => b.active).length})</h3>
              <span className="text-xs text-slate-400">Live on 911 Grid</span>
            </div>

            <div className="space-y-3">
              {broadcasts.map((b) => (
                <div
                  key={b.id}
                  className={`p-4 rounded-2xl border space-y-2.5 transition ${
                    b.active
                      ? 'bg-slate-950 border-rose-500/50 shadow-lg'
                      : 'bg-slate-950/40 border-slate-800 opacity-60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                          b.level === 'critical' ? 'bg-red-600 text-white' : 'bg-amber-500 text-slate-950 font-bold'
                        }`}>
                          {b.level}
                        </span>
                        <span className="text-xs text-slate-400 font-mono">{b.type}</span>
                      </div>
                      <h4 className="text-sm font-bold text-white mt-1">{b.title}</h4>
                    </div>

                    {b.active && (
                      <button
                        onClick={() => dismissBroadcastAlert(b.id)}
                        className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-rose-400 transition"
                        title="Dismiss Alert"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">{b.message}</p>

                  <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-900">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {b.targetArea}
                    </span>
                    <span>{b.timestamp}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
