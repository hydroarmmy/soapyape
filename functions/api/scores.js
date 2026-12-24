// Leaderboard API for SoapyApe browser games (Cloudflare Pages Functions + D1).
// Needs a D1 database bound to this Pages project with the variable name DB.
// Tables are created automatically on first use.
//
//   GET  /api/scores?game=<game>&id=<player id>   -> { top: [...20], me }
//   POST /api/scores?game=<game>  { id, name, level, <tie> }
//
// game = "cozy-cat-combo" (default, table `scores`, tie-break = stars; Facebook players may show their photo)
//      | "number-garden"  (table `scores_ng`, tie-break = score = best single-level score)
//      | "cozy-cat-nap"   (table `scores_cn`, level always 1, ranked by best score)
//      | "shabu-sort"     (table `scores_ss`, level = levels cleared, tie-break = total stars, avatar = chef)
//      | "shabu-feast"    (table `scores_sf`, level = levels cleared (40 levels), tie-break = total stars)

import { sessionPlayer, displayName, scoreId } from '../_lib/fb.js';

const GAMES = {
  'cozy-cat-combo': { table: 'scores', tie: 'stars', maxLevel: 300, tieMax: (level) => level * 3, avatars: 12, hats: 512, pics: true },
  'number-garden': { table: 'scores_ng', tie: 'score', maxLevel: 500, tieMax: () => 10000000, pics: true },
  // endless game, no levels: level is always 1, so the board is ranked by best score
  // pics: players logged in with Facebook play under their own id ('f_' + key) and may show their picture
  'cozy-cat-nap': { table: 'scores_cn', tie: 'score', maxLevel: 1, tieMax: () => 10000000, pics: true },
  // sort puzzle with levels: level = levels cleared, ranked by it, then total stars (3 per level at most)
  // avatars = the chef picked in the game (8 chefs, no hats); Facebook players may show their photo instead
  'shabu-sort': { table: 'scores_ss', tie: 'stars', maxLevel: 5000, tieMax: (level) => level * 3, avatars: 8, pics: true },
  // hot pot restaurant (Godot web build): level = levels cleared, then total stars (3 per level at most)
  'shabu-feast': { table: 'scores_sf', tie: 'stars', maxLevel: 40, tieMax: (level) => level * 3, pics: true },
};

const BAD = /(fuck|shit|bitch|cunt|dick|porn|nazi|rape|เหี้ย|ควย|หี|เย็ด|สัส|ไอ้สัตว์|อีดอก|แม่ง|พ่อมึง|แม่มึง|ชาติหมา|http|www\.|\.com|\.net|\.th|line\s*id|@)/i;

const json = (obj, status = 200, extra = {}) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...extra },
  });

function gameOf(request) {
  const g = new URL(request.url).searchParams.get('game') || 'cozy-cat-combo';
  return GAMES[g] || null;
}

let avatarReady = {};
async function ensure(db, cfg) {
  const t = cfg.table;
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS ${t} (id TEXT PRIMARY KEY, name TEXT NOT NULL, level INTEGER NOT NULL, ${cfg.tie} INTEGER NOT NULL, updated INTEGER NOT NULL)`),
    db.prepare(`CREATE INDEX IF NOT EXISTS ${t}_rank ON ${t} (level DESC, ${cfg.tie} DESC, updated ASC)`),
    db.prepare('CREATE TABLE IF NOT EXISTS ratelimit (ip TEXT NOT NULL, t INTEGER NOT NULL)'),
    db.prepare('CREATE INDEX IF NOT EXISTS ratelimit_ip ON ratelimit (ip, t)'),
  ]);
  if (cfg.pics && !avatarReady[t + ':pic']) {
    try { await db.prepare(`ALTER TABLE ${t} ADD COLUMN pic TEXT NOT NULL DEFAULT ''`).run(); } catch (e) { /* already there */ }
    avatarReady[t + ':pic'] = true;
  }
  // avatar column (cat icon index) was added later: add it to tables created before
  if (cfg.avatars && !avatarReady[t]) {
    try { await db.prepare(`ALTER TABLE ${t} ADD COLUMN avatar INTEGER NOT NULL DEFAULT 0`).run(); } catch (e) { /* already there */ }
    try { await db.prepare(`ALTER TABLE ${t} ADD COLUMN hat INTEGER NOT NULL DEFAULT 0`).run(); } catch (e) { /* already there */ }
    // best combo (match rounds chained by one swap) for the combo leaderboard
    try { await db.prepare(`ALTER TABLE ${t} ADD COLUMN combo INTEGER NOT NULL DEFAULT 0`).run(); } catch (e) { /* already there */ }
    avatarReady[t] = true;
  }
}

function cleanName(raw) {
  let n = String(raw == null ? '' : raw).normalize('NFC');
  n = n.replace(/[\u0000-\u001f\u007f<>&"'`\\]/g, '').replace(/\s+/g, ' ').trim();
  n = Array.from(n).slice(0, 16).join('');
  return n;
}

