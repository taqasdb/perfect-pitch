const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const APP_DIR = path.resolve(__dirname, 'app');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

const server = http.createServer((req, res) => {
  let safePath;
  try {
    safePath = decodeURIComponent(req.url.split('?')[0]);
    if (safePath.includes('\0')) throw new Error('null byte');
  } catch (e) {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('400 Bad Request');
    return;
  }

  if (safePath === '/') {
    safePath = '/index.html';
  }

  const relativePath = safePath.replace(/^\/+/, '');
  const filePath = path.resolve(APP_DIR, relativePath);

  // Chặn truy cập thoát ra ngoài thư mục pitch/app
  if (!filePath.startsWith(APP_DIR + path.sep) && filePath !== APP_DIR) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('403 Forbidden');
    return;
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 Not Found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const isCodeOrDoc = ['.html', '.css', '.js'].includes(ext);

    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': isCodeOrDoc ? 'no-cache' : 'public, max-age=3600',
    });

    fs.createReadStream(filePath).pipe(res);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Perfect Pitch Trainer running at http://localhost:${PORT}`);
});