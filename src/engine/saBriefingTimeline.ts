import { ActDefinition } from './timeline';

// 10.00-second (600 frames @ 60fps) Interactive Prototype:
// SA Stickman Briefing — 3-Beat 10fps Hand-Drawn News & Politics Test
// Uses the exact white-chalk-on-black 10fps stickman identity from Study 41
//   Beat 01 (0.00–3.20s): Host Walk -> National Assembly Podium, MPs & Jan 1 AGOA crate
//   Beat 02 (3.20–6.60s): Pretoria Madlanga Commission -> Sprint, Mid-Frame Intercept & Security Lock
//   Beat 03 (6.60–10.00s): Municipalities -> Mayor vs R9.5B Chalk Boulder & 3,000 Staff Metro Centre
export const SA_BRIEFING_DURATION = 10.0;
export const SA_BRIEFING_TOTAL_FRAMES = 600;

export type SaBriefingTheme = 'classic-noir' | 'sketch-paper' | 'news-slate';

export interface SaBriefingLayerFlags {
  stickmanActors: boolean;
  characterLabels: boolean;
  chalkSubtextProps: boolean;
  syncedCaptions: boolean;
  headerKicker: boolean;
  subtleInkBoil: boolean;
}

export const DEFAULT_SA_BRIEFING_LAYERS: SaBriefingLayerFlags = {
  stickmanActors: true,
  characterLabels: true,
  chalkSubtextProps: true,
  syncedCaptions: true,
  headerKicker: true,
  subtleInkBoil: true,
};

export interface SaBriefingCustomCopy {
  channelHeader: string;
  theme: SaBriefingTheme;
  // Beat 1
  beat1Tag: string;
  beat1SpeakerLabel: string;
  beat1PropLabel: string;
  beat1CaptionTop: string;
  beat1CaptionBot: string;
  // Beat 2
  beat2Tag: string;
  beat2LeftLabel: string;
  beat2RightLabel: string;
  beat2LockLabel: string;
  beat2CaptionTop: string;
  beat2CaptionBot: string;
  // Beat 3
  beat3Tag: string;
  beat3ActorLabel: string;
  beat3BoulderStat: string;
  beat3BuildingStat: string;
  beat3CaptionTop: string;
  beat3CaptionBot: string;
}

export const DEFAULT_SA_BRIEFING_COPY: SaBriefingCustomCopy = {
  channelHeader: 'SA DAILY BRIEFING',
  theme: 'classic-noir',
  // Beat 1
  beat1Tag: '01 · PARLIAMENT',
  beat1SpeakerLabel: 'PRESIDENT',
  beat1PropLabel: 'JAN 1 · AGOA',
  beat1CaptionTop: 'Ramaphosa rules out stepping down,',
  beat1CaptionBot: 'defending the GNU ahead of the Jan 1 trade deadline.',
  // Beat 2
  beat2Tag: '02 · PRETORIA',
  beat2LeftLabel: 'SPOKESPERSON',
  beat2RightLabel: 'EVIDENCE LEADERS',
  beat2LockLabel: 'SECURITY TIGHTENED',
  beat2CaptionTop: 'Madlanga Commission briefly halted after a man',
  beat2CaptionBot: 'charged evidence leaders and was tackled.',
  // Beat 3
  beat3Tag: '03 · MUNICIPALITIES',
  beat3ActorLabel: 'MAYOR',
  beat3BoulderStat: 'R9.5B',
  beat3BuildingStat: '3,000 STAFF',
  beat3CaptionTop: 'Emfuleni names 10 MMCs under R9.5B liabilities,',
  beat3CaptionBot: 'while Joburg pushes 3,000 staff back to Metro Centre.',
};

