import { ActDefinition } from './timeline';

export const BRUTALIST_ORB_DURATION = 16.9; // Exact 16.900s (507 frames @ 30fps)
export const BRUTALIST_ORB_FPS = 60;
export const BRUTALIST_ORB_TOTAL_FRAMES = Math.round(
  BRUTALIST_ORB_DURATION * BRUTALIST_ORB_FPS
); // 1014
export const BRUTALIST_ORB_REFERENCE_URL =
  '/assets/aistudio/e02fe4d6765fd17a694c4e0b05f1268b_30d8b830.mp4';

export interface BrutalistOrbLayerFlags {
  twilightSkyAndGrain: boolean;
  brutalistConcrete: boolean;
  redOrbAndSignals: boolean;
  cablesAndHardware: boolean;
  creditWatermark: boolean;
}

export const DEFAULT_BRUTALIST_ORB_LAYERS: BrutalistOrbLayerFlags = {
  twilightSkyAndGrain: true,
  brutalistConcrete: true,
  redOrbAndSignals: true,
  cablesAndHardware: true,
  creditWatermark: true,
};

export interface BrutalistOrbCustomCopy {
  creditLine1: string;
  creditLine2: string;
  monogramLetter: string;
  skyTealHex: string;
  crimsonOrbHex: string;
  concreteHex: string;
  glassCyanHex: string;
}

export const DEFAULT_BRUTALIST_ORB_COPY: BrutalistOrbCustomCopy = {
  creditLine1: 'Waywell',
  creditLine2: 'Nina Nayko',
  monogramLetter: 'W',
  skyTealHex: '#003B44',
  crimsonOrbHex: '#FA0800',
  concreteHex: '#183439',
  glassCyanHex: '#4F9AA8',
};

