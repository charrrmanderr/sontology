import { superdough } from 'superdough';
import { getAudioContext } from './audiocontext.js';

export const defaultToneStyle = {
  frequency: 440,
  duration: 0.5,
  type: 'triangle',
  gain: 0.2,
};

export function scheduleSound(event, startTime, durationSec) {
  if (!event) return;

  // Allow silent/structural nodes with no audio parameters
  const sound = event.sound ?? event.s;
  if (sound === undefined && event.note === undefined) return;

  // Strip graph-only metadata, pass everything else straight to superdough
  const { nodeId, id, ...params } = event;
  const safeStartTime = Math.max(startTime, getAudioContext().currentTime);

  superdough(
    {
      ...params,
      s: sound ?? 'gm_piano',
      gain: params.gain ?? 0.8,
    },
    safeStartTime,
    durationSec
  );
}

/**
 * Schedules a synthesized tone at a specific timestamp on the Web Audio clock.
 */
export function scheduleTone(style = {}) {
  const ctx = getAudioContext();
  const options = { ...defaultToneStyle, ...style };

  if (typeof options.frequency !== 'number' || options.frequency <= 0) {
    throw new Error(`scheduleTone: invalid frequency (${options.frequency})`);
  }
  if (typeof options.duration !== 'number' || options.duration <= 0) {
    throw new Error(`scheduleTone: invalid duration (${options.duration})`);
  }
  if (typeof options.gain !== 'number' || options.gain <= 0) {
    throw new Error(`scheduleTone: invalid gain (${options.gain})`);
  }

  const osc = ctx.createOscillator();
  const gainNode = ctx.createGain();

  osc.type = options.type;
  osc.frequency.value = options.frequency;

  const startTime = options.startTime ?? ctx.currentTime;
  const endTime = startTime + options.duration;

  // Quick fade-out to prevent an audible "pop"
  gainNode.gain.setValueAtTime(options.gain, startTime);
  gainNode.gain.exponentialRampToValueAtTime(0.001, endTime);

  osc.connect(gainNode);
  gainNode.connect(ctx.destination);

  osc.start(startTime);
  osc.stop(endTime);
}

/**
 * Convenience wrapper that plays a tone immediately (startTime = now).
 */
export function playTone(style = {}) {
  const ctx = getAudioContext();
  scheduleTone({ ...style, startTime: ctx.currentTime });
}