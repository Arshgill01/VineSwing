// Builds a single self-contained index.html.   Usage: node build.js   (run node gen.js first to regenerate data.js)
const fs = require('fs'), path = require('path'), D = __dirname;
const js = f => '<script>\n' + fs.readFileSync(path.join(D, f), 'utf8') + '\n</script>';
const files = ['sim.js', 'data.js', 'render.js', 'backend.js', 'app.js', 'play.js', 'editor.js'];
const html = fs.readFileSync(path.join(D, 'index.src.html'), 'utf8').replace('<!--SCRIPTS-->', files.map(js).join('\n'));
fs.writeFileSync(path.join(D, 'index.html'), html); console.log('built index.html', (html.length / 1024).toFixed(1) + ' KB');
