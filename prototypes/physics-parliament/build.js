// Inlines sim.js and game.js into index.html. Usage: node build.js
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, 'index.src.html'), 'utf8').replace(/<!--INLINE:([\w.-]+)-->/g, (_, f) =>
  '<script>\n' + fs.readFileSync(path.join(__dirname, f), 'utf8') + '\n</script>');
fs.writeFileSync(path.join(__dirname, 'index.html'), html);
console.log('built index.html', (html.length / 1024).toFixed(1) + ' KB');
