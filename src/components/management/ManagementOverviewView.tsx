import React from 'react';
import { Siren, Activity, Building2, Ambulance, ClipboardCheck, PieChart } from 'lucide-react';
import { ManagementTab, useApp } from '../../context/AppContext';

export const ManagementOverviewView: React.FC = () => {
  const { incidents, setManagementTab } = useApp();
  const active = incidents.filter((incident) => incident.status !== 'resolved');
  const links: { tab: ManagementTab; label: string; detail: string; icon: React.ReactNode }[] = [
    { tab: 'cad', label: 'Active emergencies', detail: `${active.length} cases requiring monitoring`, icon: <Siren /> },
    { tab: 'telemetry', label: 'Live tracking', detail: 'Location and responder telemetry', icon: <Activity /> },
    { tab: 'hospital_capacity', label: 'Hospital management', detail: 'Capacity and diversion status', icon: <Building2 /> },
    { tab: 'transfers', label: 'Ambulance management', detail: 'Units and transfer coordination', icon: <Ambulance /> },
    { tab: 'status', label: 'Status monitoring', detail: 'Follow cases through completion', icon: <ClipboardCheck /> },
    { tab: 'analytics', label: 'Reports & analytics', detail: 'Operational performance and trends', icon: <PieChart /> },
  ];
  return <div className="space-y-6"><div><p className="text-sm font-bold uppercase tracking-wider text-indigo-400">Management dashboard</p><h1 className="mt-1 text-2xl font-black text-white">Operations overview</h1><p className="mt-2 text-sm text-slate-400">Choose an operational area. User-facing tools are intentionally not included here.</p></div><div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{links.map((link) => <button key={link.tab} onClick={() => setManagementTab(link.tab)} className="rounded-2xl border border-slate-800 bg-slate-900 p-5 text-left hover:border-indigo-500/60 hover:bg-slate-800 transition"><div className="text-indigo-300">{link.icon}</div><h2 className="mt-5 font-bold text-white">{link.label}</h2><p className="mt-1 text-sm text-slate-400">{link.detail}</p></button>)}</div></div>;
};
