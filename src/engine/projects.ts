import {
  ActDefinition,
  AspectMode,
  LOOP_DURATION,
  MOTION_ACTS,
  TOTAL_FRAMES,
} from './timeline';
import {
  GOOGLE_ACTS,
  GOOGLE_DURATION,
  GOOGLE_TOTAL_FRAMES,
} from './googleTimeline';
import {
  STOMP_ACTS,
  STOMP_DURATION,
  STOMP_TOTAL_FRAMES,
} from './stompTimeline';
import {
  OFFROAD_ACTS,
  OFFROAD_DURATION,
  OFFROAD_TOTAL_FRAMES,
} from './offroadTimeline';
import {
  SKY_ACTS,
  SKY_DURATION,
  SKY_TOTAL_FRAMES,
} from './skyTimeline';
import {
  AUTO_ACTS,
  AUTO_DURATION,
  AUTO_TOTAL_FRAMES,
} from './autoTimeline';
import {
  MINIMAL_ACTS,
  MINIMAL_DURATION,
  MINIMAL_TOTAL_FRAMES,
} from './minimalTimeline';
import {
  HAVOLINE_ACTS,
  HAVOLINE_DURATION,
  HAVOLINE_TOTAL_FRAMES,
} from './havolineTimeline';
import {
  DODGE_ACTS,
  DODGE_DURATION,
  DODGE_TOTAL_FRAMES,
} from './dodgeTimeline';
import {
  WINCHIN_AD1_ACTS,
  WINCHIN_AD1_DURATION,
  WINCHIN_AD1_FRAMES,
  WINCHIN_AD2_ACTS,
  WINCHIN_AD2_DURATION,
  WINCHIN_AD2_FRAMES,
  WINCHIN_AD3_ACTS,
  WINCHIN_AD3_DURATION,
  WINCHIN_AD3_FRAMES,
} from './winchinTimeline';
import {
  TURNTABLE_ACTS,
  TURNTABLE_DURATION,
  TURNTABLE_TOTAL_FRAMES,
} from './turntableTimeline';
import {
  RUNVA13K_ACTS,
  RUNVA13K_DURATION,
  RUNVA13K_TOTAL_FRAMES,
} from './runva13kTimeline';
import {
  RUNVA_LOGO_ACTS,
  RUNVA_LOGO_DURATION,
  RUNVA_LOGO_TOTAL_FRAMES,
} from './runvaLogoTimeline';
import {
  BOESMAN_WAGTAIL_ACTS,
  WAGTAIL_ACTS,
  WAGTAIL_DURATION,
  WAGTAIL_TOTAL_FRAMES,
} from './wagtailTimeline';
import {
  BOESMAN_RESISTANCE_ACTS,
  BOESMAN_RESISTANCE_DURATION,
  BOESMAN_RESISTANCE_TOTAL_FRAMES,
  RESISTANCE_ACTS,
  RESISTANCE_DURATION,
  RESISTANCE_TOTAL_FRAMES,
} from './resistanceTimeline';
import { KDP_ACTS, KDP_DURATION, KDP_TOTAL_FRAMES } from './kdpTimeline';
import {
  KDP_NUPTSE_ACTS,
  KDP_NUPTSE_DURATION,
  KDP_NUPTSE_TOTAL_FRAMES,
} from './kdpNuptseTimeline';
import {
  KDP_ARROWS_ACTS,
  KDP_ARROWS_DURATION,
  KDP_ARROWS_TOTAL_FRAMES,
} from './kdpArrowsTimeline';

import {
  COKE_ZERO_ACTS,
  COKE_ZERO_DURATION,
  COKE_ZERO_TOTAL_FRAMES,
} from './cokeZeroTimeline';
import {
  SOFTWAREWOW_ACTS,
  SOFTWAREWOW_DURATION,
  SOFTWAREWOW_REFERENCE_URL,
  SOFTWAREWOW_TOTAL_FRAMES,
} from './softwareWowTimeline';
import {
  CAMBRIDGE_AUDIO_ACTS,
  CAMBRIDGE_AUDIO_DURATION,
  CAMBRIDGE_AUDIO_REFERENCE_URL,
  CAMBRIDGE_AUDIO_TOTAL_FRAMES,
} from './cambridgeAudioTimeline';
import {
  VERTICAL_INDEX_ACTS,
  VERTICAL_INDEX_DURATION,
  VERTICAL_INDEX_REFERENCE_URL,
  VERTICAL_INDEX_TOTAL_FRAMES,
} from './verticalIndexTimeline';
import {
  GENERAL_CONDITION_ACTS,
  GENERAL_CONDITION_DURATION,
  GENERAL_CONDITION_REFERENCE_URL,
  GENERAL_CONDITION_TOTAL_FRAMES,
} from './generalConditionTimeline';
import {
  CLEAN_SEAL_DURATION,
  CLEAN_SEAL_TOTAL_FRAMES,
  KDP_CLEAN_SEAL_ACTS,
} from './kdpCleanSealTimeline';
import {
  POWER_OF_LIGHT_ACTS,
  POWER_OF_LIGHT_DURATION,
  POWER_OF_LIGHT_REFERENCE_URL,
  POWER_OF_LIGHT_TOTAL_FRAMES,
} from './powerOfLightTimeline';
import {
  ANY_CASE_ACTS,
  ANY_CASE_DURATION,
  ANY_CASE_REFERENCE_URL,
  ANY_CASE_TOTAL_FRAMES,
} from './anyCaseTimeline';
import {
  RICO_SHOWCASE_ACTS,
  RICO_SHOWCASE_DURATION,
  RICO_SHOWCASE_REFERENCE_URL,
  RICO_SHOWCASE_TOTAL_FRAMES,
} from './ricoShowcaseTimeline';
import {
  ATC_SIGNS_ACTS,
  ATC_SIGNS_DURATION,
  ATC_SIGNS_TOTAL_FRAMES,
} from './atcSignsTimeline';
import {
  EFS_XTREME_ACTS,
  EFS_XTREME_DURATION,
  EFS_XTREME_REFERENCE_URL,
  EFS_XTREME_TOTAL_FRAMES,
} from './efsXtremeTimeline';
import {
  AOR_LOGO_ACTS,
  AOR_LOGO_DURATION,
  AOR_LOGO_REFERENCE_URL,
  AOR_LOGO_TOTAL_FRAMES,
} from './aorLogoTimeline';
import {
  METAL_CARDS_ACTS,
  METAL_CARDS_DURATION,
  METAL_CARDS_REFERENCE_URL,
  METAL_CARDS_TOTAL_FRAMES,
} from './metalCardsTimeline';
import {
  VARIANT_WHEEL_ACTS,
  VARIANT_WHEEL_DURATION,
  VARIANT_WHEEL_REFERENCE_URL,
  VARIANT_WHEEL_TOTAL_FRAMES,
} from './variantWheelTimeline';
import {
  FUEL_COVERT_ACTS,
  FUEL_COVERT_DURATION,
  FUEL_COVERT_POSTER_REF_URL,
  FUEL_COVERT_TOTAL_FRAMES,
} from './fuelCovertTimeline';
import {
  ALINE_DESTINY_ACTS,
  ALINE_DESTINY_DURATION,
  ALINE_DESTINY_REF_POSTER_URL,
  ALINE_DESTINY_TOTAL_FRAMES,
} from './alineDestinyTimeline';
import {
  ORBITAL_COLLAPSE_ACTS,
  ORBITAL_COLLAPSE_DURATION,
  ORBITAL_COLLAPSE_REFERENCE_URL,
  ORBITAL_COLLAPSE_TOTAL_FRAMES,
} from './orbitalCollapseTimeline';
import {
  HELLA_ANTARES_ACTS,
  HELLA_ANTARES_DURATION,
  HELLA_ANTARES_TOTAL_FRAMES,
} from './hellaAntaresTimeline';
import {
  STICKMAN_WALK_ACTS,
  STICKMAN_WALK_DURATION,
  STICKMAN_WALK_REFERENCE_URL,
  STICKMAN_WALK_TOTAL_FRAMES,
} from './stickmanWalkTimeline';
import {
  SA_BRIEFING_ACTS,
  SA_BRIEFING_DURATION,
  SA_BRIEFING_TOTAL_FRAMES,
} from './saBriefingTimeline';
import {
  HELLO_FLIP_ACTS,
  HELLO_FLIP_DURATION,
  HELLO_FLIP_REFERENCE_URL,
  HELLO_FLIP_TOTAL_FRAMES,
} from './helloFlipTimeline';
import {
  COMING_STRETCH_ACTS,
  COMING_STRETCH_DURATION,
  COMING_STRETCH_REFERENCE_URL,
  COMING_STRETCH_TOTAL_FRAMES,
} from './comingStretchTimeline';
import {
  COMING_RIBBONS_ACTS,
  COMING_RIBBONS_DURATION,
  COMING_RIBBONS_REFERENCE_URL,
  COMING_RIBBONS_TOTAL_FRAMES,
} from './comingRibbonsTimeline';
import {
  MAXXIS_RIBBON_ACTS,
  MAXXIS_RIBBON_DURATION,
} from './maxxisRibbonTimeline';
import {
  ROYAL_MILE_ACTS,
  ROYAL_MILE_DURATION,
  ROYAL_MILE_TOTAL_FRAMES,
} from './royalMileTimeline';
import {
  ROYAL_SPEC_ACTS,
  ROYAL_SPEC_DURATION,
  ROYAL_SPEC_REFERENCE_URL,
  ROYAL_SPEC_TOTAL_FRAMES,
} from './royalSpecTimeline';
import {
  FIT15_ACTS,
  FIT15_DURATION,
  FIT15_REFERENCE_URL,
  FIT15_TOTAL_FRAMES,
} from './fitOneFiveTimeline';
import {
  COKE_BOTTLE_ACTS,
  COKE_BOTTLE_DURATION,
  COKE_BOTTLE_FRAMES,
} from './cokeBottleTimeline';
import {
  COKE_NOIR_ACTS,
  COKE_NOIR_DURATION,
  COKE_NOIR_REFERENCE_URL,
  COKE_NOIR_TOTAL_FRAMES,
} from './cokeNoirTimeline';
import {
  THEATRE_DROSTE_ACTS,
  THEATRE_DROSTE_DURATION,
  THEATRE_DROSTE_REFERENCE_URL,
  THEATRE_DROSTE_TOTAL_FRAMES,
} from './theatreDrosteTimeline';
import {
  BRUTALIST_ORB_ACTS,
  BRUTALIST_ORB_DURATION,
  BRUTALIST_ORB_REFERENCE_URL,
  BRUTALIST_ORB_TOTAL_FRAMES,
} from './brutalistOrbTimeline';
import {
  ZIPPO_FIRE_ACTS,
  ZIPPO_FIRE_DURATION,
  ZIPPO_FIRE_REFERENCE_URL,
  ZIPPO_FIRE_TOTAL_FRAMES,
} from './zippoFireTimeline';
import {
  POWER_PLUS_ACTS,
  POWER_PLUS_DURATION,
  POWER_PLUS_REFERENCE_URL,
  POWER_PLUS_TOTAL_FRAMES,
} from './powerPlusTimeline';
import {
  MANGA_BATTERY_ACTS,
  MANGA_BATTERY_DURATION,
  MANGA_BATTERY_REFERENCE_URL,
  MANGA_BATTERY_TOTAL_FRAMES,
} from './mangaBatteryTimeline';
import {
  TV_FOREST_ACTS,
  TV_FOREST_DURATION,
  TV_FOREST_REFERENCE_URL,
  TV_FOREST_TOTAL_FRAMES,
} from './tvForestTimeline';
import {
  BORDER_BUST_ACTS,
  BORDER_BUST_DURATION,
  BORDER_BUST_REFERENCE_URL,
  BORDER_BUST_TOTAL_FRAMES,
} from './borderBustTimeline';
import {
  MAUMELA_FREEZE_ACTS,
  MAUMELA_FREEZE_DURATION,
  MAUMELA_FREEZE_REFERENCE_URL,
  MAUMELA_FREEZE_TOTAL_FRAMES,
} from './maumelaFreezeTimeline';
import {
  MOSSEL_BAY_ACTS,
  MOSSEL_BAY_DURATION,
  MOSSEL_BAY_REFERENCE_URL,
  MOSSEL_BAY_TOTAL_FRAMES,
} from './mosselBayTimeline';
import {
  PRETORIA_ACTS,
  PRETORIA_DURATION,
  PRETORIA_REFERENCE_URL,
  PRETORIA_TOTAL_FRAMES,
} from './pretoriaTimeline';
import {
  KDP_SPLIT_4X5_PART1_ACTS,
  KDP_SPLIT_4X5_PART2_ACTS,
  KDP_SPLIT_DURATION,
  KDP_SPLIT_PART1_ACTS,
  KDP_SPLIT_PART2_ACTS,
  KDP_SPLIT_REFERENCE_URL,
  KDP_SPLIT_TOTAL_FRAMES,
} from './kdpSplitTimeline';
import {
  KDP_TRENDY_4X5_PART1_ACTS,
  KDP_TRENDY_4X5_PART2_ACTS,
  KDP_TRENDY_DURATION,
  KDP_TRENDY_PART1_ACTS,
  KDP_TRENDY_PART2_ACTS,
  KDP_TRENDY_REFERENCE_URL,
  KDP_TRENDY_TOTAL_FRAMES,
} from './kdpTrendyTimeline';
import {
  KDP_MMG_CIRCLES_4X5_ACTS,
  KDP_MMG_CIRCLES_ACTS,
  KDP_MMG_CIRCLES_DURATION,
  KDP_MMG_CIRCLES_TOTAL_FRAMES,
  KDP_MMG_DARK_4X5_ACTS,
  KDP_MMG_DARK_ACTS,
  KDP_MMG_DARK_DURATION,
  KDP_MMG_DARK_TOTAL_FRAMES,
  KDP_MMG_LIGHT_4X5_ACTS,
  KDP_MMG_LIGHT_ACTS,
  KDP_MMG_LIGHT_DURATION,
  KDP_MMG_LIGHT_TOTAL_FRAMES,
  KDP_MMG_REFERENCE_URL,
} from './kdpMmgTimeline';
import {
  KDP_TNF_DURATION,
  KDP_TNF_NUPTSE_4X5_ACTS,
  KDP_TNF_NUPTSE_ACTS,
  KDP_TNF_NUPTSE_REFERENCE_URL,
  KDP_TNF_THERMO_4X5_ACTS,
  KDP_TNF_THERMO_ACTS,
  KDP_TNF_THERMO_REFERENCE_URL,
  KDP_TNF_TOTAL_FRAMES,
} from './kdpTnfTimeline';
import {
  KDP_CARDFLIP_4X5_ACTS,
  KDP_CARDFLIP_9X16_ACTS,
  KDP_CARDFLIP_DURATION,
  KDP_CARDFLIP_REFERENCE_URL,
  KDP_CARDFLIP_TOTAL_FRAMES,
} from './kdpCardFlipTimeline';
import {
  KDP_STACK_4X5_ACTS,
  KDP_STACK_9X16_ACTS,
  KDP_STACK_DURATION,
  KDP_STACK_REFERENCE_URL,
  KDP_STACK_TOTAL_FRAMES,
} from './kdpStackTimeline';
import {
  KDP_DYNAMIC_4X5_ACTS,
  KDP_DYNAMIC_9X16_ACTS,
  KDP_DYNAMIC_DURATION,
  KDP_DYNAMIC_REFERENCE_URL,
  KDP_DYNAMIC_TOTAL_FRAMES,
} from './kdpDynamicTimeline';
import {
  AOR_RADIUS_ARMS_4X5_SCENES,
  AOR_RADIUS_ARMS_DURATION,
  AOR_RADIUS_ARMS_REFERENCE_URL,
  AOR_RADIUS_ARMS_SCENES,
  AOR_RADIUS_ARMS_TOTAL_FRAMES,
} from './aorRadiusArmsTimeline';
import {
  KDP_LOGO_SABLE_ACTS,
  KDP_LOGO_SABLE_DURATION,
  KDP_LOGO_SABLE_REFERENCE_URL,
  KDP_LOGO_SABLE_TOTAL_FRAMES,
} from './kdpLogoSableTimeline';
import {
  AS_BROKERS_ACTS,
  AS_BROKERS_DURATION,
  AS_BROKERS_REFERENCE_URL,
  AS_BROKERS_TOTAL_FRAMES,
} from './asBrokersTimeline';
import {
  ALBERTON_BATTERY_ACTS,
  ALBERTON_BATTERY_DURATION,
  ALBERTON_BATTERY_TOTAL_FRAMES,
} from './albertonBatteryTimeline';
import {
  ALBERTON_POWERPLUS_ACTS,
  ALBERTON_POWERPLUS_DURATION,
  ALBERTON_POWERPLUS_REFERENCE_URL,
  ALBERTON_POWERPLUS_TOTAL_FRAMES,
} from './albertonPowerPlusTimeline';
import {
  KDP_INTRO_DURATION,
  getKdp4x5OutroHandoff,
  getKdp4x5OutroStart,
  getKdp4x5TotalDuration,
  getKdp4x5TotalFrames,
  isKdp4x5OutroProjectId,
  wrapKdp4x5ActsWithIntroAndOutro,
} from './kdpOutroCompositor';

export type ProjectId =
  | 'aesthetic-therapy'
  | 'made-by-google-ix'
  | 'dynamic-stomp-opener'
  | 'absolute-offroad'
  | 'skyscanner-motion'
  | 'autostore-flow'
  | 'minimal-kinetic'
  | 'havoline-promo'
  | 'dodge-charger'
  | 'winchin-bullbar'
  | 'winchin-runva'
  | 'winchin-overland'
  | 'winchin-turntable'
  | 'winchin-runva-13000'
  | 'winchin-runva-logo'
  | 'wagtail-opener'
  | 'boesman-lc79-wagtail'
  | 'illuzion-resistance'
  | 'boesman-lc79-resistance'
  | 'krugersdorp-painters'
  | 'kdp-roof-nuptse'
  | 'kdp-roof-arrows'
  | 'coca-cola-zero-caffeine'
  | 'softwarewow-reel'
  | 'cambridge-audio-carousel'
  | 'vertical-accordion-index'
  | 'generalcondition-exhibition'
  | 'kdp-clean-seal-paint'
  | 'power-of-light'
  | 'any-case-orbit'
  | 'rico-showcase-08'
  | 'atc-signs-showcase'
  | 'efs-xtreme-studio'
  | 'aor-logo-reveal'
  | 'metal-cards-3d'
  | 'variant-wheel-3d'
  | 'fuel-covert-editorial'
  | 'aline-destiny-showcase'
  | 'orbital-collapse-loop'
  | 'hella-antares-showcase'
  | 'stickman-walk-loop'
  | 'sa-stickman-briefing'
  | 'hello-flip-stack'
  | 'coming-soon-stretch'
  | 'coming-soon-ribbons'
  | 'maxxis-razr-ribbon'
  | 'royal-black-mile'
  | 'royal-mile-spec-reel'
  | 'fit-one-five-kinetic'
  | 'coke-bottle-splash'
  | 'coke-noir-heist'
  | 'theatre-droste-loop'
  | 'brutalist-orb-signal'
  | 'zippo-blue-flame'
  | 'power-plus-652-xerox'
  | 'power-plus-652-manga'
  | 'power-plus-652-tv-forest'
  | 'border-bust-doc'
  | 'maumela-freeze-doc'
  | 'mossel-bay-history'
  | 'pretoria-history'
  | 'kdp-split-roof-exterior'
  | 'kdp-split-estates-vacant'
  | 'kdp-split-roof-exterior-4x5'
  | 'kdp-split-estates-vacant-4x5'
  | 'kdp-trendy-roof-exterior'
  | 'kdp-trendy-estates-vacant'
  | 'kdp-trendy-roof-exterior-4x5'
  | 'kdp-trendy-estates-vacant-4x5'
  | 'kdp-mmg-dark-16x9'
  | 'kdp-mmg-circles-16x9'
  | 'kdp-mmg-light-16x9'
  | 'kdp-mmg-dark-4x5'
  | 'kdp-mmg-circles-4x5'
  | 'kdp-mmg-light-4x5'
  | 'kdp-tnf-thermo-9x16'
  | 'kdp-tnf-nuptse-9x16'
  | 'kdp-tnf-thermo-4x5'
  | 'kdp-tnf-nuptse-4x5'
  | 'kdp-cardflip-9x16'
  | 'kdp-cardflip-4x5'
  | 'kdp-stack-9x16'
  | 'kdp-stack-4x5'
  | 'kdp-dynamic-9x16'
  | 'kdp-dynamic-4x5'
  | 'aor-radius-arms-9x16'
  | 'aor-radius-arms-4x5'
  | 'kdp-logo-sable'
  | 'as-brokers-risk-ad'
  | 'alberton-battery-mart'
  | 'alberton-powerplus-ui';

