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
import {
  CokeBottleSoundEngine,
  renderCokeBottleOfflineAudioBuffer,
} from './audio/cokeBottleSoundEngine';
import {
  CokeNoirSoundEngine,
  renderCokeNoirOfflineAudioBuffer,
} from './audio/cokeNoirSoundEngine';
import {
  TheatreDrosteSoundEngine,
  renderTheatreDrosteOfflineAudioBuffer,
} from './audio/theatreDrosteSoundEngine';
import {
  BrutalistOrbSoundEngine,
  renderBrutalistOrbOfflineAudioBuffer,
} from './audio/brutalistOrbSoundEngine';
import {
  ZippoFireSoundEngine,
  renderZippoFireOfflineAudioBuffer,
} from './audio/zippoFireSoundEngine';
import {
  PowerPlusSoundEngine,
  renderPowerPlusOfflineAudioBuffer,
} from './audio/powerPlusSoundEngine';
import {
  MangaBatterySoundEngine,
  renderMangaBatteryOfflineAudioBuffer,
} from './audio/mangaBatterySoundEngine';
import {
  TvForestSoundEngine,
  renderTvForestOfflineAudioBuffer,
} from './audio/tvForestSoundEngine';
import {
  BorderBustSoundEngine,
  renderBorderBustOfflineAudioBuffer,
  setBorderBustVoiceoverUrl,
} from './audio/borderBustSoundEngine';
import {
  MaumelaFreezeSoundEngine,
  renderMaumelaFreezeOfflineAudioBuffer,
  setMaumelaFreezeVoiceoverUrl,
} from './audio/maumelaFreezeSoundEngine';
import {
  MosselBaySoundEngine,
  renderMosselBayOfflineAudioBuffer,
  setMosselBayVoiceoverUrl,
} from './audio/mosselBaySoundEngine';
import {
  PretoriaSoundEngine,
  renderPretoriaOfflineAudioBuffer,
  setPretoriaVoiceoverUrl,
} from './audio/pretoriaSoundEngine';
import {
  KdpSplitSoundEngine,
  renderKdpSplitOfflineAudioBuffer,
} from './audio/kdpSplitSoundEngine';
import {
  KdpTrendySoundEngine,
  renderKdpTrendyOfflineAudioBuffer,
} from './audio/kdpTrendySoundEngine';
import {
  KdpMmgSoundEngine,
  renderKdpMmgOfflineAudioBuffer,
} from './audio/kdpMmgSoundEngine';
import {
  KdpTnfSoundEngine,
  renderKdpTnfOfflineAudioBuffer,
} from './audio/kdpTnfSoundEngine';
import {
  KdpCardFlipSoundEngine,
  renderKdpCardFlipOfflineAudioBuffer,
} from './audio/kdpCardFlipSoundEngine';
import {
  KdpStackSoundEngine,
  renderKdpStackOfflineAudioBuffer,
} from './audio/kdpStackSoundEngine';
import {
  KdpDynamicSoundEngine,
  renderKdpDynamicOfflineAudioBuffer,
} from './audio/kdpDynamicSoundEngine';
import {
  AorRadiusArmsSoundEngine,
  renderAorRadiusArmsOfflineAudioBuffer,
} from './audio/aorRadiusArmsSoundEngine';
import {
  KdpLogoSableSoundEngine,
  renderKdpLogoSableOfflineAudioBuffer,
  stitchBodyWithKdpOutroAudioBuffer,
} from './audio/kdpLogoSableSoundEngine';
import {
  AsBrokersSoundEngine,
  renderAsBrokersOfflineAudioBuffer,
} from './audio/asBrokersSoundEngine';
import {
  AlbertonBatterySoundEngine,
  renderAlbertonBatteryOfflineAudioBuffer,
} from './audio/albertonBatterySoundEngine';
import {
  AlbertonPowerPlusSoundEngine,
  renderAlbertonPowerPlusOfflineAudioBuffer,
} from './audio/albertonPowerPlusSoundEngine';
import {
  getKdpWeeklyMusicTrack,
  hasKdpWeeklyMusic,
  KdpWeeklyMusicPlayer,
  renderKdpWeeklyMusicWithOutroOfflineBuffer,
} from './audio/kdpWeeklyMusic';
import { BreakdownMonograph } from './components/BreakdownMonograph';
import { CanvasStage } from './components/CanvasStage';
import { ExportModal } from './components/ExportModal';
import { InspectorPanel } from './components/InspectorPanel';
import { KdpWeeklyQueue } from './components/KdpWeeklyQueue';
import { LizzardBottle3DStudio } from './components/LizzardBottle3DStudio';
import { LizzardBumper3DStudio } from './components/LizzardBumper3DStudio';
import { LizzardCommercial9x16 } from './components/LizzardCommercial9x16';
import { LizzardCStrawLid3DStudio } from './components/LizzardCStrawLid3DStudio';
import { LizzardFlowLid3DStudio } from './components/LizzardFlowLid3DStudio';
import { LizzardSiliconeBand3DStudio } from './components/LizzardSiliconeBand3DStudio';
import { LizzardSpoutLid3DStudio } from './components/LizzardSpoutLid3DStudio';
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
import { renderCokeBottleFrame } from './engine/cokeBottleRenderer';
import { renderCokeNoirFrame } from './engine/cokeNoirRenderer';
import { renderTheatreDrosteFrame } from './engine/theatreDrosteRenderer';
import { renderBrutalistOrbFrame } from './engine/brutalistOrbRenderer';
import { renderZippoFireFrame } from './engine/zippoFireRenderer';
import { renderPowerPlusFrame } from './engine/powerPlusRenderer';
import { renderMangaBatteryFrame } from './engine/mangaBatteryRenderer';
import { renderTvForestFrame } from './engine/tvForestRenderer';
import { renderBorderBustFrame } from './engine/borderBustRenderer';
import { renderMaumelaFreezeFrame } from './engine/maumelaFreezeRenderer';
import { renderMosselBayFrame } from './engine/mosselBayRenderer';
import { renderPretoriaFrame } from './engine/pretoriaRenderer';
import {
  renderKdpSplit4x5Part1Frame,
  renderKdpSplit4x5Part2Frame,
  renderKdpSplitPart1Frame,
  renderKdpSplitPart2Frame,
} from './engine/kdpSplitRenderer';
import {
  renderKdpTrendy4x5Part1Frame,
  renderKdpTrendy4x5Part2Frame,
  renderKdpTrendyPart1Frame,
  renderKdpTrendyPart2Frame,
} from './engine/kdpTrendyRenderer';
import {
  renderKdpMmgCircles16x9Frame,
  renderKdpMmgCircles4x5Frame,
  renderKdpMmgDark16x9Frame,
  renderKdpMmgDark4x5Frame,
  renderKdpMmgLight16x9Frame,
  renderKdpMmgLight4x5Frame,
} from './engine/kdpMmgRenderer';
import {
  renderKdpTnfNuptse4x5Frame,
  renderKdpTnfNuptse9x16Frame,
  renderKdpTnfThermo4x5Frame,
  renderKdpTnfThermo9x16Frame,
} from './engine/kdpTnfRenderer';
import {
  renderKdpCardFlip4x5Frame,
  renderKdpCardFlip9x16Frame,
} from './engine/kdpCardFlipRenderer';
import {
  renderKdpStack4x5Frame,
  renderKdpStack9x16Frame,
} from './engine/kdpStackRenderer';
import {
  renderKdpDynamic4x5Frame,
  renderKdpDynamic9x16Frame,
} from './engine/kdpDynamicRenderer';
import { renderAorRadiusArmsFrame } from './engine/aorRadiusArmsRenderer';
import { renderKdpLogoSableFrame } from './engine/kdpLogoSableRenderer';
import { renderAsBrokersFrame } from './engine/asBrokersRenderer';
import { renderAlbertonBatteryFrame } from './engine/albertonBatteryRenderer';
import {
  preloadAlbertonPowerPlusAssets,
  renderAlbertonPowerPlusFrame,
} from './engine/albertonPowerPlusRenderer';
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
import {
  CokeBottleCustomCopy,
  CokeBottleLayerFlags,
  DEFAULT_COKE_BOTTLE_COPY,
  DEFAULT_COKE_BOTTLE_LAYERS,
  getActiveCokeBottleAct,
} from './engine/cokeBottleTimeline';
import {
  CokeNoirCustomCopy,
  CokeNoirLayerFlags,
  DEFAULT_COKE_NOIR_COPY,
  DEFAULT_COKE_NOIR_LAYERS,
  getActiveCokeNoirAct,
} from './engine/cokeNoirTimeline';
import {
  DEFAULT_THEATRE_DROSTE_COPY,
  DEFAULT_THEATRE_DROSTE_LAYERS,
  TheatreDrosteCustomCopy,
  TheatreDrosteLayerFlags,
  getActiveTheatreDrosteAct,
} from './engine/theatreDrosteTimeline';
import {
  BrutalistOrbCustomCopy,
  BrutalistOrbLayerFlags,
  DEFAULT_BRUTALIST_ORB_COPY,
  DEFAULT_BRUTALIST_ORB_LAYERS,
  getActiveBrutalistOrbAct,
} from './engine/brutalistOrbTimeline';
import {
  DEFAULT_ZIPPO_FIRE_COPY,
  DEFAULT_ZIPPO_FIRE_LAYERS,
  ZippoFireCustomCopy,
  ZippoFireLayerFlags,
  getActiveZippoFireAct,
} from './engine/zippoFireTimeline';
import {
  DEFAULT_POWER_PLUS_COPY,
  DEFAULT_POWER_PLUS_LAYERS,
  PowerPlusCustomCopy,
  PowerPlusLayerFlags,
  getActivePowerPlusAct,
} from './engine/powerPlusTimeline';
import {
  DEFAULT_MANGA_BATTERY_COPY,
  DEFAULT_MANGA_BATTERY_LAYERS,
  MangaBatteryCustomCopy,
  MangaBatteryLayerFlags,
  getActiveMangaBatteryAct,
} from './engine/mangaBatteryTimeline';
import {
  DEFAULT_TV_FOREST_COPY,
  DEFAULT_TV_FOREST_LAYERS,
  TvForestCustomCopy,
  TvForestLayerFlags,
  getActiveTvForestAct,
} from './engine/tvForestTimeline';
import {
  BorderBustCustomCopy,
  BorderBustLayerFlags,
  DEFAULT_BORDER_BUST_COPY,
  DEFAULT_BORDER_BUST_LAYERS,
  getActiveBorderBustAct,
} from './engine/borderBustTimeline';
import {
  DEFAULT_MAUMELA_FREEZE_COPY,
  DEFAULT_MAUMELA_FREEZE_LAYERS,
  MaumelaFreezeCustomCopy,
  MaumelaFreezeLayerFlags,
  getActiveMaumelaFreezeAct,
} from './engine/maumelaFreezeTimeline';
import {
  DEFAULT_MOSSEL_BAY_COPY,
  DEFAULT_MOSSEL_BAY_LAYERS,
  MosselBayCustomCopy,
  MosselBayLayerFlags,
  getActiveMosselBayAct,
} from './engine/mosselBayTimeline';
import {
  DEFAULT_PRETORIA_COPY,
  DEFAULT_PRETORIA_LAYERS,
  PretoriaCustomCopy,
  PretoriaLayerFlags,
  getActivePretoriaAct,
} from './engine/pretoriaTimeline';
import {
  DEFAULT_KDP_SPLIT_LAYERS,
  DEFAULT_KDP_SPLIT_PART1_COPY,
  DEFAULT_KDP_SPLIT_PART2_COPY,
  KdpSplitCustomCopy,
  KdpSplitLayerFlags,
  getActiveKdpSplit4x5Part1Act,
  getActiveKdpSplit4x5Part2Act,
  getActiveKdpSplitPart1Act,
  getActiveKdpSplitPart2Act,
} from './engine/kdpSplitTimeline';
import {
  DEFAULT_KDP_TRENDY_LAYERS,
  DEFAULT_KDP_TRENDY_PART1_COPY,
  DEFAULT_KDP_TRENDY_PART2_COPY,
  KdpTrendyCustomCopy,
  KdpTrendyLayerFlags,
  getActiveKdpTrendy4x5Part1Act,
  getActiveKdpTrendy4x5Part2Act,
  getActiveKdpTrendyPart1Act,
  getActiveKdpTrendyPart2Act,
} from './engine/kdpTrendyTimeline';
import {
  DEFAULT_KDP_MMG_CIRCLES_COPY,
  DEFAULT_KDP_MMG_DARK_COPY,
  DEFAULT_KDP_MMG_LAYERS,
  DEFAULT_KDP_MMG_LIGHT_COPY,
  KdpMmgCustomCopy,
  KdpMmgLayerFlags,
  KdpMmgMode,
  getActiveKdpMmgCircles4x5Act,
  getActiveKdpMmgCirclesAct,
  getActiveKdpMmgDark4x5Act,
  getActiveKdpMmgDarkAct,
  getActiveKdpMmgLight4x5Act,
  getActiveKdpMmgLightAct,
} from './engine/kdpMmgTimeline';
import {
  DEFAULT_KDP_TNF_LAYERS,
  DEFAULT_KDP_TNF_NUPTSE_COPY,
  DEFAULT_KDP_TNF_THERMO_COPY,
  KdpTnfCustomCopy,
  KdpTnfLayerFlags,
  KdpTnfMode,
  getActiveKdpTnfNuptse4x5Act,
  getActiveKdpTnfNuptse9x16Act,
  getActiveKdpTnfThermo4x5Act,
  getActiveKdpTnfThermo9x16Act,
} from './engine/kdpTnfTimeline';
import {
  DEFAULT_KDP_CARDFLIP_COPY,
  DEFAULT_KDP_CARDFLIP_LAYERS,
  KdpCardFlipCustomCopy,
  KdpCardFlipLayerFlags,
  getActiveKdpCardFlip4x5Act,
  getActiveKdpCardFlip9x16Act,
} from './engine/kdpCardFlipTimeline';
import {
  DEFAULT_KDP_STACK_COPY,
  DEFAULT_KDP_STACK_LAYERS,
  KdpStackCustomCopy,
  KdpStackLayerFlags,
  getActiveKdpStack4x5Act,
  getActiveKdpStack9x16Act,
} from './engine/kdpStackTimeline';
import {
  DEFAULT_KDP_DYNAMIC_COPY,
  DEFAULT_KDP_DYNAMIC_LAYERS,
  KdpDynamicCustomCopy,
  KdpDynamicLayerFlags,
  getActiveKdpDynamic4x5Act,
  getActiveKdpDynamic9x16Act,
} from './engine/kdpDynamicTimeline';
import {
  AOR_COLOUR_PRESETS,
  AorRadiusArmsCustomCopy,
  AorRadiusArmsLayerFlags,
  DEFAULT_AOR_RADIUS_ARMS_COPY,
  DEFAULT_AOR_RADIUS_ARMS_LAYERS,
  getActiveAorRadiusArmsScene,
} from './engine/aorRadiusArmsTimeline';
import {
  DEFAULT_KDP_LOGO_SABLE_COPY,
  DEFAULT_KDP_LOGO_SABLE_LAYERS,
  KDP_LOGO_ENDCARD_STYLES,
  KDP_LOGO_THEMES,
  KdpLogoSableCustomCopy,
  KdpLogoSableLayerFlags,
  getActiveKdpLogoSableAct,
} from './engine/kdpLogoSableTimeline';
import {
  AsBrokersCustomCopy,
  AsBrokersLayerFlags,
  DEFAULT_AS_BROKERS_COPY,
  DEFAULT_AS_BROKERS_LAYERS,
  getActiveAsBrokersAct,
} from './engine/asBrokersTimeline';
import {
  AlbertonBatteryCustomCopy,
  AlbertonBatteryLayerFlags,
  DEFAULT_ALBERTON_BATTERY_COPY,
  DEFAULT_ALBERTON_BATTERY_LAYERS,
  getActiveAlbertonBatteryAct,
} from './engine/albertonBatteryTimeline';
import {
  AlbertonPowerPlusCustomCopy,
  AlbertonPowerPlusLayerFlags,
  DEFAULT_ALBERTON_POWERPLUS_COPY,
  DEFAULT_ALBERTON_POWERPLUS_LAYERS,
  getActiveAlbertonPowerPlusAct,
} from './engine/albertonPowerPlusTimeline';
import {
  KDP_4X5_BODY_DURATIONS,
  KDP_CIRCLE_IRIS_DUR,
  KDP_CIRCLE_OUTRO_TOTAL_DUR,
  KDP_INTRO_DURATION,
  KDP_LOGO_OUTRO_START_OFFSET,
  getKdp4x5OutroHandoff,
  getKdp4x5OutroStart,
  isKdp4x5OutroProjectId,
  renderWithKdpCircleOutro,
} from './engine/kdpOutroCompositor';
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

type StudioTab =
  | 'bumper-3d'
  | 'silicone-band-3d'
  | 'c-straw-lid-3d'
  | 'spout-lid-3d'
  | 'flow-lid-3d'
  | 'lizzard-film'
  | 'lizzard-3d'
  | 'recreation'
  | 'compare'
  | 'mix-match'
  | 'kdp-week';
type AudioSource = 'synth' | 'original' | 'muted';

