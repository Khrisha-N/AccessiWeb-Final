// content.js
// This script creates the overlay and serves as the central hub for the extension's features.
// All features are included in this single file for a simplified, error-free implementation.

// Create floating overlay container
function createOverlay() {
  const overlay = document.createElement("div");
  overlay.id = "accessiweb-overlay";
  overlay.style.position = "fixed";
  overlay.style.top = "20px";
  overlay.style.right = "20px";
  overlay.style.zIndex = "999999";
  overlay.style.background = "#fff";
  overlay.style.border = "2px solid #000";
  overlay.style.borderRadius = "12px";
  overlay.style.padding = "10px";
  overlay.style.boxShadow = "0 4px 12px rgba(0,0,0,0.2)";
  overlay.style.fontFamily = "Arial, sans-serif";
  overlay.style.display = "flex";
  overlay.style.flexDirection = "column";
  overlay.style.gap = "8px";
  overlay.style.width = "180px";

  // Buttons for all features and a select for voices
  overlay.innerHTML = `
    <button id="darkModeBtn">🌙 Dark Mode</button>
    <button id="focusModeBtn">🎯 Focus Mode</button>
    <button id="translateBtn">🌍 Translate</button>
    <button id="contrastBtn">🎨 High Contrast</button>
    <button id="scoreBtn">📊 Accessibility Score</button>
    <button id="checkAltBtn">🖼️ Check Alt</button>
    <div style="margin-top:10px;">
        <select id="aw-voice" style="width:100%;"></select>
    </div>
    <button id="readBtn">🔊 Read Text</button>
    <button id="stopBtn">⏹ Stop</button>
    <button id="speechBtn">🎤 Speech Input</button>
  `;

  document.body.appendChild(overlay);

  // Apply styles to all buttons
  overlay.querySelectorAll("button").forEach(btn => {
    btn.style.padding = "8px";
    btn.style.border = "none";
    btn.style.borderRadius = "8px";
    btn.style.cursor = "pointer";
    btn.style.background = "#007bff";
    btn.style.color = "white";
    btn.style.fontSize = "14px";
    btn.onmouseover = () => (btn.style.background = "#0056b3");
    btn.onmouseout = () => (btn.style.background = "#007bff");
  });

  return overlay;
}

// ---------- Feature Styles (Injected Once) ----------
(() => {
  const styleId = "dark-mode-style";
  if (!document.getElementById(styleId)) {
    const style = document.createElement("style");
    style.id = styleId;
    style.innerHTML = `
      body.dark-mode { background: #121212 !important; color: #f5f5f5 !important; }
      body.dark-mode :not(img, video, canvas, iframe) { background-color: transparent !important; color: #f5f5f5 !important; }
      body.dark-mode a { color: #90caf9 !important; }
      body.dark-mode img, body.dark-mode video, body.dark-mode canvas { filter: invert(1) hue-rotate(180deg) brightness(0.8); }
      body.dark-mode input, body.dark-mode textarea, body.dark-mode select, body.dark-mode button { background-color: #121212 !important; color: #f5f5f5 !important; border: 1px solid #f5f5f5 !important; }
    `;
    document.head.appendChild(style);
  }

  const contrastStyle = document.createElement("style");
  contrastStyle.id = "contrast-style";
  contrastStyle.innerHTML = `
    html.aw-high-contrast {
      background-color: #000 !important;
      background-image: none !important;
    }
    
    html.aw-high-contrast * {
      background-color: transparent !important;
      color: #ff0 !important;
    }

    html.aw-high-contrast a {
      color: #0ff !important;
    }
    
    html.aw-high-contrast img,
    html.aw-high-contrast video,
    html.aw-high-contrast canvas {
      filter: grayscale(1) invert(1) !important;
    }
    
    #accessiweb-overlay {
      background-color: #000 !important;
      border: 2px solid #ff0 !important;
      box-shadow: 0 4px 12px rgba(0,0,0,0.4) !important;
    }
    #accessiweb-overlay button {
      background-color: #333 !important;
      color: #ff0 !important;
      border: 1px solid #ff0 !important;
    }
  `;
  document.head.appendChild(contrastStyle);

  const focusStyle = document.createElement("style");
  focusStyle.id = "focus-mode-style";
  focusStyle.innerHTML = `
    body.aw-focus-mode > *:not(#aw-focus-modal):not(#accessiweb-overlay) {
        filter: blur(5px);
        pointer-events: none;
    }
  `;
  document.head.appendChild(focusStyle);

  const altCheckStyle = document.createElement("style");
  altCheckStyle.id = "alt-check-style";
  altCheckStyle.innerHTML = `
    img.aw-missing-alt {
      outline: 4px dashed red !important;
      outline-offset: 4px;
    }
  `;
  document.head.appendChild(altCheckStyle);
})();