export const BRUTALIST_ORB_ACTS: ActDefinition[] = [
  {
    id: 'bo-act-1',
    number: '01',
    title: 'Rising Red Sun Canyon',
    start: 0.0,
    end: 2.9,
    summary:
      'Worm’s-eye perspective looking straight up through four converging brutalist concrete slab towers into a deep cyan-teal twilight sky (#003B44). Behind the dark balconies and overhead cables, an enormous glowing vermilion-red sun orb rises steadily upward through the concrete canyon.',
    cameraSpec: 'Locked 9:16 worm’s-eye concrete canyon with subtle 1.5% atmospheric drift while the red sun climbs +210px vertically.',
    easingSpec: 'Steady linear celestial rise with soft crimson radial corona halation.',
    shapeSpec: 'Four multi-story brutalist panel towers in 3-point vertical convergence with cold-cyan glass balconies and silhouette cables.',
    audioSpec: 'Deep dark-wave sub-bass drone & 125 BPM moody post-punk kick/snare groove with nocturnal synth pad.',
    swatches: [
      { name: 'Twilight Teal', hex: '#003B44' },
      { name: 'Vermilion Orb', hex: '#FA0800' },
      { name: 'Wet Concrete', hex: '#0D2226' },
      { name: 'Sky Glass', hex: '#4F9AA8' },
    ],
  },
  {
    id: 'bo-act-2',
    number: '02',
    title: 'Streetlamp Energy Transfer',
    start: 2.9,
    end: 6.6,
    summary:
      'Tilting upward past two weathered Soviet panel apartment blocks toward a 4-arm concrete streetlamp pole criss-crossed with power cables. The giant crimson sun hovers directly behind the top cobra-head lamp until the exact beat drop at 5.70s—when the sun snaps out instantly and transfers its red plasma into all four glowing streetlamp bulbs.',
    cameraSpec: 'Smooth crane drift right & upward tilt past the 4-arm pole; exact 1-frame snap transfer at t = 5.700s.',
    easingSpec: 'Linear crane glide with instantaneous 1-frame energy absorption into four crimson cobra-head lanterns.',
    shapeSpec: 'Tapered weathered concrete pole with transformer box, 4 curved steel arms, power lines, and twin panelka silhouettes.',
    audioSpec: 'Rising resonant sweep into a crisp 5.70s drop hit with electric sodium-lamp hum & punchy 125 BPM bass.',
    swatches: [
      { name: 'Twilight Teal', hex: '#003B44' },
      { name: 'Solar Red', hex: '#FB0400' },
      { name: 'Pole Concrete', hex: '#28454A' },
      { name: 'Cobra Glow', hex: '#FF2A14' },
    ],
  },
  {
    id: 'bo-act-3',
    number: '03',
    title: 'Cylindrical Courtyard Pulse',
    start: 6.6,
    end: 9.567,
    summary:
      'Now absorbed into the city’s electrical grid, the red energy races room-to-room inside a dark cylindrical brutalist concrete tower and adjacent courtyard wall. Individual apartment windows ignite and strobe in fiery vermilion-orange directly on the 125 BPM beat, peaking in a dramatic multi-room surge at 8.47s–8.95s.',
    cameraSpec: 'Slow vertical crane descent (-68px) and subtle left pan across the curved concrete facade.',
    easingSpec: 'Hard-edged beat-locked window switches with warm curtain glow and subtle sill bounce.',
    shapeSpec: 'Curved cylindrical concrete drum with vertical window spine, AC box, courtyard corner, and satellite dish.',
    audioSpec: 'Driving 125 BPM dark-electro bassline with rhythmic red-window relay clicks and sub-bass pulse.',
    swatches: [
      { name: 'Shadow Concrete', hex: '#0C2024' },
      { name: 'Mid Concrete', hex: '#1B373C' },
      { name: 'Signal Red', hex: '#FF200C' },
      { name: 'Cold Glass', hex: '#5D9CA8' },
    ],
  },
  {
    id: 'bo-act-4',
    number: '04',
    title: 'Twin Rotunda Sky Slit',
    start: 9.567,
    end: 12.233,
    summary:
      'Dramatic low-angle upward orbit across a monumental brutalist courtyard: a slender cylindrical tower on the left and a massive curved semicircular rotunda with sweeping continuous clerestory ribbon windows on the right, framing a narrow teal sky slit while scattered rooms flicker crimson.',
    cameraSpec: 'Gentle low-angle lateral pan/orbit sliding the left cylinder tower across frame.',
    easingSpec: 'Smooth continuous camera arc with sparse, eerie crimson window flickers (9.57s, 10.17s, 10.73s, 11.60s).',
    shapeSpec: 'Monumental curved concrete rotunda with horizontal ribbon glazing, recessed central spine, and vertical tower.',
    audioSpec: 'Atmospheric reverb-drenched synth breakdown building tension into the panelka climax.',
    swatches: [
      { name: 'Twilight Slit', hex: '#003B44' },
      { name: 'Rotunda Concrete', hex: '#1E3C42' },
      { name: 'Clerestory Cyan', hex: '#63B2C0' },
      { name: 'Room Crimson', hex: '#F2160A' },
    ],
  },
  {
    id: 'bo-act-5',
    number: '05',
    title: 'Diagonal Panelka Grid',
    start: 12.233,
    end: 15.6,
    summary:
      'Steep diagonal view along a weathered prefabricated concrete panel high-rise packed with open dark balconies, cyan sky-reflecting loggia glazing, AC condensers, and hanging laundry. Red signal bursts leap across left, center, and right wings before plunging into a tense 1-second blackout (14.62s–15.60s).',
    cameraSpec: 'Slow diagonal camera drift downward-left with subtle 4% push across precast panel joints.',
    easingSpec: 'Syncopated multi-pane red room bursts culminating in a deliberate pre-finale blackout.',
    shapeSpec: 'Three-wing precast concrete panelka with aggregate slab seams, balconies, mullions, and cyan sky reflections.',
    audioSpec: 'Full dark-electro rhythm surging to 14.60s, then filtering sharply down for the final blackout drop.',
    swatches: [
      { name: 'Precast Concrete', hex: '#203F44' },
      { name: 'Deep Loggia', hex: '#061316' },
      { name: 'Balcony Cyan', hex: '#55A4B3' },
      { name: 'Window Red', hex: '#F91E0E' },
    ],
  },
  {
    id: 'bo-act-6',
    number: '06',
    title: 'Traffic Light Monogram Finale',
    start: 15.6,
    end: BRUTALIST_ORB_DURATION,
    summary:
      'Close-up on a dark two-sided urban traffic light suspended amid tangled black overhead power cables against a coarse pebbled teal concrete wall. The red energy arrives inside the hooded fresnel lenses—revealing the etched double-chevron “W” monogram as Top (15.60s), Top+Mid (16.17s), All 3 (16.53s), and Top+Bottom (16.72s) ignite.',
    cameraSpec: 'Subtle 4% handheld push-in with gentle cable wind tension against coarse concrete backdrop.',
    easingSpec: 'Crisp beat-stepped 4-state signal cadence: [1,0,0] → [1,1,0] → [1,1,1] → [1,0,1].',
    shapeSpec: 'Three hooded traffic lenses with optical visor bounce, double-chevron “W” fresnel mask, and catenary cables.',
    audioSpec: 'Crisp industrial relay clicks + resonant bass chord hit locking the final signature monogram.',
    swatches: [
      { name: 'Pebbled Concrete', hex: '#275057' },
      { name: 'Housing Noir', hex: '#071113' },
      { name: 'Lens Coral-Red', hex: '#FF2414' },
      { name: 'Fresnel Core', hex: '#FF866A' },
    ],
  },
];

export function getActiveBrutalistOrbAct(time: number): ActDefinition {
  const t =
    ((time % BRUTALIST_ORB_DURATION) + BRUTALIST_ORB_DURATION) %
    BRUTALIST_ORB_DURATION;
  for (let i = BRUTALIST_ORB_ACTS.length - 1; i >= 0; i--) {
    if (t >= BRUTALIST_ORB_ACTS[i].start) return BRUTALIST_ORB_ACTS[i];
  }
  return BRUTALIST_ORB_ACTS[0];
}
