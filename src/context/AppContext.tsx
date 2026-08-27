import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import {
  UserRole,
  EmergencyIncident,
  HospitalFacility,
  ResponderUnit,
  MedicalProfile,
  PublicHazardReport,
  BroadcastAlert,
  SafetyContact,
  EmergencyCategory,
  EmergencySeverity,
  PatientVitals,
  MedicalLogEntry,
  EmergencyIncidentRow,
  EmergencyContactRow,
  MedicalIncidentRow,
  ResponderUnitRow,
  FirstAidGuideRow,
} from '../types';
import {
  INITIAL_MEDICAL_PROFILE,
  INITIAL_HOSPITALS,
  INITIAL_RESPONDER_UNITS,
  INITIAL_INCIDENTS,
  INITIAL_HAZARDS,
  INITIAL_BROADCASTS,
  INITIAL_SAFETY_CONTACTS,
} from '../data/initialData';
import { soundManager } from '../utils/audio';
import {
  supabase,
  CloudSyncStatus,
  checkSupabaseConnection,
  SUPABASE_PROJECT_ID,
  SUPABASE_URL,
  fetchEmergencyIncidentsFromCloud,
  insertEmergencyIncidentToCloud,
  updateEmergencyIncidentStatusInCloud,
  fetchEmergencyContactsFromCloud,
  insertEmergencyContactToCloud,
  deleteEmergencyContactFromCloud,
  fetchMedicalIncidentsFromCloud,
  insertMedicalIncidentToCloud,
  fetchResponderUnitsFromCloud,
  updateResponderUnitStatusInCloud,
  fetchFirstAidGuidesFromCloud,
  seedSupabaseTablesIfEmpty,
  generateUUID,
} from '../utils/supabase';

export type PatientTab = 'dashboard' | 'sos' | 'tracking' | 'companion' | 'appointments' | 'history' | 'settings';
export type ManagementTab = 'overview' | 'cad' | 'telemetry' | 'hospital_capacity' | 'transfers' | 'status' | 'analytics';
export type SessionStage = 'landing' | 'auth' | 'role-selection' | 'workspace';
export type LocationStatus = 'idle' | 'requesting' | 'ready' | 'denied' | 'unavailable' | 'error';

interface AppContextType {
  // Local session flow. Authentication is intentionally separate from workspace choice.
  sessionStage: SessionStage;
  authenticated: boolean;
  beginAuthentication: () => void;
  completeAuthentication: () => void;
  chooseRole: (role: UserRole) => void;
  returnToRoleSelection: () => void;
  signOut: () => void;
  userLocation: { lat: number; lng: number; address: string } | null;
  locationStatus: LocationStatus;
  locationError: string | null;
  requestUserLocation: () => Promise<{ lat: number; lng: number; address: string } | null>;
  // Role & Navigation
  role: UserRole;
  setRole: (role: UserRole) => void;
  patientTab: PatientTab;
  setPatientTab: (tab: PatientTab) => void;
  managementTab: ManagementTab;
  setManagementTab: (tab: ManagementTab) => void;

  // Supabase Cloud Integration
  cloudStatus: CloudSyncStatus;
  isCloudSyncing: boolean;
  refreshCloudSync: () => Promise<void>;
  seedSupabaseDatabase: () => Promise<void>;

  // Supabase 5 Core Tables State
  dbIncidents: EmergencyIncidentRow[];
  dbContacts: EmergencyContactRow[];
  dbMedicalIncidents: MedicalIncidentRow[];
  dbResponderUnits: ResponderUnitRow[];
  dbFirstAidGuides: FirstAidGuideRow[];

  // Settings
  isMuted: boolean;
  setIsMuted: (muted: boolean) => void;
  highContrast: boolean;
  setHighContrast: (val: boolean) => void;

  // User Profile
  medicalProfile: MedicalProfile;
  updateMedicalProfile: (profile: Partial<MedicalProfile>) => void;

