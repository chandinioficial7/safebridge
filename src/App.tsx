import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { EmergencySOSView } from './components/patient/EmergencySOSView';
import { MedicalIDView } from './components/patient/MedicalIDView';
import { UserDashboardView } from './components/patient/UserDashboardView';
import { EmergencyCompanionView } from './components/patient/EmergencyCompanionView';
import { SessionGate } from './components/SessionGate';

import { CADCommandCenter } from './components/management/CADCommandCenter';
import { ParamedicTelemetryView } from './components/management/ParamedicTelemetryView';
import { HospitalCapacityView } from './components/management/HospitalCapacityView';
import { InterHospitalTransferView } from './components/management/InterHospitalTransferView';
import { AnalyticsView } from './components/management/AnalyticsView';
import { ManagementOverviewView } from './components/management/ManagementOverviewView';
import { EmergencyStatusView } from './components/management/EmergencyStatusView';


const MainContent: React.FC = () => {
  const { role, patientTab, managementTab, highContrast, sessionStage, incidents } = useApp();

  if (sessionStage !== 'workspace') return <SessionGate />;

  return (
    <div className={`min-h-screen flex flex-col font-sans transition-colors ${
      highContrast
        ? 'bg-black text-yellow-300'
        : 'bg-slate-950 text-slate-100'
    }`}>
      {/* Universal Navigation Header */}
      <Header />

      {/* Main View Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {role === 'patient' ? (
          <div>
            {patientTab === 'sos' && <EmergencySOSView />}
            {patientTab === 'dashboard' && <UserDashboardView />}
            {patientTab === 'tracking' && <EmergencyCompanionView />}
            {patientTab === 'companion' && <EmergencyCompanionView />}
            {patientTab === 'appointments' && <div className="rounded-2xl border border-slate-800 bg-slate-900 p-7"><h1 className="text-xl font-bold">Appointments</h1><p className="mt-2 text-sm text-slate-400">No upcoming appointments. When appointments are connected, they will appear here.</p></div>}
            {patientTab === 'history' && <div className="space-y-4"><h1 className="text-xl font-bold">Emergency history</h1>{incidents.filter((incident) => incident.status === 'resolved').length ? incidents.filter((incident) => incident.status === 'resolved').map((incident) => <div key={incident.id} className="rounded-xl border border-slate-800 bg-slate-900 p-4"><b>{incident.code}</b><span className="ml-2 text-sm text-slate-400">{incident.timestamp} · Completed</span></div>) : <div className="rounded-2xl border border-slate-800 bg-slate-900 p-7 text-sm text-slate-400">No completed emergencies yet.</div>}</div>}
            {patientTab === 'settings' && <MedicalIDView />}
          </div>
        ) : (
          <div>
            {managementTab === 'overview' && <ManagementOverviewView />}
            {managementTab === 'cad' && <CADCommandCenter />}
            {managementTab === 'telemetry' && <ParamedicTelemetryView />}
            {managementTab === 'hospital_capacity' && <HospitalCapacityView />}
            {managementTab === 'transfers' && <InterHospitalTransferView />}
            {managementTab === 'status' && <EmergencyStatusView />}
            {managementTab === 'analytics' && <AnalyticsView />}
          </div>
        )}
      </main>

      {/* Bottom Emergency Status Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950 py-4 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span className="font-semibold text-slate-300">SafeBridge Healthcare Network</span>
            <span>• Universal EMS CAD Integration</span>
          </div>

          <div className="flex items-center gap-4 text-slate-400">
            <span className="hidden md:inline">Current Role: <strong className="text-white capitalize">{role === 'patient' ? 'Patient / Citizen' : 'EMS Dispatch / Hospital'}</strong></span>
            <span>Emergency Hotline: <strong className="text-red-400">911 / 112</strong></span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}
