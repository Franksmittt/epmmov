/**
 * Real Audio Track Engine (Reference Video Soundtrack & Custom Envato MP3/WAV)
 *
 * Renders any real audio URL (extracted reference track or user-uploaded Envato Elements
 * MP3/WAV/M4A) sample-accurately into an OfflineAudioContext AudioBuffer for 60fps MP4 export,
 * with clean fade-in/out and optional start offset.
 */

export const BOESMAN_ORIGINAL_AUDIO_URL = '/assets/boesman-original-track.mp3';
export const RESISTANCE_ORIGINAL_AUDIO_URL = '/assets/resistance-original-track.mp3';
export const BOESMAN_STOMP_ROCK_AUDIO_URL =
  '/assets/aistudio/Stylish_Upbeat_Stomp_Rock__30_Sec_Edit__7e859d8f.wav';
/** First 26.2s of the Blacktrend instrumental. Bar at 19.2s hits the 9-card break. */
export const KDP_CLEAN_SEAL_AUDIO_URL = '/assets/kdp-clean-seal-track.mp3';

export async function renderAudioTrackOfflineBuffer(
  trackUrl: string,
  durationPerLoop: number,
  loops = 1,
  sampleRate = 44100,
  startOffsetSec = 0
): Promise<AudioBuffer> {
  const res = await fetch(trackUrl);
  if (!res.ok) {
    throw new Error(`Could not load audio track (${res.status})`);
  }
  const arrayBuf = await res.arrayBuffer();

  const totalDur = durationPerLoop * loops;
  const totalSamples = Math.ceil(totalDur * sampleRate);
  const offline = new OfflineAudioContext(2, totalSamples, sampleRate);

  // Decode into offline context's sample rate automatically
  const decoded = await offline.decodeAudioData(arrayBuf.slice(0));
  const safeOffset = Math.max(0, Math.min(startOffsetSec, Math.max(0, decoded.duration - 0.5)));

  for (let l = 0; l < loops; l++) {
    const loopStart = l * durationPerLoop;
    const loopEnd = loopStart + durationPerLoop;

    let cursor = loopStart;
    let firstChunk = true;

    while (cursor < loopEnd - 0.01) {
      const remaining = loopEnd - cursor;
      const offset = firstChunk ? safeOffset : 0;
      const available = Math.max(0.05, decoded.duration - offset);
      const playDur = Math.min(remaining, available);

      const src = offline.createBufferSource();
      src.buffer = decoded;

      const gain = offline.createGain();
      gain.gain.setValueAtTime(1, cursor);

      // Gentle 15ms click-free fade-in at loop start
      if (firstChunk) {
        gain.gain.setValueAtTime(0.0001, cursor);
        gain.gain.linearRampToValueAtTime(1, Math.min(loopEnd, cursor + 0.015));
      }

      // Smooth fade-out on the last 1.2s if the custom track extends past the 49.08s cut
      const isFinalChunkOfLoop = cursor + playDur >= loopEnd - 0.02;
      if (isFinalChunkOfLoop && decoded.duration - offset > playDur + 0.35) {
        const fadeStart = Math.max(cursor + 0.05, loopEnd - 1.2);
        gain.gain.setValueAtTime(1, fadeStart);
        gain.gain.linearRampToValueAtTime(0.0001, loopEnd);
      }

      src.connect(gain).connect(offline.destination);
      src.start(cursor, offset, playDur);

      cursor += playDur;
      firstChunk = false;
    }
  }

  return offline.startRendering();
}
