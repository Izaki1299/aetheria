const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const PUBLIC = path.join(__dirname, 'public');
const ADMIN_PASS = (process.env.ADMIN_PASS || crypto.randomBytes(9).toString('base64url')).trim();
if (!process.env.ADMIN_PASS) console.log('Mot de passe Chef (nouveau à chaque démarrage) : ' + ADMIN_PASS);
const essais = new Map(); // anti force brute : 5 échecs par IP toutes les 10 min
let echecs = 0, depuis = Date.now(); // plafond global : l'adresse IP annoncée peut être falsifiée
function passOk(p, ip) {
  if (Date.now() - depuis > 600000) { echecs = 0; depuis = Date.now(); }
  if (echecs >= 30) return false;
  const e = essais.get(ip) || { n: 0, t: Date.now() };
  if (Date.now() - e.t > 600000) { e.n = 0; e.t = Date.now(); }
  if (e.n >= 5) return false;
  const h = (x) => crypto.createHash('sha256').update(x).digest();
  if (crypto.timingSafeEqual(h(p), h(ADMIN_PASS))) return true;
  e.n++; echecs++; essais.set(ip, e); return false;
}

const SEC = {
  MAX_MSG_BYTES: 8192,
  MAX_MSG_PER_SEC: 35,
  MAX_CONN_PER_IP: 6,
  MAX_HTTP_PER_MIN: 300,
  MAX_PLAYERS_ROOM: 24,
  MAX_COORD: 5000,
  MAX_SPEED_PER_SEC: 95,
  TELEPORT_GRACE_MS: 2500
};

const FICHIERS = {
  '/': 'index.html',
  '/index.html': 'index.html',
  '/perso.js': 'perso.js',
  '/world.js': 'world.js',
  '/talk.js': 'talk.js',
  '/story.js': 'story.js',
  '/menu.js': 'menu.js',
  '/net.js': 'net.js',
  '/chateau.js': 'chateau.js',
  '/volcan.js': 'volcan.js',
  '/ennemis.js': 'ennemis.js',
  '/maisons3d.js': 'maisons3d.js',
  '/cite.js': 'cite.js',
  '/rig.js': 'rig.js',
  '/modele.js': 'modele.js',
  '/monde.js': 'monde.js',
  '/pnj.js': 'pnj.js',
  '/vroid.js': 'vroid.js',
  '/ville.js': 'ville.js',
  '/resto.js': 'resto.js',
  '/romance.js': 'romance.js',
  '/difficulte.js': 'difficulte.js',
  '/models/shop.glb': 'models/shop.glb',
  '/models/izakaya/counter.glb': 'models/izakaya/counter.glb',
  '/models/izakaya/tile.glb': 'models/izakaya/tile.glb',
  '/models/izakaya/banner.glb': 'models/izakaya/banner.glb',
  '/models/izakaya/stove.glb': 'models/izakaya/stove.glb',
  '/models/izakaya/ramen.glb': 'models/izakaya/ramen.glb',
  '/models/izakaya/crate.glb': 'models/izakaya/crate.glb',
  '/models/izakaya/knife.glb': 'models/izakaya/knife.glb',
  '/models/izakaya/light.glb': 'models/izakaya/light.glb',

  '/models/maison0.glb': 'models/maison0.glb',
  '/models/maison1.glb': 'models/maison1.glb',
  '/models/maison2.glb': 'models/maison2.glb',
  '/models/maison3.glb': 'models/maison3.glb',

  '/models/hab0.glb': 'models/hab0.glb',
  '/models/hab1.glb': 'models/hab1.glb',
  '/models/hab2.glb': 'models/hab2.glb',
  '/models/hab3.glb': 'models/hab3.glb',
  '/models/hab4.glb': 'models/hab4.glb',
  '/models/hab5.glb': 'models/hab5.glb',
  '/models/hab6.glb': 'models/hab6.glb',
  '/models/hab7.glb': 'models/hab7.glb',

  '/models.js': 'models.js',
  '/models/perso.glb': 'models/perso.glb',
  '/models/dragon.glb': 'models/dragon.glb',
  '/models/meiko.glb': 'models/meiko.glb',
  '/models/selene.glb': 'models/selene.glb',
  '/models/aoi.glb': 'models/aoi.glb',
  '/models/riku.glb': 'models/riku.glb'
};

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.glb': 'model/gltf-binary',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav'
};

const ipHttpHits = new Map();
const ipWsCount = new Map();
const bannedIPs = new Set();

setInterval(() => ipHttpHits.clear(), 60_000).unref();