export interface ProjectMeta {
  id: ProjectId;
  index: string;
  title: string;
  tagline: string;
  duration: number;
  totalFrames: number;
  defaultAspect: AspectMode;
  nativeResolution: string;
  referenceVideoUrl: string;
  acts: ActDefinition[];
  heroJumpTimes: Record<string, number>;
  description: string;
}

const RAW_STUDIO_LIBRARY: ProjectMeta[] = [
  {
    id: 'aesthetic-therapy',
    index: '01',
    title: 'Aesthetic Therapy',
    tagline: 'Kinetic UI prompt box, prism star & orbiting aura',
    duration: LOOP_DURATION,
    totalFrames: TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: '/assets/aistudio/81ee1e2d394f59bccd18498fe5c91627_720w_13803451.mp4',
    acts: MOTION_ACTS,
    heroJumpTimes: {
      'act-1': 0.64,
      'act-2': 1.92,
      'act-3': 2.82,
      'act-4': 4.36,
      'act-5': 5.55,
    },
    description:
      'A 7.17-second vertical After Effects kinetic UI sequence repeated in a seamless loop at 60 fps. Select any act below to jump straight to its hero keyframe.',
  },
  {
    id: 'made-by-google-ix',
    index: '02',
    title: 'Made by Google IX',
    tagline: '3D kinetic typography, Roman countdown & Pixel bezel',
    duration: GOOGLE_DURATION,
    totalFrames: GOOGLE_TOTAL_FRAMES,
    defaultAspect: '16:9',
    nativeResolution: '736×414',
    referenceVideoUrl: '/assets/aistudio/559f42f8fe34f271fa39278da3f9f5f2_720w_d3143bce.mp4',
    acts: GOOGLE_ACTS,
    heroJumpTimes: {
      'g-act-1': 2.45,
      'g-act-2': 8.45,
      'g-act-3': 11.45,
      'g-act-4': 13.55,
      'g-act-5': 17.65,
      'g-act-6': 20.42,
      'g-act-7': 25.65,
      'g-act-8': 29.65,
    },
    description:
      'A 30.86-second widescreen 3D kinetic typography and Roman-numeral countdown (IX → I) featuring optical spotlight masking, cylindrical echo ribbons, black/white portal inversions, and a Pixel phone rim reveal.',
  },
  {
    id: 'dynamic-stomp-opener',
    index: '03',
    title: 'Dynamic Stomp Opener',
    tagline: '7× center-slit splits, video-knockout type & stomp cuts',
    duration: STOMP_DURATION,
    totalFrames: STOMP_TOTAL_FRAMES,
    defaultAspect: '16:9',
    nativeResolution: '736×414',
    referenceVideoUrl: '/assets/aistudio/fd95b261acd604b444882515ecfc9240_60a43b2e.mp4',
    acts: STOMP_ACTS,
    heroJumpTimes: {
      's-act-1': 2.65,
      's-act-2': 5.35,
      's-act-3': 9.65,
      's-act-4': 12.6,
      's-act-5': 21.4,
      's-act-6': 29.35,
      's-act-7': 30.35,
      's-act-8': 34.0,
    },
    description:
      'A 39.24-second percussive stomp-typography promo opener combining video-filled knockout letters, 5-column stair-step polarity wipes, high-velocity marquee flips, 7 horizontal center-slit scene splits, and 15 animated cinema plates.',
  },
  {
    id: 'absolute-offroad',
    index: '04',
    title: 'Absolute Offroad',
    tagline: 'Boesman LC79 × Extreme LDX-GEN2 Bull Bar commercial',
    duration: OFFROAD_DURATION,
    totalFrames: OFFROAD_TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: '/assets/aistudio/81ee1e2d394f59bccd18498fe5c91627_720w_13803451.mp4',
    acts: OFFROAD_ACTS,
    heroJumpTimes: {
      'ao-act-1': 0.64,
      'ao-act-2': 1.95,
      'ao-act-3': 2.85,
      'ao-act-4': 7.26,
      'ao-act-5': 10.95,
      'ao-act-6': 23.75,
    },
    description:
      'Custom 25.0-second commercial built for Boesman (dark charcoal LC79 Double Cab) featuring the Onca Extreme LDX-GEN2 Bull Bar: kinetic Aesthetic Therapy intro with circular Send (↑) launch, 6 alternating horizontal & vertical split-open still-photo reveals with tailored dolly/slider motion, and the official "Professionally Built at Absolute Offroad" logo lockup.',
  },
  {
    id: 'skyscanner-motion',
    index: '05',
    title: 'Skyscanner in Motion',
    tagline: 'Emphasised Easing, Elastic Bento-Wall & 3D Parallax',
    duration: SKY_DURATION,
    totalFrames: SKY_TOTAL_FRAMES,
    defaultAspect: '16:9',
    nativeResolution: '736×414',
    referenceVideoUrl: '/assets/aistudio/6becd1b9eb9881461c5b2c703ded468a_11ceca8a.mp4',
    acts: SKY_ACTS,
    heroJumpTimes: {
      'sky-act-1': 2.05,
      'sky-act-2': 7.95,
      'sky-act-3': 12.65,
      'sky-act-4': 14.55,
      'sky-act-5': 23.05,
      'sky-act-6': 25.95,
      'sky-act-7': 34.45,
      'sky-act-8': 40.65,
      'sky-act-9': 44.35,
      'sky-act-10': 49.85,
      'sky-act-11': 55.95,
      'sky-act-12': 57.95,
    },
    description:
      'A full 61.03-second 12-act procedural study of Skyscanner "Our Brand. In Motion." powered by reusable primitives: exact Newton-Raphson Emphasised Easing cubic-bezier(0.38, 0.00, 0.04, 1.00), Elastic Bento-Wall camera, morphing Responsive Motion Grid, SHIFT vs PUSH grammars, 3D Z-depth parallax planes, and MOGRT toolkit.',
  },
  {
    id: 'autostore-flow',
    index: '06',
    title: 'AutoStore Flow',
    tagline: 'Inline card split, 10-bar crimson morph & 5×5 masonry',
    duration: AUTO_DURATION,
    totalFrames: AUTO_TOTAL_FRAMES,
    defaultAspect: '16:9',
    nativeResolution: '736×414',
    referenceVideoUrl: '/assets/aistudio/0ca72f384f78c55954c804e4dbb6ae24_720w_a316a710.mp4',
    acts: AUTO_ACTS,
    heroJumpTimes: {
      'auto-act-1': 2.35,
      'auto-act-2': 6.65,
      'auto-act-3': 9.25,
      'auto-act-4': 16.55,
      'auto-act-5': 22.35,
      'auto-act-6': 25.85,
      'auto-act-7': 29.85,
      'auto-act-8': 32.95,
    },
    description:
      'A frame-accurate 37.33-second 8-act recreation of AutoStore "Moving things forward." showcasing conveyor-belt card rails, frosted telemetry UI cards, inline type-splitting media insertions ("We\'re [3 cards] reimagining"), the 10-bar crimson accordion spectrum morph, 6-module Identity Bento, 3D matte earbuds, and a 5×5 deep-maroon masonry pull-back.',
  },
  {
    id: 'minimal-kinetic',
    index: '07',
    title: 'Minimal Kinetic Physics',
    tagline: 'Monochrome particles, barbell wipe, 2D tank & sand hourglass',
    duration: MINIMAL_DURATION,
    totalFrames: MINIMAL_TOTAL_FRAMES,
    defaultAspect: '16:9',
    nativeResolution: '1280×720',
    referenceVideoUrl: '/assets/aistudio/558ad9f7a5a8a2f053b33235c1e6a5ee_dc91b04d.mp4',
    acts: MINIMAL_ACTS,
    heroJumpTimes: {
      'min-act-1': 1.25,
      'min-act-2': 4.85,
      'min-act-3': 8.38,
      'min-act-4': 12.2,
      'min-act-5': 18.0,
      'min-act-6': 21.85,
      'min-act-7': 24.45,
      'min-act-8': 29.15,
      'min-act-9': 33.1,
      'min-act-10': 37.4,
      'min-act-11': 41.85,
      'min-act-12': 45.8,
    },
    description:
      'A 49.32-second 12-act Swiss monochrome (#E5E5E5 / #3F3E4D) kinetic typography & procedural physics study featuring 195 magnetic perimeter bubbles, a 180° motion-blurred barbell propeller wipe, a 260-dot halftone world map, concentric sunburst mitosis, a deterministic 178-ball rigid-body gravity tank with trapdoor drop, radial forcefield repulsion, 3D warp rays, planetary orbits, and a trim-path sand hourglass.',
  },
  {
    id: 'havoline-promo',
    index: '08',
    title: 'Havoline Oil Promo',
    tagline: 'Stomp opener, macro bottle slam, counter-pans & Caltex endcard',
    duration: HAVOLINE_DURATION,
    totalFrames: HAVOLINE_TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: '/assets/aistudio/736594ffe68c1879c45afdb994444f35_2714af03.mp4',
    acts: HAVOLINE_ACTS,
    heroJumpTimes: {
      'hav-act-1': 0.55,
      'hav-act-2': 4.2,
      'hav-act-3': 7.5,
      'hav-act-4': 11.5,
      'hav-act-5': 15.2,
      'hav-act-6': 18.5,
      'hav-act-7': 20.6,
    },
    description:
      'A 22.00-second 9:16 commercial rebuilt from a 3-pass reconciled forensic study (visual cinematography, 550-frame pixel bounding-box tracking, and 25fps audio/transition micro-strips): 125 BPM stomp typography, 3.6× blurred hero bottle slam-out, opposing horizontal slide headlines, golden feature line-icons, counter-panning close-up jugs (-115 px/s left & +88 px/s right), vertical rocket rise, and the Caltex Havoline endcard—with instant switching between the original Havoline 20W-50 bottle and the provided AutoZone 5W-40 PNG.',
  },
  {
    id: 'dodge-charger',
    index: '09',
    title: '1968 Dodge Charger Poster',
    tagline: 'Mustard ↔ paper dissolve, 61° diagonal sun & masked specs',
    duration: DODGE_DURATION,
    totalFrames: DODGE_TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: '/assets/aistudio/a7c33fb36ad566ad40df66bac68c1b58_387edbfe.mp4',
    acts: DODGE_ACTS,
    heroJumpTimes: {
      'dc-act-1': 0.25,
      'dc-act-2': 1.38,
      'dc-act-3': 2.55,
      'dc-act-4': 3.35,
      'dc-act-5': 4.85,
    },
    description:
      'A seamless 6.000-second 9:16 vintage automotive poster loop reconstructed via 3-pass triangulated analysis and Smith-Blinn two-background difference matting: exact 100 ms mustard (#E0AE29) ↔ archival paper (#EFEAE9) dissolve, steep 88% speed-graph Charger vertical whip (+272 px → 0 px), constant-radius (R = 173.3 px) 61° diagonal sun rising behind semi-transparent cabin glass, gliding wide-extended DODGE / CHARGER typography, tire-anchored side-profile pop-up, overflow-masked 1968 | V8 | 375 HP token drop, and 15 fps 16 mm film dust.',
  },
  {
    id: 'winchin-bullbar',
    index: '10',
    title: 'Winch-In Ad 01: MCC Price Ambush',
    tagline: 'R66,995 → R24,995 barbell wipe, spec slides & R46,485 bundle',
    duration: WINCHIN_AD1_DURATION,
    totalFrames: WINCHIN_AD1_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: '/assets/aistudio/736594ffe68c1879c45afdb994444f35_2714af03.mp4',
    acts: WINCHIN_AD1_ACTS,
    heroJumpTimes: {
      'wi1-act-1': 0.85,
      'wi1-act-2': 4.15,
      'wi1-act-3': 7.1,
      'wi1-act-4': 12.2,
      'wi1-act-5': 15.6,
    },
    description:
      '17.0-second 9:16 direct-response commercial for Winch-In (Sole SA Importer of MCC 4x4): 125 BPM price-ambush stomp opener ("WHY PAY R66,995 FOR A BARE BULLBAR?"), 180° motion-blurred barbell wipe into a rolling R66,995 → R24,995 telemetry counter, opposing slide spec cards (ADR69, Lights + 3× Bash Plates, 12,000 lb Winch Cradle), AutoStore inline card-split R46,485 Full Front-End Bundle, and 10-bar yellow/crimson accordion morph into the official Winch-In steel badge.',
  },
  {
    id: 'winchin-runva',
    index: '11',
    title: 'Winch-In Ad 02: Runva IP67 Proof',
    tagline: 'Water forcefield, 3.6× winch slam, warranty bento & R14,495',
    duration: WINCHIN_AD2_DURATION,
    totalFrames: WINCHIN_AD2_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: '/assets/aistudio/736594ffe68c1879c45afdb994444f35_2714af03.mp4',
    acts: WINCHIN_AD2_ACTS,
    heroJumpTimes: {
      'wi2-act-1': 1.55,
      'wi2-act-2': 4.35,
      'wi2-act-3': 7.2,
      'wi2-act-4': 10.1,
      'wi2-act-5': 13.6,
    },
    description:
      '15.0-second 9:16 engineering trust commercial for Runva Adventure Series 11XPS: 180-particle IP67 water-ingress radial forcefield shockwave, 3.6× motion-blurred macro slam-out onto the Runva 11XPS, counter-panning in-box kit glides (11,000 lb synthetic rope, USB-C torch remote, snatch block & isolator), Skyscanner elastic 3-tile warranty bento wall (Lifetime Mechanical, 5-Year Electrical Water Covered, Alrode Spares), and polarity-flash R14,495 reveal saving R10,000 vs Warn VR EVO.',
  },
  {
    id: 'winchin-overland',
    index: '12',
    title: 'Winch-In Ad 03: Built For Africa',
    tagline: 'Prompt launch, H/V split overland cards & archival poster finale',
    duration: WINCHIN_AD3_DURATION,
    totalFrames: WINCHIN_AD3_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: '/assets/aistudio/a7c33fb36ad566ad40df66bac68c1b58_387edbfe.mp4',
    acts: WINCHIN_AD3_ACTS,
    heroJumpTimes: {
      'wi3-act-1': 1.85,
      'wi3-act-2': 4.75,
      'wi3-act-3': 9.45,
      'wi3-act-4': 12.25,
    },
    description:
      '14.0-second 9:16 flagship brand & overlanding showcase for Winch-In: 2.5D glowing prompt-box search ("60-second camp setup SA") with Send (↑) click, 3 alternating horizontal/vertical split-open editorial cards (Wild Land Desert Cruiser 140 RTT R35,995, Flex KID75 -20°C Dual Fridge R9,999, Predator Roof Racks), and a 1968-poster-inspired archival finale with 100 ms yellow→paper dissolve, 88% speed-graph bakkie whip, 61° diagonal sun, wide WINCH-IN / BUILT FOR AFRICA typography, masked ADR69 | IP67 | ALRODE specs, and 15 fps 16 mm dust.',
  },
  {
    id: 'winchin-turntable',
    index: '13',
    title: 'Winch-In Bumper Turntable',
    tagline: '4-bumper clockwise wheel, shadow swatches & ECG logo reveal',
    duration: TURNTABLE_DURATION,
    totalFrames: TURNTABLE_TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: '/assets/aistudio/6be894536f983a643968951b6c3dee4d_03e101a5.mp4',
    acts: TURNTABLE_ACTS,
    heroJumpTimes: {
      'tt-act-1': 0.5,
      'tt-act-2': 3.0,
      'tt-act-3': 5.0,
      'tt-act-4': 7.85,
      'tt-act-5': 10.6,
    },
    description:
      'Exact 12.067-second 9:16 adaptation of the Oxygo minimalist turntable showcase built for Winch-In 4x4 bumpers: concentric #CCCCC9 left disc (cx=69.2, cy=644.1, R=343), 4-spoke clockwise turntable pivoted at (71, 639) with exact cubic-bezier(0.61, 0, 0.39, 1) Easy Ease, 40-frame linear matte background crossfades, 4 static shadow-sinking color swatches, 4 clean placeholder mounts ready for transparent bumper PNGs, 16-frame fade to black, 4 staggered QRS pulse laser sweeps, and a 25fps-paced dual-pass trim-path WINCH-IN + expanding WINCH-IN.CO.ZA pill endcard.',
  },
  {
    id: 'winchin-runva-13000',
    index: '14',
    title: 'Winch-In: Runva 13000LBS',
    tagline: '"13000lbs?" → Light PNG Kit → Runva Reveal → 7-Blade Wipe → Winch-In',
    duration: RUNVA13K_DURATION,
    totalFrames: RUNVA13K_TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: '/assets/aistudio/81ee1e2d394f59bccd18498fe5c91627_720w_13803451.mp4',
    acts: RUNVA13K_ACTS,
    heroJumpTimes: {
      'r13k-act-1': 0.64,
      'r13k-act-2': 2.85,
      'r13k-act-3': 5.85,
      'r13k-act-4': 8.65,
      'r13k-act-5': 15.6,
      'r13k-act-6': 22.45,
      'r13k-act-7': 24.36,
      'r13k-act-8': 26.0,
    },
    description:
      '27.6-second 9:16 flagship commercial for the Runva Adventure Series 13,000LBS Synthetic Rope Winch (R15,995): pure-black Aesthetic Therapy search opener ("Looking for a Winch?" → "13000lbs?" → Send ↑ click), horizontal split onto the real hero winch, vertical split into a cohesive 4-part light-studio "What\'s Included" cycle (Billet Hook, Hawse Fairlead, IP67 Control Box, Free-Spool Clutch), seamless flash into the WEAVE+ARDV Runva Kinetic Logo Reveal, authentic WEAVE reverse slice-collapse & R camera rush breaking into 7 symmetrical center-out architectural chalk blades, and a flat light "AVAILABLE AT" Winch-In steel badge & contact details lockup.',
  },
  {
    id: 'winchin-runva-logo',
    index: '15',
    title: 'Runva Kinetic Logo Reveal',
    tagline: 'WEAVE polarity strobes, R monogram slam, slice-glitch & ARDV subline',
    duration: RUNVA_LOGO_DURATION,
    totalFrames: RUNVA_LOGO_TOTAL_FRAMES,
    defaultAspect: '16:9',
    nativeResolution: '1280×720',
    referenceVideoUrl: '/assets/aistudio/01bc822ebf672283ac458819195bc73e_720w_2e8c4098.mp4',
    acts: RUNVA_LOGO_ACTS,
    heroJumpTimes: {
      'rl-act-1': 0.35,
      'rl-act-2': 1.48,
      'rl-act-3': 2.68,
      'rl-act-4': 4.45,
      'rl-act-5': 6.55,
    },
    description:
      '7.20-second seamless kinetic logo reveal fusing the dark WEAVE morph/strobe/slice-glitch architecture with the real 3006×708 Runva wordmark PNG and ARDV center-out architectural subline polish: -26° canted tile shrink & diagonal speed-line plunge, double 2-frame polarity-invert strobes slamming in the stencil-notched Runva "R" monogram with 1px alpha-edge wireframe ghosts, horizontal projectile strike, 7-band per-glyph kinetic slice-glitch reassembly into "Runva" + "WINCH INDUSTRIES · SINCE 1989", and a punchy reverse collapse loop seam—with 5 instant color themes & custom hex tinting.',
  },
  {
    id: 'wagtail-opener',
    index: '16',
    title: 'Wagtail Multiscreen Opener',
    tagline: 'Polarity wipes, 6× MOOD tunnel, 3×2/3×3 grids, MODERN knockout & slit outro',
    duration: WAGTAIL_DURATION,
    totalFrames: WAGTAIL_TOTAL_FRAMES,
    defaultAspect: '16:9',
    nativeResolution: '1280×720',
    referenceVideoUrl: '/assets/aistudio/c2cf4f7db785de2995003fce2e7a1a41_91d1170a.mp4',
    acts: WAGTAIL_ACTS,
    heroJumpTimes: {
      'wt-act-1': 0.84,
      'wt-act-2': 6.85,
      'wt-act-3': 10.25,
      'wt-act-4': 15.65,
      'wt-act-5': 18.75,
      'wt-act-6': 27.25,
      'wt-act-7': 30.82,
      'wt-act-8': 45.45,
    },
    description:
      '49.08-second 16:9 Trio-analyzed recreation of the WAGTAIL Multiscreen Opener powered by 38 clean extracted editorial plates, exact sampled Swiss Vermilion (#F91908) / Midnight Obsidian (#00050B) / Gallery White (#FAFAFA) polarity wipes, per-character baseline clip-mask reveals, counter-scrolling AWESOME marquees, 6-layer concentric MOOD. optical tunnel, 3×2 & 3×3 live multiscreen camera pull-backs, offscreen destination-in live photo-knockout MODERN typography, center-slit split transitions, and a 112 BPM future-bass procedural audio engine.',
  },
  {
    id: 'boesman-lc79-wagtail',
    index: '17',
    title: 'Boesman LC79: Full House Build',
    tagline: 'Toyota Land Cruiser 79 · Wagtail kinetic edit, Google Drive photos & AOR outro',
    duration: WAGTAIL_DURATION,
    totalFrames: WAGTAIL_TOTAL_FRAMES,
    defaultAspect: '16:9',
    nativeResolution: '1280×720',
    referenceVideoUrl: '/assets/aistudio/c2cf4f7db785de2995003fce2e7a1a41_91d1170a.mp4',
    acts: BOESMAN_WAGTAIL_ACTS,
    heroJumpTimes: {
      'bw-act-1': 0.84,
      'bw-act-2': 6.85,
      'bw-act-3': 10.25,
      'bw-act-4': 15.65,
      'bw-act-5': 18.75,
      'bw-act-6': 27.25,
      'bw-act-7': 30.82,
      'bw-act-8': 45.45,
    },
    description:
      '49.08-second 16:9 full-house showcase for the Boesman Toyota Land Cruiser 79 Double Cab built by Absolute Offroad: engineered on the calibrated Wagtail multiscreen engine with aspect-aware Google Drive photo injection across all 8 acts, TOYOTA LC79 / BOESMAN polarity wipe opener, 6-shell BUILT. tunnel, 3×2 LAND CRUISER & 3×3 masonry walls, TOUGH photo-knockout typography, and a center-slit obsidian outro unveiling the crisp white AOR · ABSOLUTE OFFROAD logo.',
  },
  {
    id: 'illuzion-resistance',
    index: '18',
    title: 'Illuzion × Zephyrtone: Resistance',
    tagline: '128 BPM 3-panel triptychs, steel-blue ↔ B&W LUT, 16mm "30" flash & hard-cut type',
    duration: RESISTANCE_DURATION,
    totalFrames: RESISTANCE_TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: '/assets/aistudio/60344bd31ba02add5ee5955e8a77656b_ef0e248a.mp4',
    acts: RESISTANCE_ACTS,
    heroJumpTimes: {
      'res-act-1': 0.65,
      'res-act-2': 4.65,
      'res-act-3': 6.27,
      'res-act-4': 14.55,
      'res-act-5': 16.85,
      'res-act-6': 21.35,
    },
    description:
      'Exact 22.33-second 9:16 frame-verified recreation of the Illuzion Club & Kitchen "RESISTANCE" featuring Zephyrtone promo reel: 35 clean neutral plates dynamically graded through Electric-Ice Steel-Blue → 100% Pure B&W → Midnight Steel-Blue duotone, 6 stacked 3-panel filmstrip triptychs, the 16mm rotated "30" punch-hole double-flash bridge, continuous dashed splice lines & film hairs, hard 1-frame snap typography, persistent double-exposure ILLUZION watermark, and the sole chromatic red (#DF1827) bookmyshow ticket payoff.',
  },
  {
    id: 'boesman-lc79-resistance',
    index: '19',
    title: 'Boesman LC79 × Resistance',
    tagline: '78/156 BPM Stomp Rock · Fast BOESMAN intro, COMING SOON slam & official AOR outro',
    duration: BOESMAN_RESISTANCE_DURATION,
    totalFrames: BOESMAN_RESISTANCE_TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: '/assets/aistudio/60344bd31ba02add5ee5955e8a77656b_ef0e248a.mp4',
    acts: BOESMAN_RESISTANCE_ACTS,
    heroJumpTimes: {
      'br-act-1': 0.95,
      'br-act-2': 4.35,
      'br-act-3': 8.95,
      'br-act-4': 15.1,
      'br-act-5': 21.2,
      'br-act-6': 26.2,
    },
    description:
      'Custom 28.00-second 9:16 full-color commercial for the Boesman Toyota Land Cruiser 79 built by Absolute Offroad, beat-locked to the 78/156 BPM Upbeat Stomp Rock soundtrack: reverse-cymbal swell into a 0.77s BOESMAN stomp impact, Bar 2 italic COMING SOON kinetic slam, breathable 1.54s half-bar showcases & 3-panel triptychs with zero middle text, and a 25.39s final crash into the official Absolute Offroad logo outro.',
  },
  {
    id: 'krugersdorp-painters',
    index: '20',
    title: 'Krugersdorp Painting: Modular Roof',
    tagline: 'Paint-roller intro, PAC ■ NYC modular 4-tile accordion & official KDP outro',
    duration: KDP_DURATION,
    totalFrames: KDP_TOTAL_FRAMES,
    defaultAspect: '16:9',
    nativeResolution: '1280×720',
    referenceVideoUrl: '/assets/aistudio/de4d7767b9025a3d8485571acc282638_3e71f51f.mp4',
    acts: KDP_ACTS,
    heroJumpTimes: {
      'kdp-act-1': 0.85,
      'kdp-act-2': 3.95,
      'kdp-act-3': 6.45,
      'kdp-act-4': 9.45,
      'kdp-act-5': 13.25,
    },
    description:
      '15.00-second 60fps architectural commercial for Krugersdorp Painting (Roof Painting) triple reverse-engineered from the PAC ■ NYC modular identity: opens with a paint-roller curtain wipe rolling archival linen (#EBEADD) across roof charcoal (#14171A), expands the exact cubic-bezier(0.76, 0, 0.16, 1) KDP ■ ROOF portal into full-bleed Highveld roof & airless spray-gun craftsmanship, staggers open the 4-tile asymmetric showcase (hydro-cleaning, roller coat, wet sheen, finished home), and closes into a charcoal studio curtain unveiling the official Krugersdorp Painting logo.',
  },
  {
    id: 'kdp-roof-nuptse',
    index: '21',
    title: 'Krugersdorp Painting: Roof Grid (9:16)',
    tagline: '4-column split grid, Swiss cards, terracotta pillars & checkerboard KDP outro',
    duration: KDP_NUPTSE_DURATION,
    totalFrames: KDP_NUPTSE_TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: '/assets/aistudio/d1dd0fad6df9c22a790f8397339f9a72_7688d15d.mp4',
    acts: KDP_NUPTSE_ACTS,
    heroJumpTimes: {
      'kdpn-act-1': 1.05,
      'kdpn-act-2': 3.35,
      'kdpn-act-3': 5.65,
      'kdpn-act-4': 7.72,
      'kdpn-act-5': 11.1,
      'kdpn-act-6': 12.85,
    },
    description:
      '15.00-second 9:16 vertical commercial for Krugersdorp Painting (Roof Painting) triple reverse-engineered from the North Face Nuptse campaign: strict 4-column × 4-row modular aperture opener, bold grotesque statement cards (SEALED. / PROTECTED. / FOREVER.) over mottled charcoal grain, horizontal center-band punch-ins, terracotta color-block vertical pillars, extreme wet tile sheen macro, 5-wave 4×4 checkerboard deconstruction, and a dual-column official Krugersdorp Painting logo outro.',
  },
  {
    id: 'kdp-roof-arrows',
    index: '22',
    title: 'Krugersdorp Painting: Dual-Arrow Split',
    tagline: '8-ray asterisk morph, opposing corner arrows & morphing roof split-screens',
    duration: KDP_ARROWS_DURATION,
    totalFrames: KDP_ARROWS_TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: '/assets/aistudio/465db2ac687233aaee9bc481f38ec042_720w_5878780d.mp4',
    acts: KDP_ARROWS_ACTS,
    heroJumpTimes: {
      'kdpa-act-1': 1.45,
      'kdpa-act-2': 3.15,
      'kdpa-act-3': 4.75,
      'kdpa-act-4': 6.35,
      'kdpa-act-5': 9.25,
    },
    description:
      '11.00-second 60fps editorial commercial for Krugersdorp Painting (Roof Painting) triple reverse-engineered from the Asterisk / Dual-Arrow Split-Frame reference: opens with an 8-ray white asterisk splitting into opposing diagonal corner arrows (→ ←), alternates polarity on every razor 0px vertical shutter pinch across a hero roof square, weathered-vs-coated before/after split, hydro-wash/airless-spray split, and narrowed portrait pillar before re-fusing into the asterisk and bracketing the official Krugersdorp Painting logo.',
  },
  {
    id: 'coca-cola-zero-caffeine',
    index: '23',
    title: 'Coca-Cola Zero Sugar Zero Caffeine',
    tagline: '15s original obsidian-gold evening spot: 128 BPM tab pop, 0g/0mg split, 3.6× can slam',
    duration: COKE_ZERO_DURATION,
    totalFrames: COKE_ZERO_TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '1080×1920',
    referenceVideoUrl: '',
    acts: COKE_ZERO_ACTS,
    heroJumpTimes: {
      'act-1': 1.48,
      'act-2': 3.1,
      'act-3': 5.2,
      'act-4': 7.55,
      'act-5': 9.65,
      'act-6': 11.65,
      'act-7': 13.75,
    },
    description:
      'Original 15.00-second 60fps commercial built in-house for Coca-Cola Zero Sugar Zero Caffeine around its signature matte-black & metallic champagne-gold evening identity: opens on a 128 BPM midnight stomp ("11:47 PM. / CRAVING COLA? / ZERO BUZZ.") cracking straight into a high-speed pull-tab mist burst, rolls live 0g SUGAR / 0mg CAFFEINE counters inside a dual-arrow 50/50 split, slices macro golden ice across sparkling cola, counter-pans a 3-panel evening triptych, slams 3.6× onto the frosted obsidian-gold hero can, sweeps 7 crimson-gold blades into a 3-pillar proof bento, and closes with a dynamic gold ribbon sign-off.',
  },
  {
    id: 'softwarewow-reel',
    index: '24',
    title: 'SoftwareWOW!: Ordinary Design Reel',
    tagline: 'Mesh gradient opener, 20-card marquee wall, card-fan deck, eye→pill morph & craft window',
    duration: SOFTWAREWOW_DURATION,
    totalFrames: SOFTWAREWOW_TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: SOFTWAREWOW_REFERENCE_URL,
    acts: SOFTWAREWOW_ACTS,
    heroJumpTimes: {
      'sw-act-1': 1.15,
      'sw-act-2': 5.35,
      'sw-act-3': 8.55,
      'sw-act-4': 11.75,
      'sw-act-5': 14.35,
      'sw-act-6': 15.75,
      'sw-act-7': 18.05,
      'sw-act-8': 19.95,
      'sw-act-9': 25.45,
    },
    description:
      '1:1 Trio reverse-engineered 28.97-second 9:16 agency showreel (107.14 BPM, 60fps): opens on a drifting #5F5ACC → #EF8B92 mesh gradient with a dancing 4-point sparkle revealing "Don\'t settle for ordinary design", sweeps seamlessly onto obsidian with a full-bleed 4-row card wall, inward wave extinction, steady 1-card-start rotating deck, beat-drop kinetic "to the / next", dual coral portal circles over "level", watching eye→"quality" pill morph, blooming craft window, and brand sign-off.',
  },
  {
    id: 'cambridge-audio-carousel',
    index: '25',
    title: 'Cambridge Audio: Modular Hi-Fi Carousel',
    tagline: '11-card seamless 1.50s dwell-and-whip editorial & product carousel on pure obsidian',
    duration: CAMBRIDGE_AUDIO_DURATION,
    totalFrames: CAMBRIDGE_AUDIO_TOTAL_FRAMES,
    defaultAspect: '16:9',
    nativeResolution: '720×480',
    referenceVideoUrl: CAMBRIDGE_AUDIO_REFERENCE_URL,
    acts: CAMBRIDGE_AUDIO_ACTS,
    heroJumpTimes: {
      'ca-act-1': 0.15,
      'ca-act-2': 3.15,
      'ca-act-3': 6.15,
      'ca-act-4': 9.15,
      'ca-act-5': 12.15,
    },
    description:
      '1:1 Trio reverse-engineered 16.50-second seamless modular Hi-Fi showcase loop (60fps, 11 cards @ exact 1.50s detents): every 1.50s cycle holds dead-still for 0.48s before launching into a 0.97s cubic-bezier(0.16, 1, 0.3, 1) whip-settle across 11 luxury audio cards — serif obsidian quote plates (#131313), live beat-cut Melomania headphone & vinyl lifestyle portraits, vertical ALVA split-poster, monochrome CAMBRIDGE blur plate, floating Edge A amplifier, giant CXA81 MKII monolith, brushed chassis macro, and spinning overhead Alva TT V2 turntable.',
  },
  {
    id: 'vertical-accordion-index',
    index: '26',
    title: 'Editorial Index: Vertical Depth Accordion',
    tagline: 'Power-of-2 vertical accordion stack (400→200→100px), gap-revealed titles & stop-motion reel',
    duration: VERTICAL_INDEX_DURATION,
    totalFrames: VERTICAL_INDEX_TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: VERTICAL_INDEX_REFERENCE_URL,
    acts: VERTICAL_INDEX_ACTS,
    heroJumpTimes: {
      'vi-act-1': 0.48,
      'vi-act-2': 2.25,
      'vi-act-3': 4.05,
      'vi-act-4': 5.85,
      'vi-act-5': 7.65,
    },
    description:
      '1:1 Trio reverse-engineered 18.00-second 9:16 vertical portfolio index (2 seamless 9.00s cycles of 5 projects @ exact 1.80s asymmetric whip-settle detents): 5 stacked 400px-wide cards scale dynamically by power-of-2 depth (400 → 200 → 100px) with constant 54px hairline/micro-label gaps. Giant behind-card center titles peek out along the black side margins (Lu…eo, Hu…on, Ri…ply, Vis…tric, JID…ker) and flash cleanly in full through the 54px parting gap during every vertical surge, featuring Lummi silhouette, 3D Hunter® Icon hub, 6.7fps Rico® Supply stop-motion archive, Visual Electric portrait, and levitating isometric JIDU hardware.',
  },
  {
    id: 'generalcondition-exhibition',
    index: '27',
    title: 'General Condition: Spatial Exhibition Reel',
    tagline: '3-plane Z-depth collage drift, 7-card horizontal exhibition whips & reverse fan-out',
    duration: GENERAL_CONDITION_DURATION,
    totalFrames: GENERAL_CONDITION_TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '640×1136',
    referenceVideoUrl: GENERAL_CONDITION_REFERENCE_URL,
    acts: GENERAL_CONDITION_ACTS,
    heroJumpTimes: {
      'gc-act-1': 0.55,
      'gc-act-2': 2.05,
      'gc-act-3': 5.15,
      'gc-act-4': 9.25,
    },
    description:
      '1:1 Trio reverse-engineered 10.00-second 9:16 dark monochrome spatial showcase (60fps, 84 BPM ambient trap): opens on a 3-plane Z-depth scattered portfolio cloud drifting downward in parallax, pulls the etched kangaroo poster into center before converging seamlessly into a locked 73%-tall horizontal exhibition strip, launches two high-speed whip-glides across 7 bespoke brand plates (plinth tote, diagonal wordmark ribbon, dual kangaroo/elephant iPhones, overhead "Invoice" & crimson envelope flatlay, LED footprint lightbox, "W—ORK 40+" poster, and concrete stairs tote), and concludes with a reverse Z-depth collage fan-out into a dead-still architectural hold.',
  },
  {
    id: 'kdp-clean-seal-paint',
    index: '28',
    title: 'Krugersdorp Painting: We Clean, We Seal, We Paint',
    tagline: 'Fluid 26.2s 9:16 commercial: curved search launch, dimensional slits, parallax 3×3 & KDP outro',
    duration: CLEAN_SEAL_DURATION,
    totalFrames: CLEAN_SEAL_TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: '',
    acts: KDP_CLEAN_SEAL_ACTS,
    heroJumpTimes: {
      'cs-lead': 6.02,
      'cs-clean': 10.52,
      'cs-seal': 14.18,
      'cs-paint': 17.52,
      'cs-nine': 20.65,
      'cs-outro': 24.75,
    },
    description:
      'Re-engineered 26.20-second 60fps 9:16 fluid commercial for Krugersdorp Painting built on overlapped momentum, quartic/quintic speed curves, and bridged ambient audio: architectural roof gable mark, humanized "Krugersdorp Painting" typing with continuous brand-blue (#2563EB) glow flowing into an orbiting spring pill, Bezier-arcing search click launching a momentum-linked 180° spin→expand roof reveal, seamless dimensional slits with depth shadows & breathing photos ("We clean" / "We seal" / "We paint"), overlapped 3×3 floating-window parallax fan-out with reverse-stagger merge, C1-continuous unfold into #050608, and the official KDP roller logo + phone-readable contact lockup.',
  },
  {
    id: 'power-of-light',
    index: '29',
    title: 'Power of Light: Chromatic Slit & Orb',
    tagline: 'R=187px master circle, RGB-dispersed volumetric cones, luma-matted type & horizon bloom',
    duration: POWER_OF_LIGHT_DURATION,
    totalFrames: POWER_OF_LIGHT_TOTAL_FRAMES,
    defaultAspect: '1:1',
    nativeResolution: '720×720',
    referenceVideoUrl: POWER_OF_LIGHT_REFERENCE_URL,
    acts: POWER_OF_LIGHT_ACTS,
    heroJumpTimes: {
      'pol-act-1': 3.15,
      'pol-act-2': 5.83,
      'pol-act-3': 7.5,
      'pol-act-4': 10.67,
      'pol-act-5': 13.17,
      'pol-act-6': 16.5,
      'pol-act-7': 18.67,
    },
    description:
      '1:1 frame-accurate 20.00-second recreation of the "Light is doing more work than you think" no-plugins After Effects study: unified R=187px master circle governing orbital trim-paths, inscribed 45° glass-lit diamond, additive 3-channel RGB-dispersed volumetric aperture cones with automatic polarity inversion, true beam-luminance text reveals ("This is the power", "of light", "revealing details"), rotating cobalt-cyan-amber orb ("in motion"), monochrome upward stage trapezoid & anamorphic horizon bloom ("neuronfx.com"), apex-pinned laser pivot, and monochrome shutter finale ("start creating").',
  },
  {
    id: 'any-case-orbit',
    index: '30',
    title: 'Any Case / Any Need: 3D Obsidian Ring',
    tagline: '60fps seamless 4.82s loop: rotating dual-lobe obsidian tiles, 3D occlusion yaw & liquid-silver arrow',
    duration: ANY_CASE_DURATION,
    totalFrames: ANY_CASE_TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: ANY_CASE_REFERENCE_URL,
    acts: ANY_CASE_ACTS,
    heroJumpTimes: {
      'ac-act-1': 0.28,
      'ac-act-2': 0.78,
      'ac-act-3': 1.52,
      'ac-act-4': 2.35,
      'ac-act-5': 3.22,
      'ac-act-6': 4.05,
      'ac-act-7': 4.42,
    },
    description:
      '1:1 Trio reverse-engineered 4.82-second (289 frames @ 60fps) seamless 9:16 vertical motion loop: expanding electric-indigo portal torus launching 6 jet-black obsidian squircles with orbiting dual-lobe cobalt/magenta-white and amber-gold/ice-lilac rim shaders, hidden 7.5× blurred background ghost text, 3D Y-axis carousel flip with true Z-depth occlusion (Eye & Flower passing cleanly across center to mask the "Any case" → "Any Need" swap), 12 bespoke animated multi-stop gradient icons, radial exit isolating the "..." tile, multi-stage blue→indigo→violet aura charge, and 1-frame snap into a 3D bevelled liquid-silver ↑ arrow.',
  },
  {
    id: 'rico-showcase-08',
    index: '31',
    title: 'Rico® Showcase 08: Swiss Portfolio Grid',
    tagline: '4:5 Swiss matte wall, 2.45× glyph zoom (Ä→A.→Û), 3D porcelain hand, Outter AI globe & GROW pan',
    duration: RICO_SHOWCASE_DURATION,
    totalFrames: RICO_SHOWCASE_TOTAL_FRAMES,
    defaultAspect: '4:5',
    nativeResolution: '720×900',
    referenceVideoUrl: RICO_SHOWCASE_REFERENCE_URL,
    acts: RICO_SHOWCASE_ACTS,
    heroJumpTimes: {
      'rs-act-1': 0.95,
      'rs-act-2': 2.65,
      'rs-act-3': 4.1,
      'rs-act-4': 5.65,
      'rs-act-5': 7.15,
      'rs-act-6': 8.85,
    },
    description:
      '1:1 Trio reverse-engineered 10.00-second (600 frames @ 60fps) seamless 4:5 Swiss editorial portfolio showcase: opens on a 3-row gallery grid floating over giant behind-card "SHOWCASE 08" on #E2E2E2 matte with 4-corner RICO / JITTER · VIDEO · TEMPLATE micro-chrome, punches 2.45× into the pure-white stop-motion diacritic glyph card (Ä → A.), slides in a sculptural 3D porcelain hand with a floating pastel-green "Hello! 17:47" chat bubble that drifts left to uncover "CASE 08", whip-swaps to the Klein-blue "Outter AI" checkerboard wireframe globe poster (13.01.2025) and fiery scarlet "I WANT TO ___ JAKE PAUL" kinetic boxing poster, pulls cleanly back to the 3-row wall ("Û"), and glides horizontally across Editorial Spread #2 (GROW×4, cornrow portrait, crimson-LED Porsche rear, bald turtleneck portrait & giant S plate).',
  },
  {
    id: 'atc-signs-showcase',
    index: '32',
    title: 'Alberton Tyre Clinic: 6 Signs To Visit Us',
    tagline: 'Almost-black #0B0B0D Swiss 4:5 grid: 6 rounded tyre cards, clean below-image headings & clinic CTA',
    duration: ATC_SIGNS_DURATION,
    totalFrames: ATC_SIGNS_TOTAL_FRAMES,
    defaultAspect: '4:5',
    nativeResolution: '720×900',
    referenceVideoUrl: RICO_SHOWCASE_REFERENCE_URL,
    acts: ATC_SIGNS_ACTS,
    heroJumpTimes: {
      'atc-act-1': 1.45,
      'atc-act-2': 2.85,
      'atc-act-3': 6.1,
      'atc-act-4': 9.35,
      'atc-act-5': 12.65,
    },
    description:
      '15.00-second (900 frames @ 60fps) native 4:5 dark-studio commercial for Alberton Tyre Clinic inspired by the Rico® Showcase 08 motion craft: set on solid almost-black (#0B0B0D) with balanced framing and no wasted voids, opens on a tight 3×2 grid of all 6 unique rounded-corner tyre photos (no center card), converges all 6 cards together to form the bold "6 SIGNS TO VISIT US" card, whip-slides unobstructed through all 6 large 548px rounded tyre photos with crisp numbered headings seated directly below each image, and resolves onto the crisp white Alberton Tyre Clinic visit & contact card before fanning seamlessly back out to the 6-card grid.',
  },
  {
    id: 'efs-xtreme-studio',
    index: '33',
    title: 'EFS X-Treme: Obsidian Studio Shock Reveal',
    tagline: '9:16 pitch-black chiaroscuro commercial: sweeping rim lights, twin macro fly-in & isolated logo blackout',
    duration: EFS_XTREME_DURATION,
    totalFrames: EFS_XTREME_TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: EFS_XTREME_REFERENCE_URL,
    acts: EFS_XTREME_ACTS,
    heroJumpTimes: {
      'efs-act-1': 0.95,
      'efs-act-2': 3.55,
      'efs-act-3': 5.45,
      'efs-act-4': 7.45,
      'efs-act-5': 9.85,
    },
    description:
      '1:1 forensic reverse-engineered 11.23-second (674 frames @ 60fps) native 9:16 obsidian dark-studio commercial built around the real EFS X-Treme shock absorber cutout: opens on an upright hero shock centered cleanly in pitch-black void with a sweeping cylindrical softbox strip light, sweeps two massive anti-parallel macro shocks in from outer edges into a co-rotating clockwise diagonal glide (0° → +14.5°), hard-cuts at 4.63s to floating twin shocks drifting through +9° → +20.5°, hard-cuts at 6.30s to an upright macro push-in locked on the EFS X-Treme decal with a left-to-right light sweep, and extinguishes studio lights to pure #000000 void leaving the illuminated EFS / X-TREME signature glowing stark and clean.',
  },
  {
    id: 'aor-logo-reveal',
    index: '34',
    title: 'Absolute Offroad (AOR): Kinetic Monogram Reveal',
    tagline: 'Minimalist 5.07s 9:16 brand sting: symmetric stroke dance, center-outward A|O|R unfold & clean reverse loop',
    duration: AOR_LOGO_DURATION,
    totalFrames: AOR_LOGO_TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: AOR_LOGO_REFERENCE_URL,
    acts: AOR_LOGO_ACTS,
    heroJumpTimes: {
      'aor-act-1': 0.48,
      'aor-act-2': 1.38,
      'aor-act-3': 2.65,
      'aor-act-4': 4.48,
    },
    description:
      '1:1 forensic reverse-engineered 5.07-second (304 frames @ 60fps) native 9:16 minimalist kinetic logo reveal adapted for Absolute Offroad (AOR) using the authentic 1812×744 RGBA vector cutout: opens with opposing 180°-symmetric bold strokes folding through geometric chevrons and parallel slashes into a dead-center twin diagonal seed, unfolds the real A wing, O ring, and R wing outward along their exact bevel channels alongside a center-outward letter ripple on ABSOLUTE OFFROAD, holds razor-sharp for 2.48s, and collapses symmetrically back to pure white for a seamless loop (with 1-click Dark Mode invert).',
  },
  {
    id: 'metal-cards-3d',
    index: '35',
    title: 'Khalas Card Holders: Founders · Crew · Black Card',
    tagline: '30.75s 106-BPM Trap commercial: Pre-Drop Intro, 3D PBR Showcase, 3 Beat-Locked Card Spotlights & Final Slam Outro',
    duration: METAL_CARDS_DURATION,
    totalFrames: METAL_CARDS_TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: METAL_CARDS_REFERENCE_URL,
    acts: METAL_CARDS_ACTS,
    heroJumpTimes: {
      'mc-act-0': 1.35,
      'mc-act-1': 3.55,
      'mc-act-2': 4.95,
      'mc-act-3': 6.95,
      'mc-act-4': 10.15,
      'mc-act-5': 13.45,
      'mc-act-6': 18.0,
      'mc-act-7': 22.55,
      'mc-act-8': 28.2,
    },
    description:
      'High-energy 30.75-second (1,845 frames @ 60fps) mobile-first 9:16 commercial for Khalas Card Holders cut directly to the 15.85s–46.60s peak drop & climax of the uploaded 106-BPM trap track: rides the 1-bar pre-drop build into the 18.11s brass/808 drop for the 3D WebGL metallic showcase, slams each card solo on exact 2-bar downbeats — Crew (Free), Founders (R499), and Black Card (R299/yr on the monster Bar 17 climax) — and resolves on the track\'s real 45.28s final slam.',
  },
  {
    id: 'variant-wheel-3d',
    index: '36',
    title: 'Fuel Off-Road COVERT D694: Studio Canyon 3D Intro',
    tagline: '6.70s 9:16 standalone 3D wheel intro: Photogrammetric Fuel Covert D694 Matte Black with mirrored canyon rims & depth-occluded typography',
    duration: VARIANT_WHEEL_DURATION,
    totalFrames: VARIANT_WHEEL_TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: VARIANT_WHEEL_REFERENCE_URL,
    acts: VARIANT_WHEEL_ACTS,
    heroJumpTimes: {
      'vw-act-1': 3.5,
    },
    description:
      'Focused 6.70-second (402 frames @ 60fps) standalone 9:16 3D intro built exclusively around the real Fuel Off-Road Covert D694 Matte Black wheel: opens in a crisp bright white studio canyon framed top & bottom by giant mirrored slowly rotating 3D Covert rims as the center hero wheel pushes forward (26% → 70% width), sweeping smoothly from right-3/4 deep-dish barrel (+68°) through dead-on straight front (3.50s) to aggressive left-3/4 (-48°) across depth-occluded FUEL COVERT // D694 typography. Preserves every authentic detail — 20 scalloped beadlock pockets, 22 physical 3D matte-black hex bolts, 12 & 6 o\'clock FUEL ring debossing, 10 volumetric deep-concave split-Y spokes with 2:30 FUEL debossing, 6 gleaming 3D chrome lug nuts, protruding silver F-shield center cap, and chrome valve stem.',
  },
  {
    id: 'fuel-covert-editorial',
    index: '37',
    title: 'Fuel Off-Road COVERT D694: Editorial Mag Drop + Macro Half-Moon',
    tagline: '13.50s 9:16 real-photo poster & macro detail video: Left mag top-drop, Right mag bottom-rise → seamless full-height Half-Moon zoom & slow spin',
    duration: FUEL_COVERT_DURATION,
    totalFrames: FUEL_COVERT_TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: FUEL_COVERT_POSTER_REF_URL,
    acts: FUEL_COVERT_ACTS,
    heroJumpTimes: {
      'fc-act-1': 0.55,
      'fc-act-2': 1.65,
      'fc-act-3': 4.0,
      'fc-act-4': 6.45,
      'fc-act-5': 9.6,
    },
    description:
      'Pure-photography 13.50-second (810 frames @ 60fps) two-scene editorial automotive motion poster built from your real Fuel Off-Road COVERT D694 Matte Black photos + a pixel-exact 1024×1024 straight-front HD master (zero CGI): Scene 1 reveals the giant rotated D694 spine, drops the left 3/4 deep-dish mag from the top with dynamic contact shadow, and rises the right straight-front mag from the bottom; at 5.65s the left mag drops cleanly off the bottom while the right mag NEVER leaves—zooming smoothly until its outer beadlock ring touches both top and bottom of the frame with half the wheel off the right edge (full Half-Moon), slowly spinning so every pocket, hex bolt, debossed FUEL logo, lug nut, and valve stem shines in razor-sharp macro.',
  },
  {
    id: 'aline-destiny-showcase',
    index: '38',
    title: 'Team A-Line DESTINY (BKMF): Ink · Alloy · Street',
    tagline: '14.50s 9:16 Intro + 3 Main Scenes (Outro open): Obsidian blueprint intro → Ink-to-Alloy laser morph → Swiss spec wall & X-ray pulse → Fitted street stance reveal',
    duration: ALINE_DESTINY_DURATION,
    totalFrames: ALINE_DESTINY_TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: ALINE_DESTINY_REF_POSTER_URL,
    acts: ALINE_DESTINY_ACTS,
    heroJumpTimes: {
      'ad-act-1': 1.65,
      'ad-act-2': 4.42,
      'ad-act-3': 8.55,
      'ad-act-4': 12.6,
    },
    description:
      '14.50-second (870 frames @ 60fps) editorial automotive commercial for the Team A-Line DESTINY in Black Machine Face (BKMF), built strictly with an Intro + 3 Main Scenes (leaving the outro open for you): opens with a dark obsidian spec sheet where the 2K white-ink drawing rises from shadow; wipes into gallery white where a 24° diamond-cut laser beam transforms the pixel-aligned ink illustration live into the real 2K BKMF photo; locks into a Swiss brutalist DESTINY // BKMF parallax wall with mirrored bottom echo rim and radial ink X-ray pulse; and bursts via a hub-anchored radial aperture match-cut directly onto the real low-angle street photograph of the Destiny BKMF fitted on the slammed black Golf.',
  },
  {
    id: 'orbital-collapse-loop',
    index: '39',
    title: 'Orbital Collapse: Gravity Supernova Loop',
    tagline: '8.67s 9:16 exact seamless loop recreation: Final satellite plunge → 1.14s critical-mass hold → 158-particle supernova starburst → real N-body gravity accretion with shutter capsule blur',
    duration: ORBITAL_COLLAPSE_DURATION,
    totalFrames: ORBITAL_COLLAPSE_TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: ORBITAL_COLLAPSE_REFERENCE_URL,
    acts: ORBITAL_COLLAPSE_ACTS,
    heroJumpTimes: {
      'oc-act-1': 1.95,
      'oc-act-2': 2.74,
      'oc-act-3': 4.45,
      'oc-act-4': 6.15,
    },
    description:
      'Forensically reverse-engineered 8.67-second (520 frames @ 60fps) seamless loop recreating the exact first-cycle physics of the uploaded monochrome gravity video in razor-sharp HD with zero pixelation: opens with the lone straggler moon plunging into the velvety lunar orb at 1.54s, holding complete critical mass at (0.54, 0.39) until the exact 2.68s supernova detonation into 158 radial shutter-blurred rays across the square arena (y ∈ [9%, 75%]), pulling back together via real 2D Newtonian N-body gravity with high-velocity binary capsule motion blur and orbiting moon sweeps before handoff back to frame 001.',
  },
  {
    id: 'hella-antares-showcase',
    index: '40',
    title: 'HELLA ANTARES 9": Silk Particles · Ignition · 800m+',
    tagline: '14.00s 9:16 Intro + 3 Main Scenes: 52k WebGL silk particle-to-product morph → Cover off & 52-LED ignition → 3/4 optics & heatsink → Twin pair 800m+ beam punch',
    duration: HELLA_ANTARES_DURATION,
    totalFrames: HELLA_ANTARES_TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: '',
    acts: HELLA_ANTARES_ACTS,
    heroJumpTimes: {
      'ha-act-1': 2.05,
      'ha-act-2': 5.85,
      'ha-act-3': 8.65,
      'ha-act-4': 12.15,
    },
    description:
      '14.00-second (840 frames @ 60fps) 9:16 vertical product commercial for the HELLA Antares 9-Inch LED Spotlight powered by a 51,984-point WebGL 3-in-1 Silk Particle-to-Product Intro: opens with oblique depth-occluded liquid-chalk terrain waves, swings into a spinning silk torus ring with a traveling C-arc dissolve sweep, elastically crystallizes pixel-for-pixel onto the real Antares silhouette (^ chevron, HELLA badge, twin glass lenses & U-bracket), and wipes into the HD covered lamp via a radial optical ignition wave before lifting the cover to ignite all 52 LEDs, turning through 3/4 optics & die-cast heatsink, and firing dual 800m+ night beams.',
  },
  {
    id: 'stickman-walk-loop',
    index: '41',
    title: 'Hand-Drawn Stickman: 5-Pose Walk Cycle',
    tagline: '12.00s 9:16 1:1 forensic recreation: Strict 10fps (on 3s) 5-cel cartoon walk with boxy fists, hollow D-shoes & 2.00s clipped pebble/dash ground loop',
    duration: STICKMAN_WALK_DURATION,
    totalFrames: STICKMAN_WALK_TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '576×1024',
    referenceVideoUrl: STICKMAN_WALK_REFERENCE_URL,
    acts: STICKMAN_WALK_ACTS,
    heroJumpTimes: {
      'swl-act-1': 0.0,
      'swl-act-2': 3.1,
      'swl-act-3': 6.3,
      'swl-act-4': 9.4,
    },
    description:
      'Forensically reverse-engineered 12.00-second (720 frames @ 60fps) infinite-resolution vector recreation of the uploaded hand-drawn white-on-black stickman walk loop (music ignored): reproduces all 5 hand-inked animation cels held strictly on 3s (10.00 fps / 0.100s per pose = 120 BPM stride) — Contact with jaunty scooped arm & heel-strike oval shoe, lowest-head Down recoil with 90° rear kickback, Rising Pass, tallest Peak Pass, and hovering Reach — complete with sketchy overlapped head circle, boxy mitten fists, hollow flat-bottomed D-shoes, and the exact floating white horizon bar (y = 55.08%, x ∈ [23.4%, 76.4%]) with its alternating 6px pebble & 20px road dash marching left at 19.2px per step in a seamless 2.00s cycle.',
  },
  {
    id: 'sa-stickman-briefing',
    index: '42',
    title: 'SA Daily Briefing: 10s Stickman News Prototype',
    tagline: '10.00s 9:16 interactive TikTok pilot: 10fps multi-character chalk scenes (Parliament & AGOA → Commission Intercept → R9.5B Boulder & Metro Centre) with live editable script & voiceover upload',
    duration: SA_BRIEFING_DURATION,
    totalFrames: SA_BRIEFING_TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '576×1024',
    referenceVideoUrl: '',
    acts: SA_BRIEFING_ACTS,
    heroJumpTimes: {
      'sab-act-1': 1.85,
      'sab-act-2': 4.65,
      'sab-act-3': 7.45,
    },
    description:
      'Interactive 10.00-second (600 frames @ 60fps) TikTok prototype adapting the 10fps hand-drawn white-chalk-on-black stickman style into a repeatable South African news, politics & history briefing format: Beat 1 opens with the walking host panning into a National Assembly podium (tie, mic, seated MPs & sliding JAN 1 AGOA cargo crate); Beat 2 animates a 3-character Pretoria commission sprint, mid-frame intercept burst, and SECURITY TIGHTENED padlock snap; Beat 3 contrasts a briefcase-carrying mayor against a giant R9.5B chalk boulder before sliding to a fire-hit Metro Centre sketch with 3,000 staff marching back in. Supports live editable captions, character tags, subtext numbers, procedural chalk SFX, and custom voiceover upload.',
  },
  {
    id: 'hello-flip-stack',
    index: '43',
    title: '3D Kinetic Type: Flipping HELLO Prism Stack',
    tagline: '6.00s 9:16 Three.js 3-bar alternating Black/White square prisms with 1px edges, cascading stagger & 12× speed-ramp burst',
    duration: HELLO_FLIP_DURATION,
    totalFrames: HELLO_FLIP_TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: HELLO_FLIP_REFERENCE_URL,
    acts: HELLO_FLIP_ACTS,
    heroJumpTimes: {
      'hf-act-1': 0.25,
      'hf-act-2': 1.23,
      'hf-act-3': 2.55,
    },
    description:
      'Forensically reverse-engineered 6.00-second (2 × 3.00s seamless cycles @ 60fps) Three.js WebGL recreation of the stacked 3D HELLO flip-sign: 3 horizontal square-section prisms (72% width × 39.5% height) with alternating pure Black/White/Black polarity, crisp 1px wireframe edge rules, cascading Bottom→Middle→Top rotational stagger, and an exact integrated S-curve velocity burst surging 12× at t = 1.23s before settling smoothly back into slow cruise.',
  },
  {
    id: 'coming-soon-stretch',
    index: '44',
    title: 'Variable Kinetic Type: COMING SOON Stretch',
    tagline: '4.00s 1:1 zero-sum parametric vector stretch: stadium O ↔ solid-slab I (top) & O1 ↔ narrow O2 + thick-stem N (bottom)',
    duration: COMING_STRETCH_DURATION,
    totalFrames: COMING_STRETCH_TOTAL_FRAMES,
    defaultAspect: '1:1',
    nativeResolution: '720×720',
    referenceVideoUrl: COMING_STRETCH_REFERENCE_URL,
    acts: COMING_STRETCH_ACTS,
    heroJumpTimes: {
      'cs-act-1': 0.2,
      'cs-act-2': 1.15,
      'cs-act-3': 1.72,
    },
    description:
      'Forensically reverse-engineered 4.00-second (2 × 2.00s seamless cycles @ 60fps) parametric vector recreation of the COMING SOON variable-width stretch: exact 0.40s dead-still holds alternating with 0.58s hydraulic S-curve snaps while locking both lines to 80.0% width (zero outer edge movement). Uses custom constant-stroke-weight stadium capsule paths (zero arc distortion), solid white slab expansion on I, and compressed O2 + +40px thick left-stem N expansion.',
  },
  {
    id: 'coming-soon-ribbons',
    index: '45',
    title: '3D Kinetic Ribbons: Intersecting COMING SOON',
    tagline: '4.50s 1:1 Three.js dual ±31° tilted cylinders: solid white front arcs, hollow outline back (Ring A) & solid grey back (Ring B)',
    duration: COMING_RIBBONS_DURATION,
    totalFrames: COMING_RIBBONS_TOTAL_FRAMES,
    defaultAspect: '1:1',
    nativeResolution: '720×720',
    referenceVideoUrl: COMING_RIBBONS_REFERENCE_URL,
    acts: COMING_RIBBONS_ACTS,
    heroJumpTimes: {
      'cr-act-1': 0.5,
      'cr-act-2': 2.0,
      'cr-act-3': 3.6,
    },
    description:
      'Forensically reverse-engineered 4.50-second (270 frames @ 60fps) Three.js WebGL recreation of the dual intersecting COMING SOON 3D text ribbons: two co-centered open cylinders tilted ±31° roll and +14.5° pitch rotating at exact constant linear velocity (120° per 4.50s matching 3× circumferential repeats seamlessly). Ring A renders solid pure-white front with hollow stroked-outline back; Ring B renders solid white front with muted grey back and true alpha-tested 3D Z-buffer X-occlusion.',
  },
  {
    id: 'maxxis-razr-ribbon',
    index: '46',
    title: 'Maxxis RAZR AT811: 3D Through-Tyre Ribbon',
    tagline: '4.50s 1:1 Three.js single MAXXIS RAZR AT811 ribbon looping straight through the transparent tyre bore & across the front tread',
    duration: MAXXIS_RIBBON_DURATION,
    totalFrames: Math.round(MAXXIS_RIBBON_DURATION * 60),
    defaultAspect: '1:1',
    nativeResolution: '1080×1080',
    referenceVideoUrl: '',
    acts: MAXXIS_RIBBON_ACTS,
    heroJumpTimes: {
      'front-sweep': 0.6,
      'bore-return': 2.8,
    },
    description:
      'Custom 4.50-second seamless 3D product kinetic showcase featuring the cleaned Maxxis RAZR AT811 tyre (studio background, floor shadow, and center bore cleanly removed) interlocked with a single continuous all-caps MAXXIS RAZR AT811 3D text cylinder. Uses a true 3-layer composite (BackSide hollow-outline/grey ribbon visible through the open center bore → transparent tyre cutout with live tread-clipped ribbon contact shadow → razor-sharp FrontSide pure white ribbon sweeping across the front tread blocks).',
  },
  {
    id: 'royal-black-mile',
    index: '47',
    title: 'Royal Black Royal Mile: 15s Kinetic Ad',
    tagline: '15.00s 9:16 pure monochrome kinetic typography + full-bleed edge-to-edge photography (bar-wipe Hero → Macro, monumental stairstep slot-roll & wet action roll)',
    duration: ROYAL_MILE_DURATION,
    totalFrames: ROYAL_MILE_TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '1080×1920',
    referenceVideoUrl: '',
    acts: ROYAL_MILE_ACTS,
    heroJumpTimes: {
      'rm-act-1': 0.80,
      'rm-act-2': 3.55,
      'rm-act-3': 8.05,
      'rm-act-4': 10.60,
      'rm-act-5': 14.30,
    },
    description:
      'Original 15.00-second (900 frames @ 60fps) monochrome editorial commercial for the Royal Black Royal Mile summer touring tyre: opens with an oversized 2-line re-centering blurred typewriter hook, sweeps a full-height vertical bar directly across full-bleed Plate 01 (Hero 3/4 Tyre) into Plate 02 (4-Groove Wet Tread Macro), punches into a monumental 4-row staggered Swiss slot-roll, cuts to full-bleed Plate 03 (Wet Road Action) behind a bold vertical suffix roll, and closes with a pure condensed ROYAL BLACK · ROYAL MILE typographic sign-off.',
  },
  {
    id: 'royal-mile-spec-reel',
    index: '48',
    title: 'Royal Black Royal Mile: 10s Spec Reel',
    tagline: '10.00s 9:16 reverse-engineered studio reel with real hollow Royal Black PNG cutouts, sticker pop, 4× cyan aquaplaning arrows & HUD specs',
    duration: ROYAL_SPEC_DURATION,
    totalFrames: ROYAL_SPEC_TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: ROYAL_SPEC_REFERENCE_URL,
    acts: ROYAL_SPEC_ACTS,
    heroJumpTimes: {
      'rs-act-1': 0.75,
      'rs-act-2': 3.35,
      'rs-act-3': 4.90,
      'rs-act-4': 7.20,
      'rs-act-5': 9.10,
    },
    description:
      'Frame-accurate 10.00-second (600 frames @ 60fps) recreation of the Royal Black Royal Mile automotive technical spec reel built with 3 authentic hollow transparent PNG studio angles matched directly to the real Royal Black Royal Mile tyre (zero alloy mag rim, clean matte ribbed inner carcass, authentic ROYAL ◉ BLACK emblem & 4-groove asymmetric tread): white die-cut sticker hero pop & Touring Tyre slide, dead-front 4× electric-cyan water-evacuation groove streams locked pixel-for-pixel onto all 4 real grooves, macro whip-pan with 5-frequency variable pitch damped acoustic waveform, centered dual-sided engineering breakdown (Belt Sheet, Even Wear, Fuel D, Speed T-W, Rim 12"-16"), and hollow left-3/4 hero lockup.',
  },
  {
    id: 'fit-one-five-kinetic',
    index: '49',
    title: 'Fit One Five: Nashville Kinetic Opener',
    tagline: '16.00s 16:9 high-contrast monochrome kinetic typography with custom -11.5° geometric italic vector font, 8-strip zip-converge, 12.5Hz 3×3 strobe grid & rough ink-blob cut',
    duration: FIT15_DURATION,
    totalFrames: FIT15_TOTAL_FRAMES,
    defaultAspect: '16:9',
    nativeResolution: '1280×720',
    referenceVideoUrl: FIT15_REFERENCE_URL,
    acts: FIT15_ACTS,
    heroJumpTimes: {
      'f15-act-1': 0.55,
      'f15-act-2': 5.08,
      'f15-act-3': 6.75,
      'f15-act-4': 10.22,
      'f15-act-5': 14.40,
    },
    description:
      'Frame-accurate 16.00-second (960 frames @ 60fps, 1280×720 16:9) reverse-engineered recreation of the Fit One Five Nashville kinetic typography promo built with a custom-drawn -11.5° geometric block-italic polygon typeface (3-bar stencil E, sharp square O/D/0, cut-bevel V): 8-strip horizontal raster zip-converge into NASHVILLE & WE’RE COMING with expanding outline echoes and jumping × marks, OPENING → 2020 escalating into an exact 12.5Hz B/W polarity strobe and 3×3 tiled strobe matrix, vertical shutter-blur FIT drop into solid-grey ONE ghosts and scrolling 8-row FIVE outline column, monumental 7-row COMMUNITY/DRIVEN outline stacks over 16mm film dust interrupted by a rough white hand-painted ink-blob stutter cut into FITNESS, counter-scrolling marquee bars, 8-strip URL zip, and the condensed FIT1FIVE logo housing the Tennessee Tri-Star emblem.',
  },
  {
    id: 'coke-bottle-splash',
    index: '50',
    title: 'Coca-Cola: Contour Bottle Liquid Morph',
    tagline: '5.03s 16:9 flat-vector liquid reveal: contour bottle slide & inertia lean, crown-cap pop & carbonated geyser, 3-wave cola flood, two-tone Spencerian script write-on & Dynamic Ribbon sweep',
    duration: COKE_BOTTLE_DURATION,
    totalFrames: COKE_BOTTLE_FRAMES,
    defaultAspect: '16:9',
    nativeResolution: '1280×720',
    referenceVideoUrl: '/assets/aistudio/580e0f479b2feec48899028baeaa46ac_d030abca.mp4',
    acts: COKE_BOTTLE_ACTS,
    heroJumpTimes: {
      'cb-act-1': 0.55,
      'cb-act-2': 1.48,
      'cb-act-3': 1.94,
      'cb-act-4': 2.55,
      'cb-act-5': 3.35,
    },
    description:
      'Frame-accurate 5.033-second (302 frames @ 60fps, 1280×720 16:9) reverse-engineered recreation of the iconic flat-vector Coca-Cola Contour Bottle liquid logo animation: red contour silhouette glides in from left with +3.1° deceleration inertia lean before rocking upright, hops -12px as the crown cap pops off to unleash a flared dark-cola (#650012) carbonated geyser pinching into flying splash droplets, cascades through 3 full-bleed top-down liquid waves (#650012 → #A20624 → #E70001), writes on the exact 13-loop vectorized Spencerian Coca-Cola script with a dark-wine calligraphic lead-in trail chasing 0.13s ahead of pure white ink, and sweeps the dual-tone burgundy-to-white Dynamic Ribbon across the full viewport into a crisp 1.50s brand lockup.',
  },
  {
    id: 'coke-noir-heist',
    index: '51',
    title: 'Coca-Cola Zero Sugar: Real Magic Noir Heist',
    tagline: '12.75s 9:16 3-color noir cel animation: vault doors, spy boot-dolly, 9-ray sunburst can, zipper gremlin slap, bottle-cap padlock & plot-twist reveal',
    duration: COKE_NOIR_DURATION,
    totalFrames: COKE_NOIR_TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: COKE_NOIR_REFERENCE_URL,
    acts: COKE_NOIR_ACTS,
    heroJumpTimes: {
      'cn-act-1': 0.35,
      'cn-act-2': 1.65,
      'cn-act-3': 4.15,
      'cn-act-4': 6.08,
      'cn-act-5': 8.28,
      'cn-act-6': 10.75,
      'cn-act-7': 11.85,
    },
    description:
      'Frame-accurate 12.75-second (765 frames @ 60fps / 306 native @ 24fps, 720×1280 9:16) 3-color risograph noir cel-animation recreation: hand-drawn red-line REAL MAGIC™ door swipe, twin blast vault doors parting over wireframe bottling vats and 4 red foreground bottles, rapid zoom into a white-trenchcoat fedora spy, spaghetti-western low-angle dolly between her red boots toward a glowing can, 9-beam crimson sunburst & heavenly choir push-in with fizzy sparkles, spotlight suitcase slam, diagonal jagged zipper peeking sneaky eyes & toothy grin before a giant 5-fingered red hand slaps the lens, 3-cut heavy iron chain whip montage, twin hands snapping a serrated 21-tooth bottle-cap padlock shut, proud triumph panning right into the hilarious unlocked second-can plot twist, and the crisp pitch-black Best Coke Ever? / #TakeATaste endcard.',
  },
  {
    id: 'theatre-droste-loop',
    index: '52',
    title: 'Théâtre des Champs-Élysées: Art-Deco Droste Loop',
    tagline: '11.67s 4:5 Malika Favre-style 5-ink infinite Droste zoom: opera glasses lower & blink → diagonal shadow wipe → theatre window pull-out back into her left lens',
    duration: THEATRE_DROSTE_DURATION,
    totalFrames: THEATRE_DROSTE_TOTAL_FRAMES,
    defaultAspect: '4:5',
    nativeResolution: '720×900',
    referenceVideoUrl: THEATRE_DROSTE_REFERENCE_URL,
    acts: THEATRE_DROSTE_ACTS,
    heroJumpTimes: {
      'td-act-1': 0.45,
      'td-act-2': 6.0,
      'td-act-3': 9.55,
      'td-act-4': 11.15,
    },
    description:
      'Mathematically seamless 11.67-second (280 frames @ 24fps / 700 @ 60fps, 720×900 4:5) infinite fixed-point Droste loop rendered in strict 5-ink Art-Deco geometry (#DC0010 crimson, #64000C oxblood, #080000 ink, #F8A46C peach limestone, #F8F4E8 ivory spotlight): opens full-frame on the three-quarter perspective Théâtre des Champs-Élysées nestled inside her left circular opera-glass lens, decelerates out in continuous logarithmic zoom space to unveil her chiaroscuro portrait, chignon bun, rose-scallop & sunburst collar, and lorgnette handle; lowers her glasses (shifting the cast shadow across her lit nose) to reveal her almond eyes for a poised slow blink before raising them; then accelerates smoothly back out through the crimson balcony window as a diagonal shadow wipes her into a stark noir silhouette and the entire grand theatre recedes seamlessly back inside her left lens.',
  },
  {
    id: 'brutalist-orb-signal',
    index: '53',
    title: 'Waywell · Brutalist Red Orb & Urban Signal',
    tagline: '16.9s 9:16 post-Soviet brutalist visual poem: rising red sun between slab towers → 5.70s 4-arm streetlamp energy transfer → beat-synced pulsing windows → traffic light “W” monogram finale',
    duration: BRUTALIST_ORB_DURATION,
    totalFrames: BRUTALIST_ORB_TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: BRUTALIST_ORB_REFERENCE_URL,
    acts: BRUTALIST_ORB_ACTS,
    heroJumpTimes: {
      'bo-act-1': 1.2,
      'bo-act-2': 5.85,
      'bo-act-3': 8.52,
      'bo-act-4': 9.6,
      'bo-act-5': 13.95,
      'bo-act-6': 16.58,
    },
    description:
      'Frame-accurate 16.90-second (507 frames @ 30fps / 1014 @ 60fps, 720×1280 9:16) surreal post-Soviet brutalist visual film graded in cold cyan-teal twilight (#003B44) and weathered precast concrete pierced by a single migrating vermilion-red signal (#FA0800): opens worm’s-eye as a giant crimson sun rises behind four converging slab towers; cuts to a 4-arm Soviet streetlamp where the sun snaps instantaneously at 5.70s into all four glowing red cobra-head bulbs; follows the living red energy pulsing beat-by-beat across curved cylindrical apartment towers, a monumental twin rotunda sky slit, and a diagonal panelka facade with cyan balconies and hanging laundry before a 1-second blackout; and resolves on a hanging urban traffic light against pebbled concrete lighting its hooded double-chevron “W” monogram lenses in a 4-step finale ([1,0,0] → [1,1,0] → [1,1,1] → [1,0,1]).',
  },
  {
    id: 'zippo-blue-flame',
    index: '54',
    title: 'Blue-Flame Zippo Tricks · Hand-Drawn Cel Sakuga',
    tagline: '10.57s 9:16 hand-inked anime cel animation: 202 exact vector hand keyframes flipping a turquoise Zippo with glowing cobalt-cyan fire & full-screen whiteout eruption',
    duration: ZIPPO_FIRE_DURATION,
    totalFrames: ZIPPO_FIRE_TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: ZIPPO_FIRE_REFERENCE_URL,
    acts: ZIPPO_FIRE_ACTS,
    heroJumpTimes: {
      'zf-act-1': 0.55,
      'zf-act-2': 2.25,
      'zf-act-3': 4.9,
      'zf-act-4': 7.45,
      'zf-act-5': 10.12,
    },
    description:
      'Frame-accurate 10.57-second (317 native frames @ 30fps / 634 @ 60fps, 720×1280 9:16) hand-drawn anime cel sakuga rendered from 202 exact multi-layer quadratic-Bezier vector hand keyframes: preserves every finger silhouette, knuckle crease, fingernail highlight, studded wrist bracelet, and turquoise Zippo hinge with crisp #050308 ink outlines; pairs live multi-pass additive electric cobalt/cyan flame bloom, dynamic firelight bounce onto the lit mauve skin, and drifting ember sparks through rapid knuckle rolls, lid snap-close & re-flick, vertical toss fire waterfall, and the explosive palm fireball whiteout finale.',
  },
  {
    id: 'power-plus-652-xerox',
    index: '55',
    title: 'Power Plus 652 · Analog Xerox Ignition',
    tagline: '16.20s 9:16 frame-accurate 24fps analog xerox strobe & hand-scratched chalk car-battery advert transitioning straight into the real Power Plus 652 product reveal',
    duration: POWER_PLUS_DURATION,
    totalFrames: POWER_PLUS_TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: POWER_PLUS_REFERENCE_URL,
    acts: POWER_PLUS_ACTS,
    heroJumpTimes: {
      'pp-act-1': 0.52,
      'pp-act-2': 2.18,
      'pp-act-3': 4.18,
      'pp-act-4': 6.95,
      'pp-act-5': 12.22,
      'pp-act-6': 14.3,
    },
    description:
      'Frame-accurate 16.20-second (720×1280 9:16) reverse-engineered analog B&W xerox & hand-scratched chalk kinetic car battery advert for Power Plus 652 (70Ah · 600 CCA · 24 Months · R 1 950.00 · Fits Toyota Hilux Petrol & Ford Ranger Diesel). Frames 0–311 (0.00s–13.01s @ 23.976fps) lock 1:1 to every single rapid cut, 1-frame negative-invert strobe, scratched X-X/crown/arc graffiti doodle, 2-frame subliminal flash, multi-row counter-scrolling headlight slice, hypnotic darkening push-in, diagonal voltage streak, and 2×3 mirrored kaleidoscope of the reference video before bursting out of the 13.01s blackout through an electric yellow ignition flash straight into the actual Power Plus 652 product image and Alberton Battery Mart CTA.',
  },
  {
    id: 'power-plus-652-manga',
    index: '56',
    title: 'Power Plus 652 · Manga Drift Surge',
    tagline: '18.00s 9:16 Seinen Manga × Sin City B&W inked street-drift car-battery advert with selective neon, crimson taillights, white-ink outlines, and real Power Plus 652 reveal',
    duration: MANGA_BATTERY_DURATION,
    totalFrames: MANGA_BATTERY_TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: MANGA_BATTERY_REFERENCE_URL,
    acts: MANGA_BATTERY_ACTS,
    heroJumpTimes: {
      'mb-act-1': 0.8,
      'mb-act-2': 2.8,
      'mb-act-3': 7.5,
      'mb-act-4': 10.6,
      'mb-act-5': 13.98,
      'mb-act-6': 15.6,
    },
    description:
      'Reverse-engineered 18.00-second (720×1280 9:16) Initial D × Sin City seinen manga street-drift car battery advert for Power Plus 652 (70Ah · 600 CCA · 24 Months · R 1 950.00 · Fits Toyota Hilux Petrol & Ford Ranger Diesel). Mirrors the reference edit beat-for-beat across 13 speed-ramped cuts (0.00, 2.47, 3.30, 4.03, 5.30, 7.17, 9.73, 12.53s + 6 rapid-fire 0.26s barrage flashes): crisp sumi-ink B&W shading, billowing tire smoke, selective electric yellow & cyan neon signs, blazing crimson taillight blooms, under-bonnet 600 CCA lightning surges, and glowing white-ink contour outlines on pitch-black bodywork before flashing cleanly at 14.50s into the real Power Plus 652 product photo and Alberton Battery Mart CTA.',
  },
  {
    id: 'power-plus-652-tv-forest',
    index: '57',
    title: 'Power Plus 652 · Cut Through The Noise',
    tagline: '14.00s 9:16 surreal misty CRT television forest ("So many options. Everybody claims they\'re the best.") collapsing cleanly into the real Power Plus 652 reveal',
    duration: TV_FOREST_DURATION,
    totalFrames: TV_FOREST_TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: TV_FOREST_REFERENCE_URL,
    acts: TV_FOREST_ACTS,
    heroJumpTimes: {
      'tvf-act-1': 1.2,
      'tvf-act-2': 4.8,
      'tvf-act-3': 7.8,
      'tvf-act-4': 9.45,
      'tvf-act-5': 11.4,
    },
    description:
      'Reverse-engineered 14.00-second (720×1280 9:16) surreal A24 misty CRT television forest commercial for Power Plus 652 (70Ah · 600 CCA · 24 Months · R 1 950.00 · Fits Toyota Hilux Petrol & Ford Ranger Diesel). Glides smoothly in a continuous 3D Steadicam forward dolly past 58 vintage 1980s CRT televisions hanging from gnarled mossy branches and lying tumbled across wet roots—every screen flickering live with noisy monochrome shop hype claims ("WE\'RE #1!!", "CHEAPEST!!", "CLAIMING THIS", "CLAIMING THAT", "BLAH BLAH")—before silencing every set one-by-one onto a solitary hero TV ("LET\'S MAKE IT EASY FOR YOU."), snapping shut in a classic CRT horizontal collapse, and revealing the real Power Plus 652 car battery.',
  },
  {
    id: 'border-bust-doc',
    index: '58',
    title: 'Border Bust · 582 Passports Documentary',
    tagline: '18.00s 9:16 Vox / EarnEdits mixed-media analog collage documentary ("582 Passports · R147,300 Cash · Intercepted") with VO-synced cues and 1.5s loop hold',
    duration: BORDER_BUST_DURATION,
    totalFrames: BORDER_BUST_TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: BORDER_BUST_REFERENCE_URL,
    acts: BORDER_BUST_ACTS,
    heroJumpTimes: {
      'bb-act-1': 1.4,
      'bb-act-2': 4.6,
      'bb-act-3': 11.4,
      'bb-act-4': 13.9,
      'bb-act-5': 16.0,
    },
    description:
      '18.00-second (720×1280 9:16) mixed-media analog collage news documentary styled after the reference editorial video: B&W 35mm border post corridor with warm hand-cut traveler collage, rapid-fire 0 -> 582 grotesque counter over spilling green/navy passports, tactile archival newsprint serif breathers ("One suspect.", "and physical cash."), 12fps fanning South African Rand banknotes behind sliding "582 PASSPORTS" & "R147,300 CASH" bars, crimson "INTERCEPTED" stamp slams, minimalist hands-to-"?" cut, and a manila case-file cliffhanger hold synced for voiceover.',
  },
  {
    id: 'maumela-freeze-doc',
    index: '59',
    title: 'High-Stakes Court Battle · Maumela R900M Freeze',
    tagline: '18.00s 9:16 Quick Politics SA mixed-media court documentary ("R900,000,000 Frozen · SIU Asset Freeze Challenged · Will The Curator Stay Or Go?") with synced Gemini TTS voiceover',
    duration: MAUMELA_FREEZE_DURATION,
    totalFrames: MAUMELA_FREEZE_TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: MAUMELA_FREEZE_REFERENCE_URL,
    acts: MAUMELA_FREEZE_ACTS,
    heroJumpTimes: {
      'mf-act-1': 1.45,
      'mf-act-2': 5.3,
      'mf-act-3': 10.4,
      'mf-act-4': 13.7,
      'mf-act-5': 16.4,
    },
    description:
      '18.00-second (720×1280 9:16) Quick Politics SA mixed-media documentary covering Hangwani Morgan Maumela and his family trust challenging the SIU R900 million asset freeze in court: archival 35mm High Court marble corridor under SOUTH AFRICAN NEWS · 11 DECEMBER 2026 dateline, frosted-ice R900,000,000 display cracking beneath a slamming hand-drawn gavel, luxury mansion & exotic supercar cutouts locked behind geometric iron bars, kinetic "SIU ASSET FREEZE / CHALLENGED IN COURT" strips, tipping archival Scales of Justice, and a High Court manila docket ending with Quick Politics SA follow nameplate.',
  },
  {
    id: 'mossel-bay-history',
    index: '60',
    title: 'History of Mossel Bay · 164,000 Years',
    tagline: '60.00s 9:16 Quick Politics SA historical documentary ("164,000 Yrs Ago Pinnacle Point · Dias 1488 · Post Office Tree 1501 · Mosselbaai 1601 · St Blaize 1864") with synced 60s Gemini TTS voiceover',
    duration: MOSSEL_BAY_DURATION,
    totalFrames: MOSSEL_BAY_TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: MOSSEL_BAY_REFERENCE_URL,
    acts: MOSSEL_BAY_ACTS,
    heroJumpTimes: {
      'mb-act-1': 2.2,
      'mb-act-2': 16.2,
      'mb-act-3': 26.8,
      'mb-act-4': 36.5,
      'mb-act-5': 47.2,
      'mb-act-6': 56.8,
    },
    description:
      '60.00-second (720×1280 9:16) Quick Politics SA mixed-media archival historical documentary tracing 164,000 years of Mossel Bay: 35mm Pinnacle Point sea cliffs with rolling 164,000 YRS AGO counter, vintage Cape nautical chart & Khoikhoi shoreline leading into Bartolomeu Dias’s 1488 landing (Bahia dos Vaqueiros), multiply-blended Milkwood Tree with Pêro de Ataíde’s swinging 1501 leather postal boot, 12fps fanning mussel shells for Paulus van Caerden’s 1601 naming of Mosselbaai, crimson pen strikethrough gag on 1848 "Aliwal South", sweeping golden Cape St Blaize Lighthouse beam (1864), 5-era archival ledger, and SA Archives manila dossier with Quick Politics SA follow nameplate.',
  },
  {
    id: 'pretoria-history',
    index: '61',
    title: 'History of Pretoria · The Jacaranda Capital',
    tagline: '60.00s 9:16 Quick Politics SA historical documentary ("1855 Founding · 1860 ZAR Capital · 1902 Melrose House · 1888 Jacarandas · 1913 Union Buildings · 1956 Women’s March · 1994 Mandela") with synced 60s Gemini TTS voiceover',
    duration: PRETORIA_DURATION,
    totalFrames: PRETORIA_TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: PRETORIA_REFERENCE_URL,
    acts: PRETORIA_ACTS,
    heroJumpTimes: {
      'pta-act-1': 2.3,
      'pta-act-2': 16.5,
      'pta-act-3': 26.8,
      'pta-act-4': 36.5,
      'pta-act-5': 47.4,
      'pta-act-6': 56.8,
    },
    description:
      '60.00-second (720×1280 9:16) Quick Politics SA mixed-media archival historical documentary tracing the history of Pretoria: 35mm Apies River valley photography with rolling 1855 counter honouring Ndebele & Sotho-Tswana valley roots and Marthinus Wessel Pretorius’s founding, vintage Highveld ZAR capital map (1860) and wax-sealed 1902 Treaty of Vereeniging scroll at Melrose House, multiply-blended botanical Jacaranda branch with drifting violet petals (1888 J.D. Cilliers & 1906 James Clark), Sir Herbert Baker’s monochrome Union Buildings (1910–1913), 9 August 1956 Women’s March breather & Church Square Palace of Justice Rivonia Trial (1963–1964), 5-era ledger culminating in Nelson Mandela’s 10 May 1994 inauguration, and SA Archives manila dossier with Quick Politics SA follow nameplate.',
  },
  {
    id: 'kdp-split-roof-exterior',
    index: '62',
    title: 'Krugersdorp Painting · Roof & Exterior (Part 1)',
    tagline: '15.00s 16:9 Split-Screen Minimal Bento Promo — Exterior House Painting, Tiled & IBR Roof Coating, Waterproofing & Free Site Quotes (076 471 9933)',
    duration: KDP_SPLIT_DURATION,
    totalFrames: KDP_SPLIT_TOTAL_FRAMES,
    defaultAspect: '16:9',
    nativeResolution: '1280×720',
    referenceVideoUrl: KDP_SPLIT_REFERENCE_URL,
    acts: KDP_SPLIT_PART1_ACTS,
    heroJumpTimes: {
      'kdps1-act-1': 1.9,
      'kdps1-act-2': 4.4,
      'kdps1-act-3': 7.2,
      'kdps1-act-4': 10.6,
      'kdps1-act-5': 13.5,
    },
    description:
      '15.00-second (1280×720 16:9) Split-Screen Minimal Slideshow commercial (Part 1 of 2) customized for Krugersdorp Painting (krugersdorppainting.co.za): replicates the exact charcoal matte bento stage, elastic split-screen compression, white toggle switches, outline pill chips, diagonal ↗/↘ arrows, corner icon squircles, and vibrant Pink (#F577A8), Mint (#6AE1B4), and Indigo (#4E3BC9) typography cards showcasing exterior house painting, tiled & IBR roof coating, UV-rated prep & seal, and direct owner supervision by Rico.',
  },
  {
    id: 'kdp-split-estates-vacant',
    index: '63',
    title: 'Krugersdorp Painting · Estates & New Builds (Part 2)',
    tagline: '15.00s 16:9 Split-Screen Minimal Bento Promo — Estates, Complexes, Body Corporates & Vacant Units / New Builds Only (076 471 9933)',
    duration: KDP_SPLIT_DURATION,
    totalFrames: KDP_SPLIT_TOTAL_FRAMES,
    defaultAspect: '16:9',
    nativeResolution: '1280×720',
    referenceVideoUrl: KDP_SPLIT_REFERENCE_URL,
    acts: KDP_SPLIT_PART2_ACTS,
    heroJumpTimes: {
      'kdps2-act-1': 1.5,
      'kdps2-act-2': 4.2,
      'kdps2-act-3': 7.5,
      'kdps2-act-4': 10.3,
      'kdps2-act-5': 13.5,
    },
    description:
      '15.00-second (1280×720 16:9) Split-Screen Minimal Slideshow commercial (Part 2 of 2) customized for Krugersdorp Painting (krugersdorppainting.co.za): mirrors the second half of the reference template with opposing dual-row conveyors, vertical banner transitions, 5-panel gallery layout, and 4-card outro spotlighting West Rand complexes, estates, body corporates, HOAs, and vacant unfurnished units & new builds managed directly by Rico.',
  },
  {
    id: 'kdp-split-roof-exterior-4x5',
    index: '64',
    title: 'Krugersdorp Painting · Roof & Exterior (4:5 Vertical)',
    tagline: '15.00s 4:5 Portrait Feed Bento Promo — Re-Architected Vertical Split-Screen Layout for Exterior Painting, Tiled & IBR Roof Coating & Free Site Quotes (076 471 9933)',
    duration: KDP_SPLIT_DURATION,
    totalFrames: KDP_SPLIT_TOTAL_FRAMES,
    defaultAspect: '4:5',
    nativeResolution: '1080×1350',
    referenceVideoUrl: KDP_SPLIT_REFERENCE_URL,
    acts: KDP_SPLIT_4X5_PART1_ACTS,
    heroJumpTimes: {
      'kdps1v-act-1': 1.9,
      'kdps1v-act-2': 4.4,
      'kdps1v-act-3': 7.2,
      'kdps1v-act-4': 10.6,
      'kdps1v-act-5': 13.5,
    },
    description:
      '15.00-second native 4:5 vertical (1080×1350 HD / 720×900 preview) Split-Screen Minimal Bento commercial (Part 1 of 2) purpose-built for Instagram & Facebook portrait feeds — zero cropping! Re-architects every scene into balanced vertical tiers, interlocking staggered 2×2 bento cards, 2-column + wide banner prep/seal compositions, and a 3-tier vertical conversion outro for Krugersdorp Painting.',
  },
  {
    id: 'kdp-split-estates-vacant-4x5',
    index: '65',
    title: 'Krugersdorp Painting · Estates & New Builds (4:5 Vertical)',
    tagline: '15.00s 4:5 Portrait Feed Bento Promo — Re-Architected Vertical Split-Screen Layout for Estates, Body Corporates & Vacant Units / New Builds Only (076 471 9933)',
    duration: KDP_SPLIT_DURATION,
    totalFrames: KDP_SPLIT_TOTAL_FRAMES,
    defaultAspect: '4:5',
    nativeResolution: '1080×1350',
    referenceVideoUrl: KDP_SPLIT_REFERENCE_URL,
    acts: KDP_SPLIT_4X5_PART2_ACTS,
    heroJumpTimes: {
      'kdps2v-act-1': 1.5,
      'kdps2v-act-2': 4.2,
      'kdps2v-act-3': 7.5,
      'kdps2v-act-4': 10.3,
      'kdps2v-act-5': 13.5,
    },
    description:
      '15.00-second native 4:5 vertical (1080×1350 HD / 720×900 preview) Split-Screen Minimal Bento commercial (Part 2 of 2) re-architected specifically for 4:5 social feeds with a 3-track opposing conveyor, vertical 3-tier vacant new-build banner lock, rotated top/bottom 5-panel editorial gallery, and full-width indigo CTA outro for Krugersdorp Painting.',
  },
  {
    id: 'kdp-trendy-roof-exterior',
    index: '66',
    title: 'Krugersdorp Painting · Trendy Mosaic Roofs (16:9)',
    tagline: '18.00s 16:9 Trendy Mosaic Intro (Part 1 of 2) — Roof Coating, Pressure Washing, Exterior Painting, Waterproofing & Free Site Quotes (076 471 9933)',
    duration: KDP_TRENDY_DURATION,
    totalFrames: KDP_TRENDY_TOTAL_FRAMES,
    defaultAspect: '16:9',
    nativeResolution: '1280×720',
    referenceVideoUrl: KDP_TRENDY_REFERENCE_URL,
    acts: KDP_TRENDY_PART1_ACTS,
    heroJumpTimes: {
      'kdpt1-act-1': 1.9,
      'kdpt1-act-2': 5.1,
      'kdpt1-act-3': 8.2,
      'kdpt1-act-4': 11.4,
      'kdpt1-act-5': 16.4,
    },
    description:
      '18.00-second (1280×720 16:9) high-energy Trendy Mosaic Intro (Part 1 of 2) modeled directly on the reference video for Krugersdorp Painting (krugersdorppainting.co.za): deep plum-indigo (#170F30) void mosaic fly-in, brush-script intro, cross-slit 3×3 wall zoom with mixed bold+thin + hollow stroke typography ("ROOFCOATING"), 4-border mosaic frame pull-back, vertical kaleidoscope mirror-blur, 8-petal star-dot rosettes ("UVSHIELD"), opposing photo ribbons, RGB chromatic flashes, and signature plum logo outro.',
  },
  {
    id: 'kdp-trendy-estates-vacant',
    index: '67',
    title: 'Krugersdorp Painting · Trendy Mosaic Estates (16:9)',
    tagline: '18.00s 16:9 Trendy Mosaic Intro (Part 2 of 2) — Estates, Complexes, Body Corporates, HOAs & Vacant Units / New Builds Only (076 471 9933)',
    duration: KDP_TRENDY_DURATION,
    totalFrames: KDP_TRENDY_TOTAL_FRAMES,
    defaultAspect: '16:9',
    nativeResolution: '1280×720',
    referenceVideoUrl: KDP_TRENDY_REFERENCE_URL,
    acts: KDP_TRENDY_PART2_ACTS,
    heroJumpTimes: {
      'kdpt2-act-1': 2.6,
      'kdpt2-act-2': 5.4,
      'kdpt2-act-3': 9.1,
      'kdpt2-act-4': 11.7,
      'kdpt2-act-5': 16.4,
    },
    description:
      '18.00-second (1280×720 16:9) high-energy Trendy Mosaic Intro (Part 2 of 2) mirroring the second half of the reference template for Krugersdorp Painting: edge-to-edge 2×2 quad horizon, 3-band architectural color/photo wipe, 5-plate high-speed whip-pan showcase across West Rand suburbs, multi-screen vacant-units mosaic pull-out, dark-void card punch-in ("ZEROMESS" + "OWNER-MANAGED BY RICO"), RGB chromatic split finale, and plum logo outro.',
  },
  {
    id: 'kdp-trendy-roof-exterior-4x5',
    index: '68',
    title: 'Krugersdorp Painting · Trendy Mosaic Roofs (4:5 Vertical)',
    tagline: '18.00s 4:5 Portrait Trendy Mosaic (Part 1 of 2) — Re-Architected Vertical Grids for Roof Coating, Exterior Painting & Waterproofing (076 471 9933)',
    duration: KDP_TRENDY_DURATION,
    totalFrames: KDP_TRENDY_TOTAL_FRAMES,
    defaultAspect: '4:5',
    nativeResolution: '1080×1350',
    referenceVideoUrl: KDP_TRENDY_REFERENCE_URL,
    acts: KDP_TRENDY_4X5_PART1_ACTS,
    heroJumpTimes: {
      'kdpt1v-act-1': 1.9,
      'kdpt1v-act-2': 5.1,
      'kdpt1v-act-3': 8.2,
      'kdpt1v-act-4': 11.4,
      'kdpt1v-act-5': 16.4,
    },
    description:
      '18.00-second native 4:5 vertical (1080×1350 HD / 720×900 preview) Trendy Mosaic Intro (Part 1 of 2) re-architected from the ground up for Instagram & Facebook portrait feeds with zero cropping: tall 2×3 & 3×3 portrait mosaics, vertical opposing column ribbons, portrait-framed kaleidoscope mirror-blur, 8-petal star-dot rosettes, and crisp mobile-legible Krugersdorp Painting endcard.',
  },
  {
    id: 'kdp-trendy-estates-vacant-4x5',
    index: '69',
    title: 'Krugersdorp Painting · Trendy Mosaic Estates (4:5 Vertical)',
    tagline: '18.00s 4:5 Portrait Trendy Mosaic (Part 2 of 2) — Re-Architected Vertical Wipes & Whip-Pans for Estates, Complexes & Vacant New Builds (076 471 9933)',
    duration: KDP_TRENDY_DURATION,
    totalFrames: KDP_TRENDY_TOTAL_FRAMES,
    defaultAspect: '4:5',
    nativeResolution: '1080×1350',
    referenceVideoUrl: KDP_TRENDY_REFERENCE_URL,
    acts: KDP_TRENDY_4X5_PART2_ACTS,
    heroJumpTimes: {
      'kdpt2v-act-1': 2.6,
      'kdpt2v-act-2': 5.4,
      'kdpt2v-act-3': 9.1,
      'kdpt2v-act-4': 11.7,
      'kdpt2v-act-5': 16.4,
    },
    description:
      '18.00-second native 4:5 vertical (1080×1350 HD / 720×900 preview) Trendy Mosaic Intro (Part 2 of 2) re-architected natively for portrait social feeds: 2×3 portrait quad horizon, 3-band horizontal architectural wipes, alternating vertical & horizontal whip-pans, tall portrait void-box punch-in, RGB chromatic flash, and Krugersdorp Painting 076 471 9933 endcard.',
  },
  {
    id: 'kdp-mmg-dark-16x9',
    index: '70',
    title: 'Krugersdorp Painting · Clip 1 Dark Bento (16:9)',
    tagline: '21.00s 16:9 Dark-Mode Acid-Lime Bento (Clip 1 of 3) — Exterior House Painting, Tiled & IBR Roof Coating, Pressure Wash Prep & Waterproofing (076 471 9933)',
    duration: KDP_MMG_DARK_DURATION,
    totalFrames: KDP_MMG_DARK_TOTAL_FRAMES,
    defaultAspect: '16:9',
    nativeResolution: '1280×720',
    referenceVideoUrl: KDP_MMG_REFERENCE_URL,
    acts: KDP_MMG_DARK_ACTS,
    heroJumpTimes: {
      'kdpmmg1-act-1': 2.8,
      'kdpmmg1-act-2': 7.4,
      'kdpmmg1-act-3': 11.4,
      'kdpmmg1-act-4': 15.6,
      'kdpmmg1-act-5': 19.6,
    },
    description:
      '21.00-second (1280×720 16:9) Dark-Mode Bento commercial (Clip 1 of 3) modeled on the opening section of the Multi-Screen Slideshow reference for Krugersdorp Painting: pitch-black canvas, 20px rounded photo cards, B&W-to-color reveal wipes, electric Acid-Lime (#D2FF00) accent blocks, URL pills, circled (R) seal, and 110 BPM dark trap-house groove showcasing exterior walls, roof coating & waterproofing.',
  },
  {
    id: 'kdp-mmg-circles-16x9',
    index: '71',
    title: 'Krugersdorp Painting · Clip 2 Circle Orbitals (16:9)',
    tagline: '20.00s 16:9 Circular Orbital & Curved-Arc Showcase (Clip 2 of 3) — Estates, Complexes, Body Corporates, HOAs & Owner-Managed by Rico (076 471 9933)',
    duration: KDP_MMG_CIRCLES_DURATION,
    totalFrames: KDP_MMG_CIRCLES_TOTAL_FRAMES,
    defaultAspect: '16:9',
    nativeResolution: '1280×720',
    referenceVideoUrl: KDP_MMG_REFERENCE_URL,
    acts: KDP_MMG_CIRCLES_ACTS,
    heroJumpTimes: {
      'kdpmmg2-act-1': 2.2,
      'kdpmmg2-act-2': 6.0,
      'kdpmmg2-act-3': 10.0,
      'kdpmmg2-act-4': 13.8,
      'kdpmmg2-act-5': 18.2,
    },
    description:
      '20.00-second (1280×720 16:9) Black-Void Circular Orbital showcase (Clip 2 of 3) modeled on the middle section of the Multi-Screen Slideshow reference for Krugersdorp Painting: eclipse circle bloom with curved Acid-Lime perimeter text ("ESTATES & COMPLEXES"), 9-portal orbital constellation, floating neon lime spheres spotlighting Rico, emerald fluted-glass suburb cluster, and 3-circle architectural carousel finale.',
  },
  {
    id: 'kdp-mmg-light-16x9',
    index: '72',
    title: 'Krugersdorp Painting · Clip 3 Light Bento (16:9)',
    tagline: '19.50s 16:9 Crisp Gallery-White Bento (Clip 3 of 3) — Vacant Units & New Builds Only, Move-In Ready Turnovers & Free Site Quotes (076 471 9933)',
    duration: KDP_MMG_LIGHT_DURATION,
    totalFrames: KDP_MMG_LIGHT_TOTAL_FRAMES,
    defaultAspect: '16:9',
    nativeResolution: '1280×720',
    referenceVideoUrl: KDP_MMG_REFERENCE_URL,
    acts: KDP_MMG_LIGHT_ACTS,
    heroJumpTimes: {
      'kdpmmg3-act-1': 2.3,
      'kdpmmg3-act-2': 6.2,
      'kdpmmg3-act-3': 10.1,
      'kdpmmg3-act-4': 14.0,
      'kdpmmg3-act-5': 17.6,
    },
    description:
      '19.50-second (1280×720 16:9) Light-Mode White Bento commercial (Clip 3 of 3) modeled on the closing section of the Multi-Screen Slideshow reference for Krugersdorp Painting: crisp #FFFFFF canvas, jet-black typography cards, Acid-Lime badges & long arrows, and 118 BPM upbeat nu-disco groove built specifically around vacant units, new builds only, and rapid move-in turnovers.',
  },
  {
    id: 'kdp-mmg-dark-4x5',
    index: '73',
    title: 'Krugersdorp Painting · Clip 1 Dark Bento (4:5 Vertical)',
    tagline: '21.00s 4:5 Portrait Dark-Mode Acid-Lime Bento (Clip 1 of 3) — Re-Architected Vertical Grids for Exterior Painting, Roof Coating & Waterproofing (076 471 9933)',
    duration: KDP_MMG_DARK_DURATION,
    totalFrames: KDP_MMG_DARK_TOTAL_FRAMES,
    defaultAspect: '4:5',
    nativeResolution: '1080×1350',
    referenceVideoUrl: KDP_MMG_REFERENCE_URL,
    acts: KDP_MMG_DARK_4X5_ACTS,
    heroJumpTimes: {
      'kdpmmg1v-act-1': 2.8,
      'kdpmmg1v-act-2': 7.4,
      'kdpmmg1v-act-3': 11.4,
      'kdpmmg1v-act-4': 15.6,
      'kdpmmg1v-act-5': 19.6,
    },
    description:
      '21.00-second native 4:5 vertical (1080×1350 HD / 720×900 preview) Dark-Mode Acid-Lime Bento commercial (Clip 1 of 3) re-architected from scratch for Instagram & Facebook portrait feeds with zero cropping: tall 3-tier stacks, interlocking 2×2 roof/prep splits, vertical B&W-to-color craft columns, and bold circled-(R) conversion outro.',
  },
  {
    id: 'kdp-mmg-circles-4x5',
    index: '74',
    title: 'Krugersdorp Painting · Clip 2 Circle Orbitals (4:5 Vertical)',
    tagline: '20.00s 4:5 Portrait Circular Orbital Showcase (Clip 2 of 3) — Re-Architected Vertical Constellations for Estates, Body Corporates & HOAs (076 471 9933)',
    duration: KDP_MMG_CIRCLES_DURATION,
    totalFrames: KDP_MMG_CIRCLES_TOTAL_FRAMES,
    defaultAspect: '4:5',
    nativeResolution: '1080×1350',
    referenceVideoUrl: KDP_MMG_REFERENCE_URL,
    acts: KDP_MMG_CIRCLES_4X5_ACTS,
    heroJumpTimes: {
      'kdpmmg2v-act-1': 2.2,
      'kdpmmg2v-act-2': 6.0,
      'kdpmmg2v-act-3': 10.0,
      'kdpmmg2v-act-4': 13.8,
      'kdpmmg2v-act-5': 18.2,
    },
    description:
      '20.00-second native 4:5 vertical (1080×1350 HD / 720×900 preview) Circular Orbital showcase (Clip 2 of 3) re-architected natively for portrait social feeds: diagonal vertical eclipse bloom with safe curved Acid-Lime arc typography, tall 9-portal diamond constellation, vertical spotlight portrait, and 3-circle pyramid brand lockup.',
  },
  {
    id: 'kdp-mmg-light-4x5',
    index: '75',
    title: 'Krugersdorp Painting · Clip 3 Light Bento (4:5 Vertical)',
    tagline: '19.50s 4:5 Portrait Gallery-White Bento (Clip 3 of 3) — Re-Architected Vertical Stack for Vacant Units, New Builds Only & Free Quotes (076 471 9933)',
    duration: KDP_MMG_LIGHT_DURATION,
    totalFrames: KDP_MMG_LIGHT_TOTAL_FRAMES,
    defaultAspect: '4:5',
    nativeResolution: '1080×1350',
    referenceVideoUrl: KDP_MMG_REFERENCE_URL,
    acts: KDP_MMG_LIGHT_4X5_ACTS,
    heroJumpTimes: {
      'kdpmmg3v-act-1': 2.3,
      'kdpmmg3v-act-2': 6.2,
      'kdpmmg3v-act-3': 10.1,
      'kdpmmg3v-act-4': 14.0,
      'kdpmmg3v-act-5': 17.6,
    },
    description:
      '19.50-second native 4:5 vertical (1080×1350 HD / 720×900 preview) Crisp White Light-Mode Bento commercial (Clip 3 of 3) purpose-built for portrait feeds: vertical black & acid-lime editorial tiers, sunlit empty-interior banners, tall craft side column, and 5-panel gallery-white conversion finale.',
  },
  {
    id: 'kdp-tnf-thermo-9x16',
    index: '76',
    title: 'Krugersdorp Painting · Split-Pulse 01 (9:16 Vertical)',
    tagline: '15.00s 9:16 Reels/TikTok Kinetic Editorial — EXTERIOR. / WATERPROOF. / FLAWLESS. · Split-Worlds, Framed Strip Hero Cuts & 4-Tile Scatter (076 471 9933)',
    duration: KDP_TNF_DURATION,
    totalFrames: KDP_TNF_TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: KDP_TNF_THERMO_REFERENCE_URL,
    acts: KDP_TNF_THERMO_ACTS,
    heroJumpTimes: {
      'kdptnf1-act-1': 2.0,
      'kdptnf1-act-2': 3.5,
      'kdptnf1-act-3': 8.6,
      'kdptnf1-act-4': 12.4,
      'kdptnf1-act-5': 13.6,
    },
    description:
      '15.00-second (720×1280 9:16) high-impact vertical kinetic spot for Krugersdorp Painting modeled on the Thermoball editorial rhythm: 50/50 split-world opener & 3-band sliding offset collage, mottled matte-charcoal Swiss title cards (EXTERIOR. / WATERPROOF. / FLAWLESS.), top/bottom framed strip hero cuts, double-time progressive zoom strobe cuts, staggered 4-tile dark grid scatter, and dual-column editorial endcard with 076 471 9933.',
  },
  {
    id: 'kdp-tnf-nuptse-9x16',
    index: '77',
    title: 'Krugersdorp Painting · Cobalt Pillar 02 (9:16 Vertical)',
    tagline: '15.00s 9:16 Reels/TikTok Cobalt Block Editorial — ROOFING. / ESTATES. / FOREVER. · Narrow Pillar, 3-Row IBR Bands & Macro Tile Sheen (076 471 9933)',
    duration: KDP_TNF_DURATION,
    totalFrames: KDP_TNF_TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: KDP_TNF_NUPTSE_REFERENCE_URL,
    acts: KDP_TNF_NUPTSE_ACTS,
    heroJumpTimes: {
      'kdptnf2-act-1': 1.1,
      'kdptnf2-act-2': 3.0,
      'kdptnf2-act-3': 5.5,
      'kdptnf2-act-4': 7.8,
      'kdptnf2-act-5': 13.0,
    },
    description:
      '15.00-second (720×1280 9:16) vertical editorial spot for Krugersdorp Painting modeled on the Nuptse campaign choreography: narrow vertical pillar reveal expanding into a 50/50 roof & cobalt-brick split, Swiss blackout cards (ROOFING. / ESTATES. / FOREVER.), 3-row corrugated cobalt IBR horizontal bands, solid Cobalt Blue & matte-black flanks framing Rico & vacant builds, extreme concrete roof tile macro sheen, 2-tile diagonal scatter, and dual-column editorial lockup.',
  },
  {
    id: 'kdp-tnf-thermo-4x5',
    index: '78',
    title: 'Krugersdorp Painting · Split-Pulse 01 (4:5 Vertical)',
    tagline: '15.00s 4:5 Portrait Feed Re-Architecture — EXTERIOR. / WATERPROOF. / FLAWLESS. · Re-Balanced Wide Gallery Strips & 4×3 Scatter (076 471 9933)',
    duration: KDP_TNF_DURATION,
    totalFrames: KDP_TNF_TOTAL_FRAMES,
    defaultAspect: '4:5',
    nativeResolution: '1080×1350',
    referenceVideoUrl: KDP_TNF_THERMO_REFERENCE_URL,
    acts: KDP_TNF_THERMO_4X5_ACTS,
    heroJumpTimes: {
      'kdptnf1v-act-1': 2.0,
      'kdptnf1v-act-2': 3.5,
      'kdptnf1v-act-3': 8.6,
      'kdptnf1v-act-4': 12.4,
      'kdptnf1v-act-5': 13.6,
    },
    description:
      '15.00-second native 4:5 portrait (1080×1350 HD / 720×900 preview) re-architected version of Split-Pulse 01 built specifically for Instagram & Facebook portrait feeds with zero cropping: re-proportioned asymmetric 48/52 split opener, balanced 14.5% top/bottom gallery strips framing exterior & craft heroes, 4×3 scattered dark grid matrix, and wide dual-column Krugersdorp Painting lockup.',
  },
  {
    id: 'kdp-tnf-nuptse-4x5',
    index: '79',
    title: 'Krugersdorp Painting · Cobalt Pillar 02 (4:5 Vertical)',
    tagline: '15.00s 4:5 Portrait Feed Re-Architecture — ROOFING. / ESTATES. / FOREVER. · Wide 58% Hero Column & Cobalt Architectural Flanks (076 471 9933)',
    duration: KDP_TNF_DURATION,
    totalFrames: KDP_TNF_TOTAL_FRAMES,
    defaultAspect: '4:5',
    nativeResolution: '1080×1350',
    referenceVideoUrl: KDP_TNF_NUPTSE_REFERENCE_URL,
    acts: KDP_TNF_NUPTSE_4X5_ACTS,
    heroJumpTimes: {
      'kdptnf2v-act-1': 1.1,
      'kdptnf2v-act-2': 3.0,
      'kdptnf2v-act-3': 5.5,
      'kdptnf2v-act-4': 7.8,
      'kdptnf2v-act-5': 13.0,
    },
    description:
      '15.00-second native 4:5 portrait (1080×1350 HD / 720×900 preview) re-architected version of Cobalt Pillar 02 built natively for portrait feeds with zero cropping: tall 22%×58% opening portal expanding into balanced portrait splits, 24%/50%/26% horizontal IBR bands, wider 58% centered vertical column flanked by bold 21% cobalt & charcoal blocks, 34%-tall diagonal 2-tile scatter, and wide editorial lockup.',
  },
  {
    id: 'kdp-cardflip-9x16',
    index: '80',
    title: 'Krugersdorp Painting · 3D Postcard Flip (9:16 Vertical)',
    tagline: '12.50s 9:16 Reels/TikTok 3D Optical Postcard Carousel — Oversized 69% Card Photo Window, Zero Subtext/Icons, Exterior · Roof · Estates · Vacant · Rico (076 471 9933)',
    duration: KDP_CARDFLIP_DURATION,
    totalFrames: KDP_CARDFLIP_TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: KDP_CARDFLIP_REFERENCE_URL,
    acts: KDP_CARDFLIP_9X16_ACTS,
    heroJumpTimes: {
      'kdpcf-act-1': 0.55,
      'kdpcf-act-2': 3.05,
      'kdpcf-act-3': 5.55,
      'kdpcf-act-4': 8.05,
      'kdpcf-act-5': 10.55,
    },
    description:
      '12.50-second seamless looping 9:16 vertical (720×1280) 3D Postcard Flip Carousel for Krugersdorp Painting: continuous full-bleed right-to-left architectural photography paired with a centered warm-cream (#F5F3EC) floating postcard executing projective 3D Y-axis 180° flips right as each vertical seam passes behind the card. Customized with zero subtext or icons and an oversized 69%-tall rounded photo aperture paired with bold Fraunces display headlines across Exterior Painting, Roof Coating, Estates & Complexes, Vacant & New Builds, and Krugersdorp Painting (076 471 9933).',
  },
  {
    id: 'kdp-cardflip-4x5',
    index: '81',
    title: 'Krugersdorp Painting · 3D Postcard Flip (4:5 Vertical)',
    tagline: '12.50s 4:5 Portrait Feed 3D Optical Postcard Carousel — Native 4:5 Card Geometry (Zero Cropping), Oversized Photo Window & Zero Subtext/Icons (076 471 9933)',
    duration: KDP_CARDFLIP_DURATION,
    totalFrames: KDP_CARDFLIP_TOTAL_FRAMES,
    defaultAspect: '4:5',
    nativeResolution: '1080×1350',
    referenceVideoUrl: KDP_CARDFLIP_REFERENCE_URL,
    acts: KDP_CARDFLIP_4X5_ACTS,
    heroJumpTimes: {
      'kdpcf4x5-act-1': 0.55,
      'kdpcf4x5-act-2': 3.05,
      'kdpcf4x5-act-3': 5.55,
      'kdpcf4x5-act-4': 8.05,
      'kdpcf4x5-act-5': 10.55,
    },
    description:
      '12.50-second seamless looping native 4:5 vertical (1080×1350 HD / 720×900 preview) 3D Postcard Flip Carousel purpose-built for Instagram & Facebook portrait feeds with zero cropping: matches the reference postcard proportion (52%W × 62%H) while eliminating all bottom subtext & icon clutter and expanding the inner rounded photo window to 69% of card height so there is zero wasted white space.',
  },
  {
    id: 'kdp-stack-9x16',
    index: '82',
    title: 'Krugersdorp Painting · 3D Vertical Card Stack (9:16 Vertical)',
    tagline: '12.00s 9:16 Reels/TikTok 3D Perspective Rolodex Card Stack — 6 Exclusive Documentary Trade Photos + 2 Alabaster Editorial Type Cards (#Krugersdorp / Painting ↓ & HOMES · 076 471 9933)',
    duration: KDP_STACK_DURATION,
    totalFrames: KDP_STACK_TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: KDP_STACK_REFERENCE_URL,
    acts: KDP_STACK_9X16_ACTS,
    heroJumpTimes: {
      'kdpstk-act-1': 0.2,
      'kdpstk-act-2': 3.2,
      'kdpstk-act-3': 4.7,
      'kdpstk-act-4': 7.7,
      'kdpstk-act-5': 10.7,
    },
    description:
      '12.00-second seamless looping 9:16 vertical (720×1280) 3D Vertical Card-Stack Rolodex for Krugersdorp Painting on a pitch-black (#000000) stage: 8 rounded portrait cards cascade with 3 recessed depth tiers above and below the active front frame, alternating 6 brand-new 100% exclusive documentary West Rand trade photos (complex finish, scraping blistered plaster, roof ridge mortar, rising-damp block-brush slurry, cornice sash cut-in, meranti UV sealer) with 2 signature alabaster (#EDEDED) typographic hero cards (#Krugersdorp / Painting ↓ and HOMES · 076 471 9933).',
  },
  {
    id: 'kdp-stack-4x5',
    index: '83',
    title: 'Krugersdorp Painting · 3D Vertical Card Stack (4:5 Vertical)',
    tagline: '12.00s 4:5 Portrait Feed 3D Perspective Rolodex Card Stack — Native 4:5 Stack Geometry (Zero Cropping), 6 Exclusive Trade Photos + 2 Editorial Type Cards (076 471 9933)',
    duration: KDP_STACK_DURATION,
    totalFrames: KDP_STACK_TOTAL_FRAMES,
    defaultAspect: '4:5',
    nativeResolution: '1080×1350',
    referenceVideoUrl: KDP_STACK_REFERENCE_URL,
    acts: KDP_STACK_4X5_ACTS,
    heroJumpTimes: {
      'kdpstk4x5-act-1': 0.2,
      'kdpstk4x5-act-2': 3.2,
      'kdpstk4x5-act-3': 4.7,
      'kdpstk4x5-act-4': 7.7,
      'kdpstk4x5-act-5': 10.7,
    },
    description:
      '12.00-second seamless looping native 4:5 vertical (1080×1350 HD / 720×900 preview) 3D Vertical Card-Stack Rolodex re-architected for Instagram & Facebook portrait feeds with zero cropping: preserves all 3 recessed top/bottom perspective depth tiers, cast shadows, 6 exclusive Krugersdorp Painting documentary photos, and both calligraphic-grotesque alabaster typography cards.',
  },
  {
    id: 'kdp-dynamic-9x16',
    index: '84',
    title: 'Krugersdorp Painting · Dynamic Kinetic Opener (9:16 Vertical)',
    tagline: '22.00s 9:16 Reels/TikTok Fast-Cut Kinetic Opener — 9 Rhythm-Synced Motion Scenes over Midnight Indigo (#0B0414→#00174A), 6 Exclusive Logic-Proof Krugersdorp Photos & Photo-Masked Knockout Endcard',
    duration: KDP_DYNAMIC_DURATION,
    totalFrames: KDP_DYNAMIC_TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: KDP_DYNAMIC_REFERENCE_URL,
    acts: KDP_DYNAMIC_9X16_ACTS,
    heroJumpTimes: {
      'kdpdyn-act-1': 0.35,
      'kdpdyn-act-2': 6.45,
      'kdpdyn-act-3': 11.4,
      'kdpdyn-act-4': 15.6,
      'kdpdyn-act-5': 18.6,
    },
    description:
      '22.00-second 9:16 vertical (720×1280) high-energy Dynamic Kinetic Opener for Krugersdorp Painting over a signature midnight-indigo gradient (#0B0414→#00174A): recreates all 9 reference kinetic choreography beats — full-bleed to centered portrait zoom-out, horizontal wipe with italic stacked echo, whip-cut tracking expansion, diagonally offset dual collage with deep-navy typography flip, -13° tilted slash into a 3-layer stepped offset depth-echo card trail, 3-column horizontal panoramic filmstrip under giant hollow white-outlined type, -20° rotating pure-white photo-masked knockout typography sheet, and midnight-indigo brand & phone lockup (076 471 9933) — powered by 6 brand-new, 100% exclusive logic-proof Krugersdorp jobsite photos.',
  },
  {
    id: 'kdp-dynamic-4x5',
    index: '85',
    title: 'Krugersdorp Painting · Dynamic Kinetic Opener (4:5 Vertical)',
    tagline: '22.00s 4:5 Portrait Feed Fast-Cut Kinetic Opener — Native 4:5 Feed Geometry (Zero Cropping), All 9 Kinetic Motion Beats, 6 Exclusive Krugersdorp Photos & Photo-Masked Knockout Sheet',
    duration: KDP_DYNAMIC_DURATION,
    totalFrames: KDP_DYNAMIC_TOTAL_FRAMES,
    defaultAspect: '4:5',
    nativeResolution: '1080×1350',
    referenceVideoUrl: KDP_DYNAMIC_REFERENCE_URL,
    acts: KDP_DYNAMIC_4X5_ACTS,
    heroJumpTimes: {
      'kdpdyn4x5-act-1': 0.35,
      'kdpdyn4x5-act-2': 6.45,
      'kdpdyn4x5-act-3': 11.4,
      'kdpdyn4x5-act-4': 15.6,
      'kdpdyn4x5-act-5': 18.6,
    },
    description:
      '22.00-second native 4:5 vertical (1080×1350 HD / 720×900 preview) Dynamic Kinetic Opener purpose-built for Instagram & Facebook portrait feeds with zero cropping: preserves every kinetic move — centered portrait pull-back, dual stacked italic echo, diagonally offset collage with navy type flip, -13° tilted slash + 3-layer stepped echo trail, 3-column panoramic filmstrip with hollow outlined typography, -20° rotating white photo-masked knockout sheet, and midnight-indigo contact lockup (076 471 9933).',
  },
  {
    id: 'aor-radius-arms-9x16',
    index: '86',
    title: 'Absolute Offroad · Land Cruiser Radius Arms 3D (9:16 Vertical)',
    tagline:
      '11.00s 9:16 True 3D Three.js WebGL Commercial — CAD-Accurate 3D Extruded Steel Radius Arms, Live Any-Colour PBR Powder Coat, 3D Camera Angles & 3D Glossy Liquid Splash Finale',
    duration: AOR_RADIUS_ARMS_DURATION,
    totalFrames: AOR_RADIUS_ARMS_TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: AOR_RADIUS_ARMS_REFERENCE_URL,
    acts: AOR_RADIUS_ARMS_SCENES,
    heroJumpTimes: {
      'aorarm-act-1': 0.95,
      'aorarm-act-2': 2.75,
      'aorarm-act-3': 4.18,
      'aorarm-act-4': 5.22,
      'aorarm-act-5': 9.85,
    },
    description:
      '11.00-second 9:16 vertical true 3D Three.js WebGL product commercial for Absolute Offroad Toyota Land Cruiser Heavy-Duty Radius Arms: modeled in full 3D with chamfered steel plate geometry, 3 hollow cylindrical bushing sleeves, weld collars, and dual-sided raised ABSOLUTE OFFROAD stencil badges — supporting instant PBR powder-coat colour switching, hammer/gloss finishes, interactive 3D camera inspection views, and a pure 3D liquid paint splash finale.',
  },
  {
    id: 'aor-radius-arms-4x5',
    index: '87',
    title: 'Absolute Offroad · Land Cruiser Radius Arms 3D (4:5 Vertical)',
    tagline:
      '11.00s 4:5 Native Portrait Feed True 3D Three.js WebGL Commercial — CAD 3D Radius Arms, Live Any-Colour PBR Powder Coat, 3D Camera Modes & Pure 3D Liquid Splash Finale',
    duration: AOR_RADIUS_ARMS_DURATION,
    totalFrames: AOR_RADIUS_ARMS_TOTAL_FRAMES,
    defaultAspect: '4:5',
    nativeResolution: '1080×1350',
    referenceVideoUrl: AOR_RADIUS_ARMS_REFERENCE_URL,
    acts: AOR_RADIUS_ARMS_4X5_SCENES,
    heroJumpTimes: {
      'aorarm4x5-act-1': 0.95,
      'aorarm4x5-act-2': 2.75,
      'aorarm4x5-act-3': 4.18,
      'aorarm4x5-act-4': 5.22,
      'aorarm4x5-act-5': 9.85,
    },
    description:
      '11.00-second native 4:5 portrait feed true 3D Three.js WebGL commercial (1080×1350 HD) for Absolute Offroad Toyota Land Cruiser Radius Arms with zero cropping: full 3D tumbling V-lineup, zero-G 3D diagonal trio, whip-pan colour carousel, beat-locked 3D macro colour swaps, and pure 3D glossy liquid splash burst.',
  },
  {
    id: 'kdp-logo-sable',
    index: '88',
    title: 'Krugersdorp Painting · Kinetic Polarity Logo Reveal',
    tagline:
      '6.50s Sable-Concept Polarity Iris & Paint-Roller Bloom — Smooth Feathered Centerline K → D → Roller Reveal, Oversized Mobile-Readable 076 471 9933 & 3.75s Contact Hold',
    duration: KDP_LOGO_SABLE_DURATION,
    totalFrames: KDP_LOGO_SABLE_TOTAL_FRAMES,
    defaultAspect: '4:5',
    nativeResolution: '1080×1350',
    referenceVideoUrl: KDP_LOGO_SABLE_REFERENCE_URL,
    acts: KDP_LOGO_SABLE_ACTS,
    heroJumpTimes: {
      'kdpls-act-1': 0.14,
      'kdpls-act-2': 0.56,
      'kdpls-act-3': 1.48,
      'kdpls-act-4': 2.42,
      'kdpls-act-5': 4.15,
    },
    description:
      '6.50-second (390 frames @ 60fps, native 4:5 portrait) kinetic logo reveal customized for Krugersdorp Painting using their real KD + Paint Roller PNG dynamically re-tinted via offscreen alpha compositing: smooth round-capped feathered centerline trim-paths eliminate hard mask edges across K, the continuous K→D ribbon, D inner bar, rounded roller sleeve, and bent wire handle before blooming radially outward from the paint roller head into a full 3.75-second mobile-readable brand & 076 471 9933 contact hold.',
  },
  {
    id: 'as-brokers-risk-ad',
    index: '89',
    title: 'AS Brokers CC · Business Risk Review Ad',
    tagline:
      '18.60s 9:16 Commercial — 3D Rising Phone Claim Hook, 9-Card 3D Coverage-Gap Burst, Radar Pivot, Obsidian Teal Orb & 4-Pillar Business Risk Review Window',
    duration: AS_BROKERS_DURATION,
    totalFrames: AS_BROKERS_TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: AS_BROKERS_REFERENCE_URL,
    acts: AS_BROKERS_ACTS,
    heroJumpTimes: {
      'asb-act-1': 1.15,
      'asb-act-2': 3.65,
      'asb-act-3': 7.55,
      'asb-act-4': 13.75,
      'asb-act-5': 17.1,
    },
    description:
      'Custom 18.60-second (1,116 frames @ 60fps) motion commercial built for AS Brokers CC (Authorised FSP 17273 · Independent Commercial Brokers since 1998, Krugersdorp): adapts the viral 3D-phone → notification-storm → radar-pivot → obsidian-orb-UI → kinetic-punchline blueprint to AS Brokers’ flagship Business Risk Review & Commercial Insurance proposition, highlighting hidden underinsurance clauses, fleet & cyber gaps, independent market comparison (Santam, Bryte, King Price), and a bold mobile-readable CTA (011 954 6641 · WhatsApp 066 227 6044 · asbrokers.co.za).',
  },
  {
    id: 'alberton-battery-mart',
    index: '90',
    title: 'Alberton Battery Mart · Delivered & Fitted in Alberton (14s)',
    tagline:
      '14.00s Reverse-Engineered Minimalist Delivery Commercial — Elastic ABM Squircle & Hand Tap, Top-Down White Bakkie + Electric-Blue GPS Radar & 14° Tilt, RGB Kinetic Statements & Polarity-Flip Black Endcard',
    duration: ALBERTON_BATTERY_DURATION,
    totalFrames: ALBERTON_BATTERY_TOTAL_FRAMES,
    defaultAspect: '4:5',
    nativeResolution: '1080×1350',
    referenceVideoUrl: '/assets/aistudio/e537093efe3c24e240fe2a1f5009a9dd_720w_67bf297a.mp4',
    acts: ALBERTON_BATTERY_ACTS,
    heroJumpTimes: {
      'abm-act-1': 2.05,
      'abm-act-2': 5.65,
      'abm-act-3': 7.75,
      'abm-act-4': 12.85,
    },
    description:
      '14.00-second (840 frames @ 60fps) reverse-engineered minimalist delivery & fitment commercial for Alberton Battery Mart: opens on a soft light-studio cyclorama where the black ABM squircle bounces cleanly beneath "Need a battery delivered in Alberton?" and is tapped by a classic white pointing hand cursor, morphs into a rounded black map viewport with an upward-shooting studio road, sculpted top-down white service bakkie, live tracking emergency-red GPS radar cone, smooth 14° road rotation & "Battery’s here!" bubble pop, holds 3 unhurried 1.30s statements ("Delivered in Alberton." → "Fitted on the spot." → "Battery & alternator tested.") with subtle chromatic velocity flips, then collapses the entire white studio into an inverted white ABM squircle on pure black to reveal "Alberton Battery Mart — We come to you." and a bold 010 109 6211 contact pill.',
  },
  {
    id: 'alberton-powerplus-ui',
    index: '91',
    title: 'Alberton Battery Mart · Power Plus 652 Motion UI (21.5s)',
    tagline:
      '21.50s Reverse-Engineered 5-Act Motion UI Commercial — Atmospheric "Need a Battery?" Hook, 3D-Tilted Rim-Lit Power Plus 652 Cutout Card + Concentric Pulse Rings, 2.5D Camera-Pan Telemetry Rings & Midtronics Bar, Dark Alberton Street Map Iris + 3D Refracting Glass Slide-to-Call Capsule & Bright Finale',
    duration: ALBERTON_POWERPLUS_DURATION,
    totalFrames: ALBERTON_POWERPLUS_TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '1080×1920',
    referenceVideoUrl: ALBERTON_POWERPLUS_REFERENCE_URL,
    acts: ALBERTON_POWERPLUS_ACTS,
    heroJumpTimes: {
      'abm-pp-act-1': 0.75,
      'abm-pp-act-2': 3.35,
      'abm-pp-act-3': 13.5,
      'abm-pp-act-4': 17.85,
      'abm-pp-act-5': 20.4,
    },
    description:
      '21.50-second (1,290 frames @ 60fps) reverse-engineered 5-act Motion UI commercial tailored for Alberton Battery Mart featuring the Power Plus 652 (12V 75Ah · 680 CCA · 24-Month Warranty): opens on an atmospheric dark gradient with glowing "Need a Battery?" focus-pull, swoops into a 3D-tilted rim-lit showcase card with concentric breathing rings and a clean background-removed Power Plus 652 studio cutout, glides through a 2.5D virtual camera pan across 3 glowing neon telemetry rings (680 CCA Power · 24-Mo Warranty · Free Fitment) and a glossy Midtronics Battery Test bar, expands via circular iris into a dark street map of Alberton & New Redruth topped by a 3D optical-refracting liquid-glass Slide-to-Call capsule (morphing red → gold → green across 010 109 6211), and collapses into a bright studio finale.',
  },
];

