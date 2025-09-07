import { API_KEY } from './config.js'; // Import API key from config file

function base64ToArrayBuffer(base64) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes.buffer;
}

function pcmToWav(pcmData, sampleRate) {
  const pcm16 = new Int16Array(pcmData);
  const numChannels = 1;
  const numSamples = pcm16.length;

  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  let p = 0;

  function writeString(s) {
    for (let i = 0; i < s.length; i++) {
      view.setUint8(p++, s.charCodeAt(i));
    }
  }

  writeString('RIFF');
  view.setUint32(p, 36 + numSamples * 2, true); p += 4;
  writeString('WAVE');
  writeString('fmt ');
  view.setUint32(p, 16, true); p += 4;
  view.setUint16(p, 1, true); p += 2;
  view.setUint16(p, numChannels, true); p += 2;
  view.setUint32(p, sampleRate, true); p += 4;
  view.setUint32(p, sampleRate * numChannels * 2, true); p += 4;
  view.setUint16(p, numChannels * 2, true); p += 2;
  view.setUint16(p, 16, true); p += 2;
  writeString('data');
  view.setUint32(p, numSamples * 2, true); p += 4;

  for (let i = 0; i < numSamples; i++) {
    view.setInt16(p, pcm16[i], true);
    p += 2;
  }

  return new Blob([view], { type: 'audio/wav' });
}

async function getLLMAnswer(question) {
  const payload = {
    contents: [{ parts: [{ text: question }] }],
    tools: [{ "google_search": {} }],
  };

  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${API_KEY}`;

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`API Error: ${errorData.error.message}`);
    }

    const result = await response.json();
    const candidate = result.candidates?.[0];
    if (candidate && candidate.content?.parts?.[0]?.text) {
      return candidate.content.parts[0].text;
    }
    return 'Sorry, I could not find an answer.';
  } catch (error) {
    console.error('Error in getLLMAnswer:', error);
    throw new Error('Could not get an answer. Check your API key or network connection.');
  }
}

async function generateTTS(text) {
  const payload = {
    contents: [{ parts: [{ text: text }] }],
    generationConfig: {
      responseModalities: ["AUDIO"],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: "Fenrir" }
        }
      }
    },
    model: "gemini-2.5-flash-preview-tts"
  };

  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${API_KEY}`;

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`TTS API Error: ${errorData.error.message}`);
    }

    const result = await response.json();
    const part = result?.candidates?.[0]?.content?.parts?.[0];
    const audioData = part?.inlineData?.data;
    const mimeType = part?.inlineData?.mimeType;

    if (audioData && mimeType && mimeType.startsWith("audio/L16")) {
      const rateMatch = mimeType.match(/rate=(\d+)/);
      const sampleRate = rateMatch ? parseInt(rateMatch[1], 10) : 16000;
      const pcmData = base64ToArrayBuffer(audioData);
      const wavBlob = pcmToWav(pcmData, sampleRate);
      return URL.createObjectURL(wavBlob);
    }

    throw new Error("Failed to generate audio. Invalid response from API.");
  } catch (error) {
    console.error('Error in generateTTS:', error);
    throw new Error('Could not generate speech. Check your API key or network connection.');
  }
}

export function initQandA(overlay) {
  overlay.shadow.querySelector('#aw-qa').addEventListener('click', () => {
    overlay.togglePanel('aw-qa', (async () => {
      const formHtml = `
        <strong id="aw-panel-title">Ask a Question</strong>
        <p style="font-size:12px;color:#555;">Get a spoken answer to any question.</p>
        <div style="display:flex;flex-direction:column;gap:12px;margin-top:16px;">
          <textarea id="qa-input" placeholder="Type your question here..." style="width:100%;height:80px;padding:8px;border-radius:4px;border:1px solid #ccc;"></textarea>
          <button id="qa-ask-btn" style="padding:10px 16px;border:0;background:#007bff;color:white;border-radius:4px;cursor:pointer;">Get Answer</button>
          <div id="qa-status" style="font-size:12px;text-align:center;min-height:20px;"></div>
          <audio id="qa-audio" controls style="width:100%;display:none;"></audio>
        </div>
      `;
      return formHtml;
    })());
  });

  overlay.shadow.addEventListener('click', async (event) => {
    if (event.target.id === 'qa-ask-btn') {
      const panel = overlay.shadow.querySelector('#aw-panel');
      const input = panel.querySelector('#qa-input');
      const statusEl = panel.querySelector('#qa-status');
      const audioEl = panel.querySelector('#qa-audio');

      const question = input.value.trim();
      if (!question) {
        statusEl.textContent = 'Please enter a question.';
        return;
      }

      statusEl.textContent = 'Getting answer...';
      audioEl.style.display = 'none';
      audioEl.pause();

      try {
        const textAnswer = await getLLMAnswer(question);
        statusEl.textContent = 'Generating speech...';
        const audioUrl = await generateTTS(textAnswer);
        audioEl.src = audioUrl;
        audioEl.style.display = 'block';
        statusEl.textContent = 'Ready to play.';
        audioEl.play();
      } catch (e) {
        statusEl.textContent = `Error: ${e.message}`;
        console.error('Final error:', e);
      }
    }
  });
}
