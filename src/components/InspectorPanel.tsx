import React from 'react';
import { FolderOpen, LogOut, RefreshCw, RotateCcw, Shuffle, Trash2, Upload, X } from 'lucide-react';
import { GoogleSignInButton } from './GoogleSignInButton';
import { ProjectId } from '../engine/projects';
import { CustomCopy, DEFAULT_COPY, DEFAULT_LAYER_FLAGS, LayerFlags } from '../engine/timeline';
import {
  DEFAULT_GOOGLE_COPY,
  DEFAULT_GOOGLE_LAYERS,
  GoogleCustomCopy,
  GoogleLayerFlags,
} from '../engine/googleTimeline';
import {
  DEFAULT_STOMP_COPY,
  DEFAULT_STOMP_LAYERS,
  StompCustomCopy,
  StompLayerFlags,
} from '../engine/stompTimeline';
import {
  DEFAULT_OFFROAD_COPY,
  DEFAULT_OFFROAD_LAYERS,
  OFFROAD_BEATS,
  OffroadCustomCopy,
  OffroadLayerFlags,
  OffroadPhotoSlotIndex,
  OffroadPhotoUrls,
} from '../engine/offroadTimeline';
import {
  DEFAULT_SKY_COPY,
  DEFAULT_SKY_LAYERS,
  SkyCustomCopy,
  SkyLayerFlags,
} from '../engine/skyTimeline';
import {
  AutoCustomCopy,
  AutoLayerFlags,
  DEFAULT_AUTO_COPY,
  DEFAULT_AUTO_LAYERS,
} from '../engine/autoTimeline';
import {
  DEFAULT_MINIMAL_COPY,
  DEFAULT_MINIMAL_LAYERS,
  MinimalCustomCopy,
  MinimalLayerFlags,
} from '../engine/minimalTimeline';
import {
  DEFAULT_HAVOLINE_COPY,
  DEFAULT_HAVOLINE_LAYERS,
  HavolineCustomCopy,
  HavolineLayerFlags,
} from '../engine/havolineTimeline';
import {
  DEFAULT_DODGE_COPY,
  DEFAULT_DODGE_LAYERS,
  DodgeCustomCopy,
  DodgeLayerFlags,
} from '../engine/dodgeTimeline';
import {
  DEFAULT_WINCHIN_AD1_COPY,
  DEFAULT_WINCHIN_AD1_LAYERS,
  DEFAULT_WINCHIN_AD2_COPY,
  DEFAULT_WINCHIN_AD2_LAYERS,
  DEFAULT_WINCHIN_AD3_COPY,
  DEFAULT_WINCHIN_AD3_LAYERS,
  WinchInAd1Copy,
  WinchInAd1LayerFlags,
  WinchInAd2Copy,
  WinchInAd2LayerFlags,
  WinchInAd3Copy,
  WinchInAd3LayerFlags,
} from '../engine/winchinTimeline';
import {
  DEFAULT_TURNTABLE_COPY,
  DEFAULT_TURNTABLE_LAYERS,
  TURNTABLE_SLOTS,
  TurntableCustomCopy,
  TurntableLayerFlags,
  TurntablePhotoUrls,
  TurntableSlotIndex,
} from '../engine/turntableTimeline';
import {
  DEFAULT_RUNVA13K_COPY,
  DEFAULT_RUNVA13K_LAYERS,
  RUNVA13K_DEFAULT_ASSETS,
  Runva13kCustomCopy,
  Runva13kLayerFlags,
  Runva13kPhotoUrls,
  Runva13kSlotIndex,
} from '../engine/runva13kTimeline';
import {
  DEFAULT_RUNVA_LOGO_COPY,
  DEFAULT_RUNVA_LOGO_LAYERS,
  RUNVA_LOGO_THEMES,
  RunvaLogoCustomCopy,
  RunvaLogoLayerFlags,
  RunvaLogoThemeId,
} from '../engine/runvaLogoTimeline';
import {
  BOESMAN_WAGTAIL_COPY,
  DEFAULT_WAGTAIL_COPY,
  DEFAULT_WAGTAIL_LAYERS,
  WagtailCustomCopy,
  WagtailLayerFlags,
  WagtailPresetId,
} from '../engine/wagtailTimeline';
import {
  BOESMAN_RESISTANCE_COPY,
  DEFAULT_RESISTANCE_COPY,
  DEFAULT_RESISTANCE_LAYERS,
  ResistanceCustomCopy,
  ResistanceLayerFlags,
} from '../engine/resistanceTimeline';
import {
  DEFAULT_KDP_COPY,
  DEFAULT_KDP_LAYERS,
  KdpCustomCopy,
  KdpLayerFlags,
} from '../engine/kdpTimeline';
import {
  DEFAULT_KDP_NUPTSE_COPY,
  DEFAULT_KDP_NUPTSE_LAYERS,
  KdpNuptseCustomCopy,
  KdpNuptseLayerFlags,
} from '../engine/kdpNuptseTimeline';
import {
  DEFAULT_KDP_ARROWS_COPY,
  DEFAULT_KDP_ARROWS_LAYERS,
  KdpArrowsCustomCopy,
  KdpArrowsLayerFlags,
} from '../engine/kdpArrowsTimeline';
import {
  CokeZeroCustomCopy,
  CokeZeroLayerFlags,
  DEFAULT_COKE_ZERO_COPY,
  DEFAULT_COKE_ZERO_LAYERS,
} from '../engine/cokeZeroTimeline';
import {
  DEFAULT_SOFTWAREWOW_COPY,
  DEFAULT_SOFTWAREWOW_LAYERS,
  SoftwareWowCustomCopy,
  SoftwareWowLayerFlags,
} from '../engine/softwareWowTimeline';
import {
  CambridgeAudioCustomCopy,
  CambridgeAudioLayerFlags,
  DEFAULT_CAMBRIDGE_AUDIO_COPY,
  DEFAULT_CAMBRIDGE_AUDIO_LAYERS,
} from '../engine/cambridgeAudioTimeline';
import {
  DEFAULT_VERTICAL_INDEX_COPY,
  DEFAULT_VERTICAL_INDEX_LAYERS,
  VerticalIndexCustomCopy,
  VerticalIndexLayerFlags,
} from '../engine/verticalIndexTimeline';
import {
  DEFAULT_GENERAL_CONDITION_COPY,
  DEFAULT_GENERAL_CONDITION_LAYERS,
  GeneralConditionCustomCopy,
  GeneralConditionLayerFlags,
} from '../engine/generalConditionTimeline';
import {
  DEFAULT_KDP_CLEAN_SEAL_COPY,
  DEFAULT_KDP_CLEAN_SEAL_LAYERS,
  KdpCleanSealCopy,
  KdpCleanSealLayerFlags,
} from '../engine/kdpCleanSealTimeline';
import {
  DEFAULT_POWER_OF_LIGHT_COPY,
  DEFAULT_POWER_OF_LIGHT_LAYERS,
  PowerOfLightCustomCopy,
  PowerOfLightLayerFlags,
} from '../engine/powerOfLightTimeline';
import {
  AnyCaseCustomCopy,
  AnyCaseLayerFlags,
  DEFAULT_ANY_CASE_COPY,
  DEFAULT_ANY_CASE_LAYERS,
} from '../engine/anyCaseTimeline';
import {
  DEFAULT_RICO_SHOWCASE_COPY,
  DEFAULT_RICO_SHOWCASE_LAYERS,
  RicoShowcaseCustomCopy,
  RicoShowcaseLayerFlags,
} from '../engine/ricoShowcaseTimeline';
import {
  AtcSignsCustomCopy,
  AtcSignsLayerFlags,
  DEFAULT_ATC_SIGNS_COPY,
  DEFAULT_ATC_SIGNS_LAYERS,
} from '../engine/atcSignsTimeline';
import {
  DEFAULT_EFS_XTREME_COPY,
  DEFAULT_EFS_XTREME_LAYERS,
  EfsXtremeCustomCopy,
  EfsXtremeLayerFlags,
} from '../engine/efsXtremeTimeline';
import {
  AorLogoCustomCopy,
  AorLogoLayerFlags,
  DEFAULT_AOR_LOGO_COPY,
  DEFAULT_AOR_LOGO_LAYERS,
} from '../engine/aorLogoTimeline';
import {
  DEFAULT_METAL_CARDS_COPY,
  DEFAULT_METAL_CARDS_LAYERS,
  METAL_CARDS_SLOTS,
  MetalCardsCustomCopy,
  MetalCardsLayerFlags,
  MetalCardsSlotKey,
  MetalCardsUrls,
} from '../engine/metalCardsTimeline';
import {
  DEFAULT_VARIANT_WHEEL_COPY,
  DEFAULT_VARIANT_WHEEL_LAYERS,
  VARIANT_WHEEL_SLOTS,
  VariantWheelCustomCopy,
  VariantWheelLayerFlags,
  VariantWheelSlotKey,
  VariantWheelUrls,
  WheelLipFinish,
  WheelSpokeFinish,
} from '../engine/variantWheelTimeline';
import {
  DEFAULT_FUEL_COVERT_COPY,
  DEFAULT_FUEL_COVERT_LAYERS,
  FUEL_COVERT_SLOTS,
  FuelCovertCustomCopy,
  FuelCovertLayerFlags,
  FuelCovertSlotKey,
  FuelCovertUrls,
} from '../engine/fuelCovertTimeline';
import {
  ALINE_DESTINY_SLOTS,
  AlineDestinyCustomCopy,
  AlineDestinyLayerFlags,
  AlineDestinySlotKey,
  AlineDestinyUrls,
  DEFAULT_ALINE_DESTINY_COPY,
  DEFAULT_ALINE_DESTINY_LAYERS,
} from '../engine/alineDestinyTimeline';
import {
  DEFAULT_ORBITAL_COLLAPSE_COPY,
  DEFAULT_ORBITAL_COLLAPSE_LAYERS,
  LunarToneMode,
  ORBITAL_COLLAPSE_SEEDS,
  OrbitalCollapseCustomCopy,
  OrbitalCollapseLayerFlags,
} from '../engine/orbitalCollapseTimeline';
import {
  DEFAULT_HELLA_ANTARES_COPY,
  DEFAULT_HELLA_ANTARES_LAYERS,
  HellaAntaresCustomCopy,
  HellaAntaresLayerFlags,
} from '../engine/hellaAntaresTimeline';
import {
  DEFAULT_STICKMAN_WALK_COPY,
  DEFAULT_STICKMAN_WALK_LAYERS,
  StickmanColorTheme,
  StickmanWalkCustomCopy,
  StickmanWalkLayerFlags,
} from '../engine/stickmanWalkTimeline';
import {
  DEFAULT_HELLO_FLIP_COPY,
  DEFAULT_HELLO_FLIP_LAYERS,
  HelloFlipCustomCopy,
  HelloFlipLayerFlags,
} from '../engine/helloFlipTimeline';
import {
  ComingStretchCustomCopy,
  ComingStretchLayerFlags,
  DEFAULT_COMING_STRETCH_COPY,
  DEFAULT_COMING_STRETCH_LAYERS,
} from '../engine/comingStretchTimeline';
import {
  ComingRibbonsCustomCopy,
  ComingRibbonsLayerFlags,
  DEFAULT_COMING_RIBBONS_COPY,
  DEFAULT_COMING_RIBBONS_LAYERS,
} from '../engine/comingRibbonsTimeline';
import {
  DEFAULT_MAXXIS_RIBBON_COPY,
  DEFAULT_MAXXIS_RIBBON_LAYERS,
  MaxxisRibbonCustomCopy,
  MaxxisRibbonLayerFlags,
} from '../engine/maxxisRibbonTimeline';
import {
  DEFAULT_ROYAL_MILE_COPY,
  DEFAULT_ROYAL_MILE_LAYERS,
  ROYAL_MILE_SLOTS,
  RoyalMileCustomCopy,
  RoyalMileCustomUrls,
  RoyalMileLayerFlags,
  RoyalMileSlotKey,
} from '../engine/royalMileTimeline';
import {
  DEFAULT_ROYAL_SPEC_ASSETS,
  DEFAULT_ROYAL_SPEC_COPY,
  DEFAULT_ROYAL_SPEC_LAYERS,
  RoyalSpecCustomCopy,
  RoyalSpecCustomUrls,
  RoyalSpecLayerFlags,
} from '../engine/royalSpecTimeline';
import {
  DEFAULT_FIT15_COPY,
  DEFAULT_FIT15_LAYERS,
  FitOneFiveCustomCopy,
  FitOneFiveLayerFlags,
} from '../engine/fitOneFiveTimeline';
import {
  DEFAULT_SA_BRIEFING_COPY,
  DEFAULT_SA_BRIEFING_LAYERS,
  SaBriefingCustomCopy,
  SaBriefingLayerFlags,
  SaBriefingTheme,
} from '../engine/saBriefingTimeline';
import { LoadedDrivePhoto } from '../services/googleDriveBoesman';

interface InspectorPanelProps {
  projectId: ProjectId;
  // Project 01: Aesthetic Therapy
  aestheticLayers: LayerFlags;
  onToggleAestheticLayer: (key: keyof LayerFlags) => void;
  aestheticCopy: CustomCopy;
  onChangeAestheticCopy: (patch: Partial<CustomCopy>) => void;
  // Project 02: Made by Google IX
  googleLayers: GoogleLayerFlags;
  onToggleGoogleLayer: (key: keyof GoogleLayerFlags) => void;
  googleCopy: GoogleCustomCopy;
  onChangeGoogleCopy: (patch: Partial<GoogleCustomCopy>) => void;
  // Project 03: Dynamic Stomp Opener
  stompLayers: StompLayerFlags;
  onToggleStompLayer: (key: keyof StompLayerFlags) => void;
  stompCopy: StompCustomCopy;
  onChangeStompCopy: (patch: Partial<StompCustomCopy>) => void;
  // Project 04: Absolute Offroad
  offroadLayers: OffroadLayerFlags;
  onToggleOffroadLayer: (key: keyof OffroadLayerFlags) => void;
  offroadCopy: OffroadCustomCopy;
  onChangeOffroadCopy: (patch: Partial<OffroadCustomCopy>) => void;
  offroadPhotoUrls: OffroadPhotoUrls;
  onUploadOffroadPhoto: (slotIndex: OffroadPhotoSlotIndex, file: File) => void;
  onClearOffroadPhoto: (slotIndex: OffroadPhotoSlotIndex) => void;
  // Project 05: Skyscanner in Motion
  skyLayers: SkyLayerFlags;
  onToggleSkyLayer: (key: keyof SkyLayerFlags) => void;
  skyCopy: SkyCustomCopy;
  onChangeSkyCopy: (patch: Partial<SkyCustomCopy>) => void;
  // Project 06: AutoStore Flow
  autoLayers: AutoLayerFlags;
  onToggleAutoLayer: (key: keyof AutoLayerFlags) => void;
  autoCopy: AutoCustomCopy;
  onChangeAutoCopy: (patch: Partial<AutoCustomCopy>) => void;
  // Project 07: Minimal Kinetic Physics
  minimalLayers: MinimalLayerFlags;
  onToggleMinimalLayer: (key: keyof MinimalLayerFlags) => void;
  minimalCopy: MinimalCustomCopy;
  onChangeMinimalCopy: (patch: Partial<MinimalCustomCopy>) => void;
  // Project 08: Havoline Oil Promo
  havolineLayers: HavolineLayerFlags;
  onToggleHavolineLayer: (key: keyof HavolineLayerFlags) => void;
  havolineCopy: HavolineCustomCopy;
  onChangeHavolineCopy: (patch: Partial<HavolineCustomCopy>) => void;
  havolineBottleUrl: string | null;
  onUploadHavolineBottle: (file: File) => void;
  onClearHavolineBottle: () => void;
  // Project 09: 1968 Dodge Charger Poster
  dodgeLayers: DodgeLayerFlags;
  onToggleDodgeLayer: (key: keyof DodgeLayerFlags) => void;
  dodgeCopy: DodgeCustomCopy;
  onChangeDodgeCopy: (patch: Partial<DodgeCustomCopy>) => void;
  dodgeHeroUrl: string | null;
  onUploadDodgeHero: (file: File) => void;
  onClearDodgeHero: () => void;
  dodgeProfileUrl: string | null;
  onUploadDodgeProfile: (file: File) => void;
  onClearDodgeProfile: () => void;
  // Project 10: Winch-In Ad 01 (MCC Price Ambush)
  winchinAd1Layers: WinchInAd1LayerFlags;
  onToggleWinchInAd1Layer: (key: keyof WinchInAd1LayerFlags) => void;
  winchinAd1Copy: WinchInAd1Copy;
  onChangeWinchInAd1Copy: (patch: Partial<WinchInAd1Copy>) => void;
  winchinAd1ImgUrl: string | null;
  onUploadWinchInAd1Img: (file: File) => void;
  onClearWinchInAd1Img: () => void;
  // Project 11: Winch-In Ad 02 (Runva IP67 Proof)
  winchinAd2Layers: WinchInAd2LayerFlags;
  onToggleWinchInAd2Layer: (key: keyof WinchInAd2LayerFlags) => void;
  winchinAd2Copy: WinchInAd2Copy;
  onChangeWinchInAd2Copy: (patch: Partial<WinchInAd2Copy>) => void;
  winchinAd2ImgUrl: string | null;
  onUploadWinchInAd2Img: (file: File) => void;
  onClearWinchInAd2Img: () => void;
  // Project 12: Winch-In Ad 03 (Built For Africa)
  winchinAd3Layers: WinchInAd3LayerFlags;
  onToggleWinchInAd3Layer: (key: keyof WinchInAd3LayerFlags) => void;
  winchinAd3Copy: WinchInAd3Copy;
  onChangeWinchInAd3Copy: (patch: Partial<WinchInAd3Copy>) => void;
  winchinAd3OverlandUrl: string | null;
  onUploadWinchInAd3Overland: (file: File) => void;
  onClearWinchInAd3Overland: () => void;
  winchinAd3BakkieUrl: string | null;
  onUploadWinchInAd3Bakkie: (file: File) => void;
  onClearWinchInAd3Bakkie: () => void;
  // Project 13: Winch-In Bumper Turntable
  turntableLayers: TurntableLayerFlags;
  onToggleTurntableLayer: (key: keyof TurntableLayerFlags) => void;
  turntableCopy: TurntableCustomCopy;
  onChangeTurntableCopy: (patch: Partial<TurntableCustomCopy>) => void;
  turntablePhotoUrls: TurntablePhotoUrls;
  onUploadTurntablePhoto: (slotIndex: TurntableSlotIndex, file: File) => void;
  onClearTurntablePhoto: (slotIndex: TurntableSlotIndex) => void;
  // Project 14: Winch-In Runva 13000LBS
  runva13kLayers: Runva13kLayerFlags;
  onToggleRunva13kLayer: (key: keyof Runva13kLayerFlags) => void;
  runva13kCopy: Runva13kCustomCopy;
  onChangeRunva13kCopy: (patch: Partial<Runva13kCustomCopy>) => void;
  runva13kPhotoUrls: Runva13kPhotoUrls;
  onUploadRunva13kPhoto: (slotIndex: Runva13kSlotIndex, file: File) => void;
  onClearRunva13kPhoto: (slotIndex: Runva13kSlotIndex) => void;
  // Project 15: Runva Kinetic Logo Reveal
  runvaLogoLayers: RunvaLogoLayerFlags;
  onToggleRunvaLogoLayer: (key: keyof RunvaLogoLayerFlags) => void;
  runvaLogoCopy: RunvaLogoCustomCopy;
  onChangeRunvaLogoCopy: (patch: Partial<RunvaLogoCustomCopy>) => void;
  // Project 16: Wagtail Multiscreen Opener + Boesman LC79 Google Drive Media
  wagtailLayers: WagtailLayerFlags;
  onToggleWagtailLayer: (key: keyof WagtailLayerFlags) => void;
  wagtailCopy: WagtailCustomCopy;
  onChangeWagtailCopy: (patch: Partial<WagtailCustomCopy>) => void;
  wagtailPreset: WagtailPresetId;
  onApplyWagtailPreset: (preset: WagtailPresetId) => void;
  driveFolderInput: string;
  onChangeDriveFolderInput: (value: string) => void;
  driveUserEmail: string | null;
  driveLoading: boolean;
  driveProgress: { loaded: number; total: number } | null;
  driveError: string | null;
  wagtailDrivePhotos: LoadedDrivePhoto[];
  onDriveSignInAndLoad: () => void;
  onReloadDriveFolder: () => void;
  onDriveSignOut: () => void;
  onUploadLocalWagtailPhotos: (files: FileList) => void;
  onShuffleWagtailPhotos: () => void;
  onClearWagtailPhotos: () => void;
  // Project 18: Illuzion × Zephyrtone: Resistance
  resistanceLayers: ResistanceLayerFlags;
  onToggleResistanceLayer: (key: keyof ResistanceLayerFlags) => void;
  resistanceCopy: ResistanceCustomCopy;
  onChangeResistanceCopy: (patch: Partial<ResistanceCustomCopy>) => void;
  resistanceCustomPhotos: LoadedDrivePhoto[];
  onUploadResistancePhotos: (files: FileList) => void;
  onClearResistancePhotos: () => void;
  // Project 20: Krugersdorp Painting — Modular Roof
  kdpLayers: KdpLayerFlags;
  onToggleKdpLayer: (key: keyof KdpLayerFlags) => void;
  kdpCopy: KdpCustomCopy;
  onChangeKdpCopy: (patch: Partial<KdpCustomCopy>) => void;
  kdpCustomPhotos: LoadedDrivePhoto[];
  onUploadKdpPhotos: (files: FileList) => void;
  onClearKdpPhotos: () => void;
  // Project 21: Krugersdorp Painting — Roof Grid (9:16 Nuptse)
  kdpNuptseLayers: KdpNuptseLayerFlags;
  onToggleKdpNuptseLayer: (key: keyof KdpNuptseLayerFlags) => void;
  kdpNuptseCopy: KdpNuptseCustomCopy;
  onChangeKdpNuptseCopy: (patch: Partial<KdpNuptseCustomCopy>) => void;
  // Project 22: Krugersdorp Painting — Dual-Arrow Split
  kdpArrowsLayers: KdpArrowsLayerFlags;
  onToggleKdpArrowsLayer: (key: keyof KdpArrowsLayerFlags) => void;
  kdpArrowsCopy: KdpArrowsCustomCopy;
  onChangeKdpArrowsCopy: (patch: Partial<KdpArrowsCustomCopy>) => void;
  // Project 23: Coca-Cola Zero Sugar Zero Caffeine
  cokeZeroLayers: CokeZeroLayerFlags;
  onToggleCokeZeroLayer: (key: keyof CokeZeroLayerFlags) => void;
  cokeZeroCopy: CokeZeroCustomCopy;
  onChangeCokeZeroCopy: (patch: Partial<CokeZeroCustomCopy>) => void;
  // Project 24: SoftwareWOW! Ordinary Design Reel
  softwareWowLayers: SoftwareWowLayerFlags;
  onToggleSoftwareWowLayer: (key: keyof SoftwareWowLayerFlags) => void;
  softwareWowCopy: SoftwareWowCustomCopy;
  onChangeSoftwareWowCopy: (patch: Partial<SoftwareWowCustomCopy>) => void;
  softwareWowPhotos: LoadedDrivePhoto[];
  onUploadSoftwareWowPhotos: (files: FileList) => void;
  onClearSoftwareWowPhotos: () => void;
  // Project 25: Cambridge Audio Modular Hi-Fi Carousel
  cambridgeAudioLayers: CambridgeAudioLayerFlags;
  onToggleCambridgeAudioLayer: (key: keyof CambridgeAudioLayerFlags) => void;
  cambridgeAudioCopy: CambridgeAudioCustomCopy;
  onChangeCambridgeAudioCopy: (patch: Partial<CambridgeAudioCustomCopy>) => void;
  cambridgeAudioPhotos: LoadedDrivePhoto[];
  onUploadCambridgeAudioPhotos: (files: FileList) => void;
  onClearCambridgeAudioPhotos: () => void;
  // Project 26: Editorial Vertical Accordion Index
  verticalIndexLayers: VerticalIndexLayerFlags;
  onToggleVerticalIndexLayer: (key: keyof VerticalIndexLayerFlags) => void;
  verticalIndexCopy: VerticalIndexCustomCopy;
  onChangeVerticalIndexCopy: (patch: Partial<VerticalIndexCustomCopy>) => void;
  verticalIndexPhotos: LoadedDrivePhoto[];
  onUploadVerticalIndexPhotos: (files: FileList) => void;
  onClearVerticalIndexPhotos: () => void;
  // Project 27: General Condition Spatial Exhibition Reel
  generalConditionLayers: GeneralConditionLayerFlags;
  onToggleGeneralConditionLayer: (key: keyof GeneralConditionLayerFlags) => void;
  generalConditionCopy: GeneralConditionCustomCopy;
  onChangeGeneralConditionCopy: (patch: Partial<GeneralConditionCustomCopy>) => void;
  generalConditionPhotos: LoadedDrivePhoto[];
  onUploadGeneralConditionPhotos: (files: FileList) => void;
  onClearGeneralConditionPhotos: () => void;
  // Project 28: Krugersdorp Painting — We Clean, We Seal, We Paint (Fluid)
  kdpCleanSealLayers: KdpCleanSealLayerFlags;
  onToggleKdpCleanSealLayer: (key: keyof KdpCleanSealLayerFlags) => void;
  kdpCleanSealCopy: KdpCleanSealCopy;
  onChangeKdpCleanSealCopy: (patch: Partial<KdpCleanSealCopy>) => void;
  // Project 29: Power of Light: Chromatic Slit & Orb
  powerOfLightLayers: PowerOfLightLayerFlags;
  onTogglePowerOfLightLayer: (key: keyof PowerOfLightLayerFlags) => void;
  powerOfLightCopy: PowerOfLightCustomCopy;
  onChangePowerOfLightCopy: (patch: Partial<PowerOfLightCustomCopy>) => void;
  // Project 30: Any Case / Any Need: 3D Obsidian Ring
  anyCaseLayers: AnyCaseLayerFlags;
  onToggleAnyCaseLayer: (key: keyof AnyCaseLayerFlags) => void;
  anyCaseCopy: AnyCaseCustomCopy;
  onChangeAnyCaseCopy: (patch: Partial<AnyCaseCustomCopy>) => void;
  // Project 31: Rico® Showcase 08: Swiss Portfolio Grid
  ricoShowcaseLayers: RicoShowcaseLayerFlags;
  onToggleRicoShowcaseLayer: (key: keyof RicoShowcaseLayerFlags) => void;
  ricoShowcaseCopy: RicoShowcaseCustomCopy;
  onChangeRicoShowcaseCopy: (patch: Partial<RicoShowcaseCustomCopy>) => void;
  ricoShowcasePhotos: LoadedDrivePhoto[];
  onUploadRicoShowcasePhotos: (files: FileList) => void;
  onClearRicoShowcasePhotos: () => void;
  // Project 32: Alberton Tyre Clinic: 6 Signs To Visit Us
  atcSignsLayers: AtcSignsLayerFlags;
  onToggleAtcSignsLayer: (key: keyof AtcSignsLayerFlags) => void;
  atcSignsCopy: AtcSignsCustomCopy;
  onChangeAtcSignsCopy: (patch: Partial<AtcSignsCustomCopy>) => void;
  atcSignsPhotos: LoadedDrivePhoto[];
  onUploadAtcSignsPhotos: (files: FileList) => void;
  onClearAtcSignsPhotos: () => void;
  // Project 33: EFS X-Treme: Obsidian Studio Shock Reveal
  efsXtremeLayers: EfsXtremeLayerFlags;
  onToggleEfsXtremeLayer: (key: keyof EfsXtremeLayerFlags) => void;
  efsXtremeCopy: EfsXtremeCustomCopy;
  onChangeEfsXtremeCopy: (patch: Partial<EfsXtremeCustomCopy>) => void;
  efsXtremeShockUrl: string | null;
  onUploadEfsXtremeShock: (file: File) => void;
  onClearEfsXtremeShock: () => void;
  // Project 34: Absolute Offroad (AOR): Kinetic Monogram Reveal
  aorLogoLayers: AorLogoLayerFlags;
  onToggleAorLogoLayer: (key: keyof AorLogoLayerFlags) => void;
  aorLogoCopy: AorLogoCustomCopy;
  onChangeAorLogoCopy: (patch: Partial<AorLogoCustomCopy>) => void;
  aorLogoCustomUrl: string | null;
  onUploadAorLogo: (file: File) => void;
  onClearAorLogo: () => void;
  // Project 35: 3D Metallic Bank Cards Showcase
  metalCardsLayers: MetalCardsLayerFlags;
  onToggleMetalCardsLayer: (key: keyof MetalCardsLayerFlags) => void;
  metalCardsCopy: MetalCardsCustomCopy;
  onChangeMetalCardsCopy: (patch: Partial<MetalCardsCustomCopy>) => void;
  metalCardsUrls: MetalCardsUrls;
  onUploadMetalCardSlot: (slot: MetalCardsSlotKey, file: File) => void;
  onClearMetalCardSlot: (slot: MetalCardsSlotKey) => void;
  // Project 36: Variant HKN // 3P — 3D Forged Wheel Commercial
  variantWheelLayers: VariantWheelLayerFlags;
  onToggleVariantWheelLayer: (key: keyof VariantWheelLayerFlags) => void;
  variantWheelCopy: VariantWheelCustomCopy;
  onChangeVariantWheelCopy: (patch: Partial<VariantWheelCustomCopy>) => void;
  variantWheelUrls: VariantWheelUrls;
  onUploadVariantWheelSlot: (slot: VariantWheelSlotKey, file: File) => void;
  onClearVariantWheelSlot: (slot: VariantWheelSlotKey) => void;
  // Project 37: Fuel Off-Road COVERT D694 — Editorial Mag Drop
  fuelCovertLayers: FuelCovertLayerFlags;
  onToggleFuelCovertLayer: (key: keyof FuelCovertLayerFlags) => void;
  fuelCovertCopy: FuelCovertCustomCopy;
  onChangeFuelCovertCopy: (patch: Partial<FuelCovertCustomCopy>) => void;
  fuelCovertUrls: FuelCovertUrls;
  onUploadFuelCovertSlot: (slot: FuelCovertSlotKey, file: File) => void;
  onClearFuelCovertSlot: (slot: FuelCovertSlotKey) => void;
  alineDestinyLayers: AlineDestinyLayerFlags;
  onToggleAlineDestinyLayer: (key: keyof AlineDestinyLayerFlags) => void;
  alineDestinyCopy: AlineDestinyCustomCopy;
  onChangeAlineDestinyCopy: (patch: Partial<AlineDestinyCustomCopy>) => void;
  alineDestinyUrls: AlineDestinyUrls;
  onUploadAlineDestinySlot: (slot: AlineDestinySlotKey, file: File) => void;
  onClearAlineDestinySlot: (slot: AlineDestinySlotKey) => void;
  orbitalCollapseLayers: OrbitalCollapseLayerFlags;
  onToggleOrbitalCollapseLayer: (key: keyof OrbitalCollapseLayerFlags) => void;
  orbitalCollapseCopy: OrbitalCollapseCustomCopy;
  onChangeOrbitalCollapseCopy: (patch: Partial<OrbitalCollapseCustomCopy>) => void;
  hellaAntaresLayers: HellaAntaresLayerFlags;
  onToggleHellaAntaresLayer: (key: keyof HellaAntaresLayerFlags) => void;
  hellaAntaresCopy: HellaAntaresCustomCopy;
  onChangeHellaAntaresCopy: (patch: Partial<HellaAntaresCustomCopy>) => void;
  stickmanWalkLayers: StickmanWalkLayerFlags;
  onToggleStickmanWalkLayer: (key: keyof StickmanWalkLayerFlags) => void;
  stickmanWalkCopy: StickmanWalkCustomCopy;
  onChangeStickmanWalkCopy: (patch: Partial<StickmanWalkCustomCopy>) => void;
  saBriefingLayers: SaBriefingLayerFlags;
  onToggleSaBriefingLayer: (key: keyof SaBriefingLayerFlags) => void;
  saBriefingCopy: SaBriefingCustomCopy;
  onChangeSaBriefingCopy: (patch: Partial<SaBriefingCustomCopy>) => void;
  helloFlipLayers: HelloFlipLayerFlags;
  onToggleHelloFlipLayer: (key: keyof HelloFlipLayerFlags) => void;
  helloFlipCopy: HelloFlipCustomCopy;
  onChangeHelloFlipCopy: (patch: Partial<HelloFlipCustomCopy>) => void;
  comingStretchLayers: ComingStretchLayerFlags;
  onToggleComingStretchLayer: (key: keyof ComingStretchLayerFlags) => void;
  comingStretchCopy: ComingStretchCustomCopy;
  onChangeComingStretchCopy: (patch: Partial<ComingStretchCustomCopy>) => void;
  comingRibbonsLayers: ComingRibbonsLayerFlags;
  onToggleComingRibbonsLayer: (key: keyof ComingRibbonsLayerFlags) => void;
  comingRibbonsCopy: ComingRibbonsCustomCopy;
  onChangeComingRibbonsCopy: (patch: Partial<ComingRibbonsCustomCopy>) => void;
  maxxisRibbonLayers: MaxxisRibbonLayerFlags;
  onToggleMaxxisRibbonLayer: (key: keyof MaxxisRibbonLayerFlags) => void;
  maxxisRibbonCopy: MaxxisRibbonCustomCopy;
  onChangeMaxxisRibbonCopy: (patch: Partial<MaxxisRibbonCustomCopy>) => void;
  royalMileLayers: RoyalMileLayerFlags;
  onToggleRoyalMileLayer: (key: keyof RoyalMileLayerFlags) => void;
  royalMileCopy: RoyalMileCustomCopy;
  onChangeRoyalMileCopy: (patch: Partial<RoyalMileCustomCopy>) => void;
  royalMileUrls: RoyalMileCustomUrls;
  onUploadRoyalMileImage: (key: RoyalMileSlotKey, file: File) => void;
  onClearRoyalMileImage: (key: RoyalMileSlotKey) => void;
  royalSpecLayers: RoyalSpecLayerFlags;
  onToggleRoyalSpecLayer: (key: keyof RoyalSpecLayerFlags) => void;
  royalSpecCopy: RoyalSpecCustomCopy;
  onChangeRoyalSpecCopy: (patch: Partial<RoyalSpecCustomCopy>) => void;
  royalSpecUrls: RoyalSpecCustomUrls;
  onUploadRoyalSpecImage: (key: keyof RoyalSpecCustomUrls, file: File) => void;
  onClearRoyalSpecImage: (key: keyof RoyalSpecCustomUrls) => void;
  fit15Layers: FitOneFiveLayerFlags;
  onToggleFit15Layer: (key: keyof FitOneFiveLayerFlags) => void;
  fit15Copy: FitOneFiveCustomCopy;
  onChangeFit15Copy: (patch: Partial<FitOneFiveCustomCopy>) => void;
  onResetCurrent: () => void;
}

const AESTHETIC_LAYER_ITEMS: { key: keyof LayerFlags; label: string; detail: string }[] = [
  { key: 'outerBloom', label: 'Multi-Pass Gaussian Bloom', detail: 'Wide cobalt cloud + soft spectral halos' },
  { key: 'coreRim', label: 'White-Hot Iridescent Rim', detail: '2.4px razor conic perimeter highlight' },
  { key: 'cameraMotion', label: '2.5D Camera Rig', detail: 'Dutch roll, push-in & 2.15× macro pull-back' },
  { key: 'typingSpark', label: 'Electric Typing Sparks', detail: 'Cyan plasma cursor & jittering glyph echoes' },
  { key: 'wireframeCursor', label: 'Hollow Delta Pointer', detail: 'Custom outlined vector cursor spline' },
  { key: 'uiChrome', label: 'Prompt Box Chrome', detail: 'Paperclip pill, selector chevron & plus icon' },
  { key: 'ambientLetterbox', label: 'Ambient Letterbox Wash', detail: 'Subtle indigo/violet reflection bars (9:16)' },
  { key: 'captionOverlay', label: 'Reel Caption Text', detail: 'Optional "Download Link Below" reference label' },
];

