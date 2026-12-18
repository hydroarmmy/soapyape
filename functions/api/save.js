// Cloud saves for players logged in with Facebook (Cloudflare Pages Functions + D1).
//
//   GET  /api/save?game=<game>          -> { save: { data, updated } | null }
//   POST /api/save?game=<game>  { data } -> { ok, updated }
//
// Only for a logged-in player (session cookie from /api/fb). The game merges its local save with the
// cloud one before it uploads, so the server simply keeps the latest upload per player and game.
// POST also accepts text/plain, so the game can use navigator.sendBeacon when the page closes.

import { SAVE_GAMES, MAX_SAVE, json, sessionPlayer } from '../_lib/fb.js';

function gameOf(request) {
  const g = new URL(request.url).searchParams.get('game') || '';
  return SAVE_GAMES.includes(g) ? g : null;
}

export async function onRequestGet({ request, env }) {
  const game = gameOf(request);
  if (!game) return json({ error: 'bad_game' }, 400);
  if (!env.DB) return json({ error: 'not_configured' }, 503);
  const p = await sessionPlayer(request, env);
  if (!p) return json({ error: 'not_logged_in' }, 401);
  const r = await env.DB.prepare('SELECT data, updated FROM fb_saves WHERE fbid = ?1 AND game = ?2').bind(p.fbid, game).first();
  let data = null;
  if (r) { try { data = JSON.parse(r.data); } catch (e) { data = null; } }
  return json({ save: data ? { data, updated: r.updated } : null });
}

export async function onRequestPost({ request, env }) {
  const game = gameOf(request);
  if (!game) return json({ error: 'bad_game' }, 400);
  if (!env.DB) return json({ error: 'not_configured' }, 503);
  const p = await sessionPlayer(request, env);
  if (!p) return json({ error: 'not_logged_in' }, 401);
  const text = await request.text();
  if (text.length > MAX_SAVE) return json({ error: 'too_big' }, 413);
  let body;
  try { body = JSON.parse(text); } catch (e) { return json({ error: 'bad_json' }, 400); }
  const data = body && body.data;
  if (!data || typeof data !== 'object' || Array.isArray(data)) return json({ error: 'bad_save' }, 400);
  const now = Math.floor(Date.now() / 1000);
  await env.DB.prepare('INSERT INTO fb_saves (fbid, game, data, updated) VALUES (?1, ?2, ?3, ?4) ON CONFLICT (fbid, game) DO UPDATE SET data = ?3, updated = ?4')
    .bind(p.fbid, game, JSON.stringify(data), now).run();
  return json({ ok: true, updated: now });
}
