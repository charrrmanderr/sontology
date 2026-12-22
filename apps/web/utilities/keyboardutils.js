import shortcuts from '../keyboardshortcuts.json';

const shortcutBindings = [];
const pressedKeys = new Set();

function normalizeKey(event) {
  if (event.key === 'Meta') return 'Meta';
  return event.key;
}

export function getKeyboardShortcut(actionName) {
  const keys = shortcuts[actionName];
  if (!keys) {
    throw new Error(`getKeyboardShortcut: no shortcut found for "${actionName}"`);
  }
  return keys;
}

export function registerKeyboardShortcut(keys, action) {
  if (!Array.isArray(keys) || keys.length === 0) {
    throw new Error('registerKeyboardShortcut: keys must be a non-empty array');
  }
  if (typeof action !== 'function') {
    throw new Error('registerKeyboardShortcut: action must be a function');
  }
  shortcutBindings.push({ keys, action });
}

window.addEventListener('keydown', (event) => {
  if (!event.metaKey) return;

  pressedKeys.add('Meta');
  pressedKeys.add(normalizeKey(event));

  // Match longest chords first so ['Meta', 'Enter', '.'] wins over ['Meta', 'Enter']
  const sorted = [...shortcutBindings].sort((a, b) => b.keys.length - a.keys.length);

  for (const binding of sorted) {
    const allPressed = binding.keys.every((k) => pressedKeys.has(k));
    if (allPressed) {
      event.preventDefault();
      binding.action();
      return;
    }
  }
});

window.addEventListener('keyup', (event) => {
  pressedKeys.delete(normalizeKey(event));
  if (!event.metaKey) {
    pressedKeys.clear();
  }
});

window.addEventListener('blur', () => {
  pressedKeys.clear();
});