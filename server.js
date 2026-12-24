// Serveur Aetheria : envoie les fichiers du jeu et relaie les positions des joueurs.
const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 3000;
const MAX_PAR_SALON = 16;
const FICHIERS = {
  '/': ['index.html', 'text/html'],
  '/index.html': ['index.html', 'text/html'],
  '/story.js': ['story.js', 'text/javascript'],
  '/net.js': ['net.js', 'text/javascript'],
  '/world.js': ['world.js', 'text/javascript'],
  '/talk.js': ['talk.js', 'text/javascript'],
  '/models.js': ['models.js', 'text/javascript'],
  '/volcan.js': ['volcan.js', 'text/javascript'],
  '/perso.js': ['perso.js', 'text/javascript'],
  '/menu.js': ['menu.js', 'text/javascript'],
  '/chateau.js': ['chateau.js', 'text/javascript'],
  '/modele.js': ['modele.js', 'text/javascript'],
  '/models/perso.glb': ['models/perso.glb', 'model/gltf-binary'],
  '/models/meiko.glb': ['models/meiko.glb', 'model/gltf-binary'],
  '/models/selene.glb': ['models/selene.glb', 'model/gltf-binary'],
  '/models/aoi.glb': ['models/aoi.glb', 'model/gltf-binary'],
  '/models/riku.glb': ['models/riku.glb', 'model/gltf-binary'],
};

const server = http.createServer((req, res) => {
  const url = req.url.split('?')[0];
  const voix = url.match(/^\/voix\/([a-z0-9]+\.mp3)$/);
  const f = voix ? ['voix/' + voix[1], 'audio/mpeg'] : FICHIERS[url];
  if (!f || !fs.existsSync(path.join(__dirname, 'public', f[0]))) { res.writeHead(404); return res.end('Introuvable'); }
  res.writeHead(200, { 'Content-Type': f[1] + '; charset=utf-8', 'Cache-Control': 'no-cache' });
  fs.createReadStream(path.join(__dirname, 'public', f[0])).pipe(res);
});

const salons = new Map(); // nom -> Set de connexions
let numero = 0;
const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 2048 });

wss.on('connection', (ws, req) => {
  const nom = (new URL(req.url, 'http://x').searchParams.get('salon') || 'public').slice(0, 40);
  if (!salons.has(nom)) salons.set(nom, new Set());
  const salon = salons.get(nom);
  if (salon.size >= MAX_PAR_SALON) return ws.close(1013, 'Salon complet');
  ws.id = 'j' + ++numero;
  ws.etat = null;
  ws.vivant = true;
  salon.add(ws);
  ws.send(JSON.stringify({ you: ws.id }));
  ws.on('message', (data) => {
    try { const d = JSON.parse(data); if (d && typeof d === 'object') ws.etat = d; } catch (_) {}
  });
  ws.on('pong', () => { ws.vivant = true; });
  ws.on('error', () => {});
  ws.on('close', () => { salon.delete(ws); if (!salon.size) salons.delete(nom); });
});

setInterval(() => {
  for (const salon of salons.values()) {
    const msg = JSON.stringify({ peers: [...salon].map((w) => ({ id: w.id, d: w.etat })) });
    for (const w of salon) if (w.readyState === 1 && w.bufferedAmount < 65536) w.send(msg);
  }
}, 100);

setInterval(() => {
  for (const w of wss.clients) {
    if (!w.vivant) { w.terminate(); continue; }
    w.vivant = false;
    w.ping();
  }
}, 30000);

server.listen(PORT, () => console.log(`Aetheria : http://localhost:${PORT}`));
