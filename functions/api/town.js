// Weekly shop ranking for Puifai Town: Animal Claw Shop (Cloudflare Pages Functions + D1, binding DB).
// Separate from scores.js because this board is weekly, has leagues and more than one measure.
//
//   GET  /api/town?board=heart|beauty|legend&league=s|m|b&id=<player id>  -> { week, ends, top, me, last, award }
//   POST /api/town  { id, shop, n, lv, days, s, p, b, g, look }           -> { ok, me }
//   POST /api/town  { id, leave: true }                                   -> { ok }   removes the player's rows
//
// s = hearts (customers who left happy) per in-game day, average of the last 3-7 days, times 10
// p = share of customers who left happy (0-100), the tie-break;  b = shop beauty;  g = Legendary prizes won so far
// n = shop size, which decides the league. The week starts on Monday 00:00 Bangkok time and is decided here, not by the browser.

import { sessionPlayer, displayName, scoreId, json, BAD } from '../_lib/fb.js';

const T = 'scores_pt';
const ID = /^[A-Za-z0-9_-]{8,64}$/;
const LOOK = /^-?\d{1,3}(\.-?\d{1,3}){7}$/;
const LEAGUES = ['s', 'm', 'b'];
const BOARDS = {
  heart: 's DESC, p DESC, updated ASC',
  beauty: 'beauty DESC, s DESC, updated ASC',
  legend: 'legend DESC, s DESC, updated ASC',
};
const WEEK = 604800, SHIFT = 345600 - 25200; // first Monday of 1970 at 00:00 in Bangkok
const weekOf = (t) => Math.floor((t - SHIFT) / WEEK);
const leagueOf = (n) => (n <= 16 ? 's' : n <= 24 ? 'm' : 'b');

