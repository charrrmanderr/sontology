const DEFAULT_BPM = 120;
const DEFAULT_INTERVAL_MS = 25;
const DEFAULT_LOOKAHEAD_SEC = 0.1;

export class LookaheadScheduler {
  constructor(getNext, getTime, onSchedule, options = {}) {
    if (typeof getNext !== 'function') {
      throw new Error('LookaheadScheduler: getNext must be a function');
    }
    if (typeof getTime !== 'function') {
      throw new Error('LookaheadScheduler: getTime must be a function');
    }
    if (typeof onSchedule !== 'function') {
      throw new Error('LookaheadScheduler: onSchedule must be a function');
    }

    this.getNext = getNext;
    this.getTime = getTime;
    this.onSchedule = onSchedule;

    this.bpm = options.bpm ?? DEFAULT_BPM;
    if (typeof this.bpm !== 'number' || this.bpm <= 0) {
      throw new Error(`LookaheadScheduler: invalid bpm (${this.bpm})`);
    }

    this.intervalMs = options.intervalMs ?? DEFAULT_INTERVAL_MS;
    this.lookaheadSec = options.lookaheadSec ?? DEFAULT_LOOKAHEAD_SEC;

    this.isPlaying = false;
    this.timerId = null;
    this.nextNoteTime = 0;
    this.scheduledEvents = [];
  }

  get secondsPerBeat() {
    return 60 / this.bpm;
  }

  start() {
    if (this.isPlaying) return;

    this.isPlaying = true;
    this.scheduledEvents = [];
    this.nextNoteTime = this.getTime() + 0.05;

    this.timerId = window.setInterval(() => this.scheduleEvents(), this.intervalMs);
  }

  stop() {
    this.isPlaying = false;
    this.scheduledEvents = [];
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  toggle() {
    if (this.isPlaying) {
      this.stop();
    } else {
      this.start();
    }
    return this.isPlaying;
  }
  
  /* Submit the batch of events for the next lookahead window */
  scheduleEvents() {
    const now = this.getTime();

    while (this.nextNoteTime < now + this.lookaheadSec) {
      const batch = this.getNext();
      if (batch === null) {
        if (this.timerId !== null) {
          window.clearInterval(this.timerId);
          this.timerId = null;
        }
        return;
      }

      if (!Array.isArray(batch)) {
        throw new Error(
          `LookaheadScheduler: expected getNext() to return an array or null, got ${typeof batch}`
        );
      }

      if (batch.length === 0) {
        if (this.timerId !== null) {
          window.clearInterval(this.timerId);
          this.timerId = null;
        }
        return;
      }

      const startTime = this.nextNoteTime;

      for (const event of batch) {
        if (!event || typeof event.nodeId !== 'string' || typeof event.durationBeats !== 'number') {
          throw new Error(
            `LookaheadScheduler: invalid event in batch (${JSON.stringify(event)})`
          );
        }

        const durationSec = event.durationBeats * this.secondsPerBeat;
        this.onSchedule(event, startTime, durationSec);
        this.scheduledEvents.push({
          nodeId: event.nodeId,
          startTime,
          endTime: startTime + this.secondsPerBeat,
        });
      }

      this.nextNoteTime += this.secondsPerBeat;
    }
  }

  getActiveIds() {
    if (!this.isPlaying) return [];

    const now = this.getTime();
    this.scheduledEvents = this.scheduledEvents.filter((w) => w.endTime > now);

    const active = this.scheduledEvents
      .filter((w) => w.startTime <= now && now < w.endTime)
      .map((w) => w.nodeId);

    if (active.length === 0 && this.timerId === null && this.scheduledEvents.length === 0) {
      this.isPlaying = false;
    }

    return active;
  }
}