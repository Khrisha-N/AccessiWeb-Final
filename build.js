const esbuild = require('esbuild');
const fs = require('fs');
const path = require('path');

const distDir = path.join(__dirname, 'dist');
if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir);
}

// Bundle all shared files starting from the content script logic
esbuild.build({
  entryPoints: [path.join(__dirname, '../extension/content.js')],
  bundle: true,
  outfile: path.join(distDir, 'aw.bundle.js'),
  format: 'iife', // Immediately-invoked function expression
  minify: true,
}).then(() => {
  console.log('✅ Bundle created at bookmarklet/dist/aw.bundle.js');

  // Create the final bookmarklet string
  const loaderContent = `
    (function(){
      if(window.accessiWeb) { console.log('AccessiWeb already loaded.'); return; }
      const s = document.createElement('script');
      s.src = "https://YOUR-CDN-URL/aw.bundle.js"; /* <-- IMPORTANT: REPLACE THIS URL */
      document.head.appendChild(s);
    })();
  `;

  // FIXED: The string needs to be properly quoted.
  const bookmarklet = `javascript:${encodeURIComponent(loaderContent.trim())}`;
  const bookmarkletPath = path.join(distDir, 'bookmarklet.txt');
  fs.writeFileSync(bookmarkletPath, bookmarklet);
  console.log('✅ Bookmarklet code saved to bookmarklet/dist/bookmarklet.txt');
  console.log('\nNext steps:');
  console.log('1. Upload "aw.bundle.js" to a CDN or web host.');
  console.log('2. Replace "https://YOUR-CDN-URL/aw.bundle.js" in the bookmarklet code.');
  console.log('3. Copy the code from "bookmarklet.txt" and use it as a bookmark URL.');

}).catch(() => process.exit(1));