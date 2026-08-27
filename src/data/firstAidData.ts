export interface FirstAidGuide {
  id: string;
  title: string;
  category: 'Critical / Life Threatening' | 'Medical Emergency' | 'Injury & Trauma' | 'Crisis Support';
  iconName: string;
  emergencyLevel: 'IMMEDIATE' | 'HIGH' | 'MODERATE';
  timeCriticalSec: number;
  summary: string;
  hasMetronome?: boolean;
  hasBreathingPacer?: boolean;
  steps: {
    number: number;
    title: string;
    description: string;
    warning?: string;
    tip?: string;
    actionLabel?: string;
  }[];
  doNotDo: string[];
}

export const FIRST_AID_GUIDES: FirstAidGuide[] = [
  {
    id: 'cpr-adult',
    title: 'Adult CPR & AED Protocol',
    category: 'Critical / Life Threatening',
    iconName: 'HeartPulse',
    emergencyLevel: 'IMMEDIATE',
    timeCriticalSec: 60,
    summary: 'High-quality chest compressions (100–120 bpm, 2–2.4 inches deep) for unresponsive non-breathing person.',
    hasMetronome: true,
    steps: [
      {
        number: 1,
        title: 'Check Responsiveness & Breathing',
        description: 'Tap collarbone firmly and shout "Are you okay?". Look at the chest for 5-10 seconds. If no normal breathing or only gasping, immediately trigger 911 / SafeBridge SOS.',
        warning: 'Do NOT spend more than 10 seconds checking for a pulse.',
      },
      {
        number: 2,
        title: 'Hand Position & Posture',
        description: 'Place heel of one hand in center of chest (lower half of breastbone). Interlock fingers of other hand. Lock elbows, shoulders directly over hands.',
        tip: 'Push hard and fast: 2 inches (5 cm) deep.',
      },
      {
        number: 3,
        title: 'Compress at 100-120 BPM',
        description: 'Use body weight to compress chest 2 inches down. Allow complete chest recoil between each compression. Keep rhythm with our CPR audio metronome.',
      },
      {
        number: 4,
        title: 'Deploy AED Defibrillator As Soon As Available',
        description: 'Turn on AED. Follow voice prompts. Stick pads on bare chest (upper right, lower left side). Stand clear when analyzing / shocking.',
      },
    ],
    doNotDo: [
      'Do not stop compressions for more than 10 seconds.',
      'Do not lean on the chest between compressions — allow full chest rebound.',
      'Do not remove AED pads once applied.',
    ],
  },
  {
    id: 'severe-bleeding',
    title: 'Severe Bleeding & Tourniquet Application',
    category: 'Critical / Life Threatening',
    iconName: 'ShieldAlert',
    emergencyLevel: 'IMMEDIATE',
    timeCriticalSec: 90,
    summary: 'Rapid hemorrhage control using direct firm pressure, wound packing, and arterial tourniquets.',
    steps: [
      {
        number: 1,
        title: 'Expose the Wound & Direct Pressure',
        description: 'Cut or tear clothing away to see the source of bleeding. Place clean cloth, sterile gauze, or hemostatic dressing directly over the bleeding vessel.',
        warning: 'Apply firm, continuous downward pressure using two hands and your body weight.',
      },
      {
        number: 2,
        title: 'Apply Tourniquet (If Limb Bleeding is Severe)',
        description: 'Place tourniquet 2–3 inches ABOVE the bleeding wound (never over a joint). Pull strap tight, twist windlass rod until bright red bleeding completely stops.',
      },
      {
        number: 3,
        title: 'Lock Windlass & Note Time',
        description: 'Clip windlass into secure bracket. Write exact time of application (e.g. "TK 10:45 AM") on the tourniquet white band or patient forehead with pen.',
        warning: 'NEVER loosen or remove a tourniquet once applied — only emergency trauma surgeons should remove it.',
      },
    ],
    doNotDo: [
      'Do NOT place tourniquet directly over knees, elbows, or ankles.',
      'Do NOT remove soaked dressings — add more layers directly on top.',
      'Do NOT remove deeply embedded objects (knife/glass); stabilize in place.',
    ],
  },
  {
    id: 'choking-heimlich',
    title: 'Choking & Heimlich Maneuver',
    category: 'Critical / Life Threatening',
    iconName: 'Activity',
    emergencyLevel: 'IMMEDIATE',
    timeCriticalSec: 45,
    summary: 'Back blows and rapid abdominal thrusts to dislodge airway obstruction in conscious adults/children.',
    steps: [
      {
        number: 1,
        title: 'Assess Airway Obstruction',
        description: 'Ask "Are you choking?". If person can cough forcefully or speak, encourage coughing. If silent, unable to breathe, or giving universal choking sign (hands clutching throat), act immediately.',
      },
      {
        number: 2,
        title: 'Deliver 5 Firm Back Blows',
        description: 'Stand behind the person, support upper chest with one hand, lean person forward. Deliver 5 sharp blows between shoulder blades with heel of hand.',
      },
      {
        number: 3,
        title: 'Perform 5 Abdominal Thrusts (Heimlich)',
        description: 'Wrap arms around waist. Make a fist with thumb side just above navel, well below ribcage. Grasp fist with other hand and pull sharply inward and upward.',
        tip: 'Alternate 5 back blows and 5 abdominal thrusts until object is expelled.',
      },
    ],
    doNotDo: [
      'Do NOT perform blind finger sweeps in the mouth unless the object is clearly visible and reachable.',
      'Do NOT use abdominal thrusts on infants under 1 year (use back slaps and 2-finger chest thrusts instead).',
    ],
  },
  {
    id: 'stroke-fast',
    title: 'Stroke Recognition (F.A.S.T Protocol)',
    category: 'Medical Emergency',
    iconName: 'Brain',
    emergencyLevel: 'HIGH',
    timeCriticalSec: 300,
    summary: 'Time is Brain: Rapid assessment of acute cerebrovascular accident for thrombolytic window.',
    steps: [
      {
        number: 1,
        title: 'F — Facial Droop',
        description: 'Ask the person to smile broadly or show teeth. Does one side of the face droop or feel numb?',
      },
      {
        number: 2,
        title: 'A — Arm Weakness',
        description: 'Ask person to close eyes and raise both arms straight forward for 10 seconds. Does one arm drift downward or cannot be lifted?',
      },
      {
        number: 3,
        title: 'S — Speech Difficulty',
        description: 'Ask them to repeat a simple sentence (e.g. "The sky is blue in Boston"). Is speech slurred, strange, or unable to understand?',
      },
      {
        number: 4,
        title: 'T — Time to Call Emergency',
        description: 'If ANY of these signs are present, immediately trigger SafeBridge SOS. Record EXACT time symptoms first started (determines tPA / clot retrieval eligibility).',
      },
    ],
    doNotDo: [
      'Do NOT give the patient food, water, or aspirin (could be hemorrhagic stroke).',
      'Do NOT let the patient sleep or "wait to see if it gets better".',
    ],
  },
  {
    id: 'anaphylaxis-epipen',
    title: 'Severe Allergic Reaction (Anaphylaxis)',
    category: 'Medical Emergency',
    iconName: 'AlertTriangle',
    emergencyLevel: 'IMMEDIATE',
    timeCriticalSec: 120,
    summary: 'Swelling of throat/tongue, wheezing, hives, shock. Emergency epinephrine injection protocol.',
    steps: [
      {
        number: 1,
        title: 'Locate & Prepare Auto-Injector (EpiPen)',
        description: 'Remove blue safety release cap. Hold orange tip pointing toward outer mid-thigh.',
      },
      {
        number: 2,
        title: 'Inject into Outer Mid-Thigh',
        description: 'Swing and push orange tip firmly into outer thigh at 90-degree angle until click is heard. Hold firmly in place for 3 full seconds (can be given through clothing).',
      },
      {
        number: 3,
        title: 'Massage Site & Keep Reclined',
        description: 'Remove injector, massage site for 10 seconds. Keep patient lying down with legs elevated unless breathing is easier sitting up.',
      },
    ],
    doNotDo: [
      'Do NOT inject epinephrine into hands, feet, or veins.',
      'Do NOT delay injection if respiratory compromise or throat tightness is suspected.',
    ],
  },
  {
    id: 'burn-trauma',
    title: 'Thermal & Chemical Burn Triage',
    category: 'Injury & Trauma',
    iconName: 'Flame',
    emergencyLevel: 'HIGH',
    timeCriticalSec: 180,
    summary: 'Immediate thermal reduction, pain relief, and infection prevention for 1st, 2nd, and 3rd degree burns.',
    steps: [
      {
        number: 1,
        title: 'Cool with Clean Running Water for 20 Minutes',
        description: 'Immediately hold burn under cool (not freezing) running tap water for 15-20 minutes. This halts the deep tissue thermal cooking process.',
        warning: 'Do NOT use ice, ice water, or freezing compresses.',
      },
      {
        number: 2,
        title: 'Remove Jewelry & Tight Constrictions',
        description: 'Gently remove rings, watches, and tight clothing near the burned area before severe edema (swelling) develops.',
      },
      {
        number: 3,
        title: 'Cover with Clean Plastic Cling Film or Sterile Dressing',
        description: 'Lay clean plastic food wrap loosely over the cooled burn (does not stick and protects nerve endings from agonizing air exposure).',
      },
    ],
    doNotDo: [
      'Do NOT apply butter, toothpaste, oils, or raw ointments.',
      'Do NOT burst or pop blister pockets.',
      'Do NOT pull away burned clothing that is melted or stuck to the flesh.',
    ],
  },
  {
    id: 'panic-breathing',
    title: 'Crisis Calm & Panic Hyperventilation Control',
    category: 'Crisis Support',
    iconName: 'Wind',
    emergencyLevel: 'MODERATE',
    timeCriticalSec: 300,
    summary: 'Rhythmic diaphragmatic 4-4-4-4 Box Breathing pacer to regulate heart rate and alleviate hyperventilation.',
    hasBreathingPacer: true,
    steps: [
      {
        number: 1,
        title: 'Find Stable Grounding Posture',
        description: 'Sit upright, place both feet flat on the floor. Rest hands comfortably on your abdomen or lap.',
      },
      {
        number: 2,
        title: 'Follow the Visual Breathing Pacer',
        description: 'Inhale slowly through nose for 4 seconds -> Hold breath gently for 4 seconds -> Exhale smoothly through mouth for 4 seconds -> Hold empty for 4 seconds.',
      },
      {
        number: 3,
        title: 'Engage 5-4-3-2-1 Sensory Grounding',
        description: 'Acknowledge 5 things you can see, 4 things you can physically touch, 3 sounds you hear, 2 scents, and 1 positive calming affirmation.',
      },
    ],
    doNotDo: [
      'Do NOT breathe into a paper bag if heart or lung disease is suspected.',
      'Do NOT hyperventilate or take rapid shallow gasps.',
    ],
  },
];
