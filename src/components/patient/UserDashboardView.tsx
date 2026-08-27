import React from 'react';
import { Siren, MapPin, MessageCircleHeart, CalendarDays, History, Settings } from 'lucide-react';
import { useApp, PatientTab } from '../../context/AppContext';

export const UserDashboardView: React.FC = () => {
  const { activeUserIncident, setPatientTab } = useApp();
  const actions: { tab: PatientTab; label: string; desc: string; icon: React.ReactNode; accent: string }[] = [
    { tab: 'sos', label: 'Emergency SOS', desc: 'Send your location and request help.', icon: <Siren />, accent: 'border-red-500/50 bg-red-950/30' },
    { tab: 'tracking', label: 'Live tracking', desc: activeUserIncident ? `Response active · ${activeUserIncident.status.replace('_', ' ')}` : 'No active emergency right now.', icon: <MapPin />, accent: 'border-sky-500/30' },
    { tab: 'companion', label: 'AI emergency companion', desc: 'Active-emergency support and confirmed updates only.', icon: <MessageCircleHeart />, accent: 'border-slate-700' },
    { tab: 'appointments', label: 'Appointments', desc: 'View upcoming care appointments.', icon: <CalendarDays />, accent: 'border-slate-700' },
    { tab: 'history', label: 'Emergency history', desc: 'Review completed emergency cases.', icon: <History />, accent: 'border-slate-700' },
    { tab: 'settings', label: 'Profile & settings', desc: 'Medical ID, contacts and preferences.', icon: <Settings />, accent: 'border-slate-700' },
  ];
  return <div className="space-y-6"><div><p className="text-sm font-bold text-red-400 uppercase tracking-wider">User dashboard</p><h1 className="mt-1 text-2xl font-black text-white">How can we help?</h1><p className="mt-2 text-sm text-slate-400">Your urgent action is always first. Other care tools stay separate and easy to find.</p></div><div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{actions.map((action) => <button key={action.tab} onClick={() => setPatientTab(action.tab)} className={`rounded-2xl border p-5 text-left transition hover:bg-slate-900 ${action.accent}`}><div className="text-slate-200">{action.icon}</div><h2 className="mt-5 font-bold text-white">{action.label}</h2><p className="mt-1 text-sm text-slate-400">{action.desc}</p></button>)}</div>{activeUserIncident && <button onClick={() => setPatientTab('companion')} className="w-full rounded-2xl border border-red-500/40 bg-red-950/30 p-4 text-left"><div className="flex items-center gap-2 text-red-300 font-bold"><MessageCircleHeart className="w-5 h-5" />Emergency companion is active</div><p className="mt-1 text-sm text-slate-300">Follow the assigned ambulance and hospital progress. This companion provides status support, not medical diagnosis.</p></button>}</div>;
};
