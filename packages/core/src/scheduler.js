const DEFAULT_BPM = 120;
const DEFAULT_INTERVAL_MS = 25;
const DEFAULT_LOOKAHEAD_SEC = 0.1;

export class LookaheadScheduler {
  /* Initialize the instance when called */
  constructor(getNextEvent, getTime, renderScheduledEvent, options = {}) {
    /*
      getNextEvent: function that returns information about future events (e.g. graphWalker)
      getTime: function that reports current time (e.g. getCurrentTime)
      renderScheduledEvent: function to be executed at scheduled events (e.g. renderAudio)
    */
    /* Set functions */
    this.getNextEvent = getNextEvent;
    this.getTime = getTime;
    this.renderScheduledEvent = renderScheduledEvent;
    
    /* Set lookahead window */
    this.intervalMs = options.intervalMs ?? DEFAULT_INTERVAL_MS;
    this.lookaheadSec = options.lookaheadSec ?? DEFAULT_LOOKAHEAD_SEC;

    /* Set bpm */
    this.bpm = options.bpm ?? DEFAULT_BPM;
    this.secondsPerBeat = 60 / this.bpm;

    /* Initialize blank slate */
    this.isPlaying = false;
    this.timerId = null;
    this.nextEventTime = 0;
    this.scheduledEvents = [];
  }
  /* END constructor */

  
  scheduleEvents() {
    /* Submit the batch of events for the next lookahead window */
    const now = this.getTime();
    while (this.nextEventTime < now + this.lookaheadSec) {
      const batch = this.getNextEvent();

      /* If there's nothing in the batch, wait out the lookahead */
      if (batch === null || batch.length === 0) {
        if (this.timerId !== null) {
          window.clearInterval(this.timerId);
          this.timerId = null;
        } return;
      }

      /* Schedule each event of the batch */
      const startTime = this.nextEventTime;
      for (const event of batch) {
        const durationSec = event.durationBeats * this.secondsPerBeat;
        this.renderScheduledEvent(event, startTime, durationSec);
        this.scheduledEvents.push({
          event,
          startTime,
          endTime: startTime + this.secondsPerBeat,
        });
      }

      this.nextEventTime += this.secondsPerBeat;
    }
  }

  getActiveEvents() {
    if (!this.isPlaying) return [];

    const now = this.getTime();
    this.scheduledEvents = this.scheduledEvents.filter((w) => w.endTime > now);

    const active = this.scheduledEvents
      .filter((w) => w.startTime <= now && now < w.endTime)
      .map((w) => w.event);

    if (active.length === 0 && this.timerId === null && this.scheduledEvents.length === 0) {
      this.isPlaying = false;
    }

    return active;
  }

  play() {
    if (this.isPlaying) return;

    this.isPlaying = true;
    const now = this.getTime();

    if (this.nextEventTime < now) {
      this.nextEventTime = now + 0.05;
    }

    this.timerId = window.setInterval(() => this.scheduleEvents(), this.intervalMs);
  }

  pause() {
    if (!this.isPlaying) return;

    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  stop() {
    this.pause();
    this.scheduledEvents = [];
    this.nextNoteTime = 0;
  }
}