  // Active User Emergency Incident
  activeUserIncident: EmergencyIncident | null;
  sosCountdown: number | null; // 3, 2, 1, or null
  initiateSOSTrigger: (category?: EmergencyCategory, customNotes?: string) => void;
  cancelSOSTrigger: () => void;
  resolveActiveIncident: () => void;
  updateIncidentVitals: (vitals: Partial<PatientVitals>) => void;
  addMedicalLogEntry: (entry: Omit<MedicalLogEntry, 'id' | 'timestamp'>) => void;

  // Management State
  incidents: EmergencyIncident[];
  responderUnits: ResponderUnit[];
  hospitals: HospitalFacility[];
  hazards: PublicHazardReport[];
  broadcasts: BroadcastAlert[];
  safetyContacts: SafetyContact[];

  // Emergency Contact Operations (Supabase)
  addEmergencyContact: (name: string, phone: string, relationship: string) => Promise<void>;
  removeEmergencyContact: (id: string) => Promise<void>;

  // Management Actions
  assignUnitToIncident: (incidentId: string, unitId: string) => void;
  assignHospitalToIncident: (incidentId: string, hospitalId: string) => void;
  updateIncidentStatus: (incidentId: string, status: EmergencyIncident['status']) => void;
  updateHospitalBedCapacity: (
    hospitalId: string,
    field: 'icuBedsAvailable' | 'erBaysAvailable' | 'ventilatorsAvailable',
    delta: number
  ) => void;
  toggleHospitalDiversion: (hospitalId: string) => void;
  createHazardReport: (report: Omit<PublicHazardReport, 'id' | 'timestamp' | 'upvotes' | 'status'>) => void;
  upvoteHazard: (hazardId: string) => void;
  sendBroadcastAlert: (alert: Omit<BroadcastAlert, 'id' | 'timestamp' | 'active'>) => void;
  dismissBroadcastAlert: (alertId: string) => void;
  notifySafetyContacts: (message: string) => void;

  // Simulation Controls
  selectedIncidentId: string;
  setSelectedIncidentId: (id: string) => void;
  selectedHospitalId: string;
  setSelectedHospitalId: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [sessionStage, setSessionStage] = useState<SessionStage>('landing');
  const [authenticated, setAuthenticated] = useState(false);
  const [role, setRole] = useState<UserRole>('patient');
  const [patientTab, setPatientTab] = useState<PatientTab>('dashboard');
  const [managementTab, setManagementTab] = useState<ManagementTab>('overview');

  const beginAuthentication = () => setSessionStage('auth');
  const completeAuthentication = () => {
    setAuthenticated(true);
    setSessionStage('role-selection');
  };
  const chooseRole = (nextRole: UserRole) => {
    setRole(nextRole);
    setPatientTab('dashboard');
    setManagementTab('overview');
    setSessionStage('workspace');
  };
  const returnToRoleSelection = () => setSessionStage('role-selection');
  const signOut = () => {
    setAuthenticated(false);
    setSessionStage('landing');
    setActiveUserIncident(null);
  };

  const [isMuted, setIsMutedState] = useState<boolean>(false);
  const [highContrast, setHighContrast] = useState<boolean>(false);

  // Supabase Cloud Sync Status
  const [cloudStatus, setCloudStatus] = useState<CloudSyncStatus>({
    connected: false,
    projectId: SUPABASE_PROJECT_ID,
    endpoint: `${SUPABASE_URL}/rest/v1/`,
    lastSynced: null,
    latencyMs: null,
    tableStatuses: {
      emergency_incidents: { name: 'emergency_incidents', count: 0, status: 'pending' },
      emergency_contacts: { name: 'emergency_contacts', count: 0, status: 'pending' },
      medical_incidents: { name: 'medical_incidents', count: 0, status: 'pending' },
      responder_units: { name: 'responder_units', count: 0, status: 'pending' },
      first_aid_guides: { name: 'first_aid_guides', count: 0, status: 'pending' },
    },
  });
  const [isCloudSyncing, setIsCloudSyncing] = useState<boolean>(false);

