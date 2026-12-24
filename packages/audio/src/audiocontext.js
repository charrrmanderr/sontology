/**
 * Returns the shared AudioContext, creating and resuming it if needed.
 * Must be called from a user gesture (like a click) the first time.
 */
// let audioCtx = null;
// export function getAudioContext() {
//   if (!audioCtx) {
//     audioCtx = new AudioContext();
//   }

//   if (audioCtx.state === 'suspended') {
//     audioCtx.resume();
//   }

//   return audioCtx;
// }

export { getAudioContext } from 'superdough';