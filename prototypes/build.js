// Inlines <!--INLINE:file.js--> markers so each prototype ships as one self-contained index.html.
// Usage: node prototypes/build.js
const fs = require('fs');
const path = require('path');
for (const dir of ['spin-rumble', 'echo-deep', 'paper-plane-day']) {
  const base = path.join(__dirname, dir);
  const src = path.join(base, 'index.src.html');
  if (!fs.existsSync(src)) continue;
  const html = fs.readFileSync(src, 'utf8').replace(/<!--INLINE:([\w.-]+)-->/g, (_, f) =>
    '<script>\n' + fs.readFileSync(path.join(base, f), 'utf8') + '\n</script>');
  fs.writeFileSync(path.join(base, 'index.html'), html);
  console.log('built', dir + '/index.html', (html.length / 1024).toFixed(1) + ' KB');
}
