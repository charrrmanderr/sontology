import { getAudioContext } from './audiocontext';

export interface ToneStyle {
  frequency: number;
  duration: number;
  type: OscillatorType;
  gain: number;
  startTime?: number;
}

export const defaultToneStyle: ToneStyle = {
  frequency: 440,
  duration: 0.5,
  type: 'sine',
  gain: 0.2,
};

/**
 * Schedules a synthesized tone at a specific timestamp on the Web Audio clock.
 */
export function scheduleTone(style: Partial<ToneStyle> = {}) {
  const ctx = getAudioContext();
  const options = { ...defaultToneStyle, ...style };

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
export function playTone(style: Omit<Partial<ToneStyle>, 'startTime'> = {}) {
  const ctx = getAudioContext();
  scheduleTone({ ...style, startTime: ctx.currentTime });
}