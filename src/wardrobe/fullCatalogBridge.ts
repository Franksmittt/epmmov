import { AspectMode } from '../engine/timeline';
import { ClientBrandKit, MixSceneInstance } from './wardrobeRegistry';

// Project 02 — Made by Google IX
import { renderGoogleFrame } from '../engine/googleRenderer';
import { DEFAULT_GOOGLE_COPY, DEFAULT_GOOGLE_LAYERS } from '../engine/googleTimeline';

// Project 06 — AutoStore Flow
import { renderAutoFrame } from '../engine/autoRenderer';
import { DEFAULT_AUTO_COPY, DEFAULT_AUTO_LAYERS } from '../engine/autoTimeline';

// Project 07 — Minimal Kinetic
import { renderMinimalFrame } from '../engine/minimalRenderer';
import { DEFAULT_MINIMAL_COPY, DEFAULT_MINIMAL_LAYERS } from '../engine/minimalTimeline';

// Project 09 — Dodge Charger Poster
import { renderDodgeFrame } from '../engine/dodgeRenderer';
import { DEFAULT_DODGE_COPY, DEFAULT_DODGE_LAYERS } from '../engine/dodgeTimeline';

// Projects 11 & 12 — Winch-In Runva IP67 & Overland
import { renderWinchInAd2Frame } from '../engine/winchinAd2Renderer';
import { renderWinchInAd3Frame } from '../engine/winchinAd3Renderer';
import {
  DEFAULT_WINCHIN_AD2_COPY,
  DEFAULT_WINCHIN_AD2_LAYERS,
  DEFAULT_WINCHIN_AD3_COPY,
  DEFAULT_WINCHIN_AD3_LAYERS,
} from '../engine/winchinTimeline';

// Project 14 — Runva 13000LBS Kit
import { renderRunva13kFrame } from '../engine/runva13kRenderer';
import {
  DEFAULT_RUNVA13K_COPY,
  DEFAULT_RUNVA13K_LAYERS,
  Runva13kCustomPhotos,
} from '../engine/runva13kTimeline';

// Project 15 — Runva WEAVE Logo
import { renderRunvaLogoFrame } from '../engine/runvaLogoRenderer';
import { DEFAULT_RUNVA_LOGO_COPY, DEFAULT_RUNVA_LOGO_LAYERS } from '../engine/runvaLogoTimeline';

// Project 17 — Boesman LC79 Multiscreen
import { renderWagtailFrame } from '../engine/wagtailRenderer';
import { BOESMAN_WAGTAIL_COPY, DEFAULT_WAGTAIL_LAYERS } from '../engine/wagtailTimeline';

// Project 18 — ILLUZION Resistance
import { renderResistanceFrame } from '../engine/resistanceRenderer';
import { DEFAULT_RESISTANCE_COPY, DEFAULT_RESISTANCE_LAYERS } from '../engine/resistanceTimeline';

// Project 23 — Coca-Cola Zero Caffeine
import { renderCokeZeroFrame } from '../engine/cokeZeroRenderer';
import { DEFAULT_COKE_ZERO_COPY, DEFAULT_COKE_ZERO_LAYERS } from '../engine/cokeZeroTimeline';

// Project 24 — SoftwareWOW Reel
import { renderSoftwareWowFrame } from '../engine/softwareWowRenderer';
import {
  DEFAULT_SOFTWAREWOW_COPY,
  DEFAULT_SOFTWAREWOW_LAYERS,
} from '../engine/softwareWowTimeline';

// Project 28 — KDP Clean Seal Paint
import { renderKdpCleanSealFrame } from '../engine/kdpCleanSealRenderer';
import {
  DEFAULT_KDP_CLEAN_SEAL_COPY,
  DEFAULT_KDP_CLEAN_SEAL_LAYERS,
} from '../engine/kdpCleanSealTimeline';

// Project 29 — Power of Light
import { renderPowerOfLightFrame } from '../engine/powerOfLightRenderer';
import {
  DEFAULT_POWER_OF_LIGHT_COPY,
  DEFAULT_POWER_OF_LIGHT_LAYERS,
} from '../engine/powerOfLightTimeline';

// Project 30 — Any Case Orbit
import { renderAnyCaseFrame } from '../engine/anyCaseRenderer';
import { DEFAULT_ANY_CASE_COPY, DEFAULT_ANY_CASE_LAYERS } from '../engine/anyCaseTimeline';

// Project 31 — Rico Showcase 08
import { renderRicoShowcaseFrame } from '../engine/ricoShowcaseRenderer';
import {
  DEFAULT_RICO_SHOWCASE_COPY,
  DEFAULT_RICO_SHOWCASE_LAYERS,
} from '../engine/ricoShowcaseTimeline';

// Project 32 — ATC 6-Sign Diagnostic
import { renderAtcSignsFrame } from '../engine/atcSignsRenderer';
import { DEFAULT_ATC_SIGNS_COPY, DEFAULT_ATC_SIGNS_LAYERS } from '../engine/atcSignsTimeline';

// Project 33 — EFS Xtreme Studio
import { renderEfsXtremeFrame } from '../engine/efsXtremeRenderer';
import { DEFAULT_EFS_XTREME_COPY, DEFAULT_EFS_XTREME_LAYERS } from '../engine/efsXtremeTimeline';

// Project 34 — AOR Logo Reveal
import { renderAorLogoFrame } from '../engine/aorLogoRenderer';
import { DEFAULT_AOR_LOGO_COPY, DEFAULT_AOR_LOGO_LAYERS } from '../engine/aorLogoTimeline';

// Project 35 — Metal Cards 3D (Three.js WebGL)
import { renderMetalCardsFrame } from '../engine/metalCardsRenderer';
import { DEFAULT_METAL_CARDS_COPY, DEFAULT_METAL_CARDS_LAYERS } from '../engine/metalCardsTimeline';

// Project 36 — Variant Wheel 3D (Three.js WebGL)
import { renderVariantWheelFrame } from '../engine/variantWheelRenderer';
import {
  DEFAULT_VARIANT_WHEEL_COPY,
  DEFAULT_VARIANT_WHEEL_LAYERS,
} from '../engine/variantWheelTimeline';

// Project 37 — Fuel Covert Editorial
import { renderFuelCovertFrame } from '../engine/fuelCovertRenderer';
import { DEFAULT_FUEL_COVERT_COPY, DEFAULT_FUEL_COVERT_LAYERS } from '../engine/fuelCovertTimeline';

// Project 38 — A-Line Destiny Laser Morph
import { renderAlineDestinyFrame } from '../engine/alineDestinyRenderer';
import {
  DEFAULT_ALINE_DESTINY_COPY,
  DEFAULT_ALINE_DESTINY_LAYERS,
} from '../engine/alineDestinyTimeline';

// Project 39 — Orbital Collapse Loop
import { renderOrbitalCollapseFrame } from '../engine/orbitalCollapseRenderer';
import {
  DEFAULT_ORBITAL_COLLAPSE_COPY,
  DEFAULT_ORBITAL_COLLAPSE_LAYERS,
} from '../engine/orbitalCollapseTimeline';

// Project 40 — HELLA Antares 52k Silk (Three.js WebGL)
import { renderHellaAntaresFrame } from '../engine/hellaAntaresRenderer';
import {
  DEFAULT_HELLA_ANTARES_COPY,
  DEFAULT_HELLA_ANTARES_LAYERS,
} from '../engine/hellaAntaresTimeline';

// Project 41 — Stickman Walk 10fps
import { renderStickmanWalkFrame } from '../engine/stickmanWalkRenderer';
import {
  DEFAULT_STICKMAN_WALK_COPY,
  DEFAULT_STICKMAN_WALK_LAYERS,
} from '../engine/stickmanWalkTimeline';

// Project 42 — SA Stickman Briefing
import { renderSaBriefingFrame } from '../engine/saBriefingRenderer';
import { DEFAULT_SA_BRIEFING_COPY, DEFAULT_SA_BRIEFING_LAYERS } from '../engine/saBriefingTimeline';

// Project 43 — HELLO Flip Stack (Three.js WebGL)
import { renderHelloFlipFrame } from '../engine/helloFlipRenderer';
import { DEFAULT_HELLO_FLIP_COPY, DEFAULT_HELLO_FLIP_LAYERS } from '../engine/helloFlipTimeline';

// Project 44 — Coming Soon Stretch
import { renderComingStretchFrame } from '../engine/comingStretchRenderer';
import {
  DEFAULT_COMING_STRETCH_COPY,
  DEFAULT_COMING_STRETCH_LAYERS,
} from '../engine/comingStretchTimeline';

// Project 45 — Coming Soon Ribbons (Three.js WebGL)
import { renderComingRibbonsFrame } from '../engine/comingRibbonsRenderer';
import {
  DEFAULT_COMING_RIBBONS_COPY,
  DEFAULT_COMING_RIBBONS_LAYERS,
} from '../engine/comingRibbonsTimeline';

