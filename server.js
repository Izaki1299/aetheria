// Serveur Aetheria sécurisé : envoie les fichiers du jeu, protège contre les attaques HTTP/WS et valide les états des joueurs.
const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 3000;
const MAX_PAR_SALON = 16;
const MAX_CONNEXIONS_PAR_IP = 4;      // Limite anti-flood de connexions par IP
const MAX_MESSAGES_PAR_SECONDE = 25;  // Rate limit WebSocket (le client envoie ~10-15 msg/s)
const MAX_HTTP_PAR_MINUTE = 180;      // Rate limit requêtes HTTP par IP
const VITESSE_MAX_PAR_SEC = 65;       // Distance maximale tolérée par seconde (inclut vol rapide en dragon)

const FICHIERS = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/index.html': ['index.html', 'text/html; charset=utf-8'],
  '/story.js': ['story.js', 'text/javascript; charset=utf-8'],
  '/net.js': ['net.js', 'text/javascript; charset=utf-8'],
  '/world.js': ['world.js', 'text/javascript; charset=utf-8'],
  '/talk.js': ['talk.js', 'text/javascript; charset=utf-8'],
  '/models.js': ['models.js', 'text/javascript; charset=utf-8'],
  '/volcan.js': ['volcan.js', 'text/javascript; charset=utf-8'],
  '/perso.js': ['perso.js', 'text/javascript; charset=utf-8'],
  '/menu.js': ['menu.js', 'text/javascript; charset=utf-8'],
  '/chateau.js': ['chateau.js', 'text/javascript; charset=utf-8'],
  '/modele.js': ['modele.js', 'text/javascript; charset=utf-8'],
  '/models/perso.glb': ['models/perso.glb', 'model/gltf-binary'],
  '/models/dragon.glb': ['models/dragon.glb', 'model/gltf-binary'],
  '/models/meiko.glb': ['models/meiko.glb', 'model/gltf-binary'],
  '/models/selene.glb': ['models/selene.glb', 'model/gltf-binary'],
  '/models/aoi.glb': ['models/aoi.glb', 'model/gltf-binary'],
  '/models/riku.glb': ['models/riku.glb', 'model/gltf-binary'],
};

const PUBLIC_DIR = path.resolve(__dirname, 'public');
const httpCompteur = new Map(); // ip -> { count, reset }
const wsParIp = new Map();      // ip -> count

function getClientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) {
    return fwd.split(',')[0].trim().slice(0, 64);
  }
  return (req.socket && req.socket.remoteAddress) || 'unknown';
}

// Nettoie une chaîne de texte (anti-XSS et anti-pollution de prototype)
function nettoyerTexte(val, maxLen = 32) {
  if (typeof val !== 'string') return '';
  return val
    .replace(/[<>"'`&\/\x00-\x1F\x7F]/g, '')
    .trim()
    .slice(0, maxLen);
}

// Valide un nombre fini dans un intervalle autorisé
function validerNombre(val, min, max, defaut = 0) {
  if (typeof val !== 'number' || !Number.isFinite(val)) return defaut;
  if (val < min) return min;
  if (val > max) return max;
  return Math.round(val * 1000) / 1000;
}

// Valide et assainit l'objet d'état envoyé par un joueur (anti-injection, anti-NaN, anti-téléportation)
function assainirEtat(brut, ancienEtat, dtSec) {
  if (!brut || typeof brut !== 'object' || Array.isArray(brut)) return null;

  // Protection contre Prototype Pollution (__proto__, constructor, prototype)
  const propre = Object.create(null);

  const clesAutorisees = Object.keys(brut).slice(0, 25);
  for (const cle of clesAutorisees) {
    if (cle === '__proto__' || cle === 'constructor' || cle === 'prototype') continue;
    const v = brut[cle];

    if (typeof v === 'number') {
      // Bornage des coordonnées du monde et des angles/statistiques
      if (cle === 'x' || cle === 'z') {
        propre[cle] = validerNombre(v, -2500, 2500, 0);
      } else if (cle === 'y') {
        propre[cle] = validerNombre(v, -50, 800, 0);
      } else {
        propre[cle] = validerNombre(v, -10000, 10000, 0);
      }
    } else if (typeof v === 'boolean') {
      propre[cle] = v;
    } else if (typeof v === 'string') {
      const maxL = (cle === 'chat' || cle === 'msg' || cle === 'text') ? 140 : 32;
      propre[cle] = nettoyerTexte(v, maxL);
    } else if (Array.isArray(v) && v.length <= 12) {
      propre[cle] = v.map((item) =>
        typeof item === 'number'
          ? validerNombre(item, -10000, 10000, 0)
          : typeof item === 'string'
          ? nettoyerTexte(item, 24)
          : Boolean(item)
      );
    }
  }

  // Vérification anti-téléportation / speedhack sur les coordonnées (x, z)
  if (
    ancienEtat &&
    typeof ancienEtat.x === 'number' &&
    typeof ancienEtat.z === 'number' &&
    typeof propre.x === 'number' &&
    typeof propre.z === 'number'
  ) {
    const dx = propre.x - ancienEtat.x;
    const dz = propre.z - ancienEtat.z;
    const dist = Math.hypot(dx, dz);
    const maxDist = Math.max(25, VITESSE_MAX_PAR_SEC * Math.max(dtSec, 0.2));
    if (dist > maxDist) {
      // Ramène le joueur à la distance maximale autorisée au lieu de le laisser se téléporter
      const ratio = maxDist / dist;
      propre.x = Math.round((ancienEtat.x + dx * ratio) * 1000) / 1000;
      propre.z = Math.round((ancienEtat.z + dz * ratio) * 1000) / 1000;
    }
  }

  return propre;
}

const server = http.createServer((req, res) => {
  // En-têtes de sécurité HTTP (anti-XSS, anti-clickjacking, anti-MIME sniffing)
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self' https://cdn.jsdelivr.net https://unpkg.com; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.jsdelivr.net https://unpkg.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self' ws: wss:; media-src 'self' blob:;"
  );

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Méthode non autorisée');
  }

  // Limitation de débit HTTP par IP
  const ip = getClientIp(req);
  const now = Date.now();
  let rec = httpCompteur.get(ip);
  if (!rec || now > rec.reset) {
    rec = { count: 0, reset: now + 60000 };
    httpCompteur.set(ip, rec);
  }
  rec.count++;
  if (rec.count > MAX_HTTP_PAR_MINUTE) {
    res.writeHead(429, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Trop de requêtes');
  }

  const url = (req.url || '/').split('?')[0];
  const voix = url.match(/^\/voix\/([a-z0-9]{1,32}\.mp3)$/);
  const f = voix ? ['voix/' + voix[1], 'audio/mpeg'] : FICHIERS[url];
  if (!f) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Introuvable');
  }

  // Vérification anti-Path Traversal (le fichier doit rester strictement dans /public)
  const fullPath = path.resolve(PUBLIC_DIR, f[0]);
  if (!fullPath.startsWith(PUBLIC_DIR + path.sep) || !fs.existsSync(fullPath)) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Introuvable');
  }

  res.writeHead(200, { 'Content-Type': f[1], 'Cache-Control': 'no-cache' });
  if (req.method === 'HEAD') return res.end();
  fs.createReadStream(fullPath).pipe(res);
});

