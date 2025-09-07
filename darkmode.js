// darkmode.js

/**
 * Toggles the dark mode on the entire page.
 * Uses a class on the body to apply styles.
 */
export function toggleDarkMode() {
  const isEnabled = document.body.classList.toggle('dark-mode');
  
  // This logic is for updating the button state, which should be in content.js
  // Let's assume content.js will handle updating the button's text and state.
  console.log(`Dark mode is now ${isEnabled ? 'ON' : 'OFF'}.`);
}