// ---------- Core Feature Functions ----------
let voices = [];
function populateVoices() {
  const voiceSelect = document.getElementById('aw-voice');
  voices = window.speechSynthesis.getVoices();
  voiceSelect.innerHTML = '';
  voices.forEach((voice, i) => {
    const option = document.createElement('option');
    option.value = i;
    option.textContent = `${voice.name} — ${voice.lang}`;
    voiceSelect.appendChild(option);
  });
  if (voices.length === 0) {
    const option = document.createElement('option');
    option.textContent = 'No voices loaded';
    voiceSelect.appendChild(option);
  }
}
function getSelectedVoice() {
  const voiceSelect = document.getElementById('aw-voice');
  const selectedIndex = voiceSelect.selectedIndex;
  return voices[selectedIndex];
}

function toggleDarkMode() {
  document.body.classList.toggle("dark-mode");
}
function toggleContrast() {
  document.documentElement.classList.toggle('aw-high-contrast');
}
function toggleFocusMode() {
  const overlay = document.getElementById('accessiweb-overlay');
  const mainContent = document.querySelector('article') || document.querySelector('main') || document.querySelector('#content');
  
  if (!mainContent) {
    console.warn("No main content found on this page.");
    return;
  }
  
  const isFocusModeActive = document.body.classList.toggle('aw-focus-mode');
  
  if (isFocusModeActive) {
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
        display: flex;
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

      document.getElementById('aw-focus-close').addEventListener('click', toggleFocusMode);
    }
    
    const modalTextContent = document.getElementById('aw-focus-text');
    modalTextContent.innerHTML = mainContent.innerHTML;
    focusModal.style.display = 'flex';
  } else {
    const focusModal = document.getElementById('aw-focus-modal');
    if (focusModal) {
      focusModal.style.display = 'none';
    }
  }
}

function translatePage() {
  const lang = prompt("Enter language code (e.g. hi, te, ta, fr, es):", "hi");
  if (!lang) return;
  const script = document.createElement("script");
  script.src = `https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit`;
  document.body.appendChild(script);
  window.googleTranslateElementInit = function () {
    new google.translate.TranslateElement({ pageLanguage: "en", includedLanguages: lang }, "accessiweb-overlay");
  };
}

function checkAltText() {
  const images = document.querySelectorAll('img');
  let missingAltCount = 0;
  
  images.forEach(img => {
    let hasDescription = false;

    if (img.hasAttribute('alt') && img.alt.trim() !== '') {
      hasDescription = true;
    }
    
    const parentFigure = img.closest('figure');
    if (parentFigure) {
      const caption = parentFigure.querySelector('figcaption');
      if (caption && caption.textContent.trim() !== '') {
        hasDescription = true;
      }
    }

    if (hasDescription) {
      img.classList.remove('aw-missing-alt');
    } else {
      missingAltCount++;
      img.classList.add('aw-missing-alt');
    }
  });

  const totalImages = images.length;
  const describedImages = totalImages - missingAltCount;
  
  const message = `Found ${totalImages} images. ${describedImages} have a description, and ${missingAltCount} are missing one.`;
  console.log(message);
  alert(message);
}

