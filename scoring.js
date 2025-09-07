// Scans the page for accessibility violations using axe-core and computes a score.

// Ensures the axe-core script is loaded only once.
let axePromise = null;
async function loadAxe() {
  if (window.axe) return;
  if (!axePromise) {
      axePromise = new Promise((resolve, reject) => {
          const script = document.createElement('script');
          script.src = chrome.runtime.getURL('vendor/axe.min.js');
          script.onload = resolve;
          script.onerror = reject;
          document.documentElement.appendChild(script);
      });
  }
  return axePromise;
}

function computeScore(violations) {
  const base = 100;
  const impactWeights = { minor: 2, moderate: 4, serious: 8, critical: 12 };
  let penalty = 0;
  for (const v of violations) {
    const weight = impactWeights[v.impact] ?? 4;
    penalty += weight;
  }
  return Math.max(0, Math.round(base - penalty));
}

const impactEmojis = {
  critical: '🚨',
  serious: '⚠',
  moderate: '🔍',
  minor: 'ℹ'
};

function formatViolations(violations) {
  if (violations.length === 0) return '<p style="color:green;font-weight:bold;">✅ No automated issues found!</p>';

  const grouped = violations.reduce((acc, v) => {
    acc[v.impact] = [...(acc[v.impact] || []), v];
    return acc;
  }, {});

  return ['critical', 'serious', 'moderate', 'minor'].map(impact => {
    if (!grouped[impact]) return '';
    return `
      <h3 style="margin:16px 0 8px;font-size:16px;">${impactEmojis[impact]} ${impact.charAt(0).toUpperCase() + impact.slice(1)} (${grouped[impact].length})</h3>
      ${grouped[impact].map(v => `
        <div style="margin:.5rem 0; padding-left: 8px; border-left: 3px solid #ddd;">
          <strong>${v.id}</strong>: ${v.help}
          <div style="font-size:11px;color:#666;">${v.nodes.length} element(s) affected. <a href="${v.helpUrl}" target="_blank">Learn more</a></div>
        </div>
      `).join('')}
    `;
  }).join('');
}

export function initScanner(overlay) {
  overlay.shadow.querySelector('#aw-score').addEventListener('click', () => {
    overlay.togglePanel('aw-score', (async () => {
      await loadAxe();
      const results = await window.axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }
      });
      const score = computeScore(results.violations);

      return `
        <h2 id="aw-panel-title" style="margin-top:0;">Accessibility Score: ${score}/100</h2>
        ${formatViolations(results.violations)}
        <p style="font-size:12px;margin-top:16px;border-top:1px solid #eee;padding-top:8px;">
          Powered by axe-core. Automated checks can't find all issues. Manual testing is still required.
        </p>
      `;
    })());
  });
}