export const SA_BRIEFING_ACTS: ActDefinition[] = [
  {
    id: 'sab-act-1',
    number: '01',
    title: 'Beat 1 · Parliament Podium & AGOA Clock',
    start: 0.0,
    end: 3.2,
    summary:
      '0.00–3.20s · Your walking stickman host struts onto the white line, panning into a hand-drawn National Assembly podium (necktie + gooseneck mic + seated MPs) while a chalk cargo container slides toward a JAN 1 AGOA marker.',
    cameraSpec: '10fps stepped hand-drawn camera pan along the floating horizon line (y = 56%)',
    easingSpec: 'Crisp stepped 10fps character gestures + smooth eased camera whip-pan',
    shapeSpec: 'White chalk stickman speaker with 2-stroke tie, seated MPs silhouette & shipping crate subtext',
    audioSpec: 'Soft walking footsteps -> subtle chalk sketch swoosh -> crisp podium tap',
    swatches: [
      { name: 'Chalkboard Black', hex: '#000000' },
      { name: 'Pure Chalk', hex: '#FFFFFF' },
      { name: 'Muted Silver', hex: '#A1A1AA' },
      { name: 'Subtle Accent', hex: '#E4E4E7' },
    ],
  },
  {
    id: 'sab-act-2',
    number: '02',
    title: 'Beat 2 · Commission Sprint & Mid-Frame Intercept',
    start: 3.2,
    end: 6.6,
    summary:
      '3.20–6.60s · Multi-character 10fps action template: two evidence leaders sit behind a table line as a sprinting figure charges in from the left, gets intercepted mid-frame by the spokesperson with cartoon impact lines, and a SECURITY TIGHTENED padlock snaps shut.',
    cameraSpec: 'Locked wide stage framing 3 simultaneous stickman characters',
    easingSpec: 'Rapid 10fps 4-cel sprint -> sudden impact freeze -> crisp padlock snap',
    shapeSpec: 'Multi-character stickman choreography with action burst rays & chalk padlock icon',
    audioSpec: 'Quick rapid footsteps -> low cartoon impact thud -> crisp metallic lock click',
    swatches: [
      { name: 'Chalkboard Black', hex: '#000000' },
      { name: 'Pure Chalk', hex: '#FFFFFF' },
      { name: 'Impact White', hex: '#F4F4F5' },
      { name: 'Muted Label', hex: '#94A3B8' },
    ],
  },
  {
    id: 'sab-act-3',
    number: '03',
    title: 'Beat 3 · R9.5B Boulder & 3,000 Staff Return',
    start: 6.6,
    end: SA_BRIEFING_DURATION,
    summary:
      '6.60–10.00s · Visual-metaphor template: a stickman mayor with a briefcase faces a towering chalk boulder labelled R9.5B, then slides along the horizon line to the fire-hit Metro Centre sketch with rising smoke wisps and tiny staff figures marching back inside.',
    cameraSpec: 'Scale-contrast composition followed by smooth chalk-line pan into architectural sketch',
    easingSpec: 'Heavy boulder thud drop -> quick slide into animated 10fps marching queue',
    shapeSpec: 'Exaggerated R9.5B chalk boulder + minimalist Metro Centre tower with smoke curls & marching queue',
    audioSpec: 'Heavy low boulder drop -> crisp chalk swipe -> rhythmic return footsteps',
    swatches: [
      { name: 'Chalkboard Black', hex: '#000000' },
      { name: 'Pure Chalk', hex: '#FFFFFF' },
      { name: 'Chalk Dust', hex: '#D4D4D8' },
      { name: 'Slate Ground', hex: '#27272A' },
    ],
  },
];

export function getActiveSaBriefingAct(timeSec: number): ActDefinition {
  const t =
    ((timeSec % SA_BRIEFING_DURATION) + SA_BRIEFING_DURATION) %
    SA_BRIEFING_DURATION;
  for (let i = SA_BRIEFING_ACTS.length - 1; i >= 0; i--) {
    if (t >= SA_BRIEFING_ACTS[i].start) {
      return SA_BRIEFING_ACTS[i];
    }
  }
  return SA_BRIEFING_ACTS[0];
}
