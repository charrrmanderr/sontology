import { registerKeyboardShortcut } from './keyboardutils.js';

/**
 * Maps either a DOM button element OR a keyboard shortcut array
 * (from getKeyboardShortcut) to an action callback.
 */
export function mapInput(trigger, action) {
  if (typeof action !== 'function') {
    throw new Error('mapInput: action must be a function');
  }

  // Case 1: Button / DOM element
  if (trigger instanceof HTMLElement) {
    trigger.addEventListener('click', action);
    return;
  }

  // Case 2: Keyboard shortcut array (e.g. ['Meta', '.'])
  if (Array.isArray(trigger)) {
    registerKeyboardShortcut(trigger, action);
    return;
  }

  throw new Error(`mapInput: unsupported trigger (${trigger})`);
}