const salons = new Map(); // nom -> Set de connexions
let numero = 0;
const wss = new WebSocketServer({
  server,
  path: '/ws',
  maxPayload: 2048,
  verifyClient: (info, done) => {
    const ip = getClientIp(info.req);
    const nb = wsParIp.get(ip) || 0;
    if (nb >= MAX_CONNEXIONS_PAR_IP) {
      return done(false, 429, 'Trop de connexions simultanées');
    }
    done(true);
  },
});

wss.on('connection', (ws, req) => {
  const ip = getClientIp(req);
  wsParIp.set(ip, (wsParIp.get(ip) || 0) + 1);

  let nomRaw = 'public';
  try {
    nomRaw = new URL(req.url, 'http://x').searchParams.get('salon') || 'public';
  } catch (_) {}
  const nom = nettoyerTexte(nomRaw, 32).replace(/[^a-zA-Z0-9_-]/g, '') || 'public';

  if (!salons.has(nom)) salons.set(nom, new Set());
  const salon = salons.get(nom);
  if (salon.size >= MAX_PAR_SALON) {
    wsParIp.set(ip, Math.max(0, (wsParIp.get(ip) || 1) - 1));
    return ws.close(1013, 'Salon complet');
  }

  ws.id = 'j' + ++numero;
  ws.etat = null;
  ws.vivant = true;
  ws.dernierMaj = Date.now();
  ws.msgCount = 0;
  ws.msgWindow = Date.now();
  salon.add(ws);

  ws.send(JSON.stringify({ you: ws.id }));

  ws.on('message', (data) => {
    const now = Date.now();
    // Rate limit anti-spam WebSocket
    if (now - ws.msgWindow >= 1000) {
      ws.msgWindow = now;
      ws.msgCount = 0;
    }
    ws.msgCount++;
    if (ws.msgCount > MAX_MESSAGES_PAR_SECONDE) {
      ws.close(1008, 'Spam détecté');
      return;
    }

    try {
      const str = typeof data === 'string' ? data : data.toString('utf8');
      if (str.length > 2048) return;
      const brut = JSON.parse(str);
      const dtSec = (now - ws.dernierMaj) / 1000;
      const propre = assainirEtat(brut, ws.etat, dtSec);
      if (propre) {
        ws.etat = propre;
        ws.dernierMaj = now;
      }
    } catch (_) {}
  });

  ws.on('pong', () => {
    ws.vivant = true;
  });

  ws.on('error', () => {});

  ws.on('close', () => {
    salon.delete(ws);
    if (!salon.size) salons.delete(nom);
    const restant = (wsParIp.get(ip) || 1) - 1;
    if (restant <= 0) wsParIp.delete(ip);
    else wsParIp.set(ip, restant);
  });
});

setInterval(() => {
  for (const salon of salons.values()) {
    const msg = JSON.stringify({ peers: [...salon].map((w) => ({ id: w.id, d: w.etat })) });
    for (const w of salon) {
      if (w.readyState === 1 && w.bufferedAmount < 65536) w.send(msg);
    }
  }
}, 100);

setInterval(() => {
  const now = Date.now();
  for (const [ip, rec] of httpCompteur.entries()) {
    if (now > rec.reset) httpCompteur.delete(ip);
  }
  for (const w of wss.clients) {
    if (!w.vivant) {
      w.terminate();
      continue;
    }
    w.vivant = false;
    w.ping();
  }
}, 30000);

server.listen(PORT, () => console.log(`Aetheria sécurisé : http://localhost:${PORT}`));
