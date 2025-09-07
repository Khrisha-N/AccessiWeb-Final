import { API_KEY } from './config.js';

async function generateAltText(imageUrl) {
  const payload = {
    contents: [
      {
        parts: [
          {
            text: "Provide a detailed alt text description for this image."
          },
          {
            inlineData: {
              mimeType: "image/jpeg", // Assuming JPEG for now
              data: await fetch(imageUrl).then(res => res.arrayBuffer()).then(buffer => btoa(String.fromCharCode(...new Uint8Array(buffer))))
            }
          }
        ]
      }
    ],
    model: "gemini-2.5-flash-preview-05-20"
  };

  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${API_KEY}`;

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const result = await response.json();
    return result?.candidates?.[0]?.content?.parts?.[0]?.text || "Failed to generate alt text.";
  } catch (error) {
    console.error('Error generating alt text:', error);
    return "Error generating alt text.";
  }
}

export function initAltTextFeature(overlay) {
  overlay.shadow.querySelector('#aw-suggest-alt').addEventListener('click', async () => {
    const images = document.querySelectorAll('img:not([alt])');
    if (images.length === 0) {
      alert('No images without alt text found.');
      return;
    }

    for (const img of images) {
      const suggestedAlt = await generateAltText(img.src);
      const newAlt = prompt(`Suggested Alt Text for an image:`, suggestedAlt);
      if (newAlt) {
        img.alt = newAlt;
      }
    }
  });
}