// Project 46 — Maxxis RAZR Through-Tyre Ribbon (Three.js WebGL)
import { renderMaxxisRibbonFrame } from '../engine/maxxisRibbonRenderer';
import {
  DEFAULT_MAXXIS_RIBBON_COPY,
  DEFAULT_MAXXIS_RIBBON_LAYERS,
} from '../engine/maxxisRibbonTimeline';

// Project 47 — Royal Black Royal Mile 15s
import { renderRoyalMileFrame } from '../engine/royalMileRenderer';
import { DEFAULT_ROYAL_MILE_COPY, DEFAULT_ROYAL_MILE_LAYERS } from '../engine/royalMileTimeline';

// Project 48 — Royal Mile Spec Reel
import { renderRoyalSpecFrame } from '../engine/royalSpecRenderer';
import { DEFAULT_ROYAL_SPEC_COPY, DEFAULT_ROYAL_SPEC_LAYERS } from '../engine/royalSpecTimeline';

// Project 49 — Fit One Five Kinetic
import { renderFitOneFiveFrame } from '../engine/fitOneFiveRenderer';
import { DEFAULT_FIT15_COPY, DEFAULT_FIT15_LAYERS } from '../engine/fitOneFiveTimeline';

// Project 50 — Coca-Cola Contour Bottle Liquid Morph
import { renderCokeBottleFrame } from '../engine/cokeBottleRenderer';
import {
  DEFAULT_COKE_BOTTLE_COPY,
  DEFAULT_COKE_BOTTLE_LAYERS,
} from '../engine/cokeBottleTimeline';

// Project 51 — Coca-Cola Zero Sugar Real Magic Noir Heist
import { renderCokeNoirFrame } from '../engine/cokeNoirRenderer';
import {
  DEFAULT_COKE_NOIR_COPY,
  DEFAULT_COKE_NOIR_LAYERS,
} from '../engine/cokeNoirTimeline';

// Project 52 — Théâtre des Champs-Élysées Art-Deco Droste Loop
import { renderTheatreDrosteFrame } from '../engine/theatreDrosteRenderer';
import {
  DEFAULT_THEATRE_DROSTE_COPY,
  DEFAULT_THEATRE_DROSTE_LAYERS,
} from '../engine/theatreDrosteTimeline';

// Project 53 — Waywell Brutalist Red Orb & Urban Signal
import { renderBrutalistOrbFrame } from '../engine/brutalistOrbRenderer';
import {
  DEFAULT_BRUTALIST_ORB_COPY,
  DEFAULT_BRUTALIST_ORB_LAYERS,
} from '../engine/brutalistOrbTimeline';

// Project 54 — Hand-Drawn Blue-Flame Zippo Tricks
import { renderZippoFireFrame } from '../engine/zippoFireRenderer';
import {
  DEFAULT_ZIPPO_FIRE_COPY,
  DEFAULT_ZIPPO_FIRE_LAYERS,
} from '../engine/zippoFireTimeline';

// Project 55 — Power Plus 652 Analog Xerox Ignition
import { renderPowerPlusFrame } from '../engine/powerPlusRenderer';
import {
  DEFAULT_POWER_PLUS_COPY,
  DEFAULT_POWER_PLUS_LAYERS,
} from '../engine/powerPlusTimeline';

// Project 56 — Power Plus 652 Manga Drift Surge
import { renderMangaBatteryFrame } from '../engine/mangaBatteryRenderer';
import {
  DEFAULT_MANGA_BATTERY_COPY,
  DEFAULT_MANGA_BATTERY_LAYERS,
} from '../engine/mangaBatteryTimeline';

// Project 57 — Power Plus 652 Cut Through The Noise (CRT TV Forest)
import { renderTvForestFrame } from '../engine/tvForestRenderer';
import {
  DEFAULT_TV_FOREST_COPY,
  DEFAULT_TV_FOREST_LAYERS,
} from '../engine/tvForestTimeline';

// Project 58 — Border Bust Mixed-Media Documentary
import { renderBorderBustFrame } from '../engine/borderBustRenderer';
import {
  DEFAULT_BORDER_BUST_COPY,
  DEFAULT_BORDER_BUST_LAYERS,
} from '../engine/borderBustTimeline';

// Project 59 — Maumela R900M SIU Asset Freeze Documentary
import { renderMaumelaFreezeFrame } from '../engine/maumelaFreezeRenderer';
import {
  DEFAULT_MAUMELA_FREEZE_COPY,
  DEFAULT_MAUMELA_FREEZE_LAYERS,
} from '../engine/maumelaFreezeTimeline';

// Project 60 — History of Mossel Bay (60s Documentary)
import { renderMosselBayFrame } from '../engine/mosselBayRenderer';
import {
  DEFAULT_MOSSEL_BAY_COPY,
  DEFAULT_MOSSEL_BAY_LAYERS,
} from '../engine/mosselBayTimeline';

// Project 61 — History of Pretoria (60s Documentary)
import { renderPretoriaFrame } from '../engine/pretoriaRenderer';
import {
  DEFAULT_PRETORIA_COPY,
  DEFAULT_PRETORIA_LAYERS,
} from '../engine/pretoriaTimeline';

// Projects 62–65 — Krugersdorp Painting Split-Screen Minimal Bento (16:9 & 4:5 Parts 1 & 2)
import {
  renderKdpSplit4x5Part1Frame,
  renderKdpSplit4x5Part2Frame,
  renderKdpSplitPart1Frame,
  renderKdpSplitPart2Frame,
} from '../engine/kdpSplitRenderer';
import {
  DEFAULT_KDP_SPLIT_LAYERS,
  DEFAULT_KDP_SPLIT_PART1_COPY,
  DEFAULT_KDP_SPLIT_PART2_COPY,
} from '../engine/kdpSplitTimeline';

// Projects 66–69 — Krugersdorp Painting Trendy Mosaic Intro (16:9 & 4:5 Parts 1 & 2)
import {
  renderKdpTrendy4x5Part1Frame,
  renderKdpTrendy4x5Part2Frame,
  renderKdpTrendyPart1Frame,
  renderKdpTrendyPart2Frame,
} from '../engine/kdpTrendyRenderer';
import {
  DEFAULT_KDP_TRENDY_LAYERS,
  DEFAULT_KDP_TRENDY_PART1_COPY,
  DEFAULT_KDP_TRENDY_PART2_COPY,
} from '../engine/kdpTrendyTimeline';

// Projects 70–75 — Krugersdorp Painting 3-in-1 Multi-Screen Slideshow (16:9 & 4:5 Clips 1–3)
import {
  renderKdpMmgCircles16x9Frame,
  renderKdpMmgCircles4x5Frame,
  renderKdpMmgDark16x9Frame,
  renderKdpMmgDark4x5Frame,
  renderKdpMmgLight16x9Frame,
  renderKdpMmgLight4x5Frame,
} from '../engine/kdpMmgRenderer';
import {
  DEFAULT_KDP_MMG_CIRCLES_COPY,
  DEFAULT_KDP_MMG_DARK_COPY,
  DEFAULT_KDP_MMG_LAYERS,
  DEFAULT_KDP_MMG_LIGHT_COPY,
} from '../engine/kdpMmgTimeline';

// Projects 76–79 — Krugersdorp Painting 9:16 & 4:5 Split-Pulse & Cobalt Pillar Verticals
import {
  renderKdpTnfNuptse4x5Frame,
  renderKdpTnfNuptse9x16Frame,
  renderKdpTnfThermo4x5Frame,
  renderKdpTnfThermo9x16Frame,
} from '../engine/kdpTnfRenderer';
import {
  DEFAULT_KDP_TNF_LAYERS,
  DEFAULT_KDP_TNF_NUPTSE_COPY,
  DEFAULT_KDP_TNF_THERMO_COPY,
} from '../engine/kdpTnfTimeline';

// Projects 80–81 — Krugersdorp Painting 3D Postcard Flip Carousel (9:16 & 4:5 Vertical)
import {
  renderKdpCardFlip4x5Frame,
  renderKdpCardFlip9x16Frame,
} from '../engine/kdpCardFlipRenderer';
import {
  DEFAULT_KDP_CARDFLIP_COPY,
  DEFAULT_KDP_CARDFLIP_LAYERS,
} from '../engine/kdpCardFlipTimeline';

// Projects 82–83 — Krugersdorp Painting 3D Vertical Card Stack (9:16 & 4:5 Vertical)
import {
  renderKdpStack4x5Frame,
  renderKdpStack9x16Frame,
} from '../engine/kdpStackRenderer';
import {
  DEFAULT_KDP_STACK_COPY,
  DEFAULT_KDP_STACK_LAYERS,
} from '../engine/kdpStackTimeline';

