#!/usr/bin/env node
/*
 * Snicker relay server
 * --------------------
 * A tiny mailbox for Snicker phones. It stores only:
 *   users  - usernames + PUBLIC keys
 *   inbox  - end-to-end encrypted messages waiting to be collected
 *   blobs  - end-to-end encrypted photo/video chunks waiting to be collected
 * It can't read any message or media.
 *
 * Storage:
 *   STORE=sqlite (default)  -> a single file, perfect for a Raspberry Pi. Needs Node 22.13+ (Node 24 LTS recommended).
 *   STORE=mongo             -> MongoDB / MongoDB Atlas. Run `npm install` first and set MONGODB_URI.
 *
 * Environment:
 *   SNICKER_TOKEN   required. The shared server key that goes into the join code (24+ chars).
 *   PORT            default 8787
 *   HOST            default 0.0.0.0
 *   STORE           sqlite | mongo
 *   SQLITE_PATH     default ./data/snicker.db
 *   MONGODB_URI     e.g. mongodb+srv://user:pass@cluster0.xxxxx.mongodb.net
 *   MONGODB_DB      default snicker
 *   EXPIRE_DAYS     undelivered messages/media are deleted after this many days (default 14)
 */
'use strict';

const http = require('node:http');
const crypto = require('node:crypto');
const path = require('node:path');
const fs = require('node:fs');

const TOKEN = process.env.SNICKER_TOKEN || '';
const PORT = Number(process.env.PORT || 8787);
const HOST = process.env.HOST || '0.0.0.0';
const STORE = (process.env.STORE || 'sqlite').toLowerCase();
const EXPIRE_DAYS = Number(process.env.EXPIRE_DAYS || 14);
const MAX_BODY = 1_500_000;
const COLLECTIONS = new Set(['users', 'inbox', 'blobs']);
const SAFE = /^[A-Za-z0-9._-]{1,100}$/;

if (TOKEN.length < 24) {
  console.error('SNICKER_TOKEN must be set to a random string of at least 24 characters.');
  console.error('Generate one with:  node -e "console.log(require(\'crypto\').randomBytes(24).toString(\'base64url\'))"');
  process.exit(1);
}
const TOKEN_HASH = crypto.createHash('sha256').update(TOKEN).digest();

// ---------------------------------------------------------------- storage

async function sqliteStore() {
  let DatabaseSync;
  try {
    ({ DatabaseSync } = require('node:sqlite'));
  } catch (e) {
    console.error('This Node version has no built-in SQLite. Install Node 24 LTS (or 22.13+).');
    process.exit(1);
  }
  const file = process.env.SQLITE_PATH || path.join(__dirname, 'data', 'snicker.db');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec(`PRAGMA journal_mode=WAL;
    CREATE TABLE IF NOT EXISTS items(
      col TEXT NOT NULL, id TEXT NOT NULL, owner TEXT NOT NULL,
      ts INTEGER NOT NULL, data TEXT NOT NULL, PRIMARY KEY(col, id));
    CREATE INDEX IF NOT EXISTS items_owner ON items(col, owner);`);
  const put = db.prepare(`INSERT INTO items(col,id,owner,ts,data) VALUES(?,?,?,?,?)
    ON CONFLICT(col,id) DO UPDATE SET owner=excluded.owner, ts=excluded.ts, data=excluded.data`);
  const get = db.prepare('SELECT col,id,owner,ts,data FROM items WHERE col=? AND id=?');
  const list = db.prepare('SELECT col,id,owner,ts,data FROM items WHERE col=? AND owner=? ORDER BY ts LIMIT 500');
  const del = db.prepare('DELETE FROM items WHERE col=? AND id=?');
  const sweep = db.prepare("DELETE FROM items WHERE col IN ('inbox','blobs') AND ts < ?");
  return {
    name: `sqlite (${file})`,
    put: async (i) => { put.run(i.col, i.id, i.owner, i.ts, i.data); },
    get: async (col, id) => get.get(col, id) || null,
    list: async (col, owner) => list.all(col, owner),
    del: async (col, id) => del.run(col, id).changes > 0,
    sweep: async (before) => sweep.run(before).changes,
  };
}