export const STUDIO_LIBRARY: ProjectMeta[] = RAW_STUDIO_LIBRARY.map((p) => {
  if (!isKdp4x5OutroProjectId(p.id)) return p;
  const handoff = getKdp4x5OutroHandoff(p.id);
  const outroStart = getKdp4x5OutroStart(p.id);
  const introActId = `${p.id}-kinetic-intro`;
  const outroActId = `${p.id}-circle-outro`;
  const shiftedJumps: Record<string, number> = {
    [introActId]: 0.92,
  };
  Object.entries(p.heroJumpTimes).forEach(([k, v]) => {
    shiftedJumps[k] = Number((v + KDP_INTRO_DURATION).toFixed(2));
  });
  shiftedJumps[outroActId] = Number((outroStart + 3.2).toFixed(2));
  return {
    ...p,
    duration: getKdp4x5TotalDuration(p.id),
    totalFrames: getKdp4x5TotalFrames(p.id),
    acts: wrapKdp4x5ActsWithIntroAndOutro(p.acts, handoff, introActId, outroActId),
    heroJumpTimes: shiftedJumps,
  };
});

export function getProjectById(id: ProjectId): ProjectMeta {
  return STUDIO_LIBRARY.find((p) => p.id === id) ?? STUDIO_LIBRARY[STUDIO_LIBRARY.length - 1];
}
