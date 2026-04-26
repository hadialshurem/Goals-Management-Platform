const fs = require('fs');
const path = require('path');

const indexPath = path.join(__dirname, 'dist', 'index.html');

if (fs.existsSync(indexPath)) {
  let content = fs.readFileSync(indexPath, 'utf-8');
  console.log('Removing crossorigin attributes from dist/index.html...');
  // Remove all crossorigin attributes which cause CORS issues on file:// protocol
  content = content.replace(/crossorigin/g, '');
  fs.writeFileSync(indexPath, content);
  console.log('Successfully patched dist/index.html');
} else {
  console.error('Error: dist/index.html not found!');
  process.exit(1);
}
