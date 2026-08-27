import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { PublicHazardReport } from '../../types';
import {
  AlertTriangle,
  Car,
  Flame,
  Wrench,
  Activity,
  UploadCloud,
  Mic,
  ThumbsUp,
  MapPin,
  CheckCircle2,
  Clock,
  Shield,
  Plus,
} from 'lucide-react';

export const IncidentReportView: React.FC = () => {
  const { hazards, createHazardReport, upvoteHazard } = useApp();
  const [showForm, setShowForm] = useState<boolean>(false);

  // Form State
  const [title, setTitle] = useState<string>('');
  const [category, setCategory] = useState<PublicHazardReport['category']>('Accident');
  const [severity, setSeverity] = useState<PublicHazardReport['severity']>('high');
  const [address, setAddress] = useState<string>('Market St & 5th Avenue Intersection');
  const [description, setDescription] = useState<string>('');
  const [hasPhoto, setHasPhoto] = useState<boolean>(true);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [voiceRecorded, setVoiceRecorded] = useState<boolean>(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    createHazardReport({
      title,
      category,
      severity,
      address,
      description,
      reportedBy: 'Verified Citizen (You)',
      hasPhoto,
    });

    setTitle('');
    setDescription('');
    setShowForm(false);
  };

  return (
    <div id="incident-report-container" className="space-y-6">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
        <div>
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-bold text-white">Community Incident & Hazard Reporter</h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Report road collisions, fires, downed power lines, or hazards directly to municipal EMS dispatchers.
          </p>
        </div>

        <button
          id="toggle-report-form-btn"
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-slate-950 font-black text-xs shadow-lg transition"
        >
          <Plus className="w-4 h-4" />
          <span>{showForm ? 'Close Report Form' : 'Report New Incident'}</span>
        </button>
      </div>

      {/* Incident Creation Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4 animate-fade-in shadow-xl">
          <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-3">
            Submit Public Incident to SafeBridge CAD Network
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Incident Headline</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Multi-Car Pileup blocking northbound lanes"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="text-xs text-slate-400 block mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white"
              >
                <option value="Accident">Vehicle Accident</option>
                <option value="Fire">Structure / Vehicle Fire</option>
                <option value="Road Hazard">Road Hazard / Debris</option>
                <option value="Medical">Public Medical Emergency</option>
                <option value="Infrastructure">Powerline / Gas / Water Leak</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Location / Cross Streets</label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3.5 py-2.5 text-xs text-white"
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-slate-400 block mb-1">Severity Assessment</label>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { id: 'low', label: 'Low', color: 'border-blue-500 text-blue-400' },
                  { id: 'medium', label: 'Med', color: 'border-amber-500 text-amber-400' },
                  { id: 'high', label: 'High', color: 'border-orange-500 text-orange-400' },
                  { id: 'critical', label: 'Critical', color: 'border-red-500 text-red-400' },
                ].map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSeverity(s.id as any)}
                    className={`py-2 rounded-xl text-xs font-bold border transition ${
                      severity === s.id
                        ? 'bg-slate-800 border-white text-white shadow'
                        : `bg-slate-950 ${s.color} border-slate-800`
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="text-xs text-slate-400 block mb-1">Detailed Description</label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe injuries, trapped passengers, fire spread, or road blockages..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>

          {/* Attachments: Photo + Audio memo */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => setHasPhoto(!hasPhoto)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium border transition ${
                hasPhoto
                  ? 'bg-emerald-950/80 border-emerald-500/60 text-emerald-300'
                  : 'bg-slate-950 border-slate-800 text-slate-400'
              }`}
            >
              <UploadCloud className="w-4 h-4" />
              <span>{hasPhoto ? 'Photo Attached (scene_01.jpg)' : 'Attach Photo'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (isRecording) {
                  setIsRecording(false);
                  setVoiceRecorded(true);
                } else {
                  setIsRecording(true);
                }
              }}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium border transition ${
                isRecording
                  ? 'bg-red-600 text-white animate-pulse'
                  : voiceRecorded
                  ? 'bg-teal-950/80 border-teal-500/60 text-teal-300'
                  : 'bg-slate-950 border-slate-800 text-slate-400'
              }`}
            >
              <Mic className="w-4 h-4" />
              <span>{isRecording ? 'Recording (00:04)...' : voiceRecorded ? 'Voice Note Attached (0:12s)' : 'Add Voice Memo'}</span>
            </button>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black shadow-lg transition"
            >
              Submit Report to Dispatch
            </button>
          </div>
        </form>
      )}

      {/* Reports Feed List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white">Live Verified Public Hazards</h3>
          <span className="text-xs text-slate-400">{hazards.length} Active Reports in your Area</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {hazards.map((hazard) => (
            <div
              key={hazard.id}
              className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-3 hover:border-slate-700 transition"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                      hazard.severity === 'critical'
                        ? 'bg-red-600 text-white'
                        : hazard.severity === 'high'
                        ? 'bg-orange-500 text-slate-950 font-bold'
                        : 'bg-amber-500 text-slate-950 font-bold'
                    }`}>
                      {hazard.severity}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">{hazard.category}</span>
                  </div>
                  <h4 className="text-base font-bold text-white mt-1">{hazard.title}</h4>
                </div>

                <div className="p-2 rounded-xl bg-slate-950 text-amber-400 border border-slate-800">
                  {hazard.category === 'Accident' ? (
                    <Car className="w-5 h-5" />
                  ) : hazard.category === 'Fire' ? (
                    <Flame className="w-5 h-5 text-orange-400" />
                  ) : (
                    <AlertTriangle className="w-5 h-5" />
                  )}
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                {hazard.description}
              </p>

              <div className="text-xs text-slate-400 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                <span>{hazard.address}</span>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-800/60 text-xs text-slate-400">
                <span className="flex items-center gap-1 text-[11px]">
                  <Clock className="w-3.5 h-3.5" />
                  {hazard.timestamp} • By {hazard.reportedBy}
                </span>

                <button
                  onClick={() => upvoteHazard(hazard.id)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white transition font-medium"
                >
                  <ThumbsUp className="w-3.5 h-3.5 text-amber-400" />
                  <span>Confirm ({hazard.upvotes})</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
