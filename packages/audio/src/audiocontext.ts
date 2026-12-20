let audioCtx: AudioContext | null = null;

/**
 * Returns the shared AudioContext, creating and resuming it if needed.
 * Must be called from a user gesture (like a click) the first time.
 */
export function getAudioContext(): AudioContext {
  if (!audioCtx) {
    audioCtx = new AudioContext();
  }

  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }

  return audioCtx;
}