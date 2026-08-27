import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import confetti from 'canvas-confetti';
import {
  ShieldCheck,
  Battery,
  MapPin,
  Phone,
  Send,
  Plus,
  CheckCircle2,
  Trash2,
  X,
  UserPlus,
  Database,
} from 'lucide-react';

export const SafetyCircleView: React.FC = () => {
  const { safetyContacts, notifySafetyContacts, addEmergencyContact, removeEmergencyContact, cloudStatus } = useApp();
  const [checkedIn, setCheckedIn] = useState<boolean>(false);
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [name, setName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [relationship, setRelationship] = useState<string>('Family');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const handleCheckIn = () => {
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.8 },
    });
    setCheckedIn(true);
    notifySafetyContacts('Status Check-in: I am safe and sound.');
    setTimeout(() => setCheckedIn(false), 4000);
  };

  const handleAddContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    setIsSubmitting(true);
    try {
      await addEmergencyContact(name.trim(), phone.trim(), relationship);
      setName('');
      setPhone('');
      setShowAddModal(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div id="safety-circle-container" className="space-y-6">
      
      {/* Top Banner with One-Tap "I Am Safe" Check-In */}
      <div className="bg-gradient-to-r from-teal-950/80 via-slate-900 to-slate-900 border border-teal-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-lg">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-teal-500/10 text-teal-400 border border-teal-500/20 uppercase tracking-wider">
                <ShieldCheck className="w-3.5 h-3.5" />
                Family Safety Mesh
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-400 bg-slate-800/80 px-2 py-0.5 rounded border border-slate-700">
                <Database className="w-3 h-3 text-emerald-400" />
                Supabase Synced
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Safety Circle & Geofence Monitor
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              Instantly broadcast your &quot;I am Safe&quot; status, live GPS coordinates, and battery level to your designated loved ones with a single tap. Contacts are synchronized with your Supabase <code className="text-emerald-400 font-mono">emergency_contacts</code> cloud table.
            </p>
          </div>

          <div className="flex flex-col items-center gap-3">
            <button
              id="i-am-safe-btn"
              onClick={handleCheckIn}
              className={`px-8 py-4 rounded-2xl font-black text-sm flex items-center gap-2 shadow-2xl transition active:scale-95 ${
                checkedIn
                  ? 'bg-emerald-500 text-slate-950'
                  : 'bg-teal-500 hover:bg-teal-400 text-slate-950 hover:shadow-teal-500/30'
              }`}
            >
              {checkedIn ? (
                <>
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Check-In Sent to Family!</span>
                </>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  <span>Send &quot;I Am Safe&quot; Check-in</span>
                </>
              )}
            </button>
            <span className="text-[11px] text-teal-300/80 font-mono">
              Notifies {safetyContacts.length} trusted contacts in cloud
            </span>
          </div>
        </div>
      </div>

      {/* Safety Contacts Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              Designated Emergency Contacts
              <span className="text-xs text-slate-400 font-normal font-mono">
                ({cloudStatus.tableStatuses.emergency_contacts?.count ?? safetyContacts.length} in Supabase)
              </span>
            </h3>
            <p className="text-xs text-slate-400">Stored in public.emergency_contacts table</p>
          </div>

          <button
            id="add-contact-btn"
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-slate-950 text-xs font-bold transition shadow"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Add Emergency Contact</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {safetyContacts.map((contact) => (
            <div
              key={contact.id}
              className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4 hover:border-slate-700 transition shadow-lg relative group"
            >
              <div className="flex items-center gap-3">
                <img
                  src={contact.avatar}
                  alt={contact.name}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-full object-cover border-2 border-teal-500/60 shadow"
                />
                <div className="flex-1">
                  <h4 className="text-sm font-bold text-white leading-tight">{contact.name}</h4>
                  <span className="text-xs text-teal-400 font-medium">{contact.relation}</span>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  contact.status === 'safe'
                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                    : contact.status === 'emergency'
                    ? 'bg-red-600 text-white animate-pulse'
                    : 'bg-amber-950 text-amber-300 border border-amber-800'
                }`}>
                  {contact.status}
                </span>
              </div>

              <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800/80 text-xs space-y-2">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-500" />
                    <span className="truncate max-w-[170px]">{contact.locationName}</span>
                  </span>
                  <span className="text-[10px] text-slate-500">{contact.lastSeen}</span>
                </div>

                <div className="flex items-center justify-between text-slate-400 pt-1 border-t border-slate-900">
                  <span className="flex items-center gap-1.5">
                    <Battery className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Battery: {contact.batteryLevel}%</span>
                  </span>
                  <span className="text-[10px] text-emerald-400 font-mono">{contact.phone}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={`tel:${contact.phone}`}
                  className="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center justify-center gap-1.5 transition"
                >
                  <Phone className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Call Directly</span>
                </a>
                <button
                  onClick={() => removeEmergencyContact(contact.id)}
                  title="Remove from Supabase"
                  className="p-2 rounded-xl bg-slate-950 hover:bg-rose-950 text-slate-500 hover:text-rose-400 border border-slate-800 hover:border-rose-800 transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add Emergency Contact Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5 text-slate-200">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-teal-500/20 text-teal-400 border border-teal-500/30">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Add Emergency Contact</h3>
                  <p className="text-xs text-slate-400 font-mono">Insert into public.emergency_contacts</p>
                </div>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddContact} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5">Contact Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Rachel Adams"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-teal-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5">Phone Number</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-teal-500 font-mono"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5">Relationship</label>
                <select
                  value={relationship}
                  onChange={(e) => setRelationship(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-teal-500"
                >
                  <option value="Spouse">Spouse / Partner</option>
                  <option value="Parent">Parent</option>
                  <option value="Sibling">Sibling</option>
                  <option value="Child">Child</option>
                  <option value="Primary Physician">Primary Physician</option>
                  <option value="Guardian">Guardian</option>
                  <option value="Colleague">Colleague / Friend</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-bold transition flex items-center gap-2 disabled:opacity-50"
                >
                  <Plus className="w-4 h-4" />
                  <span>{isSubmitting ? 'Saving to Cloud...' : 'Save to Supabase'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