const GOOGLE_LAYER_ITEMS: { key: keyof GoogleLayerFlags; label: string; detail: string }[] = [
  { key: 'camera3D', label: '3D Pitch, Yaw & Barrel Rig', detail: 'Perspective flips, curved fans & lens warps' },
  { key: 'geminiGradients', label: 'Gemini Spectral Gradients', detail: 'Electric Blue → Lavender → Coral sweeps' },
  { key: 'opticalBlurGlow', label: 'Optical Spotlight & Bokeh', detail: 'P[IX]el blur isolation & 3D ribbon mist' },
  { key: 'polarityFlashes', label: 'White-Mode Polarity Flashes', detail: 'Black ↔ luminous cloud-white portal inversions' },
  { key: 'phoneSilhouette', label: 'Pixel Phone Rim Silhouette', detail: 'Orbiting metallic bezel specular around "I"' },
];

const STOMP_LAYER_ITEMS: { key: keyof StompLayerFlags; label: string; detail: string }[] = [
  { key: 'cinemaPlates', label: '15 Procedural Cinema Plates', detail: 'Sunset city, neon diamond, purple ink & dancers' },
  { key: 'slitTransitions', label: 'Center-Slit & Stair Curtains', detail: '7× horizontal split ribbons & column polarity wipes' },
  { key: 'knockoutMasks', label: 'Video-in-Text Knockouts', detail: 'Live footage composited inside "New" & "Promo"' },
  { key: 'kineticCamera', label: 'Stomp Scale, Tilt & Marquee', detail: '4.6× slam zooms, rotating lilac card & scale jumps' },
  { key: 'filmGrade', label: 'Cinema Vignette & Grade', detail: 'Optical edge falloff across procedural plates' },
];

const OFFROAD_LAYER_ITEMS: { key: keyof OffroadLayerFlags; label: string; detail: string }[] = [
  { key: 'forgePalette', label: 'Forge Amber & Titanium Theme', detail: 'Off = original Aesthetic Therapy cobalt/magenta aura' },
  { key: 'outerBloom', label: 'Multi-Pass Conic Glow Bloom', detail: 'Velvet orbiting aura around the LC79 prompt box' },
  { key: 'cameraMotion', label: '2.5D Rig & Still-Photo Motion', detail: 'Dutch roll + dolly zoom & slider pans on still photos' },
  { key: 'typingSpark', label: '6-Lug Hub & Crosshair Sparks', detail: 'LC79 locking-hub compass & tactical weld reticle' },
  { key: 'uiChrome', label: 'LC79 Chrome & Send (↑) Launch', detail: 'LC79 Double Cab, LDX-GEN2 pills & Send click' },
  { key: 'stompSlits', label: 'Alternating H/V Split Cards', detail: 'Editorial cards split open horizontally & vertically' },
  { key: 'blueprintPlates', label: 'Shot Guide Placeholders', detail: 'Clean shot framing cues before uploading photos' },
];

const SKY_LAYER_ITEMS: { key: keyof SkyLayerFlags; label: string; detail: string }[] = [
  { key: 'emphasisedEasing', label: 'Emphasised Easing Curve', detail: 'cubic-bezier(0.38, 0.00, 0.04, 1.00) vs standard' },
  { key: 'bentoCamera', label: 'Elastic Bento-Wall Camera', detail: 'Live column-weight morphing & 2D grid travel' },
  { key: 'motionGrids', label: 'Blueprint Motion Grids', detail: 'Safe-area morph grid, co-brand axes & logo rays' },
  { key: 'parallax3D', label: '3D Z-Depth Parallax Planes', detail: 'Isometric 3-plane separation in Act 05' },
  { key: 'scenicPlates', label: 'Procedural Travel Plates', detail: 'Black-sand beach, surfer, Tokyo dusk & concourse' },
  { key: 'deviceFrames', label: 'Mobile & OOH Device Bezels', detail: 'iPhone frames, escalators & subway lightboxes' },
];

const AUTO_LAYER_ITEMS: { key: keyof AutoLayerFlags; label: string; detail: string }[] = [
  { key: 'fluidCurves', label: 'Fluid Mechanical Bezier Curves', detail: 'Kurppa Hosk cubic-bezier(0.22, 1, 0.36, 1) ease' },
  { key: 'conveyorCards', label: 'Horizontal Conveyor Card Rail', detail: 'Act 01 rounded card belt gliding into crimson flow' },
  { key: 'spectrumMorph', label: '10-Bar Crimson Spectrum Morph', detail: 'Radial accordion pill expansion from white to black' },
  { key: 'telemetryGlass', label: 'Frosted Telemetry Glass Cards', detail: 'Live 38.72%→38.83% counter & System uptime graph' },
  { key: 'productObjects', label: '3D Matte Earbuds & Sneaker', detail: 'Sculptural shaded earbuds & red-heel athletic shoe' },
  { key: 'proceduralPlates', label: 'Warehouse & Robotics Plates', detail: 'R5 cube grid, conveyor, engineer, portrait & masonry' },
];

const MINIMAL_LAYER_ITEMS: { key: keyof MinimalLayerFlags; label: string; detail: string }[] = [
  { key: 'physicsParticles', label: 'Physics Bubbles, Map & Tank', detail: '195 wreath bubbles, 260 map dots, 178-ball gravity box & sand' },
  { key: 'trimPathLines', label: 'Trim-Path Vectors & Warp Rays', detail: 'Barbell bar, globe orbit, twin sine waves, warp lines & hourglass' },
  { key: 'radialForcefield', label: 'Radial Forcefield Shockwave', detail: 'Expanding circular boundary pushing the 15×8 dot lattice' },
  { key: 'orbitalMotion', label: 'Planetary Satellites & Moons', detail: 'Quality, Reliability, Creative & Speed orbits around core' },
  { key: 'motionBlurTrails', label: 'Velocity & Spin Motion Blur', detail: 'Parabolic dot smear and 5-tap barbell propeller trails' },
  { key: 'typographicMasks', label: 'Slit, Polar & Soft-Edge Masks', detail: 'Barbell angular wipe, center-slit split & feathered sweeps' },
];

const HAVOLINE_LAYER_ITEMS: { key: keyof HavolineLayerFlags; label: string; detail: string }[] = [
  { key: 'studioBacklight', label: 'Warm Studio Radial Halo', detail: 'Peach-coral studio spotlight tracking behind the bottle' },
  { key: 'directionalMotionBlur', label: 'Directional & Macro Slam Blur', detail: '9-tap whip-pan, vertical rocket & 3.6× zoom-slam smear' },
  { key: 'featureIcons', label: 'Gold Feature Vector Icons', detail: 'Shield+gears, oil-flow arrows & V-twin engine pistons' },
  { key: 'opposingHeadlineSlides', label: 'Opposing Headline Slide-In', detail: 'Line 1 enters from right while Line 2 enters from left' },
  { key: 'contactShadow', label: 'Bottle Floor Contact Shadow', detail: 'Soft dark-red studio shadow beneath upright bottle shots' },
  { key: 'endcardLockup', label: 'Caltex Havoline Endcard', detail: 'Act 07 flat red brand lockup & Caltex Star emblem' },
];

const DODGE_LAYER_ITEMS: { key: keyof DodgeLayerFlags; label: string; detail: string }[] = [
  { key: 'sunDisc', label: '61° Diagonal Mustard Sun', detail: 'Constant-radius (173 px) rising & setting disc behind rear fender' },
  { key: 'windowTransparency', label: 'Cabin Glass Alpha Pass', detail: 'Sun disc & paper backdrop shining through rear & side windows' },
  { key: 'heroTypography', label: 'Wide DODGE / CHARGER Type', detail: 'Right-to-left staggered tracking glide & unified 200 ms fade' },
  { key: 'miniProfileCar', label: 'Tire-Anchored Side Profile', detail: 'Top mini Charger scaling cleanly from y = 208 ground line' },
  { key: 'specMaskReveal', label: 'Masked 1968 | V8 | 375 HP', detail: 'Overflow-clipped downward token drop & reverse upward retract' },
  { key: 'vintageFilmDust', label: '15 fps 16 mm Film Dust', detail: 'Procedural archival flecks, organic blotches & micro-fibers' },
];

const WINCHIN_AD1_LAYER_ITEMS: { key: keyof WinchInAd1LayerFlags; label: string; detail: string }[] = [
  { key: 'stompHook', label: '125 BPM Price-Ambush Stomp', detail: 'WHY PAY → R66,995 → FOR A BARE → BULLBAR?' },
  { key: 'barbellWipe', label: '180° Motion-Blurred Barbell Wipe', detail: '5-tap rotational polar wipe revealing MCC Post Type bar' },
  { key: 'telemetryCounter', label: 'Rolling ZAR Telemetry Counter', detail: 'Frosted glass odometer rolling R66,995 → R24,995' },
  { key: 'specIcons', label: 'Opposing Slide Spec Icons', detail: 'ADR69 shield, lights + 3× bash plates & 12,000 lb cradle' },
  { key: 'inlineBundleSplit', label: 'AutoStore Inline Bundle Split', detail: 'MCC + Runva 11XPS + 9" W-Spotties = R46,485 cards' },
  { key: 'spectrumEndcard', label: '10-Bar Spectrum & Steel Badge', detail: 'Yellow/crimson accordion wipe into official Winch-In PNG' },
];

const WINCHIN_AD2_LAYER_ITEMS: { key: keyof WinchInAd2LayerFlags; label: string; detail: string }[] = [
  { key: 'waterForcefield', label: '180-Particle IP67 Forcefield', detail: 'Turbulent water droplets repelled by 1M DEPTH shockwave' },
  { key: 'macroSlamBlur', label: '3.6× Macro Winch Slam-Out', detail: '7-tap radial motion-blur pull-back onto Runva 11XPS' },
  { key: 'counterPanDetails', label: 'Counter-Panning In-Box Kit', detail: 'Opposing -115 px/s & +88 px/s synthetic kit bands' },
  { key: 'elasticBentoWall', label: 'Elastic 3-Tile Warranty Bento', detail: 'Lifetime Mechanical, 5-Yr Electrical & Alrode Spares' },
  { key: 'polarityFlash', label: 'Black ↔ White Polarity Flash', detail: '120 ms optical inversion punching R14,495 savings' },
  { key: 'badgeEndcard', label: 'Official Winch-In Steel Badge', detail: 'Brushed steel emblem with specular metallic sweep' },
];

const WINCHIN_AD3_LAYER_ITEMS: { key: keyof WinchInAd3LayerFlags; label: string; detail: string }[] = [
  { key: 'promptBoxIntro', label: '2.5D Prompt Box & Send (↑)', detail: 'Orbiting safety-yellow bloom typing 60-sec camp search' },
  { key: 'splitOpenCards', label: 'Alternating H/V Split Cards', detail: 'Wild Land RTT, Flex KID75 -20°C & Predator Racks' },
  { key: 'posterDissolveSun', label: '100 ms Dissolve & 61° Sun', detail: 'Yellow → archival paper dissolve, 88% whip & rising sun' },
  { key: 'wideGlidingType', label: 'Wide Gliding Poster Type', detail: 'WINCH-IN / BUILT FOR AFRICA staggered tracking glide' },
  { key: 'maskedSpecStrip', label: 'Masked ADR69 | IP67 | ALRODE', detail: 'Tire-anchored side rig & overflow-clipped token drop' },
  { key: 'vintageFilmDust', label: '15 fps 16 mm Archival Dust', detail: 'Authentic vintage flecks & micro-fibers over poster finale' },
];

const TURNTABLE_LAYER_ITEMS: { key: keyof TurntableLayerFlags; label: string; detail: string }[] = [
  { key: 'greyDisc', label: 'Off-Center #CCCCC9 Disc', detail: 'Fixed studio circle (cx=69.2, cy=644.1, R=343)' },
  { key: 'colorSwatches', label: '4 Shadow-Sinking Swatches', detail: 'Static bottom-right dots matching each matte backdrop' },
  { key: 'cornerBrandMark', label: 'Bottom-Right Brand Mark', detail: 'Persistent WINCH-IN lockup above the 4 color dots' },
  { key: 'placeholderGuides', label: 'Placeholder Slot Guides', detail: 'Dashed framing & slot labels before uploading PNGs' },
  { key: 'ecgPulseSweeps', label: '4× QRS ECG Laser Sweeps', detail: 'Yellow, Crimson, Cyan & flat White pulse beams (7.67–8.82s)' },
  { key: 'endcardLogoPill', label: 'Dual-Pass Logo & Pill', detail: '25fps trim-path WINCH-IN + expanding WINCH-IN.CO.ZA pill' },
];

const RUNVA13K_LAYER_ITEMS: { key: keyof Runva13kLayerFlags; label: string; detail: string }[] = [
  { key: 'outerBloom', label: 'Spectral Aura & Studio Rim', detail: '4-pass Apple-style prompt bloom & dark studio rim light' },
  { key: 'coreRim', label: 'White-Hot Perimeter Rim', detail: '2.4px iridescent conic outline & macro corner trace' },
  { key: 'cameraMotion', label: '2.5D Dutch Roll & Push-In', detail: 'Aesthetic Therapy camera rig + slow studio push-in' },
  { key: 'typingSpark', label: 'Cyan Typing Plasma Sparks', detail: 'Precision crosshair spark & electric glyph micro-echoes' },
  { key: 'uiChrome', label: 'Search Icon & Send (↑)', detail: 'Search lens mark & clickable Send button inside search bar' },
  { key: 'wireframeCursor', label: 'Hollow Wireframe Cursor', detail: 'Animated cursor glide & click launch at 7.18s' },
  { key: 'splitTransitions', label: 'H/V Center Splits & Curtain', detail: 'Horizontal/vertical splits & 5-column endcard wipe' },
  { key: 'studioShadows', label: 'Grounded Floor Shadows', detail: 'Multi-layer elliptical contact shadows under PNGs' },
];

const RUNVA13K_PHOTO_SLOTS: { slotIndex: Runva13kSlotIndex; label: string; defaultSrc: string }[] = [
  { slotIndex: 0, label: 'Hero Winch', defaultSrc: RUNVA13K_DEFAULT_ASSETS.heroWinch },
  { slotIndex: 1, label: '01 Billet Hook', defaultSrc: RUNVA13K_DEFAULT_ASSETS.hook },
  { slotIndex: 2, label: '02 Hawse Fairlead', defaultSrc: RUNVA13K_DEFAULT_ASSETS.fairlead },
  { slotIndex: 3, label: '03 IP67 Control Box', defaultSrc: RUNVA13K_DEFAULT_ASSETS.controlBox },
  { slotIndex: 4, label: '04 Free-Spool Clutch', defaultSrc: RUNVA13K_DEFAULT_ASSETS.clutch },
];

const RUNVA_LOGO_LAYER_ITEMS: { key: keyof RunvaLogoLayerFlags; label: string; detail: string }[] = [
  { key: 'invertFlashes', label: 'Polarity-Invert Strobes', detail: '1–2 frame full-screen contrast inversions on impacts' },
  { key: 'ghostWireframes', label: '1px Alpha-Edge Wireframes', detail: 'Auto-extracted crisp outline trails on tile, R & Runva' },
  { key: 'sliceGlitch', label: '7-Band Kinetic Slice Glitch', detail: 'Horizontal per-glyph displacement during assembly & exit' },
  { key: 'speedLines', label: 'Diagonal & Laser Speed-Lines', detail: '3-line plunge vectors & horizontal scanlines' },
  { key: 'watermarkParallax', label: 'Oversized Parallax Watermark', detail: 'Subtle dark matte drifting R geometry behind stage' },
  { key: 'ardvSubline', label: 'ARDV Center-Out Subline', detail: 'Symmetrical hairline & wide-tracked subtitle below Runva' },
  { key: 'microSparks', label: 'Digital Micro-Spark Flecks', detail: 'Crisp high-energy pixel flecks on strobes & warnings' },
];

const RUNVA_LOGO_THEME_LIST: RunvaLogoThemeId[] = [
  'weave-ice',
  'runva-crimson',
  'winchin-yellow',
  'titanium-chrome',
  'ardv-light',
];

const WAGTAIL_LAYER_ITEMS: { key: keyof WagtailLayerFlags; label: string; detail: string }[] = [
  { key: 'editorialPlates', label: '38 Editorial Photo Plates', detail: 'Clean extracted photography across all 8 acts' },
  { key: 'polarityWipes', label: 'White ↔ Obsidian Polarity Wipes', detail: 'WAGTAIL L→R sweep, MULTISCREEN & MIKE GREEN drops' },
  { key: 'marqueeRibbons', label: 'Marquees & Ticker Ribbons', detail: 'AWESOME rails, #INSPIRATION tickers & DYNA/MIC outlines' },
  { key: 'concentricTunnel', label: '6-Layer MOOD. Optical Tunnel', detail: 'Staggered concentric picture-in-picture zoom-out' },
  { key: 'multiscreenGrids', label: '3×2 & 3×3 Multiscreen Cameras', detail: 'Smooth pull-out grid walls & corner dive transitions' },
  { key: 'knockoutType', label: 'MODERN Live Photo-Knockout', detail: 'Offscreen destination-in photography inside glyphs' },
  { key: 'centerSlitSplits', label: 'Center-Slit Split Transitions', detail: 'Red NEW & FOLLOW US horizontal center-out reveals' },
  { key: 'filmGrain', label: '24fps Editorial Film Grain', detail: 'Subtle cinema texture across matte & photo frames' },
];

const RESISTANCE_LAYER_ITEMS: { key: keyof ResistanceLayerFlags; label: string; detail: string }[] = [
  { key: 'footagePlates', label: '35 Live Concert Plates', detail: 'Neutralized concert shots & custom photo injection' },
  { key: 'triptychSplits', label: '3-Panel Filmstrip Triptychs', detail: '6 stacked 3× horizontal split windows with matte bars' },
  { key: 'colorGrading', label: '3-Regime Steel-Blue ↔ B&W LUT', detail: 'Ice Blue → Pure B&W (R=G=B) → Midnight Steel-Blue' },
  { key: 'strobeFlashes', label: 'Beat Strobes & 16mm "30" Flash', detail: 'Intro & crowd strobes + n=184/188 leader punch-hole' },
  { key: 'analogFilmDamage', label: 'Continuous 16mm Film Damage', detail: 'Dashed white splice lines, curved hairs & emulsion dust' },
  { key: 'kineticTypography', label: 'Hard-Cut Center Typography', detail: 'RESISTANCE, ZEPHYRTONE, split Date/Time & Venue info' },
  { key: 'brandBadges', label: 'Brand Lockups & Red Ticket CTA', detail: 'ILLUZION ghost watermark, ∞ incognito & bookmyshow pill' },
  { key: 'cameraRamps', label: 'Whip Blurs, Shake & Stutter', detail: 'Handheld concert vibration, whip smears & 12/15fps steps' },
];

const KDP_LAYER_ITEMS: { key: keyof KdpLayerFlags; label: string; detail: string }[] = [
  { key: 'rollerIntro', label: 'Paint-Roller Curtain Intro', detail: 'Official KDP roller wiping #EBEADD linen across charcoal' },
  { key: 'modularPortals', label: 'PAC ■ NYC Modular Portals', detail: 'Exact 0.76→0.16 cubic-bezier caliper square & dive' },
  { key: 'flankingType', label: 'Flanking KDP ■ ROOF Type', detail: 'Wide architectural sans pushed cleanly apart by portals' },
  { key: 'fourTileAccordion', label: '4-Tile Asymmetric Accordion', detail: 'Staggered 90:174:55:138 roof prep, roller, spray & finish' },
  { key: 'photoPlates', label: 'Roof Painting Photography', detail: '5 high-res Highveld roof plates & custom uploads' },
  { key: 'paperGrain', label: 'Archival Linen Grain', detail: 'Subtle gallery paper texture on warm #EBEADD canvas' },
  { key: 'outroLogo', label: 'Official KDP Charcoal Outro', detail: 'Warm linen paint-roller logo & West Rand service lockup' },
];

const KDP_NUPTSE_LAYER_ITEMS: { key: keyof KdpNuptseLayerFlags; label: string; detail: string }[] = [
  { key: 'gridSlices', label: '4-Column & Center-Band Slices', detail: 'Strict 25% column apertures & 50% horizontal punch-ins' },
  { key: 'titleCards', label: 'Swiss Statement Cards', detail: 'SEALED. / PROTECTED. / FOREVER. over charcoal grain' },
  { key: 'colorBlocks', label: 'Terracotta Color-Block Pillars', detail: 'Alternating #C85A32 & #0E1012 architectural flanks' },
  { key: 'photoPlates', label: 'Roof Craftsmanship Plates', detail: '9 Highveld roof plates & custom photo overrides' },
  { key: 'charcoalGrain', label: 'Mottled Charcoal Grain', detail: 'Organic 12fps matte dark paper texture matching reference' },
  { key: 'checkerboardCascade', label: '4×4 Checkerboard Cascade', detail: '5-wave 16-cell architectural grid extinction' },
  { key: 'outroLockup', label: 'Dual-Column Official KDP Outro', detail: 'Stacked manifesto left + official KDP roller logo right' },
];

const KDP_ARROWS_LAYER_ITEMS: { key: keyof KdpArrowsLayerFlags; label: string; detail: string }[] = [
  { key: 'asteriskMorph', label: '8-Ray Geometric Asterisk (*)', detail: 'Center mark splitting into opposing arrows & re-fusing' },
  { key: 'cornerArrows', label: 'Opposing Diagonal Arrows', detail: 'Alternating TL/BR ↔ TR/BL polarity on every pinch' },
  { key: 'splitFrames', label: 'Morphing 50/50 Split Frames', detail: 'Square-to-portrait shutter pinches & roof comparisons' },
  { key: 'photoPlates', label: 'Before/After Roof Plates', detail: '7 roof restoration plates & custom photo overrides' },
  { key: 'microLabels', label: 'Optional Caption Micro-Tags', detail: 'Off by default for pure silent editorial fidelity' },
  { key: 'outroLockup', label: 'Arrow-Bracket Official KDP Outro', detail: 'Official KDP logo framed between horizontal arrows' },
];

const COKE_ZERO_LAYER_ITEMS: { key: keyof CokeZeroLayerFlags; label: string; detail: string }[] = [
  { key: 'carbonationBubbles', label: 'Live Champagne-Gold Fizz', detail: '42 procedural rising CO2 micro-bubbles across every act' },
  { key: 'accentGraphics', label: 'Dynamic Ribbon & Corner Arrows', detail: 'Metallic gold/crimson waves, split rules & 7-blade wipe' },
  { key: 'heroGlow', label: 'Obsidian-Gold Rim Glow', detail: 'Radial chill aura & diagonal metallic specular light sweep' },
  { key: 'typography', label: 'Editorial & Stomp Typography', detail: '128 BPM hook, 0g/0mg rolling odometers & serif sign-off' },
  { key: 'grainOverlay', label: 'Matte Cinema Grain', detail: '14fps organic dark film texture across all 7 acts' },
];

const SOFTWAREWOW_LAYER_ITEMS: { key: keyof SoftwareWowLayerFlags; label: string; detail: string }[] = [
  { key: 'meshGradient', label: 'Indigo → Coral Mesh Gradient', detail: 'Animated #5F5ACC → #EF8B92 diagonal gradient canvas' },
  { key: 'sparkleVectors', label: '4-Point Sparkles & Micro-Dots', detail: 'Dancing intro star & Act 06 6-dot astroid bloom' },
  { key: 'portfolioWall', label: 'Marquee → 20-Card Wall', detail: 'Opposing dual rows zooming out to 4×5 grid & blink-off' },
  { key: 'cardFanStack', label: 'Rotating 7-Card Fan Deck', detail: 'Center-slammed alternating square cards (-18° to 0°)' },
  { key: 'portalCircles', label: 'Dual Coral Portal Circles', detail: 'Opposing #EE8A93 corner orbs colliding over "level"' },
  { key: 'eyeMorph', label: 'Watching Eye → Pill Morph', detail: 'Blinking oval eye glancing L→C→R into "quality" pill' },
  { key: 'detailWindow', label: 'Blooming Vertical Craft Window', detail: 'Rounded studio pen-tablet portal behind "in every detail"' },
  { key: 'typography', label: 'Kinetic Sans & Italic Type', detail: 'Word reveals, elastic "n e x t" tracking & sign-off' },
];

const CAMBRIDGE_AUDIO_LAYER_ITEMS: { key: keyof CambridgeAudioLayerFlags; label: string; detail: string }[] = [
  { key: 'cards', label: '11-Card Stepped Carousel Rail', detail: '4:5 editorial & product cards advancing every 1.50s' },
  { key: 'typography', label: 'Serif Quotes & Display Wordmarks', detail: 'High-contrast quotes, vertical ALVA, CAMBRIDGE & MKII' },
  { key: 'productHardware', label: 'Hi-Fi Hardware Plates', detail: 'Alva side/overhead turntables, Edge A amp & chassis macro' },
  { key: 'motionPortraits', label: 'Editorial Lifestyle & Blur Cuts', detail: 'Live beat-synced headphone/vinyl portraits & B&W blur' },
  { key: 'ctaPills', label: 'Retail "Shop now" Pill CTAs', detail: 'Black rounded action pills anchored on white product cards' },
  { key: 'brandEmblem', label: 'Concentric Speaker-Dot Emblem', detail: 'Inverted Cambridge circular dot mark on quote & MKII cards' },
];

const VERTICAL_INDEX_LAYER_ITEMS: { key: keyof VerticalIndexLayerFlags; label: string; detail: string }[] = [
  { key: 'mediaCards', label: '5-Row Depth Accordion Cards', detail: '400 → 200 → 100px power-of-2 vertical aperture stack' },
  { key: 'centerTitle', label: 'Gap-Revealed Giant Titles', detail: 'Behind-card center titles with bright outer wings & dimmed middle' },
  { key: 'hairlinesAndMeta', label: '1px Hairlines & Monospace Meta', detail: 'Full-width divider rules & left/right index tags in 54px gaps' },
  { key: 'stopMotionReel', label: '6.7fps Stop-Motion Archive Reel', detail: '14-plate Rico® Supply rapid-cut graphic design showcase' },
  { key: 'hardwareMotion', label: '3D Hub & Floating Hardware Rig', detail: 'Rotating Hunter® turbine core & zero-gravity JIDU screws' },
  { key: 'filmGrain', label: 'Edge Vignette Depth Polish', detail: 'Subtle top/bottom optical falloff on collapsed strips' },
];

const GENERAL_CONDITION_LAYER_ITEMS: { key: keyof GeneralConditionLayerFlags; label: string; detail: string }[] = [
  { key: 'zDepthCollage', label: '3-Plane Z-Depth Collage', detail: 'Opening downward parallax cloud & finale reverse fan-out' },
  { key: 'horizontalExhibition', label: '7-Card Horizontal Exhibition Rail', detail: 'Locked 73%-tall strip with dual-wave whip deceleration' },
  { key: 'brandTypography', label: 'Swiss Editorial Typography', detail: 'Wordmarks, ABOUT—US, SERVICES, Invoice & W—ORK 40+ copy' },
  { key: 'editorialCards', label: 'Bespoke Studio Plates', detail: 'Plinth tote, dual iPhones, red envelope flatlay & LED lightbox' },
  { key: 'depthShadows', label: '3D Elevation Cast Shadows', detail: 'Soft dark Z-plane separation shadows behind hero cards' },
  { key: 'studioGrain', label: '24fps Studio Micro-Grain', detail: 'Subtle tactile architectural print noise across obsidian' },
];

const KDP_CLEAN_SEAL_LAYER_ITEMS: { key: keyof KdpCleanSealLayerFlags; label: string; detail: string }[] = [
  { key: 'openingSearch', label: 'Search Launch & Spin→Expand', detail: 'Bezier cursor click, 180° momentum spin & hero roof unfold' },
  { key: 'blueGlowTrail', label: 'Continuous Brand-Blue Filament', detail: 'Unclipped luminous blue beam flowing seamlessly through pill' },
  { key: 'dimensionalSlits', label: 'Dimensional Slit Depth & Shadows', detail: 'Counter-scaling photos & feathered curtain edge shadows' },
  { key: 'innerParallax', label: '3×3 Floating Window Parallax', detail: 'Counter-shifting inner tile crops during radial bloom & merge' },
  { key: 'motionShutter', label: 'Peak-Velocity Cinema Shutter', detail: 'Subtle 2-tap motion blur across fast spins, slits & 3×3 sweeps' },
  { key: 'subtleGrain', label: 'Radial Blue Light & Film Grain', detail: 'Lit #2563EB gradient vignette with fine archival texture' },
  { key: 'outroContacts', label: 'Staggered Phone Contact Lines', detail: '7.8% / 4.8% readable West Rand details on #050608 outro' },
];

const POWER_OF_LIGHT_LAYER_ITEMS: { key: keyof PowerOfLightLayerFlags; label: string; detail: string }[] = [
  { key: 'volumetricBeams', label: 'Volumetric Radial Light Cones', detail: 'Hard back-plane aperture cones, orb rim glow & laser sweep' },
  { key: 'chromaticDispersion', label: 'RGB Chromatic Dispersion', detail: 'Additive angular-offset coral, cyan-white & royal-cobalt split' },
  { key: 'geometricVectors', label: 'Master Circle & Slit Vectors', detail: 'R=187px orbital arc, inscribed 45° diamond, dots & emitter slits' },
  { key: 'lumaTypography', label: 'Beam Luma-Matted Typography', detail: 'Light-driven letter reveals across all 7 phrases' },
  { key: 'horizonBloom', label: 'Anamorphic Horizon Bloom', detail: 'Act 06 blinding monochrome floor flare & atmospheric dome' },
  { key: 'voidVignette', label: 'Deep Midnight Void Vignette', detail: 'Subtle #000202 → #00040C lower-center depth wash' },
];

const ANY_CASE_LAYER_ITEMS: { key: keyof AnyCaseLayerFlags; label: string; detail: string }[] = [
  { key: 'portalTorus', label: 'Expanding Portal Torus Halo', detail: 'Hollow-core indigo ring launching Cool tiles from f000–f040' },
  { key: 'ghostEchoType', label: 'Hidden 7.5× Blurred Ghost Type', detail: 'Subliminal Gaussian-blurred "Any case" background depth echo' },
  { key: 'obsidianTiles', label: 'Obsidian Dual-Lobe Rim Tiles', detail: 'Jet-black squircles with orbiting cobalt/magenta & amber/lilac bevels' },
  { key: 'animatedIcons', label: '12 Animated Neon Gradient Icons', detail: 'Photo, Eye, Search, Wave, Sparkle, Note, Flower, Flame, Heart, Chat, Dots & Gem' },
  { key: 'centerTypography', label: 'Z-Occluded Staggered Typography', detail: 'Out-of-order letter fade, brightness shimmer & Flower-masked swap' },
  { key: 'auraAndArrow', label: 'Multi-Stage Aura & Glass Arrow', detail: 'Blue → indigo → violet charge aura & 3D bevelled liquid-silver ↑ arrow' },
  { key: 'watermark', label: 'Top-Right Reference Watermark', detail: 'Optional subtle "youmotion" reference corner mark (toggle off for clean export)' },
];

const RICO_SHOWCASE_LAYER_ITEMS: { key: keyof RicoShowcaseLayerFlags; label: string; detail: string }[] = [
  { key: 'cornerChrome', label: '4-Corner Swiss Chrome', detail: 'Persistent RICO, SHOWCASE 08 & JITTER · VIDEO · TEMPLATE micro-marks' },
  { key: 'behindTitle', label: 'Behind-Card SHOWCASE 08', detail: 'Giant centered display title occluded dynamically by hero cards & hand' },
  { key: 'galleryGridRows', label: '3-Row Swiss Portfolio Grid', detail: 'Top/middle/bottom editorial spreads with rightward parallax pan' },
  { key: 'heroZoomCards', label: '2.45× Zoom & Kinetic Glyph Card', detail: 'Exponential zoom onto pure-white Ä → A. → Û stop-motion specimen' },
  { key: 'sculptureHandAndChat', label: '3D Porcelain Hand & Hello! Pill', detail: 'Sculptural ivory ceramic hand + pastel-green 17:47 bubble drift' },
  { key: 'kineticPosters', label: 'Outter AI & Scarlet Boxing Posters', detail: 'Klein-blue wireframe globe (13.01.2025) & scarlet Jake Paul slot poster' },
  { key: 'subtlePaperTone', label: 'Archival #E2E2E2 Matte Grade', detail: 'Soft Swiss studio paper tone & edge warmth across gallery backdrop' },
];

const ATC_SIGNS_LAYER_ITEMS: { key: keyof AtcSignsLayerFlags; label: string; detail: string }[] = [
  { key: 'cornerChrome', label: '4-Corner ATC Swiss Chrome', detail: 'Persistent ATC, 6 SIGNS & ALBERTON · TYRE CLINIC · FREE CHECK marks' },
  { key: 'galleryGridRows', label: '6-Photo Swiss Warning Grid', detail: 'Tight 3×2 rounded-corner grid of all 6 photos that converges into the 6 SIGNS card' },
  { key: 'signHeadings', label: 'Below-Image Sign Headings', detail: 'Clean numbered Swiss headings seated beneath each unobstructed photo' },
  { key: 'subtleCardBorder', label: '1px Rounded Frame Hairlines', detail: 'Subtle white perimeter rules framing rounded cards against #0B0B0D' },
];

const EFS_XTREME_LAYER_ITEMS: { key: keyof EfsXtremeLayerFlags; label: string; detail: string }[] = [
  { key: 'studioRimSweep', label: 'Cylindrical Softbox Relighting', detail: '3D normal-mapped chiaroscuro shadows, sweeping strip speculars & dual rim lights' },
  { key: 'twinAntiParallel', label: 'Twin Anti-Parallel Choreography', detail: 'Inverted/upright foreground macro fly-in (Act 02) & floating diagonal drift (Act 03)' },
  { key: 'macroHeroSweep', label: 'Macro Emblem Push-In', detail: 'Act 04 close-up push-in locked on the EFS X-Treme decal with left-to-right light sweep' },
  { key: 'logoIsolationOutro', label: 'Blackout & Isolated Logo Reveal', detail: 'Act 05 studio light extinguish to #000000 leaving EFS / X-TREME illuminated' },
  { key: 'crimsonRimBounce', label: 'Crimson Clearcoat Bounce', detail: 'Subtle EFS red specular warmth on shadow rims & outro accent' },
];

const AOR_LOGO_LAYER_ITEMS: { key: keyof AorLogoLayerFlags; label: string; detail: string }[] = [
  { key: 'introStrokeDance', label: 'Intro Dual Stroke Dance', detail: '180°-symmetric bold diagonals -> chevrons -> parallel // -> center \\\\ seed lock' },
  { key: 'centerOutUnfold', label: 'Center-Outward A|O|R Unfold', detail: 'Surgical 3-part bevel slide unfolding real A wing, O ring & R wing from center' },
  { key: 'subtitleRipple', label: 'Center-Outward Wordmark Ripple', detail: 'Symmetric center-to-edge reveal on the real ABSOLUTE OFFROAD typography' },
  { key: 'reverseCollapseLoop', label: 'Reverse Collapse Seamless Loop', detail: 'Symmetric inward retraction back to twin \\\\ slashes & clean white exit' },
  { key: 'darkStudioInvert', label: 'Dark Obsidian Invert Mode', detail: 'Switch between crisp Black-on-White studio & pure White-on-Obsidian dark reveal' },
  { key: 'subtleBreathScale', label: 'Studio Optical Breath', detail: 'Whisper-subtle 1.4% push across the confident 2.48s brand hold' },
];

