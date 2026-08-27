import React, { useState } from 'react';
import { ShieldAlert, HeartPulse, Radio, ArrowRight, LockKeyhole, UserRound } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const SessionGate: React.FC = () => {
  const { sessionStage, beginAuthentication, completeAuthentication, chooseRole } = useApp();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!email.includes('@')) {
      setError('Enter a valid email address to continue.');
      return;
    }
    setError('');
    setLoading(true);
    window.setTimeout(() => {
      setLoading(false);
      completeAuthentication();
    }, 450);
  };

  const shell = (content: React.ReactNode) => (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-5">
      <div className="w-full max-w-xl">{content}</div>
    </div>
  );

  if (sessionStage === 'landing') return shell(
    <section className="rounded-3xl border border-slate-800 bg-slate-900/70 p-7 sm:p-10 shadow-2xl">
      <div className="flex items-center gap-3 mb-8"><div className="rounded-2xl bg-red-600 p-3"><ShieldAlert /></div><div><h1 className="text-2xl font-black">Safe<span className="text-red-500">Bridge</span></h1><p className="text-sm text-slate-400">Emergency support when every moment matters.</p></div></div>
      <h2 className="text-3xl sm:text-4xl font-black tracking-tight">Connect to emergency care with confidence.</h2>
      <p className="mt-4 text-slate-300 leading-relaxed">Send an SOS, follow the response, and keep your emergency information ready. Management teams use a separate operational workspace to coordinate the same cases.</p>
      <button onClick={beginAuthentication} className="mt-8 inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 font-bold hover:bg-red-500 transition"><span>Log in or sign up</span><ArrowRight className="w-4 h-4" /></button>
    </section>
  );

  if (sessionStage === 'auth') return shell(
    <form onSubmit={submit} className="rounded-3xl border border-slate-800 bg-slate-900/70 p-7 sm:p-10 shadow-2xl space-y-5">
      <div className="flex items-center gap-3"><div className="rounded-2xl bg-slate-800 p-3 text-red-400"><LockKeyhole /></div><div><h1 className="text-2xl font-black">{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1><p className="text-sm text-slate-400">Authentication comes before workspace selection.</p></div></div>
      <label className="block text-sm font-semibold">Email address<input autoFocus value={email} onChange={(e) => setEmail(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-red-500" placeholder="you@example.com" /></label>
      {error && <p role="alert" className="rounded-xl border border-red-500/40 bg-red-950/40 p-3 text-sm text-red-300">{error}</p>}
      <button disabled={loading} className="w-full rounded-xl bg-red-600 px-4 py-3 font-bold disabled:opacity-60">{loading ? 'Authenticating…' : mode === 'login' ? 'Log in' : 'Sign up'}</button>
      <button type="button" onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError(''); }} className="w-full text-sm font-semibold text-slate-400 hover:text-white">{mode === 'login' ? 'Need an account? Sign up' : 'Already have an account? Log in'}</button>
    </form>
  );

  return shell(
    <section className="rounded-3xl border border-slate-800 bg-slate-900/70 p-7 sm:p-10 shadow-2xl">
      <div className="flex items-center gap-3"><div className="rounded-2xl bg-red-600 p-3"><UserRound /></div><div><h1 className="text-2xl font-black">Choose your workspace</h1><p className="text-sm text-slate-400">Select the interface that matches what you need to do.</p></div></div>
      <div className="grid sm:grid-cols-2 gap-4 mt-8">
        <button onClick={() => chooseRole('patient')} className="text-left rounded-2xl border border-slate-700 bg-slate-950 p-6 hover:border-red-500 hover:bg-red-950/20 transition"><HeartPulse className="w-8 h-8 text-red-400" /><h2 className="mt-4 text-xl font-black">👤 USER</h2><p className="mt-2 text-sm text-slate-400">SOS, live emergency updates, appointments, history and settings.</p></button>
        <button onClick={() => chooseRole('management')} className="text-left rounded-2xl border border-slate-700 bg-slate-950 p-6 hover:border-indigo-500 hover:bg-indigo-950/20 transition"><Radio className="w-8 h-8 text-indigo-400" /><h2 className="mt-4 text-xl font-black">🛠️ MANAGEMENT</h2><p className="mt-2 text-sm text-slate-400">Monitor active cases, locations, hospitals, ambulances and reports.</p></button>
      </div>
    </section>
  );
};