// Projects 84–85 — Krugersdorp Painting Dynamic Kinetic Opener (9:16 & 4:5 Vertical)
import {
  renderKdpDynamic4x5Frame,
  renderKdpDynamic9x16Frame,
} from '../engine/kdpDynamicRenderer';
import {
  DEFAULT_KDP_DYNAMIC_COPY,
  DEFAULT_KDP_DYNAMIC_LAYERS,
} from '../engine/kdpDynamicTimeline';

// Projects 86–87 — Absolute Offroad Land Cruiser Radius Arms (9:16 & 4:5 Vertical)
import { renderAorRadiusArmsFrame } from '../engine/aorRadiusArmsRenderer';
import {
  AOR_RADIUS_ARMS_DURATION,
  DEFAULT_AOR_RADIUS_ARMS_COPY,
  DEFAULT_AOR_RADIUS_ARMS_LAYERS,
} from '../engine/aorRadiusArmsTimeline';

const logoImgCache = new Map<string, HTMLImageElement>();

function getLogoImage(url: string | null): HTMLImageElement | null {
  if (!url) return null;
  const cached = logoImgCache.get(url);
  if (cached) {
    return cached.complete && cached.naturalWidth > 0 ? cached : null;
  }
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.src = url;
  logoImgCache.set(url, img);
  return null;
}

function mapWindow(p: number, startSec: number, endSec: number): number {
  const clamped = Math.max(0, Math.min(1, p));
  return startSec + (endSec - startSec) * clamped;
}

function splitWords(text: string): string[] {
  return text
    .replace(/[·|•—–/]+/g, ' ')
    .split(/\s+/)
    .map((w) => w.trim())
    .filter(Boolean);
}

function shiftedPhotos(photos: HTMLImageElement[], offset: number): HTMLImageElement[] {
  if (photos.length === 0) return [];
  const shift = ((offset % photos.length) + photos.length) % photos.length;
  return [...photos.slice(shift), ...photos.slice(0, shift)];
}

function pickPhoto(photos: HTMLImageElement[], index: number): HTMLImageElement | null {
  if (photos.length === 0) return null;
  const img = photos[index % photos.length];
  return img && img.complete && img.naturalWidth > 0 ? img : null;
}

