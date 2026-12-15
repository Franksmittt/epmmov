import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Dedicated v1beta client required for Gemini 3.8 TTS (speechMetadata & speechConfig)
const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const ALLOWED_VOICES = ['Charon', 'Kore', 'Fenrir', 'Puck', 'Zephyr'] as const;
type AllowedVoice = (typeof ALLOWED_VOICES)[number];

interface VoiceCueInput {
  startSec: number;
  maxDurSec: number;
  text: string;
}

const DEFAULT_BORDER_BUST_CUES: VoiceCueInput[] = [
  {
    startSec: 0.06,
    maxDurSec: 2.12,
    text: 'Five hundred and eighty-two passports.',
  },
  {
    startSec: 2.30,
    maxDurSec: 1.15,
    text: 'One suspect.',
  },
  {
    startSec: 3.55,
    maxDurSec: 3.78,
    text: 'Authorities just intercepted a traveler carrying a massive stack of five hundred and eighty-two passports,',
  },
  {
    startSec: 7.46,
    maxDurSec: 5.22,
    text: 'alongside one hundred and forty-seven thousand, three hundred rand in physical cash.',
  },
  {
    startSec: 12.84,
    maxDurSec: 1.62,
    text: 'The big question now:',
  },
  {
    startSec: 14.58,
    maxDurSec: 1.98,
    text: 'who were those passports meant for?',
  },
];

const DEFAULT_VOICE_STYLE =
  'Crisp, calm, investigative short-form documentary narrator, Vox and Johnny Harris style, articulate measured brisk pace with clear half-second pauses between paragraphs, subtle intrigue, clean studio broadcast clarity';

// Parse standard RIFF/WAVE buffer (24kHz mono 16-bit from Gemini 3.8 TTS) into Int16 samples
function parseWavSamples(wavBuf: Buffer): { sampleRate: number; samples: Int16Array } {
  if (wavBuf.length < 44 || wavBuf.toString('ascii', 0, 4) !== 'RIFF') {
    throw new Error('Unexpected non-WAV audio payload returned from TTS model');
  }
  const sampleRate = wavBuf.readUInt32LE(24);
  const numChannels = wavBuf.readUInt16LE(22);
  let offset = 12;
  let dataOffset = -1;
  let dataSize = 0;

  while (offset + 8 <= wavBuf.length) {
    const chunkId = wavBuf.toString('ascii', offset, offset + 4);
    const chunkSize = wavBuf.readUInt32LE(offset + 4);
    if (chunkId === 'data') {
      dataOffset = offset + 8;
      dataSize = Math.min(chunkSize, wavBuf.length - dataOffset);
      break;
    }
    offset += 8 + chunkSize + (chunkSize % 2);
  }

  if (dataOffset < 0 || dataSize <= 0) {
    throw new Error('Could not locate PCM data chunk inside WAV buffer');
  }

  const totalInt16 = Math.floor(dataSize / 2);
  if (numChannels === 1) {
    const samples = new Int16Array(totalInt16);
    for (let i = 0; i < totalInt16; i++) {
      samples[i] = wavBuf.readInt16LE(dataOffset + i * 2);
    }
    return { sampleRate, samples };
  }

  // Downmix multi-channel to mono cleanly if ever needed
  const frames = Math.floor(totalInt16 / numChannels);
  const mono = new Int16Array(frames);
  for (let i = 0; i < frames; i++) {
    let sum = 0;
    for (let c = 0; c < numChannels; c++) {
      sum += wavBuf.readInt16LE(dataOffset + (i * numChannels + c) * 2);
    }
    mono[i] = Math.round(sum / numChannels);
  }
  return { sampleRate, samples: mono };
}

// Trim leading & trailing silence so each clip lands cleanly on the visual cut millisecond
function trimSilence(samples: Int16Array, sampleRate: number): Int16Array {
  const threshold = 220;
  let start = 0;
  let end = samples.length - 1;
  while (start < end && Math.abs(samples[start]) < threshold) start++;
  while (end > start && Math.abs(samples[end]) < threshold) end--;

  const pad = Math.floor(sampleRate * 0.015);
  start = Math.max(0, start - pad);
  end = Math.min(samples.length - 1, end + pad);

  const trimmed = samples.slice(start, end + 1);
  // Apply tiny 8ms click-free fade-in / fade-out
  const fadeSamples = Math.min(Math.floor(sampleRate * 0.008), Math.floor(trimmed.length / 4));
  for (let i = 0; i < fadeSamples; i++) {
    const g = i / fadeSamples;
    trimmed[i] = Math.round(trimmed[i] * g);
    trimmed[trimmed.length - 1 - i] = Math.round(trimmed[trimmed.length - 1 - i] * g);
  }
  return trimmed;
}

