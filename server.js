const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 4173;
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.pdf': 'application/pdf',
};

const server = http.createServer((req, res) => {
  let rawUrl = req.url === '/' ? '/index.html' : req.url.split('?')[0];
  let decodedPath = '';
  try {
    decodedPath = decodeURIComponent(rawUrl);
  } catch (e) {
    decodedPath = rawUrl;
  }
  let filePath = path.join(__dirname, decodedPath);
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 Not Found: ' + decodedPath);
    } else {
      let ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 
        'Content-Type': MIME[ext] || 'application/octet-stream',
        'Cache-Control': 'no-cache'
      });
      if (req.method === 'HEAD') {
        res.end();
      } else {
        res.end(data);
      }
    }
  });
});

server.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
