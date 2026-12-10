import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Layers,
  Music,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { MotionSoundEngine, renderOfflineAudioBuffer } from './audio/soundEngine';
import { GoogleSoundEngine, renderGoogleOfflineAudioBuffer } from './audio/googleSoundEngine';
import { StompSoundEngine, renderStompOfflineAudioBuffer } from './audio/stompSoundEngine';
import { OffroadSoundEngine, renderOffroadOfflineAudioBuffer } from './audio/offroadSoundEngine';
import { SkySoundEngine, renderSkyOfflineAudioBuffer } from './audio/skySoundEngine';
import { AutoSoundEngine, renderAutoOfflineAudioBuffer } from './audio/autoSoundEngine';
import {
  MinimalSoundEngine,
  renderMinimalOfflineAudioBuffer,
} from './audio/minimalSoundEngine';
import {
  HavolineSoundEngine,
  renderHavolineOfflineAudioBuffer,
} from './audio/havolineSoundEngine';
import {
  DodgeSoundEngine,
  renderDodgeOfflineAudioBuffer,
} from './audio/dodgeSoundEngine';
import {
  WinchInAd1SoundEngine,
  WinchInAd2SoundEngine,
  WinchInAd3SoundEngine,
  renderWinchInAd1OfflineAudioBuffer,
  renderWinchInAd2OfflineAudioBuffer,
  renderWinchInAd3OfflineAudioBuffer,
} from './audio/winchinSoundEngine';
import {
  TurntableSoundEngine,
  renderTurntableOfflineAudioBuffer,
} from './audio/turntableSoundEngine';
import {
  Runva13kSoundEngine,
  renderRunva13kOfflineAudioBuffer,
} from './audio/runva13kSoundEngine';
import {
  RunvaLogoSoundEngine,
  renderRunvaLogoOfflineAudioBuffer,
} from './audio/runvaLogoSoundEngine';
import {
  WagtailSoundEngine,
  renderWagtailOfflineAudioBuffer,
} from './audio/wagtailSoundEngine';
import {
  BoesmanSoundEngine,
  renderBoesmanOfflineAudioBuffer,
} from './audio/boesmanSoundEngine';
import {
  BOESMAN_ORIGINAL_AUDIO_URL,
  BOESMAN_STOMP_ROCK_AUDIO_URL,
  KDP_CLEAN_SEAL_AUDIO_URL,
  RESISTANCE_ORIGINAL_AUDIO_URL,
  renderAudioTrackOfflineBuffer,
} from './audio/customTrackEngine';
import {
  ResistanceSoundEngine,
  renderResistanceOfflineAudioBuffer,
} from './audio/resistanceSoundEngine';
import { KdpSoundEngine, renderKdpOfflineAudioBuffer } from './audio/kdpSoundEngine';
import {
  KdpNuptseSoundEngine,
  renderKdpNuptseOfflineAudioBuffer,
} from './audio/kdpNuptseSoundEngine';
import {
  KdpArrowsSoundEngine,
  renderKdpArrowsOfflineAudioBuffer,
} from './audio/kdpArrowsSoundEngine';
import {
  CokeZeroSoundEngine,
  renderCokeZeroOfflineAudioBuffer,
} from './audio/cokeZeroSoundEngine';
import {
  SoftwareWowSoundEngine,
  renderSoftwareWowOfflineAudioBuffer,
} from './audio/softwareWowSoundEngine';
import {
  CambridgeAudioSoundEngine,
  renderCambridgeAudioOfflineAudioBuffer,
} from './audio/cambridgeAudioSoundEngine';
import {
  VerticalIndexSoundEngine,
  renderVerticalIndexOfflineAudioBuffer,
} from './audio/verticalIndexSoundEngine';
import {
  GeneralConditionSoundEngine,
  renderGeneralConditionOfflineAudioBuffer,
} from './audio/generalConditionSoundEngine';
import {
  KdpCleanSealSoundEngine,
  musicBedGain,
  renderKdpCleanSealOfflineAudioBuffer,
  renderKdpCleanSealScoredBuffer,
} from './audio/kdpCleanSealSoundEngine';
import {
  PowerOfLightSoundEngine,
  renderPowerOfLightOfflineAudioBuffer,
} from './audio/powerOfLightSoundEngine';
import {
  AnyCaseSoundEngine,
  renderAnyCaseOfflineAudioBuffer,
} from './audio/anyCaseSoundEngine';
import {
  RicoShowcaseSoundEngine,
  renderRicoShowcaseOfflineAudioBuffer,
} from './audio/ricoShowcaseSoundEngine';
import {
  AtcSignsSoundEngine,
  renderAtcSignsOfflineAudioBuffer,
} from './audio/atcSignsSoundEngine';
import {
  EfsXtremeSoundEngine,
  renderEfsXtremeOfflineAudioBuffer,
} from './audio/efsXtremeSoundEngine';
import {
  AorLogoSoundEngine,
  renderAorLogoOfflineAudioBuffer,
} from './audio/aorLogoSoundEngine';
import {
  MetalCardsSoundEngine,
  renderMetalCardsOfflineAudioBuffer,
} from './audio/metalCardsSoundEngine';
import {
  VariantWheelSoundEngine,
  renderVariantWheelOfflineAudioBuffer,
} from './audio/variantWheelSoundEngine';
import {
  FuelCovertSoundEngine,
  renderFuelCovertOfflineAudioBuffer,
} from './audio/fuelCovertSoundEngine';
import {
  AlineDestinySoundEngine,
  renderAlineDestinyOfflineAudioBuffer,
} from './audio/alineDestinySoundEngine';
import {
  OrbitalCollapseSoundEngine,
  renderOrbitalCollapseOfflineAudioBuffer,
} from './audio/orbitalCollapseSoundEngine';
import {
  HellaAntaresSoundEngine,
  renderHellaAntaresOfflineAudioBuffer,
} from './audio/hellaAntaresSoundEngine';
import {
  StickmanWalkSoundEngine,
  renderStickmanWalkOfflineAudioBuffer,
} from './audio/stickmanWalkSoundEngine';
import {
  SaBriefingSoundEngine,
  renderSaBriefingOfflineAudioBuffer,
} from './audio/saBriefingSoundEngine';
import {
  RoyalMileSoundEngine,
  renderRoyalMileOfflineAudioBuffer,
} from './engine/royalMileSoundEngine';
import {
  RoyalSpecSoundEngine,
  renderRoyalSpecOfflineAudioBuffer,
} from './engine/royalSpecSoundEngine';
import {
  FitOneFiveSoundEngine,
  renderFitOneFiveOfflineAudioBuffer,
} from './engine/fitOneFiveSoundEngine';
import { BreakdownMonograph } from './components/BreakdownMonograph';
import { CanvasStage } from './components/CanvasStage';
import { ExportModal } from './components/ExportModal';
import { InspectorPanel } from './components/InspectorPanel';
import { MixMatchStudio } from './components/MixMatchStudio';
import { renderFrame as renderAestheticFrame } from './engine/renderer';
import { renderGoogleFrame } from './engine/googleRenderer';
import { renderStompFrame } from './engine/stompRenderer';
import { renderOffroadFrame } from './engine/offroadRenderer';
import { renderSkyFrame } from './engine/skyRenderer';
import { renderAutoFrame } from './engine/autoRenderer';
import { renderMinimalFrame } from './engine/minimalRenderer';
import { renderHavolineFrame } from './engine/havolineRenderer';
import { renderDodgeFrame } from './engine/dodgeRenderer';
import { renderWinchInAd1Frame } from './engine/winchinAd1Renderer';
import { renderWinchInAd2Frame } from './engine/winchinAd2Renderer';
import { renderWinchInAd3Frame } from './engine/winchinAd3Renderer';
import { renderTurntableFrame } from './engine/turntableRenderer';
import { renderRunva13kFrame } from './engine/runva13kRenderer';
import { renderRunvaLogoFrame } from './engine/runvaLogoRenderer';
import { renderWagtailFrame } from './engine/wagtailRenderer';
import { renderResistanceFrame } from './engine/resistanceRenderer';
import { renderKdpFrame } from './engine/kdpRenderer';
import { renderKdpNuptseFrame } from './engine/kdpNuptseRenderer';
import { renderKdpArrowsFrame } from './engine/kdpArrowsRenderer';
import { renderCokeZeroFrame } from './engine/cokeZeroRenderer';
import { renderSoftwareWowFrame } from './engine/softwareWowRenderer';
import { renderCambridgeAudioFrame } from './engine/cambridgeAudioRenderer';
import { renderVerticalIndexFrame } from './engine/verticalIndexRenderer';
import { renderGeneralConditionFrame } from './engine/generalConditionRenderer';
import { renderKdpCleanSealFrame } from './engine/kdpCleanSealRenderer';
import { renderPowerOfLightFrame } from './engine/powerOfLightRenderer';
import { renderAnyCaseFrame } from './engine/anyCaseRenderer';
import { renderRicoShowcaseFrame } from './engine/ricoShowcaseRenderer';
import { renderAtcSignsFrame } from './engine/atcSignsRenderer';
import { renderEfsXtremeFrame } from './engine/efsXtremeRenderer';
import { renderAorLogoFrame } from './engine/aorLogoRenderer';
import { renderMetalCardsFrame } from './engine/metalCardsRenderer';
import { renderVariantWheelFrame } from './engine/variantWheelRenderer';
import { renderFuelCovertFrame } from './engine/fuelCovertRenderer';
import { renderAlineDestinyFrame } from './engine/alineDestinyRenderer';
import { renderOrbitalCollapseFrame } from './engine/orbitalCollapseRenderer';
import { renderHellaAntaresFrame } from './engine/hellaAntaresRenderer';
import { renderStickmanWalkFrame } from './engine/stickmanWalkRenderer';
import { renderSaBriefingFrame } from './engine/saBriefingRenderer';
import { renderHelloFlipFrame } from './engine/helloFlipRenderer';
import { renderComingStretchFrame } from './engine/comingStretchRenderer';
import { renderComingRibbonsFrame } from './engine/comingRibbonsRenderer';
import { renderMaxxisRibbonFrame } from './engine/maxxisRibbonRenderer';
import { renderRoyalMileFrame } from './engine/royalMileRenderer';
import { renderRoyalSpecFrame } from './engine/royalSpecRenderer';
import { renderFitOneFiveFrame } from './engine/fitOneFiveRenderer';
import {
  AspectMode,
  CustomCopy,
  DEFAULT_COPY,
  DEFAULT_LAYER_FLAGS,
  LayerFlags,
  TARGET_FPS,
  getActiveAct,
} from './engine/timeline';
import {
  DEFAULT_GOOGLE_COPY,
  DEFAULT_GOOGLE_LAYERS,
  GoogleCustomCopy,
  GoogleLayerFlags,
  getActiveGoogleAct,
} from './engine/googleTimeline';
import {
  DEFAULT_STOMP_COPY,
  DEFAULT_STOMP_LAYERS,
  StompCustomCopy,
  StompLayerFlags,
  getActiveStompAct,
} from './engine/stompTimeline';
import {
  DEFAULT_OFFROAD_COPY,
  DEFAULT_OFFROAD_LAYERS,
  OffroadCustomCopy,
  OffroadCustomPhotos,
  OffroadLayerFlags,
  OffroadPhotoSlotIndex,
  OffroadPhotoUrls,
  getActiveOffroadAct,
} from './engine/offroadTimeline';
import {
  DEFAULT_SKY_COPY,
  DEFAULT_SKY_LAYERS,
  SkyCustomCopy,
  SkyLayerFlags,
  getActiveSkyAct,
} from './engine/skyTimeline';
import {
  AutoCustomCopy,
  AutoLayerFlags,
  DEFAULT_AUTO_COPY,
  DEFAULT_AUTO_LAYERS,
  getActiveAutoAct,
} from './engine/autoTimeline';
import {
  DEFAULT_MINIMAL_COPY,
  DEFAULT_MINIMAL_LAYERS,
  MinimalCustomCopy,
  MinimalLayerFlags,
  getActiveMinimalAct,
} from './engine/minimalTimeline';
import {
  DEFAULT_HAVOLINE_COPY,
  DEFAULT_HAVOLINE_LAYERS,
  HavolineCustomCopy,
  HavolineLayerFlags,
  getActiveHavolineAct,
} from './engine/havolineTimeline';
import {
  DEFAULT_DODGE_COPY,
  DEFAULT_DODGE_LAYERS,
  DodgeCustomCopy,
  DodgeLayerFlags,
  getActiveDodgeAct,
} from './engine/dodgeTimeline';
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
  getActiveWinchInAd1Act,
  getActiveWinchInAd2Act,
  getActiveWinchInAd3Act,
} from './engine/winchinTimeline';
import {
  DEFAULT_TURNTABLE_COPY,
  DEFAULT_TURNTABLE_LAYERS,
  TurntableCustomCopy,
  TurntableLayerFlags,
  TurntablePhotos,
  TurntablePhotoUrls,
  TurntableSlotIndex,
  getActiveTurntableAct,
} from './engine/turntableTimeline';
import {
  DEFAULT_RUNVA13K_COPY,
  DEFAULT_RUNVA13K_LAYERS,
  Runva13kCustomCopy,
  Runva13kCustomPhotos,
  Runva13kLayerFlags,
  Runva13kPhotoUrls,
  Runva13kSlotIndex,
  getActiveRunva13kAct,
} from './engine/runva13kTimeline';
import {
  DEFAULT_RUNVA_LOGO_COPY,
  DEFAULT_RUNVA_LOGO_LAYERS,
  RunvaLogoCustomCopy,
  RunvaLogoLayerFlags,
  getActiveRunvaLogoAct,
} from './engine/runvaLogoTimeline';
import {
  BOESMAN_WAGTAIL_COPY,
  DEFAULT_WAGTAIL_COPY,
  DEFAULT_WAGTAIL_LAYERS,
  WagtailCustomCopy,
  WagtailLayerFlags,
  WagtailPresetId,
  getActiveBoesmanWagtailAct,
  getActiveWagtailAct,
} from './engine/wagtailTimeline';
import {
  BOESMAN_RESISTANCE_COPY,
  DEFAULT_RESISTANCE_COPY,
  DEFAULT_RESISTANCE_LAYERS,
  ResistanceCustomCopy,
  ResistanceLayerFlags,
  getActiveBoesmanResistanceAct,
  getActiveResistanceAct,
} from './engine/resistanceTimeline';
import {
  DEFAULT_KDP_COPY,
  DEFAULT_KDP_LAYERS,
  KdpCustomCopy,
  KdpLayerFlags,
  getActiveKdpAct,
} from './engine/kdpTimeline';
import {
  DEFAULT_KDP_NUPTSE_COPY,
  DEFAULT_KDP_NUPTSE_LAYERS,
  KdpNuptseCustomCopy,
  KdpNuptseLayerFlags,
  getActiveKdpNuptseAct,
} from './engine/kdpNuptseTimeline';
import {
  DEFAULT_KDP_ARROWS_COPY,
  DEFAULT_KDP_ARROWS_LAYERS,
  KdpArrowsCustomCopy,
  KdpArrowsLayerFlags,
  getActiveKdpArrowsAct,
} from './engine/kdpArrowsTimeline';
import {
  CokeZeroCustomCopy,
  CokeZeroLayerFlags,
  DEFAULT_COKE_ZERO_COPY,
  DEFAULT_COKE_ZERO_LAYERS,
  getActiveCokeZeroAct,
} from './engine/cokeZeroTimeline';
import {
  DEFAULT_SOFTWAREWOW_COPY,
  DEFAULT_SOFTWAREWOW_LAYERS,
  SOFTWAREWOW_REFERENCE_URL,
  SoftwareWowCustomCopy,
  SoftwareWowLayerFlags,
  getActiveSoftwareWowAct,
} from './engine/softwareWowTimeline';
import {
  CambridgeAudioCustomCopy,
  CambridgeAudioLayerFlags,
  DEFAULT_CAMBRIDGE_AUDIO_COPY,
  DEFAULT_CAMBRIDGE_AUDIO_LAYERS,
  getActiveCambridgeAudioAct,
} from './engine/cambridgeAudioTimeline';
import {
  DEFAULT_VERTICAL_INDEX_COPY,
  DEFAULT_VERTICAL_INDEX_LAYERS,
  VERTICAL_INDEX_REFERENCE_URL,
  VerticalIndexCustomCopy,
  VerticalIndexLayerFlags,
  getActiveVerticalIndexAct,
} from './engine/verticalIndexTimeline';
import {
  DEFAULT_GENERAL_CONDITION_COPY,
  DEFAULT_GENERAL_CONDITION_LAYERS,
  GENERAL_CONDITION_REFERENCE_URL,
  GeneralConditionCustomCopy,
  GeneralConditionLayerFlags,
  getActiveGeneralConditionAct,
} from './engine/generalConditionTimeline';
import {
  DEFAULT_KDP_CLEAN_SEAL_COPY,
  DEFAULT_KDP_CLEAN_SEAL_LAYERS,
  KdpCleanSealCopy,
  KdpCleanSealLayerFlags,
  getActiveKdpCleanSealAct,
} from './engine/kdpCleanSealTimeline';
import {
  DEFAULT_POWER_OF_LIGHT_COPY,
  DEFAULT_POWER_OF_LIGHT_LAYERS,
  POWER_OF_LIGHT_REFERENCE_URL,
  PowerOfLightCustomCopy,
  PowerOfLightLayerFlags,
  getActivePowerOfLightAct,
} from './engine/powerOfLightTimeline';
import {
  ANY_CASE_REFERENCE_URL,
  AnyCaseCustomCopy,
  AnyCaseLayerFlags,
  DEFAULT_ANY_CASE_COPY,
  DEFAULT_ANY_CASE_LAYERS,
  getActiveAnyCaseAct,
} from './engine/anyCaseTimeline';
import {
  DEFAULT_RICO_SHOWCASE_COPY,
  DEFAULT_RICO_SHOWCASE_LAYERS,
  RICO_SHOWCASE_REFERENCE_URL,
  RicoShowcaseCustomCopy,
  RicoShowcaseLayerFlags,
  getActiveRicoShowcaseAct,
} from './engine/ricoShowcaseTimeline';
import {
  AtcSignsCustomCopy,
  AtcSignsLayerFlags,
  DEFAULT_ATC_SIGNS_COPY,
  DEFAULT_ATC_SIGNS_LAYERS,
  getActiveAtcSignsAct,
} from './engine/atcSignsTimeline';
import {
  DEFAULT_EFS_XTREME_COPY,
  DEFAULT_EFS_XTREME_LAYERS,
  EFS_XTREME_REFERENCE_URL,
  EfsXtremeCustomCopy,
  EfsXtremeLayerFlags,
  getActiveEfsXtremeAct,
} from './engine/efsXtremeTimeline';
import {
  AOR_LOGO_REFERENCE_URL,
  AorLogoCustomCopy,
  AorLogoLayerFlags,
  DEFAULT_AOR_LOGO_COPY,
  DEFAULT_AOR_LOGO_LAYERS,
  getActiveAorLogoAct,
} from './engine/aorLogoTimeline';
import {
  DEFAULT_METAL_CARDS_COPY,
  DEFAULT_METAL_CARDS_LAYERS,
  METAL_CARDS_AUDIO_OFFSET,
  METAL_CARDS_AUDIO_URL,
  MetalCardsCustomCopy,
  MetalCardsImages,
  MetalCardsLayerFlags,
  MetalCardsSlotKey,
  MetalCardsUrls,
  getActiveMetalCardsAct,
} from './engine/metalCardsTimeline';
import {
  DEFAULT_VARIANT_WHEEL_COPY,
  DEFAULT_VARIANT_WHEEL_LAYERS,
  VARIANT_WHEEL_REFERENCE_URL,
  VariantWheelCustomCopy,
  VariantWheelImages,
  VariantWheelLayerFlags,
  VariantWheelSlotKey,
  VariantWheelUrls,
  getActiveVariantWheelAct,
} from './engine/variantWheelTimeline';
import {
  DEFAULT_FUEL_COVERT_COPY,
  DEFAULT_FUEL_COVERT_LAYERS,
  FUEL_COVERT_AUDIO_URL,
  FuelCovertCustomCopy,
  FuelCovertImages,
  FuelCovertLayerFlags,
  FuelCovertSlotKey,
  FuelCovertUrls,
  getActiveFuelCovertAct,
} from './engine/fuelCovertTimeline';
import {
  ALINE_DESTINY_AUDIO_URL,
  AlineDestinyCustomCopy,
  AlineDestinyImages,
  AlineDestinyLayerFlags,
  AlineDestinySlotKey,
  AlineDestinyUrls,
  DEFAULT_ALINE_DESTINY_COPY,
  DEFAULT_ALINE_DESTINY_LAYERS,
  getActiveAlineDestinyAct,
} from './engine/alineDestinyTimeline';
import {
  DEFAULT_ORBITAL_COLLAPSE_COPY,
  DEFAULT_ORBITAL_COLLAPSE_LAYERS,
  ORBITAL_COLLAPSE_REFERENCE_URL,
  OrbitalCollapseCustomCopy,
  OrbitalCollapseLayerFlags,
  getActiveOrbitalCollapseAct,
} from './engine/orbitalCollapseTimeline';
import {
  DEFAULT_HELLA_ANTARES_COPY,
  DEFAULT_HELLA_ANTARES_LAYERS,
  HELLA_ANTARES_ASSET_PATHS,
  HellaAntaresCustomCopy,
  HellaAntaresImages,
  HellaAntaresLayerFlags,
  getActiveHellaAntaresAct,
} from './engine/hellaAntaresTimeline';
import {
  DEFAULT_STICKMAN_WALK_COPY,
  DEFAULT_STICKMAN_WALK_LAYERS,
  StickmanWalkCustomCopy,
  StickmanWalkLayerFlags,
  getActiveStickmanWalkAct,
} from './engine/stickmanWalkTimeline';
import {
  DEFAULT_SA_BRIEFING_COPY,
  DEFAULT_SA_BRIEFING_LAYERS,
  SaBriefingCustomCopy,
  SaBriefingLayerFlags,
  getActiveSaBriefingAct,
} from './engine/saBriefingTimeline';
import {
  DEFAULT_HELLO_FLIP_COPY,
  DEFAULT_HELLO_FLIP_LAYERS,
  HelloFlipCustomCopy,
  HelloFlipLayerFlags,
  getActiveHelloFlipAct,
} from './engine/helloFlipTimeline';
import {
  ComingStretchCustomCopy,
  ComingStretchLayerFlags,
  DEFAULT_COMING_STRETCH_COPY,
  DEFAULT_COMING_STRETCH_LAYERS,
  getActiveComingStretchAct,
} from './engine/comingStretchTimeline';
import {
  ComingRibbonsCustomCopy,
  ComingRibbonsLayerFlags,
  DEFAULT_COMING_RIBBONS_COPY,
  DEFAULT_COMING_RIBBONS_LAYERS,
  getActiveComingRibbonsAct,
} from './engine/comingRibbonsTimeline';
import {
  DEFAULT_MAXXIS_RIBBON_COPY,
  DEFAULT_MAXXIS_RIBBON_LAYERS,
  MaxxisRibbonCustomCopy,
  MaxxisRibbonLayerFlags,
  getActiveMaxxisRibbonAct,
} from './engine/maxxisRibbonTimeline';
import {
  DEFAULT_ROYAL_MILE_COPY,
  DEFAULT_ROYAL_MILE_LAYERS,
  RoyalMileCustomCopy,
  RoyalMileCustomUrls,
  RoyalMileLayerFlags,
  RoyalMileSlotKey,
  getActiveRoyalMileAct,
} from './engine/royalMileTimeline';
import {
  DEFAULT_ROYAL_SPEC_COPY,
  DEFAULT_ROYAL_SPEC_LAYERS,
  RoyalSpecCustomCopy,
  RoyalSpecCustomUrls,
  RoyalSpecImages,
  RoyalSpecLayerFlags,
  getActiveRoyalSpecAct,
} from './engine/royalSpecTimeline';
import {
  DEFAULT_FIT15_COPY,
  DEFAULT_FIT15_LAYERS,
  FitOneFiveCustomCopy,
  FitOneFiveLayerFlags,
  getActiveFit15Act,
} from './engine/fitOneFiveTimeline';
import { getProjectById, ProjectId, STUDIO_LIBRARY } from './engine/projects';
import {
  BOESMAN_DEFAULT_FOLDER_URL,
  LoadedDrivePhoto,
  fetchDriveFolderPhotos,
  getCachedDriveToken,
  initDriveAuth,
  signInWithGoogleForDrive,
  signOutGoogleDrive,
} from './services/googleDriveBoesman';

type StudioTab = 'recreation' | 'compare' | 'mix-match';
type AudioSource = 'synth' | 'original' | 'muted';