  // Supabase 5 Core Tables State
  const [dbIncidents, setDbIncidents] = useState<EmergencyIncidentRow[]>([]);
  const [dbContacts, setDbContacts] = useState<EmergencyContactRow[]>([]);
  const [dbMedicalIncidents, setDbMedicalIncidents] = useState<MedicalIncidentRow[]>([]);
  const [dbResponderUnits, setDbResponderUnits] = useState<ResponderUnitRow[]>([]);
  const [dbFirstAidGuides, setDbFirstAidGuides] = useState<FirstAidGuideRow[]>([]);

  // Main UI States
  const [medicalProfile, setMedicalProfile] = useState<MedicalProfile>(() => {
    const saved = localStorage.getItem('savebridge_medical_profile');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return INITIAL_MEDICAL_PROFILE;
      }
    }
    return INITIAL_MEDICAL_PROFILE;
  });

  const [incidents, setIncidents] = useState<EmergencyIncident[]>(() => {
    const saved = localStorage.getItem('savebridge_incidents');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return INITIAL_INCIDENTS;
      }
    }
    return INITIAL_INCIDENTS;
  });

  const [responderUnits, setResponderUnits] = useState<ResponderUnit[]>(INITIAL_RESPONDER_UNITS);
  const [hospitals, setHospitals] = useState<HospitalFacility[]>(INITIAL_HOSPITALS);

  const [hazards, setHazards] = useState<PublicHazardReport[]>(() => {
    const saved = localStorage.getItem('savebridge_hazards');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return INITIAL_HAZARDS;
      }
    }
    return INITIAL_HAZARDS;
  });

  const [broadcasts, setBroadcasts] = useState<BroadcastAlert[]>(() => {
    const saved = localStorage.getItem('savebridge_broadcasts');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return INITIAL_BROADCASTS;
      }
    }
    return INITIAL_BROADCASTS;
  });

  const [safetyContacts, setSafetyContacts] = useState<SafetyContact[]>(INITIAL_SAFETY_CONTACTS);

  const [activeUserIncident, setActiveUserIncident] = useState<EmergencyIncident | null>(null);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number; address: string } | null>(null);
  const [locationStatus, setLocationStatus] = useState<LocationStatus>('idle');
  const [locationError, setLocationError] = useState<string | null>(null);
  const userLocationRef = useRef<{ lat: number; lng: number; address: string } | null>(null);
  const locationWatchRef = useRef<number | null>(null);
  const activeIncidentIdRef = useRef<string | null>(null);

  useEffect(() => {
    activeIncidentIdRef.current = activeUserIncident?.id || null;
  }, [activeUserIncident]);
  const [sosCountdown, setSosCountdown] = useState<number | null>(null);
  const [selectedIncidentId, setSelectedIncidentId] = useState<string>('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11');
  const [selectedHospitalId, setSelectedHospitalId] = useState<string>('hosp-1');

  // Load all 5 Supabase tables into state
  const loadSupabaseData = useCallback(async () => {
    try {
      const [incRes, contRes, medRes, unitsRes, guidesRes] = await Promise.all([
        fetchEmergencyIncidentsFromCloud(),
        fetchEmergencyContactsFromCloud(),
        fetchMedicalIncidentsFromCloud(),
        fetchResponderUnitsFromCloud(),
        fetchFirstAidGuidesFromCloud(),
      ]);

      if (incRes.length > 0) {
        setDbIncidents(incRes);
        // Map Supabase emergency incidents into UI incidents list
        const mappedIncidents: EmergencyIncident[] = incRes.map((row, idx) => {
          const existing = incidents.find((incident) => incident.id === row.id);
          return ({
          id: row.id,
          code: `CAD-${row.id.slice(0, 4).toUpperCase()}`,
          timestamp: row.created_at ? new Date(row.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Live',
          patientName: existing?.patientName || (row.incident_type === 'cardiac' ? 'Robert Langdon' : row.incident_type === 'accident' ? 'Elena Vasquez' : 'Patient #' + (idx + 1)),
          patientAge: 45,
          patientGender: 'Male',
          category: (row.incident_type as EmergencyCategory) || 'cardiac',
          severity: (row.severity as EmergencySeverity) || 'P1_CRITICAL',
          status: (row.status as any) || 'transporting',
          location: {
            lat: Number(row.latitude) || 37.7812,
            lng: Number(row.longitude) || -122.4105,
            address: row.location || 'San Francisco Metro',
          },
          description: row.description || 'Emergency Incident reported via SafeBridge SOS.',
          assignedUnitId: existing?.assignedUnitId || 'e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e11',
          assignedHospitalId: existing?.assignedHospitalId || 'hosp-1',
          etaMinutes: existing?.etaMinutes || 4,
          vitals: {
            heartRate: 112,
            spo2: 94,
            systolicBP: 100,
            diastolicBP: 65,
            respiratoryRate: 22,
            temperatureC: 37.0,
            gcsScore: 14,
            ecgRhythm: 'ST Elevation',
            bloodSugar: 130,
            painScale: 8,
            lastUpdated: 'Live from cloud',
          },
          medicalLogs: existing?.medicalLogs || [],
          callerPhone: '+1 (555) 911-0000',
          });
        });
        setIncidents(mappedIncidents);
        setActiveUserIncident((current) => {
          if (!current) return null;
          const synced = mappedIncidents.find((incident) => incident.id === current.id);
          return synced ? { ...current, ...synced, vitals: current.vitals, medicalLogs: current.medicalLogs } : current;
        });
      }

      if (contRes.length > 0) {
        setDbContacts(contRes);
        // Map to Safety Contacts
        const mappedContacts: SafetyContact[] = contRes.map((c, idx) => ({
          id: c.id,
          name: c.name,
          relation: c.relationship,
          phone: c.phone,
          avatar: `https://images.unsplash.com/photo-${1500000000000 + idx * 1000}?w=150&auto=format&fit=crop&q=80`,
          status: 'safe',
          lastSeen: '2m ago',
          batteryLevel: 92 - idx * 5,
          locationName: 'Designated Safe Zone',
        }));
        setSafetyContacts(mappedContacts);
      }

      if (medRes.length > 0) {
        setDbMedicalIncidents(medRes);
      }

      if (unitsRes.length > 0) {
        setDbResponderUnits(unitsRes);
        // Update responder units locations from Supabase
        setResponderUnits((prev) =>
          prev.map((unit, idx) => {
            const cloudUnit = unitsRes[idx % unitsRes.length];
            if (cloudUnit) {
              return {
                ...unit,
                name: cloudUnit.unit_name,
                status: (cloudUnit.status as any) || unit.status,
                location: {
                  ...unit.location,
                  lat: Number(cloudUnit.latitude) || unit.location.lat,
                  lng: Number(cloudUnit.longitude) || unit.location.lng,
                },
              };
            }
            return unit;
          })
        );
      }

      if (guidesRes.length > 0) {
        setDbFirstAidGuides(guidesRes);
      }
    } catch (e) {
      console.warn('[Supabase Sync] Load error:', e);
    }
  }, []);

  // Check connection health and probe tables
  const refreshCloudSync = useCallback(async () => {
    setIsCloudSyncing(true);
    try {
      const status = await checkSupabaseConnection();
      setCloudStatus(status);
      await loadSupabaseData();
    } finally {
      setIsCloudSyncing(false);
    }
  }, [loadSupabaseData]);

  // Seed sample records to Supabase tables
  const seedSupabaseDatabase = useCallback(async () => {
    setIsCloudSyncing(true);
    try {
      await seedSupabaseTablesIfEmpty();
      await refreshCloudSync();
    } finally {
      setIsCloudSyncing(false);
    }
  }, [refreshCloudSync]);

  // Real-time Supabase Table Listener
  useEffect(() => {
    // 1. Initial connection test and data load
    refreshCloudSync();

    // 2. Set up Postgres Realtime channel for live table changes
    const channel = supabase
      .channel('schema-db-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'emergency_incidents' },
        () => {
          loadSupabaseData();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'emergency_contacts' },
        () => {
          loadSupabaseData();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'medical_incidents' },
        () => {
          loadSupabaseData();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'responder_units' },
        () => {
          loadSupabaseData();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'first_aid_guides' },
        () => {
          loadSupabaseData();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [refreshCloudSync, loadSupabaseData]);

  const setIsMuted = (muted: boolean) => {
    setIsMutedState(muted);
    soundManager.isMuted = muted;
  };

  const requestUserLocation = useCallback(async () => {
    if (!navigator.geolocation) {
      setLocationStatus('unavailable');
      setLocationError('This browser does not support location services.');
      return null;
    }
    setLocationStatus('requesting');
    setLocationError(null);
    return new Promise<{ lat: number; lng: number; address: string } | null>((resolve) => {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const lat = Number(position.coords.latitude.toFixed(6));
          const lng = Number(position.coords.longitude.toFixed(6));
          let address = `Live GPS: ${lat}, ${lng}`;
          try {
            const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`);
            if (response.ok) {
              const result = await response.json();
              address = result.display_name || address;
            }
          } catch {
            // Coordinates remain valid even if reverse geocoding is unavailable.
          }
          const location = { lat, lng, address };
          userLocationRef.current = location;
          setUserLocation(location);
          setLocationStatus('ready');
          if (locationWatchRef.current === null) {
            locationWatchRef.current = navigator.geolocation.watchPosition(
              (nextPosition) => {
                const nextLocation = {
                  lat: Number(nextPosition.coords.latitude.toFixed(6)),
                  lng: Number(nextPosition.coords.longitude.toFixed(6)),
                  address: userLocationRef.current?.address || `Live GPS: ${nextPosition.coords.latitude.toFixed(6)}, ${nextPosition.coords.longitude.toFixed(6)}`,
                };
                userLocationRef.current = nextLocation;
                setUserLocation(nextLocation);
                setActiveUserIncident((current) => current ? { ...current, location: { ...current.location, ...nextLocation } } : current);
                setIncidents((current) => current.map((incident) => incident.id === activeIncidentIdRef.current ? { ...incident, location: { ...incident.location, ...nextLocation } } : incident));
              },
              () => undefined,
              { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 }
            );
          }
          resolve(location);
        },
        (error) => {
          const denied = error.code === error.PERMISSION_DENIED;
          setLocationStatus(denied ? 'denied' : 'error');
          setLocationError(denied ? 'Location permission was denied. Enable it to send your exact position.' : 'Unable to determine your location. Check GPS, network, and browser permissions.');
          resolve(null);
        },
        { enableHighAccuracy: true, timeout: 12000, maximumAge: 5000 }
      );
    });
  }, []);

  useEffect(() => () => {
    if (locationWatchRef.current !== null) navigator.geolocation.clearWatch(locationWatchRef.current);
  }, []);

  const updateMedicalProfile = (profile: Partial<MedicalProfile>) => {
    setMedicalProfile((prev) => {
      const updated = { ...prev, ...profile };
      localStorage.setItem('savebridge_medical_profile', JSON.stringify(updated));
      return updated;
    });
  };

  // Emergency Contacts in Supabase
  const addEmergencyContact = async (name: string, phone: string, relationship: string) => {
    const newContactId = generateUUID();
    const created = await insertEmergencyContactToCloud({
      id: newContactId,
      name,
      phone,
      relationship,
    });

    const newContactItem: SafetyContact = {
      id: newContactId,
      name,
      relation: relationship,
      phone,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      status: 'safe',
      lastSeen: 'Just now',
      batteryLevel: 98,
      locationName: 'Current City',
    };

    setSafetyContacts((prev) => [newContactItem, ...prev]);
    if (created) {
      setDbContacts((prev) => [created, ...prev]);
    }
  };

  const removeEmergencyContact = async (id: string) => {
    await deleteEmergencyContactFromCloud(id);
    setSafetyContacts((prev) => prev.filter((c) => c.id !== id));
    setDbContacts((prev) => prev.filter((c) => c.id !== id));
  };

  // SOS Countdown Handler
  const initiateSOSTrigger = (category: EmergencyCategory = 'cardiac', customNotes: string = '') => {
    // Capture the device position before creating the emergency record. This keeps the
    // SOS workflow honest: no fictional fallback city or coordinates are sent.
    void requestUserLocation().finally(() => {
    soundManager.playCountdownTick();
    setSosCountdown(3);

    const timer1 = setTimeout(() => {
      soundManager.playCountdownTick();
      setSosCountdown(2);
    }, 1000);

    const timer2 = setTimeout(() => {
      soundManager.playCountdownTick();
      setSosCountdown(1);
    }, 2000);

    const timer3 = setTimeout(async () => {
      setSosCountdown(null);
      soundManager.playSOSDispatched();

      const newId = generateUUID();
      const newUserId = generateUUID();

      const liveLocation = userLocationRef.current;
      const newIncident: EmergencyIncident = {
        id: newId,
        code: `CAD-${newId.slice(0, 4).toUpperCase()}`,
        timestamp: 'Just now',
        patientName: medicalProfile.fullName,
        patientAge: medicalProfile.age,
        patientGender: medicalProfile.gender,
        category,
        severity: 'P1_CRITICAL',
        status: 'dispatching',
        location: {
          lat: liveLocation?.lat || 0,
          lng: liveLocation?.lng || 0,
          address: liveLocation?.address || 'Location is being captured. Emergency services will be updated when it is available.',
          landmark: liveLocation ? 'Device GPS location' : 'GPS pending',
        },
        description:
          customNotes ||
          `Emergency triggered for ${medicalProfile.fullName} (${category.toUpperCase()}). Allergies: ${medicalProfile.allergies.join(
            ', '
          )}. Conditions: ${medicalProfile.chronicConditions.join(', ')}`,
        assignedUnitId: 'e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e11',
        assignedHospitalId: 'hosp-1',
        etaMinutes: 3,
        vitals: {
          heartRate: 118,
          spo2: 95,
          systolicBP: 135,
          diastolicBP: 88,
          respiratoryRate: 20,
          temperatureC: 37.1,
          gcsScore: 15,
          ecgRhythm: 'Sinus Tachycardia',
          bloodSugar: 110,
          painScale: 7,
          lastUpdated: 'Just now',
        },
        medicalLogs: [
          {
            id: 'log-' + Date.now(),
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            adminBy: 'CAD Auto-Dispatch',
            action: 'Automated 911 Link Established',
            response: 'Paramedic units alerted and en route to patient coordinates',
          },
        ],
        callerPhone: '+1 (555) 234-5678',
        aiTriageSummary: `Priority 1 ${category.toUpperCase()} alert. Live GPS telemetry transmitting. Nearest Trauma Level 1 alerted.`,
      };

      setActiveUserIncident(newIncident);
      setIncidents((prev) => [newIncident, ...prev]);
      setSelectedIncidentId(newId);

      // 1. Write to Supabase emergency_incidents table
      insertEmergencyIncidentToCloud({
        id: newId,
        user_id: newUserId,
        incident_type: category,
        location: newIncident.location.address,
        latitude: newIncident.location.lat,
        longitude: newIncident.location.lng,
        description: newIncident.description,
        severity: 'P1_CRITICAL',
        status: 'dispatching',
      });

      // 2. Write to Supabase medical_incidents table
      insertMedicalIncidentToCloud({
        id: generateUUID(),
        user_id: newUserId,
        patient_name: medicalProfile.fullName,
        incident_type: category,
        symptoms: `${category} emergency: ${newIncident.description}`,
        location: newIncident.location.address,
        severity: 'P1_CRITICAL',
        status: 'dispatching',
      });

      // Update Unit status to dispatched
      setResponderUnits((prev) =>
        prev.map((unit) =>
          unit.id === 'e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e11'
            ? { ...unit, status: 'dispatched', speedKmh: 45 }
            : unit
        )
      );

      updateResponderUnitStatusInCloud('e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e11', 'dispatched');
    }, 3000);

    (window as any).__sosTimers = [timer1, timer2, timer3];
    });
  };

  const cancelSOSTrigger = () => {
    if ((window as any).__sosTimers) {
      (window as any).__sosTimers.forEach(clearTimeout);
      (window as any).__sosTimers = [];
    }
    setSosCountdown(null);
  };

  const resolveActiveIncident = () => {
    if (activeUserIncident) {
      updateIncidentStatus(activeUserIncident.id, 'resolved');
      setActiveUserIncident(null);
    }
  };

  const updateIncidentVitals = (vitals: Partial<PatientVitals>) => {
    if (!activeUserIncident) return;
    const updated = {
      ...activeUserIncident,
      vitals: {
        ...activeUserIncident.vitals,
        ...vitals,
        lastUpdated: 'Just now',
      },
    };
    setActiveUserIncident(updated);
    setIncidents((prev) => prev.map((inc) => (inc.id === updated.id ? updated : inc)));
  };

  const addMedicalLogEntry = (entry: Omit<MedicalLogEntry, 'id' | 'timestamp'>) => {
    if (!activeUserIncident) return;
    const newLog: MedicalLogEntry = {
      id: 'log-' + Date.now(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      ...entry,
    };
    const updated = {
      ...activeUserIncident,
      medicalLogs: [newLog, ...activeUserIncident.medicalLogs],
    };
    setActiveUserIncident(updated);
    setIncidents((prev) => prev.map((inc) => (inc.id === updated.id ? updated : inc)));
  };

  const assignUnitToIncident = (incidentId: string, unitId: string) => {
    setIncidents((prev) => prev.map((inc) => (inc.id === incidentId ? { ...inc, assignedUnitId: unitId, status: 'en_route' } : inc)));
    setActiveUserIncident((current) => current?.id === incidentId ? { ...current, assignedUnitId: unitId, status: 'en_route' } : current);
    setResponderUnits((prev) =>
      prev.map((u) => (u.id === unitId ? { ...u, status: 'en_route', speedKmh: 65 } : u))
    );
    updateEmergencyIncidentStatusInCloud(incidentId, 'en_route');
    updateResponderUnitStatusInCloud(unitId, 'en_route');
  };

  const assignHospitalToIncident = (incidentId: string, hospitalId: string) => {
    setIncidents((prev) => prev.map((inc) => (inc.id === incidentId ? { ...inc, assignedHospitalId: hospitalId } : inc)));
    setActiveUserIncident((current) => current?.id === incidentId ? { ...current, assignedHospitalId: hospitalId } : current);
  };

  const updateIncidentStatus = (incidentId: string, status: EmergencyIncident['status']) => {
    setIncidents((prev) =>
      prev.map((inc) => (inc.id === incidentId ? { ...inc, status } : inc))
    );
    if (activeUserIncident && activeUserIncident.id === incidentId) {
      setActiveUserIncident((prev) => (prev ? { ...prev, status } : null));
    }
    // Update directly in Supabase emergency_incidents
    updateEmergencyIncidentStatusInCloud(incidentId, status);
  };

  const updateHospitalBedCapacity = (
    hospitalId: string,
    field: 'icuBedsAvailable' | 'erBaysAvailable' | 'ventilatorsAvailable',
    delta: number
  ) => {
    setHospitals((prev) =>
      prev.map((hosp) => {
        if (hosp.id !== hospitalId) return hosp;
        const current = hosp[field];
        const nextVal = Math.max(0, current + delta);
        return { ...hosp, [field]: nextVal };
      })
    );
  };

  const toggleHospitalDiversion = (hospitalId: string) => {
    setHospitals((prev) =>
      prev.map((h) => {
        if (h.id !== hospitalId) return h;
        const nextStatus = h.status === 'diverting' ? 'normal' : 'diverting';
        return { ...h, status: nextStatus };
      })
    );
  };

  const createHazardReport = (
    report: Omit<PublicHazardReport, 'id' | 'timestamp' | 'upvotes' | 'status'>
  ) => {
    const newHazard: PublicHazardReport = {
      ...report,
      id: 'haz-' + Date.now(),
      timestamp: 'Just now',
      upvotes: 1,
      status: 'investigating',
    };
    setHazards((prev) => [newHazard, ...prev]);
  };

  const upvoteHazard = (hazardId: string) => {
    setHazards((prev) =>
      prev.map((h) => (h.id === hazardId ? { ...h, upvotes: h.upvotes + 1 } : h))
    );
  };

  const sendBroadcastAlert = (alert: Omit<BroadcastAlert, 'id' | 'timestamp' | 'active'>) => {
    const newAlert: BroadcastAlert = {
      ...alert,
      id: 'alert-' + Date.now(),
      timestamp: 'Just now',
      active: true,
    };
    setBroadcasts((prev) => [newAlert, ...prev]);
  };

  const dismissBroadcastAlert = (alertId: string) => {
    setBroadcasts((prev) =>
      prev.map((a) => (a.id === alertId ? { ...a, active: false } : a))
    );
  };

  const notifySafetyContacts = (message: string) => {
    console.log(`[SafeBridge Safety Mesh] Alert pushed to ${safetyContacts.length} contacts: "${message}"`);
  };

  return (
    <AppContext.Provider
      value={{
        sessionStage,
        authenticated,
        beginAuthentication,
        completeAuthentication,
        chooseRole,
        returnToRoleSelection,
        signOut,
        userLocation,
        locationStatus,
        locationError,
        requestUserLocation,
        role,
        setRole,
        patientTab,
        setPatientTab,
        managementTab,
        setManagementTab,
        cloudStatus,
        isCloudSyncing,
        refreshCloudSync,
        seedSupabaseDatabase,
        dbIncidents,
        dbContacts,
        dbMedicalIncidents,
        dbResponderUnits,
        dbFirstAidGuides,
        isMuted,
        setIsMuted,
        highContrast,
        setHighContrast,
        medicalProfile,
        updateMedicalProfile,
        activeUserIncident,
        sosCountdown,
        initiateSOSTrigger,
        cancelSOSTrigger,
        resolveActiveIncident,
        updateIncidentVitals,
        addMedicalLogEntry,
        incidents,
        responderUnits,
        hospitals,
        hazards,
        broadcasts,
        safetyContacts,
        addEmergencyContact,
        removeEmergencyContact,
        assignUnitToIncident,
        assignHospitalToIncident,
        updateIncidentStatus,
        updateHospitalBedCapacity,
        toggleHospitalDiversion,
        createHazardReport,
        upvoteHazard,
        sendBroadcastAlert,
        dismissBroadcastAlert,
        notifySafetyContacts,
        selectedIncidentId,
        setSelectedIncidentId,
        selectedHospitalId,
        setSelectedHospitalId,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
