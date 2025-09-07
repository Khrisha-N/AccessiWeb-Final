export function initSpeechRecognition(overlay) {
  const micStatus = overlay.shadow.getElementById('aw-mic-status');
  if (!micStatus) return;

  // Browser API (webkitSpeechRecognition is needed for Chrome)
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    micStatus.textContent = "❌ Speech recognition not supported in this browser";
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.lang = "en-US";

  let listening = false;

  const toggleListening = () => {
    if (listening) {
      recognition.stop();
      listening = false;
      micStatus.textContent = "🎤 Mic off";
    } else {
      recognition.start();
      listening = true;
      micStatus.textContent = "🎤 Listening...";
    }
  };

  // Activate when user presses the TTS button + Shift
  const ttsBtn = overlay.shadow.getElementById("aw-tts");
  if (ttsBtn) {
    ttsBtn.addEventListener("dblclick", toggleListening); // double-click TTS button to toggle mic
  }

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript.trim();
    micStatus.textContent = `🎙️ "${transcript}"`;
    console.log("Voice command:", transcript);

    // Example simple command handling
    if (transcript.toLowerCase().includes("dark")) {
      document.documentElement.classList.toggle("aw-dark");
    }
  };

  recognition.onerror = (err) => {
    console.error("Speech recognition error:", err);
    micStatus.textContent = "⚠️ Mic error";
    listening = false;
  };

  recognition.onend = () => {
    listening = false;
    micStatus.textContent = "🎤 Mic off";
  };
}
