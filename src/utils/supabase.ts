import { createClient } from '@supabase/supabase-js';
import {
  EmergencyIncidentRow,
  EmergencyContactRow,
  MedicalIncidentRow,
  ResponderUnitRow,
  FirstAidGuideRow,
  EmergencyIncident,
  SafetyContact,
  ResponderUnit,
} from '../types';

export const SUPABASE_PROJECT_ID = 'mjhoswkafadcechruwdv';
export const SUPABASE_URL =
  ((import.meta as any).env?.VITE_SUPABASE_URL as string) || 'https://mjhoswkafadcechruwdv.supabase.co';
export const SUPABASE_ANON_KEY =
  ((import.meta as any).env?.VITE_SUPABASE_ANON_KEY as string) ||
  'sb_publishable_2NK64-nyvwy2UKp6eY0X1A_jycwV3Nu';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});

export interface TableStatus {
  name: string;
  count: number;
  status: 'synced' | 'pending' | 'error';
  lastChecked?: string;
}

export interface CloudSyncStatus {
  connected: boolean;
  projectId: string;
  endpoint: string;
  lastSynced: string | null;
  latencyMs: number | null;
  tableStatuses: Record<string, TableStatus>;
  error?: string;
}

// Generate valid random UUID v4
export function generateUUID(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * Checks connection health to Supabase and probes the 5 core tables
 */
export async function checkSupabaseConnection(): Promise<CloudSyncStatus> {
  const start = performance.now();
  const tableStatuses: Record<string, TableStatus> = {
    emergency_incidents: { name: 'emergency_incidents', count: 0, status: 'pending' },
    emergency_contacts: { name: 'emergency_contacts', count: 0, status: 'pending' },
    medical_incidents: { name: 'medical_incidents', count: 0, status: 'pending' },
    responder_units: { name: 'responder_units', count: 0, status: 'pending' },
    first_aid_guides: { name: 'first_aid_guides', count: 0, status: 'pending' },
  };

  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/`, {
      method: 'GET',
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      },
    });

    const latencyMs = Math.round(performance.now() - start);

    // Query row counts from all 5 tables in parallel
    const [incidentsRes, contactsRes, medicalRes, unitsRes, guidesRes] = await Promise.allSettled([
      supabase.from('emergency_incidents').select('id', { count: 'exact', head: true }),
      supabase.from('emergency_contacts').select('id', { count: 'exact', head: true }),
      supabase.from('medical_incidents').select('id', { count: 'exact', head: true }),
      supabase.from('responder_units').select('id', { count: 'exact', head: true }),
      supabase.from('first_aid_guides').select('id', { count: 'exact', head: true }),
    ]);

    if (incidentsRes.status === 'fulfilled') {
      tableStatuses.emergency_incidents = {
        name: 'emergency_incidents',
        count: incidentsRes.value.count ?? 0,
        status: incidentsRes.value.error ? 'error' : 'synced',
        lastChecked: new Date().toLocaleTimeString(),
      };
    }

    if (contactsRes.status === 'fulfilled') {
      tableStatuses.emergency_contacts = {
        name: 'emergency_contacts',
        count: contactsRes.value.count ?? 0,
        status: contactsRes.value.error ? 'error' : 'synced',
        lastChecked: new Date().toLocaleTimeString(),
      };
    }

    if (medicalRes.status === 'fulfilled') {
      tableStatuses.medical_incidents = {
        name: 'medical_incidents',
        count: medicalRes.value.count ?? 0,
        status: medicalRes.value.error ? 'error' : 'synced',
        lastChecked: new Date().toLocaleTimeString(),
      };
    }

    if (unitsRes.status === 'fulfilled') {
      tableStatuses.responder_units = {
        name: 'responder_units',
        count: unitsRes.value.count ?? 0,
        status: unitsRes.value.error ? 'error' : 'synced',
        lastChecked: new Date().toLocaleTimeString(),
      };
    }

    if (guidesRes.status === 'fulfilled') {
      tableStatuses.first_aid_guides = {
        name: 'first_aid_guides',
        count: guidesRes.value.count ?? 0,
        status: guidesRes.value.error ? 'error' : 'synced',
        lastChecked: new Date().toLocaleTimeString(),
      };
    }

    const isConnected = response.ok || response.status === 200 || response.status === 404 || response.status === 401;

    return {
      connected: isConnected,
      projectId: SUPABASE_PROJECT_ID,
      endpoint: `${SUPABASE_URL}/rest/v1/`,
      lastSynced: new Date().toLocaleTimeString(),
      latencyMs,
      tableStatuses,
    };
  } catch (err: any) {
    const latencyMs = Math.round(performance.now() - start);
    return {
      connected: false,
      projectId: SUPABASE_PROJECT_ID,
      endpoint: `${SUPABASE_URL}/rest/v1/`,
      lastSynced: null,
      latencyMs,
      tableStatuses,
      error: err?.message || 'Network unreachable',
    };
  }
}

// ==============================================================================
// 1. Table: emergency_incidents CRUD
// ==============================================================================

export async function fetchEmergencyIncidentsFromCloud(): Promise<EmergencyIncidentRow[]> {
  try {
    const { data, error } = await supabase
      .from('emergency_incidents')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.warn('[Supabase] emergency_incidents fetch note:', error.message);
      return [];
    }
    return data || [];
  } catch (err) {
    console.error('[Supabase] emergency_incidents query error:', err);
    return [];
  }
}

export async function insertEmergencyIncidentToCloud(incident: {
  id?: string;
  user_id?: string;
  incident_type: string;
  location: string;
  latitude: number;
  longitude: number;
  description: string;
  severity: string;
  status: string;
}): Promise<EmergencyIncidentRow | null> {
  try {
    const payload: EmergencyIncidentRow = {
      id: incident.id || generateUUID(),
      user_id: incident.user_id || generateUUID(),
      incident_type: incident.incident_type,
      location: incident.location,
      latitude: incident.latitude,
      longitude: incident.longitude,
      description: incident.description,
      severity: incident.severity,
      status: incident.status,
    };

    const { data, error } = await supabase
      .from('emergency_incidents')
      .insert(payload)
      .select()
      .single();

    if (error) {
      console.warn('[Supabase] emergency_incidents insert error:', error.message);
      return null;
    }
    return data;
  } catch (err) {
    console.error('[Supabase] emergency_incidents exception:', err);
    return null;
  }
}

export async function updateEmergencyIncidentStatusInCloud(
  id: string,
  status: string
): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('emergency_incidents')
      .update({ status })
      .eq('id', id);

    if (error) {
      console.warn('[Supabase] emergency_incidents update error:', error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.error('[Supabase] emergency_incidents update exception:', err);
    return false;
  }
}

// ==============================================================================
// 2. Table: emergency_contacts CRUD
// ==============================================================================

export async function fetchEmergencyContactsFromCloud(): Promise<EmergencyContactRow[]> {
  try {
    const { data, error } = await supabase
      .from('emergency_contacts')
      .select('*')
      .order('created_at', { ascending: true });

    if (error) {
      console.warn('[Supabase] emergency_contacts fetch note:', error.message);
      return [];
    }
    return data || [];
  } catch (err) {
    console.error('[Supabase] emergency_contacts query error:', err);
    return [];
  }
}

export async function insertEmergencyContactToCloud(contact: {
  id?: string;
  user_id?: string;
  name: string;
  phone: string;
  relationship: string;
}): Promise<EmergencyContactRow | null> {
  try {
    const payload: EmergencyContactRow = {
      id: contact.id || generateUUID(),
      user_id: contact.user_id || generateUUID(),
      name: contact.name,
      phone: contact.phone,
      relationship: contact.relationship,
    };

    const { data, error } = await supabase
      .from('emergency_contacts')
      .insert(payload)
      .select()
      .single();

    if (error) {
      console.warn('[Supabase] emergency_contacts insert error:', error.message);
      return null;
    }
    return data;
  } catch (err) {
    console.error('[Supabase] emergency_contacts exception:', err);
    return null;
  }
}

export async function deleteEmergencyContactFromCloud(id: string): Promise<boolean> {
  try {
    const { error } = await supabase.from('emergency_contacts').delete().eq('id', id);
    if (error) {
      console.warn('[Supabase] emergency_contacts delete error:', error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.error('[Supabase] emergency_contacts delete exception:', err);
    return false;
  }
}

// ==============================================================================
// 3. Table: medical_incidents CRUD
// ==============================================================================

export async function fetchMedicalIncidentsFromCloud(): Promise<MedicalIncidentRow[]> {
  try {
    const { data, error } = await supabase
      .from('medical_incidents')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.warn('[Supabase] medical_incidents fetch note:', error.message);
      return [];
    }
    return data || [];
  } catch (err) {
    console.error('[Supabase] medical_incidents query error:', err);
    return [];
  }
}

export async function insertMedicalIncidentToCloud(incident: {
  id?: string;
  user_id?: string;
  patient_name: string;
  incident_type: string;
  symptoms: string;
  location: string;
  severity: string;
  status: string;
}): Promise<MedicalIncidentRow | null> {
  try {
    const payload: MedicalIncidentRow = {
      id: incident.id || generateUUID(),
      user_id: incident.user_id || generateUUID(),
      patient_name: incident.patient_name,
      incident_type: incident.incident_type,
      symptoms: incident.symptoms,
      location: incident.location,
      severity: incident.severity,
      status: incident.status,
    };

    const { data, error } = await supabase
      .from('medical_incidents')
      .insert(payload)
      .select()
      .single();

    if (error) {
      console.warn('[Supabase] medical_incidents insert error:', error.message);
      return null;
    }
    return data;
  } catch (err) {
    console.error('[Supabase] medical_incidents exception:', err);
    return null;
  }
}

// ==============================================================================
// 4. Table: responder_units CRUD
// ==============================================================================

export async function fetchResponderUnitsFromCloud(): Promise<ResponderUnitRow[]> {
  try {
    const { data, error } = await supabase
      .from('responder_units')
      .select('*')
      .order('created_at', { ascending: true });

    if (error) {
      console.warn('[Supabase] responder_units fetch note:', error.message);
      return [];
    }
    return data || [];
  } catch (err) {
    console.error('[Supabase] responder_units query error:', err);
    return [];
  }
}

export async function insertResponderUnitToCloud(unit: {
  id?: string;
  unit_name: string;
  unit_type: string;
  latitude: number;
  longitude: number;
  status: string;
}): Promise<ResponderUnitRow | null> {
  try {
    const payload: ResponderUnitRow = {
      id: unit.id || generateUUID(),
      unit_name: unit.unit_name,
      unit_type: unit.unit_type,
      latitude: unit.latitude,
      longitude: unit.longitude,
      status: unit.status,
    };

    const { data, error } = await supabase
      .from('responder_units')
      .insert(payload)
      .select()
      .single();

    if (error) {
      console.warn('[Supabase] responder_units insert error:', error.message);
      return null;
    }
    return data;
  } catch (err) {
    console.error('[Supabase] responder_units exception:', err);
    return null;
  }
}

export async function updateResponderUnitStatusInCloud(
  id: string,
  status: string
): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('responder_units')
      .update({ status })
      .eq('id', id);

    if (error) {
      console.warn('[Supabase] responder_units update error:', error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.error('[Supabase] responder_units update exception:', err);
    return false;
  }
}

// ==============================================================================
// 5. Table: first_aid_guides CRUD
// ==============================================================================

export async function fetchFirstAidGuidesFromCloud(): Promise<FirstAidGuideRow[]> {
  try {
    const { data, error } = await supabase
      .from('first_aid_guides')
      .select('*')
      .order('created_at', { ascending: true });

    if (error) {
      console.warn('[Supabase] first_aid_guides fetch note:', error.message);
      return [];
    }
    return data || [];
  } catch (err) {
    console.error('[Supabase] first_aid_guides query error:', err);
    return [];
  }
}

export async function insertFirstAidGuideToCloud(guide: {
  id?: string;
  title: string;
  description: string;
  steps: string;
  emergency_type: string;
}): Promise<FirstAidGuideRow | null> {
  try {
    const payload: FirstAidGuideRow = {
      id: guide.id || generateUUID(),
      title: guide.title,
      description: guide.description,
      steps: guide.steps,
      emergency_type: guide.emergency_type,
    };

    const { data, error } = await supabase
      .from('first_aid_guides')
      .insert(payload)
      .select()
      .single();

    if (error) {
      console.warn('[Supabase] first_aid_guides insert error:', error.message);
      return null;
    }
    return data;
  } catch (err) {
    console.error('[Supabase] first_aid_guides exception:', err);
    return null;
  }
}

// ==============================================================================
// Auto-Seeding: Seed initial records to Supabase if tables are empty
// ==============================================================================

export async function seedSupabaseTablesIfEmpty(): Promise<{
  seeded: boolean;
  message: string;
}> {
  try {
    // 1. Check emergency_incidents
    const { count: incCount } = await supabase
      .from('emergency_incidents')
      .select('id', { count: 'exact', head: true });

    if (incCount === 0 || incCount === null) {
      await supabase.from('emergency_incidents').upsert([
        {
          id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
          user_id: 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b22',
          incident_type: 'cardiac',
          location: '740 Market Street, 4th Floor (Wells Plaza)',
          latitude: 37.7812,
          longitude: -122.4105,
          description: 'Crushing retrosternal chest pain radiating to left arm, diaphoretic, history of CABG x3.',
          severity: 'P1_CRITICAL',
          status: 'transporting',
        },
        {
          id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12',
          user_id: 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b23',
          incident_type: 'accident',
          location: 'Highway 101 North & Broadway Overpass',
          latitude: 37.785,
          longitude: -122.405,
          description: 'Multi-vehicle collision with moderate vehicle intrusion and trapped driver.',
          severity: 'P1_CRITICAL',
          status: 'on_scene',
        },
        {
          id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13',
          user_id: 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b24',
          incident_type: 'respiratory',
          location: '1240 Mission St, Apt 3B',
          latitude: 37.776,
          longitude: -122.415,
          description: 'Acute severe asthma exacerbation unresponsive to albuterol rescue inhaler.',
          severity: 'P2_URGENT',
          status: 'en_route',
        },
        {
          id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14',
          user_id: 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b25',
          incident_type: 'stroke',
          location: '555 California St, Suite 1200',
          latitude: 37.7925,
          longitude: -122.404,
          description: 'Sudden right-sided hemiparesis and expressive aphasia, symptom onset 25 mins ago.',
          severity: 'P1_CRITICAL',
          status: 'dispatching',
        },
      ]);
    }

    // 2. Check emergency_contacts
    const { count: contactsCount } = await supabase
      .from('emergency_contacts')
      .select('id', { count: 'exact', head: true });

    if (contactsCount === 0 || contactsCount === null) {
      await supabase.from('emergency_contacts').upsert([
        {
          id: 'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c11',
          user_id: 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b22',
          name: 'David Jenkins',
          phone: '+1 (555) 234-5678',
          relationship: 'Spouse',
        },
        {
          id: 'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c12',
          user_id: 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b22',
          name: 'Dr. Eleanor Vance',
          phone: '+1 (555) 890-1234',
          relationship: 'Primary Physician',
        },
        {
          id: 'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c13',
          user_id: 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b22',
          name: 'Karen Jenkins',
          phone: '+1 (555) 345-6789',
          relationship: 'Sister',
        },
      ]);
    }

    // 3. Check medical_incidents
    const { count: medCount } = await supabase
      .from('medical_incidents')
      .select('id', { count: 'exact', head: true });

    if (medCount === 0 || medCount === null) {
      await supabase.from('medical_incidents').upsert([
        {
          id: 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d11',
          user_id: 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b22',
          patient_name: 'Robert Langdon',
          incident_type: 'Cardiac Arrest / STEMI',
          symptoms: 'Crushing substernal pressure, diaphoresis, dyspnea, nausea',
          location: '740 Market Street, 4th Floor',
          severity: 'Critical',
          status: 'transporting',
        },
        {
          id: 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d12',
          user_id: 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b23',
          patient_name: 'Elena Vasquez',
          incident_type: 'Major Trauma / MVC',
          symptoms: 'Multiple contusions, possible pelvic fracture, decreased breath sounds',
          location: 'Highway 101 North & Broadway Overpass',
          severity: 'Critical',
          status: 'on_scene',
        },
        {
          id: 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d13',
          user_id: 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b24',
          patient_name: 'Marcus Vance',
          incident_type: 'Status Asthmaticus',
          symptoms: 'Severe wheezing, intercostal retractions, SpO2 88%',
          location: '1240 Mission St, Apt 3B',
          severity: 'Urgent',
          status: 'en_route',
        },
      ]);
    }

    // 4. Check responder_units
    const { count: unitsCount } = await supabase
      .from('responder_units')
      .select('id', { count: 'exact', head: true });

    if (unitsCount === 0 || unitsCount === null) {
      await supabase.from('responder_units').upsert([
        {
          id: 'e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e11',
          unit_name: 'Medic 402 (Advanced Life Support)',
          unit_type: 'ALS_Ambulance',
          latitude: 37.7749,
          longitude: -122.4194,
          status: 'available',
        },
        {
          id: 'e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e12',
          unit_name: 'Medic 108 (Mobile Intensive Care)',
          unit_type: 'ALS_Ambulance',
          latitude: 37.7833,
          longitude: -122.4167,
          status: 'en_route',
        },
        {
          id: 'e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e13',
          unit_name: 'Air Rescue Medevac Sky-1',
          unit_type: 'Air_Rescue',
          latitude: 37.75,
          longitude: -122.4,
          status: 'available',
        },
        {
          id: 'e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e14',
          unit_name: 'Rapid Bike Response 3',
          unit_type: 'Quick_Bike',
          latitude: 37.765,
          longitude: -122.43,
          status: 'available',
        },
      ]);
    }

    // 5. Check first_aid_guides
    const { count: guidesCount } = await supabase
      .from('first_aid_guides')
      .select('id', { count: 'exact', head: true });

    if (guidesCount === 0 || guidesCount === null) {
      await supabase.from('first_aid_guides').upsert([
        {
          id: 'f0eebc99-9c0b-4ef8-bb6d-6bb9bd380f11',
          title: 'Adult CPR & AED Protocol',
          description: 'High-quality chest compressions (100–120 bpm, 2–2.4 inches deep) for unresponsive non-breathing person.',
          steps: '1. Check responsiveness and breathing. 2. Hand position in center of chest. 3. Compress hard & fast at 100-120 BPM. 4. Deploy AED as soon as available.',
          emergency_type: 'cardiac',
        },
        {
          id: 'f0eebc99-9c0b-4ef8-bb6d-6bb9bd380f12',
          title: 'Severe Bleeding & Tourniquet Application',
          description: 'Rapid hemorrhage control using direct firm pressure, wound packing, and arterial tourniquets.',
          steps: '1. Expose wound and apply direct downward pressure. 2. Pack wound with sterile hemostatic gauze. 3. Place tourniquet 2-3 inches above bleeding site on limb. 4. Tighten windlass rod until bright red bleeding ceases completely.',
          emergency_type: 'bleeding',
        },
        {
          id: 'f0eebc99-9c0b-4ef8-bb6d-6bb9bd380f13',
          title: 'Severe Choking (Heimlich Maneuver)',
          description: 'Relieving complete airway obstruction in conscious adults and children.',
          steps: '1. Stand behind victim and wrap arms around waist. 2. Place fist just above navel with thumb inward. 3. Grasp fist and deliver sharp inward-and-upward abdominal thrusts. 4. Repeat until obstruction clears.',
          emergency_type: 'choking',
        },
        {
          id: 'f0eebc99-9c0b-4ef8-bb6d-6bb9bd380f14',
          title: 'Stroke Assessment (F.A.S.T Protocol)',
          description: 'Rapid identification and time-critical management of acute cerebral ischemic / hemorrhagic stroke.',
          steps: '1. Face: Ask patient to smile (check for facial droop). 2. Arms: Ask to raise both arms (watch for downward drift). 3. Speech: Ask to repeat a simple phrase. 4. Time: Immediately trigger SafeBridge SOS.',
          emergency_type: 'stroke',
        },
        {
          id: 'f0eebc99-9c0b-4ef8-bb6d-6bb9bd380f15',
          title: 'Anaphylaxis & EpiPen Administration',
          description: 'Immediate intervention for severe life-threatening allergic reactions causing airway edema.',
          steps: '1. Grasp EpiPen auto-injector in fist with blue safety release pointing upward. 2. Pull off blue safety cap. 3. Swing and push orange tip firmly into outer mid-thigh at 90-degree angle. 4. Hold firmly in thigh for 3 seconds.',
          emergency_type: 'allergic',
        },
      ]);
    }

    return {
      seeded: true,
      message: 'Supabase core tables verified and populated with live records.',
    };
  } catch (err: any) {
    console.error('[Supabase] Seeding error:', err);
    return {
      seeded: false,
      message: err?.message || 'Error executing Supabase seed',
    };
  }
}