function cleanShop(raw) {
  const n = String(raw == null ? '' : raw).normalize('NFC').replace(/[\u0000-\u001f\u007f<>&"'`\\]/g, '').replace(/\s+/g, ' ').trim();
  return Array.from(n).slice(0, 24).join('');
}

let ready = false;
async function ensure(db) {
  if (ready) return;
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS ${T} (week INTEGER NOT NULL, id TEXT NOT NULL, name TEXT NOT NULL DEFAULT '', pic TEXT NOT NULL DEFAULT '', shop TEXT NOT NULL, league TEXT NOT NULL, lv INTEGER NOT NULL, s INTEGER NOT NULL, p INTEGER NOT NULL, beauty INTEGER NOT NULL, legend INTEGER NOT NULL, look TEXT NOT NULL, updated INTEGER NOT NULL, PRIMARY KEY (week, id))`),
    db.prepare(`CREATE INDEX IF NOT EXISTS ${T}_heart ON ${T} (week, league, s DESC, p DESC, updated ASC)`),
    db.prepare('CREATE TABLE IF NOT EXISTS ratelimit (ip TEXT NOT NULL, t INTEGER NOT NULL)'),
    db.prepare('CREATE INDEX IF NOT EXISTS ratelimit_ip ON ratelimit (ip, t)'),
  ]);
  ready = true;
}

async function heartRank(db, r) {
  const q = await db
    .prepare(`SELECT COUNT(*) AS c FROM ${T} WHERE week = ?1 AND league = ?2 AND (s > ?3 OR (s = ?3 AND p > ?4) OR (s = ?3 AND p = ?4 AND updated < ?5))`)
    .bind(r.week, r.league, r.s, r.p, r.updated).first();
  return (q ? q.c : 0) + 1;
}
const mine = async (db, week, id) => {
  const r = await db.prepare(`SELECT * FROM ${T} WHERE week = ?1 AND id = ?2`).bind(week, id).first();
  return r ? { shop: r.shop, league: r.league, s: r.s, p: r.p, beauty: r.beauty, legend: r.legend, rank: await heartRank(db, r) } : null;
};

export async function onRequestGet({ request, env }) {
  if (!env.DB) return json({ error: 'not_configured' }, 503);
  try {
    const db = env.DB, q = new URL(request.url).searchParams;
    await ensure(db);
    const board = Object.hasOwn(BOARDS, q.get('board')) ? q.get('board') : 'heart';
    const league = LEAGUES.includes(q.get('league')) ? q.get('league') : 's';
    let id = q.get('id') || '';
    const fp = await sessionPlayer(request, env);
    if (fp) id = scoreId(fp);
    const week = weekOf(Math.floor(Date.now() / 1000));
    const cols = 'id, name, pic, shop, league, lv, s, p, beauty, legend, look';
    const { results } = board === 'heart'
      ? await db.prepare(`SELECT ${cols} FROM ${T} WHERE week = ?1 AND league = ?2 ORDER BY ${BOARDS.heart} LIMIT 20`).bind(week, league).all()
      : await db.prepare(`SELECT ${cols} FROM ${T} WHERE week = ?1 AND ${board} > 0 ORDER BY ${BOARDS[board]} LIMIT 20`).bind(week).all();
    // never expose player ids: only flag the caller's own row
    const top = (results || []).map(({ id: rid, ...r }) => (rid === id ? { ...r, mine: true } : r));
    const last = (await db.prepare(`SELECT shop, name, s FROM ${T} WHERE week = ?1 AND league = ?2 ORDER BY ${BOARDS.heart} LIMIT 3`).bind(week - 1, league).all()).results || [];
    let me = null, award = null;
    if (ID.test(id)) {
      me = await mine(db, week, id);
      const prev = await mine(db, week - 1, id);
      if (prev && prev.rank <= 3) award = { week: week - 1, league: prev.league, rank: prev.rank };
    }
    return json({ week, ends: (week + 1) * WEEK + SHIFT, board, league, top, me, last, award });
  } catch (e) {
    return json({ error: 'server' }, 500);
  }
}

export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ error: 'not_configured' }, 503);
  let body;
  try {
    if (Number(request.headers.get('content-length') || 0) > 2000) return json({ error: 'too_big' }, 413);
    body = await request.json();
  } catch (e) {
    return json({ error: 'bad_json' }, 400);
  }
  if (!body || typeof body !== 'object') return json({ error: 'bad_json' }, 400);
  try {
    const db = env.DB;
    await ensure(db);
    const anon = ID.test(String(body.id || '')) && !String(body.id).startsWith('f_') ? String(body.id) : '';
    const fp = await sessionPlayer(request, env);
    const id = fp ? scoreId(fp) : anon;
    if (!id) return json({ error: 'bad_id' }, 400);

    if (body.leave === true) {
      await db.batch([id, anon].filter(Boolean).map((x) => db.prepare(`DELETE FROM ${T} WHERE id = ?1`).bind(x)));
      return json({ ok: true });
    }

    const int = (k, lo, hi) => { const v = Number(body[k]); return Number.isInteger(v) && v >= lo && v <= hi ? v : null; };
    const n = int('n', 12, 30), lv = int('lv', 1, 999), days = int('days', 3, 7), s = int('s', 0, 2000), p = int('p', 0, 100), b = int('b', 0, 5000), g = int('g', 0, 100000);
    if ([n, lv, days, s, p, b, g].includes(null)) return json({ error: 'bad_score' }, 400);
    const look = LOOK.test(String(body.look || '')) ? String(body.look) : '0.0.0.0.0.0.-1.-1';
    const shop = cleanShop(body.shop);
    if (!shop) return json({ error: 'bad_name' }, 400);
    if (BAD.test(shop)) return json({ error: 'name_not_allowed' }, 400);

    // same limit as the other boards: 12 submissions per IP per 10 minutes (shared by all games)
    const now = Math.floor(Date.now() / 1000), ip = request.headers.get('cf-connecting-ip') || 'unknown';
    const rl = await db.prepare('SELECT COUNT(*) AS c FROM ratelimit WHERE ip = ?1 AND t > ?2').bind(ip, now - 600).first();
    if (rl && rl.c >= 12) return json({ error: 'slow_down' }, 429);
    await db.batch([
      db.prepare('INSERT INTO ratelimit (ip, t) VALUES (?1, ?2)').bind(ip, now),
      db.prepare('DELETE FROM ratelimit WHERE t < ?1').bind(now - 3600),
    ]);

    const week = weekOf(now), league = leagueOf(n), name = fp ? displayName(fp) : '', pic = fp && fp.show_pic ? fp.pkey : '';
    // logged in with Facebook now: the browser's old anonymous row is replaced
    if (fp && anon) await db.prepare(`DELETE FROM ${T} WHERE id = ?1`).bind(anon).run();
    const old = await db.prepare(`SELECT league, s, p FROM ${T} WHERE week = ?1 AND id = ?2`).bind(week, id).first();
    if (!old) {
      await db.prepare(`INSERT INTO ${T} (week, id, name, pic, shop, league, lv, s, p, beauty, legend, look, updated) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13)`)
        .bind(week, id, name, pic, shop, league, lv, s, p, b, g, look, now).run();
    } else {
      // the best score of the week stays; moving to a bigger league starts again with the current score
      const better = old.league !== league || s > old.s || (s === old.s && p > old.p);
      await db.prepare(`UPDATE ${T} SET name = ?3, pic = ?4, shop = ?5, lv = ?6, beauty = ?7, legend = ?8, look = ?9 WHERE week = ?1 AND id = ?2`).bind(week, id, name, pic, shop, lv, b, g, look).run();
      if (better) await db.prepare(`UPDATE ${T} SET league = ?3, s = ?4, p = ?5, updated = ?6 WHERE week = ?1 AND id = ?2`).bind(week, id, league, s, p, now).run();
    }
    return json({ ok: true, me: await mine(db, week, id) });
  } catch (e) {
    return json({ error: 'server' }, 500);
  }
}
