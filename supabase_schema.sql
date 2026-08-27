-- ==============================================================================
-- SafeBridge Supabase Database Schema
-- Run this SQL in your Supabase SQL Editor (https://supabase.com/dashboard/project/mjhoswkafadcechruwdv/sql)
-- ==============================================================================

-- 1. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ==============================================================================
-- Table 1: emergency_incidents
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.emergency_incidents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID DEFAULT gen_random_uuid(),
    incident_type TEXT NOT NULL,
    location TEXT NOT NULL,
    latitude DECIMAL(10, 7) NOT NULL,
    longitude DECIMAL(10, 7) NOT NULL,
    description TEXT NOT NULL,
    severity TEXT NOT NULL CHECK (severity IN ('P1_CRITICAL', 'P2_URGENT', 'P3_STANDARD', 'P4_MINOR')),
    status TEXT NOT NULL DEFAULT 'triggered' CHECK (status IN ('idle', 'triggered', 'dispatching', 'en_route', 'on_scene', 'transporting', 'arrived_hospital', 'resolved')),
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Index for querying active emergency incidents
CREATE INDEX IF NOT EXISTS idx_emergency_incidents_status ON public.emergency_incidents(status);
CREATE INDEX IF NOT EXISTS idx_emergency_incidents_severity ON public.emergency_incidents(severity);
CREATE INDEX IF NOT EXISTS idx_emergency_incidents_created_at ON public.emergency_incidents(created_at DESC);

-- Enable Row Level Security (RLS)
ALTER TABLE public.emergency_incidents ENABLE ROW LEVEL SECURITY;

-- Allow public read & write for app client
CREATE POLICY "Allow public read on emergency_incidents" ON public.emergency_incidents FOR SELECT USING (true);
CREATE POLICY "Allow public insert on emergency_incidents" ON public.emergency_incidents FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on emergency_incidents" ON public.emergency_incidents FOR UPDATE USING (true);
CREATE POLICY "Allow public delete on emergency_incidents" ON public.emergency_incidents FOR DELETE USING (true);


-- ==============================================================================
-- Table 2: emergency_contacts
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.emergency_contacts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    relationship TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_emergency_contacts_user_id ON public.emergency_contacts(user_id);

ALTER TABLE public.emergency_contacts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read on emergency_contacts" ON public.emergency_contacts FOR SELECT USING (true);
CREATE POLICY "Allow public insert on emergency_contacts" ON public.emergency_contacts FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on emergency_contacts" ON public.emergency_contacts FOR UPDATE USING (true);
CREATE POLICY "Allow public delete on emergency_contacts" ON public.emergency_contacts FOR DELETE USING (true);


-- ==============================================================================
-- Table 3: medical_incidents
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.medical_incidents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID DEFAULT gen_random_uuid(),
    patient_name TEXT NOT NULL,
    incident_type TEXT NOT NULL,
    symptoms TEXT NOT NULL,
    location TEXT NOT NULL,
    severity TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'active',
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_medical_incidents_status ON public.medical_incidents(status);
CREATE INDEX IF NOT EXISTS idx_medical_incidents_created_at ON public.medical_incidents(created_at DESC);

ALTER TABLE public.medical_incidents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read on medical_incidents" ON public.medical_incidents FOR SELECT USING (true);
CREATE POLICY "Allow public insert on medical_incidents" ON public.medical_incidents FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on medical_incidents" ON public.medical_incidents FOR UPDATE USING (true);
CREATE POLICY "Allow public delete on medical_incidents" ON public.medical_incidents FOR DELETE USING (true);


-- ==============================================================================
-- Table 4: responder_units
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.responder_units (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    unit_name TEXT NOT NULL,
    unit_type TEXT NOT NULL,
    latitude DECIMAL(10, 7) NOT NULL,
    longitude DECIMAL(10, 7) NOT NULL,
    status TEXT NOT NULL DEFAULT 'available',
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_responder_units_status ON public.responder_units(status);

ALTER TABLE public.responder_units ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read on responder_units" ON public.responder_units FOR SELECT USING (true);
CREATE POLICY "Allow public insert on responder_units" ON public.responder_units FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on responder_units" ON public.responder_units FOR UPDATE USING (true);
CREATE POLICY "Allow public delete on responder_units" ON public.responder_units FOR DELETE USING (true);


-- ==============================================================================
-- Table 5: first_aid_guides
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.first_aid_guides (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    steps TEXT NOT NULL,
    emergency_type TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_first_aid_guides_type ON public.first_aid_guides(emergency_type);

ALTER TABLE public.first_aid_guides ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read on first_aid_guides" ON public.first_aid_guides FOR SELECT USING (true);
CREATE POLICY "Allow public insert on first_aid_guides" ON public.first_aid_guides FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on first_aid_guides" ON public.first_aid_guides FOR UPDATE USING (true);
CREATE POLICY "Allow public delete on first_aid_guides" ON public.first_aid_guides FOR DELETE USING (true);


-- ==============================================================================
-- Seed Initial Records
-- ==============================================================================

-- 1. Seed Emergency Incidents
INSERT INTO public.emergency_incidents (id, user_id, incident_type, location, latitude, longitude, description, severity, status)
VALUES
    ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b22', 'cardiac', '740 Market Street, 4th Floor (Wells Plaza)', 37.7812000, -122.4105000, 'Crushing retrosternal chest pain radiating to left arm, diaphoretic, history of CABG x3.', 'P1_CRITICAL', 'transporting'),
    ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b23', 'accident', 'Highway 101 North & Broadway Overpass', 37.7850000, -122.4050000, 'Multi-vehicle collision with moderate vehicle intrusion and trapped driver.', 'P1_CRITICAL', 'on_scene'),
    ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b24', 'respiratory', '1240 Mission St, Apt 3B', 37.7760000, -122.4150000, 'Acute severe asthma exacerbation unresponsive to albuterol rescue inhaler.', 'P2_URGENT', 'en_route'),
    ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b25', 'stroke', '555 California St, Suite 1200', 37.7925000, -122.4040000, 'Sudden right-sided hemiparesis and expressive aphasia, symptom onset 25 mins ago.', 'P1_CRITICAL', 'dispatching')
ON CONFLICT (id) DO NOTHING;

-- 2. Seed Emergency Contacts
INSERT INTO public.emergency_contacts (id, user_id, name, phone, relationship)
VALUES
    ('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c11', 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b22', 'David Jenkins', '+1 (555) 234-5678', 'Spouse'),
    ('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c12', 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b22', 'Dr. Eleanor Vance', '+1 (555) 890-1234', 'Primary Physician'),
    ('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c13', 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b22', 'Karen Jenkins', '+1 (555) 345-6789', 'Sister')
ON CONFLICT (id) DO NOTHING;

-- 3. Seed Medical Incidents
INSERT INTO public.medical_incidents (id, user_id, patient_name, incident_type, symptoms, location, severity, status)
VALUES
    ('d0eebc99-9c0b-4ef8-bb6d-6bb9bd380d11', 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b22', 'Robert Langdon', 'Cardiac Arrest / STEMI', 'Crushing substernal pressure, diaphoresis, dyspnea, nausea', '740 Market Street, 4th Floor', 'Critical', 'transporting'),
    ('d0eebc99-9c0b-4ef8-bb6d-6bb9bd380d12', 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b23', 'Elena Vasquez', 'Major Trauma / MVC', 'Multiple contusions, possible pelvic fracture, decreased breath sounds', 'Highway 101 North & Broadway Overpass', 'Critical', 'on_scene'),
    ('d0eebc99-9c0b-4ef8-bb6d-6bb9bd380d13', 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b24', 'Marcus Vance', 'Status Asthmaticus', 'Severe wheezing, intercostal retractions, SpO2 88%', '1240 Mission St, Apt 3B', 'Urgent', 'en_route')
ON CONFLICT (id) DO NOTHING;

-- 4. Seed Responder Units
INSERT INTO public.responder_units (id, unit_name, unit_type, latitude, longitude, status)
VALUES
    ('e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e11', 'Medic 402 (Advanced Life Support)', 'ALS_Ambulance', 37.7749000, -122.4194000, 'available'),
    ('e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e12', 'Medic 108 (Mobile Intensive Care)', 'ALS_Ambulance', 37.7833000, -122.4167000, 'en_route'),
    ('e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e13', 'Air Rescue Medevac Sky-1', 'Air_Rescue', 37.7500000, -122.4000000, 'available'),
    ('e0eebc99-9c0b-4ef8-bb6d-6bb9bd380e14', 'Rapid Bike Response 3', 'Quick_Bike', 37.7650000, -122.4300000, 'available')
ON CONFLICT (id) DO NOTHING;

-- 5. Seed First Aid Guides
INSERT INTO public.first_aid_guides (id, title, description, steps, emergency_type)
VALUES
    ('f0eebc99-9c0b-4ef8-bb6d-6bb9bd380f11', 'Adult CPR & AED Protocol', 'High-quality chest compressions (100–120 bpm, 2–2.4 inches deep) for unresponsive non-breathing person.', '1. Check responsiveness and normal breathing. 2. Place heel of hand in center of chest. 3. Push hard and fast at 100-120 BPM. 4. Attach and follow AED voice prompts as soon as available.', 'cardiac'),
    ('f0eebc99-9c0b-4ef8-bb6d-6bb9bd380f12', 'Severe Bleeding & Tourniquet Application', 'Rapid hemorrhage control using direct firm pressure, wound packing, and arterial tourniquets.', '1. Expose wound and apply direct downward pressure. 2. Pack wound with sterile hemostatic gauze. 3. Place tourniquet 2-3 inches above bleeding site on limb. 4. Tighten windlass rod until bright red bleeding ceases completely.', 'bleeding'),
    ('f0eebc99-9c0b-4ef8-bb6d-6bb9bd380f13', 'Severe Choking (Heimlich Maneuver)', 'Relieving complete airway obstruction in conscious adults and children.', '1. Stand behind victim and wrap arms around waist. 2. Place fist just above navel with thumb inward. 3. Grasp fist and deliver sharp inward-and-upward abdominal thrusts. 4. Repeat until obstruction clears or victim becomes unconscious.', 'choking'),
    ('f0eebc99-9c0b-4ef8-bb6d-6bb9bd380f14', 'Stroke Assessment (F.A.S.T Protocol)', 'Rapid identification and time-critical management of acute cerebral ischemic / hemorrhagic stroke.', '1. Face: Ask patient to smile (check for facial droop). 2. Arms: Ask to raise both arms (watch for downward drift). 3. Speech: Ask to repeat a simple phrase (check for slurring). 4. Time: Record exact time last known normal and immediately call 911 / SafeBridge SOS.', 'stroke'),
    ('f0eebc99-9c0b-4ef8-bb6d-6bb9bd380f15', 'Anaphylaxis & EpiPen Administration', 'Immediate intervention for severe life-threatening allergic reactions causing airway edema.', '1. Grasp EpiPen auto-injector in fist with blue safety release pointing upward. 2. Pull off blue safety cap. 3. Swing and push orange tip firmly into outer mid-thigh at 90-degree angle. 4. Hold firmly in thigh for 3 full seconds. Massage injection site for 10 seconds.', 'allergic')
ON CONFLICT (id) DO NOTHING;