// Gentle linear resampling (only if sample rates differ or tiny speed trim <= 1.15x needed to prevent overlap)
function resampleLinear(samples: Int16Array, targetLength: number): Int16Array {
  if (samples.length === targetLength || targetLength <= 0) return samples;
  const out = new Int16Array(targetLength);
  const ratio = (samples.length - 1) / Math.max(1, targetLength - 1);
  for (let i = 0; i < targetLength; i++) {
    const pos = i * ratio;
    const idx = Math.floor(pos);
    const frac = pos - idx;
    const s0 = samples[idx] ?? 0;
    const s1 = samples[Math.min(samples.length - 1, idx + 1)] ?? s0;
    out[i] = Math.round(s0 + (s1 - s0) * frac);
  }
  return out;
}

interface SilenceGap {
  startSample: number;
  endSample: number;
  midSample: number;
  durSec: number;
}

// Detect natural inter-sentence silence gaps in the single-take narration for lossless act alignment
function findSilenceGaps(samples: Int16Array, sampleRate: number): SilenceGap[] {
  const winSize = Math.floor(sampleRate * 0.02); // 20ms RMS window
  const hopSize = Math.floor(sampleRate * 0.005); // 5ms hop
  const minGapSamples = Math.floor(sampleRate * 0.11); // >= 110ms silence
  const rmsThreshold = 260;

  const gaps: SilenceGap[] = [];
  let inGap = false;
  let gapStart = 0;

  for (let pos = 0; pos + winSize < samples.length; pos += hopSize) {
    let sumSq = 0;
    for (let i = 0; i < winSize; i++) {
      const s = samples[pos + i];
      sumSq += s * s;
    }
    const rms = Math.sqrt(sumSq / winSize);
    if (rms < rmsThreshold) {
      if (!inGap) {
        inGap = true;
        gapStart = pos;
      }
    } else if (inGap) {
      const gapEnd = pos;
      if (gapEnd - gapStart >= minGapSamples) {
        gaps.push({
          startSample: gapStart,
          endSample: gapEnd,
          midSample: Math.floor((gapStart + gapEnd) / 2),
          durSec: (gapEnd - gapStart) / sampleRate,
        });
      }
      inGap = false;
    }
  }
  return gaps;
}

// Choose the best natural pause near a target ratio in the single-take narration
function pickBestSplitGap(
  gaps: SilenceGap[],
  totalSamples: number,
  targetRatio: number,
  minRatio: number,
  maxRatio: number
): SilenceGap | null {
  let best: SilenceGap | null = null;
  let bestScore = -1;
  const span = Math.max(0.05, (maxRatio - minRatio) * 0.5);
  for (const gap of gaps) {
    const ratio = gap.midSample / Math.max(1, totalSamples);
    if (ratio < minRatio || ratio > maxRatio) continue;
    const dist = Math.abs(ratio - targetRatio);
    const proximity = Math.max(0.05, 1 - dist / span);
    // Cap gap duration influence so a distant longer pause never beats the true paragraph break
    const cappedDur = Math.min(0.55, gap.durSec);
    const score = cappedDur * proximity * proximity;
    if (score > bestScore) {
      bestScore = score;
      best = gap;
    }
  }
  return best;
}

function encodeMonoWav(samples: Int16Array, sampleRate: number): Buffer {
  const dataBytes = samples.length * 2;
  const buf = Buffer.alloc(44 + dataBytes);
  buf.write('RIFF', 0, 'ascii');
  buf.writeUInt32LE(36 + dataBytes, 4);
  buf.write('WAVE', 8, 'ascii');
  buf.write('fmt ', 12, 'ascii');
  buf.writeUInt32LE(16, 16); // PCM chunk size
  buf.writeUInt16LE(1, 20); // PCM format
  buf.writeUInt16LE(1, 22); // Mono
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * 2, 28); // Byte rate
  buf.writeUInt16LE(2, 32); // Block align
  buf.writeUInt16LE(16, 34); // Bits per sample
  buf.write('data', 36, 'ascii');
  buf.writeUInt32LE(dataBytes, 40);
  for (let i = 0; i < samples.length; i++) {
    buf.writeInt16LE(samples[i], 44 + i * 2);
  }
  return buf;
}