function checkAccessibilityScore() {
  // A simplified check that counts common issues to provide a quick score
  let score = 100;
  const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
  if (headings.length === 0) {
    score -= 20; // Penalize for no headings
  } else if (!document.querySelector('h1')) {
    score -= 10; // Penalize for no H1
  }
  
  const missingAlts = document.querySelectorAll('img:not([alt])').length;
  if (missingAlts > 0) {
    score -= missingAlts * 5; // Penalize for each missing alt attribute
  }
  
  // A simple check for contrast (can be expanded)
  const bodyStyle = getComputedStyle(document.body);
  const color = bodyStyle.color;
  const bgColor = bodyStyle.backgroundColor;
  // This is a very rough check, but better than nothing
  if (color === 'rgb(0, 0, 0)' && bgColor === 'rgb(255, 255, 255)' ||
      color === 'rgb(255, 255, 255)' && bgColor === 'rgb(0, 0, 0)') {
    // High contrast is a good thing, no penalty
  } else {
    // This is a placeholder for a more complex check
    score -= 10;
  }
  
  score = Math.max(0, score);
  const message = `Accessibility Score: ${score}/100`;
  console.log(message);
  alert(message);
}

function readText() {
  if (window.speechSynthesis.paused) {
    window.speechSynthesis.resume();
    return;
  }
  
  const focusModal = document.getElementById('aw-focus-modal');
  let textToRead = '';

  if (focusModal && focusModal.style.display === 'flex') {
      const focusTextContent = focusModal.querySelector('#aw-focus-text');
      if (focusTextContent) {
          textToRead = focusTextContent.innerText;
      }
  } else {
      textToRead = window.getSelection().toString().trim() ||
          (document.querySelector('article') ? document.querySelector('article').innerText : document.body.innerText.slice(0, 500));
  }
  
  if (!textToRead) {
    console.warn("No text selected or content found to read!");
    return;
  }
  window.speechSynthesis.cancel();
  const selectedVoice = getSelectedVoice();
  const speech = new SpeechSynthesisUtterance(textToRead);
  if (selectedVoice) {
    speech.voice = selectedVoice;
  }
  speech.lang = selectedVoice?.lang || "en-US";
  window.speechSynthesis.speak(speech);
}
function stopReading() {
  window.speechSynthesis.pause();
}
function startSpeechRecognition() {
  if (!("webkitSpeechRecognition" in window)) {
    console.error("Speech Recognition not supported in this browser.");
    return;
  }
  // Initialize speech recognition and set properties
  const recognition = new webkitSpeechRecognition();
  recognition.continuous = true; // Keep listening
  recognition.interimResults = false; // Only return final results
  recognition.lang = "en-US";

  recognition.onresult = event => {
    // Get the final transcript and normalize it
    const transcript = event.results[event.results.length - 1][0].transcript.toLowerCase().trim();
    console.log("Recognized command:", transcript); // Log the recognized command

    // Use a more flexible switch statement for commands
    if (transcript.includes("dark mode")) {
      toggleDarkMode();
    } else if (transcript.includes("high contrast")) {
      toggleContrast();
    } else if (transcript.includes("read text")) {
      readText();
    } else if (transcript.includes("stop reading") || transcript.includes("stop")) {
      stopReading();
    } else if (transcript.includes("focus mode")) {
      toggleFocusMode();
    } else if (transcript.includes("accessibility score")) {
      checkAccessibilityScore();
    } else if (transcript.includes("translate")) {
      translatePage();
    } else if (transcript.includes("check alt")) {
      checkAltText();
    }
  };

  recognition.onend = () => {
    recognition.start();
  };

  recognition.start();
}

// ---------- Initialize Script and Attach Event Listeners ----------
const overlay = createOverlay();

document.getElementById("darkModeBtn").onclick = toggleDarkMode;
document.getElementById("focusModeBtn").onclick = toggleFocusMode;
document.getElementById("translateBtn").onclick = translatePage;
document.getElementById("contrastBtn").onclick = toggleContrast;
document.getElementById("scoreBtn").onclick = checkAccessibilityScore;
document.getElementById("readBtn").onclick = readText;
document.getElementById("stopBtn").onclick = stopReading;
document.getElementById("speechBtn").onclick = startSpeechRecognition;
document.getElementById("checkAltBtn").onclick = checkAltText;
window.speechSynthesis.onvoiceschanged = populateVoices;
populateVoices();