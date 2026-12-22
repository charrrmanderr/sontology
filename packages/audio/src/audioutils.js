const NOTE_OFFSETS = {
  C: 0,
  D: 2,
  E: 4,
  F: 5,
  G: 7,
  A: 9,
  B: 11,
};

/**
 * Converts a musical note string (e.g., "C4", "A4", "F#3", "Bb5")
 * into its frequency in Hertz (equal temperament, A4 = 440 Hz).
 */
export function noteToHz(note) {
  if (typeof note !== 'string') {
    throw new Error(`Invalid note: expected a string, got ${typeof note}`);
  }

  const match = note.trim().match(/^([A-Ga-g])([#b]?)(-?\d+)$/);

  if (!match) {
    throw new Error(`Invalid note format: "${note}"`);
  }

  const [, letter, accidental, octaveStr] = match;
  let semitone = NOTE_OFFSETS[letter.toUpperCase()];

  if (accidental === '#') semitone += 1;
  if (accidental === 'b') semitone -= 1;

  const octave = parseInt(octaveStr, 10);
  const midi = (octave + 1) * 12 + semitone;

  return 440 * Math.pow(2, (midi - 69) / 12);
}