async function rankOf(db, cfg, row) {
  const { table: t, tie } = cfg;
  const r = await db
    .prepare(`SELECT COUNT(*) AS c FROM ${t} WHERE level > ?1 OR (level = ?1 AND ${tie} > ?2) OR (level = ?1 AND ${tie} = ?2 AND updated < ?3)`)
    .bind(row.level, row[tie], row.updated)
    .first();
  return (r ? r.c : 0) + 1;
}

const MAX_COMBO = 30;

// ranks on the three boards (level, stars, combo); stars/combo only exist for the cat game
async function ranksOf(db, cfg, row) {
  const rank = await rankOf(db, cfg, row);
  if (!cfg.avatars) return { rank };
  const t = cfg.table;
  const rs = await db
    .prepare(`SELECT COUNT(*) AS c FROM ${t} WHERE stars > ?1 OR (stars = ?1 AND level > ?2) OR (stars = ?1 AND level = ?2 AND updated < ?3)`)
    .bind(row.stars, row.level, row.updated).first();
  const out = { rank, rankStars: (rs ? rs.c : 0) + 1, rankCombo: null };
  if ((row.combo | 0) > 0) {
    const rc = await db
      .prepare(`SELECT COUNT(*) AS c FROM ${t} WHERE combo > ?1 OR (combo = ?1 AND level > ?2) OR (combo = ?1 AND level = ?2 AND updated < ?3)`)
      .bind(row.combo, row.level, row.updated).first();
    out.rankCombo = (rc ? rc.c : 0) + 1;
  }
  return out;
}

function meOf(cfg, row, ranks) {
  const o = { name: row.name, level: row.level, [cfg.tie]: row[cfg.tie], rank: ranks.rank };
  if (cfg.avatars) { o.avatar = row.avatar | 0; o.hat = row.hat | 0; o.combo = row.combo | 0; o.rankStars = ranks.rankStars; o.rankCombo = ranks.rankCombo; }
  return o;
}

export async function onRequestGet({ request, env }) {
  const cfg = gameOf(request);
  if (!cfg) return json({ error: 'bad_game' }, 400);
  if (!env.DB) return json({ error: 'not_configured' }, 503);
  try {
    await ensure(env.DB, cfg);
    const url = new URL(request.url);
    let id = (url.searchParams.get('id') || '').slice(0, 64);
    const { table: t, tie } = cfg;
    if (cfg.pics) { const fp = await sessionPlayer(request, env); if (fp) id = scoreId(fp); }
    const av = (cfg.avatars ? ', avatar, hat, combo' : '') + (cfg.pics ? ', pic' : '');
    const board = cfg.avatars ? (url.searchParams.get('board') || 'level') : 'level';
    let where = '';
    let order = `level DESC, ${tie} DESC, updated ASC`;
    if (board === 'stars') { where = 'WHERE stars > 0'; order = 'stars DESC, level DESC, updated ASC'; }
    else if (board === 'combo') { where = 'WHERE combo > 0'; order = 'combo DESC, level DESC, updated ASC'; }
    const { results: raw } = await env.DB
      .prepare(`SELECT id, name, level, ${tie}${av} FROM ${t} ${where} ORDER BY ${order} LIMIT 30`)
      .all();
    // never expose player ids: only flag the caller's own row
    const results = (raw || []).map(({ id: rid, ...rest }) => (rid === id ? { ...rest, mine: true } : rest));
    let me = null;
    if (/^[A-Za-z0-9_-]{8,64}$/.test(id)) {
      const row = await env.DB.prepare(`SELECT name, level, ${tie}, updated${cfg.avatars ? av : ''} FROM ${t} WHERE id = ?1`).bind(id).first();
      if (row) me = meOf(cfg, row, await ranksOf(env.DB, cfg, row));
    }
    return json({ top: results || [], me, board });
  } catch (e) {
    return json({ error: 'server' }, 500);
  }
}