export default function App() {
  // Default to Project 49 ("Fit One Five: Nashville Kinetic Opener", 16.00s 16:9)
  const [projectId, setProjectId] = useState<ProjectId>('fit-one-five-kinetic');
  const [activeTab, setActiveTab] = useState<StudioTab>('recreation');
  const [aspectMode, setAspectMode] = useState<AspectMode>('16:9');
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState<number>(1);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [audioSource, setAudioSource] = useState<AudioSource>('muted');
  const [exportModalOpen, setExportModalOpen] = useState(false);

  // Per-project layer & typography state (preserved independently when switching projects!)
  const [aestheticLayers, setAestheticLayers] = useState<LayerFlags>(DEFAULT_LAYER_FLAGS);
  const [aestheticCopy, setAestheticCopy] = useState<CustomCopy>(DEFAULT_COPY);
  const [googleLayers, setGoogleLayers] = useState<GoogleLayerFlags>(DEFAULT_GOOGLE_LAYERS);
  const [googleCopy, setGoogleCopy] = useState<GoogleCustomCopy>(DEFAULT_GOOGLE_COPY);
  const [stompLayers, setStompLayers] = useState<StompLayerFlags>(DEFAULT_STOMP_LAYERS);
  const [stompCopy, setStompCopy] = useState<StompCustomCopy>(DEFAULT_STOMP_COPY);
  const [offroadLayers, setOffroadLayers] = useState<OffroadLayerFlags>(DEFAULT_OFFROAD_LAYERS);
  const [offroadCopy, setOffroadCopy] = useState<OffroadCustomCopy>(DEFAULT_OFFROAD_COPY);
  const [offroadPhotos, setOffroadPhotos] = useState<OffroadCustomPhotos>([
    null,
    null,
    null,
    null,
    null,
    null,
  ]);
  const [offroadPhotoUrls, setOffroadPhotoUrls] = useState<OffroadPhotoUrls>([
    null,
    null,
    null,
    null,
    null,
    null,
  ]);
  const [skyLayers, setSkyLayers] = useState<SkyLayerFlags>(DEFAULT_SKY_LAYERS);
  const [skyCopy, setSkyCopy] = useState<SkyCustomCopy>(DEFAULT_SKY_COPY);
  const [autoLayers, setAutoLayers] = useState<AutoLayerFlags>(DEFAULT_AUTO_LAYERS);
  const [autoCopy, setAutoCopy] = useState<AutoCustomCopy>(DEFAULT_AUTO_COPY);
  const [minimalLayers, setMinimalLayers] = useState<MinimalLayerFlags>(DEFAULT_MINIMAL_LAYERS);
  const [minimalCopy, setMinimalCopy] = useState<MinimalCustomCopy>(DEFAULT_MINIMAL_COPY);
  const [havolineLayers, setHavolineLayers] = useState<HavolineLayerFlags>(DEFAULT_HAVOLINE_LAYERS);
  const [havolineCopy, setHavolineCopy] = useState<HavolineCustomCopy>(DEFAULT_HAVOLINE_COPY);
  const [havolineBottleImg, setHavolineBottleImg] = useState<HTMLImageElement | null>(null);
  const [havolineBottleUrl, setHavolineBottleUrl] = useState<string | null>(null);
  const [dodgeLayers, setDodgeLayers] = useState<DodgeLayerFlags>(DEFAULT_DODGE_LAYERS);
  const [dodgeCopy, setDodgeCopy] = useState<DodgeCustomCopy>(DEFAULT_DODGE_COPY);
  const [dodgeHeroImg, setDodgeHeroImg] = useState<HTMLImageElement | null>(null);
  const [dodgeHeroUrl, setDodgeHeroUrl] = useState<string | null>(null);
  const [dodgeProfileImg, setDodgeProfileImg] = useState<HTMLImageElement | null>(null);
  const [dodgeProfileUrl, setDodgeProfileUrl] = useState<string | null>(null);
  // Projects 10–12: Winch-In 3-Ad Campaign
  const [winchinAd1Layers, setWinchInAd1Layers] = useState<WinchInAd1LayerFlags>(DEFAULT_WINCHIN_AD1_LAYERS);
  const [winchinAd1Copy, setWinchInAd1Copy] = useState<WinchInAd1Copy>(DEFAULT_WINCHIN_AD1_COPY);
  const [winchinAd1Img, setWinchInAd1Img] = useState<HTMLImageElement | null>(null);
  const [winchinAd1ImgUrl, setWinchInAd1ImgUrl] = useState<string | null>(null);
  const [winchinAd2Layers, setWinchInAd2Layers] = useState<WinchInAd2LayerFlags>(DEFAULT_WINCHIN_AD2_LAYERS);
  const [winchinAd2Copy, setWinchInAd2Copy] = useState<WinchInAd2Copy>(DEFAULT_WINCHIN_AD2_COPY);
  const [winchinAd2Img, setWinchInAd2Img] = useState<HTMLImageElement | null>(null);
  const [winchinAd2ImgUrl, setWinchInAd2ImgUrl] = useState<string | null>(null);
  const [winchinAd3Layers, setWinchInAd3Layers] = useState<WinchInAd3LayerFlags>(DEFAULT_WINCHIN_AD3_LAYERS);
  const [winchinAd3Copy, setWinchInAd3Copy] = useState<WinchInAd3Copy>(DEFAULT_WINCHIN_AD3_COPY);
  const [winchinAd3OverlandImg, setWinchInAd3OverlandImg] = useState<HTMLImageElement | null>(null);
  const [winchinAd3OverlandUrl, setWinchInAd3OverlandUrl] = useState<string | null>(null);
  const [winchinAd3BakkieImg, setWinchInAd3BakkieImg] = useState<HTMLImageElement | null>(null);
  const [winchinAd3BakkieUrl, setWinchInAd3BakkieUrl] = useState<string | null>(null);
  // Project 13: Winch-In Bumper Turntable (Oxygo Concept)
  const [turntableLayers, setTurntableLayers] = useState<TurntableLayerFlags>(DEFAULT_TURNTABLE_LAYERS);
  const [turntableCopy, setTurntableCopy] = useState<TurntableCustomCopy>(DEFAULT_TURNTABLE_COPY);
  const [turntablePhotos, setTurntablePhotos] = useState<TurntablePhotos>([null, null, null, null]);
  const [turntablePhotoUrls, setTurntablePhotoUrls] = useState<TurntablePhotoUrls>([null, null, null, null]);
  // Project 14: Winch-In Runva 13000LBS (Aesthetic Therapy + Real PNG Kit Cycle)
  const [runva13kLayers, setRunva13kLayers] = useState<Runva13kLayerFlags>(DEFAULT_RUNVA13K_LAYERS);
  const [runva13kCopy, setRunva13kCopy] = useState<Runva13kCustomCopy>(DEFAULT_RUNVA13K_COPY);
  const [runva13kPhotos, setRunva13kPhotos] = useState<Runva13kCustomPhotos>([
    null,
    null,
    null,
    null,
    null,
  ]);
  const [runva13kPhotoUrls, setRunva13kPhotoUrls] = useState<Runva13kPhotoUrls>([
    null,
    null,
    null,
    null,
    null,
  ]);
  // Project 15: Runva Kinetic Logo Reveal (WEAVE + ARDV Synthesis)
  const [runvaLogoLayers, setRunvaLogoLayers] = useState<RunvaLogoLayerFlags>(
    DEFAULT_RUNVA_LOGO_LAYERS
  );
  const [runvaLogoCopy, setRunvaLogoCopy] = useState<RunvaLogoCustomCopy>(
    DEFAULT_RUNVA_LOGO_COPY
  );
  // Project 16: Wagtail Multiscreen Opener (Original Trio Reverse-Engineered Recreation)
  const [wagtailLayers, setWagtailLayers] = useState<WagtailLayerFlags>(DEFAULT_WAGTAIL_LAYERS);
  const [wagtailCopy, setWagtailCopy] = useState<WagtailCustomCopy>(DEFAULT_WAGTAIL_COPY);
  // Project 17: Boesman LC79: Full House Build (Wagtail Engine + Google Drive Photos)
  const [boesmanWagtailLayers, setBoesmanWagtailLayers] =
    useState<WagtailLayerFlags>(DEFAULT_WAGTAIL_LAYERS);
  const [boesmanWagtailCopy, setBoesmanWagtailCopy] =
    useState<WagtailCustomCopy>(BOESMAN_WAGTAIL_COPY);
  const [wagtailPreset, setWagtailPreset] = useState<WagtailPresetId>('boesman');
  const [driveUserEmail, setDriveUserEmail] = useState<string | null>(null);
  const [driveFolderInput, setDriveFolderInput] = useState<string>(BOESMAN_DEFAULT_FOLDER_URL);
  const [driveLoading, setDriveLoading] = useState(false);
  const [driveProgress, setDriveProgress] = useState<{ loaded: number; total: number } | null>(null);
  const [driveError, setDriveError] = useState<string | null>(null);
  const [isDraggingPhotos, setIsDraggingPhotos] = useState(false);
  const [customAudioUrl, setCustomAudioUrl] = useState<string | null>(null);
  const [customAudioName, setCustomAudioName] = useState<string | null>(null);
  const customAudioUrlRef = useRef<string | null>(null);
  const realAudioRef = useRef<HTMLAudioElement | null>(null);
  const activeRealTrackOffset =
    !customAudioUrl && projectId === 'metal-cards-3d' ? METAL_CARDS_AUDIO_OFFSET : 0;
  const [wagtailDrivePhotos, setWagtailDrivePhotos] = useState<LoadedDrivePhoto[]>([]);
  const wagtailDrivePhotosRef = useRef<LoadedDrivePhoto[]>([]);
  // Project 18: Illuzion × Zephyrtone: Resistance
  const [resistanceLayers, setResistanceLayers] = useState<ResistanceLayerFlags>(
    DEFAULT_RESISTANCE_LAYERS
  );
  const [resistanceCopy, setResistanceCopy] = useState<ResistanceCustomCopy>(
    DEFAULT_RESISTANCE_COPY
  );
  const [resistancePhotos, setResistancePhotos] = useState<LoadedDrivePhoto[]>([]);
  const resistancePhotosRef = useRef<LoadedDrivePhoto[]>([]);

  // Project 19: Boesman LC79 × Resistance
  const [boesmanResistanceLayers, setBoesmanResistanceLayers] = useState<ResistanceLayerFlags>(
    DEFAULT_RESISTANCE_LAYERS
  );
  const [boesmanResistanceCopy, setBoesmanResistanceCopy] = useState<ResistanceCustomCopy>(
    BOESMAN_RESISTANCE_COPY
  );
  const [boesmanResistancePhotos, setBoesmanResistancePhotos] = useState<LoadedDrivePhoto[]>([]);
  const boesmanResistancePhotosRef = useRef<LoadedDrivePhoto[]>([]);

  // Projects 20–22: Krugersdorp Painting — Roof Painting Suite
  const [kdpLayers, setKdpLayers] = useState<KdpLayerFlags>(DEFAULT_KDP_LAYERS);
  const [kdpCopy, setKdpCopy] = useState<KdpCustomCopy>(DEFAULT_KDP_COPY);
  const [kdpNuptseLayers, setKdpNuptseLayers] =
    useState<KdpNuptseLayerFlags>(DEFAULT_KDP_NUPTSE_LAYERS);
  const [kdpNuptseCopy, setKdpNuptseCopy] = useState<KdpNuptseCustomCopy>(DEFAULT_KDP_NUPTSE_COPY);
  const [kdpArrowsLayers, setKdpArrowsLayers] =
    useState<KdpArrowsLayerFlags>(DEFAULT_KDP_ARROWS_LAYERS);
  const [kdpArrowsCopy, setKdpArrowsCopy] = useState<KdpArrowsCustomCopy>(DEFAULT_KDP_ARROWS_COPY);
  const [kdpPhotos, setKdpPhotos] = useState<LoadedDrivePhoto[]>([]);
  const kdpPhotosRef = useRef<LoadedDrivePhoto[]>([]);

  // Project 23: Coca-Cola Zero Sugar Zero Caffeine (15s Original Evening Spot)
  const [cokeZeroLayers, setCokeZeroLayers] =
    useState<CokeZeroLayerFlags>(DEFAULT_COKE_ZERO_LAYERS);
  const [cokeZeroCopy, setCokeZeroCopy] = useState<CokeZeroCustomCopy>(DEFAULT_COKE_ZERO_COPY);

  // Project 24: SoftwareWOW! Ordinary Design Reel (26.73s 1:1 Recreation)
  const [softwareWowLayers, setSoftwareWowLayers] = useState<SoftwareWowLayerFlags>(
    DEFAULT_SOFTWAREWOW_LAYERS
  );
  const [softwareWowCopy, setSoftwareWowCopy] = useState<SoftwareWowCustomCopy>(
    DEFAULT_SOFTWAREWOW_COPY
  );
  const [softwareWowPhotos, setSoftwareWowPhotos] = useState<LoadedDrivePhoto[]>([]);
  const softwareWowPhotosRef = useRef<LoadedDrivePhoto[]>([]);

  // Project 25: Cambridge Audio Modular Hi-Fi Carousel (16.50s 1:1 Recreation)
  const [cambridgeAudioLayers, setCambridgeAudioLayers] = useState<CambridgeAudioLayerFlags>(
    DEFAULT_CAMBRIDGE_AUDIO_LAYERS
  );
  const [cambridgeAudioCopy, setCambridgeAudioCopy] = useState<CambridgeAudioCustomCopy>(
    DEFAULT_CAMBRIDGE_AUDIO_COPY
  );
  const [cambridgeAudioPhotos, setCambridgeAudioPhotos] = useState<LoadedDrivePhoto[]>([]);
  const cambridgeAudioPhotosRef = useRef<LoadedDrivePhoto[]>([]);

  // Project 26: Editorial Vertical Accordion Index (18.00s 1:1 Recreation)
  const [verticalIndexLayers, setVerticalIndexLayers] = useState<VerticalIndexLayerFlags>(
    DEFAULT_VERTICAL_INDEX_LAYERS
  );
  const [verticalIndexCopy, setVerticalIndexCopy] = useState<VerticalIndexCustomCopy>(
    DEFAULT_VERTICAL_INDEX_COPY
  );
  const [verticalIndexPhotos, setVerticalIndexPhotos] = useState<LoadedDrivePhoto[]>([]);
  const verticalIndexPhotosRef = useRef<LoadedDrivePhoto[]>([]);

  // Project 27: General Condition Spatial Exhibition Reel (10.00s 1:1 Recreation)
  const [generalConditionLayers, setGeneralConditionLayers] = useState<GeneralConditionLayerFlags>(
    DEFAULT_GENERAL_CONDITION_LAYERS
  );
  const [generalConditionCopy, setGeneralConditionCopy] = useState<GeneralConditionCustomCopy>(
    DEFAULT_GENERAL_CONDITION_COPY
  );
  const [generalConditionPhotos, setGeneralConditionPhotos] = useState<LoadedDrivePhoto[]>([]);
  const generalConditionPhotosRef = useRef<LoadedDrivePhoto[]>([]);

  // Project 28: Krugersdorp Painting — We Clean, We Seal, We Paint (Fluid 26.20s 9:16)
  const [kdpCleanSealLayers, setKdpCleanSealLayers] = useState<KdpCleanSealLayerFlags>(
    DEFAULT_KDP_CLEAN_SEAL_LAYERS
  );
  const [kdpCleanSealCopy, setKdpCleanSealCopy] = useState<KdpCleanSealCopy>(
    DEFAULT_KDP_CLEAN_SEAL_COPY
  );

  // Project 29: Power of Light: Chromatic Slit & Orb (20.00s 1:1 Square Recreation)
  const [powerOfLightLayers, setPowerOfLightLayers] = useState<PowerOfLightLayerFlags>(
    DEFAULT_POWER_OF_LIGHT_LAYERS
  );
  const [powerOfLightCopy, setPowerOfLightCopy] = useState<PowerOfLightCustomCopy>(
    DEFAULT_POWER_OF_LIGHT_COPY
  );

  // Project 30: Any Case / Any Need: 3D Obsidian Ring (4.82s Seamless 9:16 Loop)
  const [anyCaseLayers, setAnyCaseLayers] = useState<AnyCaseLayerFlags>(
    DEFAULT_ANY_CASE_LAYERS
  );
  const [anyCaseCopy, setAnyCaseCopy] = useState<AnyCaseCustomCopy>(
    DEFAULT_ANY_CASE_COPY
  );

  // Project 31: Rico® Showcase 08: Swiss Portfolio Grid (10.00s Seamless 4:5 Loop)
  const [ricoShowcaseLayers, setRicoShowcaseLayers] = useState<RicoShowcaseLayerFlags>(
    DEFAULT_RICO_SHOWCASE_LAYERS
  );
  const [ricoShowcaseCopy, setRicoShowcaseCopy] = useState<RicoShowcaseCustomCopy>(
    DEFAULT_RICO_SHOWCASE_COPY
  );
  const [ricoShowcasePhotos, setRicoShowcasePhotos] = useState<LoadedDrivePhoto[]>([]);
  const ricoShowcasePhotosRef = useRef<LoadedDrivePhoto[]>([]);

  // Project 32: Alberton Tyre Clinic — 6 Signs To Visit Us (15.00s 4:5 Swiss Grid)
  const [atcSignsLayers, setAtcSignsLayers] = useState<AtcSignsLayerFlags>(
    DEFAULT_ATC_SIGNS_LAYERS
  );
  const [atcSignsCopy, setAtcSignsCopy] = useState<AtcSignsCustomCopy>(
    DEFAULT_ATC_SIGNS_COPY
  );
  const [atcSignsPhotos, setAtcSignsPhotos] = useState<LoadedDrivePhoto[]>([]);
  const atcSignsPhotosRef = useRef<LoadedDrivePhoto[]>([]);

  // Project 33: EFS X-Treme — Obsidian Studio Shock Reveal (11.23s 9:16 Dark Studio)
  const [efsXtremeLayers, setEfsXtremeLayers] = useState<EfsXtremeLayerFlags>(
    DEFAULT_EFS_XTREME_LAYERS
  );
  const [efsXtremeCopy, setEfsXtremeCopy] = useState<EfsXtremeCustomCopy>(
    DEFAULT_EFS_XTREME_COPY
  );
  const [efsXtremeShockImg, setEfsXtremeShockImg] = useState<HTMLImageElement | null>(null);
  const [efsXtremeShockUrl, setEfsXtremeShockUrl] = useState<string | null>(null);

  // Project 34: Absolute Offroad (AOR) — Kinetic Monogram Reveal (5.07s 9:16 Minimalist Loop)
  const [aorLogoLayers, setAorLogoLayers] = useState<AorLogoLayerFlags>(
    DEFAULT_AOR_LOGO_LAYERS
  );
  const [aorLogoCopy, setAorLogoCopy] = useState<AorLogoCustomCopy>(
    DEFAULT_AOR_LOGO_COPY
  );
  const [aorLogoCustomImg, setAorLogoCustomImg] = useState<HTMLImageElement | null>(null);
  const [aorLogoCustomUrl, setAorLogoCustomUrl] = useState<string | null>(null);
  // Project 35: 3D Metallic Bank Cards Showcase (6 Front/Back JPEG slots)
  const [metalCardsLayers, setMetalCardsLayers] = useState<MetalCardsLayerFlags>(
    DEFAULT_METAL_CARDS_LAYERS
  );
  const [metalCardsCopy, setMetalCardsCopy] = useState<MetalCardsCustomCopy>(
    DEFAULT_METAL_CARDS_COPY
  );
  const [metalCardsImages, setMetalCardsImages] = useState<MetalCardsImages>({});
  const [metalCardsUrls, setMetalCardsUrls] = useState<MetalCardsUrls>({});
  // Project 36: Variant HKN // 3P — 3D Forged Wheel Commercial (4 Custom Mag Image slots)
  const [variantWheelLayers, setVariantWheelLayers] = useState<VariantWheelLayerFlags>(
    DEFAULT_VARIANT_WHEEL_LAYERS
  );
  const [variantWheelCopy, setVariantWheelCopy] = useState<VariantWheelCustomCopy>(
    DEFAULT_VARIANT_WHEEL_COPY
  );
  const [variantWheelImages, setVariantWheelImages] = useState<VariantWheelImages>({});
  const [variantWheelUrls, setVariantWheelUrls] = useState<VariantWheelUrls>({});
  // Project 37: Fuel Off-Road COVERT D694 — Real-Photo Editorial Mag Drop (2 real mag photo slots)
  const [fuelCovertLayers, setFuelCovertLayers] = useState<FuelCovertLayerFlags>(
    DEFAULT_FUEL_COVERT_LAYERS
  );
  const [fuelCovertCopy, setFuelCovertCopy] = useState<FuelCovertCustomCopy>(
    DEFAULT_FUEL_COVERT_COPY
  );
  const [fuelCovertImages, setFuelCovertImages] = useState<FuelCovertImages>({});
  const [fuelCovertUrls, setFuelCovertUrls] = useState<FuelCovertUrls>({});
  // Project 38: Team A-Line DESTINY (BKMF) — Intro + 3 Main Scenes (Ink · Alloy · Street)
  const [alineDestinyLayers, setAlineDestinyLayers] = useState<AlineDestinyLayerFlags>(
    DEFAULT_ALINE_DESTINY_LAYERS
  );
  const [alineDestinyCopy, setAlineDestinyCopy] = useState<AlineDestinyCustomCopy>(
    DEFAULT_ALINE_DESTINY_COPY
  );
  const [alineDestinyImages, setAlineDestinyImages] = useState<AlineDestinyImages>({});
  const [alineDestinyUrls, setAlineDestinyUrls] = useState<AlineDestinyUrls>({});
  // Project 39: Orbital Collapse — Exact 8.67s Gravity Supernova Seamless Loop
  const [orbitalCollapseLayers, setOrbitalCollapseLayers] = useState<OrbitalCollapseLayerFlags>(
    DEFAULT_ORBITAL_COLLAPSE_LAYERS
  );
  const [orbitalCollapseCopy, setOrbitalCollapseCopy] = useState<OrbitalCollapseCustomCopy>(
    DEFAULT_ORBITAL_COLLAPSE_COPY
  );
  // Project 40: HELLA Antares 9-Inch LED Spotlight — Intro + 3 Main Scenes
  const [hellaAntaresLayers, setHellaAntaresLayers] = useState<HellaAntaresLayerFlags>(
    DEFAULT_HELLA_ANTARES_LAYERS
  );
  const [hellaAntaresCopy, setHellaAntaresCopy] = useState<HellaAntaresCustomCopy>(
    DEFAULT_HELLA_ANTARES_COPY
  );
  const [hellaAntaresImages, setHellaAntaresImages] = useState<HellaAntaresImages>({});

  useEffect(() => {
    let cancelled = false;
    const keys = Object.keys(HELLA_ANTARES_ASSET_PATHS) as Array<
      keyof typeof HELLA_ANTARES_ASSET_PATHS
    >;
    keys.forEach((key) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (!cancelled) {
          setHellaAntaresImages((prev) => ({ ...prev, [key]: img }));
        }
      };
      img.src = HELLA_ANTARES_ASSET_PATHS[key];
    });
    return () => {
      cancelled = true;
    };
  }, []);
  // Project 41: Hand-Drawn Stickman 5-Pose Walk Cycle (1:1 Forensic Reverse-Engineered Loop)
  const [stickmanWalkLayers, setStickmanWalkLayers] = useState<StickmanWalkLayerFlags>(
    DEFAULT_STICKMAN_WALK_LAYERS
  );
  const [stickmanWalkCopy, setStickmanWalkCopy] = useState<StickmanWalkCustomCopy>(
    DEFAULT_STICKMAN_WALK_COPY
  );
  // Project 42: SA Daily Briefing — 10s Interactive Stickman News Prototype
  const [saBriefingLayers, setSaBriefingLayers] = useState<SaBriefingLayerFlags>(
    DEFAULT_SA_BRIEFING_LAYERS
  );
  const [saBriefingCopy, setSaBriefingCopy] = useState<SaBriefingCustomCopy>(
    DEFAULT_SA_BRIEFING_COPY
  );
  // Project 43: 3D Kinetic Type — Flipping HELLO Prism Stack
  const [helloFlipLayers, setHelloFlipLayers] = useState<HelloFlipLayerFlags>(
    DEFAULT_HELLO_FLIP_LAYERS
  );
  const [helloFlipCopy, setHelloFlipCopy] = useState<HelloFlipCustomCopy>(
    DEFAULT_HELLO_FLIP_COPY
  );
  // Project 44: Variable Kinetic Type — Elastic COMING SOON Stretch
  const [comingStretchLayers, setComingStretchLayers] = useState<ComingStretchLayerFlags>(
    DEFAULT_COMING_STRETCH_LAYERS
  );
  const [comingStretchCopy, setComingStretchCopy] = useState<ComingStretchCustomCopy>(
    DEFAULT_COMING_STRETCH_COPY
  );
  // Project 45: 3D Kinetic Ribbons — Intersecting Tilted COMING SOON Rings
  const [comingRibbonsLayers, setComingRibbonsLayers] = useState<ComingRibbonsLayerFlags>(
    DEFAULT_COMING_RIBBONS_LAYERS
  );
  const [comingRibbonsCopy, setComingRibbonsCopy] = useState<ComingRibbonsCustomCopy>(
    DEFAULT_COMING_RIBBONS_COPY
  );
  // Project 46: Maxxis RAZR AT811 — 3D Through-Tyre Single Interlocked Ribbon
  const [maxxisRibbonLayers, setMaxxisRibbonLayers] = useState<MaxxisRibbonLayerFlags>(
    DEFAULT_MAXXIS_RIBBON_LAYERS
  );
  const [maxxisRibbonCopy, setMaxxisRibbonCopy] = useState<MaxxisRibbonCustomCopy>(
    DEFAULT_MAXXIS_RIBBON_COPY
  );
  // Project 47: Royal Black Royal Mile — 15s Editorial Kinetic Commercial + 3 Swappable Product Plates
  const [royalMileLayers, setRoyalMileLayers] = useState<RoyalMileLayerFlags>(
    DEFAULT_ROYAL_MILE_LAYERS
  );
  const [royalMileCopy, setRoyalMileCopy] = useState<RoyalMileCustomCopy>(
    DEFAULT_ROYAL_MILE_COPY
  );
  const [royalMileUrls, setRoyalMileUrls] = useState<RoyalMileCustomUrls>({});
  const [royalMileImages, setRoyalMileImages] = useState<
    Partial<Record<RoyalMileSlotKey, HTMLImageElement>>
  >({});
  // Project 48: Royal Black Royal Mile — 10s Technical Spec Reel (3 Hollow PNG Cutouts)
  const [royalSpecLayers, setRoyalSpecLayers] = useState<RoyalSpecLayerFlags>(
    DEFAULT_ROYAL_SPEC_LAYERS
  );
  const [royalSpecCopy, setRoyalSpecCopy] = useState<RoyalSpecCustomCopy>(
    DEFAULT_ROYAL_SPEC_COPY
  );
  const [royalSpecUrls, setRoyalSpecUrls] = useState<RoyalSpecCustomUrls>({});
  const [royalSpecImages, setRoyalSpecImages] = useState<RoyalSpecImages>({});
  // Project 49: Fit One Five Nashville — 16s 16:9 Kinetic Typography Opener
  const [fit15Layers, setFit15Layers] = useState<FitOneFiveLayerFlags>(DEFAULT_FIT15_LAYERS);
  const [fit15Copy, setFit15Copy] = useState<FitOneFiveCustomCopy>(DEFAULT_FIT15_COPY);

  const replaceResistancePhotos = useCallback((nextPhotos: LoadedDrivePhoto[]) => {
    setResistancePhotos((prev) => {
      for (const old of prev) {
        if (!nextPhotos.some((n) => n.objectUrl === old.objectUrl)) {
          URL.revokeObjectURL(old.objectUrl);
        }
      }
      resistancePhotosRef.current = nextPhotos;
      return nextPhotos;
    });
  }, []);

  const replaceBoesmanResistancePhotos = useCallback((nextPhotos: LoadedDrivePhoto[]) => {
    setBoesmanResistancePhotos((prev) => {
      for (const old of prev) {
        if (!nextPhotos.some((n) => n.objectUrl === old.objectUrl)) {
          URL.revokeObjectURL(old.objectUrl);
        }
      }
      boesmanResistancePhotosRef.current = nextPhotos;
      return nextPhotos;
    });
  }, []);

  const replaceKdpPhotos = useCallback((nextPhotos: LoadedDrivePhoto[]) => {
    setKdpPhotos((prev) => {
      for (const old of prev) {
        if (!nextPhotos.some((n) => n.objectUrl === old.objectUrl)) {
          URL.revokeObjectURL(old.objectUrl);
        }
      }
      kdpPhotosRef.current = nextPhotos;
      return nextPhotos;
    });
  }, []);

  const replaceSoftwareWowPhotos = useCallback((nextPhotos: LoadedDrivePhoto[]) => {
    setSoftwareWowPhotos((prev) => {
      for (const old of prev) {
        if (!nextPhotos.some((n) => n.objectUrl === old.objectUrl)) {
          URL.revokeObjectURL(old.objectUrl);
        }
      }
      softwareWowPhotosRef.current = nextPhotos;
      return nextPhotos;
    });
  }, []);

  const replaceCambridgeAudioPhotos = useCallback((nextPhotos: LoadedDrivePhoto[]) => {
    setCambridgeAudioPhotos((prev) => {
      for (const old of prev) {
        if (!nextPhotos.some((n) => n.objectUrl === old.objectUrl)) {
          URL.revokeObjectURL(old.objectUrl);
        }
      }
      cambridgeAudioPhotosRef.current = nextPhotos;
      return nextPhotos;
    });
  }, []);

  const replaceVerticalIndexPhotos = useCallback((nextPhotos: LoadedDrivePhoto[]) => {
    setVerticalIndexPhotos((prev) => {
      for (const old of prev) {
        if (!nextPhotos.some((n) => n.objectUrl === old.objectUrl)) {
          URL.revokeObjectURL(old.objectUrl);
        }
      }
      verticalIndexPhotosRef.current = nextPhotos;
      return nextPhotos;
    });
  }, []);

  const replaceGeneralConditionPhotos = useCallback((nextPhotos: LoadedDrivePhoto[]) => {
    setGeneralConditionPhotos((prev) => {
      for (const old of prev) {
        if (!nextPhotos.some((n) => n.objectUrl === old.objectUrl)) {
          URL.revokeObjectURL(old.objectUrl);
        }
      }
      generalConditionPhotosRef.current = nextPhotos;
      return nextPhotos;
    });
  }, []);

  const replaceRicoShowcasePhotos = useCallback((nextPhotos: LoadedDrivePhoto[]) => {
    setRicoShowcasePhotos((prev) => {
      for (const old of prev) {
        if (!nextPhotos.some((n) => n.objectUrl === old.objectUrl)) {
          URL.revokeObjectURL(old.objectUrl);
        }
      }
      ricoShowcasePhotosRef.current = nextPhotos;
      return nextPhotos;
    });
  }, []);

  const replaceAtcSignsPhotos = useCallback((nextPhotos: LoadedDrivePhoto[]) => {
    setAtcSignsPhotos((prev) => {
      for (const old of prev) {
        if (!nextPhotos.some((n) => n.objectUrl === old.objectUrl)) {
          URL.revokeObjectURL(old.objectUrl);
        }
      }
      atcSignsPhotosRef.current = nextPhotos;
      return nextPhotos;
    });
  }, []);

  const replaceWagtailPhotos = useCallback((nextPhotos: LoadedDrivePhoto[]) => {
    setWagtailDrivePhotos((prev) => {
      for (const old of prev) {
        if (!nextPhotos.some((n) => n.objectUrl === old.objectUrl)) {
          URL.revokeObjectURL(old.objectUrl);
        }
      }
      wagtailDrivePhotosRef.current = nextPhotos;
      return nextPhotos;
    });
  }, []);

  useEffect(() => {
    const unsub = initDriveAuth(
      (user) => {
        setDriveUserEmail(user.email || user.displayName || 'Connected');
      },
      () => {
        setDriveUserEmail(null);
      }
    );
    return () => {
      unsub();
      for (const item of wagtailDrivePhotosRef.current) {
        URL.revokeObjectURL(item.objectUrl);
      }
      for (const item of resistancePhotosRef.current) {
        URL.revokeObjectURL(item.objectUrl);
      }
      for (const item of boesmanResistancePhotosRef.current) {
        URL.revokeObjectURL(item.objectUrl);
      }
      for (const item of kdpPhotosRef.current) {
        URL.revokeObjectURL(item.objectUrl);
      }
      for (const item of softwareWowPhotosRef.current) {
        URL.revokeObjectURL(item.objectUrl);
      }
      for (const item of cambridgeAudioPhotosRef.current) {
        URL.revokeObjectURL(item.objectUrl);
      }
      for (const item of verticalIndexPhotosRef.current) {
        URL.revokeObjectURL(item.objectUrl);
      }
      for (const item of generalConditionPhotosRef.current) {
        URL.revokeObjectURL(item.objectUrl);
      }
      for (const item of ricoShowcasePhotosRef.current) {
        URL.revokeObjectURL(item.objectUrl);
      }
      for (const item of atcSignsPhotosRef.current) {
        URL.revokeObjectURL(item.objectUrl);
      }
      if (customAudioUrlRef.current) {
        URL.revokeObjectURL(customAudioUrlRef.current);
      }
    };
  }, []);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const aestheticSoundRef = useRef<MotionSoundEngine | null>(null);
  const googleSoundRef = useRef<GoogleSoundEngine | null>(null);
  const stompSoundRef = useRef<StompSoundEngine | null>(null);
  const offroadSoundRef = useRef<OffroadSoundEngine | null>(null);
  const skySoundRef = useRef<SkySoundEngine | null>(null);
  const autoSoundRef = useRef<AutoSoundEngine | null>(null);
  const minimalSoundRef = useRef<MinimalSoundEngine | null>(null);
  const havolineSoundRef = useRef<HavolineSoundEngine | null>(null);
  const dodgeSoundRef = useRef<DodgeSoundEngine | null>(null);
  const winchinAd1SoundRef = useRef<WinchInAd1SoundEngine | null>(null);
  const winchinAd2SoundRef = useRef<WinchInAd2SoundEngine | null>(null);
  const winchinAd3SoundRef = useRef<WinchInAd3SoundEngine | null>(null);
  const turntableSoundRef = useRef<TurntableSoundEngine | null>(null);
  const runva13kSoundRef = useRef<Runva13kSoundEngine | null>(null);
  const runvaLogoSoundRef = useRef<RunvaLogoSoundEngine | null>(null);
  const wagtailSoundRef = useRef<WagtailSoundEngine | null>(null);
  const boesmanSoundRef = useRef<BoesmanSoundEngine | null>(null);
  const resistanceSoundRef = useRef<ResistanceSoundEngine | null>(null);
  const kdpSoundRef = useRef<KdpSoundEngine | null>(null);
  const kdpNuptseSoundRef = useRef<KdpNuptseSoundEngine | null>(null);
  const kdpArrowsSoundRef = useRef<KdpArrowsSoundEngine | null>(null);
  const cokeZeroSoundRef = useRef<CokeZeroSoundEngine | null>(null);
  const softwareWowSoundRef = useRef<SoftwareWowSoundEngine | null>(null);
  const cambridgeAudioSoundRef = useRef<CambridgeAudioSoundEngine | null>(null);
  const verticalIndexSoundRef = useRef<VerticalIndexSoundEngine | null>(null);
  const generalConditionSoundRef = useRef<GeneralConditionSoundEngine | null>(null);
  const kdpCleanSealSoundRef = useRef<KdpCleanSealSoundEngine | null>(null);
  const powerOfLightSoundRef = useRef<PowerOfLightSoundEngine | null>(null);
  const anyCaseSoundRef = useRef<AnyCaseSoundEngine | null>(null);
  const ricoShowcaseSoundRef = useRef<RicoShowcaseSoundEngine | null>(null);
  const atcSignsSoundRef = useRef<AtcSignsSoundEngine | null>(null);
  const efsXtremeSoundRef = useRef<EfsXtremeSoundEngine | null>(null);
  const aorLogoSoundRef = useRef<AorLogoSoundEngine | null>(null);
  const metalCardsSoundRef = useRef<MetalCardsSoundEngine | null>(null);
  const variantWheelSoundRef = useRef<VariantWheelSoundEngine | null>(null);
  const fuelCovertSoundRef = useRef<FuelCovertSoundEngine | null>(null);
  const alineDestinySoundRef = useRef<AlineDestinySoundEngine | null>(null);
  const orbitalCollapseSoundRef = useRef<OrbitalCollapseSoundEngine | null>(null);
  const hellaAntaresSoundRef = useRef<HellaAntaresSoundEngine | null>(null);
  const stickmanWalkSoundRef = useRef<StickmanWalkSoundEngine | null>(null);
  const saBriefingSoundRef = useRef<SaBriefingSoundEngine | null>(null);
  const royalMileSoundRef = useRef<RoyalMileSoundEngine | null>(null);
  const royalSpecSoundRef = useRef<RoyalSpecSoundEngine | null>(null);
  const fit15SoundRef = useRef<FitOneFiveSoundEngine | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number | null>(null);
  const timeRef = useRef<number>(0);

  const project = useMemo(() => getProjectById(projectId), [projectId]);

  if (!aestheticSoundRef.current) aestheticSoundRef.current = new MotionSoundEngine();
  if (!googleSoundRef.current) googleSoundRef.current = new GoogleSoundEngine();
  if (!stompSoundRef.current) stompSoundRef.current = new StompSoundEngine();
  if (!offroadSoundRef.current) offroadSoundRef.current = new OffroadSoundEngine();
  if (!skySoundRef.current) skySoundRef.current = new SkySoundEngine();
  if (!autoSoundRef.current) autoSoundRef.current = new AutoSoundEngine();
  if (!minimalSoundRef.current) minimalSoundRef.current = new MinimalSoundEngine();
  if (!havolineSoundRef.current) havolineSoundRef.current = new HavolineSoundEngine();
  if (!dodgeSoundRef.current) dodgeSoundRef.current = new DodgeSoundEngine();
  if (!winchinAd1SoundRef.current) winchinAd1SoundRef.current = new WinchInAd1SoundEngine();
  if (!winchinAd2SoundRef.current) winchinAd2SoundRef.current = new WinchInAd2SoundEngine();
  if (!winchinAd3SoundRef.current) winchinAd3SoundRef.current = new WinchInAd3SoundEngine();
  if (!turntableSoundRef.current) turntableSoundRef.current = new TurntableSoundEngine();
  if (!runva13kSoundRef.current) runva13kSoundRef.current = new Runva13kSoundEngine();
  if (!runvaLogoSoundRef.current) runvaLogoSoundRef.current = new RunvaLogoSoundEngine();
  if (!wagtailSoundRef.current) wagtailSoundRef.current = new WagtailSoundEngine();
  if (!boesmanSoundRef.current) boesmanSoundRef.current = new BoesmanSoundEngine();
  if (!resistanceSoundRef.current) resistanceSoundRef.current = new ResistanceSoundEngine();
  if (!kdpSoundRef.current) kdpSoundRef.current = new KdpSoundEngine();
  if (!kdpNuptseSoundRef.current) kdpNuptseSoundRef.current = new KdpNuptseSoundEngine();
  if (!kdpArrowsSoundRef.current) kdpArrowsSoundRef.current = new KdpArrowsSoundEngine();
  if (!cokeZeroSoundRef.current) cokeZeroSoundRef.current = new CokeZeroSoundEngine();
  if (!softwareWowSoundRef.current) softwareWowSoundRef.current = new SoftwareWowSoundEngine();
  if (!cambridgeAudioSoundRef.current) {
    cambridgeAudioSoundRef.current = new CambridgeAudioSoundEngine();
  }
  if (!verticalIndexSoundRef.current) {
    verticalIndexSoundRef.current = new VerticalIndexSoundEngine();
  }
  if (!generalConditionSoundRef.current) {
    generalConditionSoundRef.current = new GeneralConditionSoundEngine();
  }
  if (!kdpCleanSealSoundRef.current) {
    kdpCleanSealSoundRef.current = new KdpCleanSealSoundEngine();
  }
  if (!powerOfLightSoundRef.current) {
    powerOfLightSoundRef.current = new PowerOfLightSoundEngine();
  }
  if (!anyCaseSoundRef.current) {
    anyCaseSoundRef.current = new AnyCaseSoundEngine();
  }
  if (!ricoShowcaseSoundRef.current) {
    ricoShowcaseSoundRef.current = new RicoShowcaseSoundEngine();
  }
  if (!atcSignsSoundRef.current) {
    atcSignsSoundRef.current = new AtcSignsSoundEngine();
  }
  if (!efsXtremeSoundRef.current) {
    efsXtremeSoundRef.current = new EfsXtremeSoundEngine();
  }
  if (!aorLogoSoundRef.current) {
    aorLogoSoundRef.current = new AorLogoSoundEngine();
  }
  if (!metalCardsSoundRef.current) {
    metalCardsSoundRef.current = new MetalCardsSoundEngine();
  }
  if (!variantWheelSoundRef.current) {
    variantWheelSoundRef.current = new VariantWheelSoundEngine();
  }
  if (!fuelCovertSoundRef.current) {
    fuelCovertSoundRef.current = new FuelCovertSoundEngine();
  }
  if (!alineDestinySoundRef.current) {
    alineDestinySoundRef.current = new AlineDestinySoundEngine();
  }
  if (!orbitalCollapseSoundRef.current) {
    orbitalCollapseSoundRef.current = new OrbitalCollapseSoundEngine();
  }
  if (!hellaAntaresSoundRef.current) {
    hellaAntaresSoundRef.current = new HellaAntaresSoundEngine();
  }
  if (!stickmanWalkSoundRef.current) {
    stickmanWalkSoundRef.current = new StickmanWalkSoundEngine();
  }
  if (!saBriefingSoundRef.current) {
    saBriefingSoundRef.current = new SaBriefingSoundEngine();
  }
  if (!royalMileSoundRef.current) {
    royalMileSoundRef.current = new RoyalMileSoundEngine();
  }
  if (!royalSpecSoundRef.current) {
    royalSpecSoundRef.current = new RoyalSpecSoundEngine();
  }
  if (!fit15SoundRef.current) {
    fit15SoundRef.current = new FitOneFiveSoundEngine();
  }

  // Sync synth mute states across all sound engines
  useEffect(() => {
    const playAesthetic = audioSource === 'synth' && projectId === 'aesthetic-therapy';
    const playGoogle = audioSource === 'synth' && projectId === 'made-by-google-ix';
    const playStomp = audioSource === 'synth' && projectId === 'dynamic-stomp-opener';
    const playOffroad = audioSource === 'synth' && projectId === 'absolute-offroad';
    const playSky = audioSource === 'synth' && projectId === 'skyscanner-motion';
    const playAuto = audioSource === 'synth' && projectId === 'autostore-flow';
    const playMinimal = audioSource === 'synth' && projectId === 'minimal-kinetic';
    const playHavoline = audioSource === 'synth' && projectId === 'havoline-promo';
    const playDodge = audioSource === 'synth' && projectId === 'dodge-charger';
    const playWinch1 = audioSource === 'synth' && projectId === 'winchin-bullbar';
    const playWinch2 = audioSource === 'synth' && projectId === 'winchin-runva';
    const playWinch3 = audioSource === 'synth' && projectId === 'winchin-overland';
    const playTurntable = audioSource === 'synth' && projectId === 'winchin-turntable';
    const playRunva13k = audioSource === 'synth' && projectId === 'winchin-runva-13000';
    const playRunvaLogo = audioSource === 'synth' && projectId === 'winchin-runva-logo';
    const playWagtail = audioSource === 'synth' && projectId === 'wagtail-opener';
    const playBoesman = audioSource === 'synth' && projectId === 'boesman-lc79-wagtail';
    const playResistance =
      audioSource === 'synth' &&
      (projectId === 'illuzion-resistance' || projectId === 'boesman-lc79-resistance');
    const playKdp = audioSource === 'synth' && projectId === 'krugersdorp-painters';
    const playKdpNuptse = audioSource === 'synth' && projectId === 'kdp-roof-nuptse';
    const playKdpArrows = audioSource === 'synth' && projectId === 'kdp-roof-arrows';
    const playCokeZero = audioSource === 'synth' && projectId === 'coca-cola-zero-caffeine';
    const playSoftwareWow = audioSource === 'synth' && projectId === 'softwarewow-reel';
    const playCambridgeAudio =
      audioSource === 'synth' && projectId === 'cambridge-audio-carousel';
    const playVerticalIndex =
      audioSource === 'synth' && projectId === 'vertical-accordion-index';
    const playGeneralCondition =
      audioSource === 'synth' && projectId === 'generalcondition-exhibition';
    const playKdpCleanSeal =
      projectId === 'kdp-clean-seal-paint' && audioSource !== 'muted';
    const playPowerOfLight =
      audioSource === 'synth' && projectId === 'power-of-light';
    const playAnyCase =
      audioSource === 'synth' && projectId === 'any-case-orbit';
    const playRicoShowcase =
      audioSource === 'synth' && projectId === 'rico-showcase-08';
    const playAtcSigns =
      audioSource === 'synth' && projectId === 'atc-signs-showcase';
    const playEfsXtreme =
      audioSource === 'synth' && projectId === 'efs-xtreme-studio';
    const playAorLogo =
      audioSource === 'synth' && projectId === 'aor-logo-reveal';
    const playMetalCards =
      audioSource === 'synth' && projectId === 'metal-cards-3d';
    const playVariantWheel =
      audioSource === 'synth' && projectId === 'variant-wheel-3d';
    const playFuelCovert =
      audioSource === 'synth' && projectId === 'fuel-covert-editorial';
    const playAlineDestiny =
      audioSource === 'synth' && projectId === 'aline-destiny-showcase';
    const playOrbitalCollapse =
      audioSource === 'synth' && projectId === 'orbital-collapse-loop';
    const playHellaAntares =
      audioSource === 'synth' && projectId === 'hella-antares-showcase';
    const playStickmanWalk =
      audioSource === 'synth' && projectId === 'stickman-walk-loop';
    const playSaBriefing =
      audioSource === 'synth' && projectId === 'sa-stickman-briefing';
    const playRoyalMile =
      audioSource === 'synth' && projectId === 'royal-black-mile';
    const playRoyalSpec =
      audioSource === 'synth' && projectId === 'royal-mile-spec-reel';
    const playFit15 =
      audioSource === 'synth' && projectId === 'fit-one-five-kinetic';
    aestheticSoundRef.current?.setMuted(!playAesthetic);
    googleSoundRef.current?.setMuted(!playGoogle);
    stompSoundRef.current?.setMuted(!playStomp);
    offroadSoundRef.current?.setMuted(!playOffroad);
    skySoundRef.current?.setMuted(!playSky);
    autoSoundRef.current?.setMuted(!playAuto);
    minimalSoundRef.current?.setMuted(!playMinimal);
    havolineSoundRef.current?.setMuted(!playHavoline);
    dodgeSoundRef.current?.setMuted(!playDodge);
    winchinAd1SoundRef.current?.setMuted(!playWinch1);
    winchinAd2SoundRef.current?.setMuted(!playWinch2);
    winchinAd3SoundRef.current?.setMuted(!playWinch3);
    turntableSoundRef.current?.setMuted(!playTurntable);
    runva13kSoundRef.current?.setMuted(!playRunva13k);
    runvaLogoSoundRef.current?.setMuted(!playRunvaLogo);
    wagtailSoundRef.current?.setMuted(!playWagtail);
    boesmanSoundRef.current?.setMuted(!playBoesman);
    resistanceSoundRef.current?.setMuted(!playResistance);
    kdpSoundRef.current?.setMuted(!playKdp);
    kdpNuptseSoundRef.current?.setMuted(!playKdpNuptse);
    kdpArrowsSoundRef.current?.setMuted(!playKdpArrows);
    cokeZeroSoundRef.current?.setMuted(!playCokeZero);
    softwareWowSoundRef.current?.setMuted(!playSoftwareWow);
    cambridgeAudioSoundRef.current?.setMuted(!playCambridgeAudio);
    verticalIndexSoundRef.current?.setMuted(!playVerticalIndex);
    generalConditionSoundRef.current?.setMuted(!playGeneralCondition);
    kdpCleanSealSoundRef.current?.setLayered(audioSource === 'original');
    kdpCleanSealSoundRef.current?.setMuted(!playKdpCleanSeal);
    powerOfLightSoundRef.current?.setMuted(!playPowerOfLight);
    anyCaseSoundRef.current?.setMuted(!playAnyCase);
    ricoShowcaseSoundRef.current?.setMuted(!playRicoShowcase);
    atcSignsSoundRef.current?.setMuted(!playAtcSigns);
    efsXtremeSoundRef.current?.setMuted(!playEfsXtreme);
    aorLogoSoundRef.current?.setMuted(!playAorLogo);
    metalCardsSoundRef.current?.setMuted(!playMetalCards);
    variantWheelSoundRef.current?.setMuted(!playVariantWheel);
    fuelCovertSoundRef.current?.setMuted(!playFuelCovert);
    alineDestinySoundRef.current?.setMuted(!playAlineDestiny);
    orbitalCollapseSoundRef.current?.setMuted(!playOrbitalCollapse);
    hellaAntaresSoundRef.current?.setMuted(!playHellaAntares);
    stickmanWalkSoundRef.current?.setMuted(!playStickmanWalk);
    saBriefingSoundRef.current?.setMuted(!playSaBriefing);
    royalMileSoundRef.current?.setMuted(!playRoyalMile);
    royalSpecSoundRef.current?.setMuted(!playRoyalSpec);
    fit15SoundRef.current?.setMuted(!playFit15);
  }, [audioSource, projectId]);

  // Switch projects cleanly while preserving each project's independent state
  const handleSelectProject = useCallback((nextId: ProjectId) => {
    const nextProj = getProjectById(nextId);
    setProjectId(nextId);
    setAspectMode(nextProj.defaultAspect);
    timeRef.current = 0;
    setCurrentTime(0);
    setIsPlaying(true);
    aestheticSoundRef.current?.resetEvents();
    googleSoundRef.current?.resetEvents();
    stompSoundRef.current?.resetEvents();
    offroadSoundRef.current?.resetEvents();
    skySoundRef.current?.resetEvents();
    autoSoundRef.current?.resetEvents();
    minimalSoundRef.current?.resetEvents();
    havolineSoundRef.current?.resetEvents();
    dodgeSoundRef.current?.resetEvents();
    winchinAd1SoundRef.current?.resetEvents();
    winchinAd2SoundRef.current?.resetEvents();
    winchinAd3SoundRef.current?.resetEvents();
    turntableSoundRef.current?.resetEvents();
    runva13kSoundRef.current?.resetEvents();
    runvaLogoSoundRef.current?.resetEvents();
    wagtailSoundRef.current?.resetEvents();
    boesmanSoundRef.current?.resetEvents();
    resistanceSoundRef.current?.resetEvents();
    kdpSoundRef.current?.resetEvents();
    kdpNuptseSoundRef.current?.resetEvents();
    kdpArrowsSoundRef.current?.resetEvents();
    cokeZeroSoundRef.current?.resetEvents();
    softwareWowSoundRef.current?.resetEvents();
    cambridgeAudioSoundRef.current?.resetEvents();
    verticalIndexSoundRef.current?.resetEvents();
    generalConditionSoundRef.current?.resetEvents();
    kdpCleanSealSoundRef.current?.resetEvents();
    powerOfLightSoundRef.current?.resetEvents();
    anyCaseSoundRef.current?.resetEvents();
    ricoShowcaseSoundRef.current?.resetEvents();
    atcSignsSoundRef.current?.resetEvents();
    efsXtremeSoundRef.current?.resetEvents();
    aorLogoSoundRef.current?.resetEvents();
    metalCardsSoundRef.current?.resetCycle();
    variantWheelSoundRef.current?.resetCycle();
    fuelCovertSoundRef.current?.resetCycle();
    alineDestinySoundRef.current?.resetCycle();
    orbitalCollapseSoundRef.current?.resetCycle();
    hellaAntaresSoundRef.current?.resetCycle();
    stickmanWalkSoundRef.current?.resetCycle();
    saBriefingSoundRef.current?.resetCycle();
    royalMileSoundRef.current?.resetEvents();
    royalSpecSoundRef.current?.resetEvents();
    fit15SoundRef.current?.resetEvents();
  }, []);

  // 60fps Master Playback Loop
  useEffect(() => {
    if (!isPlaying) {
      lastFrameRef.current = null;
      return;
    }

    const duration = project.duration;

    const tick = (now: number) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = now;
      }
      const dt = Math.min(0.05, (now - lastFrameRef.current) / 1000);
      lastFrameRef.current = now;

      let nextT = timeRef.current + dt * speed;
      if (nextT >= duration) {
        nextT = nextT % duration;
      }
      timeRef.current = nextT;
      setCurrentTime(nextT);

      if (projectId === 'aesthetic-therapy') {
        aestheticSoundRef.current?.update(nextT, true);
      } else if (projectId === 'made-by-google-ix') {
        googleSoundRef.current?.update(nextT, true);
      } else if (projectId === 'dynamic-stomp-opener') {
        stompSoundRef.current?.update(nextT, true);
      } else if (projectId === 'absolute-offroad') {
        offroadSoundRef.current?.update(nextT, true);
      } else if (projectId === 'skyscanner-motion') {
        skySoundRef.current?.update(nextT, true);
      } else if (projectId === 'autostore-flow') {
        autoSoundRef.current?.update(nextT, true);
      } else if (projectId === 'minimal-kinetic') {
        minimalSoundRef.current?.update(nextT, true);
      } else if (projectId === 'havoline-promo') {
        havolineSoundRef.current?.update(nextT, true);
      } else if (projectId === 'dodge-charger') {
        dodgeSoundRef.current?.update(nextT, true);
      } else if (projectId === 'winchin-bullbar') {
        winchinAd1SoundRef.current?.update(nextT, true);
      } else if (projectId === 'winchin-runva') {
        winchinAd2SoundRef.current?.update(nextT, true);
      } else if (projectId === 'winchin-overland') {
        winchinAd3SoundRef.current?.update(nextT, true);
      } else if (projectId === 'winchin-turntable') {
        turntableSoundRef.current?.update(nextT, true);
      } else if (projectId === 'winchin-runva-13000') {
        runva13kSoundRef.current?.update(nextT, true);
      } else if (projectId === 'winchin-runva-logo') {
        runvaLogoSoundRef.current?.update(nextT, true);
      } else if (projectId === 'wagtail-opener') {
        wagtailSoundRef.current?.update(nextT, true);
      } else if (projectId === 'boesman-lc79-wagtail') {
        boesmanSoundRef.current?.update(nextT, true);
      } else if (projectId === 'krugersdorp-painters') {
        kdpSoundRef.current?.update(nextT, true);
      } else if (projectId === 'kdp-roof-nuptse') {
        kdpNuptseSoundRef.current?.update(nextT, true);
      } else if (projectId === 'kdp-roof-arrows') {
        kdpArrowsSoundRef.current?.update(nextT, true);
      } else if (projectId === 'coca-cola-zero-caffeine') {
        cokeZeroSoundRef.current?.update(nextT, true);
      } else if (projectId === 'softwarewow-reel') {
        softwareWowSoundRef.current?.update(nextT, true);
      } else if (projectId === 'cambridge-audio-carousel') {
        cambridgeAudioSoundRef.current?.update(nextT, true);
      } else if (projectId === 'vertical-accordion-index') {
        verticalIndexSoundRef.current?.update(nextT, true);
      } else if (projectId === 'generalcondition-exhibition') {
        generalConditionSoundRef.current?.update(nextT, true);
      } else if (projectId === 'kdp-clean-seal-paint') {
        kdpCleanSealSoundRef.current?.update(nextT, true);
      } else if (projectId === 'power-of-light') {
        powerOfLightSoundRef.current?.update(nextT, true);
      } else if (projectId === 'any-case-orbit') {
        anyCaseSoundRef.current?.update(nextT, true);
      } else if (projectId === 'rico-showcase-08') {
        ricoShowcaseSoundRef.current?.update(nextT, true);
      } else if (projectId === 'atc-signs-showcase') {
        atcSignsSoundRef.current?.update(nextT, true);
      } else if (projectId === 'efs-xtreme-studio') {
        efsXtremeSoundRef.current?.update(nextT, true);
      } else if (projectId === 'aor-logo-reveal') {
        aorLogoSoundRef.current?.update(nextT, true);
      } else if (projectId === 'metal-cards-3d') {
        metalCardsSoundRef.current?.tick(nextT, true);
      } else if (projectId === 'variant-wheel-3d') {
        variantWheelSoundRef.current?.tick(nextT, true);
      } else if (projectId === 'fuel-covert-editorial') {
        fuelCovertSoundRef.current?.tick(nextT, true);
      } else if (projectId === 'aline-destiny-showcase') {
        alineDestinySoundRef.current?.tick(nextT, true);
      } else if (projectId === 'orbital-collapse-loop') {
        orbitalCollapseSoundRef.current?.tick(nextT, true);
      } else if (projectId === 'hella-antares-showcase') {
        hellaAntaresSoundRef.current?.tick(nextT, true);
      } else if (projectId === 'stickman-walk-loop') {
        stickmanWalkSoundRef.current?.tick(nextT, true);
      } else if (projectId === 'sa-stickman-briefing') {
        saBriefingSoundRef.current?.tick(nextT, true);
      } else if (projectId === 'royal-black-mile') {
        royalMileSoundRef.current?.tick(nextT, true);
      } else if (projectId === 'royal-mile-spec-reel') {
        royalSpecSoundRef.current?.tick(nextT, true);
      } else if (projectId === 'fit-one-five-kinetic') {
        fit15SoundRef.current?.tick(nextT, true);
      } else if (
        projectId === 'hello-flip-stack' ||
        projectId === 'coming-soon-stretch' ||
        projectId === 'coming-soon-ribbons' ||
        projectId === 'maxxis-razr-ribbon'
      ) {
        // Pure kinetic typography studies — no procedural synth bed unless user supplies custom audio
      } else {
        resistanceSoundRef.current?.update(nextT, true);
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      lastFrameRef.current = null;
    };
  }, [isPlaying, speed, project.duration, projectId]);

  const seekTo = useCallback(
    (t: number) => {
      const dur = project.duration;
      const wrapped = ((t % dur) + dur) % dur;
      timeRef.current = wrapped;
      setCurrentTime(wrapped);
      aestheticSoundRef.current?.resetEvents();
      googleSoundRef.current?.resetEvents();
      stompSoundRef.current?.resetEvents();
      offroadSoundRef.current?.resetEvents();
      skySoundRef.current?.resetEvents();
      autoSoundRef.current?.resetEvents();
      minimalSoundRef.current?.resetEvents();
      havolineSoundRef.current?.resetEvents();
      dodgeSoundRef.current?.resetEvents();
      winchinAd1SoundRef.current?.resetEvents();
      winchinAd2SoundRef.current?.resetEvents();
      winchinAd3SoundRef.current?.resetEvents();
      turntableSoundRef.current?.resetEvents();
      runva13kSoundRef.current?.resetEvents();
      runvaLogoSoundRef.current?.resetEvents();
      wagtailSoundRef.current?.resetEvents();
      boesmanSoundRef.current?.reset(wrapped);
      resistanceSoundRef.current?.resetEvents();
      kdpSoundRef.current?.resetEvents();
      kdpNuptseSoundRef.current?.resetEvents();
      kdpArrowsSoundRef.current?.resetEvents();
      cokeZeroSoundRef.current?.resetEvents();
      softwareWowSoundRef.current?.resetEvents();
      cambridgeAudioSoundRef.current?.resetEvents();
      verticalIndexSoundRef.current?.resetEvents();
      generalConditionSoundRef.current?.resetEvents();
      kdpCleanSealSoundRef.current?.resetEvents();
      powerOfLightSoundRef.current?.resetEvents();
      anyCaseSoundRef.current?.resetEvents();
      ricoShowcaseSoundRef.current?.resetEvents();
      atcSignsSoundRef.current?.resetEvents();
      efsXtremeSoundRef.current?.resetEvents();
      aorLogoSoundRef.current?.resetEvents();
      metalCardsSoundRef.current?.resetCycle();
      variantWheelSoundRef.current?.resetCycle();
      fuelCovertSoundRef.current?.resetCycle();
      alineDestinySoundRef.current?.resetCycle();
      orbitalCollapseSoundRef.current?.resetCycle();
      hellaAntaresSoundRef.current?.resetCycle();
      stickmanWalkSoundRef.current?.resetCycle();
      saBriefingSoundRef.current?.resetCycle();
      royalMileSoundRef.current?.resetEvents();
      royalSpecSoundRef.current?.resetEvents();
      fit15SoundRef.current?.resetEvents();
      if (realAudioRef.current) {
        const durAudio = realAudioRef.current.duration;
        const target = activeRealTrackOffset + wrapped;
        realAudioRef.current.currentTime =
          Number.isFinite(durAudio) && durAudio > 0
            ? Math.min(target, Math.max(0, durAudio - 0.05))
            : target;
      }
    },
    [project.duration, activeRealTrackOffset]
  );

  const stepFrame = useCallback(
    (deltaFrames: number) => {
      setIsPlaying(false);
      seekTo(timeRef.current + deltaFrames / TARGET_FPS);
    },
    [seekTo]
  );

  const togglePlay = useCallback(() => {
    setIsPlaying((prev) => !prev);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.code === 'Space') {
        e.preventDefault();
        togglePlay();
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        stepFrame(1);
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        stepFrame(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [togglePlay, stepFrame]);

  const handleToggleAestheticLayer = useCallback((key: keyof LayerFlags) => {
    setAestheticLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleChangeAestheticCopy = useCallback((patch: Partial<CustomCopy>) => {
    setAestheticCopy((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleToggleGoogleLayer = useCallback((key: keyof GoogleLayerFlags) => {
    setGoogleLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleChangeGoogleCopy = useCallback((patch: Partial<GoogleCustomCopy>) => {
    setGoogleCopy((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleToggleStompLayer = useCallback((key: keyof StompLayerFlags) => {
    setStompLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleChangeStompCopy = useCallback((patch: Partial<StompCustomCopy>) => {
    setStompCopy((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleToggleOffroadLayer = useCallback((key: keyof OffroadLayerFlags) => {
    setOffroadLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleChangeOffroadCopy = useCallback((patch: Partial<OffroadCustomCopy>) => {
    setOffroadCopy((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleUploadOffroadPhoto = useCallback(
    (slotIndex: OffroadPhotoSlotIndex, file: File) => {
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = typeof reader.result === 'string' ? reader.result : null;
        if (!dataUrl) return;
        const img = new Image();
        img.onload = () => {
          setOffroadPhotos((prev) => {
            const next: OffroadCustomPhotos = [...prev];
            next[slotIndex] = img;
            return next;
          });
          setOffroadPhotoUrls((prev) => {
            const next: OffroadPhotoUrls = [...prev];
            next[slotIndex] = dataUrl;
            return next;
          });
        };
        img.src = dataUrl;
      };
      reader.readAsDataURL(file);
    },
    []
  );

  const handleClearOffroadPhoto = useCallback((slotIndex: OffroadPhotoSlotIndex) => {
    setOffroadPhotos((prev) => {
      const next: OffroadCustomPhotos = [...prev];
      next[slotIndex] = null;
      return next;
    });
    setOffroadPhotoUrls((prev) => {
      const next: OffroadPhotoUrls = [...prev];
      next[slotIndex] = null;
      return next;
    });
  }, []);

  const handleToggleSkyLayer = useCallback((key: keyof SkyLayerFlags) => {
    setSkyLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleChangeSkyCopy = useCallback((patch: Partial<SkyCustomCopy>) => {
    setSkyCopy((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleToggleAutoLayer = useCallback((key: keyof AutoLayerFlags) => {
    setAutoLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleChangeAutoCopy = useCallback((patch: Partial<AutoCustomCopy>) => {
    setAutoCopy((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleToggleMinimalLayer = useCallback((key: keyof MinimalLayerFlags) => {
    setMinimalLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleChangeMinimalCopy = useCallback((patch: Partial<MinimalCustomCopy>) => {
    setMinimalCopy((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleToggleHavolineLayer = useCallback((key: keyof HavolineLayerFlags) => {
    setHavolineLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleChangeHavolineCopy = useCallback((patch: Partial<HavolineCustomCopy>) => {
    setHavolineCopy((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleUploadHavolineBottle = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : null;
      if (!dataUrl) return;
      const img = new Image();
      img.onload = () => {
        setHavolineBottleImg(img);
        setHavolineBottleUrl(dataUrl);
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  }, []);

  const handleClearHavolineBottle = useCallback(() => {
    setHavolineBottleImg(null);
    setHavolineBottleUrl(null);
  }, []);

  const handleToggleDodgeLayer = useCallback((key: keyof DodgeLayerFlags) => {
    setDodgeLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleChangeDodgeCopy = useCallback((patch: Partial<DodgeCustomCopy>) => {
    setDodgeCopy((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleUploadDodgeHero = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : null;
      if (!dataUrl) return;
      const img = new Image();
      img.onload = () => {
        setDodgeHeroImg(img);
        setDodgeHeroUrl(dataUrl);
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  }, []);

  const handleClearDodgeHero = useCallback(() => {
    setDodgeHeroImg(null);
    setDodgeHeroUrl(null);
  }, []);

  const handleUploadDodgeProfile = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : null;
      if (!dataUrl) return;
      const img = new Image();
      img.onload = () => {
        setDodgeProfileImg(img);
        setDodgeProfileUrl(dataUrl);
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  }, []);

  const handleClearDodgeProfile = useCallback(() => {
    setDodgeProfileImg(null);
    setDodgeProfileUrl(null);
  }, []);

  const handleToggleWinchInAd1Layer = useCallback((key: keyof WinchInAd1LayerFlags) => {
    setWinchInAd1Layers((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleChangeWinchInAd1Copy = useCallback((patch: Partial<WinchInAd1Copy>) => {
    setWinchInAd1Copy((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleUploadWinchInAd1Img = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : null;
      if (!dataUrl) return;
      const img = new Image();
      img.onload = () => {
        setWinchInAd1Img(img);
        setWinchInAd1ImgUrl(dataUrl);
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  }, []);

  const handleClearWinchInAd1Img = useCallback(() => {
    setWinchInAd1Img(null);
    setWinchInAd1ImgUrl(null);
  }, []);

  const handleToggleWinchInAd2Layer = useCallback((key: keyof WinchInAd2LayerFlags) => {
    setWinchInAd2Layers((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleChangeWinchInAd2Copy = useCallback((patch: Partial<WinchInAd2Copy>) => {
    setWinchInAd2Copy((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleUploadWinchInAd2Img = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : null;
      if (!dataUrl) return;
      const img = new Image();
      img.onload = () => {
        setWinchInAd2Img(img);
        setWinchInAd2ImgUrl(dataUrl);
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  }, []);

  const handleClearWinchInAd2Img = useCallback(() => {
    setWinchInAd2Img(null);
    setWinchInAd2ImgUrl(null);
  }, []);

  const handleToggleWinchInAd3Layer = useCallback((key: keyof WinchInAd3LayerFlags) => {
    setWinchInAd3Layers((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleChangeWinchInAd3Copy = useCallback((patch: Partial<WinchInAd3Copy>) => {
    setWinchInAd3Copy((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleUploadWinchInAd3Overland = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : null;
      if (!dataUrl) return;
      const img = new Image();
      img.onload = () => {
        setWinchInAd3OverlandImg(img);
        setWinchInAd3OverlandUrl(dataUrl);
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  }, []);

  const handleClearWinchInAd3Overland = useCallback(() => {
    setWinchInAd3OverlandImg(null);
    setWinchInAd3OverlandUrl(null);
  }, []);

  const handleUploadWinchInAd3Bakkie = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : null;
      if (!dataUrl) return;
      const img = new Image();
      img.onload = () => {
        setWinchInAd3BakkieImg(img);
        setWinchInAd3BakkieUrl(dataUrl);
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  }, []);

  const handleClearWinchInAd3Bakkie = useCallback(() => {
    setWinchInAd3BakkieImg(null);
    setWinchInAd3BakkieUrl(null);
  }, []);

  const handleResetCurrent = useCallback(() => {
    if (projectId === 'aesthetic-therapy') {
      setAestheticLayers(DEFAULT_LAYER_FLAGS);
      setAestheticCopy(DEFAULT_COPY);
    } else if (projectId === 'made-by-google-ix') {
      setGoogleLayers(DEFAULT_GOOGLE_LAYERS);
      setGoogleCopy(DEFAULT_GOOGLE_COPY);
    } else if (projectId === 'dynamic-stomp-opener') {
      setStompLayers(DEFAULT_STOMP_LAYERS);
      setStompCopy(DEFAULT_STOMP_COPY);
    } else if (projectId === 'absolute-offroad') {
      setOffroadLayers(DEFAULT_OFFROAD_LAYERS);
      setOffroadCopy(DEFAULT_OFFROAD_COPY);
      setOffroadPhotos([null, null, null, null, null, null]);
      setOffroadPhotoUrls([null, null, null, null, null, null]);
    } else if (projectId === 'skyscanner-motion') {
      setSkyLayers(DEFAULT_SKY_LAYERS);
      setSkyCopy(DEFAULT_SKY_COPY);
    } else if (projectId === 'autostore-flow') {
      setAutoLayers(DEFAULT_AUTO_LAYERS);
      setAutoCopy(DEFAULT_AUTO_COPY);
    } else if (projectId === 'minimal-kinetic') {
      setMinimalLayers(DEFAULT_MINIMAL_LAYERS);
      setMinimalCopy(DEFAULT_MINIMAL_COPY);
    } else if (projectId === 'havoline-promo') {
      setHavolineLayers(DEFAULT_HAVOLINE_LAYERS);
      setHavolineCopy(DEFAULT_HAVOLINE_COPY);
      setHavolineBottleImg(null);
      setHavolineBottleUrl(null);
    } else if (projectId === 'dodge-charger') {
      setDodgeLayers(DEFAULT_DODGE_LAYERS);
      setDodgeCopy(DEFAULT_DODGE_COPY);
      setDodgeHeroImg(null);
      setDodgeHeroUrl(null);
      setDodgeProfileImg(null);
      setDodgeProfileUrl(null);
    } else if (projectId === 'winchin-bullbar') {
      setWinchInAd1Layers(DEFAULT_WINCHIN_AD1_LAYERS);
      setWinchInAd1Copy(DEFAULT_WINCHIN_AD1_COPY);
      setWinchInAd1Img(null);
      setWinchInAd1ImgUrl(null);
    } else if (projectId === 'winchin-runva') {
      setWinchInAd2Layers(DEFAULT_WINCHIN_AD2_LAYERS);
      setWinchInAd2Copy(DEFAULT_WINCHIN_AD2_COPY);
      setWinchInAd2Img(null);
      setWinchInAd2ImgUrl(null);
    } else if (projectId === 'winchin-overland') {
      setWinchInAd3Layers(DEFAULT_WINCHIN_AD3_LAYERS);
      setWinchInAd3Copy(DEFAULT_WINCHIN_AD3_COPY);
      setWinchInAd3OverlandImg(null);
      setWinchInAd3OverlandUrl(null);
      setWinchInAd3BakkieImg(null);
      setWinchInAd3BakkieUrl(null);
    } else if (projectId === 'winchin-turntable') {
      setTurntableLayers(DEFAULT_TURNTABLE_LAYERS);
      setTurntableCopy(DEFAULT_TURNTABLE_COPY);
      setTurntablePhotos([null, null, null, null]);
      setTurntablePhotoUrls([null, null, null, null]);
    } else if (projectId === 'winchin-runva-13000') {
      setRunva13kLayers(DEFAULT_RUNVA13K_LAYERS);
      setRunva13kCopy(DEFAULT_RUNVA13K_COPY);
      setRunva13kPhotos([null, null, null, null, null]);
      setRunva13kPhotoUrls([null, null, null, null, null]);
    } else if (projectId === 'winchin-runva-logo') {
      setRunvaLogoLayers(DEFAULT_RUNVA_LOGO_LAYERS);
      setRunvaLogoCopy(DEFAULT_RUNVA_LOGO_COPY);
    } else if (projectId === 'wagtail-opener') {
      setWagtailLayers(DEFAULT_WAGTAIL_LAYERS);
      setWagtailCopy(DEFAULT_WAGTAIL_COPY);
    } else if (projectId === 'boesman-lc79-wagtail') {
      setBoesmanWagtailLayers(DEFAULT_WAGTAIL_LAYERS);
      setBoesmanWagtailCopy(BOESMAN_WAGTAIL_COPY);
      setWagtailPreset('boesman');
      replaceWagtailPhotos([]);
      setDriveError(null);
    } else if (projectId === 'boesman-lc79-resistance') {
      setBoesmanResistanceLayers(DEFAULT_RESISTANCE_LAYERS);
      setBoesmanResistanceCopy(BOESMAN_RESISTANCE_COPY);
      replaceBoesmanResistancePhotos([]);
    } else if (projectId === 'krugersdorp-painters') {
      setKdpLayers(DEFAULT_KDP_LAYERS);
      setKdpCopy(DEFAULT_KDP_COPY);
      replaceKdpPhotos([]);
    } else if (projectId === 'kdp-roof-nuptse') {
      setKdpNuptseLayers(DEFAULT_KDP_NUPTSE_LAYERS);
      setKdpNuptseCopy(DEFAULT_KDP_NUPTSE_COPY);
      replaceKdpPhotos([]);
    } else if (projectId === 'kdp-roof-arrows') {
      setKdpArrowsLayers(DEFAULT_KDP_ARROWS_LAYERS);
      setKdpArrowsCopy(DEFAULT_KDP_ARROWS_COPY);
      replaceKdpPhotos([]);
    } else if (projectId === 'coca-cola-zero-caffeine') {
      setCokeZeroLayers(DEFAULT_COKE_ZERO_LAYERS);
      setCokeZeroCopy(DEFAULT_COKE_ZERO_COPY);
    } else if (projectId === 'softwarewow-reel') {
      setSoftwareWowLayers(DEFAULT_SOFTWAREWOW_LAYERS);
      setSoftwareWowCopy(DEFAULT_SOFTWAREWOW_COPY);
      replaceSoftwareWowPhotos([]);
    } else if (projectId === 'cambridge-audio-carousel') {
      setCambridgeAudioLayers(DEFAULT_CAMBRIDGE_AUDIO_LAYERS);
      setCambridgeAudioCopy(DEFAULT_CAMBRIDGE_AUDIO_COPY);
      replaceCambridgeAudioPhotos([]);
    } else if (projectId === 'vertical-accordion-index') {
      setVerticalIndexLayers(DEFAULT_VERTICAL_INDEX_LAYERS);
      setVerticalIndexCopy(DEFAULT_VERTICAL_INDEX_COPY);
      replaceVerticalIndexPhotos([]);
    } else if (projectId === 'generalcondition-exhibition') {
      setGeneralConditionLayers(DEFAULT_GENERAL_CONDITION_LAYERS);
      setGeneralConditionCopy(DEFAULT_GENERAL_CONDITION_COPY);
      replaceGeneralConditionPhotos([]);
    } else if (projectId === 'kdp-clean-seal-paint') {
      setKdpCleanSealLayers(DEFAULT_KDP_CLEAN_SEAL_LAYERS);
      setKdpCleanSealCopy(DEFAULT_KDP_CLEAN_SEAL_COPY);
      replaceKdpPhotos([]);
    } else if (projectId === 'power-of-light') {
      setPowerOfLightLayers(DEFAULT_POWER_OF_LIGHT_LAYERS);
      setPowerOfLightCopy(DEFAULT_POWER_OF_LIGHT_COPY);
    } else if (projectId === 'any-case-orbit') {
      setAnyCaseLayers(DEFAULT_ANY_CASE_LAYERS);
      setAnyCaseCopy(DEFAULT_ANY_CASE_COPY);
    } else if (projectId === 'rico-showcase-08') {
      setRicoShowcaseLayers(DEFAULT_RICO_SHOWCASE_LAYERS);
      setRicoShowcaseCopy(DEFAULT_RICO_SHOWCASE_COPY);
      replaceRicoShowcasePhotos([]);
    } else if (projectId === 'atc-signs-showcase') {
      setAtcSignsLayers(DEFAULT_ATC_SIGNS_LAYERS);
      setAtcSignsCopy(DEFAULT_ATC_SIGNS_COPY);
      replaceAtcSignsPhotos([]);
    } else if (projectId === 'efs-xtreme-studio') {
      setEfsXtremeLayers(DEFAULT_EFS_XTREME_LAYERS);
      setEfsXtremeCopy(DEFAULT_EFS_XTREME_COPY);
      setEfsXtremeShockImg(null);
      setEfsXtremeShockUrl(null);
    } else if (projectId === 'aor-logo-reveal') {
      setAorLogoLayers(DEFAULT_AOR_LOGO_LAYERS);
      setAorLogoCopy(DEFAULT_AOR_LOGO_COPY);
      setAorLogoCustomImg(null);
      setAorLogoCustomUrl(null);
    } else if (projectId === 'metal-cards-3d') {
      setMetalCardsLayers(DEFAULT_METAL_CARDS_LAYERS);
      setMetalCardsCopy(DEFAULT_METAL_CARDS_COPY);
      setMetalCardsImages({});
      setMetalCardsUrls({});
    } else if (projectId === 'variant-wheel-3d') {
      setVariantWheelLayers(DEFAULT_VARIANT_WHEEL_LAYERS);
      setVariantWheelCopy(DEFAULT_VARIANT_WHEEL_COPY);
      setVariantWheelImages({});
      setVariantWheelUrls({});
    } else if (projectId === 'fuel-covert-editorial') {
      setFuelCovertLayers(DEFAULT_FUEL_COVERT_LAYERS);
      setFuelCovertCopy(DEFAULT_FUEL_COVERT_COPY);
      setFuelCovertImages({});
      setFuelCovertUrls({});
    } else if (projectId === 'aline-destiny-showcase') {
      setAlineDestinyLayers(DEFAULT_ALINE_DESTINY_LAYERS);
      setAlineDestinyCopy(DEFAULT_ALINE_DESTINY_COPY);
      setAlineDestinyImages({});
      setAlineDestinyUrls({});
    } else if (projectId === 'orbital-collapse-loop') {
      setOrbitalCollapseLayers(DEFAULT_ORBITAL_COLLAPSE_LAYERS);
      setOrbitalCollapseCopy(DEFAULT_ORBITAL_COLLAPSE_COPY);
    } else if (projectId === 'hella-antares-showcase') {
      setHellaAntaresLayers(DEFAULT_HELLA_ANTARES_LAYERS);
      setHellaAntaresCopy(DEFAULT_HELLA_ANTARES_COPY);
    } else if (projectId === 'stickman-walk-loop') {
      setStickmanWalkLayers(DEFAULT_STICKMAN_WALK_LAYERS);
      setStickmanWalkCopy(DEFAULT_STICKMAN_WALK_COPY);
    } else if (projectId === 'sa-stickman-briefing') {
      setSaBriefingLayers(DEFAULT_SA_BRIEFING_LAYERS);
      setSaBriefingCopy(DEFAULT_SA_BRIEFING_COPY);
    } else if (projectId === 'hello-flip-stack') {
      setHelloFlipLayers(DEFAULT_HELLO_FLIP_LAYERS);
      setHelloFlipCopy(DEFAULT_HELLO_FLIP_COPY);
    } else if (projectId === 'coming-soon-stretch') {
      setComingStretchLayers(DEFAULT_COMING_STRETCH_LAYERS);
      setComingStretchCopy(DEFAULT_COMING_STRETCH_COPY);
    } else if (projectId === 'coming-soon-ribbons') {
      setComingRibbonsLayers(DEFAULT_COMING_RIBBONS_LAYERS);
      setComingRibbonsCopy(DEFAULT_COMING_RIBBONS_COPY);
    } else if (projectId === 'maxxis-razr-ribbon') {
      setMaxxisRibbonLayers(DEFAULT_MAXXIS_RIBBON_LAYERS);
      setMaxxisRibbonCopy(DEFAULT_MAXXIS_RIBBON_COPY);
    } else if (projectId === 'royal-black-mile') {
      setRoyalMileLayers(DEFAULT_ROYAL_MILE_LAYERS);
      setRoyalMileCopy(DEFAULT_ROYAL_MILE_COPY);
      setRoyalMileUrls((prev) => {
        Object.values(prev).forEach((u) => {
          if (u && u.startsWith('blob:')) URL.revokeObjectURL(u);
        });
        return {};
      });
      setRoyalMileImages({});
    } else if (projectId === 'royal-mile-spec-reel') {
      setRoyalSpecLayers(DEFAULT_ROYAL_SPEC_LAYERS);
      setRoyalSpecCopy(DEFAULT_ROYAL_SPEC_COPY);
      setRoyalSpecUrls((prev) => {
        Object.values(prev).forEach((u) => {
          if (u && u.startsWith('blob:')) URL.revokeObjectURL(u);
        });
        return {};
      });
      setRoyalSpecImages({});
    } else if (projectId === 'fit-one-five-kinetic') {
      setFit15Layers(DEFAULT_FIT15_LAYERS);
      setFit15Copy(DEFAULT_FIT15_COPY);
    } else {
      setResistanceLayers(DEFAULT_RESISTANCE_LAYERS);
      setResistanceCopy(DEFAULT_RESISTANCE_COPY);
      replaceResistancePhotos([]);
    }
  }, [
    projectId,
    replaceWagtailPhotos,
    replaceResistancePhotos,
    replaceBoesmanResistancePhotos,
    replaceKdpPhotos,
    replaceSoftwareWowPhotos,
    replaceCambridgeAudioPhotos,
    replaceVerticalIndexPhotos,
    replaceGeneralConditionPhotos,
    replaceRicoShowcasePhotos,
    replaceAtcSignsPhotos,
  ]);

  const handleToggleTurntableLayer = useCallback((key: keyof TurntableLayerFlags) => {
    setTurntableLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleChangeTurntableCopy = useCallback((patch: Partial<TurntableCustomCopy>) => {
    setTurntableCopy((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleUploadTurntablePhoto = useCallback(
    (slotIndex: TurntableSlotIndex, file: File) => {
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = typeof reader.result === 'string' ? reader.result : null;
        if (!dataUrl) return;
        const img = new Image();
        img.onload = () => {
          setTurntablePhotos((prev) => {
            const next: TurntablePhotos = [...prev];
            next[slotIndex] = img;
            return next;
          });
          setTurntablePhotoUrls((prev) => {
            const next: TurntablePhotoUrls = [...prev];
            next[slotIndex] = dataUrl;
            return next;
          });
        };
        img.src = dataUrl;
      };
      reader.readAsDataURL(file);
    },
    []
  );

  const handleClearTurntablePhoto = useCallback((slotIndex: TurntableSlotIndex) => {
    setTurntablePhotos((prev) => {
      const next: TurntablePhotos = [...prev];
      next[slotIndex] = null;
      return next;
    });
    setTurntablePhotoUrls((prev) => {
      const next: TurntablePhotoUrls = [...prev];
      next[slotIndex] = null;
      return next;
    });
  }, []);

  const handleToggleRunva13kLayer = useCallback((key: keyof Runva13kLayerFlags) => {
    setRunva13kLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleChangeRunva13kCopy = useCallback((patch: Partial<Runva13kCustomCopy>) => {
    setRunva13kCopy((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleToggleRunvaLogoLayer = useCallback((key: keyof RunvaLogoLayerFlags) => {
    setRunvaLogoLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleChangeRunvaLogoCopy = useCallback((patch: Partial<RunvaLogoCustomCopy>) => {
    setRunvaLogoCopy((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleToggleWagtailLayer = useCallback(
    (key: keyof WagtailLayerFlags) => {
      if (projectId === 'boesman-lc79-wagtail') {
        setBoesmanWagtailLayers((prev) => ({ ...prev, [key]: !prev[key] }));
      } else {
        setWagtailLayers((prev) => ({ ...prev, [key]: !prev[key] }));
      }
    },
    [projectId]
  );

  const handleChangeWagtailCopy = useCallback(
    (patch: Partial<WagtailCustomCopy>) => {
      if (projectId === 'boesman-lc79-wagtail') {
        setBoesmanWagtailCopy((prev) => ({ ...prev, ...patch }));
      } else {
        setWagtailCopy((prev) => ({ ...prev, ...patch }));
      }
    },
    [projectId]
  );

  const handleApplyWagtailPreset = useCallback(
    (preset: WagtailPresetId) => {
      setWagtailPreset(preset);
      const nextCopy = preset === 'boesman' ? BOESMAN_WAGTAIL_COPY : DEFAULT_WAGTAIL_COPY;
      if (projectId === 'boesman-lc79-wagtail') {
        setBoesmanWagtailCopy(nextCopy);
      } else {
        setWagtailCopy(nextCopy);
      }
    },
    [projectId]
  );

  const loadDrivePhotosWithToken = useCallback(
    async (folderInput: string, accessToken: string) => {
      setDriveLoading(true);
      setDriveError(null);
      setDriveProgress({ loaded: 0, total: 0 });
      try {
        const photos = await fetchDriveFolderPhotos(
          folderInput,
          accessToken,
          (loaded, total) => setDriveProgress({ loaded, total }),
          36
        );
        if (photos.length === 0) {
          setDriveError('No image files were found in this Google Drive folder.');
          return;
        }
        replaceWagtailPhotos(photos);
        setWagtailPreset('boesman');
        setBoesmanWagtailCopy(BOESMAN_WAGTAIL_COPY);
        seekTo(0);
        setIsPlaying(true);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unable to load Google Drive photos.';
        setDriveError(msg);
      } finally {
        setDriveLoading(false);
        setDriveProgress(null);
      }
    },
    [replaceWagtailPhotos, seekTo]
  );

  const handleDriveSignInAndLoad = useCallback(async () => {
    setDriveError(null);
    try {
      const { user, accessToken } = await signInWithGoogleForDrive();
      setDriveUserEmail(user.email || user.displayName || 'Connected');
      await loadDrivePhotosWithToken(driveFolderInput, accessToken);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google sign-in was cancelled or failed.';
      setDriveError(msg);
    }
  }, [driveFolderInput, loadDrivePhotosWithToken]);

  const handleReloadDriveFolder = useCallback(async () => {
    const token = getCachedDriveToken();
    if (!token) {
      await handleDriveSignInAndLoad();
      return;
    }
    await loadDrivePhotosWithToken(driveFolderInput, token);
  }, [driveFolderInput, handleDriveSignInAndLoad, loadDrivePhotosWithToken]);

  const handleDriveSignOut = useCallback(async () => {
    await signOutGoogleDrive();
    setDriveUserEmail(null);
    setDriveError(null);
  }, []);

  const handleUploadLocalWagtailPhotos = useCallback(
    async (files: FileList) => {
      const fileArr = Array.from(files).filter((f) => f.type.startsWith('image/')).slice(0, 36);
      if (fileArr.length === 0) return;
      const loaded: LoadedDrivePhoto[] = [];
      for (const file of fileArr) {
        const objectUrl = URL.createObjectURL(file);
        const img = await new Promise<HTMLImageElement | null>((resolve) => {
          const el = new Image();
          el.decoding = 'async';
          el.onload = () => resolve(el);
          el.onerror = () => {
            URL.revokeObjectURL(objectUrl);
            resolve(null);
          };
          el.src = objectUrl;
        });
        if (img) {
          loaded.push({
            id: `local-${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            name: file.name,
            objectUrl,
            image: img,
          });
        }
      }
      if (loaded.length > 0) {
        replaceWagtailPhotos([...wagtailDrivePhotosRef.current, ...loaded].slice(0, 38));
        setWagtailPreset('boesman');
        setBoesmanWagtailCopy(BOESMAN_WAGTAIL_COPY);
        seekTo(0);
        setIsPlaying(true);
      }
    },
    [replaceWagtailPhotos, seekTo]
  );

  const handleShuffleWagtailPhotos = useCallback(() => {
    setWagtailDrivePhotos((prev) => {
      if (prev.length < 2) return prev;
      const copy = [...prev];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      wagtailDrivePhotosRef.current = copy;
      return copy;
    });
  }, []);

  const handleClearWagtailPhotos = useCallback(() => {
    replaceWagtailPhotos([]);
    setDriveError(null);
  }, [replaceWagtailPhotos]);

  const wagtailCustomImages = useMemo(
    () => wagtailDrivePhotos.map((p) => p.image),
    [wagtailDrivePhotos]
  );

  const handleToggleResistanceLayer = useCallback(
    (key: keyof ResistanceLayerFlags) => {
      if (projectId === 'boesman-lc79-resistance') {
        setBoesmanResistanceLayers((prev) => ({ ...prev, [key]: !prev[key] }));
      } else {
        setResistanceLayers((prev) => ({ ...prev, [key]: !prev[key] }));
      }
    },
    [projectId]
  );

  const handleChangeResistanceCopy = useCallback(
    (patch: Partial<ResistanceCustomCopy>) => {
      if (projectId === 'boesman-lc79-resistance') {
        setBoesmanResistanceCopy((prev) => ({ ...prev, ...patch }));
      } else {
        setResistanceCopy((prev) => ({ ...prev, ...patch }));
      }
    },
    [projectId]
  );

  const handleUploadResistancePhotos = useCallback(
    async (files: FileList) => {
      const fileArr = Array.from(files).filter((f) => f.type.startsWith('image/')).slice(0, 45);
      if (fileArr.length === 0) return;
      const loaded: LoadedDrivePhoto[] = [];
      for (const file of fileArr) {
        const objectUrl = URL.createObjectURL(file);
        const img = await new Promise<HTMLImageElement | null>((resolve) => {
          const el = new Image();
          el.decoding = 'async';
          el.onload = () => resolve(el);
          el.onerror = () => {
            URL.revokeObjectURL(objectUrl);
            resolve(null);
          };
          el.src = objectUrl;
        });
        if (img) {
          loaded.push({
            id: `res-${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            name: file.name,
            objectUrl,
            image: img,
          });
        }
      }
      if (loaded.length > 0) {
        if (projectId === 'boesman-lc79-resistance') {
          replaceBoesmanResistancePhotos(
            [...boesmanResistancePhotosRef.current, ...loaded].slice(0, 45)
          );
        } else {
          replaceResistancePhotos([...resistancePhotosRef.current, ...loaded].slice(0, 45));
        }
        seekTo(0);
        setIsPlaying(true);
      }
    },
    [projectId, replaceResistancePhotos, replaceBoesmanResistancePhotos, seekTo]
  );

  const handleClearResistancePhotos = useCallback(() => {
    if (projectId === 'boesman-lc79-resistance') {
      replaceBoesmanResistancePhotos([]);
    } else {
      replaceResistancePhotos([]);
    }
  }, [projectId, replaceResistancePhotos, replaceBoesmanResistancePhotos]);

  const handleToggleKdpLayer = useCallback((key: keyof KdpLayerFlags) => {
    setKdpLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleChangeKdpCopy = useCallback((patch: Partial<KdpCustomCopy>) => {
    setKdpCopy((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleToggleKdpNuptseLayer = useCallback((key: keyof KdpNuptseLayerFlags) => {
    setKdpNuptseLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleChangeKdpNuptseCopy = useCallback((patch: Partial<KdpNuptseCustomCopy>) => {
    setKdpNuptseCopy((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleToggleKdpArrowsLayer = useCallback((key: keyof KdpArrowsLayerFlags) => {
    setKdpArrowsLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleChangeKdpArrowsCopy = useCallback((patch: Partial<KdpArrowsCustomCopy>) => {
    setKdpArrowsCopy((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleToggleCokeZeroLayer = useCallback((key: keyof CokeZeroLayerFlags) => {
    setCokeZeroLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleChangeCokeZeroCopy = useCallback((patch: Partial<CokeZeroCustomCopy>) => {
    setCokeZeroCopy((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleToggleSoftwareWowLayer = useCallback((key: keyof SoftwareWowLayerFlags) => {
    setSoftwareWowLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleChangeSoftwareWowCopy = useCallback((patch: Partial<SoftwareWowCustomCopy>) => {
    setSoftwareWowCopy((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleUploadSoftwareWowPhotos = useCallback(
    async (files: FileList) => {
      const fileArr = Array.from(files).filter((f) => f.type.startsWith('image/')).slice(0, 20);
      if (fileArr.length === 0) return;
      const loaded: LoadedDrivePhoto[] = [];
      for (const file of fileArr) {
        const objectUrl = URL.createObjectURL(file);
        const img = await new Promise<HTMLImageElement | null>((resolve) => {
          const el = new Image();
          el.decoding = 'async';
          el.onload = () => resolve(el);
          el.onerror = () => {
            URL.revokeObjectURL(objectUrl);
            resolve(null);
          };
          el.src = objectUrl;
        });
        if (img) {
          loaded.push({
            id: `sw-${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            name: file.name,
            objectUrl,
            image: img,
          });
        }
      }
      if (loaded.length > 0) {
        replaceSoftwareWowPhotos([...softwareWowPhotosRef.current, ...loaded].slice(0, 20));
      }
    },
    [replaceSoftwareWowPhotos]
  );

  const handleClearSoftwareWowPhotos = useCallback(() => {
    replaceSoftwareWowPhotos([]);
  }, [replaceSoftwareWowPhotos]);

  const softwareWowCustomImages = useMemo(
    () => softwareWowPhotos.map((p) => p.image),
    [softwareWowPhotos]
  );

  const handleToggleCambridgeAudioLayer = useCallback((key: keyof CambridgeAudioLayerFlags) => {
    setCambridgeAudioLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleChangeCambridgeAudioCopy = useCallback((patch: Partial<CambridgeAudioCustomCopy>) => {
    setCambridgeAudioCopy((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleUploadCambridgeAudioPhotos = useCallback(
    async (files: FileList) => {
      const fileArr = Array.from(files).filter((f) => f.type.startsWith('image/')).slice(0, 11);
      if (fileArr.length === 0) return;
      const loaded: LoadedDrivePhoto[] = [];
      for (const file of fileArr) {
        const objectUrl = URL.createObjectURL(file);
        const img = await new Promise<HTMLImageElement | null>((resolve) => {
          const el = new Image();
          el.decoding = 'async';
          el.onload = () => resolve(el);
          el.onerror = () => {
            URL.revokeObjectURL(objectUrl);
            resolve(null);
          };
          el.src = objectUrl;
        });
        if (img) {
          loaded.push({
            id: `ca-${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            name: file.name,
            objectUrl,
            image: img,
          });
        }
      }
      if (loaded.length > 0) {
        replaceCambridgeAudioPhotos([...cambridgeAudioPhotosRef.current, ...loaded].slice(0, 11));
      }
    },
    [replaceCambridgeAudioPhotos]
  );

  const handleClearCambridgeAudioPhotos = useCallback(() => {
    replaceCambridgeAudioPhotos([]);
  }, [replaceCambridgeAudioPhotos]);

  const cambridgeAudioCustomImages = useMemo(
    () => cambridgeAudioPhotos.map((p) => p.image),
    [cambridgeAudioPhotos]
  );

  const handleToggleVerticalIndexLayer = useCallback((key: keyof VerticalIndexLayerFlags) => {
    setVerticalIndexLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleChangeVerticalIndexCopy = useCallback((patch: Partial<VerticalIndexCustomCopy>) => {
    setVerticalIndexCopy((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleUploadVerticalIndexPhotos = useCallback(
    async (files: FileList) => {
      const fileArr = Array.from(files).filter((f) => f.type.startsWith('image/')).slice(0, 14);
      if (fileArr.length === 0) return;
      const loaded: LoadedDrivePhoto[] = [];
      for (const file of fileArr) {
        const objectUrl = URL.createObjectURL(file);
        const img = await new Promise<HTMLImageElement | null>((resolve) => {
          const el = new Image();
          el.decoding = 'async';
          el.onload = () => resolve(el);
          el.onerror = () => {
            URL.revokeObjectURL(objectUrl);
            resolve(null);
          };
          el.src = objectUrl;
        });
        if (img) {
          loaded.push({
            id: `vi-${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            name: file.name,
            objectUrl,
            image: img,
          });
        }
      }
      if (loaded.length > 0) {
        replaceVerticalIndexPhotos([...verticalIndexPhotosRef.current, ...loaded].slice(0, 14));
      }
    },
    [replaceVerticalIndexPhotos]
  );

  const handleClearVerticalIndexPhotos = useCallback(() => {
    replaceVerticalIndexPhotos([]);
  }, [replaceVerticalIndexPhotos]);

  const verticalIndexCustomImages = useMemo(
    () => verticalIndexPhotos.map((p) => p.image),
    [verticalIndexPhotos]
  );

  const handleToggleGeneralConditionLayer = useCallback(
    (key: keyof GeneralConditionLayerFlags) => {
      setGeneralConditionLayers((prev) => ({ ...prev, [key]: !prev[key] }));
    },
    []
  );

  const handleChangeGeneralConditionCopy = useCallback(
    (patch: Partial<GeneralConditionCustomCopy>) => {
      setGeneralConditionCopy((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleUploadGeneralConditionPhotos = useCallback(
    async (files: FileList) => {
      const fileArr = Array.from(files).filter((f) => f.type.startsWith('image/')).slice(0, 10);
      if (fileArr.length === 0) return;
      const loaded: LoadedDrivePhoto[] = [];
      for (const file of fileArr) {
        const objectUrl = URL.createObjectURL(file);
        const img = await new Promise<HTMLImageElement | null>((resolve) => {
          const el = new Image();
          el.decoding = 'async';
          el.onload = () => resolve(el);
          el.onerror = () => {
            URL.revokeObjectURL(objectUrl);
            resolve(null);
          };
          el.src = objectUrl;
        });
        if (img) {
          loaded.push({
            id: `gc-${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            name: file.name,
            objectUrl,
            image: img,
          });
        }
      }
      if (loaded.length > 0) {
        replaceGeneralConditionPhotos(
          [...generalConditionPhotosRef.current, ...loaded].slice(0, 10)
        );
      }
    },
    [replaceGeneralConditionPhotos]
  );

  const handleClearGeneralConditionPhotos = useCallback(() => {
    replaceGeneralConditionPhotos([]);
  }, [replaceGeneralConditionPhotos]);

  const generalConditionCustomImages = useMemo(
    () => generalConditionPhotos.map((p) => p.image),
    [generalConditionPhotos]
  );

  const handleToggleKdpCleanSealLayer = useCallback(
    (key: keyof KdpCleanSealLayerFlags) => {
      setKdpCleanSealLayers((prev) => ({ ...prev, [key]: !prev[key] }));
    },
    []
  );

  const handleChangeKdpCleanSealCopy = useCallback(
    (patch: Partial<KdpCleanSealCopy>) => {
      setKdpCleanSealCopy((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleUploadKdpPhotos = useCallback(
    async (files: FileList) => {
      const fileArr = Array.from(files).filter((f) => f.type.startsWith('image/')).slice(0, 12);
      if (fileArr.length === 0) return;
      const loaded: LoadedDrivePhoto[] = [];
      for (const file of fileArr) {
        const objectUrl = URL.createObjectURL(file);
        const img = await new Promise<HTMLImageElement | null>((resolve) => {
          const el = new Image();
          el.decoding = 'async';
          el.onload = () => resolve(el);
          el.onerror = () => {
            URL.revokeObjectURL(objectUrl);
            resolve(null);
          };
          el.src = objectUrl;
        });
        if (img) {
          loaded.push({
            id: `kdp-${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            name: file.name,
            objectUrl,
            image: img,
          });
        }
      }
      if (loaded.length > 0) {
        replaceKdpPhotos([...kdpPhotosRef.current, ...loaded].slice(0, 12));
        seekTo(0);
        setIsPlaying(true);
      }
    },
    [replaceKdpPhotos, seekTo]
  );

  const handleClearKdpPhotos = useCallback(() => {
    replaceKdpPhotos([]);
  }, [replaceKdpPhotos]);

  const kdpCustomImages = useMemo(() => kdpPhotos.map((p) => p.image), [kdpPhotos]);

  const resistanceCustomImages = useMemo(
    () => resistancePhotos.map((p) => p.image),
    [resistancePhotos]
  );

  const boesmanResistanceCustomImages = useMemo(
    () => boesmanResistancePhotos.map((p) => p.image),
    [boesmanResistancePhotos]
  );

  const handleUploadRunva13kPhoto = useCallback(
    (slotIndex: Runva13kSlotIndex, file: File) => {
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = typeof reader.result === 'string' ? reader.result : null;
        if (!dataUrl) return;
        const img = new Image();
        img.onload = () => {
          setRunva13kPhotos((prev) => {
            const next: Runva13kCustomPhotos = [...prev];
            next[slotIndex] = img;
            return next;
          });
          setRunva13kPhotoUrls((prev) => {
            const next: Runva13kPhotoUrls = [...prev];
            next[slotIndex] = dataUrl;
            return next;
          });
        };
        img.src = dataUrl;
      };
      reader.readAsDataURL(file);
    },
    []
  );

  const handleClearRunva13kPhoto = useCallback((slotIndex: Runva13kSlotIndex) => {
    setRunva13kPhotos((prev) => {
      const next: Runva13kCustomPhotos = [...prev];
      next[slotIndex] = null;
      return next;
    });
    setRunva13kPhotoUrls((prev) => {
      const next: Runva13kPhotoUrls = [...prev];
      next[slotIndex] = null;
      return next;
    });
  }, []);

  const handleTogglePowerOfLightLayer = useCallback((key: keyof PowerOfLightLayerFlags) => {
    setPowerOfLightLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleChangePowerOfLightCopy = useCallback((patch: Partial<PowerOfLightCustomCopy>) => {
    setPowerOfLightCopy((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleToggleAnyCaseLayer = useCallback((key: keyof AnyCaseLayerFlags) => {
    setAnyCaseLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleChangeAnyCaseCopy = useCallback((patch: Partial<AnyCaseCustomCopy>) => {
    setAnyCaseCopy((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleToggleRicoShowcaseLayer = useCallback((key: keyof RicoShowcaseLayerFlags) => {
    setRicoShowcaseLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleChangeRicoShowcaseCopy = useCallback((patch: Partial<RicoShowcaseCustomCopy>) => {
    setRicoShowcaseCopy((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleUploadRicoShowcasePhotos = useCallback(
    async (files: FileList) => {
      const fileArr = Array.from(files).filter((f) => f.type.startsWith('image/')).slice(0, 12);
      if (fileArr.length === 0) return;
      const loaded: LoadedDrivePhoto[] = [];
      for (const file of fileArr) {
        const objectUrl = URL.createObjectURL(file);
        const img = await new Promise<HTMLImageElement | null>((resolve) => {
          const el = new Image();
          el.decoding = 'async';
          el.onload = () => resolve(el);
          el.onerror = () => {
            URL.revokeObjectURL(objectUrl);
            resolve(null);
          };
          el.src = objectUrl;
        });
        if (img) {
          loaded.push({
            id: `rs-${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            name: file.name,
            objectUrl,
            image: img,
          });
        }
      }
      if (loaded.length > 0) {
        replaceRicoShowcasePhotos([...ricoShowcasePhotosRef.current, ...loaded].slice(0, 12));
      }
    },
    [replaceRicoShowcasePhotos]
  );

  const handleClearRicoShowcasePhotos = useCallback(() => {
    replaceRicoShowcasePhotos([]);
  }, [replaceRicoShowcasePhotos]);

  const ricoShowcaseCustomImages = useMemo(
    () => ricoShowcasePhotos.map((p) => p.image),
    [ricoShowcasePhotos]
  );

  const handleToggleAtcSignsLayer = useCallback((key: keyof AtcSignsLayerFlags) => {
    setAtcSignsLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleChangeAtcSignsCopy = useCallback((patch: Partial<AtcSignsCustomCopy>) => {
    setAtcSignsCopy((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleUploadAtcSignsPhotos = useCallback(
    async (files: FileList) => {
      const fileArr = Array.from(files).filter((f) => f.type.startsWith('image/')).slice(0, 6);
      if (fileArr.length === 0) return;
      const loaded: LoadedDrivePhoto[] = [];
      for (const file of fileArr) {
        const objectUrl = URL.createObjectURL(file);
        const img = await new Promise<HTMLImageElement | null>((resolve) => {
          const el = new Image();
          el.decoding = 'async';
          el.onload = () => resolve(el);
          el.onerror = () => {
            URL.revokeObjectURL(objectUrl);
            resolve(null);
          };
          el.src = objectUrl;
        });
        if (img) {
          loaded.push({
            id: `atc-${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            name: file.name,
            objectUrl,
            image: img,
          });
        }
      }
      if (loaded.length > 0) {
        replaceAtcSignsPhotos([...atcSignsPhotosRef.current, ...loaded].slice(0, 6));
      }
    },
    [replaceAtcSignsPhotos]
  );

  const handleClearAtcSignsPhotos = useCallback(() => {
    replaceAtcSignsPhotos([]);
  }, [replaceAtcSignsPhotos]);

  const atcSignsCustomImages = useMemo(
    () => atcSignsPhotos.map((p) => p.image),
    [atcSignsPhotos]
  );

  const handleToggleEfsXtremeLayer = useCallback((key: keyof EfsXtremeLayerFlags) => {
    setEfsXtremeLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleChangeEfsXtremeCopy = useCallback((patch: Partial<EfsXtremeCustomCopy>) => {
    setEfsXtremeCopy((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleUploadEfsXtremeShock = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : null;
      if (!dataUrl) return;
      const img = new Image();
      img.onload = () => {
        setEfsXtremeShockImg(img);
        setEfsXtremeShockUrl(dataUrl);
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  }, []);

  const handleClearEfsXtremeShock = useCallback(() => {
    setEfsXtremeShockImg(null);
    setEfsXtremeShockUrl(null);
  }, []);

  const handleToggleAorLogoLayer = useCallback((key: keyof AorLogoLayerFlags) => {
    setAorLogoLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleChangeAorLogoCopy = useCallback((patch: Partial<AorLogoCustomCopy>) => {
    setAorLogoCopy((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleUploadAorLogo = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : null;
      if (!dataUrl) return;
      const img = new Image();
      img.onload = () => {
        setAorLogoCustomImg(img);
        setAorLogoCustomUrl(dataUrl);
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  }, []);

  const handleClearAorLogo = useCallback(() => {
    setAorLogoCustomImg(null);
    setAorLogoCustomUrl(null);
  }, []);

  const handleToggleMetalCardsLayer = useCallback((key: keyof MetalCardsLayerFlags) => {
    setMetalCardsLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleChangeMetalCardsCopy = useCallback((patch: Partial<MetalCardsCustomCopy>) => {
    setMetalCardsCopy((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleUploadMetalCardSlot = useCallback((slot: MetalCardsSlotKey, file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : null;
      if (!dataUrl) return;
      const img = new Image();
      img.onload = () => {
        setMetalCardsImages((prev) => ({ ...prev, [slot]: img }));
        setMetalCardsUrls((prev) => ({ ...prev, [slot]: dataUrl }));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  }, []);

  const handleClearMetalCardSlot = useCallback((slot: MetalCardsSlotKey) => {
    setMetalCardsImages((prev) => ({ ...prev, [slot]: null }));
    setMetalCardsUrls((prev) => ({ ...prev, [slot]: null }));
  }, []);

  const handleToggleVariantWheelLayer = useCallback((key: keyof VariantWheelLayerFlags) => {
    setVariantWheelLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleChangeVariantWheelCopy = useCallback((patch: Partial<VariantWheelCustomCopy>) => {
    setVariantWheelCopy((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleUploadVariantWheelSlot = useCallback((slot: VariantWheelSlotKey, file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : null;
      if (!dataUrl) return;
      const img = new Image();
      img.onload = () => {
        setVariantWheelImages((prev) => ({ ...prev, [slot]: img }));
        setVariantWheelUrls((prev) => ({ ...prev, [slot]: dataUrl }));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  }, []);

  const handleClearVariantWheelSlot = useCallback((slot: VariantWheelSlotKey) => {
    setVariantWheelImages((prev) => ({ ...prev, [slot]: null }));
    setVariantWheelUrls((prev) => ({ ...prev, [slot]: null }));
  }, []);

  const handleToggleFuelCovertLayer = useCallback((key: keyof FuelCovertLayerFlags) => {
    setFuelCovertLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleChangeFuelCovertCopy = useCallback((patch: Partial<FuelCovertCustomCopy>) => {
    setFuelCovertCopy((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleUploadFuelCovertSlot = useCallback((slot: FuelCovertSlotKey, file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : null;
      if (!dataUrl) return;
      const img = new Image();
      img.onload = () => {
        setFuelCovertImages((prev) => ({ ...prev, [slot]: img }));
        setFuelCovertUrls((prev) => ({ ...prev, [slot]: dataUrl }));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  }, []);

  const handleClearFuelCovertSlot = useCallback((slot: FuelCovertSlotKey) => {
    setFuelCovertImages((prev) => ({ ...prev, [slot]: null }));
    setFuelCovertUrls((prev) => ({ ...prev, [slot]: null }));
  }, []);

  const handleToggleAlineDestinyLayer = useCallback((key: keyof AlineDestinyLayerFlags) => {
    setAlineDestinyLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleChangeAlineDestinyCopy = useCallback((patch: Partial<AlineDestinyCustomCopy>) => {
    setAlineDestinyCopy((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleUploadAlineDestinySlot = useCallback((slot: AlineDestinySlotKey, file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : null;
      if (!dataUrl) return;
      const img = new Image();
      img.onload = () => {
        setAlineDestinyImages((prev) => ({ ...prev, [slot]: img }));
        setAlineDestinyUrls((prev) => ({ ...prev, [slot]: dataUrl }));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  }, []);

  const handleClearAlineDestinySlot = useCallback((slot: AlineDestinySlotKey) => {
    setAlineDestinyImages((prev) => ({ ...prev, [slot]: null }));
    setAlineDestinyUrls((prev) => ({ ...prev, [slot]: null }));
  }, []);

  const handleToggleOrbitalCollapseLayer = useCallback(
    (key: keyof OrbitalCollapseLayerFlags) => {
      setOrbitalCollapseLayers((prev) => ({ ...prev, [key]: !prev[key] }));
    },
    []
  );

  const handleChangeOrbitalCollapseCopy = useCallback(
    (patch: Partial<OrbitalCollapseCustomCopy>) => {
      setOrbitalCollapseCopy((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleToggleHellaAntaresLayer = useCallback(
    (key: keyof HellaAntaresLayerFlags) => {
      setHellaAntaresLayers((prev) => ({ ...prev, [key]: !prev[key] }));
    },
    []
  );

  const handleChangeHellaAntaresCopy = useCallback(
    (patch: Partial<HellaAntaresCustomCopy>) => {
      setHellaAntaresCopy((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleToggleStickmanWalkLayer = useCallback(
    (key: keyof StickmanWalkLayerFlags) => {
      setStickmanWalkLayers((prev) => ({ ...prev, [key]: !prev[key] }));
    },
    []
  );

  const handleChangeStickmanWalkCopy = useCallback(
    (patch: Partial<StickmanWalkCustomCopy>) => {
      setStickmanWalkCopy((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleToggleSaBriefingLayer = useCallback(
    (key: keyof SaBriefingLayerFlags) => {
      setSaBriefingLayers((prev) => ({ ...prev, [key]: !prev[key] }));
    },
    []
  );

  const handleChangeSaBriefingCopy = useCallback(
    (patch: Partial<SaBriefingCustomCopy>) => {
      setSaBriefingCopy((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleToggleHelloFlipLayer = useCallback((key: keyof HelloFlipLayerFlags) => {
    setHelloFlipLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleChangeHelloFlipCopy = useCallback((patch: Partial<HelloFlipCustomCopy>) => {
    setHelloFlipCopy((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleToggleComingStretchLayer = useCallback(
    (key: keyof ComingStretchLayerFlags) => {
      setComingStretchLayers((prev) => ({ ...prev, [key]: !prev[key] }));
    },
    []
  );

  const handleChangeComingStretchCopy = useCallback(
    (patch: Partial<ComingStretchCustomCopy>) => {
      setComingStretchCopy((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleToggleComingRibbonsLayer = useCallback(
    (key: keyof ComingRibbonsLayerFlags) => {
      setComingRibbonsLayers((prev) => ({ ...prev, [key]: !prev[key] }));
    },
    []
  );

  const handleChangeComingRibbonsCopy = useCallback(
    (patch: Partial<ComingRibbonsCustomCopy>) => {
      setComingRibbonsCopy((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleToggleMaxxisRibbonLayer = useCallback(
    (key: keyof MaxxisRibbonLayerFlags) => {
      setMaxxisRibbonLayers((prev) => ({ ...prev, [key]: !prev[key] }));
    },
    []
  );

  const handleChangeMaxxisRibbonCopy = useCallback(
    (patch: Partial<MaxxisRibbonCustomCopy>) => {
      setMaxxisRibbonCopy((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleToggleRoyalMileLayer = useCallback(
    (key: keyof RoyalMileLayerFlags) => {
      setRoyalMileLayers((prev) => ({ ...prev, [key]: !prev[key] }));
    },
    []
  );

  const handleChangeRoyalMileCopy = useCallback(
    (patch: Partial<RoyalMileCustomCopy>) => {
      setRoyalMileCopy((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleUploadRoyalMileImage = useCallback((key: RoyalMileSlotKey, file: File) => {
    const url = URL.createObjectURL(file);
    setRoyalMileUrls((prev) => {
      const old = prev[key];
      if (old && old.startsWith('blob:')) URL.revokeObjectURL(old);
      return { ...prev, [key]: url };
    });
    const img = new Image();
    img.onload = () => {
      setRoyalMileImages((prev) => ({ ...prev, [key]: img }));
    };
    img.src = url;
  }, []);

  const handleClearRoyalMileImage = useCallback((key: RoyalMileSlotKey) => {
    setRoyalMileUrls((prev) => {
      const old = prev[key];
      if (old && old.startsWith('blob:')) URL.revokeObjectURL(old);
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setRoyalMileImages((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }, []);

  const handleToggleRoyalSpecLayer = useCallback(
    (key: keyof RoyalSpecLayerFlags) => {
      setRoyalSpecLayers((prev) => ({ ...prev, [key]: !prev[key] }));
    },
    []
  );

  const handleChangeRoyalSpecCopy = useCallback(
    (patch: Partial<RoyalSpecCustomCopy>) => {
      setRoyalSpecCopy((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleUploadRoyalSpecImage = useCallback(
    (key: keyof RoyalSpecCustomUrls, file: File) => {
      const url = URL.createObjectURL(file);
      setRoyalSpecUrls((prev) => {
        const old = prev[key];
        if (old && old.startsWith('blob:')) URL.revokeObjectURL(old);
        return { ...prev, [key]: url };
      });
      const img = new Image();
      img.onload = () => {
        setRoyalSpecImages((prev) => ({ ...prev, [key]: img }));
      };
      img.src = url;
    },
    []
  );

  const handleClearRoyalSpecImage = useCallback((key: keyof RoyalSpecCustomUrls) => {
    setRoyalSpecUrls((prev) => {
      const old = prev[key];
      if (old && old.startsWith('blob:')) URL.revokeObjectURL(old);
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setRoyalSpecImages((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }, []);

  const handleToggleFit15Layer = useCallback(
    (key: keyof FitOneFiveLayerFlags) => {
      setFit15Layers((prev) => ({ ...prev, [key]: !prev[key] }));
    },
    []
  );

  const handleChangeFit15Copy = useCallback(
    (patch: Partial<FitOneFiveCustomCopy>) => {
      setFit15Copy((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleJumpToHeroFrame = useCallback(
    (timeSeconds: number) => {
      setIsPlaying(false);
      seekTo(timeSeconds);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [seekTo]
  );

  const isKdpCampaign =
    projectId === 'krugersdorp-painters' ||
    projectId === 'kdp-roof-nuptse' ||
    projectId === 'kdp-roof-arrows' ||
    projectId === 'kdp-clean-seal-paint';

  const usesRealTrackPlayer =
    projectId === 'boesman-lc79-wagtail' ||
    projectId === 'wagtail-opener' ||
    projectId === 'illuzion-resistance' ||
    projectId === 'boesman-lc79-resistance' ||
    projectId === 'softwarewow-reel' ||
    projectId === 'vertical-accordion-index' ||
    projectId === 'generalcondition-exhibition' ||
    projectId === 'kdp-clean-seal-paint' ||
    projectId === 'power-of-light' ||
    projectId === 'any-case-orbit' ||
    projectId === 'rico-showcase-08' ||
    projectId === 'efs-xtreme-studio' ||
    projectId === 'aor-logo-reveal' ||
    projectId === 'metal-cards-3d' ||
    projectId === 'variant-wheel-3d' ||
    projectId === 'fuel-covert-editorial' ||
    projectId === 'aline-destiny-showcase' ||
    projectId === 'orbital-collapse-loop' ||
    ((isKdpCampaign || projectId === 'sa-stickman-briefing') && Boolean(customAudioUrl));
  const defaultProjectTrackUrl =
    projectId === 'boesman-lc79-resistance'
      ? BOESMAN_STOMP_ROCK_AUDIO_URL
      : projectId === 'illuzion-resistance'
      ? RESISTANCE_ORIGINAL_AUDIO_URL
      : projectId === 'softwarewow-reel'
      ? SOFTWAREWOW_REFERENCE_URL
      : projectId === 'vertical-accordion-index'
      ? VERTICAL_INDEX_REFERENCE_URL
      : projectId === 'generalcondition-exhibition'
      ? GENERAL_CONDITION_REFERENCE_URL
      : projectId === 'kdp-clean-seal-paint'
      ? KDP_CLEAN_SEAL_AUDIO_URL
      : projectId === 'power-of-light'
      ? POWER_OF_LIGHT_REFERENCE_URL
      : projectId === 'any-case-orbit'
      ? ANY_CASE_REFERENCE_URL
      : projectId === 'rico-showcase-08'
      ? RICO_SHOWCASE_REFERENCE_URL
      : projectId === 'efs-xtreme-studio'
      ? EFS_XTREME_REFERENCE_URL
      : projectId === 'aor-logo-reveal'
      ? AOR_LOGO_REFERENCE_URL
      : projectId === 'metal-cards-3d'
      ? METAL_CARDS_AUDIO_URL
      : projectId === 'variant-wheel-3d'
      ? VARIANT_WHEEL_REFERENCE_URL
      : projectId === 'fuel-covert-editorial'
      ? FUEL_COVERT_AUDIO_URL
      : projectId === 'aline-destiny-showcase'
      ? ALINE_DESTINY_AUDIO_URL
      : projectId === 'orbital-collapse-loop'
      ? ORBITAL_COLLAPSE_REFERENCE_URL
      : BOESMAN_ORIGINAL_AUDIO_URL;
  const activeRealTrackUrl = customAudioUrl ?? defaultProjectTrackUrl;

  // Keep the real soundtrack <audio> element frame-synced to the 60fps canvas timeline
  useEffect(() => {
    const audio = realAudioRef.current;
    if (!audio) return;

    const shouldPlay = usesRealTrackPlayer && audioSource === 'original' && isPlaying;
    audio.playbackRate = speed;
    audio.muted = !usesRealTrackPlayer || audioSource !== 'original';

    const modTime = ((currentTime % project.duration) + project.duration) % project.duration;
    if (projectId === 'kdp-clean-seal-paint' && usesRealTrackPlayer) {
      audio.volume = musicBedGain(modTime);
    } else if (projectId === 'metal-cards-3d' && usesRealTrackPlayer) {
      // Smooth 1.2s tail polish right after the Bar 21 (29.43s) final slam
      const tailRemaining = project.duration - modTime;
      audio.volume = tailRemaining < 1.2 ? Math.max(0, Math.min(1, tailRemaining / 1.2)) : 1;
    } else {
      audio.volume = 1;
    }

    if (shouldPlay) {
      const durAudio = audio.duration;
      const desiredTime = activeRealTrackOffset + modTime;
      const targetTime =
        Number.isFinite(durAudio) && durAudio > 0
          ? activeRealTrackOffset > 0
            ? Math.min(desiredTime, Math.max(0, durAudio - 0.05))
            : desiredTime % durAudio
          : desiredTime;
      if (Math.abs(audio.currentTime - targetTime) > 0.22) {
        try {
          audio.currentTime = targetTime;
        } catch {
          // ignore before metadata loads
        }
      }
      if (audio.paused) {
        audio.play().catch(() => {});
      }
    } else if (!audio.paused) {
      audio.pause();
    }
  }, [
    currentTime,
    isPlaying,
    speed,
    audioSource,
    usesRealTrackPlayer,
    project.duration,
    projectId,
    activeRealTrackUrl,
    activeRealTrackOffset,
  ]);

  const handleUploadCustomAudio = useCallback((file: File) => {
    if (customAudioUrlRef.current) {
      URL.revokeObjectURL(customAudioUrlRef.current);
    }
    const nextUrl = URL.createObjectURL(file);
    customAudioUrlRef.current = nextUrl;
    setCustomAudioUrl(nextUrl);
    setCustomAudioName(file.name);
    setAudioSource('original');
    setIsPlaying(true);
    const audio = realAudioRef.current;
    if (audio) {
      audio.src = nextUrl;
      audio.currentTime = timeRef.current;
      audio.muted = false;
      audio.play().catch(() => {});
    }
  }, []);

  const handleClearCustomAudio = useCallback(() => {
    if (customAudioUrlRef.current) {
      URL.revokeObjectURL(customAudioUrlRef.current);
      customAudioUrlRef.current = null;
    }
    setCustomAudioUrl(null);
    setCustomAudioName(null);
    const audio = realAudioRef.current;
    if (
      projectId === 'krugersdorp-painters' ||
      projectId === 'kdp-roof-nuptse' ||
      projectId === 'kdp-roof-arrows'
    ) {
      if (audio) {
        audio.pause();
        audio.muted = true;
      }
      setAudioSource('synth');
      return;
    }
    if (audio) {
      const nextOffset = projectId === 'metal-cards-3d' ? METAL_CARDS_AUDIO_OFFSET : 0;
      audio.src = defaultProjectTrackUrl;
      if (audioSource === 'original' && isPlaying) {
        audio.currentTime = nextOffset + timeRef.current;
        audio.play().catch(() => {});
      }
    }
  }, [audioSource, isPlaying, defaultProjectTrackUrl, projectId]);

  const cycleAudioSource = useCallback(() => {
    if (usesRealTrackPlayer) {
      if (audioSource === 'original') {
        realAudioRef.current?.pause();
        setAudioSource('muted');
      } else {
        setAudioSource('original');
        setIsPlaying(true);
        const audio = realAudioRef.current;
        if (audio) {
          try {
            audio.currentTime = activeRealTrackOffset + timeRef.current;
          } catch {
            // ignore before load
          }
          audio.muted = false;
          audio.play().catch(() => {});
        }
      }
      return;
    }

    setAudioSource((prev) => {
      if (prev === 'muted') return 'synth';
      if (prev === 'synth' && activeTab === 'compare') return 'original';
      return 'muted';
    });
  }, [activeTab, audioSource, usesRealTrackPlayer, activeRealTrackOffset]);

  const handleToggleBoesmanMusic = useCallback(() => {
    if (audioSource === 'original') {
      realAudioRef.current?.pause();
      setAudioSource('muted');
    } else {
      setAudioSource('original');
      setIsPlaying(true);
      const audio = realAudioRef.current;
      if (audio) {
        try {
          audio.currentTime = activeRealTrackOffset + timeRef.current;
        } catch {
          // ignore before metadata loads
        }
        audio.muted = false;
        audio.play().catch(() => {});
      }
    }
  }, [audioSource, activeRealTrackOffset]);

  useEffect(() => {
    if (!usesRealTrackPlayer && activeTab !== 'compare' && audioSource === 'original') {
      setAudioSource('synth');
    }
  }, [activeTab, audioSource, usesRealTrackPlayer]);

  useEffect(() => {
    if (projectId === 'kdp-clean-seal-paint') {
      setAudioSource('original');
    }
  }, [projectId]);

  const handleOpenExport = useCallback(() => {
    setIsPlaying(false);
    setExportModalOpen(true);
  }, []);

  // Unified render function bound to active project's state (used by both Stage & Offline Exporter)
  const renderActiveCanvasFrame = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      width: number,
      height: number,
      timeSec: number,
      aspect: AspectMode
    ) => {
      if (projectId === 'aesthetic-therapy') {
        renderAestheticFrame(ctx, width, height, timeSec, aestheticLayers, aestheticCopy, aspect);
      } else if (projectId === 'made-by-google-ix') {
        renderGoogleFrame(ctx, width, height, timeSec, googleLayers, googleCopy, aspect);
      } else if (projectId === 'dynamic-stomp-opener') {
        renderStompFrame(ctx, width, height, timeSec, stompLayers, stompCopy, aspect);
      } else if (projectId === 'absolute-offroad') {
        renderOffroadFrame(
          ctx,
          width,
          height,
          timeSec,
          offroadLayers,
          offroadCopy,
          aspect,
          offroadPhotos
        );
      } else if (projectId === 'skyscanner-motion') {
        renderSkyFrame(ctx, width, height, timeSec, skyLayers, skyCopy, aspect);
      } else if (projectId === 'autostore-flow') {
        renderAutoFrame(ctx, width, height, timeSec, autoLayers, autoCopy, aspect);
      } else if (projectId === 'minimal-kinetic') {
        renderMinimalFrame(ctx, width, height, timeSec, minimalLayers, minimalCopy, aspect);
      } else if (projectId === 'havoline-promo') {
        renderHavolineFrame(
          ctx,
          width,
          height,
          timeSec,
          havolineLayers,
          havolineCopy,
          aspect,
          havolineBottleImg
        );
      } else if (projectId === 'dodge-charger') {
        renderDodgeFrame(
          ctx,
          width,
          height,
          timeSec,
          dodgeLayers,
          dodgeCopy,
          aspect,
          dodgeHeroImg,
          dodgeProfileImg
        );
      } else if (projectId === 'winchin-bullbar') {
        renderWinchInAd1Frame(
          ctx,
          width,
          height,
          timeSec,
          winchinAd1Layers,
          winchinAd1Copy,
          aspect,
          winchinAd1Img
        );
      } else if (projectId === 'winchin-runva') {
        renderWinchInAd2Frame(
          ctx,
          width,
          height,
          timeSec,
          winchinAd2Layers,
          winchinAd2Copy,
          aspect,
          winchinAd2Img
        );
      } else if (projectId === 'winchin-overland') {
        renderWinchInAd3Frame(
          ctx,
          width,
          height,
          timeSec,
          winchinAd3Layers,
          winchinAd3Copy,
          aspect,
          winchinAd3OverlandImg,
          winchinAd3BakkieImg
        );
      } else if (projectId === 'winchin-turntable') {
        renderTurntableFrame(
          ctx,
          width,
          height,
          timeSec,
          turntableLayers,
          turntableCopy,
          aspect,
          turntablePhotos
        );
      } else if (projectId === 'winchin-runva-13000') {
        renderRunva13kFrame(
          ctx,
          width,
          height,
          timeSec,
          runva13kLayers,
          runva13kCopy,
          aspect,
          runva13kPhotos
        );
      } else if (projectId === 'winchin-runva-logo') {
        renderRunvaLogoFrame(ctx, width, height, timeSec, runvaLogoLayers, runvaLogoCopy);
      } else if (projectId === 'wagtail-opener') {
        renderWagtailFrame(ctx, width, height, timeSec, wagtailLayers, wagtailCopy);
      } else if (projectId === 'boesman-lc79-wagtail') {
        renderWagtailFrame(
          ctx,
          width,
          height,
          timeSec,
          boesmanWagtailLayers,
          boesmanWagtailCopy,
          wagtailCustomImages,
          true
        );
      } else if (projectId === 'boesman-lc79-resistance') {
        renderResistanceFrame(
          ctx,
          width,
          height,
          timeSec,
          boesmanResistanceLayers,
          boesmanResistanceCopy,
          aspect,
          boesmanResistanceCustomImages,
          true
        );
      } else if (projectId === 'krugersdorp-painters') {
        renderKdpFrame(
          ctx,
          width,
          height,
          timeSec,
          kdpLayers,
          kdpCopy,
          aspect,
          kdpCustomImages
        );
      } else if (projectId === 'kdp-roof-nuptse') {
        renderKdpNuptseFrame(ctx, width, height, timeSec, {
          layers: kdpNuptseLayers,
          customCopy: kdpNuptseCopy,
          customImages: kdpCustomImages,
        });
      } else if (projectId === 'kdp-roof-arrows') {
        renderKdpArrowsFrame(ctx, width, height, timeSec, {
          layers: kdpArrowsLayers,
          customCopy: kdpArrowsCopy,
          customImages: kdpCustomImages,
        });
      } else if (projectId === 'coca-cola-zero-caffeine') {
        renderCokeZeroFrame(
          ctx,
          width,
          height,
          timeSec,
          aspect,
          cokeZeroLayers,
          cokeZeroCopy
        );
      } else if (projectId === 'softwarewow-reel') {
        renderSoftwareWowFrame(
          ctx,
          width,
          height,
          timeSec,
          aspect,
          softwareWowLayers,
          softwareWowCopy,
          softwareWowCustomImages
        );
      } else if (projectId === 'cambridge-audio-carousel') {
        renderCambridgeAudioFrame(
          ctx,
          width,
          height,
          timeSec,
          aspect,
          cambridgeAudioLayers,
          cambridgeAudioCopy,
          cambridgeAudioCustomImages
        );
      } else if (projectId === 'vertical-accordion-index') {
        renderVerticalIndexFrame(
          ctx,
          width,
          height,
          timeSec,
          aspect,
          verticalIndexLayers,
          verticalIndexCopy,
          verticalIndexCustomImages
        );
      } else if (projectId === 'generalcondition-exhibition') {
        renderGeneralConditionFrame(
          ctx,
          width,
          height,
          timeSec,
          aspect,
          generalConditionLayers,
          generalConditionCopy,
          generalConditionCustomImages
        );
      } else if (projectId === 'kdp-clean-seal-paint') {
        renderKdpCleanSealFrame(
          ctx,
          width,
          height,
          timeSec,
          aspect,
          kdpCleanSealLayers,
          kdpCleanSealCopy,
          kdpCustomImages
        );
      } else if (projectId === 'power-of-light') {
        renderPowerOfLightFrame(
          ctx,
          width,
          height,
          timeSec,
          aspect,
          powerOfLightLayers,
          powerOfLightCopy
        );
      } else if (projectId === 'any-case-orbit') {
        renderAnyCaseFrame(
          ctx,
          width,
          height,
          timeSec,
          anyCaseLayers,
          anyCaseCopy
        );
      } else if (projectId === 'rico-showcase-08') {
        renderRicoShowcaseFrame(
          ctx,
          width,
          height,
          timeSec,
          ricoShowcaseLayers,
          ricoShowcaseCopy,
          ricoShowcaseCustomImages
        );
      } else if (projectId === 'atc-signs-showcase') {
        renderAtcSignsFrame(
          ctx,
          width,
          height,
          timeSec,
          atcSignsLayers,
          atcSignsCopy,
          atcSignsCustomImages
        );
      } else if (projectId === 'efs-xtreme-studio') {
        renderEfsXtremeFrame(
          ctx,
          width,
          height,
          timeSec,
          efsXtremeLayers,
          efsXtremeCopy,
          efsXtremeShockImg
        );
      } else if (projectId === 'aor-logo-reveal') {
        renderAorLogoFrame(
          ctx,
          width,
          height,
          timeSec,
          aorLogoLayers,
          aorLogoCopy,
          aorLogoCustomImg
        );
      } else if (projectId === 'metal-cards-3d') {
        renderMetalCardsFrame(
          ctx,
          width,
          height,
          timeSec,
          metalCardsLayers,
          metalCardsCopy,
          metalCardsImages
        );
      } else if (projectId === 'variant-wheel-3d') {
        renderVariantWheelFrame(
          ctx,
          width,
          height,
          timeSec,
          variantWheelLayers,
          variantWheelCopy,
          variantWheelImages
        );
      } else if (projectId === 'fuel-covert-editorial') {
        renderFuelCovertFrame(
          ctx,
          width,
          height,
          timeSec,
          fuelCovertLayers,
          fuelCovertCopy,
          fuelCovertImages
        );
      } else if (projectId === 'aline-destiny-showcase') {
        renderAlineDestinyFrame(
          ctx,
          width,
          height,
          timeSec,
          alineDestinyLayers,
          alineDestinyCopy,
          alineDestinyImages
        );
      } else if (projectId === 'orbital-collapse-loop') {
        renderOrbitalCollapseFrame(
          ctx,
          width,
          height,
          timeSec,
          orbitalCollapseLayers,
          orbitalCollapseCopy
        );
      } else if (projectId === 'hella-antares-showcase') {
        renderHellaAntaresFrame(
          ctx,
          width,
          height,
          timeSec,
          hellaAntaresLayers,
          hellaAntaresCopy,
          hellaAntaresImages
        );
      } else if (projectId === 'stickman-walk-loop') {
        renderStickmanWalkFrame(
          ctx,
          width,
          height,
          timeSec,
          stickmanWalkLayers,
          stickmanWalkCopy
        );
      } else if (projectId === 'sa-stickman-briefing') {
        renderSaBriefingFrame(
          ctx,
          width,
          height,
          timeSec,
          saBriefingLayers,
          saBriefingCopy
        );
      } else if (projectId === 'hello-flip-stack') {
        renderHelloFlipFrame(
          ctx,
          width,
          height,
          timeSec,
          helloFlipLayers,
          helloFlipCopy
        );
      } else if (projectId === 'coming-soon-stretch') {
        renderComingStretchFrame(
          ctx,
          width,
          height,
          timeSec,
          comingStretchLayers,
          comingStretchCopy
        );
      } else if (projectId === 'coming-soon-ribbons') {
        renderComingRibbonsFrame(
          ctx,
          width,
          height,
          timeSec,
          comingRibbonsLayers,
          comingRibbonsCopy
        );
      } else if (projectId === 'maxxis-razr-ribbon') {
        renderMaxxisRibbonFrame(
          ctx,
          width,
          height,
          timeSec,
          maxxisRibbonLayers,
          maxxisRibbonCopy
        );
      } else if (projectId === 'royal-black-mile') {
        renderRoyalMileFrame(
          ctx,
          width,
          height,
          timeSec,
          royalMileLayers,
          royalMileCopy,
          royalMileImages
        );
      } else if (projectId === 'royal-mile-spec-reel') {
        renderRoyalSpecFrame(
          ctx,
          width,
          height,
          timeSec,
          aspect,
          royalSpecLayers,
          royalSpecCopy,
          royalSpecImages
        );
      } else if (projectId === 'fit-one-five-kinetic') {
        renderFitOneFiveFrame(
          ctx,
          width,
          height,
          timeSec,
          aspect,
          fit15Layers,
          fit15Copy
        );
      } else {
        renderResistanceFrame(
          ctx,
          width,
          height,
          timeSec,
          resistanceLayers,
          resistanceCopy,
          aspect,
          resistanceCustomImages,
          false
        );
      }
    },
    [
      projectId,
      aestheticLayers,
      aestheticCopy,
      googleLayers,
      googleCopy,
      stompLayers,
      stompCopy,
      offroadLayers,
      offroadCopy,
      offroadPhotos,
      skyLayers,
      skyCopy,
      autoLayers,
      autoCopy,
      minimalLayers,
      minimalCopy,
      havolineLayers,
      havolineCopy,
      havolineBottleImg,
      dodgeLayers,
      dodgeCopy,
      dodgeHeroImg,
      dodgeProfileImg,
      winchinAd1Layers,
      winchinAd1Copy,
      winchinAd1Img,
      winchinAd2Layers,
      winchinAd2Copy,
      winchinAd2Img,
      winchinAd3Layers,
      winchinAd3Copy,
      winchinAd3OverlandImg,
      winchinAd3BakkieImg,
      turntableLayers,
      turntableCopy,
      turntablePhotos,
      runva13kLayers,
      runva13kCopy,
      runva13kPhotos,
      runvaLogoLayers,
      runvaLogoCopy,
      wagtailLayers,
      wagtailCopy,
      boesmanWagtailLayers,
      boesmanWagtailCopy,
      wagtailCustomImages,
      resistanceLayers,
      resistanceCopy,
      resistanceCustomImages,
      boesmanResistanceLayers,
      boesmanResistanceCopy,
      boesmanResistanceCustomImages,
      kdpLayers,
      kdpCopy,
      kdpNuptseLayers,
      kdpNuptseCopy,
      kdpArrowsLayers,
      kdpArrowsCopy,
      kdpCustomImages,
      cokeZeroLayers,
      cokeZeroCopy,
      softwareWowLayers,
      softwareWowCopy,
      softwareWowCustomImages,
      cambridgeAudioLayers,
      cambridgeAudioCopy,
      cambridgeAudioCustomImages,
      verticalIndexLayers,
      verticalIndexCopy,
      verticalIndexCustomImages,
      generalConditionLayers,
      generalConditionCopy,
      generalConditionCustomImages,
      kdpCleanSealLayers,
      kdpCleanSealCopy,
      powerOfLightLayers,
      powerOfLightCopy,
      anyCaseLayers,
      anyCaseCopy,
      ricoShowcaseLayers,
      ricoShowcaseCopy,
      ricoShowcaseCustomImages,
      atcSignsLayers,
      atcSignsCopy,
      atcSignsCustomImages,
      efsXtremeLayers,
      efsXtremeCopy,
      efsXtremeShockImg,
      aorLogoLayers,
      aorLogoCopy,
      aorLogoCustomImg,
      metalCardsLayers,
      metalCardsCopy,
      metalCardsImages,
      variantWheelLayers,
      variantWheelCopy,
      variantWheelImages,
      fuelCovertLayers,
      fuelCovertCopy,
      fuelCovertImages,
      alineDestinyLayers,
      alineDestinyCopy,
      alineDestinyImages,
      orbitalCollapseLayers,
      orbitalCollapseCopy,
      hellaAntaresLayers,
      hellaAntaresCopy,
      hellaAntaresImages,
      stickmanWalkLayers,
      stickmanWalkCopy,
      saBriefingLayers,
      saBriefingCopy,
      helloFlipLayers,
      helloFlipCopy,
      comingStretchLayers,
      comingStretchCopy,
      comingRibbonsLayers,
      comingRibbonsCopy,
      maxxisRibbonLayers,
      maxxisRibbonCopy,
      royalMileLayers,
      royalMileCopy,
      royalMileImages,
      royalSpecLayers,
      royalSpecCopy,
      royalSpecImages,
      fit15Layers,
      fit15Copy,
    ]
  );

  const renderActiveAudio = useCallback(
    (loops: number, sampleRate: number) => {
      if (projectId === 'aesthetic-therapy') {
        return renderOfflineAudioBuffer(loops, sampleRate);
      }
      if (projectId === 'made-by-google-ix') {
        return renderGoogleOfflineAudioBuffer(loops, sampleRate);
      }
      if (projectId === 'dynamic-stomp-opener') {
        return renderStompOfflineAudioBuffer(loops, sampleRate);
      }
      if (projectId === 'absolute-offroad') {
        return renderOffroadOfflineAudioBuffer(loops, sampleRate);
      }
      if (projectId === 'skyscanner-motion') {
        return renderSkyOfflineAudioBuffer(loops, sampleRate);
      }
      if (projectId === 'autostore-flow') {
        return renderAutoOfflineAudioBuffer(loops, sampleRate);
      }
      if (projectId === 'minimal-kinetic') {
        return renderMinimalOfflineAudioBuffer(loops, sampleRate);
      }
      if (projectId === 'havoline-promo') {
        return renderHavolineOfflineAudioBuffer(loops, sampleRate);
      }
      if (projectId === 'dodge-charger') {
        return renderDodgeOfflineAudioBuffer(loops, sampleRate);
      }
      if (projectId === 'winchin-bullbar') {
        return renderWinchInAd1OfflineAudioBuffer(loops, sampleRate);
      }
      if (projectId === 'winchin-runva') {
        return renderWinchInAd2OfflineAudioBuffer(loops, sampleRate);
      }
      if (projectId === 'winchin-overland') {
        return renderWinchInAd3OfflineAudioBuffer(loops, sampleRate);
      }
      if (projectId === 'winchin-turntable') {
        return renderTurntableOfflineAudioBuffer(loops, sampleRate);
      }
      if (projectId === 'winchin-runva-13000') {
        return renderRunva13kOfflineAudioBuffer(loops, sampleRate);
      }
      if (projectId === 'winchin-runva-logo') {
        return renderRunvaLogoOfflineAudioBuffer(loops, sampleRate);
      }
      if (projectId === 'krugersdorp-painters') {
        if (customAudioUrl) {
          return renderAudioTrackOfflineBuffer(
            customAudioUrl,
            project.duration,
            loops,
            sampleRate
          ).catch(() => renderKdpOfflineAudioBuffer(loops, sampleRate));
        }
        return renderKdpOfflineAudioBuffer(loops, sampleRate);
      }
      if (projectId === 'kdp-roof-nuptse') {
        if (customAudioUrl) {
          return renderAudioTrackOfflineBuffer(
            customAudioUrl,
            project.duration,
            loops,
            sampleRate
          ).catch(() => renderKdpNuptseOfflineAudioBuffer(loops, sampleRate));
        }
        return renderKdpNuptseOfflineAudioBuffer(loops, sampleRate);
      }
      if (projectId === 'kdp-roof-arrows') {
        if (customAudioUrl) {
          return renderAudioTrackOfflineBuffer(
            customAudioUrl,
            project.duration,
            loops,
            sampleRate
          ).catch(() => renderKdpArrowsOfflineAudioBuffer(loops, sampleRate));
        }
        return renderKdpArrowsOfflineAudioBuffer(loops, sampleRate);
      }
      if (projectId === 'coca-cola-zero-caffeine') {
        return renderCokeZeroOfflineAudioBuffer(loops, sampleRate);
      }
      if (projectId === 'softwarewow-reel') {
        return renderAudioTrackOfflineBuffer(
          activeRealTrackUrl,
          project.duration,
          loops,
          sampleRate
        ).catch(() => renderSoftwareWowOfflineAudioBuffer(loops, sampleRate));
      }
      if (projectId === 'cambridge-audio-carousel') {
        return renderCambridgeAudioOfflineAudioBuffer(loops, sampleRate);
      }
      if (projectId === 'vertical-accordion-index') {
        return renderAudioTrackOfflineBuffer(
          activeRealTrackUrl,
          project.duration,
          loops,
          sampleRate
        ).catch(() => renderVerticalIndexOfflineAudioBuffer(loops, sampleRate));
      }
      if (projectId === 'generalcondition-exhibition') {
        return renderAudioTrackOfflineBuffer(
          activeRealTrackUrl,
          project.duration,
          loops,
          sampleRate
        ).catch(() => renderGeneralConditionOfflineAudioBuffer(loops, sampleRate));
      }
      if (projectId === 'kdp-clean-seal-paint') {
        return renderKdpCleanSealScoredBuffer(
          activeRealTrackUrl,
          loops,
          sampleRate
        ).catch(() => renderKdpCleanSealOfflineAudioBuffer(loops, sampleRate));
      }
      if (projectId === 'power-of-light') {
        return renderAudioTrackOfflineBuffer(
          activeRealTrackUrl,
          project.duration,
          loops,
          sampleRate
        ).catch(() => renderPowerOfLightOfflineAudioBuffer(loops, sampleRate));
      }
      if (projectId === 'any-case-orbit') {
        return renderAudioTrackOfflineBuffer(
          activeRealTrackUrl,
          project.duration,
          loops,
          sampleRate
        ).catch(() => renderAnyCaseOfflineAudioBuffer(loops, sampleRate));
      }
      if (projectId === 'rico-showcase-08') {
        return renderAudioTrackOfflineBuffer(
          activeRealTrackUrl,
          project.duration,
          loops,
          sampleRate
        ).catch(() => renderRicoShowcaseOfflineAudioBuffer(loops, sampleRate));
      }
      if (projectId === 'atc-signs-showcase') {
        if (customAudioUrl) {
          return renderAudioTrackOfflineBuffer(
            customAudioUrl,
            project.duration,
            loops,
            sampleRate
          ).catch(() => renderAtcSignsOfflineAudioBuffer(loops, sampleRate));
        }
        return renderAtcSignsOfflineAudioBuffer(loops, sampleRate);
      }
      if (projectId === 'efs-xtreme-studio') {
        return renderAudioTrackOfflineBuffer(
          activeRealTrackUrl,
          project.duration,
          loops,
          sampleRate
        ).catch(() => renderEfsXtremeOfflineAudioBuffer(loops, sampleRate));
      }
      if (projectId === 'aor-logo-reveal') {
        return renderAudioTrackOfflineBuffer(
          activeRealTrackUrl,
          project.duration,
          loops,
          sampleRate
        ).catch(() => renderAorLogoOfflineAudioBuffer(loops, sampleRate));
      }
      if (projectId === 'metal-cards-3d') {
        if (audioSource === 'synth') {
          return renderMetalCardsOfflineAudioBuffer(loops, sampleRate);
        }
        return renderAudioTrackOfflineBuffer(
          activeRealTrackUrl,
          project.duration,
          loops,
          sampleRate,
          activeRealTrackOffset
        ).catch(() => renderMetalCardsOfflineAudioBuffer(loops, sampleRate));
      }
      if (projectId === 'variant-wheel-3d') {
        if (audioSource === 'synth') {
          return renderVariantWheelOfflineAudioBuffer(loops, sampleRate);
        }
        return renderAudioTrackOfflineBuffer(
          activeRealTrackUrl,
          project.duration,
          loops,
          sampleRate
        ).catch(() => renderVariantWheelOfflineAudioBuffer(loops, sampleRate));
      }
      if (projectId === 'fuel-covert-editorial') {
        if (audioSource === 'synth') {
          return renderFuelCovertOfflineAudioBuffer(loops, sampleRate);
        }
        return renderAudioTrackOfflineBuffer(
          activeRealTrackUrl,
          project.duration,
          loops,
          sampleRate
        ).catch(() => renderFuelCovertOfflineAudioBuffer(loops, sampleRate));
      }
      if (projectId === 'aline-destiny-showcase') {
        if (audioSource === 'synth') {
          return renderAlineDestinyOfflineAudioBuffer(loops, sampleRate);
        }
        return renderAudioTrackOfflineBuffer(
          activeRealTrackUrl,
          project.duration,
          loops,
          sampleRate
        ).catch(() => renderAlineDestinyOfflineAudioBuffer(loops, sampleRate));
      }
      if (projectId === 'orbital-collapse-loop') {
        if (audioSource === 'synth') {
          return renderOrbitalCollapseOfflineAudioBuffer(loops, sampleRate);
        }
        return renderAudioTrackOfflineBuffer(
          activeRealTrackUrl,
          project.duration,
          loops,
          sampleRate
        ).catch(() => renderOrbitalCollapseOfflineAudioBuffer(loops, sampleRate));
      }
      if (projectId === 'hella-antares-showcase') {
        return renderHellaAntaresOfflineAudioBuffer(loops, sampleRate);
      }
      if (projectId === 'stickman-walk-loop') {
        return renderStickmanWalkOfflineAudioBuffer(loops, sampleRate);
      }
      if (projectId === 'sa-stickman-briefing') {
        if (customAudioUrl && audioSource === 'original') {
          return renderAudioTrackOfflineBuffer(
            customAudioUrl,
            project.duration,
            loops,
            sampleRate
          ).catch(() => renderSaBriefingOfflineAudioBuffer(loops, sampleRate));
        }
        return renderSaBriefingOfflineAudioBuffer(loops, sampleRate);
      }
      if (projectId === 'royal-black-mile') {
        if (customAudioUrl) {
          return renderAudioTrackOfflineBuffer(
            customAudioUrl,
            project.duration,
            loops,
            sampleRate
          ).catch(() => renderRoyalMileOfflineAudioBuffer(loops, sampleRate));
        }
        return renderRoyalMileOfflineAudioBuffer(loops, sampleRate);
      }
      if (projectId === 'royal-mile-spec-reel') {
        if (customAudioUrl) {
          return renderAudioTrackOfflineBuffer(
            customAudioUrl,
            project.duration,
            loops,
            sampleRate
          ).catch(() => renderRoyalSpecOfflineAudioBuffer(sampleRate));
        }
        return renderRoyalSpecOfflineAudioBuffer(sampleRate);
      }
      if (projectId === 'fit-one-five-kinetic') {
        if (customAudioUrl) {
          return renderAudioTrackOfflineBuffer(
            customAudioUrl,
            project.duration,
            loops,
            sampleRate
          ).catch(() => renderFitOneFiveOfflineAudioBuffer(sampleRate));
        }
        if (audioSource === 'original') {
          return renderAudioTrackOfflineBuffer(
            project.referenceVideoUrl,
            project.duration,
            loops,
            sampleRate
          ).catch(() => renderFitOneFiveOfflineAudioBuffer(sampleRate));
        }
        return renderFitOneFiveOfflineAudioBuffer(sampleRate);
      }
      if (
        projectId === 'hello-flip-stack' ||
        projectId === 'coming-soon-stretch' ||
        projectId === 'coming-soon-ribbons' ||
        projectId === 'maxxis-razr-ribbon'
      ) {
        if (customAudioUrl) {
          return renderAudioTrackOfflineBuffer(
            customAudioUrl,
            project.duration,
            loops,
            sampleRate
          );
        }
        const totalFrames = Math.max(1, Math.round(project.duration * loops * sampleRate));
        const offline = new OfflineAudioContext(2, totalFrames, sampleRate);
        return offline.startRendering();
      }
      if (
        projectId === 'wagtail-opener' ||
        projectId === 'boesman-lc79-wagtail' ||
        projectId === 'illuzion-resistance' ||
        projectId === 'boesman-lc79-resistance'
      ) {
        return renderAudioTrackOfflineBuffer(
          activeRealTrackUrl,
          project.duration,
          loops,
          sampleRate
        ).catch(() =>
          projectId === 'wagtail-opener'
            ? renderWagtailOfflineAudioBuffer(loops, sampleRate)
            : projectId === 'boesman-lc79-wagtail'
            ? renderBoesmanOfflineAudioBuffer(loops, sampleRate)
            : renderResistanceOfflineAudioBuffer(loops, sampleRate)
        );
      }
      return renderResistanceOfflineAudioBuffer(loops, sampleRate);
    },
    [projectId, activeRealTrackUrl, activeRealTrackOffset, customAudioUrl, project.duration, audioSource]
  );

  const activeAct = useMemo(
    () =>
      projectId === 'aesthetic-therapy'
        ? getActiveAct(currentTime)
        : projectId === 'made-by-google-ix'
        ? getActiveGoogleAct(currentTime)
        : projectId === 'dynamic-stomp-opener'
        ? getActiveStompAct(currentTime)
        : projectId === 'absolute-offroad'
        ? getActiveOffroadAct(currentTime)
        : projectId === 'skyscanner-motion'
        ? getActiveSkyAct(currentTime)
        : projectId === 'autostore-flow'
        ? getActiveAutoAct(currentTime)
        : projectId === 'minimal-kinetic'
        ? getActiveMinimalAct(currentTime)
        : projectId === 'havoline-promo'
        ? getActiveHavolineAct(currentTime)
        : projectId === 'dodge-charger'
        ? getActiveDodgeAct(currentTime)
        : projectId === 'winchin-bullbar'
        ? getActiveWinchInAd1Act(currentTime)
        : projectId === 'winchin-runva'
        ? getActiveWinchInAd2Act(currentTime)
        : projectId === 'winchin-overland'
        ? getActiveWinchInAd3Act(currentTime)
        : projectId === 'winchin-turntable'
        ? getActiveTurntableAct(currentTime)
        : projectId === 'winchin-runva-13000'
        ? getActiveRunva13kAct(currentTime)
        : projectId === 'winchin-runva-logo'
        ? getActiveRunvaLogoAct(currentTime)
        : projectId === 'wagtail-opener'
        ? getActiveWagtailAct(currentTime)
        : projectId === 'boesman-lc79-wagtail'
        ? getActiveBoesmanWagtailAct(currentTime)
        : projectId === 'boesman-lc79-resistance'
        ? getActiveBoesmanResistanceAct(currentTime)
        : projectId === 'krugersdorp-painters'
        ? getActiveKdpAct(currentTime)
        : projectId === 'kdp-roof-nuptse'
        ? getActiveKdpNuptseAct(currentTime)
        : projectId === 'kdp-roof-arrows'
        ? getActiveKdpArrowsAct(currentTime)
        : projectId === 'coca-cola-zero-caffeine'
        ? getActiveCokeZeroAct(currentTime)
        : projectId === 'softwarewow-reel'
        ? getActiveSoftwareWowAct(currentTime)
        : projectId === 'cambridge-audio-carousel'
        ? getActiveCambridgeAudioAct(currentTime)
        : projectId === 'vertical-accordion-index'
        ? getActiveVerticalIndexAct(currentTime)
        : projectId === 'generalcondition-exhibition'
        ? getActiveGeneralConditionAct(currentTime)
        : projectId === 'kdp-clean-seal-paint'
        ? getActiveKdpCleanSealAct(currentTime)
        : projectId === 'power-of-light'
        ? getActivePowerOfLightAct(currentTime)
        : projectId === 'any-case-orbit'
        ? getActiveAnyCaseAct(currentTime)
        : projectId === 'rico-showcase-08'
        ? getActiveRicoShowcaseAct(currentTime)
        : projectId === 'atc-signs-showcase'
        ? getActiveAtcSignsAct(currentTime)
        : projectId === 'efs-xtreme-studio'
        ? getActiveEfsXtremeAct(currentTime)
        : projectId === 'aor-logo-reveal'
        ? getActiveAorLogoAct(currentTime)
        : projectId === 'metal-cards-3d'
        ? getActiveMetalCardsAct(currentTime)
        : projectId === 'variant-wheel-3d'
        ? getActiveVariantWheelAct(currentTime)
        : projectId === 'fuel-covert-editorial'
        ? getActiveFuelCovertAct(currentTime)
        : projectId === 'aline-destiny-showcase'
        ? getActiveAlineDestinyAct(currentTime)
        : projectId === 'orbital-collapse-loop'
        ? getActiveOrbitalCollapseAct(currentTime)
        : projectId === 'hella-antares-showcase'
        ? getActiveHellaAntaresAct(currentTime)
        : projectId === 'stickman-walk-loop'
        ? getActiveStickmanWalkAct(currentTime)
        : projectId === 'sa-stickman-briefing'
        ? getActiveSaBriefingAct(currentTime)
        : projectId === 'hello-flip-stack'
        ? getActiveHelloFlipAct(currentTime)
        : projectId === 'coming-soon-stretch'
        ? getActiveComingStretchAct(currentTime)
        : projectId === 'coming-soon-ribbons'
        ? getActiveComingRibbonsAct(currentTime)
        : projectId === 'maxxis-razr-ribbon'
        ? getActiveMaxxisRibbonAct(currentTime)
        : projectId === 'royal-black-mile'
        ? getActiveRoyalMileAct(currentTime)
        : projectId === 'royal-mile-spec-reel'
        ? getActiveRoyalSpecAct(currentTime)
        : projectId === 'fit-one-five-kinetic'
        ? getActiveFit15Act(currentTime)
        : getActiveResistanceAct(currentTime),
    [projectId, currentTime]
  );

  const currentFrame = Math.min(project.totalFrames, Math.floor(currentTime * TARGET_FPS) + 1);

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-100 flex flex-col">
      {/* 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-[#050505]/90 backdrop-blur-md border-b border-zinc-900">
        <div className="max-w-[1360px] mx-auto px-6 py-4 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Wordmark */}
          <a
            href="#stage"
            className="text-base font-semibold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            Motion Archive
          </a>

          {/* Zone 2: Clean single-line text navigation links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-400">
            <a href="#library" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Library
            </a>
            <button
              type="button"
              onClick={() => {
                setActiveTab('recreation');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'recreation' ? 'text-white' : ''
              }`}
            >
              Recreation
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('compare');
                setAspectMode(project.defaultAspect);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'compare' ? 'text-white' : ''
              }`}
            >
              Side-by-Side
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setActiveTab('mix-match');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'mix-match' ? 'text-white' : ''
              }`}
            >
              Mix & Match
            </button>
            <a href="#breakdown" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Breakdown
            </a>
          </nav>

          {/* Zone 3: 1 Primary CTA */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                if (activeTab === 'mix-match') {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                } else {
                  handleOpenExport();
                }
              }}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export Video
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main id="stage" className="flex-1 max-w-[1360px] w-full mx-auto px-6 pt-7 pb-16">
        {activeTab === 'mix-match' ? (
          <MixMatchStudio isActive={true} />
        ) : (
          <>
        {/* Active Study Sub-header & Mode Switcher (Immediately Above the Fold) */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 mb-1.5 font-mono tabular-nums">
              <span>{project.index} · Act {activeAct.number}: {activeAct.title}</span>
              <span aria-hidden="true">·</span>
              <span>{currentTime.toFixed(2)}s / {project.duration.toFixed(2)}s</span>
              <span aria-hidden="true">·</span>
              <span>Frame {String(currentFrame).padStart(4, '0')} / {project.totalFrames}</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-white [text-wrap:balance]">
              {project.title}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* View Mode Segmented Control */}
            <div className="inline-flex items-center p-1 bg-[#0B0B0F] border border-zinc-800/80 rounded-lg">
              <button
                type="button"
                onClick={() => setActiveTab('recreation')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'recreation'
                    ? 'bg-zinc-100 text-zinc-950'
                    : 'text-zinc-400 hover:text-zinc-100'
                }`}
              >
                Code Recreation
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('compare');
                  setAspectMode(project.defaultAspect);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'compare'
                    ? 'bg-zinc-100 text-zinc-950'
                    : 'text-zinc-400 hover:text-zinc-100'
                }`}
              >
                Side-by-Side Sync
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setActiveTab('mix-match');
                }}
                className="px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer text-blue-400 hover:text-blue-300"
              >
                Mix & Match Brain
              </button>
            </div>

            {/* Aspect Ratio Toggle */}
            {activeTab === 'recreation' && (
              <div className="inline-flex items-center p-1 bg-[#0B0B0F] border border-zinc-800/80 rounded-lg">
                <button
                  type="button"
                  onClick={() => setAspectMode('4:5')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    aspectMode === '4:5'
                      ? 'bg-zinc-800 text-white'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  4:5 Editorial
                </button>
                <button
                  type="button"
                  onClick={() => setAspectMode('1:1')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    aspectMode === '1:1'
                      ? 'bg-zinc-800 text-white'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  1:1 Square
                </button>
                <button
                  type="button"
                  onClick={() => setAspectMode('16:9')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    aspectMode === '16:9'
                      ? 'bg-zinc-800 text-white'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  16:9 Cinema
                </button>
                <button
                  type="button"
                  onClick={() => setAspectMode('9:16')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    aspectMode === '9:16'
                      ? 'bg-zinc-800 text-white'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  9:16 Reel
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Primary Workspace Grid: Stage + Live Inspector */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left / Center: Stage + Transport Controller */}
          <div className="lg:col-span-8 flex flex-col gap-5">
            {/* Synced Real Soundtrack Player (Original Video Track or Uploaded Envato MP3/WAV) */}
            <audio
              ref={realAudioRef}
              src={activeRealTrackUrl}
              preload="auto"
              playsInline
              className="hidden"
            />

            {/* Boesman LC79 Action Bar: Real Soundtrack + Envato MP3/WAV Uploader + Photo Drop */}
            {projectId === 'boesman-lc79-wagtail' && (
              <div className="bg-[#0B0B0F] border border-zinc-800/80 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={handleToggleBoesmanMusic}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      audioSource === 'original'
                        ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/50 hover:bg-emerald-600/30'
                        : 'bg-red-600 text-white hover:bg-red-500'
                    }`}
                  >
                    <Music className="w-3.5 h-3.5" />
                    {audioSource === 'original'
                      ? customAudioName
                        ? `Playing: ${customAudioName}`
                        : 'Playing Original Video Music'
                      : customAudioName
                      ? `Play: ${customAudioName}`
                      : 'Play Original Video Music'}
                  </button>

                  <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-200 hover:text-white bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    {customAudioName ? 'Swap MP3/WAV' : 'Upload Envato Audio'}
                    <input
                      type="file"
                      accept="audio/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          handleUploadCustomAudio(file);
                        }
                        e.target.value = '';
                      }}
                    />
                  </label>

                  {customAudioName && (
                    <button
                      type="button"
                      onClick={handleClearCustomAudio}
                      title="Revert to original video soundtrack"
                      className="p-2 text-zinc-400 hover:text-white bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg transition-colors cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <span className="text-[11px] font-mono text-zinc-400 hidden sm:inline">
                    {wagtailDrivePhotos.length > 0
                      ? `${wagtailDrivePhotos.length} Custom Photos`
                      : '31 LC79 Photos Built-In'}
                  </span>
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-200 hover:text-white bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    {wagtailDrivePhotos.length > 0 ? 'Add Photos' : 'Swap Photos'}
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files?.length) {
                          handleUploadLocalWagtailPhotos(e.target.files);
                        }
                        e.target.value = '';
                      }}
                    />
                  </label>

                  {wagtailDrivePhotos.length > 1 && (
                    <button
                      type="button"
                      onClick={handleShuffleWagtailPhotos}
                      className="inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium text-zinc-300 hover:text-white bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      title="Shuffle Boesman photo sequence"
                    >
                      <Shuffle className="w-3.5 h-3.5" />
                      Shuffle
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Project 18 & 19 Quick Soundtrack & Custom Photo Bar */}
            {(projectId === 'illuzion-resistance' || projectId === 'boesman-lc79-resistance') && (
              <div className="bg-[#0B0B0F] border border-zinc-800/80 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={handleToggleBoesmanMusic}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      audioSource === 'original'
                        ? 'bg-blue-600/20 text-blue-300 border border-blue-500/50 hover:bg-blue-600/30'
                        : projectId === 'boesman-lc79-resistance'
                        ? 'bg-red-600 text-white hover:bg-red-500'
                        : 'bg-blue-600 text-white hover:bg-blue-500'
                    }`}
                  >
                    <Music className="w-3.5 h-3.5" />
                    {audioSource === 'original'
                      ? customAudioName
                        ? `Playing: ${customAudioName}`
                        : projectId === 'boesman-lc79-resistance'
                        ? 'Playing 78 BPM Stomp Rock Track'
                        : 'Playing 128 BPM Original Track'
                      : customAudioName
                      ? `Play: ${customAudioName}`
                      : projectId === 'boesman-lc79-resistance'
                      ? 'Play 78 BPM Stomp Rock Track'
                      : 'Play 128 BPM Original Track'}
                  </button>

                  <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-200 hover:text-white bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    {customAudioName ? 'Swap Audio' : 'Upload Audio'}
                    <input
                      type="file"
                      accept="audio/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          handleUploadCustomAudio(file);
                        }
                        e.target.value = '';
                      }}
                    />
                  </label>

                  {customAudioName && (
                    <button
                      type="button"
                      onClick={handleClearCustomAudio}
                      title="Revert to original video soundtrack"
                      className="p-2 text-zinc-400 hover:text-white bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg transition-colors cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <span className="text-[11px] font-mono text-zinc-400 hidden sm:inline">
                    {(projectId === 'boesman-lc79-resistance'
                      ? boesmanResistancePhotos.length
                      : resistancePhotos.length) > 0
                      ? `${
                          projectId === 'boesman-lc79-resistance'
                            ? boesmanResistancePhotos.length
                            : resistancePhotos.length
                        } Custom Photos`
                      : projectId === 'boesman-lc79-resistance'
                      ? '31 LC79 Photos Built-In'
                      : '35 Neutral Plates Built-In'}
                  </span>
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-200 hover:text-white bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    {(projectId === 'boesman-lc79-resistance'
                      ? boesmanResistancePhotos.length
                      : resistancePhotos.length) > 0
                      ? 'Add Photos'
                      : 'Swap Photos'}
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files?.length) {
                          handleUploadResistancePhotos(e.target.files);
                        }
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>
              </div>
            )}

            {/* Projects 20–22 (Krugersdorp Painting Roof Suite) Quick Switcher, Roof Photos & Soundtrack Bar */}
            {isKdpCampaign && (
              <div className="bg-[#0B0B0F] border border-zinc-800/80 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <div className="inline-flex items-center bg-black/70 border border-zinc-800 rounded-lg p-0.5 mr-1">
                    {(
                      [
                        { id: 'krugersdorp-painters' as ProjectId, label: '20 · Modular' },
                        { id: 'kdp-roof-nuptse' as ProjectId, label: '21 · Roof Grid' },
                        { id: 'kdp-roof-arrows' as ProjectId, label: '22 · Dual-Arrow' },
                      ]
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => handleSelectProject(tab.id)}
                        className={`px-2.5 py-1.5 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                          projectId === tab.id
                            ? 'bg-zinc-800 text-white'
                            : 'text-zinc-400 hover:text-zinc-200'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (customAudioUrl) {
                        handleToggleBoesmanMusic();
                      } else {
                        setAudioSource((prev) => (prev === 'synth' ? 'muted' : 'synth'));
                      }
                    }}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      (customAudioUrl ? audioSource === 'original' : audioSource === 'synth')
                        ? 'bg-amber-600/20 text-amber-300 border border-amber-500/50 hover:bg-amber-600/30'
                        : 'bg-[#C85A32] text-white hover:bg-[#b54e28]'
                    }`}
                  >
                    <Music className="w-3.5 h-3.5" />
                    {customAudioName
                      ? audioSource === 'original'
                        ? `Playing: ${customAudioName}`
                        : `Play: ${customAudioName}`
                      : audioSource === 'synth'
                      ? projectId === 'kdp-roof-nuptse'
                        ? 'Playing 120 BPM Sub-Bass Audio'
                        : projectId === 'kdp-roof-arrows'
                        ? 'Playing Kinetic Shutter Audio'
                        : 'Playing Architectural Audio'
                      : projectId === 'kdp-roof-nuptse'
                      ? 'Play 120 BPM Sub-Bass Audio'
                      : projectId === 'kdp-roof-arrows'
                      ? 'Play Kinetic Shutter Audio'
                      : 'Play Architectural Audio'}
                  </button>
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-200 hover:text-white bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    {customAudioName ? 'Swap Music' : 'Add Music Track'}
                    <input
                      type="file"
                      accept="audio/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleUploadCustomAudio(file);
                        e.target.value = '';
                      }}
                    />
                  </label>
                  {customAudioName && (
                    <button
                      type="button"
                      onClick={handleClearCustomAudio}
                      title="Revert to built-in campaign audio"
                      className="p-2 text-zinc-400 hover:text-white bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg transition-colors cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <span className="text-[11px] font-mono text-zinc-400 hidden sm:inline">
                    {kdpPhotos.length > 0
                      ? `${kdpPhotos.length} Custom Roof Photos`
                      : projectId === 'kdp-roof-nuptse'
                      ? '9 Roof Plates + Official KDP Logo'
                      : projectId === 'kdp-roof-arrows'
                      ? '7 Roof Plates + Official KDP Logo'
                      : '5 Roof Plates + Official KDP Logo'}
                  </span>
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-200 hover:text-white bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    {kdpPhotos.length > 0 ? 'Add Roof Photos' : 'Swap Roof Photos'}
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files?.length) handleUploadKdpPhotos(e.target.files);
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>
              </div>
            )}

            {/* Project 23 (Coca-Cola Zero Sugar Zero Caffeine) Quick Audio Action Bar */}
            {projectId === 'coca-cola-zero-caffeine' && (
              <div className="bg-[#0B0B0F] border border-zinc-800/80 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                  <button
                    type="button"
                    onClick={() => setAudioSource((prev) => (prev === 'synth' ? 'muted' : 'synth'))}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      audioSource === 'synth'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50 hover:bg-amber-500/30'
                        : 'bg-[#E61D2B] text-white hover:bg-[#cf1926]'
                    }`}
                  >
                    <Music className="w-3.5 h-3.5" />
                    {audioSource === 'synth'
                      ? 'Playing 128 BPM Tab-Pop & Fizz Audio'
                      : 'Play 128 BPM Tab-Pop & Fizz Audio'}
                  </button>
                  <span className="text-xs text-zinc-400 hidden sm:inline">
                    15.0s Original Evening Spot · 0g Sugar · 0mg Caffeine · 0 Calories
                  </span>
                </div>
                <span className="text-[11px] font-mono text-zinc-500 whitespace-nowrap shrink-0">
                  5 Studio Plates · 128 BPM
                </span>
              </div>
            )}

            {/* Project 24 (SoftwareWOW! Ordinary Design Reel) Quick Audio & Side-by-Side Bar */}
            {projectId === 'softwarewow-reel' && (
              <div className="bg-[#0B0B0F] border border-zinc-800/80 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={handleToggleBoesmanMusic}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      audioSource === 'original'
                        ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/50 hover:bg-indigo-500/30'
                        : 'bg-[#5F5ACC] text-white hover:bg-[#504bb8]'
                    }`}
                  >
                    <Music className="w-3.5 h-3.5" />
                    {audioSource === 'original'
                      ? 'Playing 107.1 BPM Original Audio'
                      : 'Play 107.1 BPM Original Audio'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setAudioSource((prev) => (prev === 'synth' ? 'muted' : 'synth'))
                    }
                    className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      audioSource === 'synth'
                        ? 'bg-pink-500/20 text-pink-300 border-pink-500/50'
                        : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800'
                    }`}
                  >
                    {audioSource === 'synth' ? 'Synth 107 BPM On' : 'Synth 107 BPM'}
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-200 hover:text-white bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    {softwareWowPhotos.length > 0
                      ? `${softwareWowPhotos.length} Card Images`
                      : 'Swap Card Images'}
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files?.length) {
                          handleUploadSoftwareWowPhotos(e.target.files);
                        }
                        e.target.value = '';
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab((prev) => (prev === 'compare' ? 'recreation' : 'compare'));
                      setAspectMode('9:16');
                    }}
                    className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                      activeTab === 'compare'
                        ? 'bg-white text-zinc-950 border-white'
                        : 'bg-zinc-900 text-zinc-200 hover:text-white border-zinc-700/80'
                    }`}
                  >
                    {activeTab === 'compare' ? 'Exit Side-by-Side' : 'Side-by-Side vs Original'}
                  </button>
                </div>
              </div>
            )}

            {/* Project 25 (Cambridge Audio Modular Hi-Fi Carousel) Quick Audio & Side-by-Side Bar */}
            {projectId === 'cambridge-audio-carousel' && (
              <div className="bg-[#0B0B0F] border border-zinc-800/80 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={() =>
                      setAudioSource((prev) => (prev === 'synth' ? 'muted' : 'synth'))
                    }
                    className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      audioSource === 'synth'
                        ? 'bg-zinc-100 text-zinc-950 hover:bg-white'
                        : 'bg-zinc-900 text-zinc-200 hover:text-white border border-zinc-700/80'
                    }`}
                  >
                    <Music className="w-3.5 h-3.5" />
                    {audioSource === 'synth'
                      ? 'Hi-Fi Detent Audio On'
                      : 'Enable Hi-Fi Detent Audio'}
                  </button>
                  <span className="text-[11px] font-mono text-zinc-500 whitespace-nowrap">
                    11 Cards · 1.50s Stepped Detent Loop (Native Silent Source)
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-200 hover:text-white bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    {cambridgeAudioPhotos.length > 0
                      ? `${cambridgeAudioPhotos.length} Lifestyle Photos`
                      : 'Swap Card Photos'}
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files?.length) {
                          handleUploadCambridgeAudioPhotos(e.target.files);
                        }
                        e.target.value = '';
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab((prev) => (prev === 'compare' ? 'recreation' : 'compare'));
                      setAspectMode('16:9');
                    }}
                    className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                      activeTab === 'compare'
                        ? 'bg-white text-zinc-950 border-white'
                        : 'bg-zinc-900 text-zinc-200 hover:text-white border-zinc-700/80'
                    }`}
                  >
                    {activeTab === 'compare' ? 'Exit Side-by-Side' : 'Side-by-Side vs Original'}
                  </button>
                </div>
              </div>
            )}

            {/* Project 26 (Editorial Vertical Accordion Index) Quick Audio & Side-by-Side Bar */}
            {projectId === 'vertical-accordion-index' && (
              <div className="bg-[#0B0B0F] border border-zinc-800/80 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={handleToggleBoesmanMusic}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      audioSource === 'original'
                        ? 'bg-orange-500/20 text-orange-300 border border-orange-500/50 hover:bg-orange-500/30'
                        : 'bg-[#C43100] text-white hover:bg-[#ad2b00]'
                    }`}
                  >
                    <Music className="w-3.5 h-3.5" />
                    {audioSource === 'original'
                      ? 'Playing Original 140 BPM Audio'
                      : 'Play Original 140 BPM Audio'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setAudioSource((prev) => (prev === 'synth' ? 'muted' : 'synth'))
                    }
                    className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      audioSource === 'synth'
                        ? 'bg-zinc-100 text-zinc-950 border-white'
                        : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800'
                    }`}
                  >
                    {audioSource === 'synth' ? 'Synth 140 BPM On' : 'Synth 140 BPM'}
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-200 hover:text-white bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    {verticalIndexPhotos.length > 0
                      ? `${verticalIndexPhotos.length} Slot Photos`
                      : 'Swap Slot Photos'}
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files?.length) {
                          handleUploadVerticalIndexPhotos(e.target.files);
                        }
                        e.target.value = '';
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab((prev) => (prev === 'compare' ? 'recreation' : 'compare'));
                      setAspectMode('9:16');
                    }}
                    className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                      activeTab === 'compare'
                        ? 'bg-white text-zinc-950 border-white'
                        : 'bg-zinc-900 text-zinc-200 hover:text-white border-zinc-700/80'
                    }`}
                  >
                    {activeTab === 'compare' ? 'Exit Side-by-Side' : 'Side-by-Side vs Original'}
                  </button>
                </div>
              </div>
            )}

            {/* Project 27 (General Condition: Spatial Exhibition Reel) Quick Audio & Side-by-Side Bar */}
            {projectId === 'generalcondition-exhibition' && (
              <div className="bg-[#0B0B0F] border border-zinc-800/80 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={handleToggleBoesmanMusic}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      audioSource === 'original'
                        ? 'bg-red-500/20 text-red-300 border border-red-500/50 hover:bg-red-500/30'
                        : 'bg-[#B92622] text-white hover:bg-[#9f201d]'
                    }`}
                  >
                    <Music className="w-3.5 h-3.5" />
                    {audioSource === 'original'
                      ? 'Playing Original 84 BPM Audio'
                      : 'Play Original 84 BPM Audio'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setAudioSource((prev) => (prev === 'synth' ? 'muted' : 'synth'))
                    }
                    className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      audioSource === 'synth'
                        ? 'bg-zinc-100 text-zinc-950 border-white'
                        : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800'
                    }`}
                  >
                    {audioSource === 'synth' ? 'Synth 84 BPM On' : 'Synth 84 BPM'}
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-200 hover:text-white bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    {generalConditionPhotos.length > 0
                      ? `${generalConditionPhotos.length} Exhibition Photos`
                      : 'Swap Exhibition Photos'}
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files?.length) {
                          handleUploadGeneralConditionPhotos(e.target.files);
                        }
                        e.target.value = '';
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab((prev) => (prev === 'compare' ? 'recreation' : 'compare'));
                      setAspectMode('9:16');
                    }}
                    className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                      activeTab === 'compare'
                        ? 'bg-white text-zinc-950 border-white'
                        : 'bg-zinc-900 text-zinc-200 hover:text-white border-zinc-700/80'
                    }`}
                  >
                    {activeTab === 'compare' ? 'Exit Side-by-Side' : 'Side-by-Side vs Original'}
                  </button>
                </div>
              </div>
            )}

            {/* Project 29 (Power of Light: Chromatic Slit & Orb) Quick Audio & Side-by-Side Bar */}
            {projectId === 'power-of-light' && (
              <div className="bg-[#0B0B0F] border border-zinc-800/80 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={handleToggleBoesmanMusic}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      audioSource === 'original'
                        ? 'bg-blue-500/20 text-blue-300 border border-blue-500/50 hover:bg-blue-500/30'
                        : 'bg-blue-600 text-white hover:bg-blue-500'
                    }`}
                  >
                    <Music className="w-3.5 h-3.5" />
                    {audioSource === 'original'
                      ? 'Playing Original Audio'
                      : 'Play Original Audio'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setAudioSource((prev) => (prev === 'synth' ? 'muted' : 'synth'))
                    }
                    className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      audioSource === 'synth'
                        ? 'bg-zinc-100 text-zinc-950 border-white'
                        : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800'
                    }`}
                  >
                    {audioSource === 'synth' ? 'Synth 156 BPM On' : 'Synth 156 BPM'}
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab((prev) => (prev === 'compare' ? 'recreation' : 'compare'));
                      setAspectMode('1:1');
                    }}
                    className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                      activeTab === 'compare'
                        ? 'bg-white text-zinc-950 border-white'
                        : 'bg-zinc-900 text-zinc-200 hover:text-white border-zinc-700/80'
                    }`}
                  >
                    {activeTab === 'compare' ? 'Exit Side-by-Side' : 'Side-by-Side vs Original'}
                  </button>
                </div>
              </div>
            )}

            {/* Project 30 (Any Case / Any Need: 3D Obsidian Ring) Quick Audio & Side-by-Side Bar */}
            {projectId === 'any-case-orbit' && (
              <div className="bg-[#0B0B0F] border border-zinc-800/80 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={handleToggleBoesmanMusic}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      audioSource === 'original'
                        ? 'bg-blue-500/20 text-blue-300 border border-blue-500/50 hover:bg-blue-500/30'
                        : 'bg-blue-600 text-white hover:bg-blue-500'
                    }`}
                  >
                    <Music className="w-3.5 h-3.5" />
                    {audioSource === 'original'
                      ? 'Playing Original Audio'
                      : 'Play Original Audio'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setAudioSource((prev) => (prev === 'synth' ? 'muted' : 'synth'))
                    }
                    className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      audioSource === 'synth'
                        ? 'bg-zinc-100 text-zinc-950 border-white'
                        : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800'
                    }`}
                  >
                    {audioSource === 'synth' ? 'Procedural SFX On' : 'Procedural SFX'}
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab((prev) => (prev === 'compare' ? 'recreation' : 'compare'));
                      setAspectMode('9:16');
                    }}
                    className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                      activeTab === 'compare'
                        ? 'bg-white text-zinc-950 border-white'
                        : 'bg-zinc-900 text-zinc-200 hover:text-white border-zinc-700/80'
                    }`}
                  >
                    {activeTab === 'compare' ? 'Exit Side-by-Side' : 'Side-by-Side vs Original'}
                  </button>
                </div>
              </div>
            )}

            {/* Project 31 (Rico® Showcase 08: Swiss Portfolio Grid) Quick Audio & Photo Bar */}
            {projectId === 'rico-showcase-08' && (
              <div className="bg-[#0B0B0F] border border-zinc-800/80 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={() =>
                      setAudioSource((prev) => (prev === 'synth' ? 'muted' : 'synth'))
                    }
                    className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      audioSource === 'synth'
                        ? 'bg-blue-500/20 text-blue-300 border border-blue-500/50 hover:bg-blue-500/30'
                        : 'bg-blue-600 text-white hover:bg-blue-500'
                    }`}
                  >
                    <Music className="w-3.5 h-3.5" />
                    {audioSource === 'synth'
                      ? 'Playing Swiss Percussion Audio'
                      : 'Play Swiss Percussion Audio'}
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleBoesmanMusic}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      audioSource === 'original'
                        ? 'bg-zinc-100 text-zinc-950 border-white'
                        : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800'
                    }`}
                  >
                    {audioSource === 'original' ? 'Original Audio On' : 'Original Track'}
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-zinc-700/80 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 cursor-pointer transition-colors whitespace-nowrap">
                    <Upload className="w-3.5 h-3.5" />
                    {ricoShowcasePhotos.length > 0
                      ? `${ricoShowcasePhotos.length} Portfolio Photos`
                      : 'Swap Grid Photos'}
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files?.length) handleUploadRicoShowcasePhotos(e.target.files);
                        e.target.value = '';
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab((prev) => (prev === 'compare' ? 'recreation' : 'compare'));
                      setAspectMode('4:5');
                    }}
                    className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                      activeTab === 'compare'
                        ? 'bg-white text-zinc-950 border-white'
                        : 'bg-zinc-900 text-zinc-200 hover:text-white border-zinc-700/80'
                    }`}
                  >
                    {activeTab === 'compare' ? 'Exit Side-by-Side' : 'Side-by-Side'}
                  </button>
                </div>
              </div>
            )}

            {/* Project 32 (Alberton Tyre Clinic: 6 Signs To Visit Us) Quick Action Bar */}
            {projectId === 'atc-signs-showcase' && (
              <div className="bg-[#0B0B0F] border border-zinc-800/80 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={() =>
                      setAudioSource((prev) => (prev === 'synth' ? 'muted' : 'synth'))
                    }
                    className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      audioSource === 'synth'
                        ? 'bg-blue-500/20 text-blue-300 border border-blue-500/50 hover:bg-blue-500/30'
                        : 'bg-blue-600 text-white hover:bg-blue-500'
                    }`}
                  >
                    <Music className="w-3.5 h-3.5" />
                    {audioSource === 'synth'
                      ? 'Playing Swiss Percussion Audio'
                      : 'Play Swiss Percussion Audio'}
                  </button>
                  <span className="text-[11px] font-mono text-zinc-400 px-1.5">
                    6 Real ATC Photos · 4:5 Native · 15.0s
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-zinc-700/80 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 cursor-pointer transition-colors whitespace-nowrap">
                    <Upload className="w-3.5 h-3.5" />
                    {atcSignsPhotos.length > 0
                      ? `${atcSignsPhotos.length} Custom Photos`
                      : 'Swap Sign Photos'}
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files?.length) handleUploadAtcSignsPhotos(e.target.files);
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>
              </div>
            )}

            {/* Project 33 (EFS X-Treme: Obsidian Studio Shock Reveal) Quick Action Bar */}
            {projectId === 'efs-xtreme-studio' && (
              <div className="bg-[#0B0B0F] border border-zinc-800/80 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={handleToggleBoesmanMusic}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      audioSource === 'original'
                        ? 'bg-blue-500/20 text-blue-300 border border-blue-500/50 hover:bg-blue-500/30'
                        : 'bg-blue-600 text-white hover:bg-blue-500'
                    }`}
                  >
                    <Music className="w-3.5 h-3.5" />
                    {audioSource === 'original' ? 'Original Blues-Rock On' : 'Play Original Track'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setAudioSource((prev) => (prev === 'synth' ? 'muted' : 'synth'))
                    }
                    className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      audioSource === 'synth'
                        ? 'bg-zinc-100 text-zinc-950 border-white'
                        : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800'
                    }`}
                  >
                    {audioSource === 'synth' ? 'Synth Stomp On' : 'Synth Stomp'}
                  </button>
                  <span className="text-[11px] font-mono text-zinc-400 px-1.5">
                    Real EFS X-Treme Cutout · 9:16 Native · 11.23s
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-zinc-700/80 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 cursor-pointer transition-colors whitespace-nowrap">
                    <Upload className="w-3.5 h-3.5" />
                    {efsXtremeShockUrl ? 'Custom PNG Active' : 'Swap Shock PNG'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleUploadEfsXtremeShock(f);
                        e.target.value = '';
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab((prev) => (prev === 'compare' ? 'recreation' : 'compare'));
                      setAspectMode('9:16');
                    }}
                    className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                      activeTab === 'compare'
                        ? 'bg-white text-zinc-950 border-white'
                        : 'bg-zinc-900 text-zinc-200 hover:text-white border-zinc-700/80'
                    }`}
                  >
                    {activeTab === 'compare' ? 'Exit Side-by-Side' : 'Side-by-Side vs Original'}
                  </button>
                </div>
              </div>
            )}

            {/* Project 34 (Absolute Offroad AOR: Kinetic Monogram Reveal) Quick Action Bar */}
            {projectId === 'aor-logo-reveal' && (
              <div className="bg-[#0B0B0F] border border-zinc-800/80 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={handleToggleBoesmanMusic}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      audioSource === 'original'
                        ? 'bg-blue-500/20 text-blue-300 border border-blue-500/50 hover:bg-blue-500/30'
                        : 'bg-blue-600 text-white hover:bg-blue-500'
                    }`}
                  >
                    <Music className="w-3.5 h-3.5" />
                    {audioSource === 'original' ? 'Original Audio On' : 'Play Original Track'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setAudioSource((prev) => (prev === 'synth' ? 'muted' : 'synth'))
                    }
                    className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      audioSource === 'synth'
                        ? 'bg-zinc-100 text-zinc-950 border-white'
                        : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800'
                    }`}
                  >
                    {audioSource === 'synth' ? 'Synth Sting On' : 'Synth Sting'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleAorLogoLayer('darkStudioInvert')}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      aorLogoLayers.darkStudioInvert
                        ? 'bg-zinc-100 text-zinc-950 border-white'
                        : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800'
                    }`}
                  >
                    {aorLogoLayers.darkStudioInvert ? 'Theme: Dark Invert' : 'Theme: Pure White'}
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab((prev) => (prev === 'compare' ? 'recreation' : 'compare'));
                      setAspectMode('9:16');
                    }}
                    className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                      activeTab === 'compare'
                        ? 'bg-white text-zinc-950 border-white'
                        : 'bg-zinc-900 text-zinc-200 hover:text-white border-zinc-700/80'
                    }`}
                  >
                    {activeTab === 'compare' ? 'Exit Side-by-Side' : 'Side-by-Side vs Original'}
                  </button>
                </div>
              </div>
            )}

            {/* Project 35 (3D Metallic Cards: Luxury Orbital Showcase) Quick Action Bar */}
            {projectId === 'metal-cards-3d' && (
              <div className="bg-[#0B0B0F] border border-zinc-800/80 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={handleToggleBoesmanMusic}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      audioSource === 'original'
                        ? 'bg-amber-500/20 text-amber-200 border border-amber-400/50 hover:bg-amber-500/30'
                        : 'bg-blue-600 text-white hover:bg-blue-500'
                    }`}
                  >
                    <Music className="w-3.5 h-3.5" />
                    {audioSource === 'original'
                      ? 'Trap Track On · 106 BPM (15.85s Drop Cut)'
                      : 'Play Trap Track · 106 BPM (15.85s Drop Cut)'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setAudioSource((prev) => (prev === 'synth' ? 'muted' : 'synth'))
                    }
                    className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      audioSource === 'synth'
                        ? 'bg-zinc-100 text-zinc-950 border-white'
                        : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800'
                    }`}
                  >
                    {audioSource === 'synth' ? 'Synth Score On' : 'Synth Score'}
                  </button>
                  <span className="text-[11px] font-mono text-zinc-400 px-2">
                    {Object.values(metalCardsUrls).filter(Boolean).length}/6 Custom JPEGs Loaded
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab((prev) => (prev === 'compare' ? 'recreation' : 'compare'));
                      setAspectMode('9:16');
                    }}
                    className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                      activeTab === 'compare'
                        ? 'bg-white text-zinc-950 border-white'
                        : 'bg-zinc-900 text-zinc-200 hover:text-white border-zinc-700/80'
                    }`}
                  >
                    {activeTab === 'compare' ? 'Exit Side-by-Side' : 'Side-by-Side vs Original'}
                  </button>
                </div>
              </div>
            )}

            {/* Project 36 (Variant HKN // 3P: 3D Forged Wheel Commercial) Quick Action Bar */}
            {projectId === 'variant-wheel-3d' && (
              <div className="bg-[#0B0B0F] border border-zinc-800/80 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={handleToggleBoesmanMusic}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      audioSource === 'original'
                        ? 'bg-sky-500/20 text-sky-200 border border-sky-400/50 hover:bg-sky-500/30'
                        : 'bg-blue-600 text-white hover:bg-blue-500'
                    }`}
                  >
                    <Music className="w-3.5 h-3.5" />
                    {audioSource === 'original'
                      ? 'Original Track On · 125 BPM'
                      : 'Play Original Track · 125 BPM'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setAudioSource((prev) => (prev === 'synth' ? 'muted' : 'synth'))
                    }
                    className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      audioSource === 'synth'
                        ? 'bg-zinc-100 text-zinc-950 border-white'
                        : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800'
                    }`}
                  >
                    {audioSource === 'synth' ? 'Synth Score On' : 'Synth Score'}
                  </button>
                  <span className="text-[11px] font-mono text-zinc-400 px-2">
                    {variantWheelUrls.frontFace ? 'Custom Mag Active' : 'Fuel Covert D694 · 6.70s Intro'}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab((prev) => (prev === 'compare' ? 'recreation' : 'compare'));
                      setAspectMode('9:16');
                    }}
                    className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                      activeTab === 'compare'
                        ? 'bg-white text-zinc-950 border-white'
                        : 'bg-zinc-900 text-zinc-200 hover:text-white border-zinc-700/80'
                    }`}
                  >
                    {activeTab === 'compare' ? 'Exit Side-by-Side' : 'Side-by-Side vs Original'}
                  </button>
                </div>
              </div>
            )}

            {/* Project 37 (Fuel Off-Road COVERT D694: Editorial Mag Drop) Quick Action Bar */}
            {projectId === 'fuel-covert-editorial' && (
              <div className="bg-[#0B0B0F] border border-zinc-800/80 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={handleToggleBoesmanMusic}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      audioSource === 'original'
                        ? 'bg-sky-500/20 text-sky-200 border border-sky-400/50 hover:bg-sky-500/30'
                        : 'bg-blue-600 text-white hover:bg-blue-500'
                    }`}
                  >
                    <Music className="w-3.5 h-3.5" />
                    {audioSource === 'original'
                      ? '125 BPM Track On'
                      : 'Play 125 BPM Track'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setAudioSource((prev) => (prev === 'synth' ? 'muted' : 'synth'))
                    }
                    className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      audioSource === 'synth'
                        ? 'bg-zinc-100 text-zinc-950 border-white'
                        : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800'
                    }`}
                  >
                    {audioSource === 'synth' ? 'Drop SFX On' : 'Drop SFX'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleFuelCovertLayer('darkStudioMode')}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      fuelCovertLayers.darkStudioMode
                        ? 'bg-zinc-100 text-zinc-950 border-white'
                        : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800'
                    }`}
                  >
                    {fuelCovertLayers.darkStudioMode ? 'Gallery White' : 'Dark Studio'}
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab((prev) => (prev === 'compare' ? 'recreation' : 'compare'));
                      setAspectMode('9:16');
                    }}
                    className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                      activeTab === 'compare'
                        ? 'bg-white text-zinc-950 border-white'
                        : 'bg-zinc-900 text-zinc-200 hover:text-white border-zinc-700/80'
                    }`}
                  >
                    {activeTab === 'compare' ? 'Exit Side-by-Side' : 'Compare vs Reference Poster'}
                  </button>
                </div>
              </div>
            )}

            {/* Project 38 (Team A-Line DESTINY BKMF: Ink · Alloy · Street) Quick Action Bar */}
            {projectId === 'aline-destiny-showcase' && (
              <div className="bg-[#0B0B0F] border border-zinc-800/80 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={handleToggleBoesmanMusic}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      audioSource === 'original'
                        ? 'bg-sky-500/20 text-sky-200 border border-sky-400/50 hover:bg-sky-500/30'
                        : 'bg-blue-600 text-white hover:bg-blue-500'
                    }`}
                  >
                    <Music className="w-3.5 h-3.5" />
                    {audioSource === 'original'
                      ? '125 BPM Track On'
                      : 'Play 125 BPM Track'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setAudioSource((prev) => (prev === 'synth' ? 'muted' : 'synth'))
                    }
                    className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      audioSource === 'synth'
                        ? 'bg-zinc-100 text-zinc-950 border-white'
                        : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800'
                    }`}
                  >
                    {audioSource === 'synth' ? 'Laser & Iris SFX On' : 'Laser & Iris SFX'}
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  {[
                    { label: 'Intro', t: 1.5 },
                    { label: '1 · Laser Morph', t: 4.35 },
                    { label: '2 · Swiss X-Ray', t: 8.45 },
                    { label: '3 · On Car', t: 12.2 },
                  ].map((jump) => (
                    <button
                      key={jump.label}
                      type="button"
                      onClick={() => {
                        seekTo(jump.t);
                        setIsPlaying(true);
                      }}
                      className="px-2.5 py-1.5 text-[11px] font-medium rounded-lg border border-zinc-800 bg-zinc-900/90 text-zinc-300 hover:text-white hover:border-zinc-700 transition-colors cursor-pointer"
                    >
                      {jump.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Project 39 (Orbital Collapse: Gravity Supernova Loop) Quick Action Bar */}
            {projectId === 'orbital-collapse-loop' && (
              <div className="bg-[#0B0B0F] border border-zinc-800/80 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={handleToggleBoesmanMusic}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      audioSource === 'original'
                        ? 'bg-sky-500/20 text-sky-200 border border-sky-400/50 hover:bg-sky-500/30'
                        : 'bg-blue-600 text-white hover:bg-blue-500'
                    }`}
                  >
                    <Music className="w-3.5 h-3.5" />
                    {audioSource === 'original'
                      ? 'Original Audio On'
                      : 'Play Original Audio'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setAudioSource((prev) => (prev === 'synth' ? 'muted' : 'synth'))
                    }
                    className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      audioSource === 'synth'
                        ? 'bg-zinc-100 text-zinc-950 border-white'
                        : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800'
                    }`}
                  >
                    {audioSource === 'synth' ? 'Cosmic SFX On' : 'Cosmic SFX'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab((prev) => (prev === 'compare' ? 'recreation' : 'compare'));
                      setAspectMode('9:16');
                    }}
                    className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                      activeTab === 'compare'
                        ? 'bg-white text-zinc-950 border-white'
                        : 'bg-zinc-900 text-zinc-200 hover:text-white border-zinc-700/80'
                    }`}
                  >
                    {activeTab === 'compare' ? 'Exit Side-by-Side' : 'Side-by-Side vs Original'}
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  {[
                    { label: 'Plunge', t: 0.9 },
                    { label: '2.68s Burst', t: 2.66 },
                    { label: 'Binary Blur', t: 4.2 },
                    { label: 'Moons', t: 5.5 },
                  ].map((jump) => (
                    <button
                      key={jump.label}
                      type="button"
                      onClick={() => {
                        seekTo(jump.t);
                        setIsPlaying(true);
                      }}
                      className="px-2.5 py-1.5 text-[11px] font-medium rounded-lg border border-zinc-800 bg-zinc-900/90 text-zinc-300 hover:text-white hover:border-zinc-700 transition-colors cursor-pointer"
                    >
                      {jump.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Project 40 (HELLA Antares 9" LED Spotlight) Quick Action Bar */}
            {projectId === 'hella-antares-showcase' && (
              <div className="bg-[#0B0B0F] border border-zinc-800/80 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={() =>
                      setHellaAntaresLayers((prev) => ({
                        ...prev,
                        silkParticleIntro: !prev.silkParticleIntro,
                        supernovaIntro: prev.silkParticleIntro,
                      }))
                    }
                    className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      hellaAntaresLayers.silkParticleIntro
                        ? 'bg-white text-zinc-950'
                        : 'bg-zinc-900 text-zinc-200 hover:text-white border border-zinc-700/80'
                    }`}
                  >
                    {hellaAntaresLayers.silkParticleIntro ? 'Intro: Silk Particles' : 'Intro: Supernova'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setAudioSource((prev) => (prev === 'synth' ? 'muted' : 'synth'))
                    }
                    className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      audioSource === 'synth'
                        ? 'bg-white text-zinc-950'
                        : 'bg-zinc-900 text-zinc-200 hover:text-white border border-zinc-700/80'
                    }`}
                  >
                    <Music className="w-3.5 h-3.5" />
                    {audioSource === 'synth' ? 'Antares SFX On' : 'Play Antares SFX'}
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  {[
                    { label: '01 · Terrain', t: 0.45 },
                    { label: '02 · Vortex Ring', t: 1.92 },
                    { label: '03 · Morph Lock', t: 3.25 },
                    { label: '04 · Materialize', t: 3.78 },
                    { label: 'Scene 1 · Cover Off', t: 4.55 },
                    { label: 'Scene 2 · 3/4 Optics', t: 8.1 },
                    { label: 'Scene 3 · 800m+ Pair', t: 11.45 },
                  ].map((jump) => (
                    <button
                      key={jump.label}
                      type="button"
                      onClick={() => {
                        seekTo(jump.t);
                        setIsPlaying(true);
                      }}
                      className="px-2.5 py-1.5 text-[11px] font-medium rounded-lg border border-zinc-800 bg-zinc-900/90 text-zinc-300 hover:text-white hover:border-zinc-700 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {jump.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Project 41 (Hand-Drawn Stickman 5-Pose Walk Cycle) Quick Action Bar */}
            {projectId === 'stickman-walk-loop' && (
              <div className="bg-[#0B0B0F] border border-zinc-800/80 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab((prev) => (prev === 'compare' ? 'recreation' : 'compare'));
                      setAspectMode('9:16');
                    }}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                      activeTab === 'compare'
                        ? 'bg-white text-zinc-950 border-white'
                        : 'bg-zinc-900 text-zinc-200 hover:text-white border-zinc-700/80'
                    }`}
                  >
                    {activeTab === 'compare' ? 'Exit Side-by-Side' : 'Side-by-Side vs Original'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setAudioSource((prev) => (prev === 'synth' ? 'muted' : 'synth'))
                    }
                    className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      audioSource === 'synth'
                        ? 'bg-zinc-100 text-zinc-950 border-white'
                        : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800'
                    }`}
                  >
                    <Music className="w-3.5 h-3.5" />
                    {audioSource === 'synth' ? 'Step Pulse On' : 'Step Pulse'}
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  {[
                    { label: '1 · Contact', t: 0.02 },
                    { label: '2 · Down', t: 0.12 },
                    { label: '3 · Pass', t: 0.22 },
                    { label: '4 · Peak', t: 0.32 },
                    { label: '5 · Reach', t: 0.42 },
                  ].map((jump) => (
                    <button
                      key={jump.label}
                      type="button"
                      onClick={() => {
                        setIsPlaying(false);
                        seekTo(jump.t);
                      }}
                      className="px-2.5 py-1.5 text-[11px] font-medium rounded-lg border border-zinc-800 bg-zinc-900/90 text-zinc-300 hover:text-white hover:border-zinc-700 transition-colors cursor-pointer"
                    >
                      {jump.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Project 42 (SA Daily Stickman Briefing 10s Prototype) Quick Action Bar */}
            {projectId === 'sa-stickman-briefing' && (
              <div className="bg-[#0B0B0F] border border-zinc-800/80 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={() =>
                      setAudioSource((prev) => (prev === 'synth' ? 'muted' : 'synth'))
                    }
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      audioSource === 'synth'
                        ? 'bg-white text-zinc-950 border-white'
                        : 'bg-zinc-900 text-zinc-200 hover:text-white border-zinc-700/80'
                    }`}
                  >
                    <Music className="w-3.5 h-3.5" />
                    {audioSource === 'synth' ? 'Chalk SFX On' : 'Play Chalk SFX'}
                  </button>
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-300 hover:text-white hover:border-zinc-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer">
                    <input
                      type="file"
                      accept="audio/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleUploadCustomAudio(f);
                        e.currentTarget.value = '';
                      }}
                    />
                    {customAudioUrl && audioSource === 'original'
                      ? 'Voiceover Active (Replace)'
                      : 'Upload Voiceover'}
                  </label>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  {[
                    { label: '1 · Parliament', t: 1.45 },
                    { label: '2 · Commission', t: 3.35 },
                    { label: '3 · R9.5B', t: 6.85 },
                    { label: '4 · Metro Centre', t: 8.55 },
                  ].map((jump) => (
                    <button
                      key={jump.label}
                      type="button"
                      onClick={() => {
                        seekTo(jump.t);
                        setIsPlaying(true);
                      }}
                      className="px-2.5 py-1.5 text-[11px] font-medium rounded-lg border border-zinc-800 bg-zinc-900/90 text-zinc-300 hover:text-white hover:border-zinc-700 transition-colors cursor-pointer"
                    >
                      {jump.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Projects 43–46 (Kinetic Typography & Maxxis Through-Tyre Ribbon) Quick Action Bar */}
            {(projectId === 'hello-flip-stack' ||
              projectId === 'coming-soon-stretch' ||
              projectId === 'coming-soon-ribbons' ||
              projectId === 'maxxis-razr-ribbon') && (
              <div className="bg-[#0B0B0F] border border-zinc-800/80 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                  {(
                    [
                      { id: 'hello-flip-stack', label: '01 · HELLO 3D Stack' },
                      { id: 'coming-soon-stretch', label: '02 · COMING SOON Stretch' },
                      { id: 'coming-soon-ribbons', label: '03 · 3D Intersecting Ribbons' },
                      { id: 'maxxis-razr-ribbon', label: '04 · MAXXIS RAZR AT811' },
                    ] as { id: ProjectId; label: string }[]
                  ).map((item) => {
                    const active = projectId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectProject(item.id)}
                        className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-white text-zinc-950 border-white'
                            : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800 hover:border-zinc-700'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
                {project.referenceVideoUrl && (
                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveTab((prev) => (prev === 'compare' ? 'recreation' : 'compare'))
                    }
                    className={`px-3 py-1.5 text-[11px] font-semibold rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                      activeTab === 'compare'
                        ? 'bg-white text-zinc-950 border-white'
                        : 'bg-zinc-900 text-zinc-200 hover:text-white border-zinc-700/80'
                    }`}
                  >
                    {activeTab === 'compare' ? 'Exit Side-by-Side' : 'Side-by-Side vs Original'}
                  </button>
                </div>
                )}
              </div>
            )}

            {/* Project 47 (Royal Black Royal Mile 15s Kinetic Commercial) Quick Scene Jump Bar */}
            {projectId === 'royal-black-mile' && (
              <div className="bg-[#0B0B0F] border border-zinc-800/80 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                  {(
                    [
                      { label: '01 · Hook Typewriter', t: 0.0, end: 2.6 },
                      { label: '02 · Hero → Macro Wipe', t: 2.6, end: 6.0 },
                      { label: '03 · Stairstep Slot-Roll', t: 6.0, end: 9.6 },
                      { label: '04 · Wet Action + Roll', t: 9.6, end: 12.5 },
                      { label: '05 · Royal Black Outro', t: 12.5, end: 15.1 },
                    ] as { label: string; t: number; end: number }[]
                  ).map((jump) => {
                    const active = currentTime >= jump.t && currentTime < jump.end;
                    return (
                      <button
                        key={jump.label}
                        type="button"
                        onClick={() => {
                          seekTo(jump.t);
                          setIsPlaying(true);
                        }}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-white text-zinc-950 border-white'
                            : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800 hover:border-zinc-700'
                        }`}
                      >
                        {jump.label}
                      </button>
                    );
                  })}
                </div>
                <span className="text-[11px] font-mono text-zinc-500 whitespace-nowrap">
                  15.0s · Full-Bleed Plates in Inspector →
                </span>
              </div>
            )}

            {/* Project 48 (Royal Black Royal Mile 10s Technical Spec Reel) Quick Scene Jump Bar */}
            {projectId === 'royal-mile-spec-reel' && (
              <div className="bg-[#0B0B0F] border border-zinc-800/80 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                  {(
                    [
                      { label: '01 · Sticker Pop & Slide', t: 0.0, end: 2.0 },
                      { label: '02 · 4× Aquaplaning', t: 2.0, end: 4.0 },
                      { label: '03 · 5-Freq Pitch Wave', t: 4.0, end: 5.8 },
                      { label: '04 · Spec Breakdown', t: 5.8, end: 8.0 },
                      { label: '05 · Hollow Hero Lockup', t: 8.0, end: 10.1 },
                    ] as { label: string; t: number; end: number }[]
                  ).map((jump) => {
                    const active = currentTime >= jump.t && currentTime < jump.end;
                    return (
                      <button
                        key={jump.label}
                        type="button"
                        onClick={() => {
                          seekTo(jump.t);
                          setIsPlaying(true);
                        }}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-sky-400 text-zinc-950 border-sky-300'
                            : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800 hover:border-zinc-700'
                        }`}
                      >
                        {jump.label}
                      </button>
                    );
                  })}
                </div>
                <span className="text-[11px] font-mono text-zinc-500 whitespace-nowrap">
                  10.0s · 3 Hollow PNG Angles · Side-by-Side Compare Ready
                </span>
              </div>
            )}

            {/* Project 49 (Fit One Five Nashville 16s Kinetic Typography Opener) Quick Scene Jump Bar */}
            {projectId === 'fit-one-five-kinetic' && (
              <div className="bg-[#0B0B0F] border border-zinc-800/80 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                  {(
                    [
                      { label: '01 · Nashville', t: 0.0, end: 2.08 },
                      { label: '02 · 2020 Strobe', t: 2.08, end: 5.52 },
                      { label: '03 · FIT ONE FIVE', t: 5.52, end: 8.08 },
                      { label: '04 · Community / Ink', t: 8.08, end: 11.90 },
                      { label: '05 · FIT1FIVE Logo', t: 11.90, end: 16.1 },
                    ] as { label: string; t: number; end: number }[]
                  ).map((jump) => {
                    const active = currentTime >= jump.t && currentTime < jump.end;
                    return (
                      <button
                        key={jump.label}
                        type="button"
                        onClick={() => {
                          seekTo(jump.t);
                          setIsPlaying(true);
                        }}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-white text-black border-white'
                            : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800 hover:border-zinc-700'
                        }`}
                      >
                        {jump.label}
                      </button>
                    );
                  })}
                </div>
                <span className="text-[11px] font-mono text-zinc-500 whitespace-nowrap">
                  16.0s · 16:9 1280×720 · Side-by-Side Compare & Original Audio Ready
                </span>
              </div>
            )}

            <div
              onDragOver={(e) => {
                if (
                  projectId !== 'boesman-lc79-wagtail' &&
                  projectId !== 'illuzion-resistance' &&
                  projectId !== 'boesman-lc79-resistance' &&
                  projectId !== 'softwarewow-reel' &&
                  projectId !== 'cambridge-audio-carousel' &&
                  projectId !== 'vertical-accordion-index' &&
                  projectId !== 'generalcondition-exhibition' &&
                  projectId !== 'rico-showcase-08' &&
                  projectId !== 'atc-signs-showcase' &&
                  !isKdpCampaign
                )
                  return;
                e.preventDefault();
                if (!isDraggingPhotos) setIsDraggingPhotos(true);
              }}
              onDragLeave={(e) => {
                if (
                  projectId !== 'boesman-lc79-wagtail' &&
                  projectId !== 'illuzion-resistance' &&
                  projectId !== 'boesman-lc79-resistance' &&
                  projectId !== 'softwarewow-reel' &&
                  projectId !== 'cambridge-audio-carousel' &&
                  projectId !== 'vertical-accordion-index' &&
                  projectId !== 'generalcondition-exhibition' &&
                  projectId !== 'rico-showcase-08' &&
                  projectId !== 'atc-signs-showcase' &&
                  !isKdpCampaign
                )
                  return;
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                  setIsDraggingPhotos(false);
                }
              }}
              onDrop={(e) => {
                if (
                  projectId !== 'boesman-lc79-wagtail' &&
                  projectId !== 'illuzion-resistance' &&
                  projectId !== 'boesman-lc79-resistance' &&
                  projectId !== 'softwarewow-reel' &&
                  projectId !== 'cambridge-audio-carousel' &&
                  projectId !== 'vertical-accordion-index' &&
                  projectId !== 'generalcondition-exhibition' &&
                  projectId !== 'rico-showcase-08' &&
                  projectId !== 'atc-signs-showcase' &&
                  !isKdpCampaign
                )
                  return;
                e.preventDefault();
                setIsDraggingPhotos(false);
                const dropped = e.dataTransfer.files;
                if (!dropped?.length) return;
                const audioFile = Array.from(dropped).find(
                  (f) => f.type.startsWith('audio/') || /\.(mp3|wav|m4a|aac|ogg)$/i.test(f.name)
                );
                if (audioFile) {
                  handleUploadCustomAudio(audioFile);
                }
                const hasImages = Array.from(dropped).some((f) => f.type.startsWith('image/'));
                if (hasImages) {
                  if (projectId === 'atc-signs-showcase') {
                    handleUploadAtcSignsPhotos(dropped);
                  } else if (projectId === 'rico-showcase-08') {
                    handleUploadRicoShowcasePhotos(dropped);
                  } else if (projectId === 'generalcondition-exhibition') {
                    handleUploadGeneralConditionPhotos(dropped);
                  } else if (projectId === 'vertical-accordion-index') {
                    handleUploadVerticalIndexPhotos(dropped);
                  } else if (projectId === 'cambridge-audio-carousel') {
                    handleUploadCambridgeAudioPhotos(dropped);
                  } else if (projectId === 'softwarewow-reel') {
                    handleUploadSoftwareWowPhotos(dropped);
                  } else if (isKdpCampaign) {
                    handleUploadKdpPhotos(dropped);
                  } else if (
                    projectId === 'illuzion-resistance' ||
                    projectId === 'boesman-lc79-resistance'
                  ) {
                    handleUploadResistancePhotos(dropped);
                  } else {
                    handleUploadLocalWagtailPhotos(dropped);
                  }
                }
              }}
              className={`relative bg-[#08080B] rounded-2xl p-5 md:p-7 flex flex-col items-center justify-center min-h-[460px] transition-colors ${
                isDraggingPhotos
                  ? 'border-2 border-red-500 ring-4 ring-red-500/20'
                  : 'border border-zinc-900'
              }`}
            >
              <CanvasStage
                project={project}
                currentTime={currentTime}
                isPlaying={isPlaying}
                speed={speed}
                aspectMode={aspectMode}
                compareMode={activeTab === 'compare'}
                audioSource={audioSource}
                muteReferenceVideo={usesRealTrackPlayer}
                renderCanvasFrame={renderActiveCanvasFrame}
                canvasRef={canvasRef}
              />

              {isDraggingPhotos &&
                (projectId === 'boesman-lc79-wagtail' ||
                  projectId === 'boesman-lc79-resistance' ||
                  projectId === 'illuzion-resistance' ||
                  projectId === 'softwarewow-reel' ||
                  projectId === 'cambridge-audio-carousel' ||
                  projectId === 'vertical-accordion-index' ||
                  projectId === 'generalcondition-exhibition' ||
                  isKdpCampaign) && (
                  <div className="pointer-events-none absolute inset-5 md:inset-7 rounded-xl bg-black/75 border-2 border-dashed border-red-500 flex flex-col items-center justify-center gap-2 z-10">
                    <Upload className="w-7 h-7 text-red-500" />
                    <div className="text-sm font-semibold text-white">
                      Drop Photos or an MP3/WAV Track Here
                    </div>
                    <div className="text-xs text-zinc-400">
                      Populates the sequence & syncs audio directly into the 60fps MP4 export
                    </div>
                  </div>
                )}
            </div>

            {/* Precision Timeline & Transport Bar */}
            <div className="bg-[#0B0B0F] border border-zinc-800/80 rounded-xl p-4 md:p-5 flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <input
                  type="range"
                  min={0}
                  max={project.duration}
                  step={1 / TARGET_FPS}
                  value={currentTime}
                  onChange={(e) => {
                    setIsPlaying(false);
                    seekTo(parseFloat(e.target.value));
                  }}
                  aria-label="Timeline scrubber"
                  className="studio-scrubber w-full"
                />

                {/* Interactive Act Chapter Markers */}
                <div
                  className={`grid gap-1.5 pt-1 ${
                    project.acts.length > 8
                      ? 'grid-cols-2 sm:grid-cols-4 md:grid-cols-6'
                      : project.acts.length > 5
                      ? 'grid-cols-2 sm:grid-cols-4'
                      : 'grid-cols-2 sm:grid-cols-5'
                  }`}
                >
                  {project.acts.map((act) => {
                    const isActive = activeAct.id === act.id;
                    return (
                      <button
                        key={act.id}
                        type="button"
                        onClick={() => seekTo(act.start + 0.02)}
                        className={`px-2 py-1.5 rounded-md text-left transition-colors border cursor-pointer truncate ${
                          isActive
                            ? 'bg-zinc-900 border-zinc-700 text-white'
                            : 'bg-transparent border-transparent text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/50'
                        }`}
                      >
                        <div className="text-[10px] font-mono tabular-nums text-zinc-500">
                          {act.number} · {act.start.toFixed(1)}s
                        </div>
                        <div className="text-[11px] font-medium truncate">{act.title}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Transport Controls Row */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-zinc-800/70">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={togglePlay}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium text-zinc-950 bg-white hover:bg-zinc-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    {isPlaying ? 'Pause' : 'Play'}
                  </button>

                  <button
                    type="button"
                    onClick={() => seekTo(0)}
                    title="Restart loop"
                    className="p-2 text-zinc-400 hover:text-white bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg transition-colors cursor-pointer"
                    aria-label="Restart loop"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>

                  <div className="inline-flex items-center border border-zinc-800 rounded-lg overflow-hidden bg-zinc-900">
                    <button
                      type="button"
                      onClick={() => stepFrame(-1)}
                      title="Previous frame (Left Arrow)"
                      className="px-2.5 py-2 text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
                      aria-label="Previous frame"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-2 text-[11px] font-mono tabular-nums text-zinc-400 border-x border-zinc-800">
                      1f
                    </span>
                    <button
                      type="button"
                      onClick={() => stepFrame(1)}
                      title="Next frame (Right Arrow)"
                      className="px-2.5 py-2 text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
                      aria-label="Next frame"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Speed & Audio Controls */}
                <div className="flex flex-wrap items-center gap-3">
                  <div className="inline-flex items-center p-0.5 bg-zinc-950 border border-zinc-800 rounded-lg">
                    {[0.25, 0.5, 1].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setSpeed(s)}
                        className={`px-2.5 py-1 text-xs font-mono tabular-nums rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                          speed === s
                            ? 'bg-zinc-800 text-white'
                            : 'text-zinc-500 hover:text-zinc-300'
                        }`}
                      >
                        {s}×
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={cycleAudioSource}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      audioSource === 'muted'
                        ? 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
                        : 'bg-blue-600/20 border-blue-500/50 text-blue-300 hover:text-blue-200'
                    }`}
                  >
                    {audioSource === 'muted' ? (
                      <VolumeX className="w-3.5 h-3.5" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5" />
                    )}
                    {audioSource === 'muted'
                      ? 'Sound Off'
                      : audioSource === 'original'
                      ? customAudioName && usesRealTrackPlayer
                        ? 'Custom Audio'
                        : projectId === 'metal-cards-3d'
                        ? 'Trap Track · 106 BPM'
                        : projectId === 'variant-wheel-3d' ||
                          projectId === 'fuel-covert-editorial' ||
                          projectId === 'aline-destiny-showcase'
                        ? '125 BPM Track'
                        : 'Original Soundtrack'
                      : 'Synth Audio'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Live Layer & Typography Inspector */}
          <div id="inspector" className="lg:col-span-4">
            <InspectorPanel
              projectId={projectId}
              aestheticLayers={aestheticLayers}
              onToggleAestheticLayer={handleToggleAestheticLayer}
              aestheticCopy={aestheticCopy}
              onChangeAestheticCopy={handleChangeAestheticCopy}
              googleLayers={googleLayers}
              onToggleGoogleLayer={handleToggleGoogleLayer}
              googleCopy={googleCopy}
              onChangeGoogleCopy={handleChangeGoogleCopy}
              stompLayers={stompLayers}
              onToggleStompLayer={handleToggleStompLayer}
              stompCopy={stompCopy}
              onChangeStompCopy={handleChangeStompCopy}
              offroadLayers={offroadLayers}
              onToggleOffroadLayer={handleToggleOffroadLayer}
              offroadCopy={offroadCopy}
              onChangeOffroadCopy={handleChangeOffroadCopy}
              offroadPhotoUrls={offroadPhotoUrls}
              onUploadOffroadPhoto={handleUploadOffroadPhoto}
              onClearOffroadPhoto={handleClearOffroadPhoto}
              skyLayers={skyLayers}
              onToggleSkyLayer={handleToggleSkyLayer}
              skyCopy={skyCopy}
              onChangeSkyCopy={handleChangeSkyCopy}
              autoLayers={autoLayers}
              onToggleAutoLayer={handleToggleAutoLayer}
              autoCopy={autoCopy}
              onChangeAutoCopy={handleChangeAutoCopy}
              minimalLayers={minimalLayers}
              onToggleMinimalLayer={handleToggleMinimalLayer}
              minimalCopy={minimalCopy}
              onChangeMinimalCopy={handleChangeMinimalCopy}
              havolineLayers={havolineLayers}
              onToggleHavolineLayer={handleToggleHavolineLayer}
              havolineCopy={havolineCopy}
              onChangeHavolineCopy={handleChangeHavolineCopy}
              havolineBottleUrl={havolineBottleUrl}
              onUploadHavolineBottle={handleUploadHavolineBottle}
              onClearHavolineBottle={handleClearHavolineBottle}
              dodgeLayers={dodgeLayers}
              onToggleDodgeLayer={handleToggleDodgeLayer}
              dodgeCopy={dodgeCopy}
              onChangeDodgeCopy={handleChangeDodgeCopy}
              dodgeHeroUrl={dodgeHeroUrl}
              onUploadDodgeHero={handleUploadDodgeHero}
              onClearDodgeHero={handleClearDodgeHero}
              dodgeProfileUrl={dodgeProfileUrl}
              onUploadDodgeProfile={handleUploadDodgeProfile}
              onClearDodgeProfile={handleClearDodgeProfile}
              winchinAd1Layers={winchinAd1Layers}
              onToggleWinchInAd1Layer={handleToggleWinchInAd1Layer}
              winchinAd1Copy={winchinAd1Copy}
              onChangeWinchInAd1Copy={handleChangeWinchInAd1Copy}
              winchinAd1ImgUrl={winchinAd1ImgUrl}
              onUploadWinchInAd1Img={handleUploadWinchInAd1Img}
              onClearWinchInAd1Img={handleClearWinchInAd1Img}
              winchinAd2Layers={winchinAd2Layers}
              onToggleWinchInAd2Layer={handleToggleWinchInAd2Layer}
              winchinAd2Copy={winchinAd2Copy}
              onChangeWinchInAd2Copy={handleChangeWinchInAd2Copy}
              winchinAd2ImgUrl={winchinAd2ImgUrl}
              onUploadWinchInAd2Img={handleUploadWinchInAd2Img}
              onClearWinchInAd2Img={handleClearWinchInAd2Img}
              winchinAd3Layers={winchinAd3Layers}
              onToggleWinchInAd3Layer={handleToggleWinchInAd3Layer}
              winchinAd3Copy={winchinAd3Copy}
              onChangeWinchInAd3Copy={handleChangeWinchInAd3Copy}
              winchinAd3OverlandUrl={winchinAd3OverlandUrl}
              onUploadWinchInAd3Overland={handleUploadWinchInAd3Overland}
              onClearWinchInAd3Overland={handleClearWinchInAd3Overland}
              winchinAd3BakkieUrl={winchinAd3BakkieUrl}
              onUploadWinchInAd3Bakkie={handleUploadWinchInAd3Bakkie}
              onClearWinchInAd3Bakkie={handleClearWinchInAd3Bakkie}
              turntableLayers={turntableLayers}
              onToggleTurntableLayer={handleToggleTurntableLayer}
              turntableCopy={turntableCopy}
              onChangeTurntableCopy={handleChangeTurntableCopy}
              turntablePhotoUrls={turntablePhotoUrls}
              onUploadTurntablePhoto={handleUploadTurntablePhoto}
              onClearTurntablePhoto={handleClearTurntablePhoto}
              runva13kLayers={runva13kLayers}
              onToggleRunva13kLayer={handleToggleRunva13kLayer}
              runva13kCopy={runva13kCopy}
              onChangeRunva13kCopy={handleChangeRunva13kCopy}
              runva13kPhotoUrls={runva13kPhotoUrls}
              onUploadRunva13kPhoto={handleUploadRunva13kPhoto}
              onClearRunva13kPhoto={handleClearRunva13kPhoto}
              runvaLogoLayers={runvaLogoLayers}
              onToggleRunvaLogoLayer={handleToggleRunvaLogoLayer}
              runvaLogoCopy={runvaLogoCopy}
              onChangeRunvaLogoCopy={handleChangeRunvaLogoCopy}
              wagtailLayers={
                projectId === 'boesman-lc79-wagtail' ? boesmanWagtailLayers : wagtailLayers
              }
              onToggleWagtailLayer={handleToggleWagtailLayer}
              wagtailCopy={
                projectId === 'boesman-lc79-wagtail' ? boesmanWagtailCopy : wagtailCopy
              }
              onChangeWagtailCopy={handleChangeWagtailCopy}
              wagtailPreset={wagtailPreset}
              onApplyWagtailPreset={handleApplyWagtailPreset}
              driveFolderInput={driveFolderInput}
              onChangeDriveFolderInput={setDriveFolderInput}
              driveUserEmail={driveUserEmail}
              driveLoading={driveLoading}
              driveProgress={driveProgress}
              driveError={driveError}
              wagtailDrivePhotos={wagtailDrivePhotos}
              onDriveSignInAndLoad={handleDriveSignInAndLoad}
              onReloadDriveFolder={handleReloadDriveFolder}
              onDriveSignOut={handleDriveSignOut}
              onUploadLocalWagtailPhotos={handleUploadLocalWagtailPhotos}
              onShuffleWagtailPhotos={handleShuffleWagtailPhotos}
              onClearWagtailPhotos={handleClearWagtailPhotos}
              resistanceLayers={
                projectId === 'boesman-lc79-resistance'
                  ? boesmanResistanceLayers
                  : resistanceLayers
              }
              onToggleResistanceLayer={handleToggleResistanceLayer}
              resistanceCopy={
                projectId === 'boesman-lc79-resistance' ? boesmanResistanceCopy : resistanceCopy
              }
              onChangeResistanceCopy={handleChangeResistanceCopy}
              resistanceCustomPhotos={
                projectId === 'boesman-lc79-resistance'
                  ? boesmanResistancePhotos
                  : resistancePhotos
              }
              onUploadResistancePhotos={handleUploadResistancePhotos}
              onClearResistancePhotos={handleClearResistancePhotos}
              kdpLayers={kdpLayers}
              onToggleKdpLayer={handleToggleKdpLayer}
              kdpCopy={kdpCopy}
              onChangeKdpCopy={handleChangeKdpCopy}
              kdpCustomPhotos={kdpPhotos}
              onUploadKdpPhotos={handleUploadKdpPhotos}
              onClearKdpPhotos={handleClearKdpPhotos}
              kdpNuptseLayers={kdpNuptseLayers}
              onToggleKdpNuptseLayer={handleToggleKdpNuptseLayer}
              kdpNuptseCopy={kdpNuptseCopy}
              onChangeKdpNuptseCopy={handleChangeKdpNuptseCopy}
              kdpArrowsLayers={kdpArrowsLayers}
              onToggleKdpArrowsLayer={handleToggleKdpArrowsLayer}
              kdpArrowsCopy={kdpArrowsCopy}
              onChangeKdpArrowsCopy={handleChangeKdpArrowsCopy}
              cokeZeroLayers={cokeZeroLayers}
              onToggleCokeZeroLayer={handleToggleCokeZeroLayer}
              cokeZeroCopy={cokeZeroCopy}
              onChangeCokeZeroCopy={handleChangeCokeZeroCopy}
              softwareWowLayers={softwareWowLayers}
              onToggleSoftwareWowLayer={handleToggleSoftwareWowLayer}
              softwareWowCopy={softwareWowCopy}
              onChangeSoftwareWowCopy={handleChangeSoftwareWowCopy}
              softwareWowPhotos={softwareWowPhotos}
              onUploadSoftwareWowPhotos={handleUploadSoftwareWowPhotos}
              onClearSoftwareWowPhotos={handleClearSoftwareWowPhotos}
              cambridgeAudioLayers={cambridgeAudioLayers}
              onToggleCambridgeAudioLayer={handleToggleCambridgeAudioLayer}
              cambridgeAudioCopy={cambridgeAudioCopy}
              onChangeCambridgeAudioCopy={handleChangeCambridgeAudioCopy}
              cambridgeAudioPhotos={cambridgeAudioPhotos}
              onUploadCambridgeAudioPhotos={handleUploadCambridgeAudioPhotos}
              onClearCambridgeAudioPhotos={handleClearCambridgeAudioPhotos}
              verticalIndexLayers={verticalIndexLayers}
              onToggleVerticalIndexLayer={handleToggleVerticalIndexLayer}
              verticalIndexCopy={verticalIndexCopy}
              onChangeVerticalIndexCopy={handleChangeVerticalIndexCopy}
              verticalIndexPhotos={verticalIndexPhotos}
              onUploadVerticalIndexPhotos={handleUploadVerticalIndexPhotos}
              onClearVerticalIndexPhotos={handleClearVerticalIndexPhotos}
              generalConditionLayers={generalConditionLayers}
              onToggleGeneralConditionLayer={handleToggleGeneralConditionLayer}
              generalConditionCopy={generalConditionCopy}
              onChangeGeneralConditionCopy={handleChangeGeneralConditionCopy}
              generalConditionPhotos={generalConditionPhotos}
              onUploadGeneralConditionPhotos={handleUploadGeneralConditionPhotos}
              onClearGeneralConditionPhotos={handleClearGeneralConditionPhotos}
              kdpCleanSealLayers={kdpCleanSealLayers}
              onToggleKdpCleanSealLayer={handleToggleKdpCleanSealLayer}
              kdpCleanSealCopy={kdpCleanSealCopy}
              onChangeKdpCleanSealCopy={handleChangeKdpCleanSealCopy}
              powerOfLightLayers={powerOfLightLayers}
              onTogglePowerOfLightLayer={handleTogglePowerOfLightLayer}
              powerOfLightCopy={powerOfLightCopy}
              onChangePowerOfLightCopy={handleChangePowerOfLightCopy}
              anyCaseLayers={anyCaseLayers}
              onToggleAnyCaseLayer={handleToggleAnyCaseLayer}
              anyCaseCopy={anyCaseCopy}
              onChangeAnyCaseCopy={handleChangeAnyCaseCopy}
              ricoShowcaseLayers={ricoShowcaseLayers}
              onToggleRicoShowcaseLayer={handleToggleRicoShowcaseLayer}
              ricoShowcaseCopy={ricoShowcaseCopy}
              onChangeRicoShowcaseCopy={handleChangeRicoShowcaseCopy}
              ricoShowcasePhotos={ricoShowcasePhotos}
              onUploadRicoShowcasePhotos={handleUploadRicoShowcasePhotos}
              onClearRicoShowcasePhotos={handleClearRicoShowcasePhotos}
              atcSignsLayers={atcSignsLayers}
              onToggleAtcSignsLayer={handleToggleAtcSignsLayer}
              atcSignsCopy={atcSignsCopy}
              onChangeAtcSignsCopy={handleChangeAtcSignsCopy}
              atcSignsPhotos={atcSignsPhotos}
              onUploadAtcSignsPhotos={handleUploadAtcSignsPhotos}
              onClearAtcSignsPhotos={handleClearAtcSignsPhotos}
              efsXtremeLayers={efsXtremeLayers}
              onToggleEfsXtremeLayer={handleToggleEfsXtremeLayer}
              efsXtremeCopy={efsXtremeCopy}
              onChangeEfsXtremeCopy={handleChangeEfsXtremeCopy}
              efsXtremeShockUrl={efsXtremeShockUrl}
              onUploadEfsXtremeShock={handleUploadEfsXtremeShock}
              onClearEfsXtremeShock={handleClearEfsXtremeShock}
              aorLogoLayers={aorLogoLayers}
              onToggleAorLogoLayer={handleToggleAorLogoLayer}
              aorLogoCopy={aorLogoCopy}
              onChangeAorLogoCopy={handleChangeAorLogoCopy}
              aorLogoCustomUrl={aorLogoCustomUrl}
              onUploadAorLogo={handleUploadAorLogo}
              onClearAorLogo={handleClearAorLogo}
              metalCardsLayers={metalCardsLayers}
              onToggleMetalCardsLayer={handleToggleMetalCardsLayer}
              metalCardsCopy={metalCardsCopy}
              onChangeMetalCardsCopy={handleChangeMetalCardsCopy}
              metalCardsUrls={metalCardsUrls}
              onUploadMetalCardSlot={handleUploadMetalCardSlot}
              onClearMetalCardSlot={handleClearMetalCardSlot}
              variantWheelLayers={variantWheelLayers}
              onToggleVariantWheelLayer={handleToggleVariantWheelLayer}
              variantWheelCopy={variantWheelCopy}
              onChangeVariantWheelCopy={handleChangeVariantWheelCopy}
              variantWheelUrls={variantWheelUrls}
              onUploadVariantWheelSlot={handleUploadVariantWheelSlot}
              onClearVariantWheelSlot={handleClearVariantWheelSlot}
              fuelCovertLayers={fuelCovertLayers}
              onToggleFuelCovertLayer={handleToggleFuelCovertLayer}
              fuelCovertCopy={fuelCovertCopy}
              onChangeFuelCovertCopy={handleChangeFuelCovertCopy}
              fuelCovertUrls={fuelCovertUrls}
              onUploadFuelCovertSlot={handleUploadFuelCovertSlot}
              onClearFuelCovertSlot={handleClearFuelCovertSlot}
              alineDestinyLayers={alineDestinyLayers}
              onToggleAlineDestinyLayer={handleToggleAlineDestinyLayer}
              alineDestinyCopy={alineDestinyCopy}
              onChangeAlineDestinyCopy={handleChangeAlineDestinyCopy}
              alineDestinyUrls={alineDestinyUrls}
              onUploadAlineDestinySlot={handleUploadAlineDestinySlot}
              onClearAlineDestinySlot={handleClearAlineDestinySlot}
              orbitalCollapseLayers={orbitalCollapseLayers}
              onToggleOrbitalCollapseLayer={handleToggleOrbitalCollapseLayer}
              orbitalCollapseCopy={orbitalCollapseCopy}
              onChangeOrbitalCollapseCopy={handleChangeOrbitalCollapseCopy}
              hellaAntaresLayers={hellaAntaresLayers}
              onToggleHellaAntaresLayer={handleToggleHellaAntaresLayer}
              hellaAntaresCopy={hellaAntaresCopy}
              onChangeHellaAntaresCopy={handleChangeHellaAntaresCopy}
              stickmanWalkLayers={stickmanWalkLayers}
              onToggleStickmanWalkLayer={handleToggleStickmanWalkLayer}
              stickmanWalkCopy={stickmanWalkCopy}
              onChangeStickmanWalkCopy={handleChangeStickmanWalkCopy}
              saBriefingLayers={saBriefingLayers}
              onToggleSaBriefingLayer={handleToggleSaBriefingLayer}
              saBriefingCopy={saBriefingCopy}
              onChangeSaBriefingCopy={handleChangeSaBriefingCopy}
              helloFlipLayers={helloFlipLayers}
              onToggleHelloFlipLayer={handleToggleHelloFlipLayer}
              helloFlipCopy={helloFlipCopy}
              onChangeHelloFlipCopy={handleChangeHelloFlipCopy}
              comingStretchLayers={comingStretchLayers}
              onToggleComingStretchLayer={handleToggleComingStretchLayer}
              comingStretchCopy={comingStretchCopy}
              onChangeComingStretchCopy={handleChangeComingStretchCopy}
              comingRibbonsLayers={comingRibbonsLayers}
              onToggleComingRibbonsLayer={handleToggleComingRibbonsLayer}
              comingRibbonsCopy={comingRibbonsCopy}
              onChangeComingRibbonsCopy={handleChangeComingRibbonsCopy}
              maxxisRibbonLayers={maxxisRibbonLayers}
              onToggleMaxxisRibbonLayer={handleToggleMaxxisRibbonLayer}
              maxxisRibbonCopy={maxxisRibbonCopy}
              onChangeMaxxisRibbonCopy={handleChangeMaxxisRibbonCopy}
              royalMileLayers={royalMileLayers}
              onToggleRoyalMileLayer={handleToggleRoyalMileLayer}
              royalMileCopy={royalMileCopy}
              onChangeRoyalMileCopy={handleChangeRoyalMileCopy}
              royalMileUrls={royalMileUrls}
              onUploadRoyalMileImage={handleUploadRoyalMileImage}
              onClearRoyalMileImage={handleClearRoyalMileImage}
              royalSpecLayers={royalSpecLayers}
              onToggleRoyalSpecLayer={handleToggleRoyalSpecLayer}
              royalSpecCopy={royalSpecCopy}
              onChangeRoyalSpecCopy={handleChangeRoyalSpecCopy}
              royalSpecUrls={royalSpecUrls}
              onUploadRoyalSpecImage={handleUploadRoyalSpecImage}
              onClearRoyalSpecImage={handleClearRoyalSpecImage}
              fit15Layers={fit15Layers}
              onToggleFit15Layer={handleToggleFit15Layer}
              fit15Copy={fit15Copy}
              onChangeFit15Copy={handleChangeFit15Copy}
              onResetCurrent={handleResetCurrent}
            />
          </div>
        </div>

        {/* Deep Act-by-Act Motion Breakdown Monograph */}
        <BreakdownMonograph
          project={project}
          activeActId={activeAct.id}
          onJumpToTime={handleJumpToHeroFrame}
        />
          </>
        )}

        {/* Studio Project Library Switcher Strip */}
        <section id="library" className="mt-14 pt-10 border-t border-zinc-900">
          <div className="flex items-center justify-between gap-4 mb-3">
            <div className="flex items-center gap-2 text-xs font-medium text-zinc-400">
              <Layers className="w-3.5 h-3.5 text-zinc-500" />
              <span>Recreation Library</span>
              <span aria-hidden="true" className="text-zinc-600">·</span>
              <span className="font-mono tabular-nums text-zinc-500">
                {STUDIO_LIBRARY.length} Studies Saved
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {STUDIO_LIBRARY.map((item) => {
              const selected = item.id === projectId && activeTab !== 'mix-match';
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (activeTab === 'mix-match') {
                      setActiveTab('recreation');
                    }
                    handleSelectProject(item.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`w-full text-left px-4 py-3.5 rounded-xl border transition-colors cursor-pointer flex items-center justify-between gap-4 ${
                    selected
                      ? 'bg-[#0D0E14] border-blue-500/70 text-white'
                      : 'bg-[#09090C] border-zinc-800/80 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-[11px] font-mono tabular-nums text-zinc-500 mb-0.5">
                      <span className={selected ? 'text-blue-400 font-medium' : 'text-zinc-500'}>
                        {item.index}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{item.defaultAspect}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.duration.toFixed(1)}s</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.acts.length} Acts</span>
                    </div>
                    <div className="text-sm font-semibold tracking-tight truncate">{item.title}</div>
                    <div className="text-xs text-zinc-500 truncate mt-0.5">{item.tagline}</div>
                  </div>
                  <span
                    className={`text-xs font-medium whitespace-nowrap shrink-0 ${
                      selected ? 'text-blue-400' : 'text-zinc-600'
                    }`}
                  >
                    {selected ? 'Active' : 'Open'}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </main>

      {/* Quiet Minimal Footer */}
      <footer className="border-t border-zinc-900 py-6">
        <div className="max-w-[1360px] mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <span>Motion Archive · Procedural 60 fps Canvas & Offline WebCodecs Studio</span>
          <span className="font-mono tabular-nums">Space to Play/Pause · Arrow Keys to Step Frames</span>
        </div>
      </footer>

      <ExportModal
        isOpen={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
        project={project}
        defaultAspect={aspectMode}
        renderFrameFn={renderActiveCanvasFrame}
        renderAudioFn={renderActiveAudio}
      />
    </div>
  );
}
