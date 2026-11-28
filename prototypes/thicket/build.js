// Builds a single self-contained index.html: inlines sim.js and game.js into index.src.html.   Usage: node build.js
const fs = require('fs'), path = require('path'), D = __dirname;
const js = f => '<script>\n' + fs.readFileSync(path.join(D, f), 'utf8') + '\n</script>';
const html = fs.readFileSync(path.join(D, 'index.src.html'), 'utf8').replace('<!--SCRIPTS-->', js('sim.js') + '\n' + js('game.js'));
fs.writeFileSync(path.join(D, 'index.html'), html);
console.log('built index.html', (html.length / 1024).toFixed(1) + ' KB');