const METAL_CARDS_LAYER_ITEMS: { key: keyof MetalCardsLayerFlags; label: string; detail: string }[] = [
  { key: 'soloSpotlights', label: '3 Solo Card Spotlights (Price & Perks)', detail: 'Cycles Crew (Free), Founders (R499), and Black Card (R299/yr) solo in 3D with clear benefits' },
  { key: 'introAndOutro', label: 'High-Energy Intro & Outro', detail: '2.5s kinetic slam intro ("3 Cards. 1 Club.") & mobile-first Join the Crew closing endcard' },
  { key: 'headerAndFooter', label: 'Top Heading & Bottom Footer', detail: 'Big mobile-readable titles above & clean club framing below the 9.83s 3D showcase' },
  { key: 'anisotropicMetal', label: 'Conic Brushed-Metal Anisotropy', detail: 'Radial bow-tie specular sunburst reflection across card faces' },
  { key: 'studioKeySweep', label: 'Sweeping Studio Key Softbox', detail: 'Dynamic overhead softbox glide illuminating cards across Acts I–VII' },
  { key: 'crimsonBackdrop', label: 'Dynamic Studio Mood Vignette', detail: 'Oxblood studio backdrop during 3D showcase shifting to Silver/Gold/Yellow during solo spotlights' },
  { key: 'metallicBevelRim', label: 'Physical Extruded Bevel Rim', detail: 'Solid metallic card thickness & razor edge glints during 3D flips' },
  { key: 'customArtworkSheen', label: 'Metallic Sheen on Custom JPEGs', detail: 'Blends subtle satin brushed-metal reflections over your uploaded Front & Back JPEGs' },
];

const VARIANT_WHEEL_LAYER_ITEMS: {
  key: keyof VariantWheelLayerFlags;
  label: string;
  detail: string;
}[] = [
  { key: 'mirroredFrameRims', label: 'Mirrored Top & Bottom 3D Rims', detail: 'Giant slowly rotating Fuel Covert D694 rims framing the studio canyon top & bottom' },
  { key: 'hardwareBolts', label: '3D Beadlock Bolts, Chrome Lugs & Valve', detail: '22 matte-black hex beadlock bolts, 6 mirror-chrome lug nuts & 5:30 chrome valve stem' },
  { key: 'studioReflections', label: 'Matte-Black Softbox Studio Env', detail: 'Wrap-around white studio softbox & negative-fill reflections sculpting concave bevels' },
  { key: 'typographyOverlay', label: 'Depth-Occluded Studio Typography', detail: 'Architectural FUEL COVERT // D694 titles sitting physically behind the 3D hero wheel' },
  { key: 'autoKnockoutWhiteBg', label: 'Auto-Knockout White Studio BG', detail: 'Strips white background automatically if you upload a different mag JPG' },
];

const WHEEL_SPOKE_FINISHES: { id: WheelSpokeFinish; label: string; swatch: string }[] = [
  { id: 'matte-black', label: 'Matte Black', swatch: '#17191e' },
  { id: 'satin-gunmetal', label: 'Gunmetal', swatch: '#3f454f' },
  { id: 'matte-bronze', label: 'Bronze', swatch: '#6e5034' },
  { id: 'machined-silver', label: 'Machined', swatch: '#b9c0ca' },
];

const WHEEL_LIP_FINISHES: { id: WheelLipFinish; label: string; swatch: string }[] = [
  { id: 'matte-black', label: 'Matte Black', swatch: '#16181d' },
  { id: 'satin-black', label: 'Satin Black', swatch: '#22262e' },
  { id: 'gloss-black', label: 'Gloss Black', swatch: '#0e1014' },
  { id: 'chrome', label: 'Mirror Chrome', swatch: '#e5ebf2' },
];

const FUEL_COVERT_LAYER_ITEMS: {
  key: keyof FuelCovertLayerFlags;
  label: string;
  detail: string;
}[] = [
  { key: 'monumentalWatermark', label: 'Vertical Center Spine Watermark', detail: 'Giant 90°-rotated silver-grey D694 typography anchoring the poster center' },
  { key: 'editorialTypography', label: 'Rotated Brand & Collection Copy', detail: 'Top-right slanted FUEL + bottom-left COVERT SERIES vertical lockups' },
  { key: 'dynamicFloorShadows', label: 'Height-Coupled Floor Contact Shadows', detail: 'Grounded studio shadows that tighten & darken as each mag touches down' },
  { key: 'rightWheelSpin', label: 'Right Mag Upright Roll-In', detail: 'Smooth rotational roll locking 12 o\'clock FUEL upright as it rises' },
  { key: 'studioSheenSweep', label: 'Studio Softbox Sheen Sweep', detail: 'Subtle diagonal light glide across the mags during both poster hold & macro spin' },
  { key: 'macroHalfMoonScene', label: 'Scene 2: Full-Height Half-Moon Spin', detail: 'Right 1024px HD mag zooms to touch top & bottom, moves half off-screen & slowly spins' },
  { key: 'seamlessLoopExit', label: 'Clean Seamless Loop Exit', detail: 'Glides off cleanly at 12.25s to loop seamlessly (turn off to keep spinning)' },
  { key: 'darkStudioMode', label: 'Obsidian Dark Studio Mode', detail: 'Switches the gallery-white cyclorama to deep matte obsidian' },
];

const ALINE_DESTINY_LAYER_ITEMS: {
  key: keyof AlineDestinyLayerFlags;
  label: string;
  detail: string;
}[] = [
  { key: 'obsidianIntro', label: 'Intro · Obsidian Spec Sheet', detail: 'Dark luxury spec header with 2K white-ink drawing emerging from shadow' },
  { key: 'inkToAlloyLaser', label: 'Scene 1 · Ink-to-Alloy Laser Wipe', detail: '24° diagonal diamond-cut beam morphing ink drawing into real BKMF photo' },
  { key: 'swissKineticBackdrop', label: 'Scene 2 · Swiss Spec Wall & Echo Rim', detail: 'Depth-occluded DESTINY // BKMF parallax typography + bottom echo rim' },
  { key: 'blueprintXrayPulse', label: 'Scene 2 · Blueprint X-Ray Ring', detail: 'Radial ink line-art scan wave across the split 5-spoke geometry' },
  { key: 'streetMatchCut', label: 'Scene 3 · Hub Aperture Street Match-Cut', detail: 'Ink lock bursting from the center cap onto the fitted black Golf shot' },
  { key: 'streetSpecHud', label: 'Scene 3 · Sky-Zone Editorial Stamp', detail: 'Minimal brand header over overcast sky & asphalt engineering spec footer' },
  { key: 'studioSheenSweep', label: 'Diamond-Cut Metallic Sheen', detail: 'Diagonal specular light glides across machined silver spokes & outer lip' },
];

const ORBITAL_COLLAPSE_LAYER_ITEMS: {
  key: keyof OrbitalCollapseLayerFlags;
  label: string;
  detail: string;
}[] = [
  { key: 'atmosphericHalo', label: '2.35× Exponential Lunar Halo', detail: 'Exact measured wide velvety atmospheric bloom around every orb & star' },
  { key: 'shutterMotionBlur', label: '180° Shutter Capsule Motion Blur', detail: 'Multi-tap velocity streaks on fast binary slingshots & plunging moons' },
  { key: 'radialExplosionStreaks', label: '2.68s Supernova Radial Rays', detail: 'Razor-sharp 360° starburst streak lines & core bloom on detonation' },
  { key: 'orbitalAccretionMoons', label: 'Keplerian Orbiting Satellites', detail: 'Swirling outer moons spiraling in around the dominant orb from 5.0–7.5s' },
  { key: 'autoDynamicFraming', label: 'Impact Auto-Framing Zoom', detail: 'Smooth radius & center settle (42px → 49.5px) after the 1.54s straggler hit' },
  { key: 'subtleFilmGrain', label: 'Subtle Darkroom Film Grain', detail: 'Optional fine monochrome analog grain (off by default for pristine HD)' },
];

const HELLA_ANTARES_LAYER_ITEMS: {
  key: keyof HellaAntaresLayerFlags;
  label: string;
  detail: string;
}[] = [
  { key: 'silkParticleIntro', label: 'Intro · 3-in-1 Silk Particle Morph', detail: '51,984 WebGL points: Terrain waves → Torus C-arc → Image-sampled Antares lock' },
  { key: 'supernovaIntro', label: 'Intro · Pure-White Supernova (Alt)', detail: 'Toggle Silk Particles off to switch back to the Newtonian white star blast' },
  { key: 'coverLiftReveal', label: 'Scene 1 · Protective Cover Lift', detail: '1:1 pixel-registered matte cover gliding off to reveal the glowing ^ DRL' },
  { key: 'stagedLedIgnition', label: 'Scene 1 · 52-LED Staged Ignition', detail: 'Staggered optical glints across all 7 umbrella reflectors & twin projector domes' },
  { key: 'studioRimLighting', label: 'Studio Overhead Rim Lighting', detail: 'Sweeping dark-slate specular lighting on the 3/4 optics & die-cast heatsink' },
  { key: 'volumetricBeams', label: 'Scene 3 · Dual 800m+ Beam Cones', detail: 'Additive 5,700K twin volumetric beams & night atmosphere particles' },
  { key: 'specTypography', label: 'Swiss Editorial Spec Figures', detail: 'Clean unboxed 8,500 LM, 52 LEDs, 5,700K, 215W & 800m+ typography' },
];

const STICKMAN_WALK_LAYER_ITEMS: {
  key: keyof StickmanWalkLayerFlags;
  label: string;
  detail: string;
}[] = [
  { key: 'handDrawnStickman', label: '5-Cel Hand-Drawn Stickman', detail: 'Forensically traced Contact → Down → Pass → Peak → Reach poses' },
  { key: 'cartoonShoesAndFists', label: 'Boxy Mitten Fists & D-Shoes', detail: 'Authentic hollow rounded-square fists & cartoon wedge shoes' },
  { key: 'groundLine', label: 'Floating White Ground Rule', detail: '53%-width horizontal horizon bar anchored at y = 55.08%' },
  { key: 'scrollingPebbles', label: 'Scrolling Pebbles & Road Dash', detail: 'Alternating 6px pebble & 20px dash marching left at 19.2px/step' },
  { key: 'stepped10fpsTiming', label: 'Strict 10fps Stepped Ground', detail: 'Lock ground scroll to 0.10s animation steps (off = silky 60fps scroll)' },
  { key: 'subtleInkBoil', label: 'Subtle Hand-Inked Line Boil', detail: 'Optional fine organic frame-to-frame chalk tremor' },
];

const SA_BRIEFING_LAYER_ITEMS: {
  key: keyof SaBriefingLayerFlags;
  label: string;
  detail: string;
}[] = [
  { key: 'stickmanActors', label: '10fps Multi-Character Stickmen', detail: 'Walking host, podium speaker, seated MPs, sprinter, interceptor & staff' },
  { key: 'characterLabels', label: 'Floating Role Labels', detail: 'Clean minimal tags above speakers, institutions & municipal leaders' },
  { key: 'chalkSubtextProps', label: 'Chalk Visual Subtext Props', detail: 'JAN 1 AGOA cargo crate, security padlock, R9.5B boulder & Metro Centre' },
  { key: 'syncedCaptions', label: 'Lower-Third Spoken Captions', detail: 'Clean 2-line TikTok-readable headlines synced to each story beat' },
  { key: 'headerKicker', label: 'Top Channel Kicker & Progress', detail: 'Minimal briefing title, beat number & 10-second progress rule' },
  { key: 'subtleInkBoil', label: '10fps Hand-Drawn Ink Boil', detail: 'Authentic subtle hand-inked chalk jitter matching Study 41' },
];

const HELLO_FLIP_LAYER_ITEMS: {
  key: keyof HelloFlipLayerFlags;
  label: string;
  detail: string;
}[] = [
  { key: 'alternatingPolarity', label: 'Alternating Black / White / Black', detail: 'Middle prism inverted pure white (#FFFFFF) with black text' },
  { key: 'wireframeEdges', label: 'Crisp 1px Prism Edge Borders', detail: 'Subtle architectural hairline edges separating black prisms from void' },
  { key: 'phaseCascade', label: 'Staggered Wave Cascade', detail: 'Bottom → Middle → Top rotational phase lead creating mechanical ripple' },
  { key: 'speedRampBurst', label: '12× S-Curve Speed-Ramp Burst', detail: 'Slow cruise surging at 1.23s then settling cleanly (off = constant spin)' },
];

const COMING_STRETCH_LAYER_ITEMS: {
  key: keyof ComingStretchLayerFlags;
  label: string;
  detail: string;
}[] = [
  { key: 'constantStrokeVectors', label: 'Constant-Stroke Parametric Paths', detail: 'True stadium-capsule O curves without scaleX distortion' },
  { key: 'solidStemSlabExpansion', label: 'Solid-Slab I & Thick-Stem N', detail: 'Exact reference block-I expansion + +40px left-stem N expansion' },
  { key: 'zeroSumLockGuides', label: 'Zero-Sum Rail Guides', detail: 'Show hairline vertical guides proving outer edges stay 100% frozen' },
  { key: 'footerCreditLine', label: 'Muted Ochre Footer Tag', detail: 'Optional minimal caption anchored at y = 87.5%' },
];

const COMING_RIBBONS_LAYER_ITEMS: {
  key: keyof ComingRibbonsLayerFlags;
  label: string;
  detail: string;
}[] = [
  { key: 'hollowOutlineBackRing', label: 'Ring A · Hollow Outline Back', detail: 'Back half of top-left→bottom-right cylinder rendered as crisp vector stroke' },
  { key: 'solidGreyBackRing', label: 'Ring B · Dimmed Grey Back', detail: 'Back half of bottom-left→top-right cylinder rendered in solid #707070 grey' },
  { key: 'true3dDepthOcclusion', label: 'True 3D X-Crossing Z-Occlusion', detail: 'Alpha-tested WebGL depth write cleanly layering intersecting front bands' },
  { key: 'footerHandle', label: 'Tracked Bottom Caption', detail: 'Minimal wide-tracked uppercase label below the 3D ribbon orb' },
];

const MAXXIS_RIBBON_LAYER_ITEMS: {
  key: keyof MaxxisRibbonLayerFlags;
  label: string;
  detail: string;
}[] = [
  { key: 'backRibbonPass', label: 'Back Ribbon (Through Center Bore)', detail: '3D BackSide pass visible curving straight through the transparent tyre hole' },
  { key: 'hollowOutlineBack', label: 'Hollow Outline Back (vs Dimmed Grey)', detail: 'Toggle between crisp stroked outline and muted grey on the rear ribbon arc' },
  { key: 'treadContactShadow', label: 'Live Tread Contact Shadow', detail: 'Soft studio shadow cast by the front ribbon strictly onto the rubber tread' },
  { key: 'studioVignette', label: 'Obsidian Studio Vignette', detail: 'Subtle dark radial backdrop lift behind the matte charcoal tyre' },
];

const ROYAL_MILE_LAYER_ITEMS: {
  key: keyof RoyalMileLayerFlags;
  label: string;
  detail: string;
}[] = [
  { key: 'directionalMotionBlur', label: '180° Directional Shutter Blur', detail: 'Authentic horizontal/vertical 24fps motion smear on backspaces, bar wipes & slot-rolls' },
  { key: 'fullBleedPhotography', label: 'Full-Bleed Product Photography', detail: 'Edge-to-edge Hero Tyre, 4-Groove Macro & Wet Road plates behind editorial typography' },
  { key: 'subtleFilmGrain', label: 'Subtle 24fps Film Grain', detail: 'Fine monochrome optical grain unifying typography & dark studio photography' },
];

const ROYAL_SPEC_LAYER_ITEMS: {
  key: keyof RoyalSpecLayerFlags;
  label: string;
  detail: string;
}[] = [
  { key: 'whiteStickerOutline', label: 'Act 1 · Die-Cut White Sticker Backing', detail: 'Bold smooth vinyl sticker silhouette framing the hollow right-3/4 tyre' },
  { key: 'aquaplaningWaterFlow', label: 'Act 2 · 4× Cyan Aquaplaning Streams', detail: 'Electric-cyan water evacuation arrows aligned pixel-for-pixel to all 4 grooves' },
  { key: 'acousticWaveform', label: 'Act 3–4 · Live Acoustic Waveform', detail: 'Damped 5-frequency road resonance cancellation wave under Silent Cabin Comfort' },
  { key: 'technicalHudLines', label: 'Automotive HUD Reticles & Brackets', detail: 'Bullseye nodes, 45° leader elbows, corner framing brackets & diagonal hatch strips' },
  { key: 'studioWallShadow', label: 'Directional Raking Wall Shadows', detail: 'Unified 46° soft studio shadow cast onto the matte charcoal cyclorama' },
  { key: 'subtleFilmGrain', label: 'Fine Studio Sensor Grain', detail: 'Subtle matte grain unifying cutouts and vector telemetry on the dark slate wall' },
];

const FIT15_LAYER_ITEMS: {
  key: keyof FitOneFiveLayerFlags;
  label: string;
  detail: string;
}[] = [
  { key: 'echoOutlines', label: 'Expanding Outline Echoes & Marquees', detail: '3-to-7 row geometric stroke stacks, solid-grey ONE ghosts, vertical column & ticker bars' },
  { key: 'horizontalGlitchSlices', label: '8-Strip Horizontal Zip-Converge & Glitch', detail: 'Raster-slice horizontal scanline assembly on NASHVILLE, OPENING, 2020 & URL' },
  { key: 'polarityStrobeGrid', label: '12.5Hz B/W Polarity Strobe & 3×3 Grid', detail: '40ms alternating white/black flash escalation & 3×3 tiled 2020 matrix (4.72–5.39s)' },
  { key: 'inkSplatterTransition', label: 'Rough Hand-Painted Ink-Blob Stutter', detail: 'Organic jagged white brush-blob reveal & rapid COMMUNITY/DRIVEN flashback cuts (10.12–10.78s)' },
  { key: 'dotGridsAndCrosses', label: 'Quadrant Dot Matrices & Jumping × Marks', detail: '6×6 monochrome dot grids and beat-synced white × accents across all 5 acts' },
  { key: 'filmDustOverlay', label: 'Act 4 · 16mm Dark Film Dust & Speckles', detail: 'Warm #0C0E0D dark stock with subtle drifting white specks & hairlines behind COMMUNITY/DRIVEN' },
];