function drawCleanCaptionBar(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  headline: string,
  subline: string,
  accentHex: string,
  darkMode = true
): void {
  if (!headline && !subline) return;
  const minD = Math.min(w, h);
  ctx.save();
  const padX = w * 0.06;
  const barH = Math.max(48, h * 0.14);
  const grad = ctx.createLinearGradient(0, h - barH * 1.4, 0, h);
  grad.addColorStop(0, darkMode ? 'rgba(6,7,10,0)' : 'rgba(245,244,238,0)');
  grad.addColorStop(1, darkMode ? 'rgba(6,7,10,0.82)' : 'rgba(245,244,238,0.88)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, h - barH * 1.4, w, barH * 1.4);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'bottom';
  if (subline) {
    ctx.fillStyle = accentHex;
    ctx.font = `700 ${Math.round(minD * 0.026)}px "Inter", sans-serif`;
    ctx.fillText(subline.toUpperCase(), padX, h - h * 0.032);
  }
  if (headline) {
    ctx.fillStyle = darkMode ? '#FFFFFF' : '#111216';
    ctx.font = `900 ${Math.round(minD * 0.048)}px "Inter", sans-serif`;
    ctx.fillText(headline.toUpperCase(), padX, h - h * (subline ? 0.072 : 0.04));
  }
  ctx.restore();
}

/**
 * Full-Catalog Production Renderer Bridge:
 * Delegates the 34 expanded Wardrobe Modules directly to their authentic 2D, Physics,
 * 10fps Cel, Vector-Font, and Three.js WebGL production renderers with dynamic Brand Kit injection.
 * Returns `true` if the moduleId was handled.
 */
export function renderCatalogBridgeModule(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  instance: MixSceneInstance,
  kit: ClientBrandKit,
  customPhotos: HTMLImageElement[],
  _localTime: number,
  p: number
): boolean {
  const aspect: AspectMode = w > h * 1.1 ? '16:9' : '9:16';
  const photos = shiftedPhotos(customPhotos, instance.photoOffset);
  const headline = (instance.headline || kit.productOrService || kit.brandName || 'STUDIO').trim();
  const subline = (instance.subline || kit.brandName || '').trim();
  const tag = (instance.tag || kit.offerText || '').trim();
  const brandUpper = (kit.brandName || headline || 'BRAND').trim().toUpperCase();
  const words = splitWords(headline.toUpperCase());

  ctx.save();
  try {
    switch (instance.moduleId) {
      case 'google-ix-drumroll': {
        const t = mapWindow(p, 0.4, 9.6);
        renderGoogleFrame(
          ctx,
          w,
          h,
          t,
          DEFAULT_GOOGLE_LAYERS,
          {
            ...DEFAULT_GOOGLE_COPY,
            madeBy: tag || 'MADE BY',
            brand: subline || brandUpper,
            aiName: words[0] || 'STUDIO',
            productPrefix: words[0] || 'NEXT',
            productHighlight: words[1] || words[0] || 'GEN',
            productSuffix: words.slice(2).join(' ') || 'EDITION',
          },
          aspect
        );
        return true;
      }

      case 'autostore-crimson-morph': {
        const t = mapWindow(p, 1.0, 12.8);
        renderAutoFrame(
          ctx,
          w,
          h,
          t,
          DEFAULT_AUTO_LAYERS,
          {
            ...DEFAULT_AUTO_COPY,
            brandName: brandUpper,
            openingPhrase: subline || headline,
            heroWord: words[0] || brandUpper,
            bentoHeadline: headline,
            billboardLine1: headline,
            billboardLine2: subline || tag,
            finaleLine: tag || brandUpper,
          },
          aspect
        );
        return true;
      }

      case 'minimal-particle-wave': {
        const t = mapWindow(p, 0.8, 12.2);
        renderMinimalFrame(
          ctx,
          w,
          h,
          t,
          DEFAULT_MINIMAL_LAYERS,
          {
            ...DEFAULT_MINIMAL_COPY,
            greeting: tag || 'HELLO',
            brandWord: words[0] || brandUpper,
            communityTitle: headline,
            qualityLine1: headline,
            qualityLine2: subline || 'CRAFTED IN MOTION',
            ctaLine1: brandUpper,
            ctaLine2: kit.ctaText || tag,
          },
          aspect
        );
        return true;
      }

      case 'dodge-diagonal-sun-poster': {
        const t = mapWindow(p, 0.15, 5.85);
        renderDodgeFrame(
          ctx,
          w,
          h,
          t,
          DEFAULT_DODGE_LAYERS,
          {
            ...DEFAULT_DODGE_COPY,
            brandTitle: headline.toUpperCase(),
            modelSubtitle: (subline || brandUpper).toUpperCase(),
            specLine: (tag || kit.offerText || 'PERFORMANCE EDITION').toUpperCase(),
          },
          aspect,
          pickPhoto(photos, 0),
          pickPhoto(photos, 1)
        );
        return true;
      }

      case 'runva-ip67-forcefield': {
        const t = mapWindow(p, 0.2, 6.2);
        renderWinchInAd2Frame(
          ctx,
          w,
          h,
          t,
          DEFAULT_WINCHIN_AD2_LAYERS,
          {
            ...DEFAULT_WINCHIN_AD2_COPY,
            hookLine1: headline.toUpperCase(),
            hookLine2: (subline || brandUpper).toUpperCase(),
            modelName: (kit.productOrService || headline).toUpperCase(),
            priceTag: (tag || kit.offerText || 'IP67 RATED').toUpperCase(),
            savingsSub: (kit.ctaText || subline).toUpperCase(),
            ctaText: `${brandUpper} · ${(kit.ctaText || 'SHOP DIRECT').toUpperCase()}`,
          },
          aspect,
          pickPhoto(photos, 0)
        );
        return true;
      }

      case 'overland-africa-poster': {
        const t = mapWindow(p, 3.2, 11.4);
        renderWinchInAd3Frame(
          ctx,
          w,
          h,
          t,
          DEFAULT_WINCHIN_AD3_LAYERS,
          {
            ...DEFAULT_WINCHIN_AD3_COPY,
            searchPrompt: `${kit.productOrService || headline}`,
            posterTitle: headline.toUpperCase(),
            posterSub: (subline || brandUpper).toUpperCase(),
            specStrip: (tag || kit.offerText || 'BUILT FOR AFRICA').toUpperCase(),
            ctaText: (kit.ctaText || subline || brandUpper).toUpperCase(),
          },
          aspect,
          pickPhoto(photos, 0),
          pickPhoto(photos, 1)
        );
        return true;
      }

      case 'runva-13k-blade-kit': {
        const t = mapWindow(p, 5.2, 16.5);
        const fivePhotos: Runva13kCustomPhotos = [
          pickPhoto(photos, 0),
          pickPhoto(photos, 1),
          pickPhoto(photos, 2),
          pickPhoto(photos, 3),
          pickPhoto(photos, 4),
        ];
        renderRunva13kFrame(
          ctx,
          w,
          h,
          t,
          DEFAULT_RUNVA13K_LAYERS,
          {
            ...DEFAULT_RUNVA13K_COPY,
            introPhrase: brandUpper,
            promptPhrase: headline,
            heroTitle: headline.toUpperCase(),
            heroSubline: (subline || kit.productOrService).toUpperCase(),
            priceText: (tag || kit.offerText || 'COMPLETE KIT').toUpperCase(),
            ctaUrl: brandUpper,
            footerLine: (kit.ctaText || brandUpper).toUpperCase(),
          },
          aspect,
          fivePhotos
        );
        return true;
      }

      case 'runva-weave-logo-strobe': {
        const t = mapWindow(p, 0.2, 6.8);
        renderRunvaLogoFrame(ctx, w, h, t, DEFAULT_RUNVA_LOGO_LAYERS, {
          ...DEFAULT_RUNVA_LOGO_COPY,
          customFgHex: kit.accentHex || '',
          sublineText: (subline || headline || brandUpper).toUpperCase(),
        });
        return true;
      }

      case 'boesman-lc79-multiscreen': {
        const t = mapWindow(p, 2.0, 15.0);
        renderWagtailFrame(
          ctx,
          w,
          h,
          t,
          DEFAULT_WAGTAIL_LAYERS,
          {
            ...BOESMAN_WAGTAIL_COPY,
            mainTitle: headline.toUpperCase(),
            marqueeWord: (words[0] || brandUpper).toUpperCase(),
            badgeText: (tag || 'CUSTOM BUILD').toUpperCase(),
            modernWord: (subline || brandUpper).toUpperCase(),
            endBrand: brandUpper,
            accentHex: kit.accentHex || BOESMAN_WAGTAIL_COPY.accentHex,
          },
          photos.length > 0 ? photos : undefined,
          true
        );
        return true;
      }

      case 'resistance-triptych-flash': {
        const t = mapWindow(p, 1.4, 11.5);
        renderResistanceFrame(
          ctx,
          w,
          h,
          t,
          DEFAULT_RESISTANCE_LAYERS,
          {
            ...DEFAULT_RESISTANCE_COPY,
            watermarkTitle: brandUpper,
            openerTitle: headline.toUpperCase(),
            artistTitle: headline.toUpperCase(),
            dateLine1: (subline || 'LIVE EVENT').toUpperCase(),
            ctaKicker: (tag || 'PRESENTS').toUpperCase(),
            ctaBrandLeft: brandUpper,
            ctaAccentHex: kit.accentHex || DEFAULT_RESISTANCE_COPY.ctaAccentHex,
            gradeTintHex: kit.accentHex || DEFAULT_RESISTANCE_COPY.gradeTintHex,
          },
          aspect,
          photos.length > 0 ? photos : undefined,
          false
        );
        return true;
      }

      case 'coke-zero-gold-effervescence': {
        const t = mapWindow(p, 0.5, 13.8);
        renderCokeZeroFrame(
          ctx,
          w,
          h,
          t,
          aspect,
          DEFAULT_COKE_ZERO_LAYERS,
          {
            ...DEFAULT_COKE_ZERO_COPY,
            hookWord1: words[0] || 'ZERO',
            hookWord2: words[1] || 'SUGAR',
            hookWord3: words[2] || 'LIMITS',
            bandHeadline: headline.toUpperCase(),
            triptychHeadline: (subline || headline).toUpperCase(),
            heroTitle: headline.toUpperCase(),
            heroSubtitle: (subline || brandUpper).toUpperCase(),
            outroBrand: brandUpper,
            outroProduct: (kit.productOrService || headline).toUpperCase(),
            outroTagline: (tag || kit.ctaText || 'CRAFTED FOR NIGHT').toUpperCase(),
          }
        );
        return true;
      }

      case 'softwarewow-marquee-fan': {
        const t = mapWindow(p, 1.2, 13.5);
        renderSoftwareWowFrame(
          ctx,
          w,
          h,
          t,
          aspect,
          DEFAULT_SOFTWAREWOW_LAYERS,
          {
            ...DEFAULT_SOFTWAREWOW_COPY,
            openerLine: headline,
            openerItalicWord: words[words.length - 1] || 'DIGITAL',
            marqueeCenterLine: subline || headline,
            slamPhrase1: headline.toUpperCase(),
            outstandingLine1: headline,
            brandName: brandUpper,
            brandUrl: tag || brandUpper.toLowerCase().replace(/\s+/g, '') + '.com',
            gradStartHex: kit.accentHex || DEFAULT_SOFTWAREWOW_COPY.gradStartHex,
            gradEndHex: kit.darkHex || DEFAULT_SOFTWAREWOW_COPY.gradEndHex,
          },
          photos.length > 0 ? photos : undefined
        );
        return true;
      }

      case 'kdp-clean-seal-parallax': {
        const t = mapWindow(p, 2.2, 11.4);
        const beatWords = splitWords(headline.toUpperCase());
        renderKdpCleanSealFrame(
          ctx,
          w,
          h,
          t,
          aspect,
          DEFAULT_KDP_CLEAN_SEAL_LAYERS,
          {
            ...DEFAULT_KDP_CLEAN_SEAL_COPY,
            brandName: brandUpper,
            searchPrompt: subline || kit.productOrService || headline,
            beat1Word: beatWords[0] || 'CLEAN',
            beat2Word: beatWords[1] || 'SEAL',
            beat3Word: beatWords[2] || 'FINISH',
            tagline: (tag || kit.offerText || 'BUILT TO LAST').toUpperCase(),
            brandBlue: kit.accentHex || DEFAULT_KDP_CLEAN_SEAL_COPY.brandBlue,
          },
          photos.length > 0 ? photos : undefined
        );
        return true;
      }

      case 'power-of-light-orb-slit': {
        const t = mapWindow(p, 0.8, 12.6);
        renderPowerOfLightFrame(
          ctx,
          w,
          h,
          t,
          aspect,
          DEFAULT_POWER_OF_LIGHT_LAYERS,
          {
            ...DEFAULT_POWER_OF_LIGHT_COPY,
            phrase1: headline,
            phrase2: subline || 'DESIGNED TO INSPIRE',
            phrase3: tag || brandUpper,
            brandUrl: (tag || brandUpper).toLowerCase(),
          }
        );
        return true;
      }

      case 'any-case-orbital-ring': {
        const t = mapWindow(p, 0.6, 8.8);
        renderAnyCaseFrame(ctx, w, h, t, DEFAULT_ANY_CASE_LAYERS, {
          ...DEFAULT_ANY_CASE_COPY,
          phrase1: headline,
          phrase2: subline || brandUpper,
          watermarkText: (tag || brandUpper).toUpperCase(),
        });
        return true;
      }

      case 'rico-swiss-glyph-zoom': {
        const t = mapWindow(p, 0.8, 11.0);
        renderRicoShowcaseFrame(
          ctx,
          w,
          h,
          t,
          DEFAULT_RICO_SHOWCASE_LAYERS,
          {
            ...DEFAULT_RICO_SHOWCASE_COPY,
            brandWordmark: (tag || brandUpper).toUpperCase(),
            showcaseTitle: headline.toUpperCase(),
            footerCenter: (subline || brandUpper).toUpperCase(),
            bluePosterBrand: brandUpper,
            redPosterTop: words[0] || 'DESIGN',
            redPosterBottom: words[1] || 'MOTION',
          },
          photos
        );
        return true;
      }

      case 'atc-six-sign-diagnostic': {
        const t = mapWindow(p, 0.6, 12.5);
        renderAtcSignsFrame(
          ctx,
          w,
          h,
          t,
          DEFAULT_ATC_SIGNS_LAYERS,
          {
            ...DEFAULT_ATC_SIGNS_COPY,
            brandWordmark: brandUpper,
            topRightTag: (tag || 'DIAGNOSTIC').toUpperCase(),
            openerSubtitle: headline.toUpperCase(),
            ctaLine: (kit.ctaText || subline || 'BOOK INSPECTION').toUpperCase(),
          },
          photos.length > 0 ? photos : undefined
        );
        return true;
      }

      case 'efs-chiaroscuro-rim-reveal': {
        const t = mapWindow(p, 0.5, 8.5);
        renderEfsXtremeFrame(
          ctx,
          w,
          h,
          t,
          DEFAULT_EFS_XTREME_LAYERS,
          {
            ...DEFAULT_EFS_XTREME_COPY,
            brandMain: headline.toUpperCase(),
            brandSub: (subline || brandUpper).toUpperCase(),
            tagline: (tag || kit.offerText || 'ENGINEERED TOUGH').toUpperCase(),
          },
          pickPhoto(photos, 0)
        );
        return true;
      }

      case 'aor-monogram-stroke-outro': {
        const t = mapWindow(p, 0.3, 6.2);
        renderAorLogoFrame(
          ctx,
          w,
          h,
          t,
          DEFAULT_AOR_LOGO_LAYERS,
          {
            ...DEFAULT_AOR_LOGO_COPY,
            customSubtitle: (headline || brandUpper).toUpperCase(),
            microTag: (tag || subline || 'OFFICIAL').toUpperCase(),
          },
          getLogoImage(kit.logoUrl)
        );
        return true;
      }

      case 'metal-cards-3d-pbr': {
        // Showcase the hero 3D PBR metallic orbit + multi-card deck window
        const t = mapWindow(p, 4.2, 16.5);
        renderMetalCardsFrame(
          ctx,
          w,
          h,
          t,
          DEFAULT_METAL_CARDS_LAYERS,
          {
            ...DEFAULT_METAL_CARDS_COPY,
            brandName: (headline || brandUpper).toUpperCase(),
            serviceLine: (subline || kit.productOrService || 'BESPOKE METAL').toUpperCase(),
            introSubtitle: (subline || 'BESPOKE FINISH').toUpperCase(),
            outroCta: (tag || kit.ctaText || 'ORDER YOURS').toUpperCase(),
          }
        );
        return true;
      }

      case 'variant-wheel-3d-canyon': {
        const t = mapWindow(p, 0.3, 6.5);
        const wheelImg = pickPhoto(photos, 0);
        renderVariantWheelFrame(
          ctx,
          w,
          h,
          t,
          DEFAULT_VARIANT_WHEEL_LAYERS,
          {
            ...DEFAULT_VARIANT_WHEEL_COPY,
            brandName: (headline || brandUpper).toUpperCase(),
            collectionName: (subline || kit.productOrService || 'FORGED SERIES').toUpperCase(),
            modelCode: (tag || 'EVO-10').toUpperCase(),
          },
          wheelImg ? { frontFace: wheelImg } : undefined
        );
        return true;
      }

      case 'fuel-covert-dual-drop': {
        const t = mapWindow(p, 0.4, 11.5);
        const p0 = pickPhoto(photos, 0);
        const p1 = pickPhoto(photos, 1);
        renderFuelCovertFrame(
          ctx,
          w,
          h,
          t,
          DEFAULT_FUEL_COVERT_LAYERS,
          {
            ...DEFAULT_FUEL_COVERT_COPY,
            brandName: (headline || brandUpper).toUpperCase(),
            collectionTitle: (subline || kit.productOrService || 'EDITORIAL DROP').toUpperCase(),
            watermarkCode: (tag || 'D694').toUpperCase(),
          },
          p0 || p1 ? { leftAngled: p0, rightFront: p1 ?? p0 } : undefined
        );
        return true;
      }

      case 'aline-destiny-laser-morph': {
        const t = mapWindow(p, 1.2, 12.6);
        const p0 = pickPhoto(photos, 0);
        const p1 = pickPhoto(photos, 1);
        renderAlineDestinyFrame(
          ctx,
          w,
          h,
          t,
          DEFAULT_ALINE_DESTINY_LAYERS,
          {
            ...DEFAULT_ALINE_DESTINY_COPY,
            brandName: (subline || brandUpper).toUpperCase(),
            modelName: (headline || 'DESTINY').toUpperCase(),
            fitmentBar: (tag || kit.offerText || 'PRECISION FITMENT').toUpperCase(),
          },
          p0 || p1 ? { wheelPhoto: p0, carFitted: p1 } : undefined
        );
        return true;
      }

      case 'orbital-collapse-supernova': {
        const t = mapWindow(p, 0.2, 8.4);
        renderOrbitalCollapseFrame(
          ctx,
          w,
          h,
          t,
          DEFAULT_ORBITAL_COLLAPSE_LAYERS,
          DEFAULT_ORBITAL_COLLAPSE_COPY
        );
        drawCleanCaptionBar(ctx, w, h, headline, subline, kit.accentHex, true);
        return true;
      }

      case 'hella-antares-52k-silk': {
        const t = mapWindow(p, 0.5, 11.8);
        const p0 = pickPhoto(photos, 0);
        renderHellaAntaresFrame(
          ctx,
          w,
          h,
          t,
          DEFAULT_HELLA_ANTARES_LAYERS,
          {
            ...DEFAULT_HELLA_ANTARES_COPY,
            brandName: (subline || brandUpper).toUpperCase(),
            modelName: (headline || 'ANTARES').toUpperCase(),
            ratingLine: (tag || DEFAULT_HELLA_ANTARES_COPY.ratingLine).toUpperCase(),
          },
          p0 ? { coverFront: p0, frontLit: p0, frontClean: p0 } : undefined
        );
        return true;
      }

      case 'stickman-10fps-walk': {
        const t = mapWindow(p, 0.0, 7.2);
        const isDarkBg = kit.bgHex.toLowerCase() < '#666666';
        renderStickmanWalkFrame(ctx, w, h, t, DEFAULT_STICKMAN_WALK_LAYERS, {
          ...DEFAULT_STICKMAN_WALK_COPY,
          colorTheme: isDarkBg ? 'classic-noir' : 'sketch-paper',
        });
        drawCleanCaptionBar(
          ctx,
          w,
          h,
          headline,
          subline,
          kit.accentHex,
          isDarkBg
        );
        return true;
      }

      case 'sa-stickman-news-briefing': {
        const t = mapWindow(p, 0.1, 9.8);
        renderSaBriefingFrame(ctx, w, h, t, DEFAULT_SA_BRIEFING_LAYERS, {
          ...DEFAULT_SA_BRIEFING_COPY,
          channelHeader: (tag || brandUpper).toUpperCase(),
          beat1CaptionTop: headline.toUpperCase(),
          beat1CaptionBot: (subline || kit.productOrService).toUpperCase(),
          beat2CaptionTop: headline.toUpperCase(),
          beat3CaptionTop: (subline || headline).toUpperCase(),
          beat3CaptionBot: (kit.ctaText || tag || 'KEY TAKEAWAY').toUpperCase(),
        });
        return true;
      }

      case 'hello-flip-3d-prisms': {
        const t = mapWindow(p, 0.1, 5.8);
        renderHelloFlipFrame(ctx, w, h, t, DEFAULT_HELLO_FLIP_LAYERS, {
          ...DEFAULT_HELLO_FLIP_COPY,
          topWord: (tag || words[0] || 'INTRODUCING').toUpperCase().slice(0, 14),
          middleWord: (headline || 'HELLO').toUpperCase().slice(0, 14),
          bottomWord: (subline || brandUpper).toUpperCase().slice(0, 14),
        });
        return true;
      }

      case 'coming-soon-elastic-stretch': {
        const t = mapWindow(p, 0.05, 3.95);
        renderComingStretchFrame(ctx, w, h, t, DEFAULT_COMING_STRETCH_LAYERS, {
          ...DEFAULT_COMING_STRETCH_COPY,
          topLine: (headline || 'COMING').toUpperCase().slice(0, 14),
          bottomLine: (subline || 'SOON').toUpperCase().slice(0, 14),
          footerTag: (tag || brandUpper).toUpperCase(),
        });
        return true;
      }

      case 'coming-soon-3d-ribbons': {
        const t = mapWindow(p, 0.05, 4.45);
        renderComingRibbonsFrame(ctx, w, h, t, DEFAULT_COMING_RIBBONS_LAYERS, {
          ...DEFAULT_COMING_RIBBONS_COPY,
          ribbonAText: `${headline.toUpperCase()} · `,
          ribbonBText: `${(subline || brandUpper).toUpperCase()} · `,
          footerHandle: tag || `@${brandUpper.toLowerCase().replace(/\s+/g, '')}`,
        });
        return true;
      }

      case 'maxxis-through-tyre-ribbon': {
        const t = mapWindow(p, 0.1, 5.9);
        renderMaxxisRibbonFrame(ctx, w, h, t, DEFAULT_MAXXIS_RIBBON_LAYERS, {
          ...DEFAULT_MAXXIS_RIBBON_COPY,
          ribbonText: `${headline.toUpperCase()} · `,
        });
        return true;
      }

      case 'royal-black-shutter-reel': {
        const t = mapWindow(p, 0.4, 14.5);
        const p0 = pickPhoto(photos, 0);
        const p1 = pickPhoto(photos, 1);
        renderRoyalMileFrame(
          ctx,
          w,
          h,
          t,
          DEFAULT_ROYAL_MILE_LAYERS,
          {
            ...DEFAULT_ROYAL_MILE_COPY,
            brandName: (headline || brandUpper).toUpperCase(),
            modelName: (subline || kit.productOrService || 'ROYAL MILE').toUpperCase(),
            specFooter: (tag || DEFAULT_ROYAL_MILE_COPY.specFooter).toUpperCase(),
            payoffLine: (kit.ctaText || DEFAULT_ROYAL_MILE_COPY.payoffLine).toUpperCase(),
          },
          p0 || p1 ? { heroTyre: p0 ?? undefined, treadMacro: p1 ?? undefined } : undefined
        );
        return true;
      }

      case 'royal-mile-spec-explainer': {
        const t = mapWindow(p, 0.15, 9.85);
        const p0 = pickPhoto(photos, 0);
        const p1 = pickPhoto(photos, 1);
        renderRoyalSpecFrame(
          ctx,
          w,
          h,
          t,
          aspect,
          DEFAULT_ROYAL_SPEC_LAYERS,
          {
            ...DEFAULT_ROYAL_SPEC_COPY,
            brandName: (headline || brandUpper).toUpperCase(),
            modelName: (subline || kit.productOrService || 'ROYAL MILE').toUpperCase(),
            outroTagline: (tag || kit.ctaText || DEFAULT_ROYAL_SPEC_COPY.outroTagline).toUpperCase(),
          },
          p0 || p1 ? { right34: p0, frontTread: p1 ?? p0 } : undefined
        );
        return true;
      }

      case 'fit-one-five-strobe-zip': {
        const t = mapWindow(p, 0.15, 15.6);
        const subWords = splitWords((subline || 'COMMUNITY DRIVEN FITNESS').toUpperCase());
        renderFitOneFiveFrame(ctx, w, h, t, aspect, DEFAULT_FIT15_LAYERS, {
          ...DEFAULT_FIT15_COPY,
          cityWord: (words[0] || 'NASHVILLE').slice(0, 12),
          comingWord: (headline || "WE'RE COMING").toUpperCase().slice(0, 16),
          beatWord1: (words[0] || 'FIT').slice(0, 8),
          beatWord2: (words[1] || 'ONE').slice(0, 8),
          beatWord3: (words[2] || 'FIVE').slice(0, 8),
          stackWord1: (subWords[0] || 'COMMUNITY').slice(0, 12),
          stackWord2: (subWords[1] || 'DRIVEN').slice(0, 12),
          categoryWord: (subWords[2] || 'FITNESS').slice(0, 12),
          brandFullWord: (headline || brandUpper).toUpperCase().slice(0, 18),
          websiteUrl: (tag || brandUpper).toUpperCase().slice(0, 24),
        });
        return true;
      }

      case 'coke-bottle-liquid-splash': {
        const t = mapWindow(p, 0.05, 4.95);
        const brand = (instance.headline || kit.brandName || 'Coca-Cola').trim();
        renderCokeBottleFrame(ctx, w, h, t, aspect, DEFAULT_COKE_BOTTLE_LAYERS, {
          ...DEFAULT_COKE_BOTTLE_COPY,
          brandText: brand,
          cokeRedHex:
            brand.toLowerCase() === 'coca-cola'
              ? DEFAULT_COKE_BOTTLE_COPY.cokeRedHex
              : kit.accentHex || DEFAULT_COKE_BOTTLE_COPY.cokeRedHex,
        });
        return true;
      }

      case 'coke-noir-spy-heist': {
        const t = mapWindow(p, 0.1, 12.6);
        const hWords = splitWords(headline.toUpperCase());
        renderCokeNoirFrame(ctx, w, h, t, DEFAULT_COKE_NOIR_LAYERS, {
          ...DEFAULT_COKE_NOIR_COPY,
          openerLine1: hWords[0] || 'REAL',
          openerLine2: hWords[1] || 'MAGIC',
          endHighlight: (kit.brandName || 'Coke').split(' ')[0],
          hashtag: subline || DEFAULT_COKE_NOIR_COPY.hashtag,
          subBrand: (tag || DEFAULT_COKE_NOIR_COPY.subBrand).toUpperCase(),
          redHex: kit.accentHex || DEFAULT_COKE_NOIR_COPY.redHex,
        });
        return true;
      }

      case 'theatre-droste-zoom': {
        const t = mapWindow(p, 0.0, 11.66);
        renderTheatreDrosteFrame(ctx, w, h, t, DEFAULT_THEATRE_DROSTE_LAYERS, {
          ...DEFAULT_THEATRE_DROSTE_COPY,
          theatreTitle: (headline || kit.brandName || DEFAULT_THEATRE_DROSTE_COPY.theatreTitle).toUpperCase(),
          crimsonHex: kit.accentHex || DEFAULT_THEATRE_DROSTE_COPY.crimsonHex,
        });
        return true;
      }

      case 'brutalist-orb-signal': {
        const t = mapWindow(p, 0.0, 16.9);
        const monogram = (tag || headline || kit.brandName || 'W').trim().charAt(0).toUpperCase() || 'W';
        renderBrutalistOrbFrame(ctx, w, h, t, DEFAULT_BRUTALIST_ORB_LAYERS, {
          ...DEFAULT_BRUTALIST_ORB_COPY,
          creditLine1: headline || kit.brandName || DEFAULT_BRUTALIST_ORB_COPY.creditLine1,
          creditLine2: subline || DEFAULT_BRUTALIST_ORB_COPY.creditLine2,
          monogramLetter: monogram,
          crimsonOrbHex: kit.accentHex || DEFAULT_BRUTALIST_ORB_COPY.crimsonOrbHex,
        });
        return true;
      }

      case 'zippo-blue-flame': {
        const t = mapWindow(p, 0.0, 10.56);
        renderZippoFireFrame(ctx, w, h, t, DEFAULT_ZIPPO_FIRE_LAYERS, {
          ...DEFAULT_ZIPPO_FIRE_COPY,
          flameGlowHex: kit.accentHex || DEFAULT_ZIPPO_FIRE_COPY.flameGlowHex,
        });
        return true;
      }

      case 'power-plus-652-xerox': {
        const t = mapWindow(p, 0.0, 16.2);
        renderPowerPlusFrame(ctx, w, h, t, DEFAULT_POWER_PLUS_LAYERS, {
          ...DEFAULT_POWER_PLUS_COPY,
          brandName: (kit.brandName || DEFAULT_POWER_PLUS_COPY.brandName).toUpperCase(),
          productTitle: headline || DEFAULT_POWER_PLUS_COPY.productTitle,
          priceText: kit.offerText || DEFAULT_POWER_PLUS_COPY.priceText,
          phoneText: kit.ctaText || DEFAULT_POWER_PLUS_COPY.phoneText,
          accentHex: kit.accentHex || DEFAULT_POWER_PLUS_COPY.accentHex,
        });
        return true;
      }

      case 'power-plus-652-manga': {
        const t = mapWindow(p, 0.0, 18.0);
        renderMangaBatteryFrame(ctx, w, h, t, DEFAULT_MANGA_BATTERY_LAYERS, {
          ...DEFAULT_MANGA_BATTERY_COPY,
          brandName: (kit.brandName || DEFAULT_MANGA_BATTERY_COPY.brandName).toUpperCase(),
          productTitle: headline || DEFAULT_MANGA_BATTERY_COPY.productTitle,
          priceText: kit.offerText || DEFAULT_MANGA_BATTERY_COPY.priceText,
          phoneText: kit.ctaText || DEFAULT_MANGA_BATTERY_COPY.phoneText,
          accentHex: kit.accentHex || DEFAULT_MANGA_BATTERY_COPY.accentHex,
        });
        return true;
      }

      case 'power-plus-652-tv-forest': {
        const t = mapWindow(p, 0.0, 14.0);
        renderTvForestFrame(ctx, w, h, t, DEFAULT_TV_FOREST_LAYERS, {
          ...DEFAULT_TV_FOREST_COPY,
          act1Headline: headline || DEFAULT_TV_FOREST_COPY.act1Headline,
          act3Headline: subline || DEFAULT_TV_FOREST_COPY.act3Headline,
          brandName: (kit.brandName || DEFAULT_TV_FOREST_COPY.brandName).toUpperCase(),
          priceText: kit.offerText || DEFAULT_TV_FOREST_COPY.priceText,
          phoneText: kit.ctaText || DEFAULT_TV_FOREST_COPY.phoneText,
          accentHex: kit.accentHex || DEFAULT_TV_FOREST_COPY.accentHex,
        });
        return true;
      }

      case 'border-bust-doc': {
        const t = mapWindow(p, 0.0, 18.0);
        renderBorderBustFrame(ctx, w, h, t, DEFAULT_BORDER_BUST_LAYERS, {
          ...DEFAULT_BORDER_BUST_COPY,
          barOneText: headline || DEFAULT_BORDER_BUST_COPY.barOneText,
          finalQuestion: subline || DEFAULT_BORDER_BUST_COPY.finalQuestion,
          stampHex: kit.accentHex || DEFAULT_BORDER_BUST_COPY.stampHex,
        });
        return true;
      }

      case 'maumela-freeze-doc': {
        const t = mapWindow(p, 0.0, 18.0);
        renderMaumelaFreezeFrame(ctx, w, h, t, DEFAULT_MAUMELA_FREEZE_LAYERS, {
          ...DEFAULT_MAUMELA_FREEZE_COPY,
          barOneText: headline || DEFAULT_MAUMELA_FREEZE_COPY.barOneText,
          finalQuestion: subline || DEFAULT_MAUMELA_FREEZE_COPY.finalQuestion,
          stampHex: kit.accentHex || DEFAULT_MAUMELA_FREEZE_COPY.stampHex,
        });
        return true;
      }

      case 'mossel-bay-history': {
        const t = mapWindow(p, 0.0, 60.0);
        renderMosselBayFrame(ctx, w, h, t, DEFAULT_MOSSEL_BAY_LAYERS, {
          ...DEFAULT_MOSSEL_BAY_COPY,
          musselBarLabel: headline || DEFAULT_MOSSEL_BAY_COPY.musselBarLabel,
          finalQuestion: subline || DEFAULT_MOSSEL_BAY_COPY.finalQuestion,
          stampHex: kit.accentHex || DEFAULT_MOSSEL_BAY_COPY.stampHex,
        });
        return true;
      }

      case 'pretoria-history': {
        const t = mapWindow(p, 0.0, 60.0);
        renderPretoriaFrame(ctx, w, h, t, DEFAULT_PRETORIA_LAYERS, {
          ...DEFAULT_PRETORIA_COPY,
          unionBarLabel: headline || DEFAULT_PRETORIA_COPY.unionBarLabel,
          finalQuestion: subline || DEFAULT_PRETORIA_COPY.finalQuestion,
          stampHex: kit.accentHex || DEFAULT_PRETORIA_COPY.stampHex,
        });
        return true;
      }

      case 'kdp-split-roof-exterior': {
        const t = mapWindow(p, 0.0, 15.0);
        renderKdpSplitPart1Frame(ctx, w, h, t, DEFAULT_KDP_SPLIT_LAYERS, {
          ...DEFAULT_KDP_SPLIT_PART1_COPY,
          brandLine1: (words[0] || DEFAULT_KDP_SPLIT_PART1_COPY.brandLine1).toUpperCase(),
          brandLine2: (words.slice(1).join(' ') || DEFAULT_KDP_SPLIT_PART1_COPY.brandLine2).toUpperCase(),
          ctaSub: subline || DEFAULT_KDP_SPLIT_PART1_COPY.ctaSub,
        });
        return true;
      }

      case 'kdp-split-estates-vacant': {
        const t = mapWindow(p, 0.0, 15.0);
        renderKdpSplitPart2Frame(ctx, w, h, t, DEFAULT_KDP_SPLIT_LAYERS, {
          ...DEFAULT_KDP_SPLIT_PART2_COPY,
          brandLine1: (words[0] || DEFAULT_KDP_SPLIT_PART2_COPY.brandLine1).toUpperCase(),
          brandLine2: (words.slice(1).join(' ') || DEFAULT_KDP_SPLIT_PART2_COPY.brandLine2).toUpperCase(),
          ctaSub: subline || DEFAULT_KDP_SPLIT_PART2_COPY.ctaSub,
        });
        return true;
      }

      case 'kdp-split-roof-exterior-4x5': {
        const t = mapWindow(p, 0.0, 15.0);
        renderKdpSplit4x5Part1Frame(ctx, w, h, t, DEFAULT_KDP_SPLIT_LAYERS, {
          ...DEFAULT_KDP_SPLIT_PART1_COPY,
          brandLine1: (words[0] || DEFAULT_KDP_SPLIT_PART1_COPY.brandLine1).toUpperCase(),
          brandLine2: (words.slice(1).join(' ') || DEFAULT_KDP_SPLIT_PART1_COPY.brandLine2).toUpperCase(),
          ctaSub: subline || DEFAULT_KDP_SPLIT_PART1_COPY.ctaSub,
        });
        return true;
      }

      case 'kdp-split-estates-vacant-4x5': {
        const t = mapWindow(p, 0.0, 15.0);
        renderKdpSplit4x5Part2Frame(ctx, w, h, t, DEFAULT_KDP_SPLIT_LAYERS, {
          ...DEFAULT_KDP_SPLIT_PART2_COPY,
          brandLine1: (words[0] || DEFAULT_KDP_SPLIT_PART2_COPY.brandLine1).toUpperCase(),
          brandLine2: (words.slice(1).join(' ') || DEFAULT_KDP_SPLIT_PART2_COPY.brandLine2).toUpperCase(),
          ctaSub: subline || DEFAULT_KDP_SPLIT_PART2_COPY.ctaSub,
        });
        return true;
      }

      case 'kdp-trendy-roof-exterior': {
        const t = mapWindow(p, 0.0, 18.0);
        renderKdpTrendyPart1Frame(ctx, w, h, t, DEFAULT_KDP_TRENDY_LAYERS, {
          ...DEFAULT_KDP_TRENDY_PART1_COPY,
          mixedBold: (words[0] || DEFAULT_KDP_TRENDY_PART1_COPY.mixedBold).toUpperCase(),
          mixedThin: (words.slice(1).join(' ') || DEFAULT_KDP_TRENDY_PART1_COPY.mixedThin).toUpperCase(),
          trackedLine1: (subline || DEFAULT_KDP_TRENDY_PART1_COPY.trackedLine1).toUpperCase(),
        });
        return true;
      }

      case 'kdp-trendy-estates-vacant': {
        const t = mapWindow(p, 0.0, 18.0);
        renderKdpTrendyPart2Frame(ctx, w, h, t, DEFAULT_KDP_TRENDY_LAYERS, {
          ...DEFAULT_KDP_TRENDY_PART2_COPY,
          mixedBold: (words[0] || DEFAULT_KDP_TRENDY_PART2_COPY.mixedBold).toUpperCase(),
          mixedThin: (words.slice(1).join(' ') || DEFAULT_KDP_TRENDY_PART2_COPY.mixedThin).toUpperCase(),
          trackedLine1: (subline || DEFAULT_KDP_TRENDY_PART2_COPY.trackedLine1).toUpperCase(),
        });
        return true;
      }

      case 'kdp-trendy-roof-exterior-4x5': {
        const t = mapWindow(p, 0.0, 18.0);
        renderKdpTrendy4x5Part1Frame(ctx, w, h, t, DEFAULT_KDP_TRENDY_LAYERS, {
          ...DEFAULT_KDP_TRENDY_PART1_COPY,
          mixedBold: (words[0] || DEFAULT_KDP_TRENDY_PART1_COPY.mixedBold).toUpperCase(),
          mixedThin: (words.slice(1).join(' ') || DEFAULT_KDP_TRENDY_PART1_COPY.mixedThin).toUpperCase(),
          trackedLine1: (subline || DEFAULT_KDP_TRENDY_PART1_COPY.trackedLine1).toUpperCase(),
        });
        return true;
      }

      case 'kdp-trendy-estates-vacant-4x5': {
        const t = mapWindow(p, 0.0, 18.0);
        renderKdpTrendy4x5Part2Frame(ctx, w, h, t, DEFAULT_KDP_TRENDY_LAYERS, {
          ...DEFAULT_KDP_TRENDY_PART2_COPY,
          mixedBold: (words[0] || DEFAULT_KDP_TRENDY_PART2_COPY.mixedBold).toUpperCase(),
          mixedThin: (words.slice(1).join(' ') || DEFAULT_KDP_TRENDY_PART2_COPY.mixedThin).toUpperCase(),
          trackedLine1: (subline || DEFAULT_KDP_TRENDY_PART2_COPY.trackedLine1).toUpperCase(),
        });
        return true;
      }

      case 'kdp-mmg-dark-16x9': {
        const t = mapWindow(p, 0.0, 21.0);
        renderKdpMmgDark16x9Frame(ctx, w, h, t, DEFAULT_KDP_MMG_LAYERS, {
          ...DEFAULT_KDP_MMG_DARK_COPY,
          scene1Line1: (words[0] || DEFAULT_KDP_MMG_DARK_COPY.scene1Line1).toUpperCase(),
          scene1Line2: (words.slice(1).join(' ') || DEFAULT_KDP_MMG_DARK_COPY.scene1Line2).toUpperCase(),
        });
        return true;
      }

      case 'kdp-mmg-circles-16x9': {
        const t = mapWindow(p, 0.0, 20.0);
        renderKdpMmgCircles16x9Frame(ctx, w, h, t, DEFAULT_KDP_MMG_LAYERS, {
          ...DEFAULT_KDP_MMG_CIRCLES_COPY,
          scene1Line1: (headline || DEFAULT_KDP_MMG_CIRCLES_COPY.scene1Line1).toUpperCase(),
        });
        return true;
      }

      case 'kdp-mmg-light-16x9': {
        const t = mapWindow(p, 0.0, 19.5);
        renderKdpMmgLight16x9Frame(ctx, w, h, t, DEFAULT_KDP_MMG_LAYERS, {
          ...DEFAULT_KDP_MMG_LIGHT_COPY,
          scene1Line1: (words[0] || DEFAULT_KDP_MMG_LIGHT_COPY.scene1Line1).toUpperCase(),
          scene1Line2: (words.slice(1).join(' ') || DEFAULT_KDP_MMG_LIGHT_COPY.scene1Line2).toUpperCase(),
        });
        return true;
      }

      case 'kdp-mmg-dark-4x5': {
        const t = mapWindow(p, 0.0, 21.0);
        renderKdpMmgDark4x5Frame(ctx, w, h, t, DEFAULT_KDP_MMG_LAYERS, {
          ...DEFAULT_KDP_MMG_DARK_COPY,
          scene1Line1: (words[0] || DEFAULT_KDP_MMG_DARK_COPY.scene1Line1).toUpperCase(),
          scene1Line2: (words.slice(1).join(' ') || DEFAULT_KDP_MMG_DARK_COPY.scene1Line2).toUpperCase(),
        });
        return true;
      }

      case 'kdp-mmg-circles-4x5': {
        const t = mapWindow(p, 0.0, 20.0);
        renderKdpMmgCircles4x5Frame(ctx, w, h, t, DEFAULT_KDP_MMG_LAYERS, {
          ...DEFAULT_KDP_MMG_CIRCLES_COPY,
          scene1Line1: (headline || DEFAULT_KDP_MMG_CIRCLES_COPY.scene1Line1).toUpperCase(),
        });
        return true;
      }

      case 'kdp-mmg-light-4x5': {
        const t = mapWindow(p, 0.0, 19.5);
        renderKdpMmgLight4x5Frame(ctx, w, h, t, DEFAULT_KDP_MMG_LAYERS, {
          ...DEFAULT_KDP_MMG_LIGHT_COPY,
          scene1Line1: (words[0] || DEFAULT_KDP_MMG_LIGHT_COPY.scene1Line1).toUpperCase(),
          scene1Line2: (words.slice(1).join(' ') || DEFAULT_KDP_MMG_LIGHT_COPY.scene1Line2).toUpperCase(),
        });
        return true;
      }

      case 'kdp-tnf-thermo-9x16': {
        const t = mapWindow(p, 0.0, 15.0);
        renderKdpTnfThermo9x16Frame(ctx, w, h, t, DEFAULT_KDP_TNF_LAYERS, {
          ...DEFAULT_KDP_TNF_THERMO_COPY,
          word1: `${(words[0] || 'EXTERIOR').replace(/\.$/, '').toUpperCase()}.`,
          word2: `${(words[1] || 'WATERPROOF').replace(/\.$/, '').toUpperCase()}.`,
        });
        return true;
      }

      case 'kdp-tnf-nuptse-9x16': {
        const t = mapWindow(p, 0.0, 15.0);
        renderKdpTnfNuptse9x16Frame(ctx, w, h, t, DEFAULT_KDP_TNF_LAYERS, {
          ...DEFAULT_KDP_TNF_NUPTSE_COPY,
          word1: `${(words[0] || 'ROOFING').replace(/\.$/, '').toUpperCase()}.`,
          word2: `${(words[1] || 'ESTATES').replace(/\.$/, '').toUpperCase()}.`,
          accentCobaltHex: kit.accentHex || DEFAULT_KDP_TNF_NUPTSE_COPY.accentCobaltHex,
        });
        return true;
      }

      case 'kdp-tnf-thermo-4x5': {
        const t = mapWindow(p, 0.0, 15.0);
        renderKdpTnfThermo4x5Frame(ctx, w, h, t, DEFAULT_KDP_TNF_LAYERS, {
          ...DEFAULT_KDP_TNF_THERMO_COPY,
          word1: `${(words[0] || 'EXTERIOR').replace(/\.$/, '').toUpperCase()}.`,
          word2: `${(words[1] || 'WATERPROOF').replace(/\.$/, '').toUpperCase()}.`,
        });
        return true;
      }

      case 'kdp-tnf-nuptse-4x5': {
        const t = mapWindow(p, 0.0, 15.0);
        renderKdpTnfNuptse4x5Frame(ctx, w, h, t, DEFAULT_KDP_TNF_LAYERS, {
          ...DEFAULT_KDP_TNF_NUPTSE_COPY,
          word1: `${(words[0] || 'ROOFING').replace(/\.$/, '').toUpperCase()}.`,
          word2: `${(words[1] || 'ESTATES').replace(/\.$/, '').toUpperCase()}.`,
          accentCobaltHex: kit.accentHex || DEFAULT_KDP_TNF_NUPTSE_COPY.accentCobaltHex,
        });
        return true;
      }

      case 'kdp-cardflip-9x16': {
        const t = mapWindow(p, 0.0, 12.5);
        renderKdpCardFlip9x16Frame(ctx, w, h, t, DEFAULT_KDP_CARDFLIP_LAYERS, {
          ...DEFAULT_KDP_CARDFLIP_COPY,
          card1Line1: words[0] || DEFAULT_KDP_CARDFLIP_COPY.card1Line1,
          card1Line2: words.slice(1).join(' ') || DEFAULT_KDP_CARDFLIP_COPY.card1Line2,
          contactLine: subline || DEFAULT_KDP_CARDFLIP_COPY.contactLine,
        });
        return true;
      }

      case 'kdp-cardflip-4x5': {
        const t = mapWindow(p, 0.0, 12.5);
        renderKdpCardFlip4x5Frame(ctx, w, h, t, DEFAULT_KDP_CARDFLIP_LAYERS, {
          ...DEFAULT_KDP_CARDFLIP_COPY,
          card1Line1: words[0] || DEFAULT_KDP_CARDFLIP_COPY.card1Line1,
          card1Line2: words.slice(1).join(' ') || DEFAULT_KDP_CARDFLIP_COPY.card1Line2,
          contactLine: subline || DEFAULT_KDP_CARDFLIP_COPY.contactLine,
        });
        return true;
      }

      case 'kdp-stack-9x16': {
        const t = mapWindow(p, 0.0, 12.0);
        renderKdpStack9x16Frame(ctx, w, h, t, DEFAULT_KDP_STACK_LAYERS, {
          ...DEFAULT_KDP_STACK_COPY,
          cardATag: words[0] || DEFAULT_KDP_STACK_COPY.cardATag,
          cardBCornerLabel: subline || DEFAULT_KDP_STACK_COPY.cardBCornerLabel,
        });
        return true;
      }

      case 'kdp-stack-4x5': {
        const t = mapWindow(p, 0.0, 12.0);
        renderKdpStack4x5Frame(ctx, w, h, t, DEFAULT_KDP_STACK_LAYERS, {
          ...DEFAULT_KDP_STACK_COPY,
          cardATag: words[0] || DEFAULT_KDP_STACK_COPY.cardATag,
          cardBCornerLabel: subline || DEFAULT_KDP_STACK_COPY.cardBCornerLabel,
        });
        return true;
      }

      case 'kdp-dynamic-9x16': {
        const t = mapWindow(p, 0.0, 22.0);
        renderKdpDynamic9x16Frame(ctx, w, h, t, DEFAULT_KDP_DYNAMIC_LAYERS, {
          ...DEFAULT_KDP_DYNAMIC_COPY,
          word1: words[0] || DEFAULT_KDP_DYNAMIC_COPY.word1,
          brandLine: headline || DEFAULT_KDP_DYNAMIC_COPY.brandLine,
          contactLine: subline || DEFAULT_KDP_DYNAMIC_COPY.contactLine,
        });
        return true;
      }

      case 'kdp-dynamic-4x5': {
        const t = mapWindow(p, 0.0, 22.0);
        renderKdpDynamic4x5Frame(ctx, w, h, t, DEFAULT_KDP_DYNAMIC_LAYERS, {
          ...DEFAULT_KDP_DYNAMIC_COPY,
          word1: words[0] || DEFAULT_KDP_DYNAMIC_COPY.word1,
          brandLine: headline || DEFAULT_KDP_DYNAMIC_COPY.brandLine,
          contactLine: subline || DEFAULT_KDP_DYNAMIC_COPY.contactLine,
        });
        return true;
      }

      case 'aor-radius-arms-9x16':
      case 'aor-radius-arms-4x5': {
        const t = mapWindow(p, 0.0, AOR_RADIUS_ARMS_DURATION);
        renderAorRadiusArmsFrame(
          ctx,
          t,
          w,
          h,
          DEFAULT_AOR_RADIUS_ARMS_LAYERS,
          DEFAULT_AOR_RADIUS_ARMS_COPY
        );
        return true;
      }

      default:
        return false;
    }
  } catch {
    // Graceful fallback if an offscreen WebGL context is momentarily unavailable
    ctx.fillStyle = kit.darkHex || '#0B0C10';
    ctx.fillRect(0, 0, w, h);
    drawCleanCaptionBar(ctx, w, h, headline, subline || 'WEBGL RENDERER READY', kit.accentHex, true);
    return true;
  } finally {
    ctx.restore();
  }
}