function getClientIP(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) {
    return fwd.split(',')[0].trim().slice(0, 64);
  }
  return (req.socket && req.socket.remoteAddress) || 'unknown';
}

function nettoyerTexte(str, maxLen = 64) {
  if (typeof str !== 'string') return '';
  return str
    .replace(/[\u0000-\u001F\u007F<>"'&]/g, '')
    .trim()
    .slice(0, maxLen);
}

function bornerNombre(n, min, max, fallback = 0) {
  if (typeof n !== 'number' || !Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function assainirEtat(raw, client) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const clean = {};
  const now = Date.now();
  const dt = Math.max(0.016, (now - (client.lastStateTime || now)) / 1000);
  client.lastStateTime = now;

  for (const [k, v] of Object.entries(raw)) {
    if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
    if (typeof k !== 'string' || k.length > 32) continue;

    if (typeof v === 'number') {
      clean[k] = bornerNombre(v, -SEC.MAX_COORD, SEC.MAX_COORD, 0);
    } else if (typeof v === 'boolean') {
      clean[k] = v;
    } else if (typeof v === 'string') {
      clean[k] = nettoyerTexte(v, 48);
    }
  }

  if (client.frozen && client.lastPos) {
    clean.x = client.lastPos.x;
    clean.y = client.lastPos.y;
    clean.z = client.lastPos.z;
    return clean;
  }

  if (typeof clean.x === 'number' && typeof clean.z === 'number') {
    const grace = (now - client.joinedAt) < SEC.TELEPORT_GRACE_MS || (now - (client.tpGraceUntil || 0)) < 0;
    if (!grace && client.lastPos && !client.isAdmin) {
      const dx = clean.x - client.lastPos.x;
      const dz = clean.z - client.lastPos.z;
      const dist = Math.hypot(dx, dz);
      const maxDist = SEC.MAX_SPEED_PER_SEC * Math.min(dt, 1.0) + 12;
      if (dist > maxDist) {
        const ratio = maxDist / dist;
        clean.x = client.lastPos.x + dx * ratio;
        clean.z = client.lastPos.z + dz * ratio;
      }
    }
    client.lastPos = {
      x: clean.x,
      y: typeof clean.y === 'number' ? clean.y : 0,
      z: clean.z
    };
  }

  return clean;
}

const server = http.createServer((req, res) => {
  const ip = getClientIP(req);
  if (bannedIPs.has(ip)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Accès refusé : vous avez été banni par l’administrateur.');
  }

  const hits = (ipHttpHits.get(ip) || 0) + 1;
  ipHttpHits.set(ip, hits);
  if (hits > SEC.MAX_HTTP_PER_MIN) {
    res.writeHead(429, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Trop de requêtes.');
  }

  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader(
    'Content-Security-Policy',
    "default-src * 'unsafe-inline' 'unsafe-eval' data: blob: ws: wss:;"
  );

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405);
    return res.end('Méthode non autorisée');
  }

  const urlPath = (req.url || '/').split('?')[0];
  const videoFiles = {
    '/cinematiques/maya-hikari-01.mp4': 'cinematiques/maya-hikari-01.mp4',
    '/cinematiques/maya-hikari-02.mp4': 'cinematiques/maya-hikari-02.mp4'
  };
  const isVideoFile = Object.prototype.hasOwnProperty.call(videoFiles, urlPath);
  const rel = videoFiles[urlPath] || FICHIERS[urlPath] || (/^(\/[A-Za-z0-9_-]+)+\.(js|json|glb|mp3|ogg|wav|png|jpg|gif)$/.test(urlPath) ? urlPath.slice(1) : null);
  if (!rel) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Introuvable');
  }

  const file = isVideoFile ? path.resolve(__dirname, rel) : path.resolve(PUBLIC, rel);
  const safePublic = file.startsWith(PUBLIC + path.sep);
  const safeVideo = isVideoFile && file.startsWith(path.resolve(__dirname, 'cinematiques') + path.sep);
  if (!safePublic && !safeVideo) {
    res.writeHead(403);
    return res.end('Accès interdit');
  }

  fs.stat(file, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Fichier absent');
    }
    const type = path.extname(file).toLowerCase() === '.mp4' ? 'video/mp4' : (TYPES[path.extname(file)] || 'application/octet-stream');
    const range = req.headers.range;
    if (type === 'video/mp4' && range) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(range);
      if (!match) { res.writeHead(416, { 'Content-Range': `bytes */${stat.size}` }); return res.end(); }
      let start = match[1] ? Number(match[1]) : 0;
      let end = match[2] ? Number(match[2]) : stat.size - 1;
      if (!match[1] && match[2]) { const suffix = Number(match[2]); start = Math.max(0, stat.size - suffix); end = stat.size - 1; }
      if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start < 0 || start >= stat.size || end < start) {
        res.writeHead(416, { 'Content-Range': `bytes */${stat.size}` }); return res.end();
      }
      end = Math.min(end, stat.size - 1);
      res.writeHead(206, { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Content-Range': `bytes ${start}-${end}/${stat.size}`, 'Content-Length': end - start + 1, 'Cache-Control': 'public, max-age=3600' });
      if (req.method === 'HEAD') return res.end();
      return fs.createReadStream(file, { start, end }).pipe(res);
    }
    res.writeHead(200, { 'Content-Type': type, 'Content-Length': stat.size, ...(type === 'video/mp4' ? { 'Accept-Ranges': 'bytes' } : {}), 'Cache-Control': 'no-cache' });
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(file).pipe(res);
  });
});

