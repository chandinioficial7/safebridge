import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  FileHeart,
  QrCode,
  AlertTriangle,
  Heart,
  Pill,
  Shield,
  Phone,
  User,
  Edit3,
  Check,
  Download,
  Share2,
  Plus,
  Trash2,
} from 'lucide-react';

export const MedicalIDView: React.FC = () => {
  const { medicalProfile, updateMedicalProfile } = useApp();
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [formData, setFormData] = useState(medicalProfile);
  const [newAllergy, setNewAllergy] = useState<string>('');
  const [newMedication, setNewMedication] = useState<string>('');

  const handleSave = () => {
    updateMedicalProfile(formData);
    setIsEditing(false);
  };

  const addAllergy = () => {
    if (newAllergy.trim()) {
      setFormData({
        ...formData,
        allergies: [...formData.allergies, newAllergy.trim()],
      });
      setNewAllergy('');
    }
  };

  const removeAllergy = (idx: number) => {
    setFormData({
      ...formData,
      allergies: formData.allergies.filter((_, i) => i !== idx),
    });
  };

  const addMed = () => {
    if (newMedication.trim()) {
      setFormData({
        ...formData,
        medications: [...formData.medications, newMedication.trim()],
      });
      setNewMedication('');
    }
  };

  const removeMed = (idx: number) => {
    setFormData({
      ...formData,
      medications: formData.medications.filter((_, i) => i !== idx),
    });
  };

  return (
    <div id="medical-id-container" className="space-y-6">
      
      {/* Top Banner Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900/80 border border-slate-800 rounded-2xl p-4 sm:p-5">
        <div>
          <div className="flex items-center gap-2">
            <FileHeart className="w-5 h-5 text-emerald-400" />
            <h2 className="text-lg font-bold text-white">Emergency Medical ID & QR Passport</h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Paramedics scan this QR code or receive this encrypted card automatically when you trigger an emergency SOS.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isEditing ? (
            <>
              <button
                onClick={handleSave}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg transition"
              >
                <Check className="w-4 h-4" />
                <span>Save Changes</span>
              </button>
              <button
                onClick={() => {
                  setFormData(medicalProfile);
                  setIsEditing(false);
                }}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
              >
                Cancel
              </button>
            </>
          ) : (
            <button
              id="edit-medical-profile-btn"
              onClick={() => {
                setFormData(medicalProfile);
                setIsEditing(true);
              }}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition"
            >
              <Edit3 className="w-4 h-4 text-sky-400" />
              <span>Edit Profile</span>
            </button>
          )}
        </div>
      </div>

      {isEditing ? (
        /* Edit Profile Form View */
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-6 animate-fade-in">
          <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-3">
            Update Medical Emergency Information
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Full Legal Name</label>
              <input
                type="text"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white"
              />
            </div>

            <div>
              <label className="text-xs text-slate-400 block mb-1">Age</label>
              <input
                type="number"
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: parseInt(e.target.value) || 0 })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white"
              />
            </div>

            <div>
              <label className="text-xs text-slate-400 block mb-1">Blood Type</label>
              <select
                value={formData.bloodType}
                onChange={(e) => setFormData({ ...formData, bloodType: e.target.value as any })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white"
              >
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Allergies editor */}
          <div>
            <label className="text-xs text-slate-400 block mb-1 font-bold text-red-400">Allergies & Severe Reactions</label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={newAllergy}
                onChange={(e) => setNewAllergy(e.target.value)}
                placeholder="Add allergy (e.g. Penicillin, Peanuts)..."
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white"
              />
              <button
                type="button"
                onClick={addAllergy}
                className="px-3.5 py-2 rounded-xl bg-red-600 text-white text-xs font-bold"
              >
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.allergies.map((all, idx) => (
                <span key={idx} className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-950/80 border border-red-800 text-red-300 text-xs">
                  {all}
                  <button onClick={() => removeAllergy(idx)} className="hover:text-white">
                    <Trash2 className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Medications editor */}
          <div>
            <label className="text-xs text-slate-400 block mb-1 font-bold text-sky-400">Current Medications</label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={newMedication}
                onChange={(e) => setNewMedication(e.target.value)}
                placeholder="Add medication (e.g. Albuterol Inhaler)..."
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white"
              />
              <button
                type="button"
                onClick={addMed}
                className="px-3.5 py-2 rounded-xl bg-sky-600 text-white text-xs font-bold"
              >
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.medications.map((med, idx) => (
                <span key={idx} className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-950/80 border border-sky-800 text-sky-300 text-xs">
                  {med}
                  <button onClick={() => removeMed(idx)} className="hover:text-white">
                    <Trash2 className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Insurance & Doctor */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Insurance Provider & Policy #</label>
              <input
                type="text"
                value={formData.insuranceProvider}
                onChange={(e) => setFormData({ ...formData, insuranceProvider: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Primary Physician</label>
              <input
                type="text"
                value={formData.primaryPhysician}
                onChange={(e) => setFormData({ ...formData, primaryPhysician: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white"
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-slate-400 block mb-1">Special Emergency Instructions</label>
            <textarea
              value={formData.specialInstructions}
              onChange={(e) => setFormData({ ...formData, specialInstructions: e.target.value })}
              rows={2}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white"
            />
          </div>
        </div>
      ) : (
        /* Digital Medical Card Presentation */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Main Emergency ID Card (2 cols) */}
          <div className="lg:col-span-2 space-y-4">
            <div className="relative overflow-hidden rounded-3xl border-2 border-emerald-500/40 bg-gradient-to-br from-slate-900 via-slate-950 to-emerald-950/40 p-6 sm:p-8 shadow-2xl space-y-6">
              
              {/* Header Badges */}
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-red-600 text-white text-[11px] font-black uppercase tracking-wider">
                      BLOOD {medicalProfile.bloodType}
                    </span>
                    {medicalProfile.organDonor && (
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-600 text-white text-[11px] font-bold uppercase tracking-wider flex items-center gap-1">
                        <Heart className="w-3 h-3 fill-current" />
                        Organ Donor
                      </span>
                    )}
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-black text-white mt-2">
                    {medicalProfile.fullName}
                  </h1>
                  <p className="text-xs text-slate-400">
                    Age {medicalProfile.age} • {medicalProfile.gender} • Passport ID: {medicalProfile.qrId}
                  </p>
                </div>

                <div className="p-3 rounded-2xl bg-emerald-950/80 border border-emerald-500/40 text-emerald-400">
                  <Shield className="w-8 h-8" />
                </div>
              </div>

              {/* Critical Alert Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Allergies */}
                <div className="p-4 rounded-2xl bg-red-950/40 border border-red-800/60 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-red-400 uppercase tracking-wider">
                    <AlertTriangle className="w-4 h-4" />
                    <span>Known Allergies</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {medicalProfile.allergies.map((all, i) => (
                      <span key={i} className="px-2.5 py-1 rounded-lg bg-red-900/60 text-red-200 text-xs font-medium border border-red-700/50">
                        {all}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Chronic Conditions */}
                <div className="p-4 rounded-2xl bg-purple-950/40 border border-purple-800/60 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-purple-400 uppercase tracking-wider">
                    <Heart className="w-4 h-4" />
                    <span>Chronic Conditions</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {medicalProfile.chronicConditions.map((cond, i) => (
                      <span key={i} className="px-2.5 py-1 rounded-lg bg-purple-900/60 text-purple-200 text-xs font-medium border border-purple-700/50">
                        {cond}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Current Medications */}
              <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-sky-400 uppercase tracking-wider">
                  <Pill className="w-4 h-4" />
                  <span>Prescribed Medications & Dosages</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {medicalProfile.medications.map((med, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs text-slate-200 bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                      <span className="w-2 h-2 rounded-full bg-sky-400"></span>
                      <span>{med}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Emergency Contacts */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                  Designated Emergency Contacts
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {medicalProfile.emergencyContacts.map((contact, idx) => (
                    <div key={idx} className="p-3 bg-slate-900/80 rounded-xl border border-slate-800 flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold text-white">{contact.name}</p>
                        <p className="text-[11px] text-slate-400">{contact.relationship} • {contact.phone}</p>
                      </div>
                      <a
                        href={`tel:${contact.phone}`}
                        className="p-2 rounded-lg bg-emerald-950 text-emerald-400 border border-emerald-700/40 hover:bg-emerald-900 transition"
                      >
                        <Phone className="w-4 h-4" />
                      </a>
                    </div>
                  ))}
                </div>
              </div>

              {/* Special Instructions Note */}
              <div className="p-3.5 rounded-xl bg-amber-950/30 border border-amber-800/40 text-xs text-amber-200">
                <strong className="text-amber-400">EMT Note:</strong> {medicalProfile.specialInstructions}
              </div>

            </div>
          </div>

          {/* Right Column: First Responder QR Lockscreen Scan */}
          <div className="space-y-4">
            
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 text-center space-y-4">
              <div className="flex items-center justify-center gap-2 text-xs font-bold text-slate-300 uppercase tracking-wider">
                <QrCode className="w-4 h-4 text-emerald-400" />
                <span>Responder Scan Code</span>
              </div>

              {/* Stylized QR Code Canvas */}
              <div className="p-4 bg-white rounded-2xl inline-block shadow-2xl mx-auto">
                <svg className="w-44 h-44" viewBox="0 0 100 100" fill="none">
                  {/* Outer corner anchors */}
                  <rect x="5" y="5" width="25" height="25" fill="#0f172a" rx="4" />
                  <rect x="9" y="9" width="17" height="17" fill="#ffffff" rx="2" />
                  <rect x="13" y="13" width="9" height="9" fill="#0f172a" rx="1" />

                  <rect x="70" y="5" width="25" height="25" fill="#0f172a" rx="4" />
                  <rect x="74" y="9" width="17" height="17" fill="#ffffff" rx="2" />
                  <rect x="78" y="13" width="9" height="9" fill="#0f172a" rx="1" />

                  <rect x="5" y="70" width="25" height="25" fill="#0f172a" rx="4" />
                  <rect x="9" y="74" width="17" height="17" fill="#ffffff" rx="2" />
                  <rect x="13" y="78" width="9" height="9" fill="#0f172a" rx="1" />

                  {/* QR Data Matrix simulation */}
                  <rect x="36" y="8" width="6" height="6" fill="#0f172a" />
                  <rect x="48" y="8" width="6" height="6" fill="#0f172a" />
                  <rect x="58" y="14" width="6" height="6" fill="#0f172a" />
                  <rect x="36" y="24" width="6" height="6" fill="#0f172a" />
                  <rect x="48" y="28" width="6" height="6" fill="#0f172a" />

                  <rect x="8" y="38" width="6" height="6" fill="#0f172a" />
                  <rect x="18" y="44" width="6" height="6" fill="#0f172a" />
                  <rect x="36" y="40" width="8" height="8" fill="#ef4444" rx="2" />
                  <rect x="52" y="40" width="6" height="6" fill="#0f172a" />
                  <rect x="68" y="38" width="6" height="6" fill="#0f172a" />
                  <rect x="80" y="44" width="6" height="6" fill="#0f172a" />

                  <rect x="36" y="58" width="6" height="6" fill="#0f172a" />
                  <rect x="48" y="52" width="6" height="6" fill="#0f172a" />
                  <rect x="62" y="60" width="6" height="6" fill="#0f172a" />
                  <rect x="74" y="72" width="6" height="6" fill="#0f172a" />
                  <rect x="86" y="80" width="6" height="6" fill="#0f172a" />
                  <rect x="40" y="78" width="6" height="6" fill="#0f172a" />
                  <rect x="54" y="82" width="6" height="6" fill="#0f172a" />
                </svg>
              </div>

              <p className="text-xs text-slate-400 font-mono">
                {medicalProfile.qrId}
              </p>
              <p className="text-[11px] text-slate-500">
                Compatible with Apple Health, Android Emergency Info, and EMS CAD scanners.
              </p>
            </div>

            {/* Insurance Card summary */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-3">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                Primary Health Insurance
              </span>
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs space-y-1">
                <p className="font-bold text-white">{medicalProfile.insuranceProvider}</p>
                <p className="text-slate-400">Policy: <strong className="text-emerald-400">{medicalProfile.policyNumber}</strong></p>
                <p className="text-slate-400">Physician: {medicalProfile.primaryPhysician}</p>
                <p className="text-slate-500 text-[10px]">Clinic Phone: {medicalProfile.physicianPhone}</p>
              </div>
            </div>

          </div>

        </div>
      )}

    </div>
  );
};
