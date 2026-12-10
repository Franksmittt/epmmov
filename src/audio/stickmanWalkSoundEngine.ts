import { STICKMAN_WALK_DURATION } from '../engine/stickmanWalkTimeline';

// Minimalist procedural chalk-footstep pulse engine synced to the 120 BPM (0.50s/stride) walk cycle
// Keeps the original music ignored while offering an optional tactile rhythmic click-track
function scheduleFootstep(
  ctx: BaseAudioContext,
  dest: AudioNode,
  when: number,
  isAccent: boolean
): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const baseFreq = isAccent ? 148 : 124;
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(baseFreq, when);
  osc.frequency.exponentialRampToValueAtTime(52, when + 0.045);

  const peak = isAccent ? 0.16 : 0.11;
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.linearRampToValueAtTime(peak, when + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.055);

  osc.connect(gain);
  gain.connect(dest);
  osc.start(when);
  osc.stop(when + 0.065);
}

export class StickmanWalkSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private muted = true;
  private lastStep = -1;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      this.ctx = new Ctor();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0.0001 : 0.7;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended' && !this.muted) {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (!muted) {
      const ctx = this.ensureContext();
      if (ctx && this.masterGain) {
        this.masterGain.gain.setTargetAtTime(0.7, ctx.currentTime, 0.02);
      }
    } else if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.02);
    }
  }

  public resetCycle(): void {
    this.lastStep = -1;
  }

  public tick(timeSec: number, isPlaying: boolean): void {
    if (this.muted || !isPlaying) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const t =
      ((timeSec % STICKMAN_WALK_DURATION) + STICKMAN_WALK_DURATION) %
      STICKMAN_WALK_DURATION;
    // Plant foot on Pose 1 (0.10s, 0.60s, 1.10s, ...)
    const strideIdx = Math.floor((t + 0.4) / 0.5);
    if (strideIdx !== this.lastStep) {
      const phaseInStride = t % 0.5;
      if (phaseInStride >= 0.08 && phaseInStride <= 0.22) {
        this.lastStep = strideIdx;
        scheduleFootstep(ctx, this.masterGain, ctx.currentTime, strideIdx % 2 === 0);
      }
    }
  }
}

export async function renderStickmanWalkOfflineAudioBuffer(
  loops = 1,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const totalSec = STICKMAN_WALK_DURATION * loops;
  const offline = new OfflineAudioContext(2, Math.ceil(totalSec * sampleRate), sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.7;
  master.connect(offline.destination);

  const totalSteps = Math.floor(totalSec / 0.5);
  for (let i = 0; i < totalSteps; i++) {
    const when = i * 0.5 + 0.1;
    if (when < totalSec - 0.05) {
      scheduleFootstep(offline, master, when, i % 2 === 0);
    }
  }

  return offline.startRendering();
}