const rooms = new Map();
const lockedRooms = new Set();

function wsSend(socket, text) {
  if (!socket || socket.destroyed || !socket.writable) return;
  const payload = Buffer.from(text, 'utf8');
  let header;
  if (payload.length < 126) {
    header = Buffer.from([0x81, payload.length]);
  } else if (payload.length < 65536) {
    header = Buffer.alloc(4);
    header[0] = 0x81;
    header[1] = 126;
    header.writeUInt16BE(payload.length, 2);
  } else {
    return;
  }
  try {
    socket.write(Buffer.concat([header, payload]));
  } catch (e) {}
}

function wsClose(socket, code = 1000) {
  if (!socket || socket.destroyed) return;
  try {
    const buf = Buffer.alloc(4);
    buf[0] = 0x88;
    buf[1] = 2;
    buf.writeUInt16BE(code, 2);
    socket.write(buf);
  } catch (e) {}
  socket.destroy();
}

function broadcast(room, msg, exceptId) {
  const set = rooms.get(room);
  if (!set) return;
  for (const c of set) {
    if (c.id !== exceptId) wsSend(c.socket, msg);
  }
}

function getPlayersSnapshot(room) {
  const set = rooms.get(room);
  if (!set) return [];
  const list = [];
  for (const c of set) {
    list.push({
      id: c.id,
      name: c.playerName || ('Joueur #' + c.id),
      isAdmin: !!c.isAdmin,
      frozen: !!c.frozen,
      ip: c.ip ? c.ip.replace(/(\d+)\.(\d+)$/, 'xxx.xxx') : 'local',
      x: c.lastPos ? Math.round(c.lastPos.x) : 0,
      y: c.lastPos ? Math.round(c.lastPos.y) : 0,
      z: c.lastPos ? Math.round(c.lastPos.z) : 0
    });
  }
  return list;
}

function findClientInRoom(room, targetId) {
  const set = rooms.get(room);
  if (!set) return null;
  for (const c of set) {
    if (c.id === targetId) return c;
  }
  return null;
}

let nextId = 1;

