import { getAudioContext } from './audiocontext';

const DEFAULT_BPM = 120;
const DEFAULT_INTERVAL_MS = 25;
const DEFAULT_LOOKAHEAD_SEC = 0.1;

export interface ScheduledItem {
  id: string;
  frequency: number;
  /** Duration in beats */
  durationBeats: number;
}

export interface SchedulerOptions {
  bpm?: number;
  /** How often the scheduler wakes up (ms) */
  intervalMs?: number;
  /** How far ahead to schedule audio events (seconds) */
  lookaheadSec?: number;
}

export class LookaheadScheduler {
  private items: ScheduledItem[];
  private bpm: number;
  private intervalMs: number;
  private lookaheadSec: number;

  private isPlaying = false;
  private timerId: number | null = null;
  private currentStep = 0;
  private nextNoteTime = 0;
  private startTime = 0;

  private onSchedule: (item: ScheduledItem, startTime: number, durationSec: number) => void;

  constructor(
    items: ScheduledItem[],
    onSchedule: (item: ScheduledItem, startTime: number, durationSec: number) => void,
    options: SchedulerOptions = {}
  ) {
    this.items = items;
    this.onSchedule = onSchedule;
    this.bpm = options.bpm ?? DEFAULT_BPM;
    this.intervalMs = options.intervalMs ?? DEFAULT_INTERVAL_MS;
    this.lookaheadSec = options.lookaheadSec ?? DEFAULT_LOOKAHEAD_SEC;
  }

  private get secondsPerBeat(): number {
    return 60 / this.bpm;
  }

  start() {
    if (this.isPlaying || this.items.length === 0) return;

    const ctx = getAudioContext();
    this.isPlaying = true;
    this.currentStep = 0;
    this.startTime = ctx.currentTime + 0.05;
    this.nextNoteTime = this.startTime;

    this.timerId = window.setInterval(() => this.tick(), this.intervalMs);
  }

  stop() {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  toggle(): boolean {
    if (this.isPlaying) {
      this.stop();
    } else {
      this.start();
    }
    return this.isPlaying;
  }

  private tick() {
    const ctx = getAudioContext();

    while (this.nextNoteTime < ctx.currentTime + this.lookaheadSec) {
      const item = this.items[this.currentStep % this.items.length];
      const durationSec = item.durationBeats * this.secondsPerBeat;

      this.onSchedule(item, this.nextNoteTime, durationSec);

      this.nextNoteTime += this.secondsPerBeat;
      this.currentStep++;
    }
  }

  getActiveId(): string | null {
    if (!this.isPlaying || this.items.length === 0) return null;

    const ctx = getAudioContext();
    const elapsed = ctx.currentTime - this.startTime;
    if (elapsed < 0) return null;

    const currentBeat = elapsed / this.secondsPerBeat;
    const index = Math.floor(currentBeat) % this.items.length;
    return this.items[index].id;
  }
}