export const InspectorPanel: React.FC<InspectorPanelProps> = ({
  projectId,
  aestheticLayers,
  onToggleAestheticLayer,
  aestheticCopy,
  onChangeAestheticCopy,
  googleLayers,
  onToggleGoogleLayer,
  googleCopy,
  onChangeGoogleCopy,
  stompLayers,
  onToggleStompLayer,
  stompCopy,
  onChangeStompCopy,
  offroadLayers,
  onToggleOffroadLayer,
  offroadCopy,
  onChangeOffroadCopy,
  offroadPhotoUrls,
  onUploadOffroadPhoto,
  onClearOffroadPhoto,
  skyLayers,
  onToggleSkyLayer,
  skyCopy,
  onChangeSkyCopy,
  autoLayers,
  onToggleAutoLayer,
  autoCopy,
  onChangeAutoCopy,
  minimalLayers,
  onToggleMinimalLayer,
  minimalCopy,
  onChangeMinimalCopy,
  havolineLayers,
  onToggleHavolineLayer,
  havolineCopy,
  onChangeHavolineCopy,
  havolineBottleUrl,
  onUploadHavolineBottle,
  onClearHavolineBottle,
  dodgeLayers,
  onToggleDodgeLayer,
  dodgeCopy,
  onChangeDodgeCopy,
  dodgeHeroUrl,
  onUploadDodgeHero,
  onClearDodgeHero,
  dodgeProfileUrl,
  onUploadDodgeProfile,
  onClearDodgeProfile,
  winchinAd1Layers,
  onToggleWinchInAd1Layer,
  winchinAd1Copy,
  onChangeWinchInAd1Copy,
  winchinAd1ImgUrl,
  onUploadWinchInAd1Img,
  onClearWinchInAd1Img,
  winchinAd2Layers,
  onToggleWinchInAd2Layer,
  winchinAd2Copy,
  onChangeWinchInAd2Copy,
  winchinAd2ImgUrl,
  onUploadWinchInAd2Img,
  onClearWinchInAd2Img,
  winchinAd3Layers,
  onToggleWinchInAd3Layer,
  winchinAd3Copy,
  onChangeWinchInAd3Copy,
  winchinAd3OverlandUrl,
  onUploadWinchInAd3Overland,
  onClearWinchInAd3Overland,
  winchinAd3BakkieUrl,
  onUploadWinchInAd3Bakkie,
  onClearWinchInAd3Bakkie,
  turntableLayers,
  onToggleTurntableLayer,
  turntableCopy,
  onChangeTurntableCopy,
  turntablePhotoUrls,
  onUploadTurntablePhoto,
  onClearTurntablePhoto,
  runva13kLayers,
  onToggleRunva13kLayer,
  runva13kCopy,
  onChangeRunva13kCopy,
  runva13kPhotoUrls,
  onUploadRunva13kPhoto,
  onClearRunva13kPhoto,
  runvaLogoLayers,
  onToggleRunvaLogoLayer,
  runvaLogoCopy,
  onChangeRunvaLogoCopy,
  wagtailLayers,
  onToggleWagtailLayer,
  wagtailCopy,
  onChangeWagtailCopy,
  wagtailPreset,
  onApplyWagtailPreset,
  driveFolderInput,
  onChangeDriveFolderInput,
  driveUserEmail,
  driveLoading,
  driveProgress,
  driveError,
  wagtailDrivePhotos,
  onDriveSignInAndLoad,
  onReloadDriveFolder,
  onDriveSignOut,
  onUploadLocalWagtailPhotos,
  onShuffleWagtailPhotos,
  onClearWagtailPhotos,
  resistanceLayers,
  onToggleResistanceLayer,
  resistanceCopy,
  onChangeResistanceCopy,
  resistanceCustomPhotos,
  onUploadResistancePhotos,
  onClearResistancePhotos,
  kdpLayers,
  onToggleKdpLayer,
  kdpCopy,
  onChangeKdpCopy,
  kdpCustomPhotos,
  onUploadKdpPhotos,
  onClearKdpPhotos,
  kdpNuptseLayers,
  onToggleKdpNuptseLayer,
  kdpNuptseCopy,
  onChangeKdpNuptseCopy,
  kdpArrowsLayers,
  onToggleKdpArrowsLayer,
  kdpArrowsCopy,
  onChangeKdpArrowsCopy,
  cokeZeroLayers,
  onToggleCokeZeroLayer,
  cokeZeroCopy,
  onChangeCokeZeroCopy,
  softwareWowLayers,
  onToggleSoftwareWowLayer,
  softwareWowCopy,
  onChangeSoftwareWowCopy,
  softwareWowPhotos,
  onUploadSoftwareWowPhotos,
  onClearSoftwareWowPhotos,
  cambridgeAudioLayers,
  onToggleCambridgeAudioLayer,
  cambridgeAudioCopy,
  onChangeCambridgeAudioCopy,
  cambridgeAudioPhotos,
  onUploadCambridgeAudioPhotos,
  onClearCambridgeAudioPhotos,
  verticalIndexLayers,
  onToggleVerticalIndexLayer,
  verticalIndexCopy,
  onChangeVerticalIndexCopy,
  verticalIndexPhotos,
  onUploadVerticalIndexPhotos,
  onClearVerticalIndexPhotos,
  generalConditionLayers,
  onToggleGeneralConditionLayer,
  generalConditionCopy,
  onChangeGeneralConditionCopy,
  generalConditionPhotos,
  onUploadGeneralConditionPhotos,
  onClearGeneralConditionPhotos,
  kdpCleanSealLayers,
  onToggleKdpCleanSealLayer,
  kdpCleanSealCopy,
  onChangeKdpCleanSealCopy,
  powerOfLightLayers,
  onTogglePowerOfLightLayer,
  powerOfLightCopy,
  onChangePowerOfLightCopy,
  anyCaseLayers,
  onToggleAnyCaseLayer,
  anyCaseCopy,
  onChangeAnyCaseCopy,
  ricoShowcaseLayers,
  onToggleRicoShowcaseLayer,
  ricoShowcaseCopy,
  onChangeRicoShowcaseCopy,
  ricoShowcasePhotos,
  onUploadRicoShowcasePhotos,
  onClearRicoShowcasePhotos,
  atcSignsLayers,
  onToggleAtcSignsLayer,
  atcSignsCopy,
  onChangeAtcSignsCopy,
  atcSignsPhotos,
  onUploadAtcSignsPhotos,
  onClearAtcSignsPhotos,
  efsXtremeLayers,
  onToggleEfsXtremeLayer,
  efsXtremeCopy,
  onChangeEfsXtremeCopy,
  efsXtremeShockUrl,
  onUploadEfsXtremeShock,
  onClearEfsXtremeShock,
  aorLogoLayers,
  onToggleAorLogoLayer,
  aorLogoCopy,
  onChangeAorLogoCopy,
  aorLogoCustomUrl,
  onUploadAorLogo,
  onClearAorLogo,
  metalCardsLayers,
  onToggleMetalCardsLayer,
  metalCardsCopy,
  onChangeMetalCardsCopy,
  metalCardsUrls,
  onUploadMetalCardSlot,
  onClearMetalCardSlot,
  variantWheelLayers,
  onToggleVariantWheelLayer,
  variantWheelCopy,
  onChangeVariantWheelCopy,
  variantWheelUrls,
  onUploadVariantWheelSlot,
  onClearVariantWheelSlot,
  fuelCovertLayers,
  onToggleFuelCovertLayer,
  fuelCovertCopy,
  onChangeFuelCovertCopy,
  fuelCovertUrls,
  onUploadFuelCovertSlot,
  onClearFuelCovertSlot,
  alineDestinyLayers,
  onToggleAlineDestinyLayer,
  alineDestinyCopy,
  onChangeAlineDestinyCopy,
  alineDestinyUrls,
  onUploadAlineDestinySlot,
  onClearAlineDestinySlot,
  orbitalCollapseLayers,
  onToggleOrbitalCollapseLayer,
  orbitalCollapseCopy,
  onChangeOrbitalCollapseCopy,
  hellaAntaresLayers,
  onToggleHellaAntaresLayer,
  hellaAntaresCopy,
  onChangeHellaAntaresCopy,
  stickmanWalkLayers,
  onToggleStickmanWalkLayer,
  stickmanWalkCopy,
  onChangeStickmanWalkCopy,
  saBriefingLayers,
  onToggleSaBriefingLayer,
  saBriefingCopy,
  onChangeSaBriefingCopy,
  helloFlipLayers,
  onToggleHelloFlipLayer,
  helloFlipCopy,
  onChangeHelloFlipCopy,
  comingStretchLayers,
  onToggleComingStretchLayer,
  comingStretchCopy,
  onChangeComingStretchCopy,
  comingRibbonsLayers,
  onToggleComingRibbonsLayer,
  comingRibbonsCopy,
  onChangeComingRibbonsCopy,
  maxxisRibbonLayers,
  onToggleMaxxisRibbonLayer,
  maxxisRibbonCopy,
  onChangeMaxxisRibbonCopy,
  royalMileLayers,
  onToggleRoyalMileLayer,
  royalMileCopy,
  onChangeRoyalMileCopy,
  royalMileUrls,
  onUploadRoyalMileImage,
  onClearRoyalMileImage,
  royalSpecLayers,
  onToggleRoyalSpecLayer,
  royalSpecCopy,
  onChangeRoyalSpecCopy,
  royalSpecUrls,
  onUploadRoyalSpecImage,
  onClearRoyalSpecImage,
  fit15Layers,
  onToggleFit15Layer,
  fit15Copy,
  onChangeFit15Copy,
  onResetCurrent,
}) => {
  const isModified =
    projectId === 'aesthetic-therapy'
      ? JSON.stringify(aestheticLayers) !== JSON.stringify(DEFAULT_LAYER_FLAGS) ||
        JSON.stringify(aestheticCopy) !== JSON.stringify(DEFAULT_COPY)
      : projectId === 'made-by-google-ix'
      ? JSON.stringify(googleLayers) !== JSON.stringify(DEFAULT_GOOGLE_LAYERS) ||
        JSON.stringify(googleCopy) !== JSON.stringify(DEFAULT_GOOGLE_COPY)
      : projectId === 'dynamic-stomp-opener'
      ? JSON.stringify(stompLayers) !== JSON.stringify(DEFAULT_STOMP_LAYERS) ||
        JSON.stringify(stompCopy) !== JSON.stringify(DEFAULT_STOMP_COPY)
      : projectId === 'absolute-offroad'
      ? JSON.stringify(offroadLayers) !== JSON.stringify(DEFAULT_OFFROAD_LAYERS) ||
        JSON.stringify(offroadCopy) !== JSON.stringify(DEFAULT_OFFROAD_COPY) ||
        offroadPhotoUrls.some(Boolean)
      : projectId === 'skyscanner-motion'
      ? JSON.stringify(skyLayers) !== JSON.stringify(DEFAULT_SKY_LAYERS) ||
        JSON.stringify(skyCopy) !== JSON.stringify(DEFAULT_SKY_COPY)
      : projectId === 'autostore-flow'
      ? JSON.stringify(autoLayers) !== JSON.stringify(DEFAULT_AUTO_LAYERS) ||
        JSON.stringify(autoCopy) !== JSON.stringify(DEFAULT_AUTO_COPY)
      : projectId === 'minimal-kinetic'
      ? JSON.stringify(minimalLayers) !== JSON.stringify(DEFAULT_MINIMAL_LAYERS) ||
        JSON.stringify(minimalCopy) !== JSON.stringify(DEFAULT_MINIMAL_COPY)
      : projectId === 'havoline-promo'
      ? JSON.stringify(havolineLayers) !== JSON.stringify(DEFAULT_HAVOLINE_LAYERS) ||
        JSON.stringify(havolineCopy) !== JSON.stringify(DEFAULT_HAVOLINE_COPY) ||
        Boolean(havolineBottleUrl)
      : projectId === 'dodge-charger'
      ? JSON.stringify(dodgeLayers) !== JSON.stringify(DEFAULT_DODGE_LAYERS) ||
        JSON.stringify(dodgeCopy) !== JSON.stringify(DEFAULT_DODGE_COPY) ||
        Boolean(dodgeHeroUrl) ||
        Boolean(dodgeProfileUrl)
      : projectId === 'winchin-bullbar'
      ? JSON.stringify(winchinAd1Layers) !== JSON.stringify(DEFAULT_WINCHIN_AD1_LAYERS) ||
        JSON.stringify(winchinAd1Copy) !== JSON.stringify(DEFAULT_WINCHIN_AD1_COPY) ||
        Boolean(winchinAd1ImgUrl)
      : projectId === 'winchin-runva'
      ? JSON.stringify(winchinAd2Layers) !== JSON.stringify(DEFAULT_WINCHIN_AD2_LAYERS) ||
        JSON.stringify(winchinAd2Copy) !== JSON.stringify(DEFAULT_WINCHIN_AD2_COPY) ||
        Boolean(winchinAd2ImgUrl)
      : projectId === 'winchin-overland'
      ? JSON.stringify(winchinAd3Layers) !== JSON.stringify(DEFAULT_WINCHIN_AD3_LAYERS) ||
        JSON.stringify(winchinAd3Copy) !== JSON.stringify(DEFAULT_WINCHIN_AD3_COPY) ||
        Boolean(winchinAd3OverlandUrl) ||
        Boolean(winchinAd3BakkieUrl)
      : projectId === 'winchin-turntable'
      ? JSON.stringify(turntableLayers) !== JSON.stringify(DEFAULT_TURNTABLE_LAYERS) ||
        JSON.stringify(turntableCopy) !== JSON.stringify(DEFAULT_TURNTABLE_COPY) ||
        turntablePhotoUrls.some(Boolean)
      : projectId === 'winchin-runva-13000'
      ? JSON.stringify(runva13kLayers) !== JSON.stringify(DEFAULT_RUNVA13K_LAYERS) ||
        JSON.stringify(runva13kCopy) !== JSON.stringify(DEFAULT_RUNVA13K_COPY) ||
        runva13kPhotoUrls.some(Boolean)
      : projectId === 'winchin-runva-logo'
      ? JSON.stringify(runvaLogoLayers) !== JSON.stringify(DEFAULT_RUNVA_LOGO_LAYERS) ||
        JSON.stringify(runvaLogoCopy) !== JSON.stringify(DEFAULT_RUNVA_LOGO_COPY)
      : projectId === 'wagtail-opener'
      ? JSON.stringify(wagtailLayers) !== JSON.stringify(DEFAULT_WAGTAIL_LAYERS) ||
        JSON.stringify(wagtailCopy) !== JSON.stringify(DEFAULT_WAGTAIL_COPY)
      : projectId === 'boesman-lc79-wagtail'
      ? JSON.stringify(wagtailLayers) !== JSON.stringify(DEFAULT_WAGTAIL_LAYERS) ||
        JSON.stringify(wagtailCopy) !== JSON.stringify(BOESMAN_WAGTAIL_COPY) ||
        wagtailDrivePhotos.length > 0
      : projectId === 'boesman-lc79-resistance'
      ? JSON.stringify(resistanceLayers) !== JSON.stringify(DEFAULT_RESISTANCE_LAYERS) ||
        JSON.stringify(resistanceCopy) !== JSON.stringify(BOESMAN_RESISTANCE_COPY) ||
        resistanceCustomPhotos.length > 0
      : projectId === 'krugersdorp-painters'
      ? JSON.stringify(kdpLayers) !== JSON.stringify(DEFAULT_KDP_LAYERS) ||
        JSON.stringify(kdpCopy) !== JSON.stringify(DEFAULT_KDP_COPY) ||
        kdpCustomPhotos.length > 0
      : projectId === 'kdp-roof-nuptse'
      ? JSON.stringify(kdpNuptseLayers) !== JSON.stringify(DEFAULT_KDP_NUPTSE_LAYERS) ||
        JSON.stringify(kdpNuptseCopy) !== JSON.stringify(DEFAULT_KDP_NUPTSE_COPY) ||
        kdpCustomPhotos.length > 0
      : projectId === 'kdp-roof-arrows'
      ? JSON.stringify(kdpArrowsLayers) !== JSON.stringify(DEFAULT_KDP_ARROWS_LAYERS) ||
        JSON.stringify(kdpArrowsCopy) !== JSON.stringify(DEFAULT_KDP_ARROWS_COPY) ||
        kdpCustomPhotos.length > 0
      : projectId === 'coca-cola-zero-caffeine'
      ? JSON.stringify(cokeZeroLayers) !== JSON.stringify(DEFAULT_COKE_ZERO_LAYERS) ||
        JSON.stringify(cokeZeroCopy) !== JSON.stringify(DEFAULT_COKE_ZERO_COPY)
      : projectId === 'softwarewow-reel'
      ? JSON.stringify(softwareWowLayers) !== JSON.stringify(DEFAULT_SOFTWAREWOW_LAYERS) ||
        JSON.stringify(softwareWowCopy) !== JSON.stringify(DEFAULT_SOFTWAREWOW_COPY) ||
        softwareWowPhotos.length > 0
      : projectId === 'cambridge-audio-carousel'
      ? JSON.stringify(cambridgeAudioLayers) !== JSON.stringify(DEFAULT_CAMBRIDGE_AUDIO_LAYERS) ||
        JSON.stringify(cambridgeAudioCopy) !== JSON.stringify(DEFAULT_CAMBRIDGE_AUDIO_COPY) ||
        cambridgeAudioPhotos.length > 0
      : projectId === 'vertical-accordion-index'
      ? JSON.stringify(verticalIndexLayers) !== JSON.stringify(DEFAULT_VERTICAL_INDEX_LAYERS) ||
        JSON.stringify(verticalIndexCopy) !== JSON.stringify(DEFAULT_VERTICAL_INDEX_COPY) ||
        verticalIndexPhotos.length > 0
      : projectId === 'generalcondition-exhibition'
      ? JSON.stringify(generalConditionLayers) !== JSON.stringify(DEFAULT_GENERAL_CONDITION_LAYERS) ||
        JSON.stringify(generalConditionCopy) !== JSON.stringify(DEFAULT_GENERAL_CONDITION_COPY) ||
        generalConditionPhotos.length > 0
      : projectId === 'kdp-clean-seal-paint'
      ? JSON.stringify(kdpCleanSealLayers) !== JSON.stringify(DEFAULT_KDP_CLEAN_SEAL_LAYERS) ||
        JSON.stringify(kdpCleanSealCopy) !== JSON.stringify(DEFAULT_KDP_CLEAN_SEAL_COPY) ||
        kdpCustomPhotos.length > 0
      : projectId === 'power-of-light'
      ? JSON.stringify(powerOfLightLayers) !== JSON.stringify(DEFAULT_POWER_OF_LIGHT_LAYERS) ||
        JSON.stringify(powerOfLightCopy) !== JSON.stringify(DEFAULT_POWER_OF_LIGHT_COPY)
      : projectId === 'any-case-orbit'
      ? JSON.stringify(anyCaseLayers) !== JSON.stringify(DEFAULT_ANY_CASE_LAYERS) ||
        JSON.stringify(anyCaseCopy) !== JSON.stringify(DEFAULT_ANY_CASE_COPY)
      : projectId === 'rico-showcase-08'
      ? JSON.stringify(ricoShowcaseLayers) !== JSON.stringify(DEFAULT_RICO_SHOWCASE_LAYERS) ||
        JSON.stringify(ricoShowcaseCopy) !== JSON.stringify(DEFAULT_RICO_SHOWCASE_COPY) ||
        ricoShowcasePhotos.length > 0
      : projectId === 'atc-signs-showcase'
      ? JSON.stringify(atcSignsLayers) !== JSON.stringify(DEFAULT_ATC_SIGNS_LAYERS) ||
        JSON.stringify(atcSignsCopy) !== JSON.stringify(DEFAULT_ATC_SIGNS_COPY) ||
        atcSignsPhotos.length > 0
      : projectId === 'efs-xtreme-studio'
      ? JSON.stringify(efsXtremeLayers) !== JSON.stringify(DEFAULT_EFS_XTREME_LAYERS) ||
        JSON.stringify(efsXtremeCopy) !== JSON.stringify(DEFAULT_EFS_XTREME_COPY) ||
        Boolean(efsXtremeShockUrl)
      : projectId === 'aor-logo-reveal'
      ? JSON.stringify(aorLogoLayers) !== JSON.stringify(DEFAULT_AOR_LOGO_LAYERS) ||
        JSON.stringify(aorLogoCopy) !== JSON.stringify(DEFAULT_AOR_LOGO_COPY) ||
        Boolean(aorLogoCustomUrl)
      : projectId === 'metal-cards-3d'
      ? JSON.stringify(metalCardsLayers) !== JSON.stringify(DEFAULT_METAL_CARDS_LAYERS) ||
        JSON.stringify(metalCardsCopy) !== JSON.stringify(DEFAULT_METAL_CARDS_COPY) ||
        Object.values(metalCardsUrls).some(Boolean)
      : projectId === 'variant-wheel-3d'
      ? JSON.stringify(variantWheelLayers) !== JSON.stringify(DEFAULT_VARIANT_WHEEL_LAYERS) ||
        JSON.stringify(variantWheelCopy) !== JSON.stringify(DEFAULT_VARIANT_WHEEL_COPY) ||
        Object.values(variantWheelUrls).some(Boolean)
      : projectId === 'fuel-covert-editorial'
      ? JSON.stringify(fuelCovertLayers) !== JSON.stringify(DEFAULT_FUEL_COVERT_LAYERS) ||
        JSON.stringify(fuelCovertCopy) !== JSON.stringify(DEFAULT_FUEL_COVERT_COPY) ||
        Object.values(fuelCovertUrls).some(Boolean)
      : projectId === 'aline-destiny-showcase'
      ? JSON.stringify(alineDestinyLayers) !== JSON.stringify(DEFAULT_ALINE_DESTINY_LAYERS) ||
        JSON.stringify(alineDestinyCopy) !== JSON.stringify(DEFAULT_ALINE_DESTINY_COPY) ||
        Object.values(alineDestinyUrls).some(Boolean)
      : projectId === 'orbital-collapse-loop'
      ? JSON.stringify(orbitalCollapseLayers) !== JSON.stringify(DEFAULT_ORBITAL_COLLAPSE_LAYERS) ||
        JSON.stringify(orbitalCollapseCopy) !== JSON.stringify(DEFAULT_ORBITAL_COLLAPSE_COPY)
      : projectId === 'hella-antares-showcase'
      ? JSON.stringify(hellaAntaresLayers) !== JSON.stringify(DEFAULT_HELLA_ANTARES_LAYERS) ||
        JSON.stringify(hellaAntaresCopy) !== JSON.stringify(DEFAULT_HELLA_ANTARES_COPY)
      : projectId === 'stickman-walk-loop'
      ? JSON.stringify(stickmanWalkLayers) !== JSON.stringify(DEFAULT_STICKMAN_WALK_LAYERS) ||
        JSON.stringify(stickmanWalkCopy) !== JSON.stringify(DEFAULT_STICKMAN_WALK_COPY)
      : projectId === 'sa-stickman-briefing'
      ? JSON.stringify(saBriefingLayers) !== JSON.stringify(DEFAULT_SA_BRIEFING_LAYERS) ||
        JSON.stringify(saBriefingCopy) !== JSON.stringify(DEFAULT_SA_BRIEFING_COPY)
      : projectId === 'hello-flip-stack'
      ? JSON.stringify(helloFlipLayers) !== JSON.stringify(DEFAULT_HELLO_FLIP_LAYERS) ||
        JSON.stringify(helloFlipCopy) !== JSON.stringify(DEFAULT_HELLO_FLIP_COPY)
      : projectId === 'coming-soon-stretch'
      ? JSON.stringify(comingStretchLayers) !== JSON.stringify(DEFAULT_COMING_STRETCH_LAYERS) ||
        JSON.stringify(comingStretchCopy) !== JSON.stringify(DEFAULT_COMING_STRETCH_COPY)
      : projectId === 'coming-soon-ribbons'
      ? JSON.stringify(comingRibbonsLayers) !== JSON.stringify(DEFAULT_COMING_RIBBONS_LAYERS) ||
        JSON.stringify(comingRibbonsCopy) !== JSON.stringify(DEFAULT_COMING_RIBBONS_COPY)
      : projectId === 'maxxis-razr-ribbon'
      ? JSON.stringify(maxxisRibbonLayers) !== JSON.stringify(DEFAULT_MAXXIS_RIBBON_LAYERS) ||
        JSON.stringify(maxxisRibbonCopy) !== JSON.stringify(DEFAULT_MAXXIS_RIBBON_COPY)
      : projectId === 'royal-black-mile'
      ? JSON.stringify(royalMileLayers) !== JSON.stringify(DEFAULT_ROYAL_MILE_LAYERS) ||
        JSON.stringify(royalMileCopy) !== JSON.stringify(DEFAULT_ROYAL_MILE_COPY) ||
        Object.keys(royalMileUrls).length > 0
      : projectId === 'royal-mile-spec-reel'
      ? JSON.stringify(royalSpecLayers) !== JSON.stringify(DEFAULT_ROYAL_SPEC_LAYERS) ||
        JSON.stringify(royalSpecCopy) !== JSON.stringify(DEFAULT_ROYAL_SPEC_COPY) ||
        Object.keys(royalSpecUrls).length > 0
      : projectId === 'fit-one-five-kinetic'
      ? JSON.stringify(fit15Layers) !== JSON.stringify(DEFAULT_FIT15_LAYERS) ||
        JSON.stringify(fit15Copy) !== JSON.stringify(DEFAULT_FIT15_COPY)
      : JSON.stringify(resistanceLayers) !== JSON.stringify(DEFAULT_RESISTANCE_LAYERS) ||
        JSON.stringify(resistanceCopy) !== JSON.stringify(DEFAULT_RESISTANCE_COPY) ||
        resistanceCustomPhotos.length > 0;

  const renderToggleRow = (
    key: string,
    label: string,
    detail: string,
    active: boolean,
    onClick: () => void
  ) => (
    <button
      key={key}
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className="group w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-left border border-transparent hover:border-zinc-800/80 hover:bg-zinc-900/60 transition-colors cursor-pointer"
    >
      <div className="min-w-0">
        <div className={`text-xs font-medium ${active ? 'text-zinc-100' : 'text-zinc-500'}`}>
          {label}
        </div>
        <div className="text-[11px] text-zinc-500 truncate mt-0.5">{detail}</div>
      </div>
      <span
        className={`w-8 h-4.5 rounded-full relative transition-colors shrink-0 ${
          active ? 'bg-blue-600' : 'bg-zinc-800'
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-3.5 h-3.5 rounded-full bg-white transition-transform duration-150 ${
            active ? 'translate-x-3.5' : 'translate-x-0'
          }`}
        />
      </span>
    </button>
  );

  return (
    <aside className="bg-[#0B0B0F] border border-zinc-800/80 rounded-xl p-5 flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4 pb-4 border-b border-zinc-800/70">
        <div>
          <h2 className="text-sm font-semibold text-zinc-100">Render Layers & Copy</h2>
          <p className="text-xs text-zinc-500 mt-0.5">Isolate passes & customize typography live</p>
        </div>
        {isModified && (
          <button
            type="button"
            onClick={onResetCurrent}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-zinc-300 hover:text-white bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        )}
      </div>

      {/* Render Pass Toggles */}
      <div className="flex flex-col gap-2">
        {projectId === 'aesthetic-therapy'
          ? AESTHETIC_LAYER_ITEMS.map((item) =>
              renderToggleRow(
                item.key,
                item.label,
                item.detail,
                aestheticLayers[item.key],
                () => onToggleAestheticLayer(item.key)
              )
            )
          : projectId === 'made-by-google-ix'
          ? GOOGLE_LAYER_ITEMS.map((item) =>
              renderToggleRow(
                item.key,
                item.label,
                item.detail,
                googleLayers[item.key],
                () => onToggleGoogleLayer(item.key)
              )
            )
          : projectId === 'dynamic-stomp-opener'
          ? STOMP_LAYER_ITEMS.map((item) =>
              renderToggleRow(
                item.key,
                item.label,
                item.detail,
                stompLayers[item.key],
                () => onToggleStompLayer(item.key)
              )
            )
          : projectId === 'absolute-offroad'
          ? OFFROAD_LAYER_ITEMS.map((item) =>
              renderToggleRow(
                item.key,
                item.label,
                item.detail,
                offroadLayers[item.key],
                () => onToggleOffroadLayer(item.key)
              )
            )
          : projectId === 'skyscanner-motion'
          ? SKY_LAYER_ITEMS.map((item) =>
              renderToggleRow(
                item.key,
                item.label,
                item.detail,
                skyLayers[item.key],
                () => onToggleSkyLayer(item.key)
              )
            )
          : projectId === 'autostore-flow'
          ? AUTO_LAYER_ITEMS.map((item) =>
              renderToggleRow(
                item.key,
                item.label,
                item.detail,
                autoLayers[item.key],
                () => onToggleAutoLayer(item.key)
              )
            )
          : projectId === 'minimal-kinetic'
          ? MINIMAL_LAYER_ITEMS.map((item) =>
              renderToggleRow(
                item.key,
                item.label,
                item.detail,
                minimalLayers[item.key],
                () => onToggleMinimalLayer(item.key)
              )
            )
          : projectId === 'havoline-promo'
          ? HAVOLINE_LAYER_ITEMS.map((item) =>
              renderToggleRow(
                item.key,
                item.label,
                item.detail,
                havolineLayers[item.key],
                () => onToggleHavolineLayer(item.key)
              )
            )
          : projectId === 'dodge-charger'
          ? DODGE_LAYER_ITEMS.map((item) =>
              renderToggleRow(
                item.key,
                item.label,
                item.detail,
                dodgeLayers[item.key],
                () => onToggleDodgeLayer(item.key)
              )
            )
          : projectId === 'winchin-bullbar'
          ? WINCHIN_AD1_LAYER_ITEMS.map((item) =>
              renderToggleRow(
                item.key,
                item.label,
                item.detail,
                winchinAd1Layers[item.key],
                () => onToggleWinchInAd1Layer(item.key)
              )
            )
          : projectId === 'winchin-runva'
          ? WINCHIN_AD2_LAYER_ITEMS.map((item) =>
              renderToggleRow(
                item.key,
                item.label,
                item.detail,
                winchinAd2Layers[item.key],
                () => onToggleWinchInAd2Layer(item.key)
              )
            )
          : projectId === 'winchin-overland'
          ? WINCHIN_AD3_LAYER_ITEMS.map((item) =>
              renderToggleRow(
                item.key,
                item.label,
                item.detail,
                winchinAd3Layers[item.key],
                () => onToggleWinchInAd3Layer(item.key)
              )
            )
          : projectId === 'winchin-turntable'
          ? TURNTABLE_LAYER_ITEMS.map((item) =>
              renderToggleRow(
                item.key,
                item.label,
                item.detail,
                turntableLayers[item.key],
                () => onToggleTurntableLayer(item.key)
              )
            )
          : projectId === 'winchin-runva-13000'
          ? RUNVA13K_LAYER_ITEMS.map((item) =>
              renderToggleRow(
                item.key,
                item.label,
                item.detail,
                runva13kLayers[item.key],
                () => onToggleRunva13kLayer(item.key)
              )
            )
          : projectId === 'winchin-runva-logo'
          ? RUNVA_LOGO_LAYER_ITEMS.map((item) =>
              renderToggleRow(
                item.key,
                item.label,
                item.detail,
                runvaLogoLayers[item.key],
                () => onToggleRunvaLogoLayer(item.key)
              )
            )
          : projectId === 'illuzion-resistance' || projectId === 'boesman-lc79-resistance'
          ? RESISTANCE_LAYER_ITEMS.map((item) => {
              const isBoesmanRes = projectId === 'boesman-lc79-resistance';
              let label = item.label;
              let detail = item.detail;
              if (isBoesmanRes) {
                if (item.key === 'footagePlates') {
                  label = 'Boesman LC79 Full-Color Photos';
                  detail = 'Focal-framed LC79 build shots & custom overrides';
                } else if (item.key === 'colorGrading') {
                  label = 'Natural Color Contrast Polish';
                  detail = 'True full color (no B&W or blue tint)';
                } else if (item.key === 'strobeFlashes') {
                  label = 'Intro & Transition Flashes';
                  detail = 'Crisp neutral white flashes on key beat hits';
                } else if (item.key === 'kineticTypography') {
                  label = 'BOESMAN & COMING SOON Titles';
                  detail = 'Bold intro title + kinetic Playfair italic teaser';
                } else if (item.key === 'brandBadges') {
                  label = 'Official AOR Logo & Outro';
                  detail = 'Top-right AOR logo + full-screen Absolute Offroad outro';
                }
              }
              return renderToggleRow(
                item.key,
                label,
                detail,
                resistanceLayers[item.key],
                () => onToggleResistanceLayer(item.key)
              );
            })
          : projectId === 'krugersdorp-painters'
          ? KDP_LAYER_ITEMS.map((item) =>
              renderToggleRow(
                item.key,
                item.label,
                item.detail,
                kdpLayers[item.key],
                () => onToggleKdpLayer(item.key)
              )
            )
          : projectId === 'kdp-roof-nuptse'
          ? KDP_NUPTSE_LAYER_ITEMS.map((item) =>
              renderToggleRow(
                item.key,
                item.label,
                item.detail,
                kdpNuptseLayers[item.key],
                () => onToggleKdpNuptseLayer(item.key)
              )
            )
          : projectId === 'kdp-roof-arrows'
          ? KDP_ARROWS_LAYER_ITEMS.map((item) =>
              renderToggleRow(
                item.key,
                item.label,
                item.detail,
                kdpArrowsLayers[item.key],
                () => onToggleKdpArrowsLayer(item.key)
              )
            )
          : projectId === 'coca-cola-zero-caffeine'
          ? COKE_ZERO_LAYER_ITEMS.map((item) =>
              renderToggleRow(
                item.key,
                item.label,
                item.detail,
                cokeZeroLayers[item.key],
                () => onToggleCokeZeroLayer(item.key)
              )
            )
          : projectId === 'softwarewow-reel'
          ? SOFTWAREWOW_LAYER_ITEMS.map((item) =>
              renderToggleRow(
                item.key,
                item.label,
                item.detail,
                softwareWowLayers[item.key],
                () => onToggleSoftwareWowLayer(item.key)
              )
            )
          : projectId === 'cambridge-audio-carousel'
          ? CAMBRIDGE_AUDIO_LAYER_ITEMS.map((item) =>
              renderToggleRow(
                item.key,
                item.label,
                item.detail,
                cambridgeAudioLayers[item.key],
                () => onToggleCambridgeAudioLayer(item.key)
              )
            )
          : projectId === 'vertical-accordion-index'
          ? VERTICAL_INDEX_LAYER_ITEMS.map((item) =>
              renderToggleRow(
                item.key,
                item.label,
                item.detail,
                verticalIndexLayers[item.key],
                () => onToggleVerticalIndexLayer(item.key)
              )
            )
          : projectId === 'generalcondition-exhibition'
          ? GENERAL_CONDITION_LAYER_ITEMS.map((item) =>
              renderToggleRow(
                item.key,
                item.label,
                item.detail,
                generalConditionLayers[item.key],
                () => onToggleGeneralConditionLayer(item.key)
              )
            )
          : projectId === 'kdp-clean-seal-paint'
          ? KDP_CLEAN_SEAL_LAYER_ITEMS.map((item) =>
              renderToggleRow(
                item.key,
                item.label,
                item.detail,
                kdpCleanSealLayers[item.key],
                () => onToggleKdpCleanSealLayer(item.key)
              )
            )
          : projectId === 'power-of-light'
          ? POWER_OF_LIGHT_LAYER_ITEMS.map((item) =>
              renderToggleRow(
                item.key,
                item.label,
                item.detail,
                powerOfLightLayers[item.key],
                () => onTogglePowerOfLightLayer(item.key)
              )
            )
          : projectId === 'any-case-orbit'
          ? ANY_CASE_LAYER_ITEMS.map((item) =>
              renderToggleRow(
                item.key,
                item.label,
                item.detail,
                anyCaseLayers[item.key],
                () => onToggleAnyCaseLayer(item.key)
              )
            )
          : projectId === 'rico-showcase-08'
          ? RICO_SHOWCASE_LAYER_ITEMS.map((item) =>
              renderToggleRow(
                item.key,
                item.label,
                item.detail,
                ricoShowcaseLayers[item.key],
                () => onToggleRicoShowcaseLayer(item.key)
              )
            )
          : projectId === 'atc-signs-showcase'
          ? ATC_SIGNS_LAYER_ITEMS.map((item) =>
              renderToggleRow(
                item.key,
                item.label,
                item.detail,
                atcSignsLayers[item.key],
                () => onToggleAtcSignsLayer(item.key)
              )
            )
          : projectId === 'efs-xtreme-studio'
          ? EFS_XTREME_LAYER_ITEMS.map((item) =>
              renderToggleRow(
                item.key,
                item.label,
                item.detail,
                efsXtremeLayers[item.key],
                () => onToggleEfsXtremeLayer(item.key)
              )
            )
          : projectId === 'aor-logo-reveal'
          ? AOR_LOGO_LAYER_ITEMS.map((item) =>
              renderToggleRow(
                item.key,
                item.label,
                item.detail,
                aorLogoLayers[item.key],
                () => onToggleAorLogoLayer(item.key)
              )
            )
          : projectId === 'metal-cards-3d'
          ? METAL_CARDS_LAYER_ITEMS.map((item) =>
              renderToggleRow(
                item.key,
                item.label,
                item.detail,
                metalCardsLayers[item.key],
                () => onToggleMetalCardsLayer(item.key)
              )
            )
          : projectId === 'variant-wheel-3d'
          ? VARIANT_WHEEL_LAYER_ITEMS.map((item) =>
              renderToggleRow(
                item.key,
                item.label,
                item.detail,
                variantWheelLayers[item.key],
                () => onToggleVariantWheelLayer(item.key)
              )
            )
          : projectId === 'fuel-covert-editorial'
          ? FUEL_COVERT_LAYER_ITEMS.map((item) =>
              renderToggleRow(
                item.key,
                item.label,
                item.detail,
                fuelCovertLayers[item.key],
                () => onToggleFuelCovertLayer(item.key)
              )
            )
          : projectId === 'aline-destiny-showcase'
          ? ALINE_DESTINY_LAYER_ITEMS.map((item) =>
              renderToggleRow(
                item.key,
                item.label,
                item.detail,
                alineDestinyLayers[item.key],
                () => onToggleAlineDestinyLayer(item.key)
              )
            )
          : projectId === 'orbital-collapse-loop'
          ? ORBITAL_COLLAPSE_LAYER_ITEMS.map((item) =>
              renderToggleRow(
                item.key,
                item.label,
                item.detail,
                orbitalCollapseLayers[item.key],
                () => onToggleOrbitalCollapseLayer(item.key)
              )
            )
          : projectId === 'hella-antares-showcase'
          ? HELLA_ANTARES_LAYER_ITEMS.map((item) =>
              renderToggleRow(
                item.key,
                item.label,
                item.detail,
                hellaAntaresLayers[item.key],
                () => onToggleHellaAntaresLayer(item.key)
              )
            )
          : projectId === 'stickman-walk-loop'
          ? STICKMAN_WALK_LAYER_ITEMS.map((item) =>
              renderToggleRow(
                item.key,
                item.label,
                item.detail,
                stickmanWalkLayers[item.key],
                () => onToggleStickmanWalkLayer(item.key)
              )
            )
          : projectId === 'sa-stickman-briefing'
          ? SA_BRIEFING_LAYER_ITEMS.map((item) =>
              renderToggleRow(
                item.key,
                item.label,
                item.detail,
                saBriefingLayers[item.key],
                () => onToggleSaBriefingLayer(item.key)
              )
            )
          : projectId === 'hello-flip-stack'
          ? HELLO_FLIP_LAYER_ITEMS.map((item) =>
              renderToggleRow(
                item.key,
                item.label,
                item.detail,
                helloFlipLayers[item.key],
                () => onToggleHelloFlipLayer(item.key)
              )
            )
          : projectId === 'coming-soon-stretch'
          ? COMING_STRETCH_LAYER_ITEMS.map((item) =>
              renderToggleRow(
                item.key,
                item.label,
                item.detail,
                comingStretchLayers[item.key],
                () => onToggleComingStretchLayer(item.key)
              )
            )
          : projectId === 'coming-soon-ribbons'
          ? COMING_RIBBONS_LAYER_ITEMS.map((item) =>
              renderToggleRow(
                item.key,
                item.label,
                item.detail,
                comingRibbonsLayers[item.key],
                () => onToggleComingRibbonsLayer(item.key)
              )
            )
          : projectId === 'maxxis-razr-ribbon'
          ? MAXXIS_RIBBON_LAYER_ITEMS.map((item) =>
              renderToggleRow(
                item.key,
                item.label,
                item.detail,
                maxxisRibbonLayers[item.key],
                () => onToggleMaxxisRibbonLayer(item.key)
              )
            )
          : projectId === 'royal-black-mile'
          ? ROYAL_MILE_LAYER_ITEMS.map((item) =>
              renderToggleRow(
                item.key,
                item.label,
                item.detail,
                royalMileLayers[item.key],
                () => onToggleRoyalMileLayer(item.key)
              )
            )
          : projectId === 'royal-mile-spec-reel'
          ? ROYAL_SPEC_LAYER_ITEMS.map((item) =>
              renderToggleRow(
                item.key,
                item.label,
                item.detail,
                royalSpecLayers[item.key],
                () => onToggleRoyalSpecLayer(item.key)
              )
            )
          : projectId === 'fit-one-five-kinetic'
          ? FIT15_LAYER_ITEMS.map((item) =>
              renderToggleRow(
                item.key,
                item.label,
                item.detail,
                fit15Layers[item.key],
                () => onToggleFit15Layer(item.key)
              )
            )
          : WAGTAIL_LAYER_ITEMS.map((item) =>
              renderToggleRow(
                item.key,
                item.label,
                item.detail,
                wagtailLayers[item.key],
                () => onToggleWagtailLayer(item.key)
              )
            )}
      </div>

      {/* Live Text Overrides */}
      <div className="pt-4 border-t border-zinc-800/70 flex flex-col gap-3.5">
        <h3 className="text-xs font-semibold text-zinc-300">Live Typography Override</h3>

        {projectId === 'aesthetic-therapy' ? (
          <>
            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] text-zinc-500">Act 02 Horizon Phrase</span>
              <input
                type="text"
                value={aestheticCopy.introPhrase}
                maxLength={24}
                onChange={(e) => onChangeAestheticCopy({ introPhrase: e.target.value })}
                className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                placeholder="Don't Skip"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] text-zinc-500">Act 05 Prompt Box Phrase</span>
              <input
                type="text"
                value={aestheticCopy.promptPhrase}
                maxLength={32}
                onChange={(e) => onChangeAestheticCopy({ promptPhrase: e.target.value })}
                className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                placeholder="Aesthetic Therapy"
              />
            </label>
          </>
        ) : projectId === 'made-by-google-ix' ? (
          <>
            <div className="grid grid-cols-2 gap-2.5">
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-zinc-500">Opening Prefix</span>
                <input
                  type="text"
                  value={googleCopy.madeBy}
                  maxLength={16}
                  onChange={(e) => onChangeGoogleCopy({ madeBy: e.target.value })}
                  className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="Made by"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-zinc-500">Brand Name</span>
                <input
                  type="text"
                  value={googleCopy.brand}
                  maxLength={16}
                  onChange={(e) => onChangeGoogleCopy({ brand: e.target.value })}
                  className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="Google"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-zinc-500">Act 02 Word 1</span>
                <input
                  type="text"
                  value={googleCopy.aiName}
                  maxLength={16}
                  onChange={(e) => onChangeGoogleCopy({ aiName: e.target.value })}
                  className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="Gemini"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-zinc-500">Act 02 Word 2</span>
                <input
                  type="text"
                  value={googleCopy.osName}
                  maxLength={16}
                  onChange={(e) => onChangeGoogleCopy({ osName: e.target.value })}
                  className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="Android"
                />
              </label>
            </div>
          </>
        ) : projectId === 'dynamic-stomp-opener' ? (
          <>
            <div className="grid grid-cols-2 gap-2.5">
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-zinc-500">Opening Greeting</span>
                <input
                  type="text"
                  value={stompCopy.opener}
                  maxLength={14}
                  onChange={(e) => onChangeStompCopy({ opener: e.target.value })}
                  className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="Hello!"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-zinc-500">Knockout Hero Word</span>
                <input
                  type="text"
                  value={stompCopy.heroWord}
                  maxLength={10}
                  onChange={(e) => onChangeStompCopy({ heroWord: e.target.value })}
                  className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="New"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-zinc-500">Violet Square Title</span>
                <input
                  type="text"
                  value={stompCopy.titleCard}
                  maxLength={18}
                  onChange={(e) => onChangeStompCopy({ titleCard: e.target.value })}
                  className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="Stomp Opener"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-zinc-500">Endcard Brand</span>
                <input
                  type="text"
                  value={stompCopy.brandMark}
                  maxLength={16}
                  onChange={(e) => onChangeStompCopy({ brandMark: e.target.value })}
                  className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="envato"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] text-zinc-500">3-Line Stacked Statement</span>
              <input
                type="text"
                value={stompCopy.statement}
                maxLength={24}
                onChange={(e) => onChangeStompCopy({ statement: e.target.value })}
                className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                placeholder="LOVE THE WORDS."
              />
            </label>
          </>
        ) : projectId === 'absolute-offroad' ? (
          <>
            {/* 6 Curated Boesman × Extreme LDX-GEN2 Phone Photo Slots */}
            <div className="flex flex-col gap-2 pb-3 border-b border-zinc-800/70">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-zinc-300">
                  Boesman × LDX-GEN2 Photos (6 Shots)
                </span>
                <span className="text-[10px] font-mono tabular-nums text-zinc-500">
                  100% Clean Photo
                </span>
              </div>
              <p className="text-[11px] text-zinc-500 leading-relaxed">
                Drop in 6 still phone photos—each card splits open to reveal your photo with smooth dolly or slider motion and zero text over the image.
              </p>

              <div className="grid grid-cols-2 gap-2 pt-1">
                {OFFROAD_BEATS.map((beat) => {
                  const previewUrl = offroadPhotoUrls[beat.index];
                  return (
                    <div
                      key={beat.index}
                      className="relative rounded-lg border border-zinc-800 bg-black/70 overflow-hidden group"
                    >
                      <label className="block cursor-pointer" title={beat.shotHint}>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              onUploadOffroadPhoto(beat.index, file);
                            }
                            e.target.value = '';
                          }}
                        />
                        {previewUrl ? (
                          <div className="relative h-18 w-full">
                            <img
                              src={previewUrl}
                              alt={`Shot 0${beat.index + 1} ${beat.shotLabel}`}
                              className="h-full w-full object-cover"
                            />
                            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/55 to-transparent px-2 py-1">
                              <div className="text-[10px] font-mono text-zinc-200 truncate">
                                0{beat.index + 1} · {beat.shotLabel}
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="h-18 w-full px-2 py-1.5 flex flex-col items-center justify-center gap-0.5 text-center hover:bg-zinc-900/70 transition-colors">
                            <Upload className="w-3.5 h-3.5 text-zinc-500 group-hover:text-zinc-300 transition-colors" />
                            <div className="text-[10px] font-medium text-zinc-300 truncate max-w-full">
                              0{beat.index + 1} · {beat.shotLabel}
                            </div>
                            <div className="text-[9px] text-zinc-500 truncate max-w-full">
                              {beat.splitDir === 'vertical' ? 'V-Split' : 'H-Split'} · {beat.cameraMove}
                            </div>
                          </div>
                        )}
                      </label>

                      {previewUrl && (
                        <button
                          type="button"
                          onClick={() => onClearOffroadPhoto(beat.index)}
                          title={`Remove Shot 0${beat.index + 1}`}
                          aria-label={`Remove Shot 0${beat.index + 1}`}
                          className="absolute top-1.5 right-1.5 w-5 h-5 rounded-md bg-black/80 hover:bg-zinc-900 border border-zinc-700 text-zinc-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-zinc-500">Act 02 Hook Phrase</span>
                <input
                  type="text"
                  value={offroadCopy.hookPhrase}
                  maxLength={20}
                  onChange={(e) => onChangeOffroadCopy({ hookPhrase: e.target.value })}
                  className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="Meet Boesman."
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-zinc-500">Act 04 Typed Brand</span>
                <input
                  type="text"
                  value={offroadCopy.brandName}
                  maxLength={24}
                  onChange={(e) => onChangeOffroadCopy({ brandName: e.target.value })}
                  className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="Absolute Offroad"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] text-zinc-500">6 Split Title Cards (comma-separated)</span>
              <input
                type="text"
                value={offroadCopy.servicesCsv}
                maxLength={160}
                onChange={(e) => onChangeOffroadCopy({ servicesCsv: e.target.value })}
                className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                placeholder="BOESMAN, EXTREME LDX-GEN2, LASER CUT CNC, ..."
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] text-zinc-500">Optional Card Subtitles (clear to hide)</span>
              <input
                type="text"
                value={offroadCopy.specsCsv}
                maxLength={320}
                onChange={(e) => onChangeOffroadCopy({ specsCsv: e.target.value })}
                className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                placeholder="Dark Charcoal LC79 Double Cab · Full House Build, ..."
              />
            </label>

            <div className="grid grid-cols-2 gap-2.5">
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-zinc-500">Endcard CTA Pill</span>
                <input
                  type="text"
                  value={offroadCopy.ctaText}
                  maxLength={24}
                  onChange={(e) => onChangeOffroadCopy({ ctaText: e.target.value })}
                  className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="BOOK YOUR LC79 BUILD"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-zinc-500">Endcard Subline</span>
                <input
                  type="text"
                  value={offroadCopy.subline}
                  maxLength={64}
                  onChange={(e) => onChangeOffroadCopy({ subline: e.target.value })}
                  className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="BOESMAN · LC79 DOUBLE CAB · EXTREME LDX-GEN2"
                />
              </label>
            </div>
          </>
        ) : projectId === 'skyscanner-motion' ? (
          <>
            <div className="grid grid-cols-2 gap-2.5">
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-zinc-500">Brand Wordmark</span>
                <input
                  type="text"
                  value={skyCopy.brandName}
                  maxLength={18}
                  onChange={(e) => onChangeSkyCopy({ brandName: e.target.value })}
                  className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="Skyscanner"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-zinc-500">Motion Grid Word</span>
                <input
                  type="text"
                  value={skyCopy.gridWord}
                  maxLength={18}
                  onChange={(e) => onChangeSkyCopy({ gridWord: e.target.value })}
                  className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="EXTRAORDINARY"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-zinc-500">Act 01 Hero Line 1</span>
                <input
                  type="text"
                  value={skyCopy.heroLine1}
                  maxLength={18}
                  onChange={(e) => onChangeSkyCopy({ heroLine1: e.target.value })}
                  className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="OUR BRAND."
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-zinc-500">Act 01 Hero Line 2</span>
                <input
                  type="text"
                  value={skyCopy.heroLine2}
                  maxLength={18}
                  onChange={(e) => onChangeSkyCopy({ heroLine2: e.target.value })}
                  className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="IN MOTION."
                />
              </label>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] text-zinc-500">Act 02 Editorial Serif Line 1</span>
              <input
                type="text"
                value={skyCopy.manifestoLine1}
                maxLength={36}
                onChange={(e) => onChangeSkyCopy({ manifestoLine1: e.target.value })}
                className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                placeholder="Skyscanner is a brand by"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] text-zinc-500">Act 02 Editorial Serif Line 2</span>
              <input
                type="text"
                value={skyCopy.manifestoLine2}
                maxLength={36}
                onChange={(e) => onChangeSkyCopy({ manifestoLine2: e.target.value })}
                className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                placeholder="travellers, for travellers."
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] text-zinc-500">Act 12 Bookend Billboard</span>
              <input
                type="text"
                value={skyCopy.finaleWord}
                maxLength={22}
                onChange={(e) => onChangeSkyCopy({ finaleWord: e.target.value })}
                className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                placeholder="JOURNEY BEGINS"
              />
            </label>
          </>
        ) : projectId === 'autostore-flow' ? (
          <>
            <div className="grid grid-cols-2 gap-2.5">
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-zinc-500">Brand Wordmark</span>
                <input
                  type="text"
                  value={autoCopy.brandName}
                  maxLength={18}
                  onChange={(e) => onChangeAutoCopy({ brandName: e.target.value })}
                  className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="AutoStore"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-zinc-500">Crimson Hero Word</span>
                <input
                  type="text"
                  value={autoCopy.heroWord}
                  maxLength={14}
                  onChange={(e) => onChangeAutoCopy({ heroWord: e.target.value })}
                  className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="flow"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-zinc-500">Act 01 Opening Line</span>
                <input
                  type="text"
                  value={autoCopy.openingPhrase}
                  maxLength={22}
                  onChange={(e) => onChangeAutoCopy({ openingPhrase: e.target.value })}
                  className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="We're bringing"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-zinc-500">Bento Maroon Headline</span>
                <input
                  type="text"
                  value={autoCopy.bentoHeadline}
                  maxLength={16}
                  onChange={(e) => onChangeAutoCopy({ bentoHeadline: e.target.value })}
                  className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="Think Big."
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-zinc-500">Billboard Line 1</span>
                <input
                  type="text"
                  value={autoCopy.billboardLine1}
                  maxLength={16}
                  onChange={(e) => onChangeAutoCopy({ billboardLine1: e.target.value })}
                  className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="Scale up."
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-zinc-500">Billboard Line 2</span>
                <input
                  type="text"
                  value={autoCopy.billboardLine2}
                  maxLength={16}
                  onChange={(e) => onChangeAutoCopy({ billboardLine2: e.target.value })}
                  className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="Speed up."
                />
              </label>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] text-zinc-500">Act 08 Crimson Finale</span>
              <input
                type="text"
                value={autoCopy.finaleLine}
                maxLength={32}
                onChange={(e) => onChangeAutoCopy({ finaleLine: e.target.value })}
                className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                placeholder="Moving things forward."
              />
            </label>
          </>
        ) : projectId === 'minimal-kinetic' ? (
          <>
            <div className="grid grid-cols-2 gap-2.5">
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-zinc-500">Act 01 Greeting</span>
                <input
                  type="text"
                  value={minimalCopy.greeting}
                  maxLength={16}
                  onChange={(e) => onChangeMinimalCopy({ greeting: e.target.value })}
                  className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="Hello!"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-zinc-500">Core Brand Mark</span>
                <input
                  type="text"
                  value={minimalCopy.brandWord}
                  maxLength={16}
                  onChange={(e) => onChangeMinimalCopy({ brandWord: e.target.value })}
                  className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="fiverr"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-zinc-500">Barbell Top Line</span>
                <input
                  type="text"
                  value={minimalCopy.qualityLine1}
                  maxLength={28}
                  onChange={(e) => onChangeMinimalCopy({ qualityLine1: e.target.value })}
                  className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="We always provide"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-zinc-500">Barbell Bottom Line</span>
                <input
                  type="text"
                  value={minimalCopy.qualityLine2}
                  maxLength={28}
                  onChange={(e) => onChangeMinimalCopy({ qualityLine2: e.target.value })}
                  className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="high quality freelancers"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] text-zinc-500">Act 12 CTA Line 1</span>
              <input
                type="text"
                value={minimalCopy.ctaLine1}
                maxLength={48}
                onChange={(e) => onChangeMinimalCopy({ ctaLine1: e.target.value })}
                className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                placeholder="Order this gig for professional projects"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] text-zinc-500">Act 12 CTA Line 2</span>
              <input
                type="text"
                value={minimalCopy.ctaLine2}
                maxLength={36}
                onChange={(e) => onChangeMinimalCopy({ ctaLine2: e.target.value })}
                className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                placeholder="Exclusively on fiverr"
              />
            </label>
          </>
        ) : projectId === 'havoline-promo' ? (
          <>
            {/* Bottle Asset Switcher: Original Havoline 20W-50 vs Provided AutoZone 5W-40 PNG + Custom Upload */}
            <div className="flex flex-col gap-2 pb-3 border-b border-zinc-800/70">
              <span className="text-[11px] font-medium text-zinc-300">Product Bottle Asset</span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClearHavolineBottle();
                    onChangeHavolineCopy({
                      bottlePreset: 'havoline',
                      heroLine2: 'HAVOLINE FORMULA',
                      heroLine3: 'SAE 20W-50',
                    });
                  }}
                  className={`px-2.5 py-2 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer ${
                    !havolineBottleUrl && havolineCopy.bottlePreset === 'havoline'
                      ? 'bg-blue-600/20 border-blue-500/60 text-white'
                      : 'bg-black/60 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  Havoline 20W-50
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClearHavolineBottle();
                    onChangeHavolineCopy({
                      bottlePreset: 'autozone',
                      heroLine2: 'AUTOZONE SYNTHETIC',
                      heroLine3: 'SAE 5W-40',
                    });
                  }}
                  className={`px-2.5 py-2 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer ${
                    !havolineBottleUrl && havolineCopy.bottlePreset === 'autozone'
                      ? 'bg-blue-600/20 border-blue-500/60 text-white'
                      : 'bg-black/60 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  AutoZone 5W-40 PNG
                </button>
              </div>

              <div className="flex items-center gap-2">
                <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-zinc-800 bg-black/70 hover:bg-zinc-900 text-[11px] text-zinc-300 cursor-pointer transition-colors">
                  <Upload className="w-3 h-3" />
                  {havolineBottleUrl ? 'Replace Custom Bottle PNG' : 'Upload Custom Bottle PNG'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) onUploadHavolineBottle(file);
                      e.target.value = '';
                    }}
                  />
                </label>
                {havolineBottleUrl && (
                  <button
                    type="button"
                    onClick={onClearHavolineBottle}
                    className="p-1.5 rounded-lg border border-zinc-800 bg-black/70 text-zinc-400 hover:text-white cursor-pointer"
                    aria-label="Remove custom bottle"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] text-zinc-500">Act 01 Opener Words (4 comma-separated)</span>
              <input
                type="text"
                value={havolineCopy.openerWords}
                maxLength={48}
                onChange={(e) => onChangeHavolineCopy({ openerWords: e.target.value })}
                className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                placeholder="WANT, LONGER, ENGINE, LIFE?"
              />
            </label>

            <div className="grid grid-cols-2 gap-2.5">
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-zinc-500">Act 02 Product Line</span>
                <input
                  type="text"
                  value={havolineCopy.heroLine2}
                  maxLength={24}
                  onChange={(e) => onChangeHavolineCopy({ heroLine2: e.target.value })}
                  className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="HAVOLINE FORMULA"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-zinc-500">Act 02 Grade Line</span>
                <input
                  type="text"
                  value={havolineCopy.heroLine3}
                  maxLength={18}
                  onChange={(e) => onChangeHavolineCopy({ heroLine3: e.target.value })}
                  className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="SAE 20W-50"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-zinc-500">Endcard Top Brand</span>
                <input
                  type="text"
                  value={havolineCopy.endBrandTop}
                  maxLength={14}
                  onChange={(e) => onChangeHavolineCopy({ endBrandTop: e.target.value })}
                  className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="CALTEX"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-zinc-500">Endcard Script Logo</span>
                <input
                  type="text"
                  value={havolineCopy.endBrandMain}
                  maxLength={16}
                  onChange={(e) => onChangeHavolineCopy({ endBrandMain: e.target.value })}
                  className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="Havoline"
                />
              </label>
            </div>
          </>
        ) : projectId === 'dodge-charger' ? (
          <>
            {/* Custom Hero Car & Top Side-Profile PNG Uploaders */}
            <div className="flex flex-col gap-2 pb-3 border-b border-zinc-800/70">
              <span className="text-[11px] font-medium text-zinc-300">Vehicle Cutout Assets</span>
              <p className="text-[11px] text-zinc-500 leading-relaxed">
                Uses the Smith-Blinn transparent 1968 Dodge Charger cutouts by default—drop in your own transparent PNGs to remix the poster for any vehicle.
              </p>

              <div className="flex items-center gap-2">
                <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-zinc-800 bg-black/70 hover:bg-zinc-900 text-[11px] text-zinc-300 cursor-pointer transition-colors">
                  <Upload className="w-3 h-3" />
                  {dodgeHeroUrl ? 'Replace Hero Car PNG' : 'Upload Hero Car PNG'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) onUploadDodgeHero(file);
                      e.target.value = '';
                    }}
                  />
                </label>
                {dodgeHeroUrl && (
                  <button
                    type="button"
                    onClick={onClearDodgeHero}
                    className="p-1.5 rounded-lg border border-zinc-800 bg-black/70 text-zinc-400 hover:text-white cursor-pointer"
                    aria-label="Remove custom hero car"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-zinc-800 bg-black/70 hover:bg-zinc-900 text-[11px] text-zinc-300 cursor-pointer transition-colors">
                  <Upload className="w-3 h-3" />
                  {dodgeProfileUrl ? 'Replace Side Profile PNG' : 'Upload Side Profile PNG'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) onUploadDodgeProfile(file);
                      e.target.value = '';
                    }}
                  />
                </label>
                {dodgeProfileUrl && (
                  <button
                    type="button"
                    onClick={onClearDodgeProfile}
                    className="p-1.5 rounded-lg border border-zinc-800 bg-black/70 text-zinc-400 hover:text-white cursor-pointer"
                    aria-label="Remove custom side profile"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-zinc-500">Primary Brand Word</span>
                <input
                  type="text"
                  value={dodgeCopy.brandTitle}
                  maxLength={14}
                  onChange={(e) => onChangeDodgeCopy({ brandTitle: e.target.value })}
                  className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="DODGE"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-zinc-500">Flush-Right Model</span>
                <input
                  type="text"
                  value={dodgeCopy.modelSubtitle}
                  maxLength={18}
                  onChange={(e) => onChangeDodgeCopy({ modelSubtitle: e.target.value })}
                  className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="CHARGER"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] text-zinc-500">Masked Spec Strip (space-separated tokens)</span>
              <input
                type="text"
                value={dodgeCopy.specLine}
                maxLength={32}
                onChange={(e) => onChangeDodgeCopy({ specLine: e.target.value })}
                className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                placeholder="1968 | V8 | 375 HP"
              />
            </label>
          </>
        ) : projectId === 'winchin-bullbar' ? (
          <>
            <div className="flex flex-col gap-2 pb-3 border-b border-zinc-800/70">
              <span className="text-[11px] font-medium text-zinc-300">MCC Bullbar Product Asset</span>
              <p className="text-[11px] text-zinc-500 leading-relaxed">
                Uses a high-detail studio MCC Post Type steel bullbar by default—upload a real photo from winch-in.co.za to swap it straight into Act 02.
              </p>
              <div className="flex items-center gap-2">
                <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-zinc-800 bg-black/70 hover:bg-zinc-900 text-[11px] text-zinc-300 cursor-pointer transition-colors">
                  <Upload className="w-3 h-3" />
                  {winchinAd1ImgUrl ? 'Replace MCC Bullbar Photo' : 'Upload MCC Bullbar Photo'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) onUploadWinchInAd1Img(file);
                      e.target.value = '';
                    }}
                  />
                </label>
                {winchinAd1ImgUrl && (
                  <button
                    type="button"
                    onClick={onClearWinchInAd1Img}
                    className="p-1.5 rounded-lg border border-zinc-800 bg-black/70 text-zinc-400 hover:text-white cursor-pointer"
                    aria-label="Remove custom bullbar photo"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-zinc-500">Rival Bare Price</span>
                <input
                  type="text"
                  value={winchinAd1Copy.rivalPrice}
                  maxLength={14}
                  onChange={(e) => onChangeWinchInAd1Copy({ rivalPrice: e.target.value })}
                  className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="R66,995"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-zinc-500">MCC Direct Price</span>
                <input
                  type="text"
                  value={winchinAd1Copy.mccPrice}
                  maxLength={14}
                  onChange={(e) => onChangeWinchInAd1Copy({ mccPrice: e.target.value })}
                  className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="R24,995"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-zinc-500">Savings Pill</span>
                <input
                  type="text"
                  value={winchinAd1Copy.savingsBadge}
                  maxLength={18}
                  onChange={(e) => onChangeWinchInAd1Copy({ savingsBadge: e.target.value })}
                  className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="SAVE R41,000+"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-zinc-500">Full Bundle Total</span>
                <input
                  type="text"
                  value={winchinAd1Copy.bundleTotal}
                  maxLength={14}
                  onChange={(e) => onChangeWinchInAd1Copy({ bundleTotal: e.target.value })}
                  className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="R46,485"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] text-zinc-500">Fitment Vehicles Strip</span>
              <input
                type="text"
                value={winchinAd1Copy.vehiclesLine}
                maxLength={48}
                onChange={(e) => onChangeWinchInAd1Copy({ vehiclesLine: e.target.value })}
                className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                placeholder="HILUX GD-6 · TRAVO · LC79 · RANGER T9"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] text-zinc-500">Endcard CTA Button</span>
              <input
                type="text"
                value={winchinAd1Copy.ctaText}
                maxLength={32}
                onChange={(e) => onChangeWinchInAd1Copy({ ctaText: e.target.value })}
                className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                placeholder="WHATSAPP FOR FITTED QUOTE"
              />
            </label>
          </>
        ) : projectId === 'winchin-runva' ? (
          <>
            <div className="flex flex-col gap-2 pb-3 border-b border-zinc-800/70">
              <span className="text-[11px] font-medium text-zinc-300">Runva 11XPS Product Asset</span>
              <p className="text-[11px] text-zinc-500 leading-relaxed">
                Uses a studio Runva 11XPS synthetic winch render by default—drop in a real winch PNG/photo to feature it in the 3.6× macro slam.
              </p>
              <div className="flex items-center gap-2">
                <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-zinc-800 bg-black/70 hover:bg-zinc-900 text-[11px] text-zinc-300 cursor-pointer transition-colors">
                  <Upload className="w-3 h-3" />
                  {winchinAd2ImgUrl ? 'Replace Runva Winch Photo' : 'Upload Runva Winch Photo'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) onUploadWinchInAd2Img(file);
                      e.target.value = '';
                    }}
                  />
                </label>
                {winchinAd2ImgUrl && (
                  <button
                    type="button"
                    onClick={onClearWinchInAd2Img}
                    className="p-1.5 rounded-lg border border-zinc-800 bg-black/70 text-zinc-400 hover:text-white cursor-pointer"
                    aria-label="Remove custom winch photo"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] text-zinc-500">Act 01 Problem Hook</span>
              <input
                type="text"
                value={winchinAd2Copy.hookLine1}
                maxLength={32}
                onChange={(e) => onChangeWinchInAd2Copy({ hookLine1: e.target.value })}
                className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                placeholder="WATER KILLS MOST WINCHES."
              />
            </label>

            <div className="grid grid-cols-2 gap-2.5">
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-zinc-500">Punchline</span>
                <input
                  type="text"
                  value={winchinAd2Copy.hookLine2}
                  maxLength={18}
                  onChange={(e) => onChangeWinchInAd2Copy({ hookLine2: e.target.value })}
                  className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="NOT RUNVA."
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-zinc-500">Polarity Flash Price</span>
                <input
                  type="text"
                  value={winchinAd2Copy.priceTag}
                  maxLength={14}
                  onChange={(e) => onChangeWinchInAd2Copy({ priceTag: e.target.value })}
                  className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="R14,495"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] text-zinc-500">Model Title</span>
              <input
                type="text"
                value={winchinAd2Copy.modelName}
                maxLength={28}
                onChange={(e) => onChangeWinchInAd2Copy({ modelName: e.target.value })}
                className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                placeholder="RUNVA 11XPS ADVENTURE"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] text-zinc-500">Competitor Savings Line</span>
              <input
                type="text"
                value={winchinAd2Copy.savingsSub}
                maxLength={40}
                onChange={(e) => onChangeWinchInAd2Copy({ savingsSub: e.target.value })}
                className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                placeholder="SAVE R10,000 VS WARN VR EVO 12S"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] text-zinc-500">Endcard CTA Button</span>
              <input
                type="text"
                value={winchinAd2Copy.ctaText}
                maxLength={32}
                onChange={(e) => onChangeWinchInAd2Copy({ ctaText: e.target.value })}
                className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                placeholder="ORDER DIRECT · WINCH-IN.CO.ZA"
              />
            </label>
          </>
        ) : projectId === 'winchin-overland' ? (
          <>
            <div className="flex flex-col gap-2 pb-3 border-b border-zinc-800/70">
              <span className="text-[11px] font-medium text-zinc-300">Overland & Hero Bakkie Assets</span>
              <p className="text-[11px] text-zinc-500 leading-relaxed">
                Procedural studio Wild Land RTT & kitted overland bakkie render cleanly out of the box—upload real Winch-In photos to swap either hero plate.
              </p>

              <div className="flex items-center gap-2">
                <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-zinc-800 bg-black/70 hover:bg-zinc-900 text-[11px] text-zinc-300 cursor-pointer transition-colors">
                  <Upload className="w-3 h-3" />
                  {winchinAd3OverlandUrl ? 'Replace Wild Land RTT Photo' : 'Upload Wild Land RTT Photo'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) onUploadWinchInAd3Overland(file);
                      e.target.value = '';
                    }}
                  />
                </label>
                {winchinAd3OverlandUrl && (
                  <button
                    type="button"
                    onClick={onClearWinchInAd3Overland}
                    className="p-1.5 rounded-lg border border-zinc-800 bg-black/70 text-zinc-400 hover:text-white cursor-pointer"
                    aria-label="Remove custom RTT photo"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-zinc-800 bg-black/70 hover:bg-zinc-900 text-[11px] text-zinc-300 cursor-pointer transition-colors">
                  <Upload className="w-3 h-3" />
                  {winchinAd3BakkieUrl ? 'Replace Poster Bakkie PNG' : 'Upload Poster Bakkie PNG'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) onUploadWinchInAd3Bakkie(file);
                      e.target.value = '';
                    }}
                  />
                </label>
                {winchinAd3BakkieUrl && (
                  <button
                    type="button"
                    onClick={onClearWinchInAd3Bakkie}
                    className="p-1.5 rounded-lg border border-zinc-800 bg-black/70 text-zinc-400 hover:text-white cursor-pointer"
                    aria-label="Remove custom poster bakkie"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] text-zinc-500">Act 01 Search Prompt</span>
              <input
                type="text"
                value={winchinAd3Copy.searchPrompt}
                maxLength={32}
                onChange={(e) => onChangeWinchInAd3Copy({ searchPrompt: e.target.value })}
                className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                placeholder="60-second camp setup SA"
              />
            </label>

            <div className="grid grid-cols-2 gap-2.5">
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-zinc-500">Poster Headline</span>
                <input
                  type="text"
                  value={winchinAd3Copy.posterTitle}
                  maxLength={14}
                  onChange={(e) => onChangeWinchInAd3Copy({ posterTitle: e.target.value })}
                  className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="WINCH-IN"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-zinc-500">Poster Subhead</span>
                <input
                  type="text"
                  value={winchinAd3Copy.posterSub}
                  maxLength={22}
                  onChange={(e) => onChangeWinchInAd3Copy({ posterSub: e.target.value })}
                  className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="BUILT FOR AFRICA"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] text-zinc-500">Masked Spec Strip</span>
              <input
                type="text"
                value={winchinAd3Copy.specStrip}
                maxLength={32}
                onChange={(e) => onChangeWinchInAd3Copy({ specStrip: e.target.value })}
                className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                placeholder="ADR69 | IP67 | ALRODE"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] text-zinc-500">Poster Footer Line</span>
              <input
                type="text"
                value={winchinAd3Copy.ctaText}
                maxLength={36}
                onChange={(e) => onChangeWinchInAd3Copy({ ctaText: e.target.value })}
                className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                placeholder="ONE-STOP OVERLANDING · RENT-TO-BUY"
              />
            </label>
          </>
        ) : projectId === 'winchin-turntable' ? (
          <>
            {/* 4 Transparent Bumper PNG Upload Slots */}
            <div className="flex flex-col gap-2 pb-3 border-b border-zinc-800/70">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-zinc-300">
                  4 Turntable Bumper PNGs
                </span>
                <span className="text-[10px] font-mono tabular-nums text-zinc-500">
                  Transparent PNG
                </span>
              </div>
              <p className="text-[11px] text-zinc-500 leading-relaxed">
                Clean architectural placeholders sit on the 4 turntable spokes by default—drop in up to 4 transparent bumper PNGs and they snap straight into the clockwise rotation with zero box or text overlay.
              </p>

              <div className="grid grid-cols-2 gap-2 pt-1">
                {TURNTABLE_SLOTS.map((slot) => {
                  const previewUrl = turntablePhotoUrls[slot.index];
                  return (
                    <div
                      key={slot.index}
                      className="relative rounded-lg border border-zinc-800 bg-black/70 overflow-hidden group"
                    >
                      <label className="block cursor-pointer" title={`Upload Bumper ${slot.code} PNG`}>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) onUploadTurntablePhoto(slot.index, file);
                            e.target.value = '';
                          }}
                        />
                        {previewUrl ? (
                          <div className="relative h-18 w-full flex items-center justify-center p-1.5" style={{ backgroundColor: slot.bgHex }}>
                            <img
                              src={previewUrl}
                              alt={`Bumper ${slot.code}`}
                              className="max-h-full max-w-full object-contain"
                            />
                            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-2 py-0.5">
                              <div className="text-[10px] font-mono text-zinc-100 truncate">
                                {slot.code} · Custom PNG
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="h-18 w-full px-2 py-1.5 flex flex-col items-center justify-center gap-0.5 text-center hover:bg-zinc-900/70 transition-colors">
                            <div className="flex items-center gap-1.5">
                              <span
                                className="w-2.5 h-2.5 rounded-full shrink-0 border border-white/20"
                                style={{ backgroundColor: slot.bgHex }}
                              />
                              <Upload className="w-3 h-3 text-zinc-500 group-hover:text-zinc-300 transition-colors" />
                            </div>
                            <div className="text-[10px] font-medium text-zinc-300 truncate max-w-full">
                              {slot.code} · {slot.defaultName}
                            </div>
                            <div className="text-[9px] text-zinc-500 truncate max-w-full">
                              Drop Bumper PNG
                            </div>
                          </div>
                        )}
                      </label>
                      {previewUrl && (
                        <button
                          type="button"
                          onClick={() => onClearTurntablePhoto(slot.index)}
                          title={`Remove Bumper ${slot.code}`}
                          aria-label={`Remove Bumper ${slot.code}`}
                          className="absolute top-1 right-1 w-5 h-5 rounded-md bg-black/80 hover:bg-zinc-900 border border-zinc-700 text-zinc-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Endcard Style Toggle: Clean Dual-Pass Trim Type vs Official Steel Badge PNG */}
            <div className="flex flex-col gap-1.5">
              <span className="text-[11px] text-zinc-500">Act 05 Endcard Mark</span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onChangeTurntableCopy({ useBadgeOnEndcard: false })}
                  className={`px-2.5 py-2 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer ${
                    !turntableCopy.useBadgeOnEndcard
                      ? 'bg-blue-600/20 border-blue-500/60 text-white'
                      : 'bg-black/60 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  Trim-Path Type
                </button>
                <button
                  type="button"
                  onClick={() => onChangeTurntableCopy({ useBadgeOnEndcard: true })}
                  className={`px-2.5 py-2 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer ${
                    turntableCopy.useBadgeOnEndcard
                      ? 'bg-blue-600/20 border-blue-500/60 text-white'
                      : 'bg-black/60 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  Official Steel Badge
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-zinc-500">Brand Wordmark</span>
                <input
                  type="text"
                  value={turntableCopy.brandWord}
                  maxLength={14}
                  onChange={(e) => onChangeTurntableCopy({ brandWord: e.target.value })}
                  className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="WINCH-IN"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-zinc-500">Website Pill</span>
                <input
                  type="text"
                  value={turntableCopy.websitePill}
                  maxLength={22}
                  onChange={(e) => onChangeTurntableCopy({ websitePill: e.target.value })}
                  className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="WINCH-IN.CO.ZA"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] text-zinc-500">Subhead Tagline</span>
              <input
                type="text"
                value={turntableCopy.tagline}
                maxLength={28}
                onChange={(e) => onChangeTurntableCopy({ tagline: e.target.value })}
                className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                placeholder="MCC 4X4 · RUNVA SA"
              />
            </label>

            <div className="grid grid-cols-2 gap-2">
              <label className="flex flex-col gap-1">
                <span className="text-[10px] text-zinc-500">Slot 01 Placeholder</span>
                <input
                  type="text"
                  value={turntableCopy.slot1Label}
                  maxLength={20}
                  onChange={(e) => onChangeTurntableCopy({ slot1Label: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[10px] text-zinc-500">Slot 02 Placeholder</span>
                <input
                  type="text"
                  value={turntableCopy.slot2Label}
                  maxLength={20}
                  onChange={(e) => onChangeTurntableCopy({ slot2Label: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[10px] text-zinc-500">Slot 03 Placeholder</span>
                <input
                  type="text"
                  value={turntableCopy.slot3Label}
                  maxLength={20}
                  onChange={(e) => onChangeTurntableCopy({ slot3Label: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[10px] text-zinc-500">Slot 04 Placeholder</span>
                <input
                  type="text"
                  value={turntableCopy.slot4Label}
                  maxLength={20}
                  onChange={(e) => onChangeTurntableCopy({ slot4Label: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
            </div>
          </>
        ) : projectId === 'winchin-runva-13000' ? (
          <>
            {/* 5 Built-in Real Runva PNGs with Optional Custom Override */}
            <div className="flex flex-col gap-2 pb-3 border-b border-zinc-800/70">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-zinc-300">
                  Runva 13000LBS Product PNGs
                </span>
                <span className="text-[10px] font-mono tabular-nums text-emerald-400">
                  5 Loaded
                </span>
              </div>
              <p className="text-[11px] text-zinc-500 leading-relaxed">
                All 5 real Runva cutout PNGs are built in and active—click any slot to swap in a replacement transparent PNG.
              </p>

              <div className="grid grid-cols-2 gap-2 pt-1">
                {RUNVA13K_PHOTO_SLOTS.map((slot) => {
                  const customUrl = runva13kPhotoUrls[slot.slotIndex];
                  const preview = customUrl ?? slot.defaultSrc;
                  return (
                    <div
                      key={slot.slotIndex}
                      className={`relative rounded-lg border border-zinc-800 bg-zinc-950/90 overflow-hidden group ${
                        slot.slotIndex === 0 ? 'col-span-2' : ''
                      }`}
                    >
                      <label className="block cursor-pointer" title={`Replace ${slot.label}`}>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) onUploadRunva13kPhoto(slot.slotIndex, file);
                            e.target.value = '';
                          }}
                        />
                        <div className="relative h-16 w-full flex items-center justify-center p-2 bg-zinc-900/60">
                          <img
                            src={preview}
                            alt={slot.label}
                            className="max-h-full max-w-full object-contain"
                          />
                          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-2 py-0.5 flex items-center justify-between">
                            <span className="text-[10px] font-mono text-zinc-200 truncate">
                              {slot.label}
                            </span>
                            {customUrl && (
                              <span className="text-[9px] font-mono text-blue-400">Custom</span>
                            )}
                          </div>
                        </div>
                      </label>
                      {customUrl && (
                        <button
                          type="button"
                          onClick={() => onClearRunva13kPhoto(slot.slotIndex)}
                          title={`Restore default ${slot.label}`}
                          aria-label={`Restore default ${slot.label}`}
                          className="absolute top-1 right-1 w-5 h-5 rounded-md bg-black/80 hover:bg-zinc-900 border border-zinc-700 text-zinc-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] text-zinc-500">Act 02 Intro Phrase (replaces &quot;Don&apos;t Skip&quot;)</span>
              <input
                type="text"
                value={runva13kCopy.introPhrase}
                maxLength={28}
                onChange={(e) => onChangeRunva13kCopy({ introPhrase: e.target.value })}
                className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                placeholder="Looking for a Winch?"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] text-zinc-500">Act 03 Main Prompt Query</span>
              <input
                type="text"
                value={runva13kCopy.promptPhrase}
                maxLength={24}
                onChange={(e) => onChangeRunva13kCopy({ promptPhrase: e.target.value })}
                className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                placeholder="13000lbs?"
              />
            </label>

            <div className="grid grid-cols-2 gap-2.5">
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-zinc-500">Hero Display Title</span>
                <input
                  type="text"
                  value={runva13kCopy.heroTitle}
                  maxLength={18}
                  onChange={(e) => onChangeRunva13kCopy({ heroTitle: e.target.value })}
                  className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="13,000 LBS"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-zinc-500">Endcard Price</span>
                <input
                  type="text"
                  value={runva13kCopy.priceText}
                  maxLength={14}
                  onChange={(e) => onChangeRunva13kCopy({ priceText: e.target.value })}
                  className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="R15,995"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] text-zinc-500">Hero Spec Subline</span>
              <input
                type="text"
                value={runva13kCopy.heroSubline}
                maxLength={44}
                onChange={(e) => onChangeRunva13kCopy({ heroSubline: e.target.value })}
                className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                placeholder="5,897 KG · 12V · FULLY IP67 RATED"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] text-zinc-500">Endcard CTA Pill</span>
              <input
                type="text"
                value={runva13kCopy.ctaUrl}
                maxLength={24}
                onChange={(e) => onChangeRunva13kCopy({ ctaUrl: e.target.value })}
                className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                placeholder="WINCH-IN.CO.ZA"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] text-zinc-500">Contact WhatsApp / Phone</span>
              <input
                type="text"
                value={runva13kCopy.contactPhone}
                maxLength={24}
                onChange={(e) => onChangeRunva13kCopy({ contactPhone: e.target.value })}
                className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                placeholder="+27 82 375 6051"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] text-zinc-500">Contact Address / Footer</span>
              <input
                type="text"
                value={runva13kCopy.footerLine}
                maxLength={44}
                onChange={(e) => onChangeRunva13kCopy({ footerLine: e.target.value })}
                className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                placeholder="4 COMBRINCK ST  ·  ALRODE, ALBERTON"
              />
            </label>
          </>
        ) : projectId === 'winchin-runva-logo' ? (
          <>
            {/* Color Palette Presets */}
            <div className="flex flex-col gap-2 pb-3 border-b border-zinc-800/70">
              <span className="text-[11px] font-medium text-zinc-300">Logo Color Theme</span>
              <div className="flex flex-col gap-1.5">
                {RUNVA_LOGO_THEME_LIST.map((tid) => {
                  const th = RUNVA_LOGO_THEMES[tid];
                  const active = runvaLogoCopy.themeId === tid && !runvaLogoCopy.customFgHex;
                  return (
                    <button
                      key={tid}
                      type="button"
                      onClick={() => onChangeRunvaLogoCopy({ themeId: tid, customFgHex: '' })}
                      className={`w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-lg border text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-zinc-900 border-blue-500/70 text-white'
                          : 'bg-black/60 border-zinc-800/80 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                      }`}
                    >
                      <span className="text-xs font-medium">{th.label}</span>
                      <span className="flex items-center gap-1 shrink-0">
                        <span
                          className="w-4 h-4 rounded-sm border border-zinc-700"
                          style={{ backgroundColor: th.bg }}
                          title={`Background ${th.bg}`}
                        />
                        <span
                          className="w-4 h-4 rounded-sm border border-zinc-700"
                          style={{ backgroundColor: th.fg }}
                          title={`Logo ${th.fg}`}
                        />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom Hex Tint Override */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-zinc-500">Custom Logo Hex Tint (optional)</span>
                {runvaLogoCopy.customFgHex && (
                  <button
                    type="button"
                    onClick={() => onChangeRunvaLogoCopy({ customFgHex: '' })}
                    className="text-[10px] text-blue-400 hover:text-blue-300 cursor-pointer"
                  >
                    Use Preset
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={
                    /^#[0-9a-fA-F]{6}$/.test(runvaLogoCopy.customFgHex)
                      ? runvaLogoCopy.customFgHex
                      : RUNVA_LOGO_THEMES[runvaLogoCopy.themeId].fg
                  }
                  onChange={(e) => onChangeRunvaLogoCopy({ customFgHex: e.target.value.toUpperCase() })}
                  className="w-9 h-8 rounded border border-zinc-800 bg-black cursor-pointer shrink-0"
                  aria-label="Pick custom logo color"
                />
                <input
                  type="text"
                  value={runvaLogoCopy.customFgHex}
                  maxLength={7}
                  onChange={(e) => onChangeRunvaLogoCopy({ customFgHex: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs font-mono text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="#D4EDF8"
                />
              </div>
            </div>

            {/* ARDV Architectural Subline */}
            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] text-zinc-500">ARDV Center-Out Subline (clear to hide)</span>
              <input
                type="text"
                value={runvaLogoCopy.sublineText}
                maxLength={42}
                onChange={(e) => onChangeRunvaLogoCopy({ sublineText: e.target.value })}
                className="w-full px-3 py-2 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                placeholder="WINCH INDUSTRIES  ·  SINCE 1989"
              />
            </label>
          </>
        ) : projectId === 'krugersdorp-painters' ? (
          <>
            {/* Custom Roof Project Photos Override */}
            <div className="flex flex-col gap-2.5 pb-3 border-b border-zinc-800/70">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-zinc-300">
                  Roof Painting Plates
                </span>
                <span className="text-[10px] font-mono tabular-nums text-zinc-500">
                  {kdpCustomPhotos.length > 0
                    ? `${kdpCustomPhotos.length} Custom Active`
                    : '5 Built-In Roof Plates'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-200 hover:text-white bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 rounded-lg transition-colors cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  {kdpCustomPhotos.length > 0 ? 'Add / Swap Roof Photos' : 'Upload Own Roof Photos'}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files?.length) onUploadKdpPhotos(e.target.files);
                      e.target.value = '';
                    }}
                  />
                </label>
                {kdpCustomPhotos.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearKdpPhotos}
                    className="inline-flex items-center gap-1 px-2.5 py-2 text-xs text-zinc-400 hover:text-red-300 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Left Caliper Word</span>
                <input
                  type="text"
                  value={kdpCopy.flankLeft}
                  maxLength={12}
                  onChange={(e) => onChangeKdpCopy({ flankLeft: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                  placeholder="KDP"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Right Caliper Word</span>
                <input
                  type="text"
                  value={kdpCopy.flankRight}
                  maxLength={12}
                  onChange={(e) => onChangeKdpCopy({ flankRight: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                  placeholder="ROOF"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1">
              <span className="text-[11px] text-zinc-500">Intro Headline</span>
              <input
                type="text"
                value={kdpCopy.introHeadline}
                maxLength={24}
                onChange={(e) => onChangeKdpCopy({ introHeadline: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                placeholder="ROOF PAINTING"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-[11px] text-zinc-500">Intro Location Subline</span>
              <input
                type="text"
                value={kdpCopy.introSubline}
                maxLength={36}
                onChange={(e) => onChangeKdpCopy({ introSubline: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                placeholder="KRUGERSDORP · WEST RAND"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-[11px] text-zinc-500">Outro Brand Name</span>
              <input
                type="text"
                value={kdpCopy.outroBrand}
                maxLength={30}
                onChange={(e) => onChangeKdpCopy({ outroBrand: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                placeholder="KRUGERSDORP PAINTING"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-[11px] text-zinc-500">Outro Services Line</span>
              <input
                type="text"
                value={kdpCopy.outroServices}
                maxLength={48}
                onChange={(e) => onChangeKdpCopy({ outroServices: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                placeholder="ROOF PAINTING · WATERPROOFING · RESTORATION"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-[11px] text-zinc-500">Outro Contact / CTA Line</span>
              <input
                type="text"
                value={kdpCopy.outroContact}
                maxLength={44}
                onChange={(e) => onChangeKdpCopy({ outroContact: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                placeholder="FREE ON-SITE QUOTES · WEST RAND"
              />
            </label>

            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-zinc-800/70">
              <label className="flex flex-col gap-1">
                <span className="text-[10px] text-zinc-500">Gallery Linen</span>
                <input
                  type="color"
                  value={/^#[0-9a-fA-F]{6}$/.test(kdpCopy.canvasHex) ? kdpCopy.canvasHex : '#EBEADD'}
                  onChange={(e) => onChangeKdpCopy({ canvasHex: e.target.value.toUpperCase() })}
                  className="w-full h-8 rounded border border-zinc-800 bg-black cursor-pointer"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[10px] text-zinc-500">Roof Charcoal</span>
                <input
                  type="color"
                  value={/^#[0-9a-fA-F]{6}$/.test(kdpCopy.inkHex) ? kdpCopy.inkHex : '#14171A'}
                  onChange={(e) => onChangeKdpCopy({ inkHex: e.target.value.toUpperCase() })}
                  className="w-full h-8 rounded border border-zinc-800 bg-black cursor-pointer"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[10px] text-zinc-500">Accent Rule</span>
                <input
                  type="color"
                  value={/^#[0-9a-fA-F]{6}$/.test(kdpCopy.accentHex) ? kdpCopy.accentHex : '#C85A32'}
                  onChange={(e) => onChangeKdpCopy({ accentHex: e.target.value.toUpperCase() })}
                  className="w-full h-8 rounded border border-zinc-800 bg-black cursor-pointer"
                />
              </label>
            </div>
          </>
        ) : projectId === 'kdp-roof-nuptse' ? (
          <>
            <div className="flex flex-col gap-2.5 pb-3 border-b border-zinc-800/70">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-zinc-300">
                  Roof Painting Plates
                </span>
                <span className="text-[10px] font-mono tabular-nums text-zinc-500">
                  {kdpCustomPhotos.length > 0
                    ? `${kdpCustomPhotos.length} Custom Active`
                    : '9 Built-In Roof Plates'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-200 hover:text-white bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 rounded-lg transition-colors cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  {kdpCustomPhotos.length > 0 ? 'Add / Swap Roof Photos' : 'Upload Own Roof Photos'}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files?.length) onUploadKdpPhotos(e.target.files);
                      e.target.value = '';
                    }}
                  />
                </label>
                {kdpCustomPhotos.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearKdpPhotos}
                    className="inline-flex items-center gap-1 px-2.5 py-2 text-xs text-zinc-400 hover:text-red-300 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Card 01</span>
                <input
                  type="text"
                  value={kdpNuptseCopy.cardOne}
                  maxLength={14}
                  onChange={(e) => onChangeKdpNuptseCopy({ cardOne: e.target.value })}
                  className="w-full px-2 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                  placeholder="SEALED."
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Card 02</span>
                <input
                  type="text"
                  value={kdpNuptseCopy.cardTwo}
                  maxLength={14}
                  onChange={(e) => onChangeKdpNuptseCopy({ cardTwo: e.target.value })}
                  className="w-full px-2 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                  placeholder="PROTECTED."
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Card 03</span>
                <input
                  type="text"
                  value={kdpNuptseCopy.cardThree}
                  maxLength={14}
                  onChange={(e) => onChangeKdpNuptseCopy({ cardThree: e.target.value })}
                  className="w-full px-2 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                  placeholder="FOREVER."
                />
              </label>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Outro L1</span>
                <input
                  type="text"
                  value={kdpNuptseCopy.outroSloganTop}
                  maxLength={14}
                  onChange={(e) => onChangeKdpNuptseCopy({ outroSloganTop: e.target.value })}
                  className="w-full px-2 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                  placeholder="ROOF"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Outro L2</span>
                <input
                  type="text"
                  value={kdpNuptseCopy.outroSloganMid}
                  maxLength={14}
                  onChange={(e) => onChangeKdpNuptseCopy({ outroSloganMid: e.target.value })}
                  className="w-full px-2 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                  placeholder="PAINTING"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Outro L3</span>
                <input
                  type="text"
                  value={kdpNuptseCopy.outroSloganBot}
                  maxLength={18}
                  onChange={(e) => onChangeKdpNuptseCopy({ outroSloganBot: e.target.value })}
                  className="w-full px-2 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                  placeholder="BUILT TO LAST."
                />
              </label>
            </div>

            <label className="flex flex-col gap-1">
              <span className="text-[11px] text-zinc-500">Outro Brand Wordmark</span>
              <input
                type="text"
                value={kdpNuptseCopy.outroBrand}
                maxLength={28}
                onChange={(e) => onChangeKdpNuptseCopy({ outroBrand: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                placeholder="KRUGERSDORP PAINTING"
              />
            </label>

            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-zinc-800/70">
              <label className="flex flex-col gap-1">
                <span className="text-[10px] text-zinc-500">Charcoal</span>
                <input
                  type="color"
                  value={/^#[0-9a-fA-F]{6}$/.test(kdpNuptseCopy.darkHex) ? kdpNuptseCopy.darkHex : '#0E1012'}
                  onChange={(e) => onChangeKdpNuptseCopy({ darkHex: e.target.value.toUpperCase() })}
                  className="w-full h-8 rounded border border-zinc-800 bg-black cursor-pointer"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[10px] text-zinc-500">Pillar Accent</span>
                <input
                  type="color"
                  value={/^#[0-9a-fA-F]{6}$/.test(kdpNuptseCopy.accentHex) ? kdpNuptseCopy.accentHex : '#C85A32'}
                  onChange={(e) => onChangeKdpNuptseCopy({ accentHex: e.target.value.toUpperCase() })}
                  className="w-full h-8 rounded border border-zinc-800 bg-black cursor-pointer"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[10px] text-zinc-500">Grid Tile</span>
                <input
                  type="color"
                  value={/^#[0-9a-fA-F]{6}$/.test(kdpNuptseCopy.lightHex) ? kdpNuptseCopy.lightHex : '#F4F3EE'}
                  onChange={(e) => onChangeKdpNuptseCopy({ lightHex: e.target.value.toUpperCase() })}
                  className="w-full h-8 rounded border border-zinc-800 bg-black cursor-pointer"
                />
              </label>
            </div>
          </>
        ) : projectId === 'kdp-roof-arrows' ? (
          <>
            <div className="flex flex-col gap-2.5 pb-3 border-b border-zinc-800/70">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-zinc-300">
                  Split-Screen Roof Plates
                </span>
                <span className="text-[10px] font-mono tabular-nums text-zinc-500">
                  {kdpCustomPhotos.length > 0
                    ? `${kdpCustomPhotos.length} Custom Active`
                    : '7 Built-In Roof Plates'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-200 hover:text-white bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 rounded-lg transition-colors cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  {kdpCustomPhotos.length > 0 ? 'Add / Swap Roof Photos' : 'Upload Own Roof Photos'}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files?.length) onUploadKdpPhotos(e.target.files);
                      e.target.value = '';
                    }}
                  />
                </label>
                {kdpCustomPhotos.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearKdpPhotos}
                    className="inline-flex items-center gap-1 px-2.5 py-2 text-xs text-zinc-400 hover:text-red-300 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <label className="flex flex-col gap-1">
              <span className="text-[11px] text-zinc-500">Outro Brand Name</span>
              <input
                type="text"
                value={kdpArrowsCopy.outroBrand}
                maxLength={30}
                onChange={(e) => onChangeKdpArrowsCopy({ outroBrand: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                placeholder="KRUGERSDORP PAINTING"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-[11px] text-zinc-500">Outro Services Line</span>
              <input
                type="text"
                value={kdpArrowsCopy.outroServices}
                maxLength={44}
                onChange={(e) => onChangeKdpArrowsCopy({ outroServices: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                placeholder="ROOF PAINTING · WATERPROOFING"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-[11px] text-zinc-500">Outro CTA Line</span>
              <input
                type="text"
                value={kdpArrowsCopy.outroCta}
                maxLength={40}
                onChange={(e) => onChangeKdpArrowsCopy({ outroCta: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                placeholder="FREE QUOTES · WEST RAND"
              />
            </label>

            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-zinc-800/70">
              <label className="flex flex-col gap-1">
                <span className="text-[10px] text-zinc-500">Stage BG</span>
                <input
                  type="color"
                  value={/^#[0-9a-fA-F]{6}$/.test(kdpArrowsCopy.bgHex) ? kdpArrowsCopy.bgHex : '#000000'}
                  onChange={(e) => onChangeKdpArrowsCopy({ bgHex: e.target.value.toUpperCase() })}
                  className="w-full h-8 rounded border border-zinc-800 bg-black cursor-pointer"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[10px] text-zinc-500">Arrows / *</span>
                <input
                  type="color"
                  value={/^#[0-9a-fA-F]{6}$/.test(kdpArrowsCopy.markHex) ? kdpArrowsCopy.markHex : '#FFFFFF'}
                  onChange={(e) => onChangeKdpArrowsCopy({ markHex: e.target.value.toUpperCase() })}
                  className="w-full h-8 rounded border border-zinc-800 bg-black cursor-pointer"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[10px] text-zinc-500">Accent Rule</span>
                <input
                  type="color"
                  value={/^#[0-9a-fA-F]{6}$/.test(kdpArrowsCopy.accentHex) ? kdpArrowsCopy.accentHex : '#C85A32'}
                  onChange={(e) => onChangeKdpArrowsCopy({ accentHex: e.target.value.toUpperCase() })}
                  className="w-full h-8 rounded border border-zinc-800 bg-black cursor-pointer"
                />
              </label>
            </div>
          </>
        ) : projectId === 'coca-cola-zero-caffeine' ? (
          <>
            <div className="grid grid-cols-3 gap-2">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Beat 1 Hook</span>
                <input
                  type="text"
                  value={cokeZeroCopy.hookWord1}
                  maxLength={16}
                  onChange={(e) => onChangeCokeZeroCopy({ hookWord1: e.target.value })}
                  className="w-full px-2 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Beat 2 Hook</span>
                <input
                  type="text"
                  value={cokeZeroCopy.hookWord2}
                  maxLength={18}
                  onChange={(e) => onChangeCokeZeroCopy({ hookWord2: e.target.value })}
                  className="w-full px-2 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Beat 3 Hook</span>
                <input
                  type="text"
                  value={cokeZeroCopy.hookWord3}
                  maxLength={16}
                  onChange={(e) => onChangeCokeZeroCopy({ hookWord3: e.target.value })}
                  className="w-full px-2 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Split Top Counter</span>
                <input
                  type="text"
                  value={cokeZeroCopy.splitTopLabel}
                  maxLength={20}
                  onChange={(e) => onChangeCokeZeroCopy({ splitTopLabel: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Split Bottom Counter</span>
                <input
                  type="text"
                  value={cokeZeroCopy.splitBottomLabel}
                  maxLength={20}
                  onChange={(e) => onChangeCokeZeroCopy({ splitBottomLabel: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1">
              <span className="text-[11px] text-zinc-500">Center-Band Headline</span>
              <input
                type="text"
                value={cokeZeroCopy.bandHeadline}
                maxLength={28}
                onChange={(e) => onChangeCokeZeroCopy({ bandHeadline: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-[11px] text-zinc-500">Triptych Headline</span>
              <input
                type="text"
                value={cokeZeroCopy.triptychHeadline}
                maxLength={28}
                onChange={(e) => onChangeCokeZeroCopy({ triptychHeadline: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-[11px] text-zinc-500">Outro Brand Wordmark</span>
              <input
                type="text"
                value={cokeZeroCopy.outroBrand}
                maxLength={28}
                onChange={(e) => onChangeCokeZeroCopy({ outroBrand: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-[11px] text-zinc-500">Outro Product Line</span>
              <input
                type="text"
                value={cokeZeroCopy.outroProduct}
                maxLength={38}
                onChange={(e) => onChangeCokeZeroCopy({ outroProduct: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-[11px] text-zinc-500">Outro Evening Tagline</span>
              <input
                type="text"
                value={cokeZeroCopy.outroTagline}
                maxLength={42}
                onChange={(e) => onChangeCokeZeroCopy({ outroTagline: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
              />
            </label>
          </>
        ) : projectId === 'softwarewow-reel' ? (
          <>
            {/* Custom Card & Craft Window Photo Uploader */}
            <div className="flex flex-col gap-2.5 pb-3 border-b border-zinc-800/70">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-zinc-300">
                  Card Wall, Stack & Craft Images
                </span>
                <span className="text-[10px] font-mono tabular-nums text-zinc-500">
                  {softwareWowPhotos.length > 0
                    ? `${softwareWowPhotos.length} Custom Active`
                    : 'Built-in UI Cards'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-200 hover:text-white bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 rounded-lg transition-colors cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  {softwareWowPhotos.length > 0 ? 'Add / Swap Card Images' : 'Upload Card Images'}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files?.length) {
                        onUploadSoftwareWowPhotos(e.target.files);
                      }
                      e.target.value = '';
                    }}
                  />
                </label>
                {softwareWowPhotos.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearSoftwareWowPhotos}
                    title="Clear uploaded card images"
                    className="inline-flex items-center gap-1 px-2.5 py-2 text-xs text-zinc-400 hover:text-red-300 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              {softwareWowPhotos.length > 0 && (
                <div className="grid grid-cols-4 gap-1.5 max-h-28 overflow-y-auto pr-0.5">
                  {softwareWowPhotos.slice(0, 12).map((photo) => (
                    <div
                      key={photo.id}
                      className="aspect-square rounded border border-zinc-800 overflow-hidden bg-black"
                      title={photo.name}
                    >
                      <img
                        src={photo.objectUrl}
                        alt={photo.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 pb-2 border-b border-zinc-800/70">
              <div className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Mesh Start Hex</span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={
                      /^#[0-9a-fA-F]{6}$/.test(softwareWowCopy.gradStartHex)
                        ? softwareWowCopy.gradStartHex
                        : '#5F5ACC'
                    }
                    onChange={(e) =>
                      onChangeSoftwareWowCopy({ gradStartHex: e.target.value.toUpperCase() })
                    }
                    className="w-8 h-7 rounded border border-zinc-800 bg-black cursor-pointer shrink-0"
                    aria-label="Mesh gradient start color"
                  />
                  <input
                    type="text"
                    value={softwareWowCopy.gradStartHex}
                    maxLength={7}
                    onChange={(e) => onChangeSoftwareWowCopy({ gradStartHex: e.target.value })}
                    className="w-full px-2 py-1 text-[11px] font-mono text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Mesh End / Portal Hex</span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={
                      /^#[0-9a-fA-F]{6}$/.test(softwareWowCopy.gradEndHex)
                        ? softwareWowCopy.gradEndHex
                        : '#EF8B92'
                    }
                    onChange={(e) =>
                      onChangeSoftwareWowCopy({ gradEndHex: e.target.value.toUpperCase() })
                    }
                    className="w-8 h-7 rounded border border-zinc-800 bg-black cursor-pointer shrink-0"
                    aria-label="Mesh gradient end color"
                  />
                  <input
                    type="text"
                    value={softwareWowCopy.gradEndHex}
                    maxLength={7}
                    onChange={(e) => onChangeSoftwareWowCopy({ gradEndHex: e.target.value })}
                    className="w-full px-2 py-1 text-[11px] font-mono text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <label className="col-span-2 flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Act 01 Opener</span>
                <input
                  type="text"
                  value={softwareWowCopy.openerLine}
                  maxLength={36}
                  onChange={(e) => onChangeSoftwareWowCopy({ openerLine: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Italic Word</span>
                <input
                  type="text"
                  value={softwareWowCopy.openerItalicWord}
                  maxLength={14}
                  onChange={(e) => onChangeSoftwareWowCopy({ openerItalicWord: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs italic text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1">
              <span className="text-[11px] text-zinc-500">Act 02 Marquee Center Line</span>
              <input
                type="text"
                value={softwareWowCopy.marqueeCenterLine}
                maxLength={36}
                onChange={(e) => onChangeSoftwareWowCopy({ marqueeCenterLine: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
              />
            </label>

            <div className="grid grid-cols-3 gap-2">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Drop Slam 1</span>
                <input
                  type="text"
                  value={softwareWowCopy.slamPhrase1}
                  maxLength={14}
                  onChange={(e) => onChangeSoftwareWowCopy({ slamPhrase1: e.target.value })}
                  className="w-full px-2 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Stretch Word</span>
                <input
                  type="text"
                  value={softwareWowCopy.slamWord2}
                  maxLength={10}
                  onChange={(e) => onChangeSoftwareWowCopy({ slamWord2: e.target.value })}
                  className="w-full px-2 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Portal Word</span>
                <input
                  type="text"
                  value={softwareWowCopy.levelWord}
                  maxLength={12}
                  onChange={(e) => onChangeSoftwareWowCopy({ levelWord: e.target.value })}
                  className="w-full px-2 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Act 07 Eye Pill Word</span>
                <input
                  type="text"
                  value={softwareWowCopy.eyePillWord}
                  maxLength={14}
                  onChange={(e) => onChangeSoftwareWowCopy({ eyePillWord: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Act 08 Craft Line</span>
                <input
                  type="text"
                  value={softwareWowCopy.detailLine}
                  maxLength={24}
                  onChange={(e) => onChangeSoftwareWowCopy({ detailLine: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1">
              <span className="text-[11px] text-zinc-500">Act 09 Statement</span>
              <input
                type="text"
                value={softwareWowCopy.weAreFull}
                maxLength={38}
                onChange={(e) => onChangeSoftwareWowCopy({ weAreFull: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
              />
            </label>

            <div className="grid grid-cols-2 gap-2">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Outro Brand Name</span>
                <input
                  type="text"
                  value={softwareWowCopy.brandName}
                  maxLength={24}
                  onChange={(e) => onChangeSoftwareWowCopy({ brandName: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Outro Website</span>
                <input
                  type="text"
                  value={softwareWowCopy.brandUrl}
                  maxLength={32}
                  onChange={(e) => onChangeSoftwareWowCopy({ brandUrl: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
            </div>
          </>
        ) : projectId === 'cambridge-audio-carousel' ? (
          <>
            {/* Custom Portrait / Lifestyle / Macro Card Photo Uploader */}
            <div className="flex flex-col gap-2.5 pb-3 border-b border-zinc-800/70">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-zinc-300">
                  Editorial & Lifestyle Card Photos
                </span>
                <span className="text-[10px] font-mono tabular-nums text-zinc-500">
                  {cambridgeAudioPhotos.length > 0
                    ? `${cambridgeAudioPhotos.length} Custom Active`
                    : 'Built-in Hi-Fi Plates'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-200 hover:text-white bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 rounded-lg transition-colors cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  {cambridgeAudioPhotos.length > 0 ? 'Add / Swap Card Photos' : 'Upload Card Photos'}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files?.length) {
                        onUploadCambridgeAudioPhotos(e.target.files);
                      }
                      e.target.value = '';
                    }}
                  />
                </label>
                {cambridgeAudioPhotos.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearCambridgeAudioPhotos}
                    title="Clear uploaded card photos"
                    className="inline-flex items-center gap-1 px-2.5 py-2 text-xs text-zinc-400 hover:text-red-300 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              {cambridgeAudioPhotos.length > 0 && (
                <div className="grid grid-cols-4 gap-1.5 max-h-28 overflow-y-auto pr-0.5">
                  {cambridgeAudioPhotos.slice(0, 12).map((photo) => (
                    <div
                      key={photo.id}
                      className="aspect-square rounded border border-zinc-800 overflow-hidden bg-black"
                      title={photo.name}
                    >
                      <img
                        src={photo.objectUrl}
                        alt={photo.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Quote Card 1</span>
                <textarea
                  rows={3}
                  value={cambridgeAudioCopy.quote1}
                  onChange={(e) => onChangeCambridgeAudioCopy({ quote1: e.target.value })}
                  className="w-full px-2 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 resize-none"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Quote Card 2</span>
                <textarea
                  rows={3}
                  value={cambridgeAudioCopy.quote2}
                  onChange={(e) => onChangeCambridgeAudioCopy({ quote2: e.target.value })}
                  className="w-full px-2 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 resize-none"
                />
              </label>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Vertical Poster</span>
                <input
                  type="text"
                  value={cambridgeAudioCopy.posterVerticalWord}
                  maxLength={10}
                  onChange={(e) => onChangeCambridgeAudioCopy({ posterVerticalWord: e.target.value })}
                  className="w-full px-2 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Blur Wordmark</span>
                <input
                  type="text"
                  value={cambridgeAudioCopy.brandWordmark}
                  maxLength={16}
                  onChange={(e) => onChangeCambridgeAudioCopy({ brandWordmark: e.target.value })}
                  className="w-full px-2 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Monolith Type</span>
                <input
                  type="text"
                  value={cambridgeAudioCopy.heroSpecWord}
                  maxLength={10}
                  onChange={(e) => onChangeCambridgeAudioCopy({ heroSpecWord: e.target.value })}
                  className="w-full px-2 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Product 1 Title</span>
                <input
                  type="text"
                  value={cambridgeAudioCopy.product1Title}
                  maxLength={22}
                  onChange={(e) => onChangeCambridgeAudioCopy({ product1Title: e.target.value })}
                  className="w-full px-2 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Product 2 Title</span>
                <input
                  type="text"
                  value={cambridgeAudioCopy.product2Title}
                  maxLength={22}
                  onChange={(e) => onChangeCambridgeAudioCopy({ product2Title: e.target.value })}
                  className="w-full px-2 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Product 3 Title</span>
                <input
                  type="text"
                  value={cambridgeAudioCopy.product3Title}
                  maxLength={22}
                  onChange={(e) => onChangeCambridgeAudioCopy({ product3Title: e.target.value })}
                  className="w-full px-2 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">CTA Pill Label</span>
                <input
                  type="text"
                  value={cambridgeAudioCopy.ctaLabel}
                  maxLength={14}
                  onChange={(e) => onChangeCambridgeAudioCopy({ ctaLabel: e.target.value })}
                  className="w-full px-2 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
            </div>
          </>
        ) : projectId === 'vertical-accordion-index' ? (
          <>
            <div className="flex flex-col gap-2 pb-3 border-b border-zinc-800/70">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-zinc-300">
                  Custom Project Photos (5 Slots + Stop-Motion)
                </span>
                <span className="text-[10px] font-mono tabular-nums text-zinc-500">
                  {verticalIndexPhotos.length > 0
                    ? `${verticalIndexPhotos.length} Custom Active`
                    : '5 Built-In Studies'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg border border-zinc-700/80 bg-zinc-900 hover:bg-zinc-800 text-[11px] font-medium text-zinc-200 cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  {verticalIndexPhotos.length > 0 ? 'Add / Swap Slot Photos' : 'Upload Slot Photos'}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files?.length) onUploadVerticalIndexPhotos(e.target.files);
                      e.target.value = '';
                    }}
                  />
                </label>
                {verticalIndexPhotos.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearVerticalIndexPhotos}
                    className="px-2.5 py-2 rounded-lg border border-zinc-800 bg-black/70 text-[11px] text-zinc-400 hover:text-white cursor-pointer"
                    title="Clear custom photos"
                  >
                    Clear
                  </button>
                )}
              </div>
              {verticalIndexPhotos.length > 0 && (
                <div className="grid grid-cols-5 gap-1.5 pt-1">
                  {verticalIndexPhotos.slice(0, 10).map((photo) => (
                    <div
                      key={photo.id}
                      className="aspect-square rounded border border-zinc-800 overflow-hidden bg-black"
                      title={photo.name}
                    >
                      <img
                        src={photo.objectUrl}
                        alt={photo.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-2">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Slot 01 Center Title</span>
                <input
                  type="text"
                  value={verticalIndexCopy.item1Title}
                  maxLength={24}
                  onChange={(e) => onChangeVerticalIndexCopy({ item1Title: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Slot 02 Center Title</span>
                <input
                  type="text"
                  value={verticalIndexCopy.item2Title}
                  maxLength={24}
                  onChange={(e) => onChangeVerticalIndexCopy({ item2Title: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Slot 03 Center Title (Stop-Motion)</span>
                <input
                  type="text"
                  value={verticalIndexCopy.item3Title}
                  maxLength={24}
                  onChange={(e) => onChangeVerticalIndexCopy({ item3Title: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Slot 04 Center Title</span>
                <input
                  type="text"
                  value={verticalIndexCopy.item4Title}
                  maxLength={24}
                  onChange={(e) => onChangeVerticalIndexCopy({ item4Title: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Slot 05 Center Title</span>
                <input
                  type="text"
                  value={verticalIndexCopy.item5Title}
                  maxLength={24}
                  onChange={(e) => onChangeVerticalIndexCopy({ item5Title: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
            </div>
          </>
        ) : projectId === 'generalcondition-exhibition' ? (
          <>
            <div className="flex flex-col gap-2 pb-3 border-b border-zinc-800/70">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-zinc-300">
                  Custom Exhibition Plates (7 Cards)
                </span>
                <span className="text-[10px] font-mono tabular-nums text-zinc-500">
                  {generalConditionPhotos.length > 0
                    ? `${generalConditionPhotos.length} Custom Active`
                    : '7 Built-In Studio Plates'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg border border-zinc-700/80 bg-zinc-900 hover:bg-zinc-800 text-[11px] font-medium text-zinc-200 cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  {generalConditionPhotos.length > 0
                    ? 'Add / Swap Exhibition Photos'
                    : 'Upload Exhibition Photos'}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files?.length) onUploadGeneralConditionPhotos(e.target.files);
                      e.target.value = '';
                    }}
                  />
                </label>
                {generalConditionPhotos.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearGeneralConditionPhotos}
                    className="px-2.5 py-2 rounded-lg border border-zinc-800 bg-black/70 text-[11px] text-zinc-400 hover:text-white cursor-pointer"
                    title="Clear custom exhibition photos"
                  >
                    Clear
                  </button>
                )}
              </div>
              {generalConditionPhotos.length > 0 && (
                <div className="grid grid-cols-5 gap-1.5 pt-1">
                  {generalConditionPhotos.slice(0, 10).map((photo) => (
                    <div
                      key={photo.id}
                      className="aspect-square rounded border border-zinc-800 overflow-hidden bg-black"
                      title={photo.name}
                    >
                      <img
                        src={photo.objectUrl}
                        alt={photo.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-2">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Brand Wordmark</span>
                <input
                  type="text"
                  value={generalConditionCopy.brandName}
                  maxLength={24}
                  onChange={(e) => onChangeGeneralConditionCopy({ brandName: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Opening Tablet Heading</span>
                <input
                  type="text"
                  value={generalConditionCopy.aboutHeading}
                  maxLength={14}
                  onChange={(e) => onChangeGeneralConditionCopy({ aboutHeading: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Stationery Sheet Title</span>
                <input
                  type="text"
                  value={generalConditionCopy.invoiceTitle}
                  maxLength={18}
                  onChange={(e) => onChangeGeneralConditionCopy({ invoiceTitle: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">LED Lightbox Quote</span>
                <input
                  type="text"
                  value={generalConditionCopy.lightboxQuote}
                  maxLength={32}
                  onChange={(e) => onChangeGeneralConditionCopy({ lightboxQuote: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Portfolio Counter Badge</span>
                <input
                  type="text"
                  value={generalConditionCopy.workCount}
                  maxLength={8}
                  onChange={(e) => onChangeGeneralConditionCopy({ workCount: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
            </div>
          </>
        ) : projectId === 'kdp-clean-seal-paint' ? (
          <>
            <div className="flex flex-col gap-2 pb-3 border-b border-zinc-800/70">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-zinc-300">
                  Roof Project Photos (Up to 11 Plates)
                </span>
                <span className="text-[10px] font-mono tabular-nums text-zinc-500">
                  {kdpCustomPhotos.length > 0
                    ? `${kdpCustomPhotos.length} Custom Active`
                    : '9 Built-In KDP Roof Photos'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg border border-zinc-700/80 bg-zinc-900 hover:bg-zinc-800 text-[11px] font-medium text-zinc-200 cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  {kdpCustomPhotos.length > 0 ? 'Add / Swap Roof Photos' : 'Upload Roof Photos'}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files?.length) onUploadKdpPhotos(e.target.files);
                      e.target.value = '';
                    }}
                  />
                </label>
                {kdpCustomPhotos.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearKdpPhotos}
                    className="px-2.5 py-2 rounded-lg border border-zinc-800 bg-black/70 text-[11px] text-zinc-400 hover:text-white cursor-pointer"
                    title="Reset to built-in KDP roof photos"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Opening Brand Name</span>
                <input
                  type="text"
                  value={kdpCleanSealCopy.brandName}
                  maxLength={28}
                  onChange={(e) => onChangeKdpCleanSealCopy({ brandName: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Search Bar Question</span>
                <input
                  type="text"
                  value={kdpCleanSealCopy.searchPrompt}
                  maxLength={32}
                  onChange={(e) => onChangeKdpCleanSealCopy({ searchPrompt: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                <label className="flex flex-col gap-1">
                  <span className="text-[10px] text-zinc-500">Card 1</span>
                  <input
                    type="text"
                    value={kdpCleanSealCopy.beat1Word}
                    maxLength={14}
                    onChange={(e) => onChangeKdpCleanSealCopy({ beat1Word: e.target.value })}
                    className="w-full px-2 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[10px] text-zinc-500">Card 2</span>
                  <input
                    type="text"
                    value={kdpCleanSealCopy.beat2Word}
                    maxLength={14}
                    onChange={(e) => onChangeKdpCleanSealCopy({ beat2Word: e.target.value })}
                    className="w-full px-2 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[10px] text-zinc-500">Card 3</span>
                  <input
                    type="text"
                    value={kdpCleanSealCopy.beat3Word}
                    maxLength={14}
                    onChange={(e) => onChangeKdpCleanSealCopy({ beat3Word: e.target.value })}
                    className="w-full px-2 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                  />
                </label>
              </div>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Phone Number</span>
                <input
                  type="text"
                  value={kdpCleanSealCopy.phone}
                  maxLength={20}
                  onChange={(e) => onChangeKdpCleanSealCopy({ phone: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Email</span>
                <input
                  type="text"
                  value={kdpCleanSealCopy.email}
                  maxLength={36}
                  onChange={(e) => onChangeKdpCleanSealCopy({ email: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Website</span>
                <input
                  type="text"
                  value={kdpCleanSealCopy.website}
                  maxLength={32}
                  onChange={(e) => onChangeKdpCleanSealCopy({ website: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Footer Quote Line</span>
                <input
                  type="text"
                  value={kdpCleanSealCopy.tagline}
                  maxLength={36}
                  onChange={(e) => onChangeKdpCleanSealCopy({ tagline: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Brand Blue Accent</span>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={
                      /^#[0-9a-fA-F]{6}$/.test(kdpCleanSealCopy.brandBlue)
                        ? kdpCleanSealCopy.brandBlue
                        : '#2563EB'
                    }
                    onChange={(e) => onChangeKdpCleanSealCopy({ brandBlue: e.target.value })}
                    className="w-8 h-8 rounded border border-zinc-800 bg-black cursor-pointer"
                  />
                  <input
                    type="text"
                    value={kdpCleanSealCopy.brandBlue}
                    maxLength={9}
                    onChange={(e) => onChangeKdpCleanSealCopy({ brandBlue: e.target.value })}
                    className="flex-1 px-2.5 py-1.5 text-xs font-mono text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                  />
                </div>
              </label>
            </div>
          </>
        ) : projectId === 'power-of-light' ? (
          <div className="grid grid-cols-1 gap-2">
            <label className="flex flex-col gap-1">
              <span className="text-[11px] text-zinc-500">Act 01 Diamond Type-On</span>
              <input
                type="text"
                value={powerOfLightCopy.phrase1}
                maxLength={24}
                onChange={(e) => onChangePowerOfLightCopy({ phrase1: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[11px] text-zinc-500">Act 02 Chromatic Beam I</span>
              <input
                type="text"
                value={powerOfLightCopy.phrase2}
                maxLength={28}
                onChange={(e) => onChangePowerOfLightCopy({ phrase2: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[11px] text-zinc-500">Act 03 Inverted Beam II</span>
              <input
                type="text"
                value={powerOfLightCopy.phrase3}
                maxLength={24}
                onChange={(e) => onChangePowerOfLightCopy({ phrase3: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[11px] text-zinc-500">Act 04 Diagonal Beam III</span>
              <input
                type="text"
                value={powerOfLightCopy.phrase4}
                maxLength={28}
                onChange={(e) => onChangePowerOfLightCopy({ phrase4: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[11px] text-zinc-500">Act 05 Chromatic Orb</span>
              <input
                type="text"
                value={powerOfLightCopy.phrase5}
                maxLength={24}
                onChange={(e) => onChangePowerOfLightCopy({ phrase5: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[11px] text-zinc-500">Act 06 Horizon Brand URL</span>
              <input
                type="text"
                value={powerOfLightCopy.brandUrl}
                maxLength={28}
                onChange={(e) => onChangePowerOfLightCopy({ brandUrl: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[11px] text-zinc-500">Act 07 Monochrome Finale</span>
              <input
                type="text"
                value={powerOfLightCopy.phrase7}
                maxLength={28}
                onChange={(e) => onChangePowerOfLightCopy({ phrase7: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
              />
            </label>
          </div>
        ) : projectId === 'any-case-orbit' ? (
          <div className="grid grid-cols-1 gap-2">
            <label className="flex flex-col gap-1">
              <span className="text-[11px] text-zinc-500">Ring 01 Cool Copy (& Ghost Echo)</span>
              <input
                type="text"
                value={anyCaseCopy.phrase1}
                maxLength={24}
                onChange={(e) => onChangeAnyCaseCopy({ phrase1: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[11px] text-zinc-500">Ring 02 Warm Copy (Flower-Masked Swap)</span>
              <input
                type="text"
                value={anyCaseCopy.phrase2}
                maxLength={24}
                onChange={(e) => onChangeAnyCaseCopy({ phrase2: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[11px] text-zinc-500">Corner Watermark Label</span>
              <input
                type="text"
                value={anyCaseCopy.watermarkText}
                maxLength={20}
                onChange={(e) => onChangeAnyCaseCopy({ watermarkText: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
              />
            </label>
          </div>
        ) : projectId === 'rico-showcase-08' ? (
          <>
            <div className="flex flex-col gap-2 pb-3 border-b border-zinc-800/70">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-zinc-300">
                  Custom Editorial Grid Plates
                </span>
                <span className="text-[10px] font-mono tabular-nums text-zinc-500">
                  {ricoShowcasePhotos.length > 0
                    ? `${ricoShowcasePhotos.length} Custom Active`
                    : '14 Built-In Studio Plates'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg border border-zinc-700/80 bg-zinc-900 hover:bg-zinc-800 text-[11px] font-medium text-zinc-200 cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  {ricoShowcasePhotos.length > 0
                    ? 'Add / Swap Portfolio Photos'
                    : 'Upload Portfolio Photos'}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files?.length) onUploadRicoShowcasePhotos(e.target.files);
                      e.target.value = '';
                    }}
                  />
                </label>
                {ricoShowcasePhotos.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearRicoShowcasePhotos}
                    className="px-2.5 py-2 rounded-lg border border-zinc-800 bg-black/70 text-[11px] text-zinc-400 hover:text-white cursor-pointer"
                    title="Clear custom portfolio photos"
                  >
                    Clear
                  </button>
                )}
              </div>
              {ricoShowcasePhotos.length > 0 && (
                <div className="grid grid-cols-5 gap-1.5 pt-1">
                  {ricoShowcasePhotos.slice(0, 10).map((photo) => (
                    <div
                      key={photo.id}
                      className="aspect-square rounded border border-zinc-800 overflow-hidden bg-black"
                      title={photo.name}
                    >
                      <img
                        src={photo.objectUrl}
                        alt={photo.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Top-Left Wordmark</span>
                <input
                  type="text"
                  value={ricoShowcaseCopy.brandWordmark}
                  maxLength={14}
                  onChange={(e) => onChangeRicoShowcaseCopy({ brandWordmark: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Behind-Card Title</span>
                <input
                  type="text"
                  value={ricoShowcaseCopy.showcaseTitle}
                  maxLength={16}
                  onChange={(e) => onChangeRicoShowcaseCopy({ showcaseTitle: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Chat Bubble Text</span>
                <input
                  type="text"
                  value={ricoShowcaseCopy.chatText}
                  maxLength={14}
                  onChange={(e) => onChangeRicoShowcaseCopy({ chatText: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Chat Timestamp</span>
                <input
                  type="text"
                  value={ricoShowcaseCopy.chatTime}
                  maxLength={8}
                  onChange={(e) => onChangeRicoShowcaseCopy({ chatTime: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Blue Poster Brand</span>
                <input
                  type="text"
                  value={ricoShowcaseCopy.bluePosterBrand}
                  maxLength={18}
                  onChange={(e) => onChangeRicoShowcaseCopy({ bluePosterBrand: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Blue Poster Date</span>
                <input
                  type="text"
                  value={ricoShowcaseCopy.bluePosterDate}
                  maxLength={12}
                  onChange={(e) => onChangeRicoShowcaseCopy({ bluePosterDate: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Red Poster Top</span>
                <input
                  type="text"
                  value={ricoShowcaseCopy.redPosterTop}
                  maxLength={14}
                  onChange={(e) => onChangeRicoShowcaseCopy({ redPosterTop: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Red Poster Bottom</span>
                <input
                  type="text"
                  value={ricoShowcaseCopy.redPosterBottom}
                  maxLength={16}
                  onChange={(e) => onChangeRicoShowcaseCopy({ redPosterBottom: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
            </div>
          </>
        ) : projectId === 'atc-signs-showcase' ? (
          <>
            <div className="flex flex-col gap-2 pb-3 border-b border-zinc-800/70">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-zinc-300">
                  6 Real Tyre Warning Photos
                </span>
                <span className="text-[10px] font-mono tabular-nums text-zinc-500">
                  {atcSignsPhotos.length > 0
                    ? `${atcSignsPhotos.length} Custom Active`
                    : '6 Built-In ATC Sign Photos'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg border border-zinc-700/80 bg-zinc-900 hover:bg-zinc-800 text-[11px] font-medium text-zinc-200 cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  {atcSignsPhotos.length > 0 ? 'Add / Swap Sign Photos' : 'Override Sign Photos'}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files?.length) onUploadAtcSignsPhotos(e.target.files);
                      e.target.value = '';
                    }}
                  />
                </label>
                {atcSignsPhotos.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearAtcSignsPhotos}
                    className="px-2.5 py-2 rounded-lg border border-zinc-800 bg-black/70 text-[11px] text-zinc-400 hover:text-white cursor-pointer"
                    title="Restore built-in ATC sign photos"
                  >
                    Restore
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Top-Right Tag</span>
                <input
                  type="text"
                  value={atcSignsCopy.topRightTag}
                  maxLength={14}
                  onChange={(e) => onChangeAtcSignsCopy({ topRightTag: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Opener Subtitle</span>
                <input
                  type="text"
                  value={atcSignsCopy.openerSubtitle}
                  maxLength={22}
                  onChange={(e) => onChangeAtcSignsCopy({ openerSubtitle: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">01 Cracks Title</span>
                <input
                  type="text"
                  value={atcSignsCopy.sign1Title}
                  maxLength={24}
                  onChange={(e) => onChangeAtcSignsCopy({ sign1Title: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">02 Bulge Title</span>
                <input
                  type="text"
                  value={atcSignsCopy.sign2Title}
                  maxLength={24}
                  onChange={(e) => onChangeAtcSignsCopy({ sign2Title: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">03 Worn Bars Title</span>
                <input
                  type="text"
                  value={atcSignsCopy.sign3Title}
                  maxLength={24}
                  onChange={(e) => onChangeAtcSignsCopy({ sign3Title: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">04 Alignment Title</span>
                <input
                  type="text"
                  value={atcSignsCopy.sign4Title}
                  maxLength={24}
                  onChange={(e) => onChangeAtcSignsCopy({ sign4Title: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">05 Bolt Title</span>
                <input
                  type="text"
                  value={atcSignsCopy.sign5Title}
                  maxLength={24}
                  onChange={(e) => onChangeAtcSignsCopy({ sign5Title: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">06 Valve Title</span>
                <input
                  type="text"
                  value={atcSignsCopy.sign6Title}
                  maxLength={24}
                  onChange={(e) => onChangeAtcSignsCopy({ sign6Title: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="col-span-2 flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Clinic Address</span>
                <input
                  type="text"
                  value={atcSignsCopy.addressLine}
                  maxLength={40}
                  onChange={(e) => onChangeAtcSignsCopy({ addressLine: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="col-span-2 flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Phone · WhatsApp</span>
                <input
                  type="text"
                  value={atcSignsCopy.phoneLine}
                  maxLength={40}
                  onChange={(e) => onChangeAtcSignsCopy({ phoneLine: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="col-span-2 flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Clinic CTA Line</span>
                <input
                  type="text"
                  value={atcSignsCopy.ctaLine}
                  maxLength={36}
                  onChange={(e) => onChangeAtcSignsCopy({ ctaLine: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
            </div>
          </>
        ) : projectId === 'efs-xtreme-studio' ? (
          <>
            <div className="flex flex-col gap-2 pb-3 border-b border-zinc-800/70">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-zinc-300">
                  Shock Cutout Asset (PNG RGBA)
                </span>
                <span className="text-[10px] font-mono tabular-nums text-zinc-500">
                  {efsXtremeShockUrl ? 'Custom Cutout Active' : 'Built-In EFS X-Treme PNG'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg border border-zinc-700/80 bg-zinc-900 hover:bg-zinc-800 text-[11px] font-medium text-zinc-200 cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  {efsXtremeShockUrl ? 'Swap Product PNG' : 'Override Product PNG'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) onUploadEfsXtremeShock(f);
                      e.target.value = '';
                    }}
                  />
                </label>
                {efsXtremeShockUrl && (
                  <button
                    type="button"
                    onClick={onClearEfsXtremeShock}
                    className="px-2.5 py-2 rounded-lg border border-zinc-800 bg-black/70 text-[11px] text-zinc-400 hover:text-white cursor-pointer"
                    title="Restore built-in EFS X-Treme shock PNG"
                  >
                    Restore
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Outro Primary Brand</span>
                <input
                  type="text"
                  value={efsXtremeCopy.brandMain}
                  maxLength={14}
                  onChange={(e) => onChangeEfsXtremeCopy({ brandMain: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Outro Model Line</span>
                <input
                  type="text"
                  value={efsXtremeCopy.brandSub}
                  maxLength={16}
                  onChange={(e) => onChangeEfsXtremeCopy({ brandSub: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="col-span-2 flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Optional Micro Tagline</span>
                <input
                  type="text"
                  value={efsXtremeCopy.tagline}
                  maxLength={28}
                  placeholder="Leave blank for stark logo-only outro"
                  onChange={(e) => onChangeEfsXtremeCopy({ tagline: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
            </div>
          </>
        ) : projectId === 'aor-logo-reveal' ? (
          <>
            <div className="flex flex-col gap-2 pb-3 border-b border-zinc-800/70">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-zinc-300">
                  AOR Logo Asset (PNG RGBA)
                </span>
                <span className="text-[10px] font-mono tabular-nums text-zinc-500">
                  {aorLogoCustomUrl ? 'Custom Logo Active' : 'Built-In AOR PNG (1812×744)'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg border border-zinc-700/80 bg-zinc-900 hover:bg-zinc-800 text-[11px] font-medium text-zinc-200 cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  {aorLogoCustomUrl ? 'Swap Logo PNG' : 'Override Logo PNG'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) onUploadAorLogo(f);
                      e.target.value = '';
                    }}
                  />
                </label>
                {aorLogoCustomUrl && (
                  <button
                    type="button"
                    onClick={onClearAorLogo}
                    className="px-2.5 py-2 rounded-lg border border-zinc-800 bg-black/70 text-[11px] text-zinc-400 hover:text-white cursor-pointer"
                    title="Restore built-in Absolute Offroad AOR PNG"
                  >
                    Restore
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Subtitle Override (optional)</span>
                <input
                  type="text"
                  value={aorLogoCopy.customSubtitle}
                  maxLength={26}
                  placeholder="Leave blank to use real ABSOLUTE OFFROAD PNG"
                  onChange={(e) => onChangeAorLogoCopy({ customSubtitle: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Contact Number Below Logo</span>
                <input
                  type="text"
                  value={aorLogoCopy.microTag}
                  maxLength={28}
                  placeholder="e.g. 079 507 0901"
                  onChange={(e) => onChangeAorLogoCopy({ microTag: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
            </div>
          </>
        ) : projectId === 'metal-cards-3d' ? (
          <>
            {/* 6 Dedicated Front & Back JPEG Upload Slots (3 Cards × Front & Back) */}
            <div className="flex flex-col gap-3 pb-3.5 border-b border-zinc-800/70">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-zinc-200">
                  Card Artwork JPEGs (Front &amp; Back)
                </span>
                <span className="text-[10px] font-mono tabular-nums text-zinc-400">
                  {Object.values(metalCardsUrls).filter(Boolean).length}/6 Custom
                </span>
              </div>
              <p className="text-[10px] leading-relaxed text-zinc-500">
                Upload your designed Front &amp; Back JPEGs (ISO credit card ratio 1.586:1, e.g. 1024×646 or 1586×1000). Each image maps 1:1 edge-to-edge onto the rounded 3D card face with live PBR lighting.
              </p>

              {([1, 2, 3] as const).map((cardNum) => {
                const pair = METAL_CARDS_SLOTS.filter((s) => s.cardIndex === cardNum);
                const head = pair[0];
                return (
                  <div
                    key={cardNum}
                    className="rounded-lg border border-zinc-800/80 bg-black/40 p-2.5 flex flex-col gap-2"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0 border border-white/20"
                        style={{ backgroundColor: head.accentHex }}
                      />
                      <span className="text-[11px] font-medium text-zinc-200 truncate">
                        {head.cardLabel}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {pair.map((slot) => {
                        const url = metalCardsUrls[slot.key] ?? null;
                        return (
                          <div key={slot.key} className="flex flex-col gap-1.5">
                            {url && (
                              <div className="relative aspect-[1.586/1] w-full rounded overflow-hidden border border-zinc-700/80 bg-zinc-950">
                                <img
                                  src={url}
                                  alt={`${slot.cardLabel} ${slot.side}`}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            )}
                            <div className="flex items-center gap-1">
                              <label className="flex-1 inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-md border border-zinc-700/80 bg-zinc-900 hover:bg-zinc-800 text-[10px] font-medium text-zinc-200 cursor-pointer transition-colors truncate">
                                <Upload className="w-3 h-3 shrink-0" />
                                <span>{url ? `Swap ${slot.side}` : `${slot.side} JPEG`}</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={(e) => {
                                    const f = e.target.files?.[0];
                                    if (f) onUploadMetalCardSlot(slot.key, f);
                                    e.target.value = '';
                                  }}
                                />
                              </label>
                              {url && (
                                <button
                                  type="button"
                                  onClick={() => onClearMetalCardSlot(slot.key)}
                                  className="p-1.5 rounded-md border border-zinc-800 bg-black/70 text-zinc-400 hover:text-white cursor-pointer"
                                  title={`Restore default ${slot.side} artwork`}
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Live Khalas Card Copy Overrides (applies to faces without a custom JPEG) */}
            <div className="grid grid-cols-2 gap-2">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Brand Wordmark</span>
                <input
                  type="text"
                  value={metalCardsCopy.brandName}
                  maxLength={18}
                  onChange={(e) => onChangeMetalCardsCopy({ brandName: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Founders Serial</span>
                <input
                  type="text"
                  value={metalCardsCopy.cardNumber}
                  maxLength={16}
                  onChange={(e) => onChangeMetalCardsCopy({ cardNumber: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs font-mono text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1 col-span-2">
                <span className="text-[11px] text-zinc-500">Paid Cards Tagline</span>
                <input
                  type="text"
                  value={metalCardsCopy.networkLabel}
                  maxLength={32}
                  onChange={(e) => onChangeMetalCardsCopy({ networkLabel: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1 col-span-2">
                <span className="text-[11px] text-zinc-500">Brand Lifestyle Line</span>
                <input
                  type="text"
                  value={metalCardsCopy.serviceLine}
                  maxLength={44}
                  onChange={(e) => onChangeMetalCardsCopy({ serviceLine: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Black Card Expiry</span>
                <input
                  type="text"
                  value={metalCardsCopy.validThru}
                  maxLength={8}
                  onChange={(e) => onChangeMetalCardsCopy({ validThru: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs font-mono text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Crew Member #</span>
                <input
                  type="text"
                  value={metalCardsCopy.cvv}
                  maxLength={8}
                  onChange={(e) => onChangeMetalCardsCopy({ cvv: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs font-mono text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1 col-span-2">
                <span className="text-[11px] text-zinc-500">Intro Subtitle</span>
                <input
                  type="text"
                  value={metalCardsCopy.introSubtitle}
                  maxLength={44}
                  onChange={(e) => onChangeMetalCardsCopy({ introSubtitle: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Outro CTA Button</span>
                <input
                  type="text"
                  value={metalCardsCopy.outroCta}
                  maxLength={22}
                  onChange={(e) => onChangeMetalCardsCopy({ outroCta: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Outro Website</span>
                <input
                  type="text"
                  value={metalCardsCopy.outroWebsite}
                  maxLength={28}
                  onChange={(e) => onChangeMetalCardsCopy({ outroWebsite: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs font-mono text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
            </div>
          </>
        ) : projectId === 'variant-wheel-3d' ? (
          <>
            {/* Fuel Covert D694 Active Wheel / Custom Mag Front Face Swap */}
            <div className="flex flex-col gap-3 pb-3.5 border-b border-zinc-800/70">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-zinc-200">
                  3D Mag Wheel Artwork
                </span>
                <span className="text-[10px] font-mono tabular-nums text-zinc-400">
                  {variantWheelUrls.frontFace ? 'Custom Mag Active' : 'Fuel Covert D694'}
                </span>
              </div>
              <p className="text-[10px] leading-relaxed text-zinc-500">
                Your real Fuel Off-Road Covert D694 Matte Black PNG is pre-loaded onto the 3D deep-concave mesh with 12-layer extruded spoke depth, 22 beadlock bolts, 6 chrome lug nuts, and chrome valve stem.
              </p>

              <div className="flex flex-col gap-2">
                {VARIANT_WHEEL_SLOTS.map((slot) => {
                  const url = variantWheelUrls[slot.key] ?? null;
                  return (
                    <div
                      key={slot.key}
                      className="rounded-lg border border-zinc-800/80 bg-black/40 p-2.5 flex flex-col gap-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0 border border-white/20"
                            style={{ backgroundColor: slot.accentHex }}
                          />
                          <div className="min-w-0">
                            <div className="text-[11px] font-medium text-zinc-200 truncate">
                              {slot.label}
                            </div>
                            <div className="text-[10px] text-zinc-500 leading-snug mt-0.5">
                              {slot.roleHint}
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {url && (
                          <div className="w-11 h-11 rounded-md overflow-hidden border border-zinc-700/80 bg-zinc-950 shrink-0">
                            <img
                              src={url}
                              alt={slot.label}
                              className="w-full h-full object-contain"
                            />
                          </div>
                        )}
                        <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-md border border-zinc-700/80 bg-zinc-900 hover:bg-zinc-800 text-[11px] font-medium text-zinc-200 cursor-pointer transition-colors truncate">
                          <Upload className="w-3 h-3 shrink-0" />
                          <span>{url ? 'Swap Mag Image' : 'Override Mag PNG / JPG'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) onUploadVariantWheelSlot(slot.key, f);
                              e.target.value = '';
                            }}
                          />
                        </label>
                        {url && (
                          <button
                            type="button"
                            onClick={() => onClearVariantWheelSlot(slot.key)}
                            className="p-1.5 rounded-md border border-zinc-800 bg-black/70 text-zinc-400 hover:text-white cursor-pointer"
                            title="Restore Fuel Covert D694 Matte Black"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Face & Barrel PBR Finish Swatches */}
            <div className="flex flex-col gap-3 pb-3.5 border-b border-zinc-800/70">
              <div className="flex flex-col gap-1.5">
                <span className="text-[11px] font-medium text-zinc-300">Face Finish Tint</span>
                <div className="grid grid-cols-4 gap-1.5">
                  {WHEEL_SPOKE_FINISHES.map((fin) => {
                    const active = variantWheelCopy.spokeFinish === fin.id;
                    return (
                      <button
                        key={fin.id}
                        type="button"
                        onClick={() => onChangeVariantWheelCopy({ spokeFinish: fin.id })}
                        title={fin.label}
                        className={`flex flex-col items-center gap-1 p-1.5 rounded-lg border text-[9px] transition-colors cursor-pointer ${
                          active
                            ? 'border-blue-500 bg-blue-500/10 text-zinc-100'
                            : 'border-zinc-800 bg-black/40 text-zinc-400 hover:border-zinc-700'
                        }`}
                      >
                        <span
                          className="w-5 h-5 rounded-full border border-white/20"
                          style={{ backgroundColor: fin.swatch }}
                        />
                        <span className="truncate w-full text-center">
                          {fin.label.split(' ')[0]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-[11px] font-medium text-zinc-300">Outer Barrel Finish</span>
                <div className="grid grid-cols-4 gap-1.5">
                  {WHEEL_LIP_FINISHES.map((fin) => {
                    const active = variantWheelCopy.lipFinish === fin.id;
                    return (
                      <button
                        key={fin.id}
                        type="button"
                        onClick={() => onChangeVariantWheelCopy({ lipFinish: fin.id })}
                        title={fin.label}
                        className={`flex flex-col items-center gap-1 p-1.5 rounded-lg border text-[9px] transition-colors cursor-pointer ${
                          active
                            ? 'border-blue-500 bg-blue-500/10 text-zinc-100'
                            : 'border-zinc-800 bg-black/40 text-zinc-400 hover:border-zinc-700'
                        }`}
                      >
                        <span
                          className="w-5 h-5 rounded-full border border-white/25"
                          style={{ backgroundColor: fin.swatch }}
                        />
                        <span className="truncate w-full text-center">
                          {fin.label.split(' ')[0]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Live Brand & Model Typography Overrides */}
            <div className="grid grid-cols-2 gap-2">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Top-Right Brand</span>
                <input
                  type="text"
                  value={variantWheelCopy.brandName}
                  maxLength={18}
                  onChange={(e) => onChangeVariantWheelCopy({ brandName: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Model Code</span>
                <input
                  type="text"
                  value={variantWheelCopy.modelCode}
                  maxLength={18}
                  onChange={(e) => onChangeVariantWheelCopy({ modelCode: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs font-mono text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1 col-span-2">
                <span className="text-[11px] text-zinc-500">Bottom-Left Series</span>
                <input
                  type="text"
                  value={variantWheelCopy.collectionName}
                  maxLength={28}
                  onChange={(e) => onChangeVariantWheelCopy({ collectionName: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1 col-span-2">
                <span className="text-[11px] text-zinc-500">By-Line Credit</span>
                <input
                  type="text"
                  value={variantWheelCopy.subCredit}
                  maxLength={36}
                  onChange={(e) => onChangeVariantWheelCopy({ subCredit: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
            </div>
          </>
        ) : projectId === 'fuel-covert-editorial' ? (
          <>
            {/* 2 Real Photographic Wheel Swap Slots */}
            <div className="flex flex-col gap-3 pb-3.5 border-b border-zinc-800/70">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-zinc-200">
                  Real Photographic Mag Assets
                </span>
                <span className="text-[10px] font-mono tabular-nums text-zinc-400">
                  {Object.values(fuelCovertUrls).filter(Boolean).length > 0
                    ? `${Object.values(fuelCovertUrls).filter(Boolean).length}/2 Custom`
                    : 'Fuel Covert D694'}
                </span>
              </div>
              <p className="text-[10px] leading-relaxed text-zinc-500">
                Uses your authentic 3/4 Fuel Off-Road COVERT D694 photo paired with a pixel-exact 1024×1024 HD straight-front master (zero CGI) so the full-height Half-Moon macro spin stays razor-sharp. Drop in any other 3/4 + front wheel pair to adapt instantly.
              </p>

              <div className="flex flex-col gap-2">
                {FUEL_COVERT_SLOTS.map((slot) => {
                  const url = fuelCovertUrls[slot.key] ?? null;
                  return (
                    <div
                      key={slot.key}
                      className="rounded-lg border border-zinc-800/80 bg-black/40 p-2.5 flex flex-col gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-[11px] font-medium text-zinc-200 truncate">
                          {slot.label}
                        </div>
                        <div className="text-[10px] text-zinc-500 leading-snug mt-0.5">
                          {slot.roleHint}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {url && (
                          <div className="w-11 h-11 rounded-md overflow-hidden border border-zinc-700/80 bg-white shrink-0">
                            <img
                              src={url}
                              alt={slot.label}
                              className="w-full h-full object-contain"
                            />
                          </div>
                        )}
                        <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-md border border-zinc-700/80 bg-zinc-900 hover:bg-zinc-800 text-[11px] font-medium text-zinc-200 cursor-pointer transition-colors truncate">
                          <Upload className="w-3 h-3 shrink-0" />
                          <span>{url ? 'Swap Photo' : 'Override Photo'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) onUploadFuelCovertSlot(slot.key, f);
                              e.target.value = '';
                            }}
                          />
                        </label>
                        {url && (
                          <button
                            type="button"
                            onClick={() => onClearFuelCovertSlot(slot.key)}
                            className="p-1.5 rounded-md border border-zinc-800 bg-black/70 text-zinc-400 hover:text-white cursor-pointer"
                            title="Restore default Fuel Covert D694 photo"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Live Editorial Poster Copy Overrides */}
            <div className="grid grid-cols-2 gap-2">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Giant Spine Code</span>
                <input
                  type="text"
                  value={fuelCovertCopy.watermarkCode}
                  maxLength={10}
                  onChange={(e) => onChangeFuelCovertCopy({ watermarkCode: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs font-mono text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Top-Right Brand</span>
                <input
                  type="text"
                  value={fuelCovertCopy.brandName}
                  maxLength={16}
                  onChange={(e) => onChangeFuelCovertCopy({ brandName: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1 col-span-2">
                <span className="text-[11px] text-zinc-500">Bottom-Left Series Title</span>
                <input
                  type="text"
                  value={fuelCovertCopy.collectionTitle}
                  maxLength={24}
                  onChange={(e) => onChangeFuelCovertCopy({ collectionTitle: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1 col-span-2">
                <span className="text-[11px] text-zinc-500">By-Line Credit</span>
                <input
                  type="text"
                  value={fuelCovertCopy.subCredit}
                  maxLength={34}
                  onChange={(e) => onChangeFuelCovertCopy({ subCredit: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
            </div>
          </>
        ) : projectId === 'aline-destiny-showcase' ? (
          <>
            <div className="flex flex-col gap-2.5 pb-3 border-b border-zinc-800/70">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-zinc-200">
                  Team A-Line Destiny Media Slots
                </span>
                <span className="text-[10px] font-mono tabular-nums text-zinc-400">
                  {Object.values(alineDestinyUrls).filter(Boolean).length > 0
                    ? `${Object.values(alineDestinyUrls).filter(Boolean).length}/3 Custom`
                    : 'Destiny BKMF'}
                </span>
              </div>
              <p className="text-[10px] leading-relaxed text-zinc-500">
                1:1 pixel-registered Original 2K BKMF photo + Ink illustration + Real fitted street photo (Intro + 3 Main Scenes, outro left open for you). Swap any slot to reuse the same motion template on another mag.
              </p>

              <div className="flex flex-col gap-2">
                {ALINE_DESTINY_SLOTS.map((slot) => {
                  const url = alineDestinyUrls[slot.key] ?? null;
                  return (
                    <div
                      key={slot.key}
                      className="rounded-lg border border-zinc-800/80 bg-black/40 p-2.5 flex flex-col gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-[11px] font-medium text-zinc-200 truncate">
                          {slot.label}
                        </div>
                        <div className="text-[10px] text-zinc-500 leading-snug mt-0.5">
                          {slot.roleHint}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {url && (
                          <div className="w-11 h-11 rounded-md overflow-hidden border border-zinc-700/80 bg-zinc-950 shrink-0">
                            <img
                              src={url}
                              alt={slot.label}
                              className="w-full h-full object-contain"
                            />
                          </div>
                        )}
                        <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-md border border-zinc-700/80 bg-zinc-900 hover:bg-zinc-800 text-[11px] font-medium text-zinc-200 cursor-pointer transition-colors truncate">
                          <Upload className="w-3 h-3 shrink-0" />
                          <span>{url ? 'Swap Asset' : 'Override Asset'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) onUploadAlineDestinySlot(slot.key, f);
                              e.target.value = '';
                            }}
                          />
                        </label>
                        {url && (
                          <button
                            type="button"
                            onClick={() => onClearAlineDestinySlot(slot.key)}
                            className="p-1.5 rounded-md border border-zinc-800 bg-black/70 text-zinc-400 hover:text-white cursor-pointer"
                            title="Restore default Team A-Line Destiny asset"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Brand Name</span>
                <input
                  type="text"
                  value={alineDestinyCopy.brandName}
                  maxLength={18}
                  onChange={(e) => onChangeAlineDestinyCopy({ brandName: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Model Name</span>
                <input
                  type="text"
                  value={alineDestinyCopy.modelName}
                  maxLength={16}
                  onChange={(e) => onChangeAlineDestinyCopy({ modelName: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Finish Code</span>
                <input
                  type="text"
                  value={alineDestinyCopy.finishCode}
                  maxLength={10}
                  onChange={(e) => onChangeAlineDestinyCopy({ finishCode: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs font-mono text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Street Badge</span>
                <input
                  type="text"
                  value={alineDestinyCopy.streetTag}
                  maxLength={24}
                  onChange={(e) => onChangeAlineDestinyCopy({ streetTag: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1 col-span-2">
                <span className="text-[11px] text-zinc-500">Finish Description</span>
                <input
                  type="text"
                  value={alineDestinyCopy.finishLabel}
                  maxLength={28}
                  onChange={(e) => onChangeAlineDestinyCopy({ finishLabel: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1 col-span-2">
                <span className="text-[11px] text-zinc-500">Design Spec Line</span>
                <input
                  type="text"
                  value={alineDestinyCopy.designSpec}
                  maxLength={40}
                  onChange={(e) => onChangeAlineDestinyCopy({ designSpec: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1 col-span-2">
                <span className="text-[11px] text-zinc-500">Intro Spec Bar</span>
                <input
                  type="text"
                  value={alineDestinyCopy.fitmentBar}
                  maxLength={44}
                  onChange={(e) => onChangeAlineDestinyCopy({ fitmentBar: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs font-mono text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
            </div>
          </>
        ) : projectId === 'orbital-collapse-loop' ? (
          <>
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <span className="text-[11px] text-zinc-400 font-medium">Physics Trajectory Seed</span>
                <div className="grid grid-cols-2 gap-1.5">
                  {ORBITAL_COLLAPSE_SEEDS.map((item, idx) => {
                    const active = orbitalCollapseCopy.seedIndex === idx;
                    return (
                      <button
                        key={item.seed}
                        type="button"
                        onClick={() => onChangeOrbitalCollapseCopy({ seedIndex: idx })}
                        className={`px-2.5 py-2 rounded-lg border text-[11px] font-medium text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-blue-500 bg-blue-500/10 text-zinc-100'
                            : 'border-zinc-800 bg-black/40 text-zinc-400 hover:border-zinc-700'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-[11px] text-zinc-400 font-medium">Lunar Luminance Grade</span>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'pure-white', label: 'Bright White' },
                      { id: 'cold-silver', label: 'Cold Silver' },
                      { id: 'authentic-matte', label: 'Matte Grey' },
                    ] as { id: LunarToneMode; label: string }[]
                  ).map((mode) => {
                    const active = orbitalCollapseCopy.toneMode === mode.id;
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => onChangeOrbitalCollapseCopy({ toneMode: mode.id })}
                        className={`px-2 py-2 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer ${
                          active
                            ? 'border-blue-500 bg-blue-500/10 text-zinc-100'
                            : 'border-zinc-800 bg-black/40 text-zinc-400 hover:border-zinc-700'
                        }`}
                      >
                        {mode.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-zinc-400">Supernova Particle Count</span>
                  <span className="font-mono text-zinc-300 tabular-nums">
                    {orbitalCollapseCopy.particleCount}
                  </span>
                </div>
                <input
                  type="range"
                  min={80}
                  max={210}
                  step={6}
                  value={orbitalCollapseCopy.particleCount}
                  onChange={(e) =>
                    onChangeOrbitalCollapseCopy({ particleCount: Number(e.target.value) })
                  }
                  className="w-full accent-blue-500 cursor-pointer"
                />
              </label>

              <label className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-zinc-400">Atmospheric Halo Bloom</span>
                  <span className="font-mono text-zinc-300 tabular-nums">
                    {Math.round(orbitalCollapseCopy.haloIntensity * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.4}
                  max={1.5}
                  step={0.05}
                  value={orbitalCollapseCopy.haloIntensity}
                  onChange={(e) =>
                    onChangeOrbitalCollapseCopy({ haloIntensity: Number(e.target.value) })
                  }
                  className="w-full accent-blue-500 cursor-pointer"
                />
              </label>
            </div>
          </>
        ) : projectId === 'hella-antares-showcase' ? (
          <>
            <div className="flex flex-col gap-2.5">
              <div className="grid grid-cols-2 gap-2">
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] text-zinc-500">Brand</span>
                  <input
                    type="text"
                    value={hellaAntaresCopy.brandName}
                    onChange={(e) => onChangeHellaAntaresCopy({ brandName: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] text-zinc-500">Model</span>
                  <input
                    type="text"
                    value={hellaAntaresCopy.modelName}
                    onChange={(e) => onChangeHellaAntaresCopy({ modelName: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                  />
                </label>
              </div>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Size Subtitle</span>
                <input
                  type="text"
                  value={hellaAntaresCopy.sizeTag}
                  onChange={(e) => onChangeHellaAntaresCopy({ sizeTag: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] text-zinc-500">Lumens</span>
                  <input
                    type="text"
                    value={hellaAntaresCopy.lumensValue}
                    onChange={(e) => onChangeHellaAntaresCopy({ lumensValue: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] text-zinc-500">LED Count</span>
                  <input
                    type="text"
                    value={hellaAntaresCopy.ledCountValue}
                    onChange={(e) => onChangeHellaAntaresCopy({ ledCountValue: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] text-zinc-500">Color Temp</span>
                  <input
                    type="text"
                    value={hellaAntaresCopy.kelvinValue}
                    onChange={(e) => onChangeHellaAntaresCopy({ kelvinValue: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] text-zinc-500">Power</span>
                  <input
                    type="text"
                    value={hellaAntaresCopy.wattsValue}
                    onChange={(e) => onChangeHellaAntaresCopy({ wattsValue: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] text-zinc-500">Beam Reach</span>
                  <input
                    type="text"
                    value={hellaAntaresCopy.reachValue}
                    onChange={(e) => onChangeHellaAntaresCopy({ reachValue: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] text-zinc-500">Beam Spread</span>
                  <input
                    type="text"
                    value={hellaAntaresCopy.spreadValue}
                    onChange={(e) => onChangeHellaAntaresCopy({ spreadValue: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                  />
                </label>
              </div>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Rating & Approval Line</span>
                <input
                  type="text"
                  value={hellaAntaresCopy.ratingLine}
                  onChange={(e) => onChangeHellaAntaresCopy({ ratingLine: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                />
              </label>
            </div>
          </>
        ) : projectId === 'stickman-walk-loop' ? (
          <>
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <span className="text-[11px] text-zinc-400 font-medium">Ink & Paper Theme</span>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      { id: 'classic-noir', label: 'Original Black' },
                      { id: 'sketch-paper', label: 'Sketch Paper' },
                      { id: 'cyan-blueprint', label: 'Blueprint' },
                      { id: 'amber-crt', label: 'Amber CRT' },
                    ] as { id: StickmanColorTheme; label: string }[]
                  ).map((mode) => {
                    const active = stickmanWalkCopy.colorTheme === mode.id;
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => onChangeStickmanWalkCopy({ colorTheme: mode.id })}
                        className={`px-2.5 py-2 rounded-lg border text-[11px] font-medium text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-blue-500 bg-blue-500/10 text-zinc-100'
                            : 'border-zinc-800 bg-black/40 text-zinc-400 hover:border-zinc-700'
                        }`}
                      >
                        {mode.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-zinc-400">Cel Cadence (Original = 10 fps)</span>
                  <span className="font-mono text-zinc-300 tabular-nums">
                    {stickmanWalkCopy.cadenceFps} fps
                  </span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={20}
                  step={1}
                  value={stickmanWalkCopy.cadenceFps}
                  onChange={(e) =>
                    onChangeStickmanWalkCopy({ cadenceFps: Number(e.target.value) })
                  }
                  className="w-full accent-blue-500 cursor-pointer"
                />
              </label>

              <label className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-zinc-400">Ink Stroke Weight</span>
                  <span className="font-mono text-zinc-300 tabular-nums">
                    {Math.round(stickmanWalkCopy.strokeScale * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.6}
                  max={1.8}
                  step={0.05}
                  value={stickmanWalkCopy.strokeScale}
                  onChange={(e) =>
                    onChangeStickmanWalkCopy({ strokeScale: Number(e.target.value) })
                  }
                  className="w-full accent-blue-500 cursor-pointer"
                />
              </label>

              <label className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-zinc-400">Character Scale</span>
                  <span className="font-mono text-zinc-300 tabular-nums">
                    {Math.round(stickmanWalkCopy.walkScale * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.7}
                  max={1.8}
                  step={0.05}
                  value={stickmanWalkCopy.walkScale}
                  onChange={(e) =>
                    onChangeStickmanWalkCopy({ walkScale: Number(e.target.value) })
                  }
                  className="w-full accent-blue-500 cursor-pointer"
                />
              </label>
            </div>
          </>
        ) : projectId === 'sa-stickman-briefing' ? (
          <>
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <span className="text-[11px] text-zinc-400 font-medium">Canvas Theme</span>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'classic-noir', label: 'Chalk Black' },
                      { id: 'news-slate', label: 'News Slate' },
                      { id: 'sketch-paper', label: 'Paper Ink' },
                    ] as { id: SaBriefingTheme; label: string }[]
                  ).map((mode) => {
                    const active = saBriefingCopy.theme === mode.id;
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => onChangeSaBriefingCopy({ theme: mode.id })}
                        className={`px-2 py-2 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer ${
                          active
                            ? 'border-blue-500 bg-blue-500/10 text-zinc-100'
                            : 'border-zinc-800 bg-black/40 text-zinc-400 hover:border-zinc-700'
                        }`}
                      >
                        {mode.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Channel Header</span>
                <input
                  type="text"
                  value={saBriefingCopy.channelHeader}
                  onChange={(e) => onChangeSaBriefingCopy({ channelHeader: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                />
              </label>

              <div className="pt-2 border-t border-zinc-800/70 flex flex-col gap-2">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                  Beat 1 · Parliament & Trade (0.0–3.2s)
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={saBriefingCopy.beat1SpeakerLabel}
                    onChange={(e) => onChangeSaBriefingCopy({ beat1SpeakerLabel: e.target.value })}
                    placeholder="Speaker Label"
                    className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                  />
                  <input
                    type="text"
                    value={saBriefingCopy.beat1PropLabel}
                    onChange={(e) => onChangeSaBriefingCopy({ beat1PropLabel: e.target.value })}
                    placeholder="Subtext Prop"
                    className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                  />
                </div>
                <input
                  type="text"
                  value={saBriefingCopy.beat1CaptionTop}
                  onChange={(e) => onChangeSaBriefingCopy({ beat1CaptionTop: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                />
                <input
                  type="text"
                  value={saBriefingCopy.beat1CaptionBot}
                  onChange={(e) => onChangeSaBriefingCopy({ beat1CaptionBot: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                />
              </div>

              <div className="pt-2 border-t border-zinc-800/70 flex flex-col gap-2">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                  Beat 2 · Commission Intercept (3.2–6.6s)
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={saBriefingCopy.beat2LeftLabel}
                    onChange={(e) => onChangeSaBriefingCopy({ beat2LeftLabel: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                  />
                  <input
                    type="text"
                    value={saBriefingCopy.beat2LockLabel}
                    onChange={(e) => onChangeSaBriefingCopy({ beat2LockLabel: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                  />
                </div>
                <input
                  type="text"
                  value={saBriefingCopy.beat2CaptionTop}
                  onChange={(e) => onChangeSaBriefingCopy({ beat2CaptionTop: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                />
                <input
                  type="text"
                  value={saBriefingCopy.beat2CaptionBot}
                  onChange={(e) => onChangeSaBriefingCopy({ beat2CaptionBot: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                />
              </div>

              <div className="pt-2 border-t border-zinc-800/70 flex flex-col gap-2">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                  Beat 3 · Municipalities (6.6–10.0s)
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={saBriefingCopy.beat3BoulderStat}
                    onChange={(e) => onChangeSaBriefingCopy({ beat3BoulderStat: e.target.value })}
                    placeholder="Boulder Number"
                    className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                  />
                  <input
                    type="text"
                    value={saBriefingCopy.beat3BuildingStat}
                    onChange={(e) => onChangeSaBriefingCopy({ beat3BuildingStat: e.target.value })}
                    placeholder="Building Stat"
                    className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                  />
                </div>
                <input
                  type="text"
                  value={saBriefingCopy.beat3CaptionTop}
                  onChange={(e) => onChangeSaBriefingCopy({ beat3CaptionTop: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                />
                <input
                  type="text"
                  value={saBriefingCopy.beat3CaptionBot}
                  onChange={(e) => onChangeSaBriefingCopy({ beat3CaptionBot: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                />
              </div>
            </div>
          </>
        ) : projectId === 'hello-flip-stack' ? (
          <>
            <div className="flex flex-col gap-2.5">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Top Prism Word</span>
                <input
                  type="text"
                  value={helloFlipCopy.topWord}
                  onChange={(e) => onChangeHelloFlipCopy({ topWord: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Middle Prism Word (Inverted)</span>
                <input
                  type="text"
                  value={helloFlipCopy.middleWord}
                  onChange={(e) => onChangeHelloFlipCopy({ middleWord: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Bottom Prism Word</span>
                <input
                  type="text"
                  value={helloFlipCopy.bottomWord}
                  onChange={(e) => onChangeHelloFlipCopy({ bottomWord: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                />
              </label>
              <label className="flex flex-col gap-1 pt-1">
                <div className="flex items-center justify-between text-[11px] text-zinc-500">
                  <span>3D Camera Perspective (FOV)</span>
                  <span className="font-mono tabular-nums text-zinc-300">
                    {helloFlipCopy.perspectiveFov}°
                  </span>
                </div>
                <input
                  type="range"
                  min={26}
                  max={56}
                  step={1}
                  value={helloFlipCopy.perspectiveFov}
                  onChange={(e) =>
                    onChangeHelloFlipCopy({ perspectiveFov: Number(e.target.value) })
                  }
                  className="w-full accent-blue-500 cursor-pointer"
                />
              </label>
            </div>
          </>
        ) : projectId === 'coming-soon-stretch' ? (
          <>
            <div className="flex flex-col gap-2.5">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Top Row Word</span>
                <input
                  type="text"
                  value={comingStretchCopy.topLine}
                  onChange={(e) => onChangeComingStretchCopy({ topLine: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Bottom Row Word</span>
                <input
                  type="text"
                  value={comingStretchCopy.bottomLine}
                  onChange={(e) => onChangeComingStretchCopy({ bottomLine: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Footer Credit Tag</span>
                <input
                  type="text"
                  value={comingStretchCopy.footerTag}
                  onChange={(e) => onChangeComingStretchCopy({ footerTag: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                />
              </label>
              <label className="flex flex-col gap-1 pt-1">
                <div className="flex items-center justify-between text-[11px] text-zinc-500">
                  <span>Elastic Snap Sharpness</span>
                  <span className="font-mono tabular-nums text-zinc-300">
                    {comingStretchCopy.snapSharpness.toFixed(2)}×
                  </span>
                </div>
                <input
                  type="range"
                  min={0.55}
                  max={1.5}
                  step={0.05}
                  value={comingStretchCopy.snapSharpness}
                  onChange={(e) =>
                    onChangeComingStretchCopy({ snapSharpness: Number(e.target.value) })
                  }
                  className="w-full accent-blue-500 cursor-pointer"
                />
              </label>
            </div>
          </>
        ) : projectId === 'coming-soon-ribbons' ? (
          <>
            <div className="flex flex-col gap-2.5">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Ring A Phrase (\ Diagonal · Outline Back)</span>
                <input
                  type="text"
                  value={comingRibbonsCopy.ribbonAText}
                  onChange={(e) => onChangeComingRibbonsCopy({ ribbonAText: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Ring B Phrase (/ Diagonal · Grey Back)</span>
                <input
                  type="text"
                  value={comingRibbonsCopy.ribbonBText}
                  onChange={(e) => onChangeComingRibbonsCopy({ ribbonBText: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Footer Label</span>
                <input
                  type="text"
                  value={comingRibbonsCopy.footerHandle}
                  onChange={(e) => onChangeComingRibbonsCopy({ footerHandle: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                />
              </label>
              <label className="flex flex-col gap-1 pt-1">
                <div className="flex items-center justify-between text-[11px] text-zinc-500">
                  <span>Ribbon Tilt Angle</span>
                  <span className="font-mono tabular-nums text-zinc-300">
                    ±{comingRibbonsCopy.tiltAngleDeg}°
                  </span>
                </div>
                <input
                  type="range"
                  min={18}
                  max={44}
                  step={1}
                  value={comingRibbonsCopy.tiltAngleDeg}
                  onChange={(e) =>
                    onChangeComingRibbonsCopy({ tiltAngleDeg: Number(e.target.value) })
                  }
                  className="w-full accent-blue-500 cursor-pointer"
                />
              </label>
            </div>
          </>
        ) : projectId === 'maxxis-razr-ribbon' ? (
          <>
            <div className="flex flex-col gap-2.5">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Single Ribbon Phrase (All Caps)</span>
                <input
                  type="text"
                  value={maxxisRibbonCopy.ribbonText}
                  onChange={(e) =>
                    onChangeMaxxisRibbonCopy({ ribbonText: e.target.value.toUpperCase() })
                  }
                  className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500 uppercase"
                />
              </label>
              <label className="flex flex-col gap-1 pt-1">
                <div className="flex items-center justify-between text-[11px] text-zinc-500">
                  <span>Text Size</span>
                  <span className="font-mono tabular-nums text-zinc-300">
                    {Math.round(maxxisRibbonCopy.textScale * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.65}
                  max={1.45}
                  step={0.05}
                  value={maxxisRibbonCopy.textScale}
                  onChange={(e) =>
                    onChangeMaxxisRibbonCopy({ textScale: Number(e.target.value) })
                  }
                  className="w-full accent-blue-500 cursor-pointer"
                />
              </label>
              <label className="flex flex-col gap-1 pt-1">
                <div className="flex items-center justify-between text-[11px] text-zinc-500">
                  <span>Diagonal Roll Tilt</span>
                  <span className="font-mono tabular-nums text-zinc-300">
                    {maxxisRibbonCopy.tiltAngleDeg}°
                  </span>
                </div>
                <input
                  type="range"
                  min={-30}
                  max={30}
                  step={1}
                  value={maxxisRibbonCopy.tiltAngleDeg}
                  onChange={(e) =>
                    onChangeMaxxisRibbonCopy({ tiltAngleDeg: Number(e.target.value) })
                  }
                  className="w-full accent-blue-500 cursor-pointer"
                />
              </label>
              <label className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-[11px] text-zinc-500">
                  <span>3D Perspective Pitch</span>
                  <span className="font-mono tabular-nums text-zinc-300">
                    {maxxisRibbonCopy.pitchAngleDeg}°
                  </span>
                </div>
                <input
                  type="range"
                  min={6}
                  max={26}
                  step={1}
                  value={maxxisRibbonCopy.pitchAngleDeg}
                  onChange={(e) =>
                    onChangeMaxxisRibbonCopy({ pitchAngleDeg: Number(e.target.value) })
                  }
                  className="w-full accent-blue-500 cursor-pointer"
                />
              </label>
            </div>
          </>
        ) : projectId === 'royal-black-mile' ? (
          <>
            {/* 3 Swappable Product Photo Plates */}
            <div className="flex flex-col gap-2 pb-3 border-b border-zinc-800/70">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-zinc-300">
                  Product Photo Plates (3 Slots)
                </span>
                <span className="text-[10px] font-mono text-zinc-500">
                  Click any slot to swap
                </span>
              </div>
              <div className="flex flex-col gap-2">
                {ROYAL_MILE_SLOTS.map((slot) => {
                  const customUrl = royalMileUrls[slot.key];
                  const activeUrl = customUrl || slot.defaultUrl;
                  return (
                    <div
                      key={slot.key}
                      className="flex items-center gap-2.5 p-2 rounded-lg bg-black/40 border border-zinc-800/80"
                    >
                      <img
                        src={activeUrl}
                        alt={slot.label}
                        className="w-12 h-12 rounded object-cover border border-zinc-800 bg-black shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="text-[11px] font-medium text-zinc-200 truncate">
                          {slot.label}
                        </div>
                        <div className="text-[10px] text-zinc-500 truncate">{slot.sceneHint}</div>
                        <div className="flex items-center gap-1.5 mt-1">
                          <label className="px-2 py-0.5 text-[10px] font-medium rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-100 cursor-pointer">
                            Upload Photo
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) onUploadRoyalMileImage(slot.key, f);
                                e.target.value = '';
                              }}
                            />
                          </label>
                          {customUrl && (
                            <button
                              type="button"
                              onClick={() => onClearRoyalMileImage(slot.key)}
                              className="px-2 py-0.5 text-[10px] rounded bg-zinc-900 border border-zinc-700 text-zinc-400 hover:text-white cursor-pointer"
                            >
                              Reset
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Editable Commercial Copy (Zero Prices) */}
            <div className="flex flex-col gap-2.5 pt-2">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Act 1 · Hook Top Line</span>
                <input
                  type="text"
                  value={royalMileCopy.hookTop}
                  onChange={(e) => onChangeRoyalMileCopy({ hookTop: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] text-zinc-500">Hook Bold A</span>
                  <input
                    type="text"
                    value={royalMileCopy.hookBoldA}
                    onChange={(e) => onChangeRoyalMileCopy({ hookBoldA: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] text-zinc-500">Hook Swap B</span>
                  <input
                    type="text"
                    value={royalMileCopy.hookBoldB}
                    onChange={(e) => onChangeRoyalMileCopy({ hookBoldB: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                  />
                </label>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] text-zinc-500">Brand Name</span>
                  <input
                    type="text"
                    value={royalMileCopy.brandName}
                    onChange={(e) => onChangeRoyalMileCopy({ brandName: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] text-zinc-500">Model Name</span>
                  <input
                    type="text"
                    value={royalMileCopy.modelName}
                    onChange={(e) => onChangeRoyalMileCopy({ modelName: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                  />
                </label>
              </div>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Act 5 · Closing Callback</span>
                <input
                  type="text"
                  value={royalMileCopy.payoffLine}
                  onChange={(e) => onChangeRoyalMileCopy({ payoffLine: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Outro Spec Line</span>
                <input
                  type="text"
                  value={royalMileCopy.specFooter}
                  onChange={(e) => onChangeRoyalMileCopy({ specFooter: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                />
              </label>
            </div>
          </>
        ) : projectId === 'royal-mile-spec-reel' ? (
          <>
            {/* 3 Authentic Hollow Transparent PNG Angle Cutouts */}
            <div className="flex flex-col gap-2 pb-3 border-b border-zinc-800/70">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-zinc-300">
                  Hollow Tyre PNG Angles (3 Cutouts)
                </span>
                <span className="text-[10px] font-mono text-zinc-500">
                  Zero mag · Transparent PNG
                </span>
              </div>
              <div className="flex flex-col gap-2">
                {(
                  [
                    {
                      key: 'right34',
                      label: 'Angle 01 · Right 3/4 Hollow',
                      hint: 'Act 1 Sticker Pop & Slide',
                      defaultUrl: DEFAULT_ROYAL_SPEC_ASSETS.right34,
                    },
                    {
                      key: 'frontTread',
                      label: 'Angle 02 · Front 4-Groove Tread',
                      hint: 'Acts 2–4 Aqua, Pitch & Specs',
                      defaultUrl: DEFAULT_ROYAL_SPEC_ASSETS.frontTread,
                    },
                    {
                      key: 'left34',
                      label: 'Angle 03 · Left 3/4 Hollow',
                      hint: 'Act 5 Hero Lockup',
                      defaultUrl: DEFAULT_ROYAL_SPEC_ASSETS.left34,
                    },
                  ] as const
                ).map((slot) => {
                  const customUrl = royalSpecUrls[slot.key];
                  const activeUrl = customUrl || slot.defaultUrl;
                  return (
                    <div
                      key={slot.key}
                      className="flex items-center gap-2.5 p-2 rounded-lg bg-black/40 border border-zinc-800/80"
                    >
                      <img
                        src={activeUrl}
                        alt={slot.label}
                        className="w-12 h-12 rounded object-contain p-0.5 border border-zinc-800 bg-[#2d3235] shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="text-[11px] font-medium text-zinc-200 truncate">
                          {slot.label}
                        </div>
                        <div className="text-[10px] text-zinc-500 truncate">{slot.hint}</div>
                        <div className="flex items-center gap-1.5 mt-1">
                          <label className="px-2 py-0.5 text-[10px] font-medium rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-100 cursor-pointer">
                            Swap PNG
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) onUploadRoyalSpecImage(slot.key, f);
                                e.target.value = '';
                              }}
                            />
                          </label>
                          {customUrl && (
                            <button
                              type="button"
                              onClick={() => onClearRoyalSpecImage(slot.key)}
                              className="px-2 py-0.5 text-[10px] rounded bg-zinc-900 border border-zinc-700 text-zinc-400 hover:text-white cursor-pointer"
                            >
                              Reset
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Editable Spec Reel Typography */}
            <div className="flex flex-col gap-2.5 pt-2">
              <div className="grid grid-cols-2 gap-2">
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] text-zinc-500">Brand Name</span>
                  <input
                    type="text"
                    value={royalSpecCopy.brandName}
                    onChange={(e) => onChangeRoyalSpecCopy({ brandName: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] text-zinc-500">Model Name</span>
                  <input
                    type="text"
                    value={royalSpecCopy.modelName}
                    onChange={(e) => onChangeRoyalSpecCopy({ modelName: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                  />
                </label>
              </div>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Act 1 · Touring Subhead</span>
                <input
                  type="text"
                  value={royalSpecCopy.touringSubhead}
                  onChange={(e) => onChangeRoyalSpecCopy({ touringSubhead: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] text-zinc-500">Fuel Rating</span>
                  <input
                    type="text"
                    value={royalSpecCopy.fuelSpec}
                    onChange={(e) => onChangeRoyalSpecCopy({ fuelSpec: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] text-zinc-500">Speed Rating</span>
                  <input
                    type="text"
                    value={royalSpecCopy.speedSpec}
                    onChange={(e) => onChangeRoyalSpecCopy({ speedSpec: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                  />
                </label>
              </div>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Rim Size Range</span>
                <input
                  type="text"
                  value={royalSpecCopy.rimSpec}
                  onChange={(e) => onChangeRoyalSpecCopy({ rimSpec: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Act 5 · Outro Tagline</span>
                <input
                  type="text"
                  value={royalSpecCopy.outroTagline}
                  onChange={(e) => onChangeRoyalSpecCopy({ outroTagline: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                />
              </label>
            </div>
          </>
        ) : projectId === 'fit-one-five-kinetic' ? (
          <>
            <div className="flex flex-col gap-2.5">
              <div className="grid grid-cols-2 gap-2">
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] text-zinc-500">Act 1 · Opener Word</span>
                  <input
                    type="text"
                    value={fit15Copy.cityWord}
                    onChange={(e) => onChangeFit15Copy({ cityWord: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] text-zinc-500">Act 1 · Subline</span>
                  <input
                    type="text"
                    value={fit15Copy.comingWord}
                    onChange={(e) => onChangeFit15Copy({ comingWord: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                  />
                </label>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] text-zinc-500">Act 2 · Opening Word</span>
                  <input
                    type="text"
                    value={fit15Copy.openingWord}
                    onChange={(e) => onChangeFit15Copy({ openingWord: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] text-zinc-500">Act 2 · Strobe Year</span>
                  <input
                    type="text"
                    value={fit15Copy.yearWord}
                    onChange={(e) => onChangeFit15Copy({ yearWord: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                  />
                </label>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] text-zinc-500">Drop 1</span>
                  <input
                    type="text"
                    value={fit15Copy.beatWord1}
                    onChange={(e) => onChangeFit15Copy({ beatWord1: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] text-zinc-500">Drop 2</span>
                  <input
                    type="text"
                    value={fit15Copy.beatWord2}
                    onChange={(e) => onChangeFit15Copy({ beatWord2: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] text-zinc-500">Drop 3</span>
                  <input
                    type="text"
                    value={fit15Copy.beatWord3}
                    onChange={(e) => onChangeFit15Copy({ beatWord3: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                  />
                </label>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] text-zinc-500">Act 4 · Stack 1</span>
                  <input
                    type="text"
                    value={fit15Copy.stackWord1}
                    onChange={(e) => onChangeFit15Copy({ stackWord1: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] text-zinc-500">Act 4 · Stack 2</span>
                  <input
                    type="text"
                    value={fit15Copy.stackWord2}
                    onChange={(e) => onChangeFit15Copy({ stackWord2: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                  />
                </label>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] text-zinc-500">Act 4 · Category</span>
                  <input
                    type="text"
                    value={fit15Copy.categoryWord}
                    onChange={(e) => onChangeFit15Copy({ categoryWord: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] text-zinc-500">Act 5 · Marquee Name</span>
                  <input
                    type="text"
                    value={fit15Copy.brandFullWord}
                    onChange={(e) => onChangeFit15Copy({ brandFullWord: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                  />
                </label>
              </div>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Act 5 · Website URL</span>
                <input
                  type="text"
                  value={fit15Copy.websiteUrl}
                  onChange={(e) => onChangeFit15Copy({ websiteUrl: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] text-zinc-500">Logo Left</span>
                  <input
                    type="text"
                    value={fit15Copy.logoLeft}
                    onChange={(e) => onChangeFit15Copy({ logoLeft: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] text-zinc-500">Logo Right</span>
                  <input
                    type="text"
                    value={fit15Copy.logoRight}
                    onChange={(e) => onChangeFit15Copy({ logoRight: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs bg-black/50 border border-zinc-800 rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500"
                  />
                </label>
              </div>
            </div>
          </>
        ) : projectId === 'illuzion-resistance' || projectId === 'boesman-lc79-resistance' ? (
          <>
            {/* Custom Photo Override for Brand Adaptation */}
            <div className="flex flex-col gap-2.5 pb-3 border-b border-zinc-800/70">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-zinc-300">
                  Footage / Photo Plates
                </span>
                <span className="text-[10px] font-mono tabular-nums text-zinc-500">
                  {resistanceCustomPhotos.length > 0
                    ? `${resistanceCustomPhotos.length} Custom Active`
                    : projectId === 'boesman-lc79-resistance'
                    ? '31 Boesman LC79 Photos'
                    : '35 Original Plates'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-200 hover:text-white bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 rounded-lg transition-colors cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  {resistanceCustomPhotos.length > 0 ? 'Add / Swap Photos' : 'Upload Brand Photos'}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files?.length) {
                        onUploadResistancePhotos(e.target.files);
                      }
                      e.target.value = '';
                    }}
                  />
                </label>
                {resistanceCustomPhotos.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearResistancePhotos}
                    className="inline-flex items-center gap-1 px-2.5 py-2 text-xs text-zinc-400 hover:text-red-300 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {projectId === 'boesman-lc79-resistance' ? (
              <>
                <div className="flex flex-col gap-1 pb-2 border-b border-zinc-800/70">
                  <span className="text-[11px] text-zinc-500">Outro Accent Bar Color</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={
                        /^#[0-9a-fA-F]{6}$/.test(resistanceCopy.ctaAccentHex)
                          ? resistanceCopy.ctaAccentHex
                          : '#DF1827'
                      }
                      onChange={(e) =>
                        onChangeResistanceCopy({ ctaAccentHex: e.target.value.toUpperCase() })
                      }
                      className="w-8 h-7 rounded border border-zinc-800 bg-black cursor-pointer shrink-0"
                      aria-label="Pick outro accent color"
                    />
                    <input
                      type="text"
                      value={resistanceCopy.ctaAccentHex}
                      maxLength={7}
                      onChange={(e) => onChangeResistanceCopy({ ctaAccentHex: e.target.value })}
                      className="w-full px-2.5 py-1.5 text-xs font-mono text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <label className="flex flex-col gap-1">
                  <span className="text-[11px] text-zinc-500">Intro Title (0.17s – 2.77s)</span>
                  <input
                    type="text"
                    value={resistanceCopy.openerTitle}
                    maxLength={18}
                    onChange={(e) => onChangeResistanceCopy({ openerTitle: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                    placeholder="BOESMAN"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-[11px] text-zinc-500">
                    After-Intro Teaser (3.85s – 6.15s)
                  </span>
                  <input
                    type="text"
                    value={resistanceCopy.artistTitle}
                    maxLength={22}
                    onChange={(e) => onChangeResistanceCopy({ artistTitle: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                    placeholder="COMING SOON"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-[11px] text-zinc-500">
                    Outro Kicker Above AOR Logo (clear to hide)
                  </span>
                  <input
                    type="text"
                    value={resistanceCopy.ctaKicker}
                    maxLength={32}
                    onChange={(e) => onChangeResistanceCopy({ ctaKicker: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                    placeholder="PROFESSIONALLY BUILT AT"
                  />
                </label>
              </>
            ) : (
              <>
                {/* Duotone Grade Tint & Final CTA Red Pop */}
                <div className="grid grid-cols-2 gap-2 pb-2 border-b border-zinc-800/70">
                  <div className="flex flex-col gap-1">
                    <span className="text-[11px] text-zinc-500">Duotone Tint</span>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="color"
                        value={
                          /^#[0-9a-fA-F]{6}$/.test(resistanceCopy.gradeTintHex)
                            ? resistanceCopy.gradeTintHex
                            : '#6F98DC'
                        }
                        onChange={(e) =>
                          onChangeResistanceCopy({ gradeTintHex: e.target.value.toUpperCase() })
                        }
                        className="w-8 h-7 rounded border border-zinc-800 bg-black cursor-pointer shrink-0"
                        aria-label="Pick duotone color tint"
                      />
                      <input
                        type="text"
                        value={resistanceCopy.gradeTintHex}
                        maxLength={7}
                        onChange={(e) => onChangeResistanceCopy({ gradeTintHex: e.target.value })}
                        className="w-full px-2 py-1 text-[11px] font-mono text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <span className="text-[11px] text-zinc-500">CTA Ticket Accent</span>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="color"
                        value={
                          /^#[0-9a-fA-F]{6}$/.test(resistanceCopy.ctaAccentHex)
                            ? resistanceCopy.ctaAccentHex
                            : '#DF1827'
                        }
                        onChange={(e) =>
                          onChangeResistanceCopy({ ctaAccentHex: e.target.value.toUpperCase() })
                        }
                        className="w-8 h-7 rounded border border-zinc-800 bg-black cursor-pointer shrink-0"
                        aria-label="Pick CTA badge accent color"
                      />
                      <input
                        type="text"
                        value={resistanceCopy.ctaAccentHex}
                        maxLength={7}
                        onChange={(e) => onChangeResistanceCopy({ ctaAccentHex: e.target.value })}
                        className="w-full px-2 py-1 text-[11px] font-mono text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <label className="flex flex-col gap-1">
                    <span className="text-[11px] text-zinc-500">Watermark Brand</span>
                    <input
                      type="text"
                      value={resistanceCopy.watermarkTitle}
                      maxLength={16}
                      onChange={(e) => onChangeResistanceCopy({ watermarkTitle: e.target.value })}
                      className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-[11px] text-zinc-500">Watermark Subtitle</span>
                    <input
                      type="text"
                      value={resistanceCopy.watermarkSub}
                      maxLength={20}
                      onChange={(e) => onChangeResistanceCopy({ watermarkSub: e.target.value })}
                      className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <label className="flex flex-col gap-1">
                    <span className="text-[11px] text-zinc-500">Act 01 Opener Title</span>
                    <input
                      type="text"
                      value={resistanceCopy.openerTitle}
                      maxLength={18}
                      onChange={(e) => onChangeResistanceCopy({ openerTitle: e.target.value })}
                      className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-[11px] text-zinc-500">Act 02–03 Artist</span>
                    <input
                      type="text"
                      value={resistanceCopy.artistTitle}
                      maxLength={18}
                      onChange={(e) => onChangeResistanceCopy({ artistTitle: e.target.value })}
                      className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <label className="flex flex-col gap-1">
                    <span className="text-[11px] text-zinc-500">Left Split (Day / Date)</span>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={resistanceCopy.dateLine1}
                        maxLength={12}
                        onChange={(e) => onChangeResistanceCopy({ dateLine1: e.target.value })}
                        className="w-1/2 px-2 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                      />
                      <input
                        type="text"
                        value={resistanceCopy.dateLine2}
                        maxLength={10}
                        onChange={(e) => onChangeResistanceCopy({ dateLine2: e.target.value })}
                        className="w-1/2 px-2 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                      />
                    </div>
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-[11px] text-zinc-500">Right Split (Time)</span>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={resistanceCopy.timeLine1}
                        maxLength={8}
                        onChange={(e) => onChangeResistanceCopy({ timeLine1: e.target.value })}
                        className="w-2/5 px-2 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                      />
                      <input
                        type="text"
                        value={resistanceCopy.timeLine2}
                        maxLength={12}
                        onChange={(e) => onChangeResistanceCopy({ timeLine2: e.target.value })}
                        className="w-3/5 px-2 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                      />
                    </div>
                  </label>
                </div>

                <label className="flex flex-col gap-1">
                  <span className="text-[11px] text-zinc-500">Reservation / Info Lines</span>
                  <input
                    type="text"
                    value={resistanceCopy.infoLine1}
                    maxLength={40}
                    onChange={(e) => onChangeResistanceCopy({ infoLine1: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                  />
                  <input
                    type="text"
                    value={resistanceCopy.infoLine2}
                    maxLength={44}
                    onChange={(e) => onChangeResistanceCopy({ infoLine2: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                  />
                  <input
                    type="text"
                    value={resistanceCopy.infoLine3}
                    maxLength={48}
                    onChange={(e) => onChangeResistanceCopy({ infoLine3: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                  />
                </label>

                <div className="grid grid-cols-2 gap-2">
                  <label className="flex flex-col gap-1">
                    <span className="text-[11px] text-zinc-500">Partner Lockup (∞)</span>
                    <input
                      type="text"
                      value={resistanceCopy.partnerName}
                      maxLength={18}
                      onChange={(e) => onChangeResistanceCopy({ partnerName: e.target.value })}
                      className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-[11px] text-zinc-500">CTA Kicker</span>
                    <input
                      type="text"
                      value={resistanceCopy.ctaKicker}
                      maxLength={28}
                      onChange={(e) => onChangeResistanceCopy({ ctaKicker: e.target.value })}
                      className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                    />
                  </label>
                </div>

                <div className="flex flex-col gap-1">
                  <span className="text-[11px] text-zinc-500">Final Pill Badge (Left · Red Tag · Right)</span>
                  <div className="grid grid-cols-3 gap-1.5">
                    <input
                      type="text"
                      value={resistanceCopy.ctaBrandLeft}
                      maxLength={14}
                      onChange={(e) => onChangeResistanceCopy({ ctaBrandLeft: e.target.value })}
                      className="w-full px-2 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                    />
                    <input
                      type="text"
                      value={resistanceCopy.ctaBrandMid}
                      maxLength={6}
                      onChange={(e) => onChangeResistanceCopy({ ctaBrandMid: e.target.value })}
                      className="w-full px-2 py-1.5 text-xs text-red-300 bg-black/70 border border-red-900/60 rounded-lg focus:outline-none focus:border-red-500 text-center font-semibold"
                    />
                    <input
                      type="text"
                      value={resistanceCopy.ctaBrandRight}
                      maxLength={14}
                      onChange={(e) => onChangeResistanceCopy({ ctaBrandRight: e.target.value })}
                      className="w-full px-2 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
              </>
            )}
          </>
        ) : (
          <>
            {/* Boesman LC79 Google Drive Photo Loader & Copy Preset (Project 17) */}
            {projectId === 'boesman-lc79-wagtail' && (
            <div className="flex flex-col gap-3 pb-3.5 border-b border-zinc-800/70">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-zinc-200">
                  <FolderOpen className="w-3.5 h-3.5 text-red-500" />
                  Boesman LC79 · Google Drive Media
                </span>
                <span className="text-[10px] font-mono tabular-nums text-zinc-500">
                  {wagtailDrivePhotos.length > 0 ? `${wagtailDrivePhotos.length} loaded` : 'Studio plates'}
                </span>
              </div>

              {/* Copy Preset Switcher */}
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-black/70 border border-zinc-800 rounded-lg">
                <button
                  type="button"
                  onClick={() => onApplyWagtailPreset('boesman')}
                  className={`px-2 py-1.5 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                    wagtailPreset === 'boesman'
                      ? 'bg-red-600 text-white'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  Boesman LC79 Copy
                </button>
                <button
                  type="button"
                  onClick={() => onApplyWagtailPreset('wagtail')}
                  className={`px-2 py-1.5 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                    wagtailPreset === 'wagtail'
                      ? 'bg-zinc-800 text-white'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  Original Wagtail
                </button>
              </div>

              {/* Drive Folder Link / ID Input */}
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Google Drive Folder Link or ID</span>
                <input
                  type="text"
                  value={driveFolderInput}
                  onChange={(e) => onChangeDriveFolderInput(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-[11px] font-mono text-zinc-200 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                  placeholder="https://drive.google.com/drive/folders/..."
                />
              </label>

              {/* Auth & Load Controls */}
              {!driveUserEmail ? (
                <div className="flex flex-col gap-2">
                  <GoogleSignInButton
                    onClick={onDriveSignInAndLoad}
                    disabled={driveLoading}
                    label={driveLoading ? 'Loading Drive photos…' : 'Sign in with Google'}
                    compact
                  />
                  <p className="text-[11px] text-zinc-500 leading-relaxed">
                    Signs in read-only to load your Boesman LC79 photos from the folder above straight into all 8 acts.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2 text-[11px] text-zinc-400">
                    <span className="truncate">{driveUserEmail}</span>
                    <button
                      type="button"
                      onClick={onDriveSignOut}
                      className="inline-flex items-center gap-1 text-zinc-500 hover:text-zinc-200 transition-colors cursor-pointer shrink-0"
                    >
                      <LogOut className="w-3 h-3" />
                      Sign out
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={onReloadDriveFolder}
                      disabled={driveLoading}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-red-600 hover:bg-red-500 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${driveLoading ? 'animate-spin' : ''}`} />
                      {driveLoading
                        ? driveProgress && driveProgress.total > 0
                          ? `Loading ${driveProgress.loaded}/${driveProgress.total}`
                          : 'Scanning…'
                        : 'Load Folder Photos'}
                    </button>
                    <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-zinc-300 hover:text-white bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg transition-colors cursor-pointer shrink-0">
                      <Upload className="w-3.5 h-3.5" />
                      Local
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files?.length) {
                            onUploadLocalWagtailPhotos(e.target.files);
                          }
                          e.target.value = '';
                        }}
                      />
                    </label>
                  </div>
                </div>
              )}

              {driveError && (
                <div className="text-[11px] text-red-400 bg-red-950/30 border border-red-900/50 rounded-lg px-2.5 py-2 leading-relaxed">
                  {driveError}
                </div>
              )}

              {/* Loaded Boesman Photo Strip */}
              {wagtailDrivePhotos.length > 0 && (
                <div className="flex flex-col gap-2 pt-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] text-zinc-400">
                      Active Boesman Photos ({wagtailDrivePhotos.length})
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={onShuffleWagtailPhotos}
                        className="inline-flex items-center gap-1 px-2 py-1 text-[10px] font-medium text-zinc-300 hover:text-white bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded cursor-pointer"
                      >
                        <Shuffle className="w-3 h-3" />
                        Shuffle
                      </button>
                      <button
                        type="button"
                        onClick={onClearWagtailPhotos}
                        className="inline-flex items-center gap-1 px-2 py-1 text-[10px] font-medium text-zinc-400 hover:text-red-300 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        Clear
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5 max-h-36 overflow-y-auto pr-0.5">
                    {wagtailDrivePhotos.slice(0, 16).map((photo) => (
                      <div
                        key={photo.id}
                        className="aspect-square rounded border border-zinc-800 overflow-hidden bg-black"
                        title={photo.name}
                      >
                        <img
                          src={photo.objectUrl}
                          alt={photo.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            )}

            <div className="flex flex-col gap-1.5 pb-2 border-b border-zinc-800/70">
              <span className="text-[11px] text-zinc-500">Signature Accent Bar Color</span>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={/^#[0-9a-fA-F]{6}$/.test(wagtailCopy.accentHex) ? wagtailCopy.accentHex : '#F91908'}
                  onChange={(e) => onChangeWagtailCopy({ accentHex: e.target.value.toUpperCase() })}
                  className="w-9 h-8 rounded border border-zinc-800 bg-black cursor-pointer shrink-0"
                  aria-label="Pick Wagtail accent color"
                />
                <input
                  type="text"
                  value={wagtailCopy.accentHex}
                  maxLength={7}
                  onChange={(e) => onChangeWagtailCopy({ accentHex: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs font-mono text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="#F91908"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Act 01 Hero Title</span>
                <input
                  type="text"
                  value={wagtailCopy.mainTitle}
                  maxLength={14}
                  onChange={(e) => onChangeWagtailCopy({ mainTitle: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Act 01 Red Badge</span>
                <input
                  type="text"
                  value={wagtailCopy.badgeText}
                  maxLength={16}
                  onChange={(e) => onChangeWagtailCopy({ badgeText: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Marquee Word</span>
                <input
                  type="text"
                  value={wagtailCopy.marqueeWord}
                  maxLength={14}
                  onChange={(e) => onChangeWagtailCopy({ marqueeWord: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Tunnel Word</span>
                <input
                  type="text"
                  value={wagtailCopy.moodWord}
                  maxLength={12}
                  onChange={(e) => onChangeWagtailCopy({ moodWord: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">3×2 Grid Banner</span>
                <input
                  type="text"
                  value={wagtailCopy.gridWord}
                  maxLength={16}
                  onChange={(e) => onChangeWagtailCopy({ gridWord: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Knockout Headline</span>
                <input
                  type="text"
                  value={wagtailCopy.modernWord}
                  maxLength={14}
                  onChange={(e) => onChangeWagtailCopy({ modernWord: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Credit First / Last</span>
                <input
                  type="text"
                  value={wagtailCopy.creditFirst}
                  maxLength={12}
                  onChange={(e) => onChangeWagtailCopy({ creditFirst: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">&nbsp;</span>
                <input
                  type="text"
                  value={wagtailCopy.creditLast}
                  maxLength={12}
                  onChange={(e) => onChangeWagtailCopy({ creditLast: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Outro CTA Ribbon</span>
                <input
                  type="text"
                  value={wagtailCopy.ctaWord}
                  maxLength={18}
                  onChange={(e) => onChangeWagtailCopy({ ctaWord: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-zinc-500">Endcard Brand</span>
                <input
                  type="text"
                  value={wagtailCopy.endBrand}
                  maxLength={16}
                  onChange={(e) => onChangeWagtailCopy({ endBrand: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs text-zinc-100 bg-black/70 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </label>
            </div>
          </>
        )}
      </div>
    </aside>
  );
};
