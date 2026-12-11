// Leaderboard API for Cozy Cat Combo (Cloudflare Pages Functions + D1).
// Needs a D1 database bound to this Pages project with the variable name DB.
// Tables are created automatically on first use.

const MAX_LEVEL = 50;
const BAD = /(fuck|shit|bitch|cunt|dick|porn|nazi|rape|เหี้ย|ควย|หี|เย็ด|สัส|ไอ้สัตว์|อีดอก|แม่ง|พ่อมึง|แม่มึง|ชาติหมา|http|www\.|\.com|\.net|\.th|line\s*id|@)/i;

const json = (obj, status = 200, extra = {}) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...extra },
  });

async function ensure(db) {
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS scores (id TEXT PRIMARY KEY, name TEXT NOT NULL, level INTEGER NOT NULL, stars INTEGER NOT NULL, updated INTEGER NOT NULL)'),
    db.prepare('CREATE INDEX IF NOT EXISTS scores_rank ON scores (level DESC, stars DESC, updated ASC)'),
    db.prepare('CREATE TABLE IF NOT EXISTS ratelimit (ip TEXT NOT NULL, t INTEGER NOT NULL)'),
    db.prepare('CREATE INDEX IF NOT EXISTS ratelimit_ip ON ratelimit (ip, t)'),
  ]);
}

function cleanName(raw) {
  let n = String(raw == null ? '' : raw).normalize('NFC');
  n = n.replace(/[\u0000-\u001f\u007f<>&"'`\\]/g, '').replace(/\s+/g, ' ').trim();
  n = Array.from(n).slice(0, 16).join('');
  return n;
}

async function rankOf(db, row) {
  const r = await db
    .prepare('SELECT COUNT(*) AS c FROM scores WHERE level > ?1 OR (level = ?1 AND stars > ?2) OR (level = ?1 AND stars = ?2 AND updated < ?3)')
    .bind(row.level, row.stars, row.updated)
    .first();
  return (r ? r.c : 0) + 1;
}

export async function onRequestGet({ request, env }) {
  if (!env.DB) return json({ error: 'not_configured' }, 503);
  try {
    await ensure(env.DB);
    const url = new URL(request.url);
    const id = (url.searchParams.get('id') || '').slice(0, 64);
    const { results } = await env.DB
      .prepare('SELECT name, level, stars FROM scores ORDER BY level DESC, stars DESC, updated ASC LIMIT 20')
      .all();
    let me = null;
    if (/^[A-Za-z0-9_-]{8,64}$/.test(id)) {
      const row = await env.DB.prepare('SELECT name, level, stars, updated FROM scores WHERE id = ?1').bind(id).first();
      if (row) me = { name: row.name, level: row.level, stars: row.stars, rank: await rankOf(env.DB, row) };
    }
    return json({ top: results || [], me });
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
  const id = String(body.id || '');
  const level = Number(body.level);
  const stars = Number(body.stars);
  const name = cleanName(body.name);

  if (!/^[A-Za-z0-9_-]{8,64}$/.test(id)) return json({ error: 'bad_id' }, 400);
  if (!Number.isInteger(level) || level < 1 || level > MAX_LEVEL) return json({ error: 'bad_level' }, 400);
  if (!Number.isInteger(stars) || stars < 0 || stars > level * 3) return json({ error: 'bad_stars' }, 400);
  if (name.length < 1) return json({ error: 'bad_name' }, 400);
  if (BAD.test(name)) return json({ error: 'name_not_allowed' }, 400);

  try {
    await ensure(env.DB);
    const now = Math.floor(Date.now() / 1000);

    // simple rate limit: 12 submissions per IP per 10 minutes
    const ip = request.headers.get('cf-connecting-ip') || 'unknown';
    const rl = await env.DB.prepare('SELECT COUNT(*) AS c FROM ratelimit WHERE ip = ?1 AND t > ?2').bind(ip, now - 600).first();
    if (rl && rl.c >= 12) return json({ error: 'slow_down' }, 429);
    await env.DB.batch([
      env.DB.prepare('INSERT INTO ratelimit (ip, t) VALUES (?1, ?2)').bind(ip, now),
      env.DB.prepare('DELETE FROM ratelimit WHERE t < ?1').bind(now - 3600),
    ]);

    const old = await env.DB.prepare('SELECT level, stars, updated FROM scores WHERE id = ?1').bind(id).first();
    if (!old) {
      await env.DB.prepare('INSERT INTO scores (id, name, level, stars, updated) VALUES (?1, ?2, ?3, ?4, ?5)')
        .bind(id, name, level, stars, now).run();
    } else {
      const better = level > old.level || (level === old.level && stars > old.stars);
      if (better) {
        await env.DB.prepare('UPDATE scores SET name = ?2, level = ?3, stars = ?4, updated = ?5 WHERE id = ?1')
          .bind(id, name, level, stars, now).run();
      } else {
        await env.DB.prepare('UPDATE scores SET name = ?2 WHERE id = ?1').bind(id, name).run();
      }
    }
    const row = await env.DB.prepare('SELECT name, level, stars, updated FROM scores WHERE id = ?1').bind(id).first();
    return json({ ok: true, me: { name: row.name, level: row.level, stars: row.stars, rank: await rankOf(env.DB, row) } });
  } catch (e) {
    return json({ error: 'server' }, 500);
  }
}