async function synthesizeFullScriptWav(
  scriptText: string,
  voiceName: AllowedVoice,
  style: string
): Promise<{ sampleRate: number; samples: Int16Array }> {
  const response = await ttsAi.models.generateContent({
    model: 'gemini-3.8-flash-lite-tts',
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: scriptText,
            speechMetadata: {
              style,
            },
          },
        ],
      },
    ],
    config: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) {
    throw new Error('No audio returned from Gemini TTS model');
  }
  const rawWav = Buffer.from(base64Audio, 'base64');
  return parseWavSamples(rawWav);
}

const PUBLIC_VO_DIR = path.resolve(__dirname, 'public/assets');

type DocVoiceoverId = 'border-bust' | 'maumela-freeze' | 'mossel-bay' | 'pretoria';

interface DocVoiceoverActSpec {
  startSec: number;
  maxDurSec: number;
  text: string;
}

interface DocVoiceoverSpec {
  wavFilename: string;
  metaFilename: string;
  durationSec: number;
  style?: string;
  acts: DocVoiceoverActSpec[];
}

const DOC_VOICEOVER_SPECS: Record<DocVoiceoverId, DocVoiceoverSpec> = {
  'border-bust': {
    wavFilename: 'voiceover_border_bust.wav',
    metaFilename: 'voiceover_border_bust.json',
    durationSec: 18.0,
    acts: [
      {
        startSec: 0.08,
        maxDurSec: 3.36,
        text: 'Five hundred and eighty-two passports. One suspect.',
      },
      {
        startSec: 3.55,
        maxDurSec: 9.15,
        text: 'Authorities just intercepted a traveler carrying a massive stack of five hundred and eighty-two passports, alongside one hundred and forty-seven thousand, three hundred rand in physical cash.',
      },
      {
        startSec: 12.82,
        maxDurSec: 3.85,
        text: 'The big question now: who were those passports meant for?',
      },
    ],
  },
  'maumela-freeze': {
    wavFilename: 'voiceover_maumela_freeze.wav',
    metaFilename: 'voiceover_maumela_freeze.json',
    durationSec: 18.0,
    acts: [
      {
        startSec: 0.08,
        maxDurSec: 3.82,
        text: 'Nine hundred million rand, frozen. Today, Hangwani Morgan Maumela went to court to break it loose.',
      },
      {
        startSec: 4.02,
        maxDurSec: 8.5,
        text: "His family trust is fighting to overturn the S.I.U.'s massive preservation order, and remove the court-appointed curator managing the frozen mansions, supercars, and luxury assets.",
      },
      {
        startSec: 12.75,
        maxDurSec: 3.85,
        text: 'Now the High Court decides: will the curator stay, or go?',
      },
    ],
  },
  'mossel-bay': {
    wavFilename: 'voiceover_mossel_bay.wav',
    metaFilename: 'voiceover_mossel_bay.json',
    durationSec: 60.0,
    style:
      'Brisk, engaging, punchy short-form historical documentary narrator, Vox and Johnny Harris TikTok style, crisp energetic storytelling pace with clear short pauses between paragraphs, broadcast studio clarity',
    acts: [
      {
        startSec: 0.1,
        maxDurSec: 9.9,
        text: 'One hundred and sixty-four thousand years ago, on a rugged South African cliffside, early modern humans fought to survive the Ice Age. Today, we call that place Mossel Bay.',
      },
      {
        startSec: 10.4,
        maxDurSec: 10.2,
        text: 'Long before Europe arrived, Khoikhoi herders lived along these shores. Then, on the third of February fourteen eighty-eight, Bartolomeu Dias dropped anchor here—the first recorded European landing in South Africa.',
      },
      {
        startSec: 21.0,
        maxDurSec: 11.3,
        text: "Thirteen years later, Captain Pero de Ataide hid a warning letter inside an old sailor's boot hanging from a giant milkwood tree. A passing fleet found it, creating South Africa's first post office.",
      },
      {
        startSec: 32.7,
        maxDurSec: 9.3,
        text: 'In sixteen oh one, Dutch navigator Paulus van Caerden sailed in searching for food. Finding mostly shellfish along the rocks, he named it Mosselbaai: Mussel Bay.',
      },
      {
        startSec: 42.4,
        maxDurSec: 9.2,
        text: 'In eighteen forty-eight, officials tried renaming the port Aliwal South, but locals refused. Sixteen years later, the iconic Cape St Blaize Lighthouse lit up the Indian Ocean.',
      },
      {
        startSec: 52.0,
        maxDurSec: 5.8,
        text: 'One hundred and sixty-four thousand years on one coastline. Have you ever walked Mossel Bay?',
      },
    ],
  },
  pretoria: {
    wavFilename: 'voiceover_pretoria.wav',
    metaFilename: 'voiceover_pretoria.json',
    durationSec: 60.0,
    style:
      'Brisk, engaging, punchy short-form historical documentary narrator, Vox and Johnny Harris TikTok style, crisp energetic storytelling pace with clear short pauses between paragraphs, broadcast studio clarity',
    acts: [
      {
        startSec: 0.1,
        maxDurSec: 9.9,
        text: 'On the sixteenth of November, eighteen fifty-five, a new town was founded along the Apies River valley—long home to Ndebele and Sotho-Tswana communities. Today, we call it Pretoria.',
      },
      {
        startSec: 10.4,
        maxDurSec: 10.2,
        text: "Founded by Marthinus Wessel Pretorius, it became the Transvaal Republic's capital in eighteen sixty. Forty-two years later, the Treaty of Vereeniging was signed at Melrose House, ending the South African War.",
      },
      {
        startSec: 21.0,
        maxDurSec: 11.3,
        text: "Meanwhile, in eighteen eighty-eight, J.D. Cilliers planted Pretoria's first two jacaranda trees, imported from Brazil. In nineteen oh six, two hundred more lined the streets—giving birth to the Jacaranda City.",
      },
      {
        startSec: 32.7,
        maxDurSec: 9.3,
        text: "In nineteen ten, Pretoria became South Africa's administrative capital. Designed by Sir Herbert Baker, the iconic Union Buildings were completed in nineteen thirteen.",
      },
      {
        startSec: 42.4,
        maxDurSec: 9.2,
        text: 'On the ninth of August, nineteen fifty-six, twenty thousand women marched to the Union Buildings against pass laws. Eight years later, the Rivonia Trial sentenced Nelson Mandela at Church Square.',
      },
      {
        startSec: 52.0,
        maxDurSec: 5.8,
        text: 'Then on the tenth of May, nineteen ninety-four, Mandela returned to be inaugurated as president. Have you ever walked Pretoria?',
      },
    ],
  },
};

