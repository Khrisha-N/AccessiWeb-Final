// focus.js

/**
 * Toggles the focus mode on and off.
 * Blurs the background and shows the page's main content in a modal popup.
 */
export function toggleFocusMode() {
  const overlay = document.getElementById('accessiweb-overlay');
  const mainContent = document.querySelector('article') || document.querySelector('main') || document.body;

  // Check if main content exists
  if (!mainContent) {
    console.warn("No main content found on this page.");
    return;
  }

  // Create the modal if it doesn't exist
  let focusModal = document.getElementById('aw-focus-modal');
  if (!focusModal) {
    focusModal = document.createElement('div');
    focusModal.id = 'aw-focus-modal';
    focusModal.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0,0,0,0.8);
      display: none;
      align-items: center;
      justify-content: center;
      z-index: 2147483647;
    `;
    focusModal.innerHTML = `
      <div id="aw-focus-content" style="background:#fff; color:#000; padding:20px; max-width:80%; max-height:80%; overflow:auto; border-radius:12px;">
        <button id="aw-focus-close" style="float:right; cursor:pointer; background:none; border:none; font-size:20px;">&times;</button>
        <div id="aw-focus-text"></div>
      </div>
    `;
    document.body.appendChild(focusModal);

    // Event listener to close the modal
    document.getElementById('aw-focus-close').addEventListener('click', () => {
      focusModal.style.display = 'none';
      if (overlay) overlay.style.display = 'flex';
      document.body.style.filter = 'none';
      document.body.style.pointerEvents = 'auto';
    });
  }

  // Toggle the state of the modal
  if (focusModal.style.display === 'flex') {
    focusModal.style.display = 'none';
    if (overlay) overlay.style.display = 'flex';
    document.body.style.filter = 'none';
    document.body.style.pointerEvents = 'auto';
  } else {
    // Populate the modal with the main page content
    const modalTextContent = document.getElementById('aw-focus-text');
    modalTextContent.innerHTML = mainContent.innerHTML;
    
    // Blur the background
    document.body.style.filter = 'blur(5px)';
    document.body.style.pointerEvents = 'none';
    
    // Hide the floating window so it doesn't get blurred
    if (overlay) overlay.style.display = 'none';
    
    // Show the modal
    focusModal.style.display = 'flex';
  }
}