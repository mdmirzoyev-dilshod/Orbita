// Точка запуска «Орбиты». Если система остановлена (src/stopped.js → STOPPED: true),
// не запускаем ни сервер, ни бота, ни напоминания: отвечаем страницей «Система остановлена».
// Данные в базе не трогаются. Чтобы включить обратно — STOPPED: false и выложить.
const { STOPPED, since } = require('./stopped');
if (!STOPPED) { require('./server'); return; }
const http = require('http');
const page = `<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Орбита — система остановлена</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;font:16px/1.5 system-ui,sans-serif;background:#0e1230;color:#e8ebff}
main{max-width:420px;padding:24px;text-align:center}h1{font-size:22px;margin:0 0 8px}p{opacity:.75;margin:0}</style></head>
<body><main><h1>«Орбита» временно остановлена</h1><p>Система приостановлена владельцем${since ? ' ' + since : ''}. Данные сохранены. Работа возобновится после включения.</p></main></body></html>`;
http.createServer((req, res) => {
  if (req.url === '/healthz') { res.writeHead(200, { 'content-type': 'text/plain' }); return res.end('stopped'); }
  const api = req.url.startsWith('/api/');
  res.writeHead(503, { 'content-type': api ? 'application/json; charset=utf-8' : 'text/html; charset=utf-8', 'retry-after': '3600', 'cache-control': 'no-store' });
  res.end(api ? JSON.stringify({ error: '«Орбита» временно остановлена' }) : page);
}).listen(process.env.PORT || 3000, () => console.log('[orbita] система ОСТАНОВЛЕНА — сервер, бот и напоминания не запущены'));
