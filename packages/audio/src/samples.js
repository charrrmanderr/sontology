import { registerSynthSounds, samples } from 'superdough';
import { registerSoundfonts } from '@strudel/soundfonts';

let initialized = false;

export async function initSoundFonts() {
  if (initialized) return;
  initialized = true;

  registerSynthSounds();
  registerSoundfonts();
  await samples('github:tidalcycles/dirt-samples');
}