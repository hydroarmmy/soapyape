// Shared Facebook Login helpers for SoapyApe (used by /api/fb/* and /api/scores).
// Not a route: it exports no onRequest handlers.
//
// What we keep per player (table fb_players), and nothing else from Facebook:
//   fbid      app-scoped Facebook user id (only ever read on the server)
//   pkey      random public key, used in picture URLs and leaderboard ids instead of fbid
//   fbname    the name from the player's public profile
//   nick      optional nickname the player chose to show instead
//   show_pic  1 = show the profile picture on leaderboards
//   pic       small copy of the profile picture (Facebook's picture links expire)
// and, per game, a cloud save (table fb_saves) when the game supports it.

export const APP_ID = '4702875856705063';
export const GRAPH_VER = 'v25.0';
export const SITE = 'https://www.soapyape.com';
export const SESSION_COOKIE = 'sa_sess';
export const SESSION_DAYS = 180;
// leaderboard tables that can hold logged-in players (rows with id = 'f_' + pkey).
// follow: the row's picture follows the player's "show picture" setting right away
// (Cozy Cat Nap); otherwise the game picks cat or photo itself and only hiding is applied here.
export const PIC_TABLES = [{ t: 'scores_cn', follow: true }, { t: 'scores', follow: false }, { t: 'scores_ng', follow: true }, { t: 'scores_pt', follow: true }];
// games that keep a cloud save for logged-in players
export const SAVE_GAMES = ['cozy-cat-combo', 'number-garden'];
export const MAX_SAVE = 64 * 1024;

export const BAD = /(fuck|shit|bitch|cunt|dick|porn|nazi|rape|เหี้ย|ควย|หี|เย็ด|สัส|ไอ้สัตว์|อีดอก|แม่ง|พ่อมึง|แม่มึง|ชาติหมา|http|www\.|\.com|\.net|\.th|line\s*id|@)/i;

export function cleanName(raw) {
  let n = String(raw == null ? '' : raw).normalize('NFC');
  n = n.replace(/[\u0000-\u001f\u007f<>&"'`\\]/g, '').replace(/\s+/g, ' ').trim();
  return Array.from(n).slice(0, 16).join('');
}

export const json = (obj, status = 200, extra = {}) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...extra },
  });

export function readCookies(request) {
  const out = {};
  for (const part of (request.headers.get('cookie') || '').split(/;\s*/)) {
    const i = part.indexOf('=');
    if (i > 0) { try { out[part.slice(0, i)] = decodeURIComponent(part.slice(i + 1)); } catch (e) { /* skip */ } }
  }
  return out;
}

// HttpOnly, Secure, SameSite=Lax; shared by soapyape.com and www.soapyape.com
export function cookie(name, value, maxAge, request) {
  const host = new URL(request.url).hostname;
  let c = `${name}=${encodeURIComponent(value)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
  if (/(^|\.)soapyape\.com$/i.test(host)) c += '; Domain=soapyape.com';
  return c;
}

export function randomKey(bytes = 24) {
  const a = new Uint8Array(bytes);
  crypto.getRandomValues(a);
  return b64url(a);
}

export function b64url(buf) {
  const a = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let s = '';
  for (const x of a) s += String.fromCharCode(x);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function b64urlDecode(s) {
  s = String(s).replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  const bin = atob(s);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export async function sha256hex(text) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function hmac(secret, text) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(text)));
}

export const hex = (a) => [...a].map((b) => b.toString(16).padStart(2, '0')).join('');

let ready = false;
export async function ensureFb(db) {
  if (ready) return;
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS fb_players (fbid TEXT PRIMARY KEY, pkey TEXT NOT NULL UNIQUE, fbname TEXT NOT NULL, nick TEXT NOT NULL DEFAULT \'\', show_pic INTEGER NOT NULL DEFAULT 1, pic BLOB, pic_type TEXT, created INTEGER NOT NULL, updated INTEGER NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS fb_sessions (token TEXT PRIMARY KEY, fbid TEXT NOT NULL, created INTEGER NOT NULL)'),
    db.prepare('CREATE INDEX IF NOT EXISTS fb_sessions_fbid ON fb_sessions (fbid)'),
    db.prepare('CREATE TABLE IF NOT EXISTS fb_deletions (code TEXT PRIMARY KEY, created INTEGER NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS fb_saves (fbid TEXT NOT NULL, game TEXT NOT NULL, data TEXT NOT NULL, updated INTEGER NOT NULL, PRIMARY KEY (fbid, game))'),
  ]);
  ready = true;
}

// The logged-in player for this request, or null.
export async function sessionPlayer(request, env) {
  if (!env.DB) return null;
  const tok = readCookies(request)[SESSION_COOKIE];
  if (!tok || !/^[A-Za-z0-9_-]{20,64}$/.test(tok)) return null;
  await ensureFb(env.DB);
  const now = Math.floor(Date.now() / 1000);
  return env.DB
    .prepare('SELECT p.fbid, p.pkey, p.fbname, p.nick, p.show_pic, p.updated FROM fb_sessions s JOIN fb_players p ON p.fbid = s.fbid WHERE s.token = ?1 AND s.created > ?2')
    .bind(await sha256hex(tok), now - SESSION_DAYS * 86400)
    .first();
}

export const displayName = (p) => p.nick || p.fbname;
export const scoreId = (p) => 'f_' + p.pkey;

// Remove everything we hold for one Facebook user.
export async function deletePlayer(db, fbid) {
  await ensureFb(db);
  const p = await db.prepare('SELECT pkey FROM fb_players WHERE fbid = ?1').bind(fbid).first();
  const stmts = [
    db.prepare('DELETE FROM fb_saves WHERE fbid = ?1').bind(fbid),
    db.prepare('DELETE FROM fb_sessions WHERE fbid = ?1').bind(fbid),
    db.prepare('DELETE FROM fb_players WHERE fbid = ?1').bind(fbid),
  ];
  if (p) {
    for (const { t } of PIC_TABLES) {
      try { await db.prepare(`DELETE FROM ${t} WHERE id = ?1`).bind('f_' + p.pkey).run(); } catch (e) { /* table not created yet */ }
    }
  }
  await db.batch(stmts);
}
