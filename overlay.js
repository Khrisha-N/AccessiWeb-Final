export class FloatingOverlay {
  constructor() {
    // avoid duplicates
    if (document.getElementById("floating-overlay-root")) return;

    // create container
    this.host = document.createElement("div");
    this.host.id = "floating-overlay-root";
    this.host.style.position = "fixed";
    this.host.style.bottom = "20px";
    this.host.style.right = "20px";
    this.host.style.zIndex = "999999";
    this.host.style.width = "300px";
    this.host.style.padding = "16px";
    this.host.style.background = "white";
    this.host.style.border = "1px solid #ccc";
    this.host.style.borderRadius = "12px";
    this.host.style.boxShadow = "0 4px 16px rgba(0,0,0,0.2)";

    // add content
    this.host.innerHTML = `
      <strong>Accessibility Tools</strong>
      <div style="margin-top:10px; display:flex; gap:8px;">
        <button id="darkModeBtn">🌙 Dark Mode</button>
        <button id="focusModeBtn">🎯 Focus Mode</button>
      </div>
    `;

    document.body.appendChild(this.host);

    // button logic
    this.host.querySelector("#darkModeBtn").addEventListener("click", () => {
      document.body.classList.toggle("dark-mode");
      if (document.body.classList.contains("dark-mode")) {
        document.body.style.background = "#111";
        document.body.style.color = "#eee";
      } else {
        document.body.style.background = "";
        document.body.style.color = "";
      }
    });

    this.host.querySelector("#focusModeBtn").addEventListener("click", () => {
      const main = document.querySelector("main") || document.body;
      [...document.body.children].forEach(el => {
        if (el !== this.host && el !== main) el.style.display = "none";
      });
    });
  }
}
