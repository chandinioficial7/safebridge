export type UserRole = 'patient' | 'management';

export type EmergencySeverity = 'P1_CRITICAL' | 'P2_URGENT' | 'P3_STANDARD' | 'P4_MINOR';

export type IncidentStatus = 
  | 'idle'
  | 'triggered'
  | 'dispatching'
  | 'en_route'
  | 'on_scene'
  | 'transporting'
  | 'arrived_hospital'
  | 'resolved';

export type EmergencyCategory = 
  | 'cardiac'
  | 'accident'
  | 'respiratory'
  | 'bleeding'
  | 'stroke'
  | 'fire'
  | 'pediatric'
  | 'maternal'
  | 'general';

export interface LocationCoords {
  lat: number;
  lng: number;
  address: string;
  landmark?: string;
}

export interface ResponderUnit {
  id: string;
  name: string;
  type: 'ALS_Ambulance' | 'BLS_Ambulance' | 'Air_Rescue' | 'Quick_Bike' | 'Fire_Rescue';
  callSign: string;
  paramedicNames: string[];
  contactNumber: string;
  status: 'available' | 'dispatched' | 'en_route' | 'on_scene' | 'transporting' | 'maintenance';
  location: LocationCoords;
  speedKmh: number;
  batteryOrFuel: number;
  equipment: string[];
}

export interface PatientVitals {
  heartRate: number;
  spo2: number;
  systolicBP: number;
  diastolicBP: number;
  respiratoryRate: number;
  temperatureC: number;
  gcsScore: number; // Glasgow Coma Scale (3-15)
  ecgRhythm: 'Normal Sinus' | 'Sinus Tachycardia' | 'Atrial Fibrillation' | 'ST Elevation' | 'Ventricular Tachycardia';
  bloodSugar: number;
  painScale: number; // 1-10
  lastUpdated: string;
}

export interface MedicalLogEntry {
  id: string;
  timestamp: string;
  adminBy: string;
  action: string;
  dosage?: string;
  route?: string;
  response: string;
}

export interface MedicalProfile {
  id: string;
  fullName: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  bloodType: 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';
  allergies: string[];
  chronicConditions: string[];
  medications: string[];
  emergencyContacts: {
    name: string;
    relationship: string;
    phone: string;
    notifyOnSOS: boolean;
  }[];
  organDonor: boolean;
  insuranceProvider: string;
  policyNumber: string;
  primaryPhysician: string;
  physicianPhone: string;
  specialInstructions: string;
  qrId: string;
}

export interface HospitalFacility {
  id: string;
  name: string;
  type: 'Trauma Center Level 1' | 'Trauma Center Level 2' | 'General Hospital' | 'Specialty Cardiac Center' | 'Pediatric Emergency';
  address: string;
  distanceKm: number;
  driveTimeMin: number;
  phone: string;
  status: 'normal' | 'busy' | 'diverting';
  icuBedsTotal: number;
  icuBedsAvailable: number;
  erBaysTotal: number;
  erBaysAvailable: number;
  ventilatorsAvailable: number;
  bloodBank: {
    oNeg: number; // units
    oPos: number;
    aPos: number;
    bPos: number;
    abPos: number;
  };
  specialties: string[];
  coordinates: { x: number; y: number }; // percentage on interactive map (0-100)
}

export interface EmergencyIncident {
  id: string;
  code: string;
  timestamp: string;
  patientName: string;
  patientAge: number;
  patientGender: string;
  category: EmergencyCategory;
  severity: EmergencySeverity;
  status: IncidentStatus;
  location: LocationCoords;
  description: string;
  assignedUnitId?: string;
  assignedHospitalId?: string;
  etaMinutes: number;
  vitals: PatientVitals;
  medicalLogs: MedicalLogEntry[];
  callerPhone: string;
  aiTriageSummary?: string;
}

export interface PublicHazardReport {
  id: string;
  title: string;
  category: 'Accident' | 'Fire' | 'Road Hazard' | 'Medical' | 'Infrastructure';
  severity: 'low' | 'medium' | 'high' | 'critical';
  address: string;
  description: string;
  timestamp: string;
  reportedBy: string;
  status: 'verified' | 'investigating' | 'resolved';
  upvotes: number;
  hasPhoto: boolean;
}

export interface BroadcastAlert {
  id: string;
  title: string;
  type: 'MCI_ALERT' | 'WEATHER' | 'TRAFFIC' | 'HOSPITAL_DIVERSION' | 'PUBLIC_HEALTH';
  level: 'info' | 'warning' | 'critical';
  message: string;
  targetArea: string;
  timestamp: string;
  active: boolean;
}

export interface SafetyContact {
  id: string;
  name: string;
  relation: string;
  phone: string;
  avatar: string;
  status: 'safe' | 'monitoring' | 'emergency';
  lastSeen: string;
  batteryLevel: number;
  locationName: string;
}

// ==============================================================================
// Supabase Database Row Definitions (5 Core Tables)
// ==============================================================================

export interface EmergencyIncidentRow {
  id: string;
  user_id: string;
  incident_type: string;
  location: string;
  latitude: number;
  longitude: number;
  description: string;
  severity: EmergencySeverity | string;
  status: IncidentStatus | string;
  created_at?: string;
}

export interface EmergencyContactRow {
  id: string;
  user_id: string;
  name: string;
  phone: string;
  relationship: string;
  created_at?: string;
}

export interface MedicalIncidentRow {
  id: string;
  user_id: string;
  patient_name: string;
  incident_type: string;
  symptoms: string;
  location: string;
  severity: string;
  status: string;
  created_at?: string;
}

export interface ResponderUnitRow {
  id: string;
  unit_name: string;
  unit_type: string;
  latitude: number;
  longitude: number;
  status: string;
  created_at?: string;
}

export interface FirstAidGuideRow {
  id: string;
  title: string;
  description: string;
  steps: string;
  emergency_type: string;
  created_at?: string;
}

