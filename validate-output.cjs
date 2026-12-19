const fs = require('node:fs');
const path = require('node:path');

// Check that every local src/href/poster/url() in HTML and CSS points to a packaged file.
function validateOutput(root) {
  const files = new Set();
  function walk(folder) {
    for (const entry of fs.readdirSync(folder, {withFileTypes: true})) {
      const file = path.join(folder, entry.name);
      if (entry.isDirectory()) walk(file);
      else files.add(path.relative(root, file).split(path.sep).join('/'));
    }
  }
  walk(root);
  for (const file of files) {
    if (!/\.(html|css)$/.test(file)) continue;
    const text = fs.readFileSync(path.join(root, file), 'utf8');
    const references = [...text.matchAll(/(?:src|href|poster)=["']([^"']+)["']|url\(["']?([^)'"\s]+)["']?\)/g)].map(m => m[1] || m[2]);
    for (const ref of references) {
      if (/^(?:[a-z]+:|\/\/|#)/i.test(ref)) continue;
      const pathname = decodeURIComponent(ref.split(/[?#]/)[0]);
      if (!pathname) continue;
      const resolved = path.posix.normalize(path.posix.join(path.posix.dirname(file), pathname));
      if (!files.has(resolved)) throw new Error(`Missing asset or filename case mismatch: ${file} -> ${ref}`);
    }
  }
  return files.size;
}
module.exports = {validateOutput};
