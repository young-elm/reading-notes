// 读书笔记系统 · 静态文件服务器
// 用法：node server.js
// 默认监听 80 端口；想换端口：PORT=8080 node server.js（Windows: $env:PORT=8080; node server.js）
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 80;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8'
};

const server = http.createServer((req, res) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, 'http://' + (req.headers.host || 'localhost')).pathname);
  } catch (e) {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('400 Bad Request');
  }

  if (pathname === '/' || pathname === '') pathname = '/index.html';

  // 防目录穿越：解析后必须仍在 ROOT 之内
  const filePath = path.join(ROOT, path.normalize(pathname));
  if (!filePath.startsWith(ROOT + path.sep) && filePath !== ROOT) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('403 Forbidden');
  }

  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('404 Not Found: ' + pathname);
    }
    const type = MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
    res.writeHead(200, {
      'Content-Type': type,
      'Content-Length': stat.size,
      'Cache-Control': 'no-cache'
    });
    fs.createReadStream(filePath).pipe(res);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log('读书笔记系统已启动： http://0.0.0.0:' + PORT);
  console.log('本机访问： http://127.0.0.1:' + PORT);
  console.log('按 Ctrl+C 停止');
});

server.on('error', err => {
  if (err.code === 'EACCES') {
    console.error('端口 ' + PORT + ' 没有权限绑定。Linux 上用 root 运行，或换成 8080。');
  } else if (err.code === 'EADDRINUSE') {
    console.error('端口 ' + PORT + ' 已被占用，换个端口：PORT=8080 node server.js');
  } else {
    console.error('启动失败：', err.message);
  }
  process.exit(1);
});