server.on('upgrade', (req, socket) => {
  const ip = getClientIP(req);
  if (bannedIPs.has(ip)) {
    socket.write('HTTP/1.1 403 Forbidden\r\n\r\n');
    return socket.destroy();
  }

  const key = req.headers['sec-websocket-key'];
  if (!key || typeof key !== 'string' || key.length > 64) {
    return socket.destroy();
  }

  const currentIpConns = ipWsCount.get(ip) || 0;
  if (currentIpConns >= SEC.MAX_CONN_PER_IP) {
    socket.write('HTTP/1.1 429 Too Many Connections\r\n\r\n');
    return socket.destroy();
  }

  const u = new URL(req.url || '/', 'http://localhost');
  const rawRoom = u.searchParams.get('salon') || 'monde';
  const room = rawRoom.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24) || 'monde';

  if (lockedRooms.has(room)) {
    socket.write('HTTP/1.1 423 Locked\r\n\r\n');
    return socket.destroy();
  }

  if (!rooms.has(room)) rooms.set(room, new Set());
  const roomSet = rooms.get(room);
  if (roomSet.size >= SEC.MAX_PLAYERS_ROOM) {
    socket.write('HTTP/1.1 503 Room Full\r\n\r\n');
    return socket.destroy();
  }

  ipWsCount.set(ip, currentIpConns + 1);

  const accept = crypto
    .createHash('sha1')
    .update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11')
    .digest('base64');

  socket.write(
    'HTTP/1.1 101 Switching Protocols\r\n' +
    'Upgrade: websocket\r\n' +
    'Connection: Upgrade\r\n' +
    'Sec-WebSocket-Accept: ' + accept + '\r\n\r\n'
  );

  const client = {
    id: String(nextId++),
    socket,
    ip,
    room,
    joinedAt: Date.now(),
    lastStateTime: Date.now(),
    lastPos: null,
    msgCount: 0,
    msgWindowStart: Date.now(),
    isAdmin: false,
    frozen: false,
    playerName: ''
  };
  roomSet.add(client);

  wsSend(socket, JSON.stringify({ t: 'welcome', id: client.id, room }));
  for (const other of roomSet) {
    if (other.id !== client.id && other.last) {
      wsSend(socket, JSON.stringify({ t: 'state', id: other.id, d: other.last }));
    }
  }

  let buf = Buffer.alloc(0);
  let cleaned = false;

  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    roomSet.delete(client);
    if (roomSet.size === 0) rooms.delete(room);
    const n = (ipWsCount.get(ip) || 1) - 1;
    if (n <= 0) ipWsCount.delete(ip);
    else ipWsCount.set(ip, n);
    broadcast(room, JSON.stringify({ t: 'leave', id: client.id }), client.id);
  };

  socket.on('data', chunk => {
    buf = Buffer.concat([buf, chunk]);
    if (buf.length > SEC.MAX_MSG_BYTES * 2) {
      cleanup();
      return wsClose(socket, 1009);
    }

    while (buf.length >= 2) {
      const opcode = buf[0] & 0x0f;
      const masked = (buf[1] & 0x80) !== 0;
      let len = buf[1] & 0x7f;
      let off = 2;

      if (!masked) {
        cleanup();
        return wsClose(socket, 1002);
      }
      if (len === 126) {
        if (buf.length < 4) return;
        len = buf.readUInt16BE(2);
        off = 4;
      } else if (len === 127) {
        cleanup();
        return wsClose(socket, 1009);
      }

      if (len > SEC.MAX_MSG_BYTES) {
        cleanup();
        return wsClose(socket, 1009);
      }

      const need = off + 4 + len;
      if (buf.length < need) return;

      const mask = buf.slice(off, off + 4);
      const data = Buffer.alloc(len);
      for (let i = 0; i < len; i++) data[i] = buf[off + 4 + i] ^ mask[i & 3];
      buf = buf.slice(need);

      if (opcode === 8) {
        cleanup();
        return socket.end();
      }
      if (opcode === 9) {
        try { socket.write(Buffer.from([0x8a, 0])); } catch (e) {}
        continue;
      }
      if (opcode !== 1) continue;

      const now = Date.now();
      if (now - client.msgWindowStart >= 1000) {
        client.msgWindowStart = now;
        client.msgCount = 0;
      }
      client.msgCount++;
      if (client.msgCount > SEC.MAX_MSG_PER_SEC) {
        cleanup();
        return wsClose(socket, 1008);
      }

      try {
        const m = JSON.parse(data.toString('utf8'));
        if (!m || typeof m !== 'object' || Array.isArray(m)) continue;

        if (m.t === 'admin_auth') {
          const passRecu = typeof m.pass === 'string' ? m.pass.trim() : '';
          if (passRecu && passOk(passRecu, ip)) {
            client.isAdmin = true;
            wsSend(socket, JSON.stringify({
              t: 'admin_ok',
              silent: !!m.silent,
              locked: lockedRooms.has(room),
              bannedCount: bannedIPs.size,
              players: getPlayersSnapshot(room)
            }));
          } else {
            wsSend(socket, JSON.stringify({ t: 'admin_err', msg: 'Mot de passe Chef incorrect.' }));
          }
          continue;
        }

        if (m.t === 'admin_cmd') {
          if (!client.isAdmin) {
            const passFallback = typeof m.pass === 'string' ? m.pass.trim() : '';
            if (passFallback && passOk(passFallback, ip)) {
              client.isAdmin = true;
            } else {
              wsSend(socket, JSON.stringify({ t: 'admin_reauth' }));
              continue;
            }
          }
          const cmd = String(m.cmd || '');
          const targetId = String(m.target || '');
          const target = targetId ? findClientInRoom(room, targetId) : null;

          if (cmd === 'list') {
            wsSend(socket, JSON.stringify({
              t: 'admin_players',
              locked: lockedRooms.has(room),
              bannedCount: bannedIPs.size,
              players: getPlayersSnapshot(room)
            }));
          } else if (cmd === 'kick' && target && target.id !== client.id) {
            const raison = nettoyerTexte(m.reason || 'Expulsé par le Chef', 80);
            wsSend(target.socket, JSON.stringify({ t: 'mod_action', action: 'kick', reason: raison }));
            setTimeout(() => wsClose(target.socket, 4001), 150);
            broadcast(room, JSON.stringify({ t: 'mod_announce', text: `⚡ ${target.playerName || 'Joueur #' + target.id} a été expulsé par le Chef !` }));
          } else if (cmd === 'ban' && target && target.id !== client.id) {
            if (target.ip && target.ip !== 'unknown') bannedIPs.add(target.ip);
            const raison = nettoyerTexte(m.reason || 'Banni définitivement par le Chef', 80);
            wsSend(target.socket, JSON.stringify({ t: 'mod_action', action: 'ban', reason: raison }));
            setTimeout(() => wsClose(target.socket, 4003), 150);
            broadcast(room, JSON.stringify({ t: 'mod_announce', text: `🔨 ${target.playerName || 'Joueur #' + target.id} a été BANNI par le Chef !` }));
          } else if (cmd === 'unban_all') {
            bannedIPs.clear();
            wsSend(socket, JSON.stringify({ t: 'mod_announce', text: '✅ Tous les bannissements IP ont été levés.' }));
          } else if (cmd === 'freeze' && target && target.id !== client.id) {
            target.frozen = !target.frozen;
            wsSend(target.socket, JSON.stringify({ t: 'mod_action', action: target.frozen ? 'freeze' : 'unfreeze' }));
            wsSend(socket, JSON.stringify({
              t: 'admin_players',
              locked: lockedRooms.has(room),
              bannedCount: bannedIPs.size,
              players: getPlayersSnapshot(room)
            }));
          } else if (cmd === 'smite' && target && target.id !== client.id) {
            wsSend(target.socket, JSON.stringify({ t: 'mod_action', action: 'smite' }));
            broadcast(room, JSON.stringify({ t: 'mod_announce', text: `🌩️ Le Chef a foudroyé ${target.playerName || 'Joueur #' + target.id} !` }));
          } else if (cmd === 'tp_to_me' && target && target.id !== client.id && client.lastPos) {
            target.tpGraceUntil = Date.now() + 3000;
            target.lastPos = { ...client.lastPos };
            wsSend(target.socket, JSON.stringify({ t: 'mod_action', action: 'tp', x: client.lastPos.x + 2, y: client.lastPos.y, z: client.lastPos.z + 2 }));
          } else if (cmd === 'tp_all' && client.lastPos) {
            let idx = 0;
            for (const p of roomSet) {
              if (p.id === client.id) continue;
              idx++;
              const ang = (idx / Math.max(1, roomSet.size - 1)) * Math.PI * 2;
              const tx = client.lastPos.x + Math.cos(ang) * 3.5;
              const tz = client.lastPos.z + Math.sin(ang) * 3.5;
              p.tpGraceUntil = Date.now() + 3000;
              p.lastPos = { x: tx, y: client.lastPos.y, z: tz };
              wsSend(p.socket, JSON.stringify({ t: 'mod_action', action: 'tp', x: tx, y: client.lastPos.y, z: tz }));
            }
            broadcast(room, JSON.stringify({ t: 'mod_announce', text: '🌀 Le Chef a rassemblé tous les joueurs !' }));
          } else if (cmd === 'announce') {
            const txt = nettoyerTexte(m.text || '', 140);
            if (txt) broadcast(room, JSON.stringify({ t: 'mod_announce', text: `👑 [CHEF] ${txt}` }));
          } else if (cmd === 'toggle_lock') {
            if (lockedRooms.has(room)) lockedRooms.delete(room);
            else lockedRooms.add(room);
            const isLocked = lockedRooms.has(room);
            broadcast(room, JSON.stringify({ t: 'mod_announce', text: isLocked ? '🔒 Le Chef a verrouillé le serveur !' : '🔓 Le Chef a rouvert le serveur !' }));
            wsSend(socket, JSON.stringify({
              t: 'admin_players',
              locked: isLocked,
              bannedCount: bannedIPs.size,
              players: getPlayersSnapshot(room)
            }));
          }
          continue;
        }

        if (m.t === 'state') {
          const cleanState = assainirEtat(m.d, client);
          if (!cleanState) continue;
          if (cleanState.name) client.playerName = cleanState.name;
          if (client.isAdmin) cleanState.isAdmin = true;
          client.last = cleanState;
          broadcast(room, JSON.stringify({ t: 'state', id: client.id, d: cleanState }), client.id);
        }
      } catch (e) {}
    }
  });

  socket.on('close', cleanup);
  socket.on('error', cleanup);
});

server.listen(PORT, () => console.log('Aetheria prêt sur http://localhost:' + PORT));