export async function onRequestPost({ request, env }) {
  const cfg = gameOf(request);
  if (!cfg) return json({ error: 'bad_game' }, 400);
  if (!env.DB) return json({ error: 'not_configured' }, 503);
  let body;
  try {
    if (Number(request.headers.get('content-length') || 0) > 2000) return json({ error: 'too_big' }, 413);
    body = await request.json();
  } catch (e) {
    return json({ error: 'bad_json' }, 400);
  }
  const { table: t, tie } = cfg;
  let id = String(body.id || '');
  const level = Number(body.level);
  let tieVal = Number(body[tie]);
  let name = cleanName(body.name);
  // logged in with Facebook: the session decides who this is; the browser's old anonymous row is merged in
  let fp = null, prevId = '';
  if (cfg.pics) {
    fp = await sessionPlayer(request, env);
    if (fp) {
      if (/^[A-Za-z0-9_-]{8,64}$/.test(id) && !id.startsWith('f_')) prevId = id;
      id = scoreId(fp);
      name = displayName(fp);
    }
  }
  const hat = cfg.hats ? Math.max(0, Math.min(cfg.hats - 1, Number.isInteger(Number(body.hat)) ? Number(body.hat) : 0)) : 0;
  const comboRaw = Number(body.combo);
  const combo = cfg.avatars && Number.isInteger(comboRaw) ? Math.max(0, Math.min(MAX_COMBO, comboRaw)) : 0;
  const avatar = cfg.avatars ? Math.max(0, Math.min(cfg.avatars - 1, Number.isInteger(Number(body.avatar)) ? Number(body.avatar) : 0)) : 0;

  if (!/^[A-Za-z0-9_-]{8,64}$/.test(id)) return json({ error: 'bad_id' }, 400);
  if (!Number.isInteger(level) || level < 1 || level > cfg.maxLevel) return json({ error: 'bad_level' }, 400);
  if (!Number.isInteger(tieVal) || tieVal < 0 || tieVal > cfg.tieMax(level)) return json({ error: 'bad_' + tie }, 400);
  if (name.length < 1) return json({ error: 'bad_name' }, 400);
  if (!fp && BAD.test(name)) return json({ error: 'name_not_allowed' }, 400); // a Facebook name is the person's real name

  try {
    await ensure(env.DB, cfg);
    const now = Math.floor(Date.now() / 1000);
    if (prevId) {
      const pr = await env.DB.prepare(`SELECT ${tie} FROM ${t} WHERE id = ?1 AND level = ?2`).bind(prevId, level).first();
      if (pr && pr[tie] > tieVal) tieVal = pr[tie];
      await env.DB.prepare(`DELETE FROM ${t} WHERE id = ?1`).bind(prevId).run();
    }

    // simple rate limit: 12 submissions per IP per 10 minutes (shared by all games)
    const ip = request.headers.get('cf-connecting-ip') || 'unknown';
    const rl = await env.DB.prepare('SELECT COUNT(*) AS c FROM ratelimit WHERE ip = ?1 AND t > ?2').bind(ip, now - 600).first();
    if (rl && rl.c >= 12) return json({ error: 'slow_down' }, 429);
    await env.DB.batch([
      env.DB.prepare('INSERT INTO ratelimit (ip, t) VALUES (?1, ?2)').bind(ip, now),
      env.DB.prepare('DELETE FROM ratelimit WHERE t < ?1').bind(now - 3600),
    ]);

    const old = await env.DB.prepare(`SELECT level, ${tie}, updated${cfg.avatars ? ', combo' : ''} FROM ${t} WHERE id = ?1`).bind(id).first();
    const up = { level: false, stars: false, combo: false };
    if (!old) {
      up.level = up.stars = true;
      up.combo = combo > 0;
      if (cfg.avatars) {
        await env.DB.prepare(`INSERT INTO ${t} (id, name, level, ${tie}, updated, avatar, hat, combo) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)`)
          .bind(id, name, level, tieVal, now, avatar, hat, combo).run();
      } else {
        await env.DB.prepare(`INSERT INTO ${t} (id, name, level, ${tie}, updated) VALUES (?1, ?2, ?3, ?4, ?5)`)
          .bind(id, name, level, tieVal, now).run();
      }
    } else {
      const better = level > old.level || (level === old.level && tieVal > old[tie]);
      if (better) {
        up.level = level > old.level;
        up.stars = tieVal > old[tie];
        await env.DB.prepare(`UPDATE ${t} SET name = ?2, level = ?3, ${tie} = ?4, updated = ?5 WHERE id = ?1`)
          .bind(id, name, level, tieVal, now).run();
      } else {
        await env.DB.prepare(`UPDATE ${t} SET name = ?2 WHERE id = ?1`).bind(id, name).run();
      }
      if (cfg.avatars) {
        await env.DB.prepare(`UPDATE ${t} SET avatar = ?2, hat = ?3 WHERE id = ?1`).bind(id, avatar, hat).run();
        if (combo > (old.combo | 0)) {
          up.combo = true;
          await env.DB.prepare(`UPDATE ${t} SET combo = ?2 WHERE id = ?1`).bind(id, combo).run();
        }
      }
    }
    // picture on the board: only for a logged-in player who shows it, and whose game asks for it (usePic false = the cat)
    if (cfg.pics) await env.DB.prepare(`UPDATE ${t} SET pic = ?2 WHERE id = ?1`).bind(id, fp && fp.show_pic && body.usePic !== false ? fp.pkey : '').run();
    const row = await env.DB.prepare(`SELECT name, level, ${tie}, updated${cfg.avatars ? ', avatar, hat, combo' : ''} FROM ${t} WHERE id = ?1`).bind(id).first();
    return json({ ok: true, me: meOf(cfg, row, await ranksOf(env.DB, cfg, row)), up });
  } catch (e) {
    return json({ error: 'server' }, 500);
  }
}