export default function App() {
  // Default to Protective Silicone Bumper 3D Studio (all lids, bands & flask 1 click away)
  const [projectId, setProjectId] = useState<ProjectId>('alberton-powerplus-ui');
  const [activeTab, setActiveTab] = useState<StudioTab>('bumper-3d');
  const [aspectMode, setAspectMode] = useState<AspectMode>('9:16');
  const [isPlaying, setIsPlaying] = useState(false);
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
  // Project 50: Coca-Cola Contour Bottle Liquid Morph (5.03s 16:9)
  const [cokeBottleLayers, setCokeBottleLayers] = useState<CokeBottleLayerFlags>(
    DEFAULT_COKE_BOTTLE_LAYERS
  );
  const [cokeBottleCopy, setCokeBottleCopy] = useState<CokeBottleCustomCopy>(
    DEFAULT_COKE_BOTTLE_COPY
  );
  // Project 51: Coca-Cola Zero Sugar Real Magic Noir Heist (12.75s 9:16)
  const [cokeNoirLayers, setCokeNoirLayers] = useState<CokeNoirLayerFlags>(
    DEFAULT_COKE_NOIR_LAYERS
  );
  const [cokeNoirCopy, setCokeNoirCopy] = useState<CokeNoirCustomCopy>(
    DEFAULT_COKE_NOIR_COPY
  );
  // Project 52: Théâtre des Champs-Élysées Art-Deco Droste Loop (11.67s 4:5)
  const [theatreDrosteLayers, setTheatreDrosteLayers] = useState<TheatreDrosteLayerFlags>(
    DEFAULT_THEATRE_DROSTE_LAYERS
  );
  const [theatreDrosteCopy, setTheatreDrosteCopy] = useState<TheatreDrosteCustomCopy>(
    DEFAULT_THEATRE_DROSTE_COPY
  );
  // Project 53: Waywell Brutalist Red Orb & Urban Signal (16.90s 9:16)
  const [brutalistOrbLayers, setBrutalistOrbLayers] = useState<BrutalistOrbLayerFlags>(
    DEFAULT_BRUTALIST_ORB_LAYERS
  );
  const [brutalistOrbCopy, setBrutalistOrbCopy] = useState<BrutalistOrbCustomCopy>(
    DEFAULT_BRUTALIST_ORB_COPY
  );
  // Project 54: Hand-Drawn Blue-Flame Zippo Tricks (10.57s 9:16)
  const [zippoFireLayers, setZippoFireLayers] = useState<ZippoFireLayerFlags>(
    DEFAULT_ZIPPO_FIRE_LAYERS
  );
  const [zippoFireCopy, setZippoFireCopy] = useState<ZippoFireCustomCopy>(
    DEFAULT_ZIPPO_FIRE_COPY
  );
  // Project 55: Power Plus 652 Analog Xerox Ignition (16.20s 9:16)
  const [powerPlusLayers, setPowerPlusLayers] = useState<PowerPlusLayerFlags>(
    DEFAULT_POWER_PLUS_LAYERS
  );
  const [powerPlusCopy, setPowerPlusCopy] = useState<PowerPlusCustomCopy>(
    DEFAULT_POWER_PLUS_COPY
  );
  // Project 56: Power Plus 652 Manga Drift Surge (18.00s 9:16)
  const [mangaBatteryLayers, setMangaBatteryLayers] = useState<MangaBatteryLayerFlags>(
    DEFAULT_MANGA_BATTERY_LAYERS
  );
  const [mangaBatteryCopy, setMangaBatteryCopy] = useState<MangaBatteryCustomCopy>(
    DEFAULT_MANGA_BATTERY_COPY
  );
  // Project 57: Power Plus 652 Cut Through The Noise — CRT TV Forest (14.00s 9:16)
  const [tvForestLayers, setTvForestLayers] = useState<TvForestLayerFlags>(
    DEFAULT_TV_FOREST_LAYERS
  );
  const [tvForestCopy, setTvForestCopy] = useState<TvForestCustomCopy>(
    DEFAULT_TV_FOREST_COPY
  );
  // Project 58: Border Bust Mixed-Media Documentary — 582 Passports & R147,300 Cash (18.00s 9:16)
  const [borderBustLayers, setBorderBustLayers] = useState<BorderBustLayerFlags>(
    DEFAULT_BORDER_BUST_LAYERS
  );
  const [borderBustCopy, setBorderBustCopy] = useState<BorderBustCustomCopy>(
    DEFAULT_BORDER_BUST_COPY
  );
  const [borderBustVoice, setBorderBustVoice] = useState<'Charon' | 'Kore' | 'Fenrir' | 'Puck' | 'Zephyr'>('Charon');
  const [borderBustVoUrl, setBorderBustVoUrl] = useState<string | null>(null);
  const [borderBustVoLoading, setBorderBustVoLoading] = useState(false);
  const [borderBustVoError, setBorderBustVoError] = useState<string | null>(null);
  // Project 59: Maumela R900M SIU Asset Freeze Documentary (18.00s 9:16)
  const [maumelaFreezeLayers, setMaumelaFreezeLayers] = useState<MaumelaFreezeLayerFlags>(
    DEFAULT_MAUMELA_FREEZE_LAYERS
  );
  const [maumelaFreezeCopy, setMaumelaFreezeCopy] = useState<MaumelaFreezeCustomCopy>(
    DEFAULT_MAUMELA_FREEZE_COPY
  );
  const [maumelaVoice, setMaumelaVoice] = useState<'Charon' | 'Kore' | 'Fenrir' | 'Puck' | 'Zephyr'>('Charon');
  const [maumelaVoUrl, setMaumelaVoUrl] = useState<string | null>(null);
  const [maumelaVoLoading, setMaumelaVoLoading] = useState(false);
  const [maumelaVoError, setMaumelaVoError] = useState<string | null>(null);
  // Project 60: History of Mossel Bay · 164,000 Years Documentary (60.00s 9:16)
  const [mosselBayLayers, setMosselBayLayers] = useState<MosselBayLayerFlags>(
    DEFAULT_MOSSEL_BAY_LAYERS
  );
  const [mosselBayCopy, setMosselBayCopy] = useState<MosselBayCustomCopy>(
    DEFAULT_MOSSEL_BAY_COPY
  );
  const [mosselVoice, setMosselVoice] = useState<'Charon' | 'Kore' | 'Fenrir' | 'Puck' | 'Zephyr'>('Charon');
  const [mosselVoUrl, setMosselVoUrl] = useState<string | null>(null);
  const [mosselVoLoading, setMosselVoLoading] = useState(false);
  const [mosselVoError, setMosselVoError] = useState<string | null>(null);
  // Project 61: History of Pretoria · The Jacaranda Capital Documentary (60.00s 9:16)
  const [pretoriaLayers, setPretoriaLayers] = useState<PretoriaLayerFlags>(
    DEFAULT_PRETORIA_LAYERS
  );
  const [pretoriaCopy, setPretoriaCopy] = useState<PretoriaCustomCopy>(
    DEFAULT_PRETORIA_COPY
  );
  const [pretoriaVoice, setPretoriaVoice] = useState<'Charon' | 'Kore' | 'Fenrir' | 'Puck' | 'Zephyr'>('Charon');
  const [pretoriaVoUrl, setPretoriaVoUrl] = useState<string | null>(null);
  const [pretoriaVoLoading, setPretoriaVoLoading] = useState(false);
  const [pretoriaVoError, setPretoriaVoError] = useState<string | null>(null);
  // Projects 62 & 63: Krugersdorp Painting Split-Screen Minimal Bento (Parts 1 & 2, 15.00s 16:9)
  const [kdpSplitPart1Layers, setKdpSplitPart1Layers] = useState<KdpSplitLayerFlags>(
    DEFAULT_KDP_SPLIT_LAYERS
  );
  const [kdpSplitPart1Copy, setKdpSplitPart1Copy] = useState<KdpSplitCustomCopy>(
    DEFAULT_KDP_SPLIT_PART1_COPY
  );
  const [kdpSplitPart2Layers, setKdpSplitPart2Layers] = useState<KdpSplitLayerFlags>(
    DEFAULT_KDP_SPLIT_LAYERS
  );
  const [kdpSplitPart2Copy, setKdpSplitPart2Copy] = useState<KdpSplitCustomCopy>(
    DEFAULT_KDP_SPLIT_PART2_COPY
  );
  // Projects 66–69: Krugersdorp Painting Trendy Mosaic Intro (16:9 & 4:5 Vertical, Parts 1 & 2, 18.00s)
  const [kdpTrendyPart1Layers, setKdpTrendyPart1Layers] = useState<KdpTrendyLayerFlags>(
    DEFAULT_KDP_TRENDY_LAYERS
  );
  const [kdpTrendyPart1Copy, setKdpTrendyPart1Copy] = useState<KdpTrendyCustomCopy>(
    DEFAULT_KDP_TRENDY_PART1_COPY
  );
  const [kdpTrendyPart2Layers, setKdpTrendyPart2Layers] = useState<KdpTrendyLayerFlags>(
    DEFAULT_KDP_TRENDY_LAYERS
  );
  const [kdpTrendyPart2Copy, setKdpTrendyPart2Copy] = useState<KdpTrendyCustomCopy>(
    DEFAULT_KDP_TRENDY_PART2_COPY
  );
  // Projects 70–75: Krugersdorp Painting 3-in-1 Multi-Screen Slideshow (Clips 1–3, 16:9 & 4:5)
  const [kdpMmgDarkLayers, setKdpMmgDarkLayers] = useState<KdpMmgLayerFlags>(
    DEFAULT_KDP_MMG_LAYERS
  );
  const [kdpMmgDarkCopy, setKdpMmgDarkCopy] = useState<KdpMmgCustomCopy>(
    DEFAULT_KDP_MMG_DARK_COPY
  );
  const [kdpMmgCirclesLayers, setKdpMmgCirclesLayers] = useState<KdpMmgLayerFlags>(
    DEFAULT_KDP_MMG_LAYERS
  );
  const [kdpMmgCirclesCopy, setKdpMmgCirclesCopy] = useState<KdpMmgCustomCopy>(
    DEFAULT_KDP_MMG_CIRCLES_COPY
  );
  const [kdpMmgLightLayers, setKdpMmgLightLayers] = useState<KdpMmgLayerFlags>(
    DEFAULT_KDP_MMG_LAYERS
  );
  const [kdpMmgLightCopy, setKdpMmgLightCopy] = useState<KdpMmgCustomCopy>(
    DEFAULT_KDP_MMG_LIGHT_COPY
  );
  // Projects 76–79: Krugersdorp Painting 9:16 & 4:5 Split-Pulse & Cobalt Pillar Verticals
  const [kdpTnfThermoLayers, setKdpTnfThermoLayers] = useState<KdpTnfLayerFlags>(
    DEFAULT_KDP_TNF_LAYERS
  );
  const [kdpTnfThermoCopy, setKdpTnfThermoCopy] = useState<KdpTnfCustomCopy>(
    DEFAULT_KDP_TNF_THERMO_COPY
  );
  const [kdpTnfNuptseLayers, setKdpTnfNuptseLayers] = useState<KdpTnfLayerFlags>(
    DEFAULT_KDP_TNF_LAYERS
  );
  const [kdpTnfNuptseCopy, setKdpTnfNuptseCopy] = useState<KdpTnfCustomCopy>(
    DEFAULT_KDP_TNF_NUPTSE_COPY
  );
  // Projects 80–81: Krugersdorp Painting 3D Postcard Flip Carousel (9:16 & 4:5 Vertical)
  const [kdpCardFlipLayers, setKdpCardFlipLayers] = useState<KdpCardFlipLayerFlags>(
    DEFAULT_KDP_CARDFLIP_LAYERS
  );
  const [kdpCardFlipCopy, setKdpCardFlipCopy] = useState<KdpCardFlipCustomCopy>(
    DEFAULT_KDP_CARDFLIP_COPY
  );
  // Projects 82–83: Krugersdorp Painting 3D Vertical Card Stack (9:16 & 4:5 Vertical)
  const [kdpStackLayers, setKdpStackLayers] = useState<KdpStackLayerFlags>(
    DEFAULT_KDP_STACK_LAYERS
  );
  const [kdpStackCopy, setKdpStackCopy] = useState<KdpStackCustomCopy>(
    DEFAULT_KDP_STACK_COPY
  );
  // Projects 84–85: Krugersdorp Painting Dynamic Kinetic Opener (9:16 & 4:5 Vertical)
  const [kdpDynamicLayers, setKdpDynamicLayers] = useState<KdpDynamicLayerFlags>(
    DEFAULT_KDP_DYNAMIC_LAYERS
  );
  const [kdpDynamicCopy, setKdpDynamicCopy] = useState<KdpDynamicCustomCopy>(
    DEFAULT_KDP_DYNAMIC_COPY
  );
  // Projects 86–87: Absolute Offroad · Toyota Land Cruiser Radius Arms (9:16 & 4:5 Vertical)
  const [aorRadiusArmsLayers, setAorRadiusArmsLayers] = useState<AorRadiusArmsLayerFlags>(
    DEFAULT_AOR_RADIUS_ARMS_LAYERS
  );
  const [aorRadiusArmsCopy, setAorRadiusArmsCopy] = useState<AorRadiusArmsCustomCopy>(
    DEFAULT_AOR_RADIUS_ARMS_COPY
  );
  // Project 88: Krugersdorp Painting · Kinetic Polarity Logo Reveal (Sable concept)
  const [kdpLogoSableLayers, setKdpLogoSableLayers] = useState<KdpLogoSableLayerFlags>(
    DEFAULT_KDP_LOGO_SABLE_LAYERS
  );
  const [kdpLogoSableCopy, setKdpLogoSableCopy] = useState<KdpLogoSableCustomCopy>(
    DEFAULT_KDP_LOGO_SABLE_COPY
  );
  // Project 89: AS Brokers CC · Business Risk Review Commercial Ad
  const [asBrokersLayers, setAsBrokersLayers] = useState<AsBrokersLayerFlags>(
    DEFAULT_AS_BROKERS_LAYERS
  );
  const [asBrokersCopy, setAsBrokersCopy] = useState<AsBrokersCustomCopy>(
    DEFAULT_AS_BROKERS_COPY
  );
  // Project 90: Alberton Battery Mart · 14s Minimalist Delivery Ad
  const [albertonBatteryLayers, setAlbertonBatteryLayers] =
    useState<AlbertonBatteryLayerFlags>(DEFAULT_ALBERTON_BATTERY_LAYERS);
  const [albertonBatteryCopy, setAlbertonBatteryCopy] =
    useState<AlbertonBatteryCustomCopy>(DEFAULT_ALBERTON_BATTERY_COPY);
  // Project 91: Alberton Battery Mart · Power Plus 652 Motion UI (21.5s)
  const [albertonPowerPlusLayers, setAlbertonPowerPlusLayers] =
    useState<AlbertonPowerPlusLayerFlags>(DEFAULT_ALBERTON_POWERPLUS_LAYERS);
  const [albertonPowerPlusCopy, setAlbertonPowerPlusCopy] =
    useState<AlbertonPowerPlusCustomCopy>(DEFAULT_ALBERTON_POWERPLUS_COPY);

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
  const cokeBottleSoundRef = useRef<CokeBottleSoundEngine | null>(null);
  const cokeNoirSoundRef = useRef<CokeNoirSoundEngine | null>(null);
  const theatreDrosteSoundRef = useRef<TheatreDrosteSoundEngine | null>(null);
  const brutalistOrbSoundRef = useRef<BrutalistOrbSoundEngine | null>(null);
  const zippoFireSoundRef = useRef<ZippoFireSoundEngine | null>(null);
  const powerPlusSoundRef = useRef<PowerPlusSoundEngine | null>(null);
  const mangaBatterySoundRef = useRef<MangaBatterySoundEngine | null>(null);
  const tvForestSoundRef = useRef<TvForestSoundEngine | null>(null);
  const borderBustSoundRef = useRef<BorderBustSoundEngine | null>(null);
  const maumelaFreezeSoundRef = useRef<MaumelaFreezeSoundEngine | null>(null);
  const mosselBaySoundRef = useRef<MosselBaySoundEngine | null>(null);
  const pretoriaSoundRef = useRef<PretoriaSoundEngine | null>(null);
  const kdpSplitSoundRef = useRef<KdpSplitSoundEngine | null>(null);
  const kdpTrendySoundRef = useRef<KdpTrendySoundEngine | null>(null);
  const kdpMmgSoundRef = useRef<KdpMmgSoundEngine | null>(null);
  const kdpTnfSoundRef = useRef<KdpTnfSoundEngine | null>(null);
  const kdpCardFlipSoundRef = useRef<KdpCardFlipSoundEngine | null>(null);
  const kdpStackSoundRef = useRef<KdpStackSoundEngine | null>(null);
  const kdpDynamicSoundRef = useRef<KdpDynamicSoundEngine | null>(null);
  const aorRadiusArmsSoundRef = useRef<AorRadiusArmsSoundEngine | null>(null);
  const kdpLogoSableSoundRef = useRef<KdpLogoSableSoundEngine | null>(null);
  const asBrokersSoundRef = useRef<AsBrokersSoundEngine | null>(null);
  const albertonBatterySoundRef = useRef<AlbertonBatterySoundEngine | null>(null);
  const albertonPowerPlusSoundRef = useRef<AlbertonPowerPlusSoundEngine | null>(null);
  const kdpWeeklyMusicRef = useRef<KdpWeeklyMusicPlayer | null>(null);
  const audioSourceRef = useRef<AudioSource>(audioSource);
  audioSourceRef.current = audioSource;
  const activeTabRef = useRef(activeTab);
  activeTabRef.current = activeTab;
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
  if (!cokeBottleSoundRef.current) {
    cokeBottleSoundRef.current = new CokeBottleSoundEngine();
  }
  if (!cokeNoirSoundRef.current) {
    cokeNoirSoundRef.current = new CokeNoirSoundEngine();
  }
  if (!theatreDrosteSoundRef.current) {
    theatreDrosteSoundRef.current = new TheatreDrosteSoundEngine();
  }
  if (!brutalistOrbSoundRef.current) {
    brutalistOrbSoundRef.current = new BrutalistOrbSoundEngine();
  }
  if (!zippoFireSoundRef.current) {
    zippoFireSoundRef.current = new ZippoFireSoundEngine();
  }
  if (!powerPlusSoundRef.current) {
    powerPlusSoundRef.current = new PowerPlusSoundEngine();
  }
  if (!mangaBatterySoundRef.current) {
    mangaBatterySoundRef.current = new MangaBatterySoundEngine();
  }
  if (!tvForestSoundRef.current) {
    tvForestSoundRef.current = new TvForestSoundEngine();
  }
  if (!borderBustSoundRef.current) {
    borderBustSoundRef.current = new BorderBustSoundEngine();
  }
  if (!maumelaFreezeSoundRef.current) {
    maumelaFreezeSoundRef.current = new MaumelaFreezeSoundEngine();
  }
  if (!mosselBaySoundRef.current) {
    mosselBaySoundRef.current = new MosselBaySoundEngine();
  }
  if (!pretoriaSoundRef.current) {
    pretoriaSoundRef.current = new PretoriaSoundEngine();
  }
  if (!kdpSplitSoundRef.current) {
    kdpSplitSoundRef.current = new KdpSplitSoundEngine();
  }
  if (!kdpTrendySoundRef.current) {
    kdpTrendySoundRef.current = new KdpTrendySoundEngine();
  }
  if (!kdpMmgSoundRef.current) {
    kdpMmgSoundRef.current = new KdpMmgSoundEngine();
  }
  if (!kdpTnfSoundRef.current) {
    kdpTnfSoundRef.current = new KdpTnfSoundEngine();
  }
  if (!kdpCardFlipSoundRef.current) {
    kdpCardFlipSoundRef.current = new KdpCardFlipSoundEngine();
  }
  if (!kdpStackSoundRef.current) {
    kdpStackSoundRef.current = new KdpStackSoundEngine();
  }
  if (!kdpDynamicSoundRef.current) {
    kdpDynamicSoundRef.current = new KdpDynamicSoundEngine();
  }
  if (!aorRadiusArmsSoundRef.current) {
    aorRadiusArmsSoundRef.current = new AorRadiusArmsSoundEngine();
  }
  if (!kdpLogoSableSoundRef.current) {
    kdpLogoSableSoundRef.current = new KdpLogoSableSoundEngine();
  }
  if (!asBrokersSoundRef.current) {
    asBrokersSoundRef.current = new AsBrokersSoundEngine();
  }
  if (!albertonBatterySoundRef.current) {
    albertonBatterySoundRef.current = new AlbertonBatterySoundEngine();
  }
  if (!albertonPowerPlusSoundRef.current) {
    albertonPowerPlusSoundRef.current = new AlbertonPowerPlusSoundEngine();
  }
  if (!kdpWeeklyMusicRef.current) {
    kdpWeeklyMusicRef.current = new KdpWeeklyMusicPlayer();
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
    const playCokeBottle =
      audioSource === 'synth' && projectId === 'coke-bottle-splash';
    const playCokeNoir =
      audioSource === 'synth' && projectId === 'coke-noir-heist';
    const playTheatreDroste =
      audioSource === 'synth' && projectId === 'theatre-droste-loop';
    const playBrutalistOrb =
      audioSource === 'synth' && projectId === 'brutalist-orb-signal';
    const playZippoFire =
      audioSource === 'synth' && projectId === 'zippo-blue-flame';
    const playPowerPlus =
      audioSource === 'synth' && projectId === 'power-plus-652-xerox';
    const playMangaBattery =
      audioSource === 'synth' && projectId === 'power-plus-652-manga';
    const playTvForest =
      audioSource === 'synth' && projectId === 'power-plus-652-tv-forest';
    const playBorderBust =
      audioSource === 'synth' && projectId === 'border-bust-doc';
    const playMaumelaFreeze =
      audioSource === 'synth' && projectId === 'maumela-freeze-doc';
    const playMosselBay =
      audioSource === 'synth' && projectId === 'mossel-bay-history';
    const playPretoria =
      audioSource === 'synth' && projectId === 'pretoria-history';
    const usesKdpWeeklyMusic = !customAudioUrl && hasKdpWeeklyMusic(projectId);
    const playKdpSplit =
      audioSource === 'synth' &&
      !usesKdpWeeklyMusic &&
      (projectId === 'kdp-split-roof-exterior' ||
        projectId === 'kdp-split-estates-vacant' ||
        projectId === 'kdp-split-roof-exterior-4x5' ||
        projectId === 'kdp-split-estates-vacant-4x5');
    const playKdpTrendy =
      audioSource === 'synth' &&
      (projectId === 'kdp-trendy-roof-exterior' ||
        projectId === 'kdp-trendy-estates-vacant' ||
        projectId === 'kdp-trendy-roof-exterior-4x5' ||
        projectId === 'kdp-trendy-estates-vacant-4x5');
    const playKdpMmg =
      audioSource === 'synth' &&
      (projectId === 'kdp-mmg-dark-16x9' ||
        projectId === 'kdp-mmg-circles-16x9' ||
        projectId === 'kdp-mmg-light-16x9' ||
        projectId === 'kdp-mmg-dark-4x5' ||
        projectId === 'kdp-mmg-circles-4x5' ||
        projectId === 'kdp-mmg-light-4x5');
    const playKdpTnf =
      audioSource === 'synth' &&
      (projectId === 'kdp-tnf-thermo-9x16' ||
        projectId === 'kdp-tnf-nuptse-9x16' ||
        projectId === 'kdp-tnf-thermo-4x5' ||
        projectId === 'kdp-tnf-nuptse-4x5');
    const playKdpCardFlip =
      audioSource === 'synth' &&
      (projectId === 'kdp-cardflip-9x16' || projectId === 'kdp-cardflip-4x5');
    const playKdpStack =
      audioSource === 'synth' &&
      !usesKdpWeeklyMusic &&
      (projectId === 'kdp-stack-9x16' || projectId === 'kdp-stack-4x5');
    const playKdpDynamic =
      audioSource === 'synth' &&
      !usesKdpWeeklyMusic &&
      (projectId === 'kdp-dynamic-9x16' || projectId === 'kdp-dynamic-4x5');
    const playAorRadiusArms =
      audioSource === 'synth' &&
      (projectId === 'aor-radius-arms-9x16' || projectId === 'aor-radius-arms-4x5');
    const playKdpLogoSable =
      audioSource === 'synth' &&
      activeTab !== 'kdp-week' &&
      activeTab !== 'bumper-3d' &&
      activeTab !== 'silicone-band-3d' &&
      activeTab !== 'c-straw-lid-3d' &&
      activeTab !== 'spout-lid-3d' &&
      activeTab !== 'flow-lid-3d' &&
      activeTab !== 'lizzard-3d' &&
      activeTab !== 'lizzard-film' &&
      (projectId === 'kdp-logo-sable' || isKdp4x5OutroProjectId(projectId));
    const playAsBrokers =
      audioSource === 'synth' &&
      activeTab !== 'kdp-week' &&
      activeTab !== 'bumper-3d' &&
      activeTab !== 'silicone-band-3d' &&
      activeTab !== 'c-straw-lid-3d' &&
      activeTab !== 'spout-lid-3d' &&
      activeTab !== 'flow-lid-3d' &&
      activeTab !== 'lizzard-3d' &&
      activeTab !== 'lizzard-film' &&
      projectId === 'as-brokers-risk-ad';
    const playAlbertonBattery =
      audioSource === 'synth' &&
      activeTab !== 'kdp-week' &&
      activeTab !== 'bumper-3d' &&
      activeTab !== 'silicone-band-3d' &&
      activeTab !== 'c-straw-lid-3d' &&
      activeTab !== 'spout-lid-3d' &&
      activeTab !== 'flow-lid-3d' &&
      activeTab !== 'lizzard-3d' &&
      activeTab !== 'lizzard-film' &&
      projectId === 'alberton-battery-mart';
    const playAlbertonPowerPlus =
      audioSource === 'synth' &&
      activeTab !== 'kdp-week' &&
      activeTab !== 'bumper-3d' &&
      activeTab !== 'silicone-band-3d' &&
      activeTab !== 'c-straw-lid-3d' &&
      activeTab !== 'spout-lid-3d' &&
      activeTab !== 'flow-lid-3d' &&
      activeTab !== 'lizzard-3d' &&
      activeTab !== 'lizzard-film' &&
      projectId === 'alberton-powerplus-ui';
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
    cokeBottleSoundRef.current?.setMuted(!playCokeBottle);
    cokeNoirSoundRef.current?.setMuted(!playCokeNoir);
    theatreDrosteSoundRef.current?.setMuted(!playTheatreDroste);
    brutalistOrbSoundRef.current?.setMuted(!playBrutalistOrb);
    zippoFireSoundRef.current?.setMuted(!playZippoFire);
    powerPlusSoundRef.current?.setMuted(!playPowerPlus);
    mangaBatterySoundRef.current?.setMuted(!playMangaBattery);
    tvForestSoundRef.current?.setMuted(!playTvForest);
    borderBustSoundRef.current?.setMuted(!playBorderBust);
    maumelaFreezeSoundRef.current?.setMuted(!playMaumelaFreeze);
    mosselBaySoundRef.current?.setMuted(!playMosselBay);
    pretoriaSoundRef.current?.setMuted(!playPretoria);
    kdpSplitSoundRef.current?.setMuted(!playKdpSplit);
    kdpTrendySoundRef.current?.setMuted(!playKdpTrendy);
    kdpMmgSoundRef.current?.setMuted(!playKdpMmg);
    kdpTnfSoundRef.current?.setMuted(!playKdpTnf);
    kdpCardFlipSoundRef.current?.setMuted(!playKdpCardFlip);
    kdpStackSoundRef.current?.setMuted(!playKdpStack);
    kdpDynamicSoundRef.current?.setMuted(!playKdpDynamic);
    aorRadiusArmsSoundRef.current?.setMuted(!playAorRadiusArms);
    kdpLogoSableSoundRef.current?.setMuted(!playKdpLogoSable);
    asBrokersSoundRef.current?.setMuted(!playAsBrokers);
    albertonBatterySoundRef.current?.setMuted(!playAlbertonBattery);
    albertonPowerPlusSoundRef.current?.setMuted(!playAlbertonPowerPlus);
    if (projectId === 'alberton-battery-mart') {
      albertonBatterySoundRef.current?.preload();
    }
    if (projectId === 'alberton-powerplus-ui') {
      preloadAlbertonPowerPlusAssets();
    }
    if (usesKdpWeeklyMusic) {
      kdpWeeklyMusicRef.current?.preload(projectId);
    }
    if (
      !usesKdpWeeklyMusic ||
      audioSource === 'muted' ||
      activeTab === 'kdp-week' ||
      activeTab === 'bumper-3d' ||
      activeTab === 'silicone-band-3d' ||
      activeTab === 'c-straw-lid-3d' ||
      activeTab === 'spout-lid-3d' ||
      activeTab === 'flow-lid-3d' ||
      activeTab === 'lizzard-3d' ||
      activeTab === 'lizzard-film'
    ) {
      kdpWeeklyMusicRef.current?.stop();
    }
  }, [audioSource, projectId, customAudioUrl, activeTab]);

  // Automatically load or synthesize the timed 18.00s Gemini TTS voiceover when Study 58 is active
  useEffect(() => {
    if (projectId !== 'border-bust-doc' || borderBustVoUrl) return;
    let cancelled = false;
    setBorderBustVoLoading(true);
    setBorderBustVoError(null);
    fetch('/api/voiceover/border-bust')
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok || !data?.ok || !data?.url) {
          throw new Error(data?.error || 'Could not generate documentary voiceover');
        }
        if (cancelled) return;
        setBorderBustVoUrl(data.url);
        if (data.voiceName) setBorderBustVoice(data.voiceName);
        setBorderBustVoiceoverUrl(data.url);
        await borderBustSoundRef.current?.preloadVoiceover(data.url);
      })
      .catch((err) => {
        if (!cancelled) {
          setBorderBustVoError(err instanceof Error ? err.message : 'Voiceover generation failed');
        }
      })
      .finally(() => {
        if (!cancelled) setBorderBustVoLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [projectId, borderBustVoUrl]);

  // Automatically load or synthesize the timed 18.00s Gemini TTS voiceover when Study 59 is active
  useEffect(() => {
    if (projectId !== 'maumela-freeze-doc' || maumelaVoUrl) return;
    let cancelled = false;
    setMaumelaVoLoading(true);
    setMaumelaVoError(null);
    fetch('/api/voiceover/maumela-freeze')
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok || !data?.ok || !data?.url) {
          throw new Error(data?.error || 'Could not generate court documentary voiceover');
        }
        if (cancelled) return;
        setMaumelaVoUrl(data.url);
        if (data.voiceName) setMaumelaVoice(data.voiceName);
        setMaumelaFreezeVoiceoverUrl(data.url);
        await maumelaFreezeSoundRef.current?.preloadVoiceover(data.url);
      })
      .catch((err) => {
        if (!cancelled) {
          setMaumelaVoError(err instanceof Error ? err.message : 'Voiceover generation failed');
        }
      })
      .finally(() => {
        if (!cancelled) setMaumelaVoLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [projectId, maumelaVoUrl]);

  // Automatically load or synthesize the timed 60.00s Gemini TTS voiceover when Study 60 is active
  useEffect(() => {
    if (projectId !== 'mossel-bay-history' || mosselVoUrl) return;
    let cancelled = false;
    setMosselVoLoading(true);
    setMosselVoError(null);
    fetch('/api/voiceover/mossel-bay')
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok || !data?.ok || !data?.url) {
          throw new Error(data?.error || 'Could not generate Mossel Bay documentary voiceover');
        }
        if (cancelled) return;
        setMosselVoUrl(data.url);
        if (data.voiceName) setMosselVoice(data.voiceName);
        setMosselBayVoiceoverUrl(data.url);
        await mosselBaySoundRef.current?.preloadVoiceover(data.url);
      })
      .catch((err) => {
        if (!cancelled) {
          setMosselVoError(err instanceof Error ? err.message : 'Voiceover generation failed');
        }
      })
      .finally(() => {
        if (!cancelled) setMosselVoLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [projectId, mosselVoUrl]);

  // Automatically load or synthesize the timed 60.00s Gemini TTS voiceover when Study 61 is active
  useEffect(() => {
    if (projectId !== 'pretoria-history' || pretoriaVoUrl) return;
    let cancelled = false;
    setPretoriaVoLoading(true);
    setPretoriaVoError(null);
    fetch('/api/voiceover/pretoria')
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok || !data?.ok || !data?.url) {
          throw new Error(data?.error || 'Could not generate Pretoria documentary voiceover');
        }
        if (cancelled) return;
        setPretoriaVoUrl(data.url);
        if (data.voiceName) setPretoriaVoice(data.voiceName);
        setPretoriaVoiceoverUrl(data.url);
        await pretoriaSoundRef.current?.preloadVoiceover(data.url);
      })
      .catch((err) => {
        if (!cancelled) {
          setPretoriaVoError(err instanceof Error ? err.message : 'Voiceover generation failed');
        }
      })
      .finally(() => {
        if (!cancelled) setPretoriaVoLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [projectId, pretoriaVoUrl]);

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
    cokeNoirSoundRef.current?.stop();
    theatreDrosteSoundRef.current?.stop();
    brutalistOrbSoundRef.current?.stop();
    zippoFireSoundRef.current?.stop();
    powerPlusSoundRef.current?.stop();
    mangaBatterySoundRef.current?.stop();
    tvForestSoundRef.current?.stop();
    borderBustSoundRef.current?.stop();
    maumelaFreezeSoundRef.current?.stop();
    mosselBaySoundRef.current?.stop();
    pretoriaSoundRef.current?.stop();
    kdpSplitSoundRef.current?.stop();
    kdpTrendySoundRef.current?.stop();
    kdpMmgSoundRef.current?.stop();
    kdpTnfSoundRef.current?.stop();
    kdpCardFlipSoundRef.current?.stop();
    kdpStackSoundRef.current?.stop();
    kdpDynamicSoundRef.current?.stop();
    aorRadiusArmsSoundRef.current?.stop();
    kdpLogoSableSoundRef.current?.resetEvents();
    asBrokersSoundRef.current?.resetEvents();
    albertonBatterySoundRef.current?.stop();
    albertonPowerPlusSoundRef.current?.stop();
    kdpWeeklyMusicRef.current?.stop();
  }, []);

  // 60fps Master Playback Loop
  useEffect(() => {
    if (!isPlaying) {
      kdpWeeklyMusicRef.current?.stop();
      albertonBatterySoundRef.current?.stop();
      albertonPowerPlusSoundRef.current?.stop();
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
      } else if (projectId === 'coke-bottle-splash') {
        cokeBottleSoundRef.current?.syncToTime(nextT, true);
      } else if (projectId === 'coke-noir-heist') {
        cokeNoirSoundRef.current?.sync(nextT, true);
      } else if (projectId === 'theatre-droste-loop') {
        theatreDrosteSoundRef.current?.sync(nextT, true);
      } else if (projectId === 'brutalist-orb-signal') {
        brutalistOrbSoundRef.current?.sync(nextT, true);
      } else if (projectId === 'zippo-blue-flame') {
        zippoFireSoundRef.current?.sync(nextT, true);
      } else if (projectId === 'power-plus-652-xerox') {
        powerPlusSoundRef.current?.sync(nextT, true);
      } else if (projectId === 'power-plus-652-manga') {
        mangaBatterySoundRef.current?.sync(nextT, true);
      } else if (projectId === 'power-plus-652-tv-forest') {
        tvForestSoundRef.current?.sync(nextT, true);
      } else if (projectId === 'border-bust-doc') {
        borderBustSoundRef.current?.sync(nextT, true);
      } else if (projectId === 'maumela-freeze-doc') {
        maumelaFreezeSoundRef.current?.sync(nextT, true);
      } else if (projectId === 'mossel-bay-history') {
        mosselBaySoundRef.current?.sync(nextT, true);
      } else if (projectId === 'pretoria-history') {
        pretoriaSoundRef.current?.sync(nextT, true);
      } else if (isKdp4x5OutroProjectId(projectId) && !customAudioUrlRef.current && hasKdpWeeklyMusic(projectId)) {
        // Real drop-synced music track across Intro + Body (0.00s → outroStartSec), fading cleanly into KDP Logo Outro SFX
        const outroStart = getKdp4x5OutroStart(projectId);
        const allowStudioAudio = audioSourceRef.current !== 'muted' && activeTabRef.current !== 'kdp-week';
        kdpWeeklyMusicRef.current?.sync(
          projectId,
          nextT,
          true,
          !allowStudioAudio,
          outroStart,
          speed
        );
        if (allowStudioAudio && nextT >= outroStart) {
          const outroElapsed = nextT - outroStart;
          const mappedLogoT =
            outroElapsed < KDP_CIRCLE_IRIS_DUR
              ? 0.35 + (outroElapsed / KDP_CIRCLE_IRIS_DUR) * 0.45
              : KDP_LOGO_OUTRO_START_OFFSET + (outroElapsed - KDP_CIRCLE_IRIS_DUR);
          kdpLogoSableSoundRef.current?.update(mappedLogoT, true);
        }
      } else if (isKdp4x5OutroProjectId(projectId) && nextT < KDP_INTRO_DURATION) {
        // Inside the 2.20s Kinetic Typography Intro: crisp editorial ticks & curtain wipe
        kdpLogoSableSoundRef.current?.updateIntro(nextT, true);
      } else if (isKdp4x5OutroProjectId(projectId) && nextT >= getKdp4x5OutroStart(projectId)) {
        // Inside the Circle-Iris → KDP Logo Reveal Outro: trigger the iris suction, stroke ticks & bloom chord
        const outroElapsed = nextT - getKdp4x5OutroStart(projectId);
        const mappedLogoT =
          outroElapsed < KDP_CIRCLE_IRIS_DUR
            ? 0.35 + (outroElapsed / KDP_CIRCLE_IRIS_DUR) * 0.45
            : KDP_LOGO_OUTRO_START_OFFSET + (outroElapsed - KDP_CIRCLE_IRIS_DUR);
        kdpLogoSableSoundRef.current?.update(mappedLogoT, true);
      } else if (
        projectId === 'kdp-split-roof-exterior' ||
        projectId === 'kdp-split-estates-vacant' ||
        projectId === 'kdp-split-roof-exterior-4x5' ||
        projectId === 'kdp-split-estates-vacant-4x5'
      ) {
        const syncT = isKdp4x5OutroProjectId(projectId) ? Math.max(0, nextT - KDP_INTRO_DURATION) : nextT;
        kdpSplitSoundRef.current?.sync(syncT, true);
      } else if (
        projectId === 'kdp-trendy-roof-exterior' ||
        projectId === 'kdp-trendy-estates-vacant' ||
        projectId === 'kdp-trendy-roof-exterior-4x5' ||
        projectId === 'kdp-trendy-estates-vacant-4x5'
      ) {
        const syncT = isKdp4x5OutroProjectId(projectId) ? Math.max(0, nextT - KDP_INTRO_DURATION) : nextT;
        kdpTrendySoundRef.current?.sync(syncT, true);
      } else if (
        projectId === 'kdp-mmg-dark-16x9' ||
        projectId === 'kdp-mmg-dark-4x5'
      ) {
        const syncT = isKdp4x5OutroProjectId(projectId) ? Math.max(0, nextT - KDP_INTRO_DURATION) : nextT;
        kdpMmgSoundRef.current?.sync(syncT, true, 'dark');
      } else if (
        projectId === 'kdp-mmg-circles-16x9' ||
        projectId === 'kdp-mmg-circles-4x5'
      ) {
        const syncT = isKdp4x5OutroProjectId(projectId) ? Math.max(0, nextT - KDP_INTRO_DURATION) : nextT;
        kdpMmgSoundRef.current?.sync(syncT, true, 'circles');
      } else if (
        projectId === 'kdp-mmg-light-16x9' ||
        projectId === 'kdp-mmg-light-4x5'
      ) {
        const syncT = isKdp4x5OutroProjectId(projectId) ? Math.max(0, nextT - KDP_INTRO_DURATION) : nextT;
        kdpMmgSoundRef.current?.sync(syncT, true, 'light');
      } else if (
        projectId === 'kdp-tnf-thermo-9x16' ||
        projectId === 'kdp-tnf-thermo-4x5'
      ) {
        const syncT = isKdp4x5OutroProjectId(projectId) ? Math.max(0, nextT - KDP_INTRO_DURATION) : nextT;
        kdpTnfSoundRef.current?.sync(syncT, true, 'thermo');
      } else if (
        projectId === 'kdp-tnf-nuptse-9x16' ||
        projectId === 'kdp-tnf-nuptse-4x5'
      ) {
        const syncT = isKdp4x5OutroProjectId(projectId) ? Math.max(0, nextT - KDP_INTRO_DURATION) : nextT;
        kdpTnfSoundRef.current?.sync(syncT, true, 'nuptse');
      } else if (
        projectId === 'kdp-cardflip-9x16' ||
        projectId === 'kdp-cardflip-4x5'
      ) {
        const syncT = isKdp4x5OutroProjectId(projectId) ? Math.max(0, nextT - KDP_INTRO_DURATION) : nextT;
        kdpCardFlipSoundRef.current?.sync(syncT, true);
      } else if (
        projectId === 'kdp-stack-9x16' ||
        projectId === 'kdp-stack-4x5'
      ) {
        const syncT = isKdp4x5OutroProjectId(projectId) ? Math.max(0, nextT - KDP_INTRO_DURATION) : nextT;
        kdpStackSoundRef.current?.sync(syncT, true);
      } else if (
        projectId === 'kdp-dynamic-9x16' ||
        projectId === 'kdp-dynamic-4x5'
      ) {
        const syncT = isKdp4x5OutroProjectId(projectId) ? Math.max(0, nextT - KDP_INTRO_DURATION) : nextT;
        kdpDynamicSoundRef.current?.sync(syncT, true);
      } else if (
        projectId === 'aor-radius-arms-9x16' ||
        projectId === 'aor-radius-arms-4x5'
      ) {
        aorRadiusArmsSoundRef.current?.sync(nextT, true);
      } else if (projectId === 'kdp-logo-sable') {
        kdpLogoSableSoundRef.current?.update(nextT, true);
      } else if (projectId === 'as-brokers-risk-ad') {
        asBrokersSoundRef.current?.update(nextT, true);
      } else if (projectId === 'alberton-battery-mart') {
        albertonBatterySoundRef.current?.update(nextT, true, speed);
      } else if (projectId === 'alberton-powerplus-ui') {
        albertonPowerPlusSoundRef.current?.update(nextT, true);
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
      asBrokersSoundRef.current?.resetEvents();
      albertonBatterySoundRef.current?.resetEvents();
      albertonPowerPlusSoundRef.current?.resetEvents();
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
    } else if (projectId === 'coke-bottle-splash') {
      setCokeBottleLayers(DEFAULT_COKE_BOTTLE_LAYERS);
      setCokeBottleCopy(DEFAULT_COKE_BOTTLE_COPY);
    } else if (projectId === 'coke-noir-heist') {
      setCokeNoirLayers(DEFAULT_COKE_NOIR_LAYERS);
      setCokeNoirCopy(DEFAULT_COKE_NOIR_COPY);
    } else if (projectId === 'theatre-droste-loop') {
      setTheatreDrosteLayers(DEFAULT_THEATRE_DROSTE_LAYERS);
      setTheatreDrosteCopy(DEFAULT_THEATRE_DROSTE_COPY);
    } else if (projectId === 'brutalist-orb-signal') {
      setBrutalistOrbLayers(DEFAULT_BRUTALIST_ORB_LAYERS);
      setBrutalistOrbCopy(DEFAULT_BRUTALIST_ORB_COPY);
    } else if (projectId === 'zippo-blue-flame') {
      setZippoFireLayers(DEFAULT_ZIPPO_FIRE_LAYERS);
      setZippoFireCopy(DEFAULT_ZIPPO_FIRE_COPY);
    } else if (projectId === 'power-plus-652-xerox') {
      setPowerPlusLayers(DEFAULT_POWER_PLUS_LAYERS);
      setPowerPlusCopy(DEFAULT_POWER_PLUS_COPY);
    } else if (projectId === 'power-plus-652-manga') {
      setMangaBatteryLayers(DEFAULT_MANGA_BATTERY_LAYERS);
      setMangaBatteryCopy(DEFAULT_MANGA_BATTERY_COPY);
    } else if (projectId === 'power-plus-652-tv-forest') {
      setTvForestLayers(DEFAULT_TV_FOREST_LAYERS);
      setTvForestCopy(DEFAULT_TV_FOREST_COPY);
    } else if (projectId === 'border-bust-doc') {
      setBorderBustLayers(DEFAULT_BORDER_BUST_LAYERS);
      setBorderBustCopy(DEFAULT_BORDER_BUST_COPY);
    } else if (projectId === 'maumela-freeze-doc') {
      setMaumelaFreezeLayers(DEFAULT_MAUMELA_FREEZE_LAYERS);
      setMaumelaFreezeCopy(DEFAULT_MAUMELA_FREEZE_COPY);
    } else if (projectId === 'mossel-bay-history') {
      setMosselBayLayers(DEFAULT_MOSSEL_BAY_LAYERS);
      setMosselBayCopy(DEFAULT_MOSSEL_BAY_COPY);
    } else if (projectId === 'pretoria-history') {
      setPretoriaLayers(DEFAULT_PRETORIA_LAYERS);
      setPretoriaCopy(DEFAULT_PRETORIA_COPY);
    } else if (
      projectId === 'kdp-split-roof-exterior' ||
      projectId === 'kdp-split-roof-exterior-4x5'
    ) {
      setKdpSplitPart1Layers(DEFAULT_KDP_SPLIT_LAYERS);
      setKdpSplitPart1Copy(DEFAULT_KDP_SPLIT_PART1_COPY);
    } else if (
      projectId === 'kdp-split-estates-vacant' ||
      projectId === 'kdp-split-estates-vacant-4x5'
    ) {
      setKdpSplitPart2Layers(DEFAULT_KDP_SPLIT_LAYERS);
      setKdpSplitPart2Copy(DEFAULT_KDP_SPLIT_PART2_COPY);
    } else if (
      projectId === 'kdp-trendy-roof-exterior' ||
      projectId === 'kdp-trendy-roof-exterior-4x5'
    ) {
      setKdpTrendyPart1Layers(DEFAULT_KDP_TRENDY_LAYERS);
      setKdpTrendyPart1Copy(DEFAULT_KDP_TRENDY_PART1_COPY);
    } else if (
      projectId === 'kdp-trendy-estates-vacant' ||
      projectId === 'kdp-trendy-estates-vacant-4x5'
    ) {
      setKdpTrendyPart2Layers(DEFAULT_KDP_TRENDY_LAYERS);
      setKdpTrendyPart2Copy(DEFAULT_KDP_TRENDY_PART2_COPY);
    } else if (
      projectId === 'kdp-mmg-dark-16x9' ||
      projectId === 'kdp-mmg-dark-4x5'
    ) {
      setKdpMmgDarkLayers(DEFAULT_KDP_MMG_LAYERS);
      setKdpMmgDarkCopy(DEFAULT_KDP_MMG_DARK_COPY);
    } else if (
      projectId === 'kdp-mmg-circles-16x9' ||
      projectId === 'kdp-mmg-circles-4x5'
    ) {
      setKdpMmgCirclesLayers(DEFAULT_KDP_MMG_LAYERS);
      setKdpMmgCirclesCopy(DEFAULT_KDP_MMG_CIRCLES_COPY);
    } else if (
      projectId === 'kdp-mmg-light-16x9' ||
      projectId === 'kdp-mmg-light-4x5'
    ) {
      setKdpMmgLightLayers(DEFAULT_KDP_MMG_LAYERS);
      setKdpMmgLightCopy(DEFAULT_KDP_MMG_LIGHT_COPY);
    } else if (
      projectId === 'kdp-tnf-thermo-9x16' ||
      projectId === 'kdp-tnf-thermo-4x5'
    ) {
      setKdpTnfThermoLayers(DEFAULT_KDP_TNF_LAYERS);
      setKdpTnfThermoCopy(DEFAULT_KDP_TNF_THERMO_COPY);
    } else if (
      projectId === 'kdp-tnf-nuptse-9x16' ||
      projectId === 'kdp-tnf-nuptse-4x5'
    ) {
      setKdpTnfNuptseLayers(DEFAULT_KDP_TNF_LAYERS);
      setKdpTnfNuptseCopy(DEFAULT_KDP_TNF_NUPTSE_COPY);
    } else if (
      projectId === 'kdp-cardflip-9x16' ||
      projectId === 'kdp-cardflip-4x5'
    ) {
      setKdpCardFlipLayers(DEFAULT_KDP_CARDFLIP_LAYERS);
      setKdpCardFlipCopy(DEFAULT_KDP_CARDFLIP_COPY);
    } else if (
      projectId === 'kdp-stack-9x16' ||
      projectId === 'kdp-stack-4x5'
    ) {
      setKdpStackLayers(DEFAULT_KDP_STACK_LAYERS);
      setKdpStackCopy(DEFAULT_KDP_STACK_COPY);
    } else if (
      projectId === 'kdp-dynamic-9x16' ||
      projectId === 'kdp-dynamic-4x5'
    ) {
      setKdpDynamicLayers(DEFAULT_KDP_DYNAMIC_LAYERS);
      setKdpDynamicCopy(DEFAULT_KDP_DYNAMIC_COPY);
    } else if (
      projectId === 'aor-radius-arms-9x16' ||
      projectId === 'aor-radius-arms-4x5'
    ) {
      setAorRadiusArmsLayers(DEFAULT_AOR_RADIUS_ARMS_LAYERS);
      setAorRadiusArmsCopy(DEFAULT_AOR_RADIUS_ARMS_COPY);
    } else if (projectId === 'kdp-logo-sable') {
      setKdpLogoSableLayers(DEFAULT_KDP_LOGO_SABLE_LAYERS);
      setKdpLogoSableCopy(DEFAULT_KDP_LOGO_SABLE_COPY);
    } else if (projectId === 'as-brokers-risk-ad') {
      setAsBrokersLayers(DEFAULT_AS_BROKERS_LAYERS);
      setAsBrokersCopy(DEFAULT_AS_BROKERS_COPY);
    } else if (projectId === 'alberton-battery-mart') {
      setAlbertonBatteryLayers(DEFAULT_ALBERTON_BATTERY_LAYERS);
      setAlbertonBatteryCopy(DEFAULT_ALBERTON_BATTERY_COPY);
    } else if (projectId === 'alberton-powerplus-ui') {
      setAlbertonPowerPlusLayers(DEFAULT_ALBERTON_POWERPLUS_LAYERS);
      setAlbertonPowerPlusCopy(DEFAULT_ALBERTON_POWERPLUS_COPY);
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

  const handleToggleCokeBottleLayer = useCallback(
    (key: keyof CokeBottleLayerFlags) => {
      setCokeBottleLayers((prev) => ({ ...prev, [key]: !prev[key] }));
    },
    []
  );

  const handleChangeCokeBottleCopy = useCallback(
    (patch: Partial<CokeBottleCustomCopy>) => {
      setCokeBottleCopy((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleToggleCokeNoirLayer = useCallback(
    (key: keyof CokeNoirLayerFlags) => {
      setCokeNoirLayers((prev) => ({ ...prev, [key]: !prev[key] }));
    },
    []
  );

  const handleChangeCokeNoirCopy = useCallback(
    (patch: Partial<CokeNoirCustomCopy>) => {
      setCokeNoirCopy((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleToggleTheatreDrosteLayer = useCallback(
    (key: keyof TheatreDrosteLayerFlags) => {
      setTheatreDrosteLayers((prev) => ({ ...prev, [key]: !prev[key] }));
    },
    []
  );

  const handleChangeTheatreDrosteCopy = useCallback(
    (patch: Partial<TheatreDrosteCustomCopy>) => {
      setTheatreDrosteCopy((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleToggleBrutalistOrbLayer = useCallback(
    (key: keyof BrutalistOrbLayerFlags) => {
      setBrutalistOrbLayers((prev) => ({ ...prev, [key]: !prev[key] }));
    },
    []
  );

  const handleChangeBrutalistOrbCopy = useCallback(
    (patch: Partial<BrutalistOrbCustomCopy>) => {
      setBrutalistOrbCopy((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleToggleZippoFireLayer = useCallback(
    (key: keyof ZippoFireLayerFlags) => {
      setZippoFireLayers((prev) => ({ ...prev, [key]: !prev[key] }));
    },
    []
  );

  const handleChangeZippoFireCopy = useCallback(
    (patch: Partial<ZippoFireCustomCopy>) => {
      setZippoFireCopy((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleTogglePowerPlusLayer = useCallback(
    (key: keyof PowerPlusLayerFlags) => {
      setPowerPlusLayers((prev) => ({ ...prev, [key]: !prev[key] }));
    },
    []
  );

  const handleChangePowerPlusCopy = useCallback(
    (patch: Partial<PowerPlusCustomCopy>) => {
      setPowerPlusCopy((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleToggleMangaBatteryLayer = useCallback(
    (key: keyof MangaBatteryLayerFlags) => {
      setMangaBatteryLayers((prev) => ({ ...prev, [key]: !prev[key] }));
    },
    []
  );

  const handleChangeMangaBatteryCopy = useCallback(
    (patch: Partial<MangaBatteryCustomCopy>) => {
      setMangaBatteryCopy((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleToggleTvForestLayer = useCallback(
    (key: keyof TvForestLayerFlags) => {
      setTvForestLayers((prev) => ({ ...prev, [key]: !prev[key] }));
    },
    []
  );

  const handleChangeTvForestCopy = useCallback(
    (patch: Partial<TvForestCustomCopy>) => {
      setTvForestCopy((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleToggleBorderBustLayer = useCallback(
    (key: keyof BorderBustLayerFlags) => {
      setBorderBustLayers((prev) => ({ ...prev, [key]: !prev[key] }));
    },
    []
  );

  const handleChangeBorderBustCopy = useCallback(
    (patch: Partial<BorderBustCustomCopy>) => {
      setBorderBustCopy((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleToggleMaumelaFreezeLayer = useCallback(
    (key: keyof MaumelaFreezeLayerFlags) => {
      setMaumelaFreezeLayers((prev) => ({ ...prev, [key]: !prev[key] }));
    },
    []
  );

  const handleChangeMaumelaFreezeCopy = useCallback(
    (patch: Partial<MaumelaFreezeCustomCopy>) => {
      setMaumelaFreezeCopy((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleToggleMosselBayLayer = useCallback(
    (key: keyof MosselBayLayerFlags) => {
      setMosselBayLayers((prev) => ({ ...prev, [key]: !prev[key] }));
    },
    []
  );

  const handleChangeMosselBayCopy = useCallback(
    (patch: Partial<MosselBayCustomCopy>) => {
      setMosselBayCopy((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleTogglePretoriaLayer = useCallback(
    (key: keyof PretoriaLayerFlags) => {
      setPretoriaLayers((prev) => ({ ...prev, [key]: !prev[key] }));
    },
    []
  );

  const handleChangePretoriaCopy = useCallback(
    (patch: Partial<PretoriaCustomCopy>) => {
      setPretoriaCopy((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleToggleKdpSplitPart1Layer = useCallback(
    (key: keyof KdpSplitLayerFlags) => {
      setKdpSplitPart1Layers((prev) => ({ ...prev, [key]: !prev[key] }));
    },
    []
  );

  const handleChangeKdpSplitPart1Copy = useCallback(
    (patch: Partial<KdpSplitCustomCopy>) => {
      setKdpSplitPart1Copy((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleToggleKdpSplitPart2Layer = useCallback(
    (key: keyof KdpSplitLayerFlags) => {
      setKdpSplitPart2Layers((prev) => ({ ...prev, [key]: !prev[key] }));
    },
    []
  );

  const handleChangeKdpSplitPart2Copy = useCallback(
    (patch: Partial<KdpSplitCustomCopy>) => {
      setKdpSplitPart2Copy((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleToggleKdpTrendyPart1Layer = useCallback(
    (key: keyof KdpTrendyLayerFlags) => {
      setKdpTrendyPart1Layers((prev) => ({ ...prev, [key]: !prev[key] }));
    },
    []
  );

  const handleChangeKdpTrendyPart1Copy = useCallback(
    (patch: Partial<KdpTrendyCustomCopy>) => {
      setKdpTrendyPart1Copy((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleToggleKdpTrendyPart2Layer = useCallback(
    (key: keyof KdpTrendyLayerFlags) => {
      setKdpTrendyPart2Layers((prev) => ({ ...prev, [key]: !prev[key] }));
    },
    []
  );

  const handleChangeKdpTrendyPart2Copy = useCallback(
    (patch: Partial<KdpTrendyCustomCopy>) => {
      setKdpTrendyPart2Copy((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleToggleKdpMmgDarkLayer = useCallback(
    (key: keyof KdpMmgLayerFlags) => {
      setKdpMmgDarkLayers((prev) => ({ ...prev, [key]: !prev[key] }));
    },
    []
  );

  const handleChangeKdpMmgDarkCopy = useCallback(
    (patch: Partial<KdpMmgCustomCopy>) => {
      setKdpMmgDarkCopy((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleToggleKdpMmgCirclesLayer = useCallback(
    (key: keyof KdpMmgLayerFlags) => {
      setKdpMmgCirclesLayers((prev) => ({ ...prev, [key]: !prev[key] }));
    },
    []
  );

  const handleChangeKdpMmgCirclesCopy = useCallback(
    (patch: Partial<KdpMmgCustomCopy>) => {
      setKdpMmgCirclesCopy((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleToggleKdpMmgLightLayer = useCallback(
    (key: keyof KdpMmgLayerFlags) => {
      setKdpMmgLightLayers((prev) => ({ ...prev, [key]: !prev[key] }));
    },
    []
  );

  const handleChangeKdpMmgLightCopy = useCallback(
    (patch: Partial<KdpMmgCustomCopy>) => {
      setKdpMmgLightCopy((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleToggleKdpTnfThermoLayer = useCallback(
    (key: keyof KdpTnfLayerFlags) => {
      setKdpTnfThermoLayers((prev) => ({ ...prev, [key]: !prev[key] }));
    },
    []
  );

  const handleChangeKdpTnfThermoCopy = useCallback(
    (patch: Partial<KdpTnfCustomCopy>) => {
      setKdpTnfThermoCopy((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleToggleKdpTnfNuptseLayer = useCallback(
    (key: keyof KdpTnfLayerFlags) => {
      setKdpTnfNuptseLayers((prev) => ({ ...prev, [key]: !prev[key] }));
    },
    []
  );

  const handleChangeKdpTnfNuptseCopy = useCallback(
    (patch: Partial<KdpTnfCustomCopy>) => {
      setKdpTnfNuptseCopy((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleToggleKdpCardFlipLayer = useCallback(
    (key: keyof KdpCardFlipLayerFlags) => {
      setKdpCardFlipLayers((prev) => ({ ...prev, [key]: !prev[key] }));
    },
    []
  );

  const handleChangeKdpCardFlipCopy = useCallback(
    (patch: Partial<KdpCardFlipCustomCopy>) => {
      setKdpCardFlipCopy((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleToggleKdpStackLayer = useCallback(
    (key: keyof KdpStackLayerFlags) => {
      setKdpStackLayers((prev) => ({ ...prev, [key]: !prev[key] }));
    },
    []
  );

  const handleChangeKdpStackCopy = useCallback(
    (patch: Partial<KdpStackCustomCopy>) => {
      setKdpStackCopy((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleToggleKdpDynamicLayer = useCallback(
    (key: keyof KdpDynamicLayerFlags) => {
      setKdpDynamicLayers((prev) => ({ ...prev, [key]: !prev[key] }));
    },
    []
  );

  const handleChangeKdpDynamicCopy = useCallback(
    (patch: Partial<KdpDynamicCustomCopy>) => {
      setKdpDynamicCopy((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleToggleAorRadiusArmsLayer = useCallback(
    (key: keyof AorRadiusArmsLayerFlags) => {
      setAorRadiusArmsLayers((prev) => ({ ...prev, [key]: !prev[key] }));
    },
    []
  );

  const handleChangeAorRadiusArmsCopy = useCallback(
    (patch: Partial<AorRadiusArmsCustomCopy>) => {
      setAorRadiusArmsCopy((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleToggleKdpLogoSableLayer = useCallback(
    (key: keyof KdpLogoSableLayerFlags) => {
      setKdpLogoSableLayers((prev) => ({ ...prev, [key]: !prev[key] }));
    },
    []
  );

  const handleChangeKdpLogoSableCopy = useCallback(
    (patch: Partial<KdpLogoSableCustomCopy>) => {
      setKdpLogoSableCopy((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleToggleAsBrokersLayer = useCallback(
    (key: keyof AsBrokersLayerFlags) => {
      setAsBrokersLayers((prev) => ({ ...prev, [key]: !prev[key] }));
    },
    []
  );

  const handleChangeAsBrokersCopy = useCallback(
    (patch: Partial<AsBrokersCustomCopy>) => {
      setAsBrokersCopy((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleToggleAlbertonBatteryLayer = useCallback(
    (key: keyof AlbertonBatteryLayerFlags) => {
      setAlbertonBatteryLayers((prev) => ({ ...prev, [key]: !prev[key] }));
    },
    []
  );

  const handleChangeAlbertonBatteryCopy = useCallback(
    (patch: Partial<AlbertonBatteryCustomCopy>) => {
      setAlbertonBatteryCopy((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleToggleAlbertonPowerPlusLayer = useCallback(
    (key: keyof AlbertonPowerPlusLayerFlags) => {
      setAlbertonPowerPlusLayers((prev) => ({ ...prev, [key]: !prev[key] }));
    },
    []
  );

  const handleChangeAlbertonPowerPlusCopy = useCallback(
    (patch: Partial<AlbertonPowerPlusCustomCopy>) => {
      setAlbertonPowerPlusCopy((prev) => ({ ...prev, ...patch }));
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

    if (hasKdpWeeklyMusic(projectId)) {
      kdpWeeklyMusicRef.current?.unlock();
    }
    if (projectId === 'as-brokers-risk-ad') {
      asBrokersSoundRef.current?.unlock();
    }
    if (projectId === 'alberton-battery-mart') {
      albertonBatterySoundRef.current?.unlock();
    }
    if (projectId === 'alberton-powerplus-ui') {
      albertonPowerPlusSoundRef.current?.unlock();
    }
    setAudioSource((prev) => {
      if (prev === 'muted') return 'synth';
      if (prev === 'synth' && activeTab === 'compare') return 'original';
      return 'muted';
    });
  }, [activeTab, audioSource, usesRealTrackPlayer, activeRealTrackOffset, projectId]);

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

  const handleOpenWeeklyProject = useCallback(
    (nextId: ProjectId, openExport = false) => {
      handleSelectProject(nextId);
      setActiveTab('recreation');
      if (openExport) {
        setIsPlaying(false);
        setExportModalOpen(true);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [handleSelectProject]
  );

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
      } else if (projectId === 'coke-bottle-splash') {
        renderCokeBottleFrame(
          ctx,
          width,
          height,
          timeSec,
          aspect,
          cokeBottleLayers,
          cokeBottleCopy
        );
      } else if (projectId === 'coke-noir-heist') {
        renderCokeNoirFrame(
          ctx,
          width,
          height,
          timeSec,
          cokeNoirLayers,
          cokeNoirCopy
        );
      } else if (projectId === 'theatre-droste-loop') {
        renderTheatreDrosteFrame(
          ctx,
          width,
          height,
          timeSec,
          theatreDrosteLayers,
          theatreDrosteCopy
        );
      } else if (projectId === 'brutalist-orb-signal') {
        renderBrutalistOrbFrame(
          ctx,
          width,
          height,
          timeSec,
          brutalistOrbLayers,
          brutalistOrbCopy
        );
      } else if (projectId === 'zippo-blue-flame') {
        renderZippoFireFrame(
          ctx,
          width,
          height,
          timeSec,
          zippoFireLayers,
          zippoFireCopy
        );
      } else if (projectId === 'power-plus-652-xerox') {
        renderPowerPlusFrame(
          ctx,
          width,
          height,
          timeSec,
          powerPlusLayers,
          powerPlusCopy
        );
      } else if (projectId === 'power-plus-652-manga') {
        renderMangaBatteryFrame(
          ctx,
          width,
          height,
          timeSec,
          mangaBatteryLayers,
          mangaBatteryCopy
        );
      } else if (projectId === 'power-plus-652-tv-forest') {
        renderTvForestFrame(
          ctx,
          width,
          height,
          timeSec,
          tvForestLayers,
          tvForestCopy
        );
      } else if (projectId === 'border-bust-doc') {
        renderBorderBustFrame(
          ctx,
          width,
          height,
          timeSec,
          borderBustLayers,
          borderBustCopy
        );
      } else if (projectId === 'maumela-freeze-doc') {
        renderMaumelaFreezeFrame(
          ctx,
          width,
          height,
          timeSec,
          maumelaFreezeLayers,
          maumelaFreezeCopy
        );
      } else if (projectId === 'mossel-bay-history') {
        renderMosselBayFrame(
          ctx,
          width,
          height,
          timeSec,
          mosselBayLayers,
          mosselBayCopy
        );
      } else if (projectId === 'pretoria-history') {
        renderPretoriaFrame(
          ctx,
          width,
          height,
          timeSec,
          pretoriaLayers,
          pretoriaCopy
        );
      } else if (projectId === 'kdp-split-roof-exterior') {
        renderKdpSplitPart1Frame(
          ctx,
          width,
          height,
          timeSec,
          kdpSplitPart1Layers,
          kdpSplitPart1Copy
        );
      } else if (projectId === 'kdp-split-estates-vacant') {
        renderKdpSplitPart2Frame(
          ctx,
          width,
          height,
          timeSec,
          kdpSplitPart2Layers,
          kdpSplitPart2Copy
        );
      } else if (projectId === 'kdp-split-roof-exterior-4x5') {
        renderWithKdpCircleOutro(
          ctx,
          width,
          height,
          timeSec,
          getKdp4x5OutroHandoff(projectId),
          (c, w, h, bt) =>
            renderKdpSplit4x5Part1Frame(c, w, h, bt, kdpSplitPart1Layers, kdpSplitPart1Copy),
          kdpLogoSableLayers,
          kdpLogoSableCopy,
          projectId
        );
      } else if (projectId === 'kdp-split-estates-vacant-4x5') {
        renderWithKdpCircleOutro(
          ctx,
          width,
          height,
          timeSec,
          getKdp4x5OutroHandoff(projectId),
          (c, w, h, bt) =>
            renderKdpSplit4x5Part2Frame(c, w, h, bt, kdpSplitPart2Layers, kdpSplitPart2Copy),
          kdpLogoSableLayers,
          kdpLogoSableCopy,
          projectId
        );
      } else if (projectId === 'kdp-trendy-roof-exterior') {
        renderKdpTrendyPart1Frame(
          ctx,
          width,
          height,
          timeSec,
          kdpTrendyPart1Layers,
          kdpTrendyPart1Copy
        );
      } else if (projectId === 'kdp-trendy-estates-vacant') {
        renderKdpTrendyPart2Frame(
          ctx,
          width,
          height,
          timeSec,
          kdpTrendyPart2Layers,
          kdpTrendyPart2Copy
        );
      } else if (projectId === 'kdp-trendy-roof-exterior-4x5') {
        renderWithKdpCircleOutro(
          ctx,
          width,
          height,
          timeSec,
          getKdp4x5OutroHandoff(projectId),
          (c, w, h, bt) =>
            renderKdpTrendy4x5Part1Frame(c, w, h, bt, kdpTrendyPart1Layers, kdpTrendyPart1Copy),
          kdpLogoSableLayers,
          kdpLogoSableCopy,
          projectId
        );
      } else if (projectId === 'kdp-trendy-estates-vacant-4x5') {
        renderWithKdpCircleOutro(
          ctx,
          width,
          height,
          timeSec,
          getKdp4x5OutroHandoff(projectId),
          (c, w, h, bt) =>
            renderKdpTrendy4x5Part2Frame(c, w, h, bt, kdpTrendyPart2Layers, kdpTrendyPart2Copy),
          kdpLogoSableLayers,
          kdpLogoSableCopy,
          projectId
        );
      } else if (projectId === 'kdp-mmg-dark-16x9') {
        renderKdpMmgDark16x9Frame(ctx, width, height, timeSec, kdpMmgDarkLayers, kdpMmgDarkCopy);
      } else if (projectId === 'kdp-mmg-circles-16x9') {
        renderKdpMmgCircles16x9Frame(
          ctx,
          width,
          height,
          timeSec,
          kdpMmgCirclesLayers,
          kdpMmgCirclesCopy
        );
      } else if (projectId === 'kdp-mmg-light-16x9') {
        renderKdpMmgLight16x9Frame(ctx, width, height, timeSec, kdpMmgLightLayers, kdpMmgLightCopy);
      } else if (projectId === 'kdp-mmg-dark-4x5') {
        renderWithKdpCircleOutro(
          ctx,
          width,
          height,
          timeSec,
          getKdp4x5OutroHandoff(projectId),
          (c, w, h, bt) => renderKdpMmgDark4x5Frame(c, w, h, bt, kdpMmgDarkLayers, kdpMmgDarkCopy),
          kdpLogoSableLayers,
          kdpLogoSableCopy,
          projectId
        );
      } else if (projectId === 'kdp-mmg-circles-4x5') {
        renderWithKdpCircleOutro(
          ctx,
          width,
          height,
          timeSec,
          getKdp4x5OutroHandoff(projectId),
          (c, w, h, bt) =>
            renderKdpMmgCircles4x5Frame(c, w, h, bt, kdpMmgCirclesLayers, kdpMmgCirclesCopy),
          kdpLogoSableLayers,
          kdpLogoSableCopy,
          projectId
        );
      } else if (projectId === 'kdp-mmg-light-4x5') {
        renderWithKdpCircleOutro(
          ctx,
          width,
          height,
          timeSec,
          getKdp4x5OutroHandoff(projectId),
          (c, w, h, bt) =>
            renderKdpMmgLight4x5Frame(c, w, h, bt, kdpMmgLightLayers, kdpMmgLightCopy),
          kdpLogoSableLayers,
          kdpLogoSableCopy,
          projectId
        );
      } else if (projectId === 'kdp-tnf-thermo-9x16') {
        renderKdpTnfThermo9x16Frame(
          ctx,
          width,
          height,
          timeSec,
          kdpTnfThermoLayers,
          kdpTnfThermoCopy
        );
      } else if (projectId === 'kdp-tnf-nuptse-9x16') {
        renderKdpTnfNuptse9x16Frame(
          ctx,
          width,
          height,
          timeSec,
          kdpTnfNuptseLayers,
          kdpTnfNuptseCopy
        );
      } else if (projectId === 'kdp-tnf-thermo-4x5') {
        renderWithKdpCircleOutro(
          ctx,
          width,
          height,
          timeSec,
          getKdp4x5OutroHandoff(projectId),
          (c, w, h, bt) =>
            renderKdpTnfThermo4x5Frame(c, w, h, bt, kdpTnfThermoLayers, kdpTnfThermoCopy),
          kdpLogoSableLayers,
          kdpLogoSableCopy,
          projectId
        );
      } else if (projectId === 'kdp-tnf-nuptse-4x5') {
        renderWithKdpCircleOutro(
          ctx,
          width,
          height,
          timeSec,
          getKdp4x5OutroHandoff(projectId),
          (c, w, h, bt) =>
            renderKdpTnfNuptse4x5Frame(c, w, h, bt, kdpTnfNuptseLayers, kdpTnfNuptseCopy),
          kdpLogoSableLayers,
          kdpLogoSableCopy,
          projectId
        );
      } else if (projectId === 'kdp-cardflip-9x16') {
        renderKdpCardFlip9x16Frame(
          ctx,
          width,
          height,
          timeSec,
          kdpCardFlipLayers,
          kdpCardFlipCopy
        );
      } else if (projectId === 'kdp-cardflip-4x5') {
        renderWithKdpCircleOutro(
          ctx,
          width,
          height,
          timeSec,
          getKdp4x5OutroHandoff(projectId),
          (c, w, h, bt) =>
            renderKdpCardFlip4x5Frame(c, w, h, bt, kdpCardFlipLayers, kdpCardFlipCopy),
          kdpLogoSableLayers,
          kdpLogoSableCopy,
          projectId
        );
      } else if (projectId === 'kdp-stack-9x16') {
        renderKdpStack9x16Frame(
          ctx,
          width,
          height,
          timeSec,
          kdpStackLayers,
          kdpStackCopy
        );
      } else if (projectId === 'kdp-stack-4x5') {
        renderWithKdpCircleOutro(
          ctx,
          width,
          height,
          timeSec,
          getKdp4x5OutroHandoff(projectId),
          (c, w, h, bt) => renderKdpStack4x5Frame(c, w, h, bt, kdpStackLayers, kdpStackCopy),
          kdpLogoSableLayers,
          kdpLogoSableCopy,
          projectId
        );
      } else if (projectId === 'kdp-dynamic-9x16') {
        renderKdpDynamic9x16Frame(
          ctx,
          width,
          height,
          timeSec,
          kdpDynamicLayers,
          kdpDynamicCopy
        );
      } else if (projectId === 'kdp-dynamic-4x5') {
        renderWithKdpCircleOutro(
          ctx,
          width,
          height,
          timeSec,
          getKdp4x5OutroHandoff(projectId),
          (c, w, h, bt) => renderKdpDynamic4x5Frame(c, w, h, bt, kdpDynamicLayers, kdpDynamicCopy),
          kdpLogoSableLayers,
          kdpLogoSableCopy,
          projectId
        );
      } else if (
        projectId === 'aor-radius-arms-9x16' ||
        projectId === 'aor-radius-arms-4x5'
      ) {
        renderAorRadiusArmsFrame(
          ctx,
          timeSec,
          width,
          height,
          aorRadiusArmsLayers,
          aorRadiusArmsCopy
        );
      } else if (projectId === 'kdp-logo-sable') {
        renderKdpLogoSableFrame(
          ctx,
          width,
          height,
          timeSec,
          kdpLogoSableLayers,
          kdpLogoSableCopy
        );
      } else if (projectId === 'as-brokers-risk-ad') {
        renderAsBrokersFrame(
          ctx,
          width,
          height,
          timeSec,
          asBrokersLayers,
          asBrokersCopy
        );
      } else if (projectId === 'alberton-battery-mart') {
        renderAlbertonBatteryFrame(
          ctx,
          width,
          height,
          timeSec,
          albertonBatteryLayers,
          albertonBatteryCopy
        );
      } else if (projectId === 'alberton-powerplus-ui') {
        renderAlbertonPowerPlusFrame(
          ctx,
          width,
          height,
          timeSec,
          albertonPowerPlusLayers,
          albertonPowerPlusCopy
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
      cokeBottleLayers,
      cokeBottleCopy,
      cokeNoirLayers,
      cokeNoirCopy,
      theatreDrosteLayers,
      theatreDrosteCopy,
      brutalistOrbLayers,
      brutalistOrbCopy,
      zippoFireLayers,
      zippoFireCopy,
      powerPlusLayers,
      powerPlusCopy,
      mangaBatteryLayers,
      mangaBatteryCopy,
      tvForestLayers,
      tvForestCopy,
      borderBustLayers,
      borderBustCopy,
      maumelaFreezeLayers,
      maumelaFreezeCopy,
      mosselBayLayers,
      mosselBayCopy,
      pretoriaLayers,
      pretoriaCopy,
      kdpSplitPart1Layers,
      kdpSplitPart1Copy,
      kdpSplitPart2Layers,
      kdpSplitPart2Copy,
      kdpTrendyPart1Layers,
      kdpTrendyPart1Copy,
      kdpTrendyPart2Layers,
      kdpTrendyPart2Copy,
      kdpMmgDarkLayers,
      kdpMmgDarkCopy,
      kdpMmgCirclesLayers,
      kdpMmgCirclesCopy,
      kdpMmgLightLayers,
      kdpMmgLightCopy,
      kdpTnfThermoLayers,
      kdpTnfThermoCopy,
      kdpTnfNuptseLayers,
      kdpTnfNuptseCopy,
      kdpCardFlipLayers,
      kdpCardFlipCopy,
      kdpStackLayers,
      kdpStackCopy,
      kdpDynamicLayers,
      kdpDynamicCopy,
      aorRadiusArmsLayers,
      aorRadiusArmsCopy,
      kdpLogoSableLayers,
      kdpLogoSableCopy,
      asBrokersLayers,
      asBrokersCopy,
      albertonBatteryLayers,
      albertonBatteryCopy,
      albertonPowerPlusLayers,
      albertonPowerPlusCopy,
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
      if (projectId === 'coke-bottle-splash') {
        if (customAudioUrl) {
          return renderAudioTrackOfflineBuffer(
            customAudioUrl,
            project.duration,
            loops,
            sampleRate
          ).catch(() => renderCokeBottleOfflineAudioBuffer(sampleRate));
        }
        return renderCokeBottleOfflineAudioBuffer(sampleRate);
      }
      if (projectId === 'coke-noir-heist') {
        if (customAudioUrl) {
          return renderAudioTrackOfflineBuffer(
            customAudioUrl,
            project.duration,
            loops,
            sampleRate
          ).catch(() => renderCokeNoirOfflineAudioBuffer(sampleRate));
        }
        return renderCokeNoirOfflineAudioBuffer(sampleRate);
      }
      if (projectId === 'theatre-droste-loop') {
        if (customAudioUrl) {
          return renderAudioTrackOfflineBuffer(
            customAudioUrl,
            project.duration,
            loops,
            sampleRate
          ).catch(() => renderTheatreDrosteOfflineAudioBuffer(sampleRate));
        }
        return renderTheatreDrosteOfflineAudioBuffer(sampleRate);
      }
      if (projectId === 'brutalist-orb-signal') {
        if (customAudioUrl) {
          return renderAudioTrackOfflineBuffer(
            customAudioUrl,
            project.duration,
            loops,
            sampleRate
          ).catch(() => renderBrutalistOrbOfflineAudioBuffer(sampleRate));
        }
        return renderBrutalistOrbOfflineAudioBuffer(sampleRate);
      }
      if (projectId === 'zippo-blue-flame') {
        if (customAudioUrl) {
          return renderAudioTrackOfflineBuffer(
            customAudioUrl,
            project.duration,
            loops,
            sampleRate
          ).catch(() => renderZippoFireOfflineAudioBuffer(sampleRate));
        }
        return renderZippoFireOfflineAudioBuffer(sampleRate);
      }
      if (projectId === 'power-plus-652-xerox') {
        if (customAudioUrl) {
          return renderAudioTrackOfflineBuffer(
            customAudioUrl,
            project.duration,
            loops,
            sampleRate
          ).catch(() => renderPowerPlusOfflineAudioBuffer(sampleRate));
        }
        return renderPowerPlusOfflineAudioBuffer(sampleRate);
      }
      if (projectId === 'power-plus-652-manga') {
        if (customAudioUrl) {
          return renderAudioTrackOfflineBuffer(
            customAudioUrl,
            project.duration,
            loops,
            sampleRate
          ).catch(() => renderMangaBatteryOfflineAudioBuffer(sampleRate));
        }
        return renderMangaBatteryOfflineAudioBuffer(sampleRate);
      }
      if (projectId === 'power-plus-652-tv-forest') {
        if (customAudioUrl) {
          return renderAudioTrackOfflineBuffer(
            customAudioUrl,
            project.duration,
            loops,
            sampleRate
          ).catch(() => renderTvForestOfflineAudioBuffer(sampleRate));
        }
        return renderTvForestOfflineAudioBuffer(sampleRate);
      }
      if (projectId === 'border-bust-doc') {
        if (customAudioUrl) {
          return renderAudioTrackOfflineBuffer(
            customAudioUrl,
            project.duration,
            loops,
            sampleRate
          ).catch(() => renderBorderBustOfflineAudioBuffer(sampleRate));
        }
        return renderBorderBustOfflineAudioBuffer(sampleRate);
      }
      if (projectId === 'maumela-freeze-doc') {
        if (customAudioUrl) {
          return renderAudioTrackOfflineBuffer(
            customAudioUrl,
            project.duration,
            loops,
            sampleRate
          ).catch(() => renderMaumelaFreezeOfflineAudioBuffer(project.duration, sampleRate));
        }
        return renderMaumelaFreezeOfflineAudioBuffer(project.duration, sampleRate);
      }
      if (projectId === 'mossel-bay-history') {
        if (customAudioUrl) {
          return renderAudioTrackOfflineBuffer(
            customAudioUrl,
            project.duration,
            loops,
            sampleRate
          ).catch(() => renderMosselBayOfflineAudioBuffer(project.duration, sampleRate));
        }
        return renderMosselBayOfflineAudioBuffer(project.duration, sampleRate);
      }
      if (projectId === 'pretoria-history') {
        if (customAudioUrl) {
          return renderAudioTrackOfflineBuffer(
            customAudioUrl,
            project.duration,
            loops,
            sampleRate
          ).catch(() => renderPretoriaOfflineAudioBuffer(project.duration, sampleRate));
        }
        return renderPretoriaOfflineAudioBuffer(project.duration, sampleRate);
      }
      if (isKdp4x5OutroProjectId(projectId)) {
        const handoff = getKdp4x5OutroHandoff(projectId);
        const bodyDur = KDP_4X5_BODY_DURATIONS[projectId];
        const weeklyTrack = !customAudioUrl ? getKdpWeeklyMusicTrack(projectId) : null;
        if (weeklyTrack) {
          return renderKdpWeeklyMusicWithOutroOfflineBuffer(
            weeklyTrack.projectId,
            handoff,
            KDP_CIRCLE_OUTRO_TOTAL_DUR,
            KDP_CIRCLE_IRIS_DUR,
            KDP_INTRO_DURATION,
            loops,
            sampleRate
          );
        }
        const buildBodyAudio = (): Promise<AudioBuffer> => {
          if (
            projectId === 'kdp-split-roof-exterior-4x5' ||
            projectId === 'kdp-split-estates-vacant-4x5'
          ) {
            return renderKdpSplitOfflineAudioBuffer(1, sampleRate);
          }
          if (
            projectId === 'kdp-trendy-roof-exterior-4x5' ||
            projectId === 'kdp-trendy-estates-vacant-4x5'
          ) {
            return renderKdpTrendyOfflineAudioBuffer(1, sampleRate);
          }
          if (
            projectId === 'kdp-mmg-dark-4x5' ||
            projectId === 'kdp-mmg-circles-4x5' ||
            projectId === 'kdp-mmg-light-4x5'
          ) {
            const mmgMode: KdpMmgMode = projectId.includes('circles')
              ? 'circles'
              : projectId.includes('light')
              ? 'light'
              : 'dark';
            return renderKdpMmgOfflineAudioBuffer(mmgMode, bodyDur, 1, sampleRate);
          }
          if (projectId === 'kdp-tnf-thermo-4x5' || projectId === 'kdp-tnf-nuptse-4x5') {
            const tnfMode: KdpTnfMode = projectId.includes('nuptse') ? 'nuptse' : 'thermo';
            return renderKdpTnfOfflineAudioBuffer(tnfMode, bodyDur, 1, sampleRate);
          }
          if (projectId === 'kdp-cardflip-4x5') {
            return renderKdpCardFlipOfflineAudioBuffer(bodyDur, 1, sampleRate);
          }
          if (projectId === 'kdp-stack-4x5') {
            return renderKdpStackOfflineAudioBuffer(bodyDur, 1, sampleRate);
          }
          return renderKdpDynamicOfflineAudioBuffer(bodyDur, 1, sampleRate);
        };

        const bodyBufPromise = customAudioUrl
          ? renderAudioTrackOfflineBuffer(customAudioUrl, bodyDur, 1, sampleRate).catch(
              buildBodyAudio
            )
          : buildBodyAudio();

        return bodyBufPromise.then((bodyBuf) =>
          stitchBodyWithKdpOutroAudioBuffer(
            bodyBuf,
            handoff,
            KDP_CIRCLE_OUTRO_TOTAL_DUR,
            KDP_CIRCLE_IRIS_DUR,
            loops,
            sampleRate,
            KDP_INTRO_DURATION
          )
        );
      }
      if (
        projectId === 'kdp-split-roof-exterior' ||
        projectId === 'kdp-split-estates-vacant'
      ) {
        if (customAudioUrl) {
          return renderAudioTrackOfflineBuffer(
            customAudioUrl,
            project.duration,
            loops,
            sampleRate
          ).catch(() => renderKdpSplitOfflineAudioBuffer(loops, sampleRate));
        }
        return renderKdpSplitOfflineAudioBuffer(loops, sampleRate);
      }
      if (
        projectId === 'kdp-trendy-roof-exterior' ||
        projectId === 'kdp-trendy-estates-vacant'
      ) {
        if (customAudioUrl) {
          return renderAudioTrackOfflineBuffer(
            customAudioUrl,
            project.duration,
            loops,
            sampleRate
          ).catch(() => renderKdpTrendyOfflineAudioBuffer(loops, sampleRate));
        }
        return renderKdpTrendyOfflineAudioBuffer(loops, sampleRate);
      }
      if (
        projectId === 'kdp-mmg-dark-16x9' ||
        projectId === 'kdp-mmg-circles-16x9' ||
        projectId === 'kdp-mmg-light-16x9'
      ) {
        const mmgMode: KdpMmgMode =
          projectId.includes('circles')
            ? 'circles'
            : projectId.includes('light')
            ? 'light'
            : 'dark';
        if (customAudioUrl) {
          return renderAudioTrackOfflineBuffer(
            customAudioUrl,
            project.duration,
            loops,
            sampleRate
          ).catch(() =>
            renderKdpMmgOfflineAudioBuffer(mmgMode, project.duration, loops, sampleRate)
          );
        }
        return renderKdpMmgOfflineAudioBuffer(mmgMode, project.duration, loops, sampleRate);
      }
      if (
        projectId === 'kdp-tnf-thermo-9x16' ||
        projectId === 'kdp-tnf-nuptse-9x16'
      ) {
        const tnfMode: KdpTnfMode = projectId.includes('nuptse') ? 'nuptse' : 'thermo';
        if (customAudioUrl) {
          return renderAudioTrackOfflineBuffer(
            customAudioUrl,
            project.duration,
            loops,
            sampleRate
          ).catch(() =>
            renderKdpTnfOfflineAudioBuffer(tnfMode, project.duration, loops, sampleRate)
          );
        }
        return renderKdpTnfOfflineAudioBuffer(tnfMode, project.duration, loops, sampleRate);
      }
      if (projectId === 'kdp-cardflip-9x16') {
        if (customAudioUrl) {
          return renderAudioTrackOfflineBuffer(
            customAudioUrl,
            project.duration,
            loops,
            sampleRate
          ).catch(() =>
            renderKdpCardFlipOfflineAudioBuffer(project.duration, loops, sampleRate)
          );
        }
        return renderKdpCardFlipOfflineAudioBuffer(project.duration, loops, sampleRate);
      }
      if (projectId === 'kdp-stack-9x16') {
        if (customAudioUrl) {
          return renderAudioTrackOfflineBuffer(
            customAudioUrl,
            project.duration,
            loops,
            sampleRate
          ).catch(() =>
            renderKdpStackOfflineAudioBuffer(project.duration, loops, sampleRate)
          );
        }
        return renderKdpStackOfflineAudioBuffer(project.duration, loops, sampleRate);
      }
      if (projectId === 'kdp-dynamic-9x16') {
        if (customAudioUrl) {
          return renderAudioTrackOfflineBuffer(
            customAudioUrl,
            project.duration,
            loops,
            sampleRate
          ).catch(() =>
            renderKdpDynamicOfflineAudioBuffer(project.duration, loops, sampleRate)
          );
        }
        return renderKdpDynamicOfflineAudioBuffer(project.duration, loops, sampleRate);
      }
      if (projectId === 'aor-radius-arms-9x16' || projectId === 'aor-radius-arms-4x5') {
        if (customAudioUrl) {
          return renderAudioTrackOfflineBuffer(
            customAudioUrl,
            project.duration,
            loops,
            sampleRate
          ).catch(() => renderAorRadiusArmsOfflineAudioBuffer(loops, sampleRate));
        }
        return renderAorRadiusArmsOfflineAudioBuffer(loops, sampleRate);
      }
      if (projectId === 'kdp-logo-sable') {
        if (customAudioUrl) {
          return renderAudioTrackOfflineBuffer(
            customAudioUrl,
            project.duration,
            loops,
            sampleRate
          ).catch(() => renderKdpLogoSableOfflineAudioBuffer(loops, sampleRate));
        }
        return renderKdpLogoSableOfflineAudioBuffer(loops, sampleRate);
      }
      if (projectId === 'as-brokers-risk-ad') {
        if (customAudioUrl) {
          return renderAudioTrackOfflineBuffer(
            customAudioUrl,
            project.duration,
            loops,
            sampleRate
          ).catch(() => renderAsBrokersOfflineAudioBuffer(loops, sampleRate));
        }
        return renderAsBrokersOfflineAudioBuffer(loops, sampleRate);
      }
      if (projectId === 'alberton-battery-mart') {
        if (customAudioUrl) {
          return renderAudioTrackOfflineBuffer(
            customAudioUrl,
            project.duration,
            loops,
            sampleRate
          ).catch(() => renderAlbertonBatteryOfflineAudioBuffer(loops, sampleRate));
        }
        return renderAlbertonBatteryOfflineAudioBuffer(loops, sampleRate);
      }
      if (projectId === 'alberton-powerplus-ui') {
        if (customAudioUrl) {
          return renderAudioTrackOfflineBuffer(
            customAudioUrl,
            project.duration,
            loops,
            sampleRate
          ).catch(() => renderAlbertonPowerPlusOfflineAudioBuffer(loops, sampleRate));
        }
        return renderAlbertonPowerPlusOfflineAudioBuffer(loops, sampleRate);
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
        : projectId === 'coke-bottle-splash'
        ? getActiveCokeBottleAct(currentTime)
        : projectId === 'coke-noir-heist'
        ? getActiveCokeNoirAct(currentTime)
        : projectId === 'theatre-droste-loop'
        ? getActiveTheatreDrosteAct(currentTime)
        : projectId === 'brutalist-orb-signal'
        ? getActiveBrutalistOrbAct(currentTime)
        : projectId === 'zippo-blue-flame'
        ? getActiveZippoFireAct(currentTime)
        : projectId === 'power-plus-652-xerox'
        ? getActivePowerPlusAct(currentTime)
        : projectId === 'power-plus-652-manga'
        ? getActiveMangaBatteryAct(currentTime)
        : projectId === 'power-plus-652-tv-forest'
        ? getActiveTvForestAct(currentTime)
        : projectId === 'border-bust-doc'
        ? getActiveBorderBustAct(currentTime)
        : projectId === 'maumela-freeze-doc'
        ? getActiveMaumelaFreezeAct(currentTime)
        : projectId === 'mossel-bay-history'
        ? getActiveMosselBayAct(currentTime)
        : projectId === 'pretoria-history'
        ? getActivePretoriaAct(currentTime)
        : projectId === 'kdp-split-roof-exterior'
        ? getActiveKdpSplitPart1Act(currentTime)
        : projectId === 'kdp-split-estates-vacant'
        ? getActiveKdpSplitPart2Act(currentTime)
        : isKdp4x5OutroProjectId(projectId)
        ? project.acts.find((act) => currentTime >= act.start && currentTime < act.end) ??
          project.acts[project.acts.length - 1]
        : projectId === 'kdp-trendy-roof-exterior'
        ? getActiveKdpTrendyPart1Act(currentTime)
        : projectId === 'kdp-trendy-estates-vacant'
        ? getActiveKdpTrendyPart2Act(currentTime)
        : projectId === 'kdp-mmg-dark-16x9'
        ? getActiveKdpMmgDarkAct(currentTime)
        : projectId === 'kdp-mmg-circles-16x9'
        ? getActiveKdpMmgCirclesAct(currentTime)
        : projectId === 'kdp-mmg-light-16x9'
        ? getActiveKdpMmgLightAct(currentTime)
        : projectId === 'kdp-tnf-thermo-9x16'
        ? getActiveKdpTnfThermo9x16Act(currentTime)
        : projectId === 'kdp-tnf-nuptse-9x16'
        ? getActiveKdpTnfNuptse9x16Act(currentTime)
        : projectId === 'kdp-cardflip-9x16'
        ? getActiveKdpCardFlip9x16Act(currentTime)
        : projectId === 'kdp-stack-9x16'
        ? getActiveKdpStack9x16Act(currentTime)
        : projectId === 'kdp-dynamic-9x16'
        ? getActiveKdpDynamic9x16Act(currentTime)
        : projectId === 'aor-radius-arms-9x16'
        ? getActiveAorRadiusArmsScene(currentTime, false)
        : projectId === 'aor-radius-arms-4x5'
        ? getActiveAorRadiusArmsScene(currentTime, true)
        : projectId === 'kdp-logo-sable'
        ? getActiveKdpLogoSableAct(currentTime)
        : projectId === 'as-brokers-risk-ad'
        ? getActiveAsBrokersAct(currentTime)
        : projectId === 'alberton-battery-mart'
        ? getActiveAlbertonBatteryAct(currentTime)
        : projectId === 'alberton-powerplus-ui'
        ? getActiveAlbertonPowerPlusAct(currentTime)
        : getActiveResistanceAct(currentTime),
    [projectId, currentTime, project.acts]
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
          <nav className="hidden md:flex items-center gap-5 text-sm font-medium text-zinc-400">
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setActiveTab('bumper-3d');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'bumper-3d' ? 'text-white font-semibold' : ''
              }`}
            >
              Bumper 3D
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setActiveTab('silicone-band-3d');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'silicone-band-3d' ? 'text-white font-semibold' : ''
              }`}
            >
              Silicone Band 3D
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setActiveTab('c-straw-lid-3d');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'c-straw-lid-3d' ? 'text-white font-semibold' : ''
              }`}
            >
              C-Straw Lid 3D
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setActiveTab('spout-lid-3d');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'spout-lid-3d' ? 'text-white font-semibold' : ''
              }`}
            >
              Spout Lid 3D
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setActiveTab('flow-lid-3d');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'flow-lid-3d' ? 'text-white font-semibold' : ''
              }`}
            >
              Flow Lid 3D
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setActiveTab('lizzard-film');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'lizzard-film' ? 'text-white font-semibold' : ''
              }`}
            >
              Lizzard 9:16 Film
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setActiveTab('lizzard-3d');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'lizzard-3d' ? 'text-white font-semibold' : ''
              }`}
            >
              Lizzard 3D
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setActiveTab('kdp-week');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'kdp-week' ? 'text-blue-400 font-semibold' : ''
              }`}
            >
              KDP · This Week (3)
            </button>
            <a href="#library" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Library
            </a>
            <button
              type="button"
              onClick={() => {
                setActiveTab('recreation');
                setIsPlaying(true);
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
                setIsPlaying(true);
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
          </nav>

          {/* Zone 3: 1 Primary CTA */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                if (activeTab === 'bumper-3d') {
                  setIsPlaying(false);
                  setActiveTab('silicone-band-3d');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                } else if (activeTab === 'silicone-band-3d') {
                  setIsPlaying(false);
                  setActiveTab('spout-lid-3d');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                } else if (activeTab === 'c-straw-lid-3d') {
                  setIsPlaying(false);
                  setActiveTab('spout-lid-3d');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                } else if (activeTab === 'spout-lid-3d') {
                  setIsPlaying(false);
                  setActiveTab('flow-lid-3d');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                } else if (activeTab === 'flow-lid-3d') {
                  setIsPlaying(false);
                  setActiveTab('lizzard-3d');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                } else if (activeTab === 'lizzard-film') {
                  setIsPlaying(false);
                  setActiveTab('bumper-3d');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                } else if (activeTab === 'lizzard-3d') {
                  setIsPlaying(false);
                  setActiveTab('lizzard-film');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                } else if (activeTab === 'mix-match' || activeTab === 'kdp-week') {
                  setActiveTab('recreation');
                  setIsPlaying(true);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                } else {
                  handleOpenExport();
                }
              }}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              {activeTab === 'bumper-3d'
                ? 'Inspect Silicone Bands'
                : activeTab === 'silicone-band-3d'
                ? 'Inspect Spout Lid'
                : activeTab === 'c-straw-lid-3d'
                ? 'Inspect Spout Lid'
                : activeTab === 'spout-lid-3d'
                ? 'Inspect Flow Lid'
                : activeTab === 'flow-lid-3d'
                ? 'Inspect 3D Bottle'
                : activeTab === 'lizzard-film'
                ? 'Inspect Bumper'
                : activeTab === 'lizzard-3d'
                ? '9:16 Launch Film'
                : 'Export Video'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main id="stage" className="flex-1 max-w-[1360px] w-full mx-auto px-6 pt-5 pb-16">
        {activeTab === 'bumper-3d' ? (
          <LizzardBumper3DStudio />
        ) : activeTab === 'silicone-band-3d' ? (
          <LizzardSiliconeBand3DStudio />
        ) : activeTab === 'c-straw-lid-3d' ? (
          <LizzardCStrawLid3DStudio />
        ) : activeTab === 'spout-lid-3d' ? (
          <LizzardSpoutLid3DStudio />
        ) : activeTab === 'flow-lid-3d' ? (
          <LizzardFlowLid3DStudio />
        ) : activeTab === 'lizzard-film' ? (
          <LizzardCommercial9x16 />
        ) : activeTab === 'lizzard-3d' ? (
          <LizzardBottle3DStudio />
        ) : activeTab === 'mix-match' ? (
          <MixMatchStudio isActive={true} />
        ) : activeTab === 'kdp-week' ? (
          <KdpWeeklyQueue
            onOpenInStudio={(id) => handleOpenWeeklyProject(id, false)}
            onExportProject={(id) => handleOpenWeeklyProject(id, true)}
            outroLayers={kdpLogoSableLayers}
            outroCopy={kdpLogoSableCopy}
          />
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
                onClick={() => {
                  setIsPlaying(false);
                  setActiveTab('kdp-week');
                }}
                className="px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer text-emerald-400 hover:text-emerald-300"
              >
                KDP · This Week (3)
              </button>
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

            {/* Project 50 (Coca-Cola Contour Bottle Liquid Morph 5.03s) Quick Scene Jump Bar */}
            {projectId === 'coke-bottle-splash' && (
              <div className="bg-[#0B0B0F] border border-zinc-800/80 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                  {(
                    [
                      { label: '01 · Bottle Glide', t: 0.05, end: 1.23 },
                      { label: '02 · Cap Pop & Geyser', t: 1.24, end: 1.83 },
                      { label: '03 · Dual Cola Pour', t: 1.84, end: 2.13 },
                      { label: '04 · Script Write-On', t: 2.14, end: 3.40 },
                      { label: '05 · Dynamic Ribbon', t: 3.10, end: 5.04 },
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
                            ? 'bg-red-600 text-white border-red-500'
                            : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800 hover:border-zinc-700'
                        }`}
                      >
                        {jump.label}
                      </button>
                    );
                  })}
                </div>
                <span className="text-[11px] font-mono text-zinc-500 whitespace-nowrap">
                  5.03s · 16:9 1280×720 · Exact Vector Script & Side-by-Side Compare Ready
                </span>
              </div>
            )}

            {/* Project 51 (Coca-Cola Zero Sugar Real Magic Noir Heist 12.75s) Quick Scene Jump Bar */}
            {projectId === 'coke-noir-heist' && (
              <div className="bg-[#0B0B0F] border border-zinc-800/80 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                  {(
                    [
                      { label: '01 · REAL MAGIC', t: 0.05, end: 1.125 },
                      { label: '02 · Vault & Boots', t: 1.15, end: 3.25 },
                      { label: '03 · Sunburst Can', t: 3.28, end: 5.083 },
                      { label: '04 · Bag & Zipper', t: 5.10, end: 6.75 },
                      { label: '05 · Chains & Lock', t: 6.78, end: 8.667 },
                      { label: '06 · Plot Twist', t: 8.70, end: 11.167 },
                      { label: '07 · Best Coke Ever?', t: 11.20, end: 12.76 },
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
                            ? 'bg-red-600 text-white border-red-500'
                            : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800 hover:border-zinc-700'
                        }`}
                      >
                        {jump.label}
                      </button>
                    );
                  })}
                </div>
                <span className="text-[11px] font-mono text-zinc-500 whitespace-nowrap">
                  12.75s · 9:16 720×1280 · 3-Ink Noir Cel Animation & Side-by-Side Compare Ready
                </span>
              </div>
            )}

            {/* Project 52 (Théâtre des Champs-Élysées Art-Deco Droste Loop 11.67s) Quick Scene Jump Bar */}
            {projectId === 'theatre-droste-loop' && (
              <div className="bg-[#0B0B0F] border border-zinc-800/80 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                  {(
                    [
                      { label: '01 · Lens Emergence', t: 0.05, end: 3.55 },
                      { label: '02 · Glasses Lower & Blink', t: 4.5, end: 8.45 },
                      { label: '03 · Shadow Wipe', t: 9.25, end: 10.05 },
                      { label: '04 · Theatre Pull-Back', t: 10.1, end: 11.67 },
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
                            ? 'bg-red-600 text-white border-red-500'
                            : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800 hover:border-zinc-700'
                        }`}
                      >
                        {jump.label}
                      </button>
                    );
                  })}
                </div>
                <span className="text-[11px] font-mono text-zinc-500 whitespace-nowrap">
                  11.67s · 4:5 720×900 · Infinite Fixed-Point Droste Loop & Side-by-Side Compare Ready
                </span>
              </div>
            )}

            {/* Project 53 (Waywell Brutalist Red Orb & Urban Signal 16.90s) Quick Scene Jump Bar */}
            {projectId === 'brutalist-orb-signal' && (
              <div className="bg-[#0B0B0F] border border-zinc-800/80 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                  {(
                    [
                      { label: '01 · Rising Sun', t: 0.05, end: 2.9 },
                      { label: '02 · 4-Lamp Transfer', t: 4.8, end: 6.6 },
                      { label: '03 · Tower Pulse', t: 6.65, end: 9.567 },
                      { label: '04 · Twin Rotunda', t: 9.58, end: 12.233 },
                      { label: '05 · Panelka Grid', t: 12.25, end: 15.6 },
                      { label: '06 · “W” Traffic Signal', t: 15.62, end: 16.9 },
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
                            ? 'bg-red-600 text-white border-red-500'
                            : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800 hover:border-zinc-700'
                        }`}
                      >
                        {jump.label}
                      </button>
                    );
                  })}
                </div>
                <span className="text-[11px] font-mono text-zinc-500 whitespace-nowrap">
                  16.90s · 9:16 720×1280 · 6-Shot Brutalist Red Signal & Side-by-Side Compare Ready
                </span>
              </div>
            )}

            {/* Project 54 (Hand-Drawn Blue-Flame Zippo Tricks 10.57s) Quick Scene Jump Bar */}
            {projectId === 'zippo-blue-flame' && (
              <div className="bg-[#0B0B0F] border border-zinc-800/80 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                  {(
                    [
                      { label: '01 · Flick & Ignite', t: 0.05, end: 1.25 },
                      { label: '02 · Knuckle Rolls', t: 1.3, end: 4.15 },
                      { label: '03 · Snap & Re-Light', t: 4.2, end: 6.65 },
                      { label: '04 · Toss & Cascade', t: 6.7, end: 8.92 },
                      { label: '05 · Fireball Whiteout', t: 9.0, end: 10.57 },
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
                            ? 'bg-sky-500 text-white border-sky-400'
                            : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800 hover:border-zinc-700'
                        }`}
                      >
                        {jump.label}
                      </button>
                    );
                  })}
                </div>
                <span className="text-[11px] font-mono text-zinc-500 whitespace-nowrap">
                  10.57s · 9:16 720×1280 · 202 Hand-Drawn Vector Cels & Side-by-Side Compare Ready
                </span>
              </div>
            )}

            {/* Project 55 (Power Plus 652 · Analog Xerox Ignition 16.20s) Quick Scene Jump Bar */}
            {projectId === 'power-plus-652-xerox' && (
              <div className="bg-[#0B0B0F] border border-zinc-800/80 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                  {(
                    [
                      { label: '01 · 600 CCA Hook', t: 0.05, end: 2.08 },
                      { label: '02 · Monolith & Hilux', t: 2.1, end: 4.16 },
                      { label: '03 · Clamps & Chalk', t: 4.18, end: 6.7 },
                      { label: '04 · Headlight Slices', t: 6.72, end: 8.79 },
                      { label: '05 · Strobes & Grid', t: 8.81, end: 13.0 },
                      { label: '06 · Real 652 Reveal', t: 13.3, end: 16.2 },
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
                            ? 'bg-amber-400 text-zinc-950 border-amber-300'
                            : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800 hover:border-zinc-700'
                        }`}
                      >
                        {jump.label}
                      </button>
                    );
                  })}
                </div>
                <span className="text-[11px] font-mono text-zinc-500 whitespace-nowrap">
                  16.20s · 9:16 720×1280 · 1:1 24fps Xerox Cuts + Real Power Plus 652 Reveal
                </span>
              </div>
            )}

            {/* Project 56 (Power Plus 652 · Manga Drift Surge 18.00s) Quick Scene Jump Bar */}
            {projectId === 'power-plus-652-manga' && (
              <div className="bg-[#0B0B0F] border border-zinc-800/80 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                  {(
                    [
                      { label: '01 · Hilux Ink Drift', t: 0.05, end: 2.47 },
                      { label: '02 · Ranger Neon Sprint', t: 2.48, end: 5.3 },
                      { label: '03 · Night & Crimson Tail', t: 5.32, end: 9.73 },
                      { label: '04 · 652 Voltage Surge', t: 9.75, end: 12.53 },
                      { label: '05 · White-Outline Barrage', t: 12.55, end: 14.5 },
                      { label: '06 · Real 652 Reveal', t: 14.55, end: 18.0 },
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
                            ? 'bg-amber-400 text-zinc-950 border-amber-300'
                            : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800 hover:border-zinc-700'
                        }`}
                      >
                        {jump.label}
                      </button>
                    );
                  })}
                </div>
                <span className="text-[11px] font-mono text-zinc-500 whitespace-nowrap">
                  18.00s · 9:16 720×1280 · Seinen Manga Drift + Real Power Plus 652 Reveal
                </span>
              </div>
            )}

            {/* Project 57 (Power Plus 652 · Cut Through The Noise 14.00s) Quick Scene Jump Bar */}
            {projectId === 'power-plus-652-tv-forest' && (
              <div className="bg-[#0B0B0F] border border-zinc-800/80 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                  {(
                    [
                      { label: '01 · So Many Options', t: 0.25, end: 3.4 },
                      { label: '02 · Endless Claims', t: 3.55, end: 6.8 },
                      { label: '03 · Make It Easy', t: 6.95, end: 9.2 },
                      { label: '04 · CRT Collapse', t: 9.22, end: 10.3 },
                      { label: '05 · Real 652 Reveal', t: 10.45, end: 14.0 },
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
                            ? 'bg-amber-400 text-zinc-950 border-amber-300'
                            : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800 hover:border-zinc-700'
                        }`}
                      >
                        {jump.label}
                      </button>
                    );
                  })}
                </div>
                <span className="text-[11px] font-mono text-zinc-500 whitespace-nowrap">
                  14.00s · 9:16 720×1280 · 58 Live CRT TVs in Misty Forest + Real 652 Reveal
                </span>
              </div>
            )}

            {/* Project 58 (Border Bust · 582 Passports Documentary 18.00s) Scene Jump & Voiceover Bar */}
            {projectId === 'border-bust-doc' && (
              <div className="bg-[#0B0B0F] border border-zinc-800/80 rounded-xl px-4 py-3 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                    {(
                      [
                        { label: '01 · 0→582 Hook', t: 0.1, end: 3.5 },
                        { label: '02 · Intercepted Stack', t: 3.55, end: 7.4 },
                        { label: '03 · R147,300 Cash & Stamp', t: 8.4, end: 12.8 },
                        { label: '04 · The Big Question', t: 12.85, end: 14.55 },
                        { label: '05 · Case File Closed', t: 14.6, end: 18.0 },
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
                              ? 'bg-red-600 text-white border-red-500'
                              : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800 hover:border-zinc-700'
                          }`}
                        >
                          {jump.label}
                        </button>
                      );
                    })}
                  </div>
                  <span className="text-[11px] font-mono text-zinc-500 whitespace-nowrap">
                    18.00s · 9:16 720×1280 · Mixed-Media News Documentary
                  </span>
                </div>

                {/* Synced Studio Voiceover Controls */}
                <div className="pt-2.5 border-t border-zinc-800/70 flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={borderBustVoLoading}
                      onClick={() => {
                        setAudioSource('synth');
                        seekTo(0);
                        setIsPlaying(true);
                      }}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        audioSource === 'synth'
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                          : 'bg-zinc-100 text-zinc-950 border-zinc-200 hover:bg-white'
                      }`}
                    >
                      {audioSource === 'synth' ? 'Voiceover Audio On · Replay 0s' : 'Play with Voiceover'}
                    </button>

                    <select
                      aria-label="Narrator voice"
                      value={borderBustVoice}
                      onChange={(e) =>
                        setBorderBustVoice(
                          e.target.value as 'Charon' | 'Kore' | 'Fenrir' | 'Puck' | 'Zephyr'
                        )
                      }
                      className="px-2.5 py-1.5 text-xs bg-zinc-900 text-zinc-200 border border-zinc-800 rounded-lg focus:outline-none focus:border-zinc-600"
                    >
                      <option value="Charon">Charon · Deep Investigative</option>
                      <option value="Kore">Kore · Crisp Editorial</option>
                      <option value="Fenrir">Fenrir · Gritty Documentary</option>
                      <option value="Puck">Puck · Sharp Reporter</option>
                      <option value="Zephyr">Zephyr · Calm Narrator</option>
                    </select>

                    <button
                      type="button"
                      disabled={borderBustVoLoading}
                      onClick={async () => {
                        setBorderBustVoLoading(true);
                        setBorderBustVoError(null);
                        try {
                          const res = await fetch('/api/voiceover/border-bust', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ voiceName: borderBustVoice }),
                          });
                          const data = await res.json();
                          if (!res.ok || !data?.ok || !data?.url) {
                            throw new Error(data?.error || 'Could not regenerate voiceover');
                          }
                          setBorderBustVoUrl(data.url);
                          setBorderBustVoiceoverUrl(data.url);
                          await borderBustSoundRef.current?.preloadVoiceover(data.url);
                          setAudioSource('synth');
                          seekTo(0);
                          setIsPlaying(true);
                        } catch (err) {
                          setBorderBustVoError(
                            err instanceof Error ? err.message : 'Voiceover generation failed'
                          );
                        } finally {
                          setBorderBustVoLoading(false);
                        }
                      }}
                      className="px-3 py-1.5 text-xs font-medium rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                    >
                      {borderBustVoLoading ? 'Generating Voiceover…' : 'Regenerate Voiceover'}
                    </button>

                    {borderBustVoUrl && (
                      <a
                        href={borderBustVoUrl}
                        download="border-bust-582-voiceover.wav"
                        className="px-3 py-1.5 text-xs font-medium rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 transition-colors whitespace-nowrap shrink-0"
                      >
                        Download VO .WAV
                      </a>
                    )}
                  </div>

                  <span className="text-[11px] text-zinc-400">
                    {borderBustVoLoading
                      ? 'Synthesizing 6 timed voiceover cues…'
                      : borderBustVoError
                      ? borderBustVoError
                      : borderBustVoUrl
                      ? 'Synced 18.00s voiceover baked into playback & video export'
                      : 'Preparing voiceover…'}
                  </span>
                </div>
              </div>
            )}

            {/* Project 59 (Maumela R900M SIU Asset Freeze Documentary 18.00s) Scene Jump & Voiceover Bar */}
            {projectId === 'maumela-freeze-doc' && (
              <div className="bg-[#0B0B0F] border border-zinc-800/80 rounded-xl px-4 py-3 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                    {(
                      [
                        { label: '01 · R900M Ice Crack', t: 0.1, end: 3.95 },
                        { label: '02 · Assets Behind Bars', t: 4.0, end: 7.55 },
                        { label: '03 · SIU Challenged', t: 7.6, end: 12.65 },
                        { label: '04 · Scales of Justice', t: 12.7, end: 14.65 },
                        { label: '05 · Docket & Quick Politics SA', t: 14.7, end: 18.0 },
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
                              ? 'bg-red-600 text-white border-red-500'
                              : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800 hover:border-zinc-700'
                          }`}
                        >
                          {jump.label}
                        </button>
                      );
                    })}
                  </div>
                  <span className="text-[11px] font-mono text-zinc-500 whitespace-nowrap">
                    18.00s · 9:16 720×1280 · Quick Politics SA Documentary
                  </span>
                </div>

                {/* Synced Studio Voiceover Controls */}
                <div className="pt-2.5 border-t border-zinc-800/70 flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={maumelaVoLoading}
                      onClick={() => {
                        setAudioSource('synth');
                        seekTo(0);
                        setIsPlaying(true);
                      }}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        audioSource === 'synth'
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                          : 'bg-zinc-100 text-zinc-950 border-zinc-200 hover:bg-white'
                      }`}
                    >
                      {audioSource === 'synth' ? 'Voiceover Audio On · Replay 0s' : 'Play with Voiceover'}
                    </button>

                    <select
                      aria-label="Narrator voice"
                      value={maumelaVoice}
                      onChange={(e) =>
                        setMaumelaVoice(
                          e.target.value as 'Charon' | 'Kore' | 'Fenrir' | 'Puck' | 'Zephyr'
                        )
                      }
                      className="px-2.5 py-1.5 text-xs bg-zinc-900 text-zinc-200 border border-zinc-800 rounded-lg focus:outline-none focus:border-zinc-600"
                    >
                      <option value="Charon">Charon · Deep Investigative</option>
                      <option value="Kore">Kore · Crisp Editorial</option>
                      <option value="Fenrir">Fenrir · Gritty Documentary</option>
                      <option value="Puck">Puck · Sharp Reporter</option>
                      <option value="Zephyr">Zephyr · Calm Narrator</option>
                    </select>

                    <button
                      type="button"
                      disabled={maumelaVoLoading}
                      onClick={async () => {
                        setMaumelaVoLoading(true);
                        setMaumelaVoError(null);
                        try {
                          const res = await fetch('/api/voiceover/maumela-freeze', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ voiceName: maumelaVoice }),
                          });
                          const data = await res.json();
                          if (!res.ok || !data?.ok || !data?.url) {
                            throw new Error(data?.error || 'Could not regenerate voiceover');
                          }
                          setMaumelaVoUrl(data.url);
                          setMaumelaFreezeVoiceoverUrl(data.url);
                          await maumelaFreezeSoundRef.current?.preloadVoiceover(data.url);
                          setAudioSource('synth');
                          seekTo(0);
                          setIsPlaying(true);
                        } catch (err) {
                          setMaumelaVoError(
                            err instanceof Error ? err.message : 'Voiceover generation failed'
                          );
                        } finally {
                          setMaumelaVoLoading(false);
                        }
                      }}
                      className="px-3 py-1.5 text-xs font-medium rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                    >
                      {maumelaVoLoading ? 'Generating Voiceover…' : 'Regenerate Voiceover'}
                    </button>

                    {maumelaVoUrl && (
                      <a
                        href={maumelaVoUrl}
                        download="maumela-r900m-freeze-voiceover.wav"
                        className="px-3 py-1.5 text-xs font-medium rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 transition-colors whitespace-nowrap shrink-0"
                      >
                        Download VO .WAV
                      </a>
                    )}
                  </div>

                  <span className="text-[11px] text-zinc-400">
                    {maumelaVoLoading
                      ? 'Synthesizing 3-act court documentary voiceover…'
                      : maumelaVoError
                      ? maumelaVoError
                      : maumelaVoUrl
                      ? 'Synced 18.00s voiceover baked into playback & video export'
                      : 'Preparing voiceover…'}
                  </span>
                </div>
              </div>
            )}

            {/* Project 60 (History of Mossel Bay · 164,000 Years, 60.00s) Scene Jump & Voiceover Bar */}
            {projectId === 'mossel-bay-history' && (
              <div className="bg-[#0B0B0F] border border-zinc-800/80 rounded-xl px-4 py-3 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                    {(
                      [
                        { label: '01 · 164k Yrs Caves', t: 0.1, end: 10.3 },
                        { label: '02 · Dias 1488', t: 10.35, end: 20.9 },
                        { label: '03 · Post Office Tree', t: 20.95, end: 32.6 },
                        { label: '04 · Mosselbaai 1601', t: 32.65, end: 42.3 },
                        { label: '05 · St Blaize 1864', t: 42.35, end: 51.9 },
                        { label: '06 · Heritage Outro', t: 51.95, end: 60.0 },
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
                              ? 'bg-red-600 text-white border-red-500'
                              : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800 hover:border-zinc-700'
                          }`}
                        >
                          {jump.label}
                        </button>
                      );
                    })}
                  </div>
                  <span className="text-[11px] font-mono text-zinc-500 whitespace-nowrap">
                    60.00s · 9:16 720×1280 · Quick Politics SA History
                  </span>
                </div>

                {/* Synced 60s Studio Voiceover Controls */}
                <div className="pt-2.5 border-t border-zinc-800/70 flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={mosselVoLoading}
                      onClick={() => {
                        setAudioSource('synth');
                        seekTo(0);
                        setIsPlaying(true);
                      }}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        audioSource === 'synth'
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                          : 'bg-zinc-100 text-zinc-950 border-zinc-200 hover:bg-white'
                      }`}
                    >
                      {audioSource === 'synth' ? 'Voiceover Audio On · Replay 0s' : 'Play with Voiceover'}
                    </button>

                    <select
                      aria-label="Narrator voice"
                      value={mosselVoice}
                      onChange={(e) =>
                        setMosselVoice(
                          e.target.value as 'Charon' | 'Kore' | 'Fenrir' | 'Puck' | 'Zephyr'
                        )
                      }
                      className="px-2.5 py-1.5 text-xs bg-zinc-900 text-zinc-200 border border-zinc-800 rounded-lg focus:outline-none focus:border-zinc-600"
                    >
                      <option value="Charon">Charon · Deep Investigative</option>
                      <option value="Kore">Kore · Crisp Editorial</option>
                      <option value="Fenrir">Fenrir · Gritty Documentary</option>
                      <option value="Puck">Puck · Sharp Reporter</option>
                      <option value="Zephyr">Zephyr · Calm Narrator</option>
                    </select>

                    <button
                      type="button"
                      disabled={mosselVoLoading}
                      onClick={async () => {
                        setMosselVoLoading(true);
                        setMosselVoError(null);
                        try {
                          const res = await fetch('/api/voiceover/mossel-bay', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ voiceName: mosselVoice }),
                          });
                          const data = await res.json();
                          if (!res.ok || !data?.ok || !data?.url) {
                            throw new Error(data?.error || 'Could not regenerate voiceover');
                          }
                          setMosselVoUrl(data.url);
                          setMosselBayVoiceoverUrl(data.url);
                          await mosselBaySoundRef.current?.preloadVoiceover(data.url);
                          setAudioSource('synth');
                          seekTo(0);
                          setIsPlaying(true);
                        } catch (err) {
                          setMosselVoError(
                            err instanceof Error ? err.message : 'Voiceover generation failed'
                          );
                        } finally {
                          setMosselVoLoading(false);
                        }
                      }}
                      className="px-3 py-1.5 text-xs font-medium rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                    >
                      {mosselVoLoading ? 'Generating Voiceover…' : 'Regenerate Voiceover'}
                    </button>

                    {mosselVoUrl && (
                      <a
                        href={mosselVoUrl}
                        download="mossel-bay-history-60s-voiceover.wav"
                        className="px-3 py-1.5 text-xs font-medium rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 transition-colors whitespace-nowrap shrink-0"
                      >
                        Download VO .WAV
                      </a>
                    )}
                  </div>

                  <span className="text-[11px] text-zinc-400">
                    {mosselVoLoading
                      ? 'Synthesizing 6-chapter 60s historical voiceover…'
                      : mosselVoError
                      ? mosselVoError
                      : mosselVoUrl
                      ? 'Synced 60.00s voiceover baked into playback & video export'
                      : 'Preparing voiceover…'}
                  </span>
                </div>
              </div>
            )}

            {/* Project 61 (History of Pretoria · The Jacaranda Capital, 60.00s) Scene Jump & Voiceover Bar */}
            {projectId === 'pretoria-history' && (
              <div className="bg-[#0B0B0F] border border-zinc-800/80 rounded-xl px-4 py-3 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                    {(
                      [
                        { label: '01 · 1855 Founding', t: 0.1, end: 10.3 },
                        { label: '02 · 1860 & Melrose 1902', t: 10.35, end: 20.9 },
                        { label: '03 · Jacaranda City', t: 20.95, end: 32.6 },
                        { label: '04 · Union Buildings 1913', t: 32.65, end: 42.3 },
                        { label: '05 · 1956 & Rivonia', t: 42.35, end: 51.9 },
                        { label: '06 · Mandela 1994', t: 51.95, end: 60.0 },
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
                              ? 'bg-red-600 text-white border-red-500'
                              : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800 hover:border-zinc-700'
                          }`}
                        >
                          {jump.label}
                        </button>
                      );
                    })}
                  </div>
                  <span className="text-[11px] font-mono text-zinc-500 whitespace-nowrap">
                    60.00s · 9:16 720×1280 · Quick Politics SA History
                  </span>
                </div>

                {/* Synced 60s Studio Voiceover Controls */}
                <div className="pt-2.5 border-t border-zinc-800/70 flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={pretoriaVoLoading}
                      onClick={() => {
                        setAudioSource('synth');
                        seekTo(0);
                        setIsPlaying(true);
                      }}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        audioSource === 'synth'
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                          : 'bg-zinc-100 text-zinc-950 border-zinc-200 hover:bg-white'
                      }`}
                    >
                      {audioSource === 'synth' ? 'Voiceover Audio On · Replay 0s' : 'Play with Voiceover'}
                    </button>

                    <select
                      aria-label="Narrator voice"
                      value={pretoriaVoice}
                      onChange={(e) =>
                        setPretoriaVoice(
                          e.target.value as 'Charon' | 'Kore' | 'Fenrir' | 'Puck' | 'Zephyr'
                        )
                      }
                      className="px-2.5 py-1.5 text-xs bg-zinc-900 text-zinc-200 border border-zinc-800 rounded-lg focus:outline-none focus:border-zinc-600"
                    >
                      <option value="Charon">Charon · Deep Investigative</option>
                      <option value="Kore">Kore · Crisp Editorial</option>
                      <option value="Fenrir">Fenrir · Gritty Documentary</option>
                      <option value="Puck">Puck · Sharp Reporter</option>
                      <option value="Zephyr">Zephyr · Calm Narrator</option>
                    </select>

                    <button
                      type="button"
                      disabled={pretoriaVoLoading}
                      onClick={async () => {
                        setPretoriaVoLoading(true);
                        setPretoriaVoError(null);
                        try {
                          const res = await fetch('/api/voiceover/pretoria', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ voiceName: pretoriaVoice }),
                          });
                          const data = await res.json();
                          if (!res.ok || !data?.ok || !data?.url) {
                            throw new Error(data?.error || 'Could not regenerate voiceover');
                          }
                          setPretoriaVoUrl(data.url);
                          setPretoriaVoiceoverUrl(data.url);
                          await pretoriaSoundRef.current?.preloadVoiceover(data.url);
                          setAudioSource('synth');
                          seekTo(0);
                          setIsPlaying(true);
                        } catch (err) {
                          setPretoriaVoError(
                            err instanceof Error ? err.message : 'Voiceover generation failed'
                          );
                        } finally {
                          setPretoriaVoLoading(false);
                        }
                      }}
                      className="px-3 py-1.5 text-xs font-medium rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                    >
                      {pretoriaVoLoading ? 'Generating Voiceover…' : 'Regenerate Voiceover'}
                    </button>

                    {pretoriaVoUrl && (
                      <a
                        href={pretoriaVoUrl}
                        download="pretoria-history-60s-voiceover.wav"
                        className="px-3 py-1.5 text-xs font-medium rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 transition-colors whitespace-nowrap shrink-0"
                      >
                        Download VO .WAV
                      </a>
                    )}
                  </div>

                  <span className="text-[11px] text-zinc-400">
                    {pretoriaVoLoading
                      ? 'Synthesizing 6-chapter 60s Pretoria voiceover…'
                      : pretoriaVoError
                      ? pretoriaVoError
                      : pretoriaVoUrl
                      ? 'Synced 60.00s voiceover baked into playback & video export'
                      : 'Preparing voiceover…'}
                  </span>
                </div>
              </div>
            )}

            {(projectId === 'kdp-split-roof-exterior' ||
              projectId === 'kdp-split-estates-vacant' ||
              projectId === 'kdp-split-roof-exterior-4x5' ||
              projectId === 'kdp-split-estates-vacant-4x5') && (
              <div className="bg-[#0B0B0F] border border-zinc-800/80 rounded-xl px-4 py-3 flex flex-col gap-3">
                {/* 4-Way Format & Part Switcher (16:9 Landscape + Native 4:5 Vertical) */}
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleSelectProject('kdp-split-roof-exterior-4x5')}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        projectId === 'kdp-split-roof-exterior-4x5'
                          ? 'bg-[#F577A8] text-zinc-950 border-[#F577A8]'
                          : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800 hover:border-zinc-700'
                      }`}
                    >
                      4:5 Vertical · Video 1 (Roofs)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectProject('kdp-split-estates-vacant-4x5')}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        projectId === 'kdp-split-estates-vacant-4x5'
                          ? 'bg-[#6AE1B4] text-zinc-950 border-[#6AE1B4]'
                          : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800 hover:border-zinc-700'
                      }`}
                    >
                      4:5 Vertical · Video 2 (Estates)
                    </button>
                    <span className="text-zinc-700 px-0.5 select-none">|</span>
                    <button
                      type="button"
                      onClick={() => handleSelectProject('kdp-split-roof-exterior')}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        projectId === 'kdp-split-roof-exterior'
                          ? 'bg-[#F577A8] text-zinc-950 border-[#F577A8]'
                          : 'bg-zinc-900 text-zinc-400 hover:text-white border-zinc-800 hover:border-zinc-700'
                      }`}
                    >
                      16:9 · Video 1 (Roofs)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectProject('kdp-split-estates-vacant')}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        projectId === 'kdp-split-estates-vacant'
                          ? 'bg-[#6AE1B4] text-zinc-950 border-[#6AE1B4]'
                          : 'bg-zinc-900 text-zinc-400 hover:text-white border-zinc-800 hover:border-zinc-700'
                      }`}
                    >
                      16:9 · Video 2 (Estates)
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        kdpWeeklyMusicRef.current?.unlock();
                        setAudioSource((prev) => (prev === 'synth' ? 'muted' : 'synth'));
                        setIsPlaying(true);
                      }}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        audioSource === 'synth'
                          ? 'bg-[#4E3BC9] text-white border-[#6754E6]'
                          : 'bg-zinc-900 text-zinc-200 hover:bg-zinc-800 border-zinc-700'
                      }`}
                    >
                      {audioSource === 'synth'
                        ? projectId === 'kdp-split-roof-exterior-4x5'
                          ? 'Music: Post 3 On'
                          : 'Beat Audio: On'
                        : projectId === 'kdp-split-roof-exterior-4x5'
                        ? 'Play Post 3 Music'
                        : 'Play With Beat Audio'}
                    </button>
                    <span className="text-[11px] font-mono text-zinc-500 whitespace-nowrap">
                      {projectId.endsWith('-4x5')
                        ? '15.00s · 4:5 Portrait (1080×1350) · Krugersdorp Painting'
                        : '15.00s · 16:9 (1280×720) · Krugersdorp Painting'}
                    </span>
                  </div>
                </div>

                {/* 5-Scene Jump Strip */}
                <div className="pt-2.5 border-t border-zinc-800/70 flex flex-wrap items-center gap-1.5">
                  {(projectId === 'kdp-split-roof-exterior' ||
                  projectId === 'kdp-split-roof-exterior-4x5'
                    ? [
                        { label: '01 · Split Opener', t: 0.05, end: 2.7 },
                        { label: '02 · Exterior & Roofs', t: 2.75, end: 5.6 },
                        { label: '03 · Prep & Seal Grid', t: 5.65, end: 8.3 },
                        { label: '04 · 2×2 Service Bento', t: 8.35, end: 11.8 },
                        { label: '05 · Free Quote CTA', t: 11.85, end: 15.0 },
                      ]
                    : [
                        { label: '01 · Estates Opener', t: 0.05, end: 2.8 },
                        { label: '02 · Opposing Conveyor', t: 2.85, end: 5.6 },
                        { label: '03 · Vacant & New Builds', t: 5.65, end: 8.6 },
                        { label: '04 · 5-Panel Gallery', t: 8.65, end: 11.8 },
                        { label: '05 · Book Site Visit', t: 11.85, end: 15.0 },
                      ]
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
                            ? 'bg-zinc-100 text-zinc-950 border-white'
                            : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800 hover:border-zinc-700'
                        }`}
                      >
                        {jump.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {(projectId === 'kdp-trendy-roof-exterior' ||
              projectId === 'kdp-trendy-estates-vacant' ||
              projectId === 'kdp-trendy-roof-exterior-4x5' ||
              projectId === 'kdp-trendy-estates-vacant-4x5') && (
              <div className="bg-[#0B0B12] border border-zinc-800/80 rounded-xl px-4 py-3 flex flex-col gap-3">
                {/* 4-Way Format & Part Switcher (16:9 Landscape + Native 4:5 Vertical) */}
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleSelectProject('kdp-trendy-roof-exterior')}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        projectId === 'kdp-trendy-roof-exterior'
                          ? 'bg-[#FF4F9A] text-white border-[#FF4F9A]'
                          : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800 hover:border-zinc-700'
                      }`}
                    >
                      16:9 · Video 1 (Roofs)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectProject('kdp-trendy-estates-vacant')}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        projectId === 'kdp-trendy-estates-vacant'
                          ? 'bg-[#38BDF8] text-zinc-950 border-[#38BDF8]'
                          : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800 hover:border-zinc-700'
                      }`}
                    >
                      16:9 · Video 2 (Estates)
                    </button>
                    <span className="text-zinc-700 px-0.5 select-none">|</span>
                    <button
                      type="button"
                      onClick={() => handleSelectProject('kdp-trendy-roof-exterior-4x5')}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        projectId === 'kdp-trendy-roof-exterior-4x5'
                          ? 'bg-[#FF4F9A] text-white border-[#FF4F9A]'
                          : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800 hover:border-zinc-700'
                      }`}
                    >
                      4:5 Vertical · Video 1 (Roofs)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectProject('kdp-trendy-estates-vacant-4x5')}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        projectId === 'kdp-trendy-estates-vacant-4x5'
                          ? 'bg-[#38BDF8] text-zinc-950 border-[#38BDF8]'
                          : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800 hover:border-zinc-700'
                      }`}
                    >
                      4:5 Vertical · Video 2 (Estates)
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        kdpTrendySoundRef.current?.unlock();
                        setAudioSource((prev) => (prev === 'synth' ? 'muted' : 'synth'));
                        setIsPlaying(true);
                      }}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        audioSource === 'synth'
                          ? 'bg-[#287BFF] text-white border-[#4F94FF]'
                          : 'bg-zinc-900 text-zinc-200 hover:bg-zinc-800 border-zinc-700'
                      }`}
                    >
                      {audioSource === 'synth' ? '126 BPM Beat: On' : 'Play With Beat Audio'}
                    </button>
                    <span className="text-[11px] font-mono text-zinc-500 whitespace-nowrap">
                      {projectId.endsWith('-4x5')
                        ? '18.00s · 4:5 Portrait (1080×1350) · Krugersdorp Painting'
                        : '18.00s · 16:9 (1280×720) · Krugersdorp Painting'}
                    </span>
                  </div>
                </div>

                {/* 5-Scene Jump Strip */}
                <div className="pt-2.5 border-t border-zinc-800/70 flex flex-wrap items-center gap-1.5">
                  {(projectId === 'kdp-trendy-roof-exterior' ||
                  projectId === 'kdp-trendy-roof-exterior-4x5'
                    ? [
                        { label: '01 · Mosaic Fly-In', t: 0.05, end: 2.8 },
                        { label: '02 · Cross-Slit Roofs', t: 2.85, end: 6.4 },
                        { label: '03 · Frame & Kaleidoscope', t: 6.45, end: 10.6 },
                        { label: '04 · Rosettes & Ribbons', t: 10.65, end: 14.4 },
                        { label: '05 · RGB Flash & Outro', t: 14.45, end: 18.0 },
                      ]
                    : [
                        { label: '01 · Quad & 3-Band Wipe', t: 0.05, end: 3.8 },
                        { label: '02 · Whip-Pan Estates', t: 3.85, end: 7.4 },
                        { label: '03 · Vacant Units Wall', t: 7.45, end: 10.8 },
                        { label: '04 · Void Box Punch-In', t: 10.85, end: 14.4 },
                        { label: '05 · RGB Flash & Outro', t: 14.45, end: 18.0 },
                      ]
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
                            ? 'bg-zinc-100 text-zinc-950 border-white'
                            : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800 hover:border-zinc-700'
                        }`}
                      >
                        {jump.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {(projectId === 'kdp-mmg-dark-16x9' ||
              projectId === 'kdp-mmg-circles-16x9' ||
              projectId === 'kdp-mmg-light-16x9' ||
              projectId === 'kdp-mmg-dark-4x5' ||
              projectId === 'kdp-mmg-circles-4x5' ||
              projectId === 'kdp-mmg-light-4x5') &&
              (() => {
                const is4x5 = projectId.endsWith('-4x5');
                const activeClip: 'dark' | 'circles' | 'light' = projectId.includes('circles')
                  ? 'circles'
                  : projectId.includes('light')
                  ? 'light'
                  : 'dark';
                const targetFor = (clip: 'dark' | 'circles' | 'light', vertical: boolean): ProjectId =>
                  `kdp-mmg-${clip}-${vertical ? '4x5' : '16x9'}` as ProjectId;
                const jumps =
                  activeClip === 'dark'
                    ? [
                        { label: '01 · Dark Bento Opener', t: 0.05, end: 4.4 },
                        { label: '02 · Roof & Acid-Lime', t: 4.45, end: 8.8 },
                        { label: '03 · Zero Shortcuts', t: 8.85, end: 12.8 },
                        { label: '04 · 3-Col Color Reveal', t: 12.85, end: 17.0 },
                        { label: '05 · Free Site Quotes', t: 17.05, end: 21.0 },
                      ]
                    : activeClip === 'circles'
                    ? [
                        { label: '01 · Eclipse Arc Title', t: 0.05, end: 4.0 },
                        { label: '02 · 9-Portal Estates', t: 4.05, end: 8.0 },
                        { label: '03 · Managed by Rico', t: 8.05, end: 12.0 },
                        { label: '04 · West Rand Suburbs', t: 12.05, end: 16.0 },
                        { label: '05 · 3-Circle Carousel', t: 16.05, end: 20.0 },
                      ]
                    : [
                        { label: '01 · White Bento Split', t: 0.05, end: 3.9 },
                        { label: '02 · Vacant Units Only', t: 3.95, end: 7.8 },
                        { label: '03 · New Builds', t: 7.85, end: 11.7 },
                        { label: '04 · Move-In Ready', t: 11.75, end: 15.6 },
                        { label: '05 · 5-Panel Quote CTA', t: 15.65, end: 19.5 },
                      ];

                return (
                  <div className="bg-[#0A0A0D] border border-zinc-800/80 rounded-xl px-4 py-3 flex flex-col gap-3">
                    {/* 3-Clip + 16:9 / 4:5 Ratio Switcher */}
                    <div className="flex flex-wrap items-center justify-between gap-2.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleSelectProject(targetFor('dark', is4x5))}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            activeClip === 'dark'
                              ? 'bg-[#D2FF00] text-zinc-950 border-[#D2FF00]'
                              : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800 hover:border-zinc-700'
                          }`}
                        >
                          Clip 1 · Dark Bento (21s)
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSelectProject(targetFor('circles', is4x5))}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            activeClip === 'circles'
                              ? 'bg-[#D2FF00] text-zinc-950 border-[#D2FF00]'
                              : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800 hover:border-zinc-700'
                          }`}
                        >
                          Clip 2 · Circle Orbitals (20s)
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSelectProject(targetFor('light', is4x5))}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            activeClip === 'light'
                              ? 'bg-[#D2FF00] text-zinc-950 border-[#D2FF00]'
                              : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800 hover:border-zinc-700'
                          }`}
                        >
                          Clip 3 · Light Bento (19.5s)
                        </button>
                        <span className="text-zinc-700 px-0.5 select-none">|</span>
                        <button
                          type="button"
                          onClick={() => handleSelectProject(targetFor(activeClip, false))}
                          className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            !is4x5
                              ? 'bg-white text-zinc-950 border-white'
                              : 'bg-zinc-900 text-zinc-400 hover:text-white border-zinc-800 hover:border-zinc-700'
                          }`}
                        >
                          16:9 Landscape
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSelectProject(targetFor(activeClip, true))}
                          className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            is4x5
                              ? 'bg-white text-zinc-950 border-white'
                              : 'bg-zinc-900 text-zinc-400 hover:text-white border-zinc-800 hover:border-zinc-700'
                          }`}
                        >
                          4:5 Vertical
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            kdpMmgSoundRef.current?.unlock();
                            setAudioSource((prev) => (prev === 'synth' ? 'muted' : 'synth'));
                            setIsPlaying(true);
                          }}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            audioSource === 'synth'
                              ? 'bg-[#D2FF00] text-zinc-950 border-[#D2FF00]'
                              : 'bg-zinc-900 text-zinc-200 hover:bg-zinc-800 border-zinc-700'
                          }`}
                        >
                          {audioSource === 'synth' ? 'Beat Audio: On' : 'Play With Beat Audio'}
                        </button>
                        <span className="text-[11px] font-mono text-zinc-500 whitespace-nowrap">
                          {project.duration.toFixed(1)}s ·{' '}
                          {is4x5 ? '4:5 Portrait (1080×1350)' : '16:9 (1280×720)'} · Krugersdorp Painting
                        </span>
                      </div>
                    </div>

                    {/* 5-Scene Jump Strip */}
                    <div className="pt-2.5 border-t border-zinc-800/70 flex flex-wrap items-center gap-1.5">
                      {jumps.map((jump) => {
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
                                ? 'bg-zinc-100 text-zinc-950 border-white'
                                : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800 hover:border-zinc-700'
                            }`}
                          >
                            {jump.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

            {(projectId === 'kdp-tnf-thermo-9x16' ||
              projectId === 'kdp-tnf-nuptse-9x16' ||
              projectId === 'kdp-tnf-thermo-4x5' ||
              projectId === 'kdp-tnf-nuptse-4x5') &&
              (() => {
                const is4x5 = projectId.endsWith('-4x5');
                const activeClip: 'thermo' | 'nuptse' = projectId.includes('nuptse')
                  ? 'nuptse'
                  : 'thermo';
                const targetFor = (clip: 'thermo' | 'nuptse', vertical4x5: boolean): ProjectId =>
                  `kdp-tnf-${clip}-${vertical4x5 ? '4x5' : '9x16'}` as ProjectId;
                const jumps =
                  activeClip === 'thermo'
                    ? [
                        { label: '01 · Split + EXTERIOR.', t: 0.05, end: 2.94 },
                        { label: '02 · Strips + WATERPROOF.', t: 2.96, end: 5.94 },
                        { label: '03 · Full-Bleed Strobe', t: 5.96, end: 10.71 },
                        { label: '04 · FLAWLESS. + 4-Tile', t: 10.73, end: 12.75 },
                        { label: '05 · Dual-Col Outro', t: 12.77, end: 15.0 },
                      ]
                    : [
                        { label: '01 · Pillar + ROOFING.', t: 0.05, end: 2.77 },
                        { label: '02 · 3-Row IBR + ESTATES.', t: 2.79, end: 4.87 },
                        { label: '03 · Cobalt Flanks', t: 4.89, end: 7.51 },
                        { label: '04 · Roof Macro + FOREVER.', t: 7.53, end: 10.88 },
                        { label: '05 · 2-Tile + Outro', t: 10.90, end: 15.0 },
                      ];

                return (
                  <div className="bg-[#0A0A0D] border border-zinc-800/80 rounded-xl px-4 py-3 flex flex-col gap-3">
                    {/* 2-Video + 9:16 / 4:5 Ratio Switcher */}
                    <div className="flex flex-wrap items-center justify-between gap-2.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleSelectProject(targetFor('thermo', is4x5))}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            activeClip === 'thermo'
                              ? 'bg-white text-zinc-950 border-white'
                              : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800 hover:border-zinc-700'
                          }`}
                        >
                          Video 1 · Split-Pulse (15s)
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSelectProject(targetFor('nuptse', is4x5))}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            activeClip === 'nuptse'
                              ? 'bg-[#1546B5] text-white border-[#2563EB]'
                              : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800 hover:border-zinc-700'
                          }`}
                        >
                          Video 2 · Cobalt Pillar (15s)
                        </button>
                        <span className="text-zinc-700 px-0.5 select-none">|</span>
                        <button
                          type="button"
                          onClick={() => handleSelectProject(targetFor(activeClip, false))}
                          className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            !is4x5
                              ? 'bg-white text-zinc-950 border-white'
                              : 'bg-zinc-900 text-zinc-400 hover:text-white border-zinc-800 hover:border-zinc-700'
                          }`}
                        >
                          9:16 Vertical (Reels)
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSelectProject(targetFor(activeClip, true))}
                          className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            is4x5
                              ? 'bg-white text-zinc-950 border-white'
                              : 'bg-zinc-900 text-zinc-400 hover:text-white border-zinc-800 hover:border-zinc-700'
                          }`}
                        >
                          4:5 Vertical (Feed)
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            kdpTnfSoundRef.current?.unlock();
                            setAudioSource((prev) => (prev === 'synth' ? 'muted' : 'synth'));
                            setIsPlaying(true);
                          }}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            audioSource === 'synth'
                              ? 'bg-[#1546B5] text-white border-[#2563EB]'
                              : 'bg-zinc-900 text-zinc-200 hover:bg-zinc-800 border-zinc-700'
                          }`}
                        >
                          {audioSource === 'synth' ? 'Beat Audio: On' : 'Play With Beat Audio'}
                        </button>
                        <span className="text-[11px] font-mono text-zinc-500 whitespace-nowrap">
                          {project.duration.toFixed(1)}s ·{' '}
                          {is4x5 ? '4:5 Portrait (1080×1350)' : '9:16 Vertical (720×1280)'} · Krugersdorp Painting
                        </span>
                      </div>
                    </div>

                    {/* 5-Scene Jump Strip */}
                    <div className="pt-2.5 border-t border-zinc-800/70 flex flex-wrap items-center gap-1.5">
                      {jumps.map((jump) => {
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
                                ? 'bg-zinc-100 text-zinc-950 border-white'
                                : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800 hover:border-zinc-700'
                            }`}
                          >
                            {jump.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

            {(projectId === 'kdp-cardflip-9x16' || projectId === 'kdp-cardflip-4x5') &&
              (() => {
                const is4x5 = projectId === 'kdp-cardflip-4x5';
                const cardJumps = [
                  { label: '01 · Exterior Painting', t: 0.35, end: 2.5 },
                  { label: '02 · Roof Coating', t: 2.85, end: 5.0 },
                  { label: '03 · Estates & Complexes', t: 5.35, end: 7.5 },
                  { label: '04 · Vacant & New Builds', t: 7.85, end: 10.0 },
                  { label: '05 · Krugersdorp Painting', t: 10.35, end: 12.5 },
                ];
                return (
                  <div className="bg-[#0A0A0D] border border-zinc-800/80 rounded-xl px-4 py-3 flex flex-col gap-3">
                    <div className="flex flex-wrap items-center justify-between gap-2.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleSelectProject('kdp-cardflip-9x16')}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            !is4x5
                              ? 'bg-[#F5F3EC] text-[#0E1A15] border-[#F5F3EC]'
                              : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800 hover:border-zinc-700'
                          }`}
                        >
                          9:16 Vertical (Reels / TikTok)
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSelectProject('kdp-cardflip-4x5')}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            is4x5
                              ? 'bg-[#F5F3EC] text-[#0E1A15] border-[#F5F3EC]'
                              : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800 hover:border-zinc-700'
                          }`}
                        >
                          4:5 Vertical (Feed · Zero Crop)
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            kdpCardFlipSoundRef.current?.unlock();
                            setAudioSource((prev) => (prev === 'synth' ? 'muted' : 'synth'));
                            setIsPlaying(true);
                          }}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            audioSource === 'synth'
                              ? 'bg-[#F5F3EC] text-[#0E1A15] border-[#F5F3EC]'
                              : 'bg-zinc-900 text-zinc-200 hover:bg-zinc-800 border-zinc-700'
                          }`}
                        >
                          {audioSource === 'synth' ? 'Audio: On' : 'Play With Audio'}
                        </button>
                        <span className="text-[11px] font-mono text-zinc-500 whitespace-nowrap">
                          12.5s Loop · {is4x5 ? '4:5 Portrait (1080×1350)' : '9:16 Vertical (720×1280)'} · Krugersdorp Painting
                        </span>
                      </div>
                    </div>

                    <div className="pt-2.5 border-t border-zinc-800/70 flex flex-wrap items-center gap-1.5">
                      {cardJumps.map((jump) => {
                        const active = currentTime >= jump.t - 0.35 && currentTime < jump.end;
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
                                ? 'bg-[#F5F3EC] text-[#0E1A15] border-[#F5F3EC]'
                                : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800 hover:border-zinc-700'
                            }`}
                          >
                            {jump.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

            {(projectId === 'kdp-stack-9x16' || projectId === 'kdp-stack-4x5') &&
              (() => {
                const is4x5 = projectId === 'kdp-stack-4x5';
                const cardJumps = [
                  { label: '01 · Duplex Facade Split', t: 0.15, start: 0.0, end: 1.5 },
                  { label: '02 · Masked Window Roll', t: 1.65, start: 1.5, end: 3.0 },
                  { label: '03 · Zero Shortcuts', t: 3.15, start: 3.0, end: 4.5 },
                  { label: '04 · Roof Airless Spray', t: 4.65, start: 4.5, end: 6.0 },
                  { label: '05 · Rising Damp Slurry', t: 6.15, start: 6.0, end: 7.5 },
                  { label: '06 · Horizontal Cornice', t: 7.65, start: 7.5, end: 9.0 },
                  { label: '07 · Meranti With-Grain', t: 9.15, start: 9.0, end: 10.5 },
                  { label: '08 · Built To Last · 076 471 9933', t: 10.65, start: 10.5, end: 12.0 },
                ];
                return (
                  <div className="bg-[#0A0A0D] border border-zinc-800/80 rounded-xl px-4 py-3 flex flex-col gap-3">
                    <div className="flex flex-wrap items-center justify-between gap-2.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleSelectProject('kdp-stack-9x16')}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            !is4x5
                              ? 'bg-[#EDEDED] text-[#111111] border-[#EDEDED]'
                              : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800 hover:border-zinc-700'
                          }`}
                        >
                          9:16 Vertical (Reels / TikTok)
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSelectProject('kdp-stack-4x5')}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            is4x5
                              ? 'bg-[#EDEDED] text-[#111111] border-[#EDEDED]'
                              : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800 hover:border-zinc-700'
                          }`}
                        >
                          4:5 Vertical (Feed · Zero Crop)
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            kdpStackSoundRef.current?.unlock();
                            kdpWeeklyMusicRef.current?.unlock();
                            setAudioSource((prev) => (prev === 'synth' ? 'muted' : 'synth'));
                            setIsPlaying(true);
                          }}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            audioSource === 'synth'
                              ? 'bg-[#EDEDED] text-[#111111] border-[#EDEDED]'
                              : 'bg-zinc-900 text-zinc-200 hover:bg-zinc-800 border-zinc-700'
                          }`}
                        >
                          {audioSource === 'synth'
                            ? is4x5
                              ? 'Music: Post 1 On'
                              : 'Audio: On'
                            : is4x5
                            ? 'Play Post 1 Music'
                            : 'Play With Audio'}
                        </button>
                        <span className="text-[11px] font-mono text-zinc-500 whitespace-nowrap">
                          12.0s Loop · {is4x5 ? '4:5 Portrait (1080×1350)' : '9:16 Vertical (720×1280)'} · 6 Exclusive Photos
                        </span>
                      </div>
                    </div>

                    <div className="pt-2.5 border-t border-zinc-800/70 flex flex-wrap items-center gap-1.5">
                      {cardJumps.map((jump) => {
                        const active = currentTime >= jump.start && currentTime < jump.end;
                        return (
                          <button
                            key={jump.label}
                            type="button"
                            onClick={() => {
                              seekTo(jump.t);
                              setIsPlaying(true);
                            }}
                            className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              active
                                ? 'bg-[#EDEDED] text-[#111111] border-[#EDEDED]'
                                : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800 hover:border-zinc-700'
                            }`}
                          >
                            {jump.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

            {(projectId === 'kdp-dynamic-9x16' || projectId === 'kdp-dynamic-4x5') &&
              (() => {
                const is4x5 = projectId === 'kdp-dynamic-4x5';
                const sceneJumps = [
                  { label: '01 · Roofing Zoom-Out', t: 1.25, start: 0.0, end: 1.95 },
                  { label: '02 · Exterior Echo', t: 3.15, start: 1.95, end: 4.55 },
                  { label: '03 · Wall Prep Whip', t: 5.2, start: 4.55, end: 6.2 },
                  { label: '04 · Estates Collage', t: 6.65, start: 6.2, end: 9.15 },
                  { label: '05 · Sealing Echo Trail', t: 11.45, start: 9.15, end: 13.85 },
                  { label: '06 · Filmstrip + Hollow', t: 15.6, start: 13.85, end: 17.65 },
                  { label: '07 · White Knockout', t: 18.6, start: 17.65, end: 19.85 },
                  { label: '08 · Painting Punch', t: 20.15, start: 19.85, end: 20.65 },
                  { label: '09 · Brand Lockup', t: 21.3, start: 20.65, end: 22.0 },
                ];
                return (
                  <div className="bg-[#0A0A12] border border-indigo-950/80 rounded-xl px-4 py-3 flex flex-col gap-3">
                    <div className="flex flex-wrap items-center justify-between gap-2.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleSelectProject('kdp-dynamic-9x16')}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            !is4x5
                              ? 'bg-white text-[#001446] border-white'
                              : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800 hover:border-zinc-700'
                          }`}
                        >
                          9:16 Vertical (Reels / TikTok)
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSelectProject('kdp-dynamic-4x5')}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            is4x5
                              ? 'bg-white text-[#001446] border-white'
                              : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800 hover:border-zinc-700'
                          }`}
                        >
                          4:5 Vertical (Feed · Zero Crop)
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            kdpDynamicSoundRef.current?.unlock();
                            kdpWeeklyMusicRef.current?.unlock();
                            setAudioSource((prev) => (prev === 'synth' ? 'muted' : 'synth'));
                            setIsPlaying(true);
                          }}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            audioSource === 'synth'
                              ? 'bg-white text-[#001446] border-white'
                              : 'bg-zinc-900 text-zinc-200 hover:bg-zinc-800 border-zinc-700'
                          }`}
                        >
                          {audioSource === 'synth'
                            ? is4x5
                              ? 'Music: Post 2 On'
                              : 'Audio: On'
                            : is4x5
                            ? 'Play Post 2 Music'
                            : 'Play With Audio'}
                        </button>
                        <span className="text-[11px] font-mono text-zinc-500 whitespace-nowrap">
                          22.0s Kinetic Opener · {is4x5 ? '4:5 Portrait (1080×1350)' : '9:16 Vertical (720×1280)'} · 6 Exclusive Photos
                        </span>
                      </div>
                    </div>

                    <div className="pt-2.5 border-t border-zinc-800/70 flex flex-wrap items-center gap-1.5">
                      {sceneJumps.map((jump) => {
                        const active = currentTime >= jump.start && currentTime < jump.end;
                        return (
                          <button
                            key={jump.label}
                            type="button"
                            onClick={() => {
                              seekTo(jump.t);
                              setIsPlaying(true);
                            }}
                            className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              active
                                ? 'bg-white text-[#001446] border-white'
                                : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800 hover:border-zinc-700'
                            }`}
                          >
                            {jump.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

            {(projectId === 'aor-radius-arms-9x16' || projectId === 'aor-radius-arms-4x5') &&
              (() => {
                const is4x5 = projectId === 'aor-radius-arms-4x5';
                const sceneJumps = [
                  { label: '01 · 5-Arm Drop-In', t: 0.95, start: 0.0, end: 1.6 },
                  { label: '02 · Zero-G Trio', t: 2.75, start: 1.6, end: 3.55 },
                  { label: '03 · Whip-Pan', t: 4.18, start: 3.55, end: 4.77 },
                  { label: '04 · Any-Colour Swap', t: 5.22, start: 4.77, end: 5.85 },
                  { label: '05 · Lineup Snap', t: 6.75, start: 5.85, end: 7.57 },
                  { label: '06 · Hero Rise', t: 8.45, start: 7.57, end: 9.27 },
                  { label: '07 · Pigment Splash', t: 9.85, start: 9.27, end: 11.0 },
                ];
                return (
                  <div className="bg-[#0C0F0D] border border-emerald-950/80 rounded-xl px-4 py-3 flex flex-col gap-3">
                    <div className="flex flex-wrap items-center justify-between gap-2.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleSelectProject('aor-radius-arms-9x16')}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            !is4x5
                              ? 'bg-[#69CF17] text-black border-[#69CF17]'
                              : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800 hover:border-zinc-700'
                          }`}
                        >
                          9:16 Vertical (Reels / TikTok)
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSelectProject('aor-radius-arms-4x5')}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            is4x5
                              ? 'bg-[#69CF17] text-black border-[#69CF17]'
                              : 'bg-zinc-900 text-zinc-300 hover:text-white border-zinc-800 hover:border-zinc-700'
                          }`}
                        >
                          4:5 Vertical (Feed · Zero Crop)
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            aorRadiusArmsSoundRef.current?.unlock();
                            setAudioSource((prev) => (prev === 'synth' ? 'muted' : 'synth'));
                            setIsPlaying(true);
                          }}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            audioSource === 'synth'
                              ? 'bg-[#69CF17] text-black border-[#69CF17]'
                              : 'bg-zinc-900 text-zinc-200 hover:bg-zinc-800 border-zinc-700'
                          }`}
                        >
                          {audioSource === 'synth' ? 'Audio: On' : 'Play With Audio'}
                        </button>
                        <span className="text-[11px] font-mono text-zinc-400 whitespace-nowrap">
                          11.0s True 3D WebGL · {is4x5 ? '4:5 Portrait (1080×1350)' : '9:16 Vertical (720×1280)'}
                        </span>
                      </div>
                    </div>

                    {/* Live 3D Camera Angle & "Any Colour You Want" Swatch Strip */}
                    <div className="pt-2.5 border-t border-zinc-800/70 flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-semibold text-zinc-400 mr-1">
                        3D View:
                      </span>
                      {(
                        [
                          ['commercial', 'Commercial Cut'],
                          ['turntable', '360° Turntable'],
                          ['axle-macro', 'Axle Eyes'],
                          ['badge-macro', 'Badge Macro'],
                        ] as const
                      ).map(([mode, label]) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => handleChangeAorRadiusArmsCopy({ cameraMode: mode })}
                          className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg border transition-colors cursor-pointer ${
                            aorRadiusArmsCopy.cameraMode === mode
                              ? 'bg-white text-black border-white'
                              : 'bg-zinc-900/80 border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-600'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>

                    <div className="pt-2.5 border-t border-zinc-800/70 flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-semibold text-zinc-400 mr-1">
                        Hero Colour:
                      </span>
                      {AOR_COLOUR_PRESETS.map((preset) => {
                        const active = aorRadiusArmsCopy.heroColourId === preset.id;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() =>
                              handleChangeAorRadiusArmsCopy({ heroColourId: preset.id })
                            }
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold rounded-lg border transition-all cursor-pointer ${
                              active
                                ? 'bg-zinc-800 border-white text-white'
                                : 'bg-zinc-900/80 border-zinc-800 text-zinc-400 hover:text-zinc-100 hover:border-zinc-600'
                            }`}
                          >
                            <span
                              className="w-2.5 h-2.5 rounded-full border border-white/30"
                              style={{ backgroundColor: preset.hex }}
                            />
                            {preset.label}
                          </button>
                        );
                      })}
                      <label className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold rounded-lg border border-zinc-700 bg-zinc-900 text-zinc-200 hover:border-white cursor-pointer">
                        <input
                          type="color"
                          value={aorRadiusArmsCopy.customHex}
                          onChange={(e) =>
                            handleChangeAorRadiusArmsCopy({
                              heroColourId: 'custom',
                              customHex: e.target.value,
                            })
                          }
                          className="w-4 h-4 rounded bg-transparent border-0 cursor-pointer p-0"
                        />
                        Any Colour
                      </label>
                    </div>

                    <div className="pt-2.5 border-t border-zinc-800/70 flex flex-wrap items-center gap-1.5">
                      {sceneJumps.map((jump) => {
                        const active =
                          aorRadiusArmsCopy.cameraMode === 'commercial' &&
                          currentTime >= jump.start &&
                          currentTime < jump.end;
                        return (
                          <button
                            key={jump.label}
                            type="button"
                            onClick={() => {
                              handleChangeAorRadiusArmsCopy({ cameraMode: 'commercial' });
                              seekTo(jump.t);
                              setIsPlaying(true);
                            }}
                            className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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
                  </div>
                );
              })()}

            {projectId === 'kdp-logo-sable' && (
              <div className="mb-3 px-3 py-2.5 rounded-lg bg-[#09090D] border border-zinc-800/80 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  {/* Endcard Layout Switcher */}
                  <div className="inline-flex items-center p-0.5 rounded-md bg-zinc-950 border border-zinc-800">
                    {KDP_LOGO_ENDCARD_STYLES.map((st) => {
                      const active = kdpLogoSableCopy.endcardStyle === st.id;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => handleChangeKdpLogoSableCopy({ endcardStyle: st.id })}
                          className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors cursor-pointer ${
                            active
                              ? 'bg-zinc-100 text-zinc-950'
                              : 'text-zinc-400 hover:text-zinc-200'
                          }`}
                        >
                          {st.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Minimal toggles */}
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleToggleKdpLogoSableLayer('brandWordmark')}
                      className={`px-2.5 py-1 text-[11px] font-medium rounded border transition-colors cursor-pointer ${
                        kdpLogoSableLayers.brandWordmark
                          ? 'bg-zinc-800 text-white border-zinc-600'
                          : 'bg-zinc-950 text-zinc-500 border-zinc-800 hover:text-zinc-300'
                      }`}
                    >
                      Wordmark
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleKdpLogoSableLayer('rollerAccentTint')}
                      className={`px-2.5 py-1 text-[11px] font-medium rounded border transition-colors cursor-pointer ${
                        kdpLogoSableLayers.rollerAccentTint
                          ? 'bg-zinc-800 text-white border-zinc-600'
                          : 'bg-zinc-950 text-zinc-500 border-zinc-800 hover:text-zinc-300'
                      }`}
                    >
                      2-Tone Roller
                    </button>
                  </div>
                </div>

                {/* Clean Swatch Palette Row */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-zinc-900">
                  {KDP_LOGO_THEMES.map((theme) => {
                    const active = kdpLogoSableCopy.themeId === theme.id;
                    return (
                      <button
                        key={theme.id}
                        type="button"
                        onClick={() =>
                          handleChangeKdpLogoSableCopy({
                            themeId: theme.id,
                            customLightBg: theme.lightBg,
                            customDarkBg: theme.darkBg,
                            customLightLogo: theme.lightStageLogo,
                            customDarkLogo: theme.darkStageLogo,
                            customRollerAccent: theme.rollerAccent,
                          })
                        }
                        className={`inline-flex items-center gap-1.5 px-2 py-1 rounded text-[11px] font-medium border transition-colors cursor-pointer ${
                          active
                            ? 'bg-zinc-100 text-zinc-950 border-zinc-100'
                            : 'bg-zinc-950 text-zinc-400 border-zinc-800/90 hover:border-zinc-600 hover:text-zinc-200'
                        }`}
                      >
                        <span
                          className="w-2 h-2 rounded-xs border border-black/30"
                          style={{ backgroundColor: theme.rollerAccent }}
                        />
                        {theme.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {projectId === 'alberton-battery-mart' && (
              <div className="mb-3 px-3 py-2.5 rounded-lg bg-[#09090D] border border-zinc-800/80 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        albertonBatterySoundRef.current?.unlock();
                        if (audioSource === 'synth') {
                          setAudioSource('muted');
                        } else {
                          setAudioSource('synth');
                          setIsPlaying(true);
                        }
                      }}
                      className={`px-2.5 py-1 text-[11px] font-medium rounded border transition-colors cursor-pointer ${
                        audioSource === 'synth'
                          ? 'bg-blue-600 text-white border-blue-500'
                          : 'bg-zinc-900 text-zinc-200 border-zinc-700 hover:border-zinc-500'
                      }`}
                    >
                      {audioSource === 'synth'
                        ? 'Minimalistic 110 BPM: On'
                        : 'Play With Soundtrack (110 BPM)'}
                    </button>
                  </div>

                  <div className="inline-flex items-center p-0.5 rounded-md bg-zinc-950 border border-zinc-800">
                    {(['4:5', '9:16', '16:9'] as AspectMode[]).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setAspectMode(mode)}
                        className={`px-2 py-0.5 text-[11px] font-medium rounded transition-colors cursor-pointer ${
                          aspectMode === mode
                            ? 'bg-zinc-100 text-zinc-950'
                            : 'text-zinc-400 hover:text-zinc-200'
                        }`}
                      >
                        {mode === '4:5'
                          ? '4:5 Feed (Native)'
                          : mode === '9:16'
                          ? '9:16 Reels'
                          : '16:9 Wide'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-zinc-900">
                  {[
                    { label: '01 · Squircle Tap', t: 2.05 },
                    { label: '02 · Bakkie & Radar', t: 4.15 },
                    { label: '03 · 14° Tilt + Bubble', t: 5.65 },
                    { label: '04 · Delivered', t: 7.75 },
                    { label: '05 · Fitted On Spot', t: 9.05 },
                    { label: '06 · Tested', t: 10.3 },
                    { label: '07 · Black Endcard', t: 12.85 },
                  ].map((scene) => (
                    <button
                      key={scene.label}
                      type="button"
                      onClick={() => {
                        seekTo(scene.t);
                        setIsPlaying(false);
                      }}
                      className="px-2 py-1 text-[10px] font-mono rounded bg-zinc-950 text-zinc-400 border border-zinc-800 hover:text-zinc-100 hover:border-zinc-600 transition-colors cursor-pointer"
                    >
                      {scene.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {projectId === 'alberton-powerplus-ui' && (
              <div className="mb-3 px-3 py-2.5 rounded-lg bg-[#09090D] border border-zinc-800/80 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        albertonPowerPlusSoundRef.current?.unlock();
                        if (audioSource === 'synth') {
                          setAudioSource('muted');
                        } else {
                          setAudioSource('synth');
                          setIsPlaying(true);
                        }
                      }}
                      className={`px-2.5 py-1 text-[11px] font-medium rounded border transition-colors cursor-pointer ${
                        audioSource === 'synth'
                          ? 'bg-red-600 text-white border-red-500'
                          : 'bg-zinc-900 text-zinc-200 border-zinc-700 hover:border-zinc-500'
                      }`}
                    >
                      {audioSource === 'synth'
                        ? '116 BPM Score + SFX: On'
                        : 'Play With Audio (116 BPM)'}
                    </button>
                  </div>

                  <div className="inline-flex items-center p-0.5 rounded-md bg-zinc-950 border border-zinc-800">
                    {(['9:16', '4:5', '16:9'] as AspectMode[]).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setAspectMode(mode)}
                        className={`px-2 py-0.5 text-[11px] font-medium rounded transition-colors cursor-pointer ${
                          aspectMode === mode
                            ? 'bg-zinc-100 text-zinc-950'
                            : 'text-zinc-400 hover:text-zinc-200'
                        }`}
                      >
                        {mode === '9:16'
                          ? '9:16 Reels (Native)'
                          : mode === '4:5'
                          ? '4:5 Feed'
                          : '16:9 Wide'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-zinc-900">
                  {[
                    { label: '01 · Hook', t: 0.75 },
                    { label: '02 · Power Plus 652 Card', t: 3.35 },
                    { label: '03 · 680 CCA Ring', t: 6.9 },
                    { label: '04 · Midtronics Bar', t: 8.85 },
                    { label: '05 · 3-Ring Pullback', t: 13.5 },
                    { label: '06 · Alberton Map', t: 15.65 },
                    { label: '07 · 3D Glass Call', t: 17.85 },
                    { label: '08 · Finale Pill', t: 20.4 },
                  ].map((scene) => (
                    <button
                      key={scene.label}
                      type="button"
                      onClick={() => {
                        seekTo(scene.t);
                        setIsPlaying(false);
                      }}
                      className="px-2 py-1 text-[10px] font-mono rounded bg-zinc-950 text-zinc-400 border border-zinc-800 hover:text-zinc-100 hover:border-zinc-600 transition-colors cursor-pointer"
                    >
                      {scene.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {projectId === 'as-brokers-risk-ad' && (
              <div className="mb-3 px-3 py-2.5 rounded-lg bg-[#09090D] border border-zinc-800/80 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        asBrokersSoundRef.current?.unlock();
                        if (audioSource === 'synth') {
                          setAudioSource('muted');
                        } else {
                          setAudioSource('synth');
                          setIsPlaying(true);
                        }
                      }}
                      className={`px-2.5 py-1 text-[11px] font-medium rounded border transition-colors cursor-pointer ${
                        audioSource === 'synth'
                          ? 'bg-teal-600 text-white border-teal-500'
                          : 'bg-zinc-900 text-zinc-200 border-zinc-700 hover:border-zinc-500'
                      }`}
                    >
                      {audioSource === 'synth' ? 'Audio: On' : 'Play With Audio'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveTab((prev) => (prev === 'compare' ? 'recreation' : 'compare'))
                      }
                      className={`px-2.5 py-1 text-[11px] font-medium rounded border transition-colors cursor-pointer ${
                        activeTab === 'compare'
                          ? 'bg-zinc-100 text-zinc-950 border-zinc-100'
                          : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-zinc-200'
                      }`}
                    >
                      {activeTab === 'compare' ? 'Exit Side-by-Side' : 'Side-by-Side vs Reference'}
                    </button>
                  </div>

                  <div className="inline-flex items-center p-0.5 rounded-md bg-zinc-950 border border-zinc-800">
                    {(['9:16', '4:5'] as AspectMode[]).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setAspectMode(mode)}
                        className={`px-2 py-0.5 text-[11px] font-medium rounded transition-colors cursor-pointer ${
                          aspectMode === mode
                            ? 'bg-zinc-100 text-zinc-950'
                            : 'text-zinc-400 hover:text-zinc-200'
                        }`}
                      >
                        {mode === '9:16' ? '9:16 Reels' : '4:5 Feed'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-zinc-900">
                  {[
                    { label: '01 · 3D Phone', t: 1.55 },
                    { label: '02 · Gap Storm', t: 4.18 },
                    { label: '03 · Cyan Slam', t: 7.92 },
                    { label: '04 · Dark Orb', t: 10.45 },
                    { label: '05 · Risk Window', t: 14.35 },
                    { label: '06 · CTA Finale', t: 17.2 },
                  ].map((scene) => (
                    <button
                      key={scene.label}
                      type="button"
                      onClick={() => {
                        seekTo(scene.t);
                        setIsPlaying(true);
                      }}
                      className="px-2 py-1 rounded text-[11px] font-medium bg-zinc-950 text-zinc-300 border border-zinc-800/90 hover:border-teal-600/70 hover:text-white transition-colors cursor-pointer"
                    >
                      {scene.label}
                    </button>
                  ))}
                </div>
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
                      : !customAudioUrl && getKdpWeeklyMusicTrack(projectId)
                      ? getKdpWeeklyMusicTrack(projectId)!.shortName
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
              cokeBottleLayers={cokeBottleLayers}
              onToggleCokeBottleLayer={handleToggleCokeBottleLayer}
              cokeBottleCopy={cokeBottleCopy}
              onChangeCokeBottleCopy={handleChangeCokeBottleCopy}
              cokeNoirLayers={cokeNoirLayers}
              onToggleCokeNoirLayer={handleToggleCokeNoirLayer}
              cokeNoirCopy={cokeNoirCopy}
              onChangeCokeNoirCopy={handleChangeCokeNoirCopy}
              theatreDrosteLayers={theatreDrosteLayers}
              onToggleTheatreDrosteLayer={handleToggleTheatreDrosteLayer}
              theatreDrosteCopy={theatreDrosteCopy}
              onChangeTheatreDrosteCopy={handleChangeTheatreDrosteCopy}
              brutalistOrbLayers={brutalistOrbLayers}
              onToggleBrutalistOrbLayer={handleToggleBrutalistOrbLayer}
              brutalistOrbCopy={brutalistOrbCopy}
              onChangeBrutalistOrbCopy={handleChangeBrutalistOrbCopy}
              zippoFireLayers={zippoFireLayers}
              onToggleZippoFireLayer={handleToggleZippoFireLayer}
              zippoFireCopy={zippoFireCopy}
              onChangeZippoFireCopy={handleChangeZippoFireCopy}
              powerPlusLayers={powerPlusLayers}
              onTogglePowerPlusLayer={handleTogglePowerPlusLayer}
              powerPlusCopy={powerPlusCopy}
              onChangePowerPlusCopy={handleChangePowerPlusCopy}
              mangaBatteryLayers={mangaBatteryLayers}
              onToggleMangaBatteryLayer={handleToggleMangaBatteryLayer}
              mangaBatteryCopy={mangaBatteryCopy}
              onChangeMangaBatteryCopy={handleChangeMangaBatteryCopy}
              tvForestLayers={tvForestLayers}
              onToggleTvForestLayer={handleToggleTvForestLayer}
              tvForestCopy={tvForestCopy}
              onChangeTvForestCopy={handleChangeTvForestCopy}
              borderBustLayers={borderBustLayers}
              onToggleBorderBustLayer={handleToggleBorderBustLayer}
              borderBustCopy={borderBustCopy}
              onChangeBorderBustCopy={handleChangeBorderBustCopy}
              maumelaFreezeLayers={maumelaFreezeLayers}
              onToggleMaumelaFreezeLayer={handleToggleMaumelaFreezeLayer}
              maumelaFreezeCopy={maumelaFreezeCopy}
              onChangeMaumelaFreezeCopy={handleChangeMaumelaFreezeCopy}
              mosselBayLayers={mosselBayLayers}
              onToggleMosselBayLayer={handleToggleMosselBayLayer}
              mosselBayCopy={mosselBayCopy}
              onChangeMosselBayCopy={handleChangeMosselBayCopy}
              pretoriaLayers={pretoriaLayers}
              onTogglePretoriaLayer={handleTogglePretoriaLayer}
              pretoriaCopy={pretoriaCopy}
              onChangePretoriaCopy={handleChangePretoriaCopy}
              kdpSplitPart1Layers={kdpSplitPart1Layers}
              onToggleKdpSplitPart1Layer={handleToggleKdpSplitPart1Layer}
              kdpSplitPart1Copy={kdpSplitPart1Copy}
              onChangeKdpSplitPart1Copy={handleChangeKdpSplitPart1Copy}
              kdpSplitPart2Layers={kdpSplitPart2Layers}
              onToggleKdpSplitPart2Layer={handleToggleKdpSplitPart2Layer}
              kdpSplitPart2Copy={kdpSplitPart2Copy}
              onChangeKdpSplitPart2Copy={handleChangeKdpSplitPart2Copy}
              kdpTrendyPart1Layers={kdpTrendyPart1Layers}
              onToggleKdpTrendyPart1Layer={handleToggleKdpTrendyPart1Layer}
              kdpTrendyPart1Copy={kdpTrendyPart1Copy}
              onChangeKdpTrendyPart1Copy={handleChangeKdpTrendyPart1Copy}
              kdpTrendyPart2Layers={kdpTrendyPart2Layers}
              onToggleKdpTrendyPart2Layer={handleToggleKdpTrendyPart2Layer}
              kdpTrendyPart2Copy={kdpTrendyPart2Copy}
              onChangeKdpTrendyPart2Copy={handleChangeKdpTrendyPart2Copy}
              kdpMmgDarkLayers={kdpMmgDarkLayers}
              onToggleKdpMmgDarkLayer={handleToggleKdpMmgDarkLayer}
              kdpMmgDarkCopy={kdpMmgDarkCopy}
              onChangeKdpMmgDarkCopy={handleChangeKdpMmgDarkCopy}
              kdpMmgCirclesLayers={kdpMmgCirclesLayers}
              onToggleKdpMmgCirclesLayer={handleToggleKdpMmgCirclesLayer}
              kdpMmgCirclesCopy={kdpMmgCirclesCopy}
              onChangeKdpMmgCirclesCopy={handleChangeKdpMmgCirclesCopy}
              kdpMmgLightLayers={kdpMmgLightLayers}
              onToggleKdpMmgLightLayer={handleToggleKdpMmgLightLayer}
              kdpMmgLightCopy={kdpMmgLightCopy}
              onChangeKdpMmgLightCopy={handleChangeKdpMmgLightCopy}
              kdpTnfThermoLayers={kdpTnfThermoLayers}
              onToggleKdpTnfThermoLayer={handleToggleKdpTnfThermoLayer}
              kdpTnfThermoCopy={kdpTnfThermoCopy}
              onChangeKdpTnfThermoCopy={handleChangeKdpTnfThermoCopy}
              kdpTnfNuptseLayers={kdpTnfNuptseLayers}
              onToggleKdpTnfNuptseLayer={handleToggleKdpTnfNuptseLayer}
              kdpTnfNuptseCopy={kdpTnfNuptseCopy}
              onChangeKdpTnfNuptseCopy={handleChangeKdpTnfNuptseCopy}
              kdpCardFlipLayers={kdpCardFlipLayers}
              onToggleKdpCardFlipLayer={handleToggleKdpCardFlipLayer}
              kdpCardFlipCopy={kdpCardFlipCopy}
              onChangeKdpCardFlipCopy={handleChangeKdpCardFlipCopy}
              kdpStackLayers={kdpStackLayers}
              onToggleKdpStackLayer={handleToggleKdpStackLayer}
              kdpStackCopy={kdpStackCopy}
              onChangeKdpStackCopy={handleChangeKdpStackCopy}
              kdpDynamicLayers={kdpDynamicLayers}
              onToggleKdpDynamicLayer={handleToggleKdpDynamicLayer}
              kdpDynamicCopy={kdpDynamicCopy}
              onChangeKdpDynamicCopy={handleChangeKdpDynamicCopy}
              aorRadiusArmsLayers={aorRadiusArmsLayers}
              onToggleAorRadiusArmsLayer={handleToggleAorRadiusArmsLayer}
              aorRadiusArmsCopy={aorRadiusArmsCopy}
              onChangeAorRadiusArmsCopy={handleChangeAorRadiusArmsCopy}
              kdpLogoSableLayers={kdpLogoSableLayers}
              onToggleKdpLogoSableLayer={handleToggleKdpLogoSableLayer}
              kdpLogoSableCopy={kdpLogoSableCopy}
              onChangeKdpLogoSableCopy={handleChangeKdpLogoSableCopy}
              asBrokersLayers={asBrokersLayers}
              onToggleAsBrokersLayer={handleToggleAsBrokersLayer}
              asBrokersCopy={asBrokersCopy}
              onChangeAsBrokersCopy={handleChangeAsBrokersCopy}
              albertonBatteryLayers={albertonBatteryLayers}
              onToggleAlbertonBatteryLayer={handleToggleAlbertonBatteryLayer}
              albertonBatteryCopy={albertonBatteryCopy}
              onChangeAlbertonBatteryCopy={handleChangeAlbertonBatteryCopy}
              albertonPowerPlusLayers={albertonPowerPlusLayers}
              onToggleAlbertonPowerPlusLayer={handleToggleAlbertonPowerPlusLayer}
              albertonPowerPlusCopy={albertonPowerPlusCopy}
              onChangeAlbertonPowerPlusCopy={handleChangeAlbertonPowerPlusCopy}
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
              const selected =
                item.id === projectId &&
                activeTab !== 'bumper-3d' &&
                activeTab !== 'silicone-band-3d' &&
                activeTab !== 'c-straw-lid-3d' &&
                activeTab !== 'spout-lid-3d' &&
                activeTab !== 'flow-lid-3d' &&
                activeTab !== 'lizzard-3d' &&
                activeTab !== 'lizzard-film' &&
                activeTab !== 'mix-match' &&
                activeTab !== 'kdp-week';
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (
                      activeTab === 'bumper-3d' ||
                      activeTab === 'silicone-band-3d' ||
                      activeTab === 'c-straw-lid-3d' ||
                      activeTab === 'spout-lid-3d' ||
                      activeTab === 'flow-lid-3d' ||
                      activeTab === 'lizzard-3d' ||
                      activeTab === 'lizzard-film' ||
                      activeTab === 'mix-match' ||
                      activeTab === 'kdp-week'
                    ) {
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
