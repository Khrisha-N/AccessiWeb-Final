// highcontrast.js

/**
 * Toggles the high contrast mode on and off.
 */
export function toggleContrast() {
  document.documentElement.classList.toggle('aw-high-contrast');
  
  // Inject CSS styles if they haven't been injected already
  if (!document.getElementById('high-contrast-style')) {
    const style = document.createElement('style');
    style.id = 'high-contrast-style';
    style.innerHTML = `
      /* Force all backgrounds to black */
      html.aw-high-contrast,
      html.aw-high-contrast body,
      html.aw-high-contrast * {
        background-color: #000 !important;
        background-image: none !important;
      }
      
      /* Force all text to bright yellow for maximum visibility */
      html.aw-high-contrast *,
      html.aw-high-contrast body {
        color: #ffff00 !important;
      }
      
      /* Keep links a different color for navigation cues */
      html.aw-high-contrast a {
        color: #00ffff !important; /* Cyan for links */
      }
      
      /* Invert images and media to keep them visible */
      html.aw-high-contrast img,
      html.aw-high-contrast video,
      html.aw-high-contrast canvas {
        filter: invert(100%) !important;
      }
      
      /* Ensure the extension's floating window remains readable */
      #accessiweb-overlay {
        background-color: #000 !important;
        border: 2px solid #ffff00 !important;
      }
      #accessiweb-overlay button {
        background-color: #000 !important;
        color: #ffff00 !important;
        border: 1px solid #ffff00 !important;
      }
    `;
    document.head.appendChild(style);
  }
}