const inFlightByDoc: Partial<
  Record<
    DocVoiceoverId,
    Promise<{
      url: string;
      voiceName: AllowedVoice;
      durationSec: number;
      generatedAt: number;
    }>
  >
> = {};

async function generateDocumentaryMasterVoiceover(
  docId: DocVoiceoverId,
  voiceName: AllowedVoice = 'Charon',
  style?: string,
  customCues?: VoiceCueInput[]
): Promise<{
  url: string;
  voiceName: AllowedVoice;
  durationSec: number;
  generatedAt: number;
}> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error(
      'GEMINI_API_KEY is not configured in server environment. Add your key in Settings > Secrets.'
    );
  }

  const spec = DOC_VOICEOVER_SPECS[docId];
  const resolvedStyle =
    style && style.trim().length > 0 ? style.trim() : spec.style || DEFAULT_VOICE_STYLE;
  const targetSampleRate = 24000;
  const durationSec = spec.durationSec;
  const totalSamples = Math.round(durationSec * targetSampleRate);
  const mix = new Float32Array(totalSamples);

  const actTexts: string[] = spec.acts.map((act, idx) => {
    if (customCues && customCues.length === spec.acts.length && customCues[idx]?.text) {
      return customCues[idx].text;
    }
    if (
      spec.acts.length === 3 &&
      customCues &&
      customCues.length >= 6 &&
      customCues[idx * 2] &&
      customCues[idx * 2 + 1]
    ) {
      return `${customCues[idx * 2].text} ${customCues[idx * 2 + 1].text}`;
    }
    return act.text;
  });

  const fullScript = actTexts.join('\n\n');

  const { sampleRate, samples: rawMaster } = await synthesizeFullScriptWav(
    fullScript,
    voiceName,
    resolvedStyle
  );

  let master = trimSilence(rawMaster, sampleRate);
  if (sampleRate !== targetSampleRate) {
    const resampledLen = Math.round((master.length * targetSampleRate) / sampleRate);
    master = resampleLinear(master, resampledLen);
  }

  // Split along natural inter-paragraph pauses to align all N chapters cleanly to their visual scene cuts
  const gaps = findSilenceGaps(master, targetSampleRate);
  const totalChars = Math.max(
    1,
    actTexts.reduce((acc, s) => acc + s.length, 0)
  );
  const numActs = spec.acts.length;
  const searchRadius = numActs <= 3 ? 0.14 : 0.055;
  const minClipSamples = Math.round(targetSampleRate * 1.1);

  const splitSamples: number[] = [];
  let cumChars = 0;
  let prevSplit = 0;
  let allSplitsFound = true;

  for (let i = 0; i < numActs - 1; i++) {
    cumChars += actTexts[i].length;
    const targetRatio = cumChars / totalChars;
    const minRatio = Math.max(
      (prevSplit + minClipSamples) / Math.max(1, master.length),
      targetRatio - searchRadius
    );
    const maxRatio = Math.min(
      (master.length - minClipSamples) / Math.max(1, master.length),
      targetRatio + searchRadius
    );
    const picked = pickBestSplitGap(gaps, master.length, targetRatio, minRatio, maxRatio);
    if (!picked || picked.midSample <= prevSplit + minClipSamples) {
      allSplitsFound = false;
      break;
    }
    splitSamples.push(picked.midSample);
    prevSplit = picked.midSample;
  }

  const actWindows: Array<{ startSec: number; maxDurSec: number; clip: Int16Array }> = [];

  if (allSplitsFound && splitSamples.length === numActs - 1) {
    let startS = 0;
    for (let i = 0; i < numActs; i++) {
      const endS = i < splitSamples.length ? splitSamples[i] : master.length;
      actWindows.push({
        startSec: spec.acts[i].startSec,
        maxDurSec: spec.acts[i].maxDurSec,
        clip: trimSilence(master.slice(startS, endS), targetSampleRate),
      });
      startS = endS;
    }
  } else {
    actWindows.push({
      startSec: spec.acts[0].startSec,
      maxDurSec: Math.max(1.0, durationSec - 1.6),
      clip: master,
    });
  }

  const finalTailSec = Math.max(1.0, durationSec - 1.25);
  const placedActTimings: Array<{ act: number; startSec: number; endSec: number }> = [];
  let cursorSample = 0;
  for (let i = 0; i < actWindows.length; i++) {
    const win = actWindows[i];
    const desiredStart = Math.round(win.startSec * targetSampleRate);
    const startIdx = Math.max(desiredStart, cursorSample + Math.round(0.08 * targetSampleRate));
    const nextBoundary =
      i + 1 < actWindows.length
        ? Math.round(actWindows[i + 1].startSec * targetSampleRate) -
          Math.round(0.08 * targetSampleRate)
        : Math.round(finalTailSec * targetSampleRate);

    const maxAllowedSamples = Math.max(
      Math.round(0.8 * targetSampleRate),
      Math.min(Math.round(win.maxDurSec * targetSampleRate * 1.04), nextBoundary - startIdx)
    );

    let clip = win.clip;
    if (clip.length > maxAllowedSamples) {
      const minNaturalLen = Math.round(clip.length / 1.18);
      clip = resampleLinear(clip, Math.max(minNaturalLen, maxAllowedSamples));
    }

    for (let s = 0; s < clip.length && startIdx + s < totalSamples; s++) {
      mix[startIdx + s] += clip[s] / 32768;
    }
    cursorSample = startIdx + clip.length;
    placedActTimings.push({
      act: i + 1,
      startSec: Number((startIdx / targetSampleRate).toFixed(2)),
      endSec: Number((cursorSample / targetSampleRate).toFixed(2)),
    });
  }

  let peak = 0;
  for (let i = 0; i < totalSamples; i++) {
    const a = Math.abs(mix[i]);
    if (a > peak) peak = a;
  }
  const gain = peak > 0.001 ? Math.min(2.2, 0.87 / peak) : 1.0;

  const outInt16 = new Int16Array(totalSamples);
  for (let i = 0; i < totalSamples; i++) {
    const v = Math.max(-1, Math.min(1, mix[i] * gain));
    outInt16[i] = Math.round(v * 32767);
  }

  const masterWav = encodeMonoWav(outInt16, targetSampleRate);
  fs.mkdirSync(PUBLIC_VO_DIR, { recursive: true });
  const wavPath = path.join(PUBLIC_VO_DIR, spec.wavFilename);
  const metaPath = path.join(PUBLIC_VO_DIR, spec.metaFilename);
  fs.writeFileSync(wavPath, masterWav);

  const generatedAt = Date.now();
  fs.writeFileSync(
    metaPath,
    JSON.stringify(
      {
        voiceName,
        durationSec,
        generatedAt,
        actsAligned: actWindows.length,
        rawDurationSec: Number((master.length / targetSampleRate).toFixed(2)),
        placedActTimings,
      },
      null,
      2
    ),
    'utf-8'
  );

  const distAssetsDir = path.resolve(__dirname, 'dist/assets');
  if (fs.existsSync(distAssetsDir)) {
    fs.writeFileSync(path.join(distAssetsDir, spec.wavFilename), masterWav);
  }

  return {
    url: `/assets/${spec.wavFilename}?v=${generatedAt}`,
    voiceName,
    durationSec,
    generatedAt,
  };
}