async function mongoStore() {
  let MongoClient;
  try {
    ({ MongoClient } = require('mongodb'));
  } catch (e) {
    console.error('Run `npm install` in this folder first (needs the mongodb package).');
    process.exit(1);
  }
  const uri = process.env.MONGODB_URI;
  if (!uri) { console.error('Set MONGODB_URI'); process.exit(1); }
  const client = new MongoClient(uri);
  await client.connect();
  const items = client.db(process.env.MONGODB_DB || 'snicker').collection('items');
  await items.createIndex({ col: 1, owner: 1, ts: 1 });
  const strip = (d) => d && { col: d.col, id: d.id, owner: d.owner, ts: d.ts, data: d.data };
  return {
    name: 'mongodb',
    put: async (i) => { await items.replaceOne({ _id: `${i.col}:${i.id}` }, i, { upsert: true }); },
    get: async (col, id) => strip(await items.findOne({ _id: `${col}:${id}` })),
    list: async (col, owner) => (await items.find({ col, owner }).sort({ ts: 1 }).limit(500).toArray()).map(strip),
    del: async (col, id) => (await items.deleteOne({ _id: `${col}:${id}` })).deletedCount > 0,
    sweep: async (before) => (await items.deleteMany({ col: { $in: ['inbox', 'blobs'] }, ts: { $lt: before } })).deletedCount,
  };
}

// ---------------------------------------------------------------- http

function send(res, code, obj) {
  const body = obj === undefined ? '' : JSON.stringify(obj);
  res.writeHead(code, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type',
    'Access-Control-Allow-Methods': 'GET, PUT, DELETE, OPTIONS',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function authorized(req) {
  const h = req.headers['authorization'] || '';
  const given = h.startsWith('Bearer ') ? h.slice(7) : '';
  const hash = crypto.createHash('sha256').update(given).digest();
  return crypto.timingSafeEqual(hash, TOKEN_HASH);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY) { reject(new Error('too large')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

async function main() {
  const store = STORE === 'mongo' || STORE === 'mongodb' ? await mongoStore() : await sqliteStore();

  const server = http.createServer(async (req, res) => {
    try {
      if (req.method === 'OPTIONS') return send(res, 204);
      const url = new URL(req.url, 'http://x');
      if (url.pathname === '/health') return send(res, 200, { ok: true, app: 'snicker-relay' });
      if (!authorized(req)) return send(res, 401, { error: 'bad server key' });

      const parts = url.pathname.split('/').filter(Boolean).map(decodeURIComponent);
      // /v1/items/:col[/:id]
      if (parts[0] !== 'v1' || parts[1] !== 'items' || !COLLECTIONS.has(parts[2])) {
        return send(res, 404, { error: 'not found' });
      }
      const col = parts[2];
      const id = parts[3];

      if (id === undefined) {
        if (req.method !== 'GET') return send(res, 405, { error: 'method' });
        const owner = url.searchParams.get('owner') || '';
        if (!SAFE.test(owner)) return send(res, 400, { error: 'bad owner' });
        return send(res, 200, { items: await store.list(col, owner) });
      }
      if (!SAFE.test(id) || parts.length > 4) return send(res, 400, { error: 'bad id' });

      if (req.method === 'GET') {
        const item = await store.get(col, id);
        return item ? send(res, 200, item) : send(res, 404, { error: 'not found' });
      }
      if (req.method === 'DELETE') {
        await store.del(col, id);
        return send(res, 200, { ok: true });
      }
      if (req.method === 'PUT') {
        let body;
        try { body = JSON.parse(await readBody(req)); } catch (e) { return send(res, 400, { error: 'bad body' }); }
        const owner = String(body.owner || '');
        const data = body.data;
        const ts = Number(body.ts) || Date.now();
        if (!SAFE.test(owner) || typeof data !== 'string' || data.length > 1_200_000) {
          return send(res, 400, { error: 'bad item' });
        }
        await store.put({ col, id, owner, ts, data });
        return send(res, 200, { ok: true });
      }
      return send(res, 405, { error: 'method' });
    } catch (e) {
      console.error(e);
      if (!res.headersSent) send(res, 500, { error: 'server error' });
    }
  });

  const sweep = async () => {
    try {
      const n = await store.sweep(Date.now() - EXPIRE_DAYS * 86400_000);
      if (n) console.log(`expired ${n} old undelivered items`);
    } catch (e) { console.error('sweep failed', e.message); }
  };
  setInterval(sweep, 6 * 3600_000).unref();
  sweep();

  server.listen(PORT, HOST, () => {
    console.log(`Snicker relay listening on http://${HOST}:${PORT}  [store: ${store.name}]`);
  });
}

main().catch((e) => { console.error(e); process.exit(1); });