function formatTtsError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : 'Failed to synthesize voiceover';
  if (raw.includes('429') || raw.includes('RESOURCE_EXHAUSTED') || raw.includes('Quota exceeded')) {
    return {
      status: 429,
      message: 'Voiceover rate limit reached (3 requests/min). Wait 20 seconds and click Regenerate.',
    };
  }
  return { status: 500, message: raw };
}

function registerDocVoiceoverRoutes(app: express.Express, docId: DocVoiceoverId): void {
  const spec = DOC_VOICEOVER_SPECS[docId];
  const wavPath = path.join(PUBLIC_VO_DIR, spec.wavFilename);
  const metaPath = path.join(PUBLIC_VO_DIR, spec.metaFilename);

  app.get(`/api/voiceover/${docId}`, async (req, res) => {
    try {
      const force = req.query.force === '1';
      if (!force && fs.existsSync(wavPath) && fs.existsSync(metaPath)) {
        const meta = JSON.parse(fs.readFileSync(metaPath, 'utf-8'));
        return res.json({
          ok: true,
          cached: true,
          url: `/assets/${spec.wavFilename}?v=${meta.generatedAt || Date.now()}`,
          voiceName: meta.voiceName || 'Charon',
          durationSec: meta.durationSec || spec.durationSec,
          generatedAt: meta.generatedAt || Date.now(),
        });
      }

      if (!inFlightByDoc[docId]) {
        inFlightByDoc[docId] = generateDocumentaryMasterVoiceover(docId, 'Charon').finally(() => {
          delete inFlightByDoc[docId];
        });
      }
      const result = await inFlightByDoc[docId]!;
      return res.json({ ok: true, cached: false, ...result });
    } catch (err) {
      const { status, message } = formatTtsError(err);
      console.error(`[TTS ${docId} Error]`, err);
      return res.status(status).json({ ok: false, error: message });
    }
  });

  app.post(`/api/voiceover/${docId}`, async (req, res) => {
    try {
      const rawVoice = typeof req.body?.voiceName === 'string' ? req.body.voiceName : 'Charon';
      const voiceName: AllowedVoice = (ALLOWED_VOICES as readonly string[]).includes(rawVoice)
        ? (rawVoice as AllowedVoice)
        : 'Charon';
      const style =
        typeof req.body?.style === 'string' && req.body.style.trim().length > 0
          ? req.body.style.trim()
          : undefined;
      const customCues: VoiceCueInput[] | undefined =
        Array.isArray(req.body?.cues) && req.body.cues.length > 0 ? req.body.cues : undefined;

      const result = await generateDocumentaryMasterVoiceover(docId, voiceName, style, customCues);
      return res.json({ ok: true, cached: false, ...result });
    } catch (err) {
      const { status, message } = formatTtsError(err);
      console.error(`[TTS ${docId} POST Error]`, err);
      return res.status(status).json({ ok: false, error: message });
    }
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  // Serve generated voiceover assets immediately from /public/assets in both dev & prod
  app.use('/assets', express.static(PUBLIC_VO_DIR));

  registerDocVoiceoverRoutes(app, 'border-bust');
  registerDocVoiceoverRoutes(app, 'maumela-freeze');
  registerDocVoiceoverRoutes(app, 'mossel-bay');
  registerDocVoiceoverRoutes(app, 'pretoria');

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Motion Studio server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
