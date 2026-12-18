// Facebook Login for SoapyApe games (Cloudflare Pages Functions + D1).
//
// Needs, in the Cloudflare Pages project settings:
//   DB             the D1 database (already used by /api/scores)
//   FB_APP_SECRET  the App Secret of the "SoapyApe" Facebook app (set it as an encrypted secret)
// While FB_APP_SECRET is missing, /api/fb/config says ready:false and the games hide the login button.
//
// Routes:
//   GET  /api/fb/config               -> { appId, ready }
//   GET  /api/fb/start?return=/path   -> to Facebook's login dialog (state kept in a 10-minute cookie)
//   GET  /api/fb/callback             -> back from Facebook: save name + small picture, start a session, return
//   GET  /api/fb/me                   -> { ready, loggedIn, name, fbname, nick, showPic, pic }
//   POST /api/fb/me  {nick, showPic}  -> change what the leaderboards show
//   POST /api/fb/logout
//   POST /api/fb/delete               -> the player deletes everything we hold about them
//   POST /api/fb/deletion             -> Facebook's "data deletion request" callback (signed_request)
//   GET  /api/fb/pic/<pkey>           -> a stored profile picture (only while the player shows it)

import {
  APP_ID, GRAPH_VER, SITE, SESSION_COOKIE, SESSION_DAYS, PIC_TABLES, BAD,
  cleanName, json, readCookies, cookie, randomKey, b64url, b64urlDecode, sha256hex, hmac, hex,
  ensureFb, sessionPlayer, displayName, deletePlayer,
} from '../../_lib/fb.js';

const STATE_COOKIE = 'sa_fbst';
const MAX_PIC = 96 * 1024;

const graph = (env) => env.FB_GRAPH || 'https://graph.facebook.com';     // FB_GRAPH / FB_DIALOG: local testing only
const dialog = (env) => env.FB_DIALOG || 'https://www.facebook.com';
const ready = (env) => !!(env.FB_APP_SECRET && env.DB);

function redirectUri(request) {
  const u = new URL(request.url);
  // the live site always uses the www address registered in the Facebook app
  return (/(^|\.)soapyape\.com$/i.test(u.hostname) ? SITE : u.origin) + '/api/fb/callback';
}
const safePath = (p) => (typeof p === 'string' && /^\/(?!\/)[\w\-./?=&%#]*$/.test(p) ? p : '/');
const go = (to, extraHeaders = []) => {
  const h = new Headers({ location: to, 'cache-control': 'no-store' });
  for (const c of extraHeaders) h.append('set-cookie', c);
  return new Response(null, { status: 302, headers: h });
};

async function start(request, env) {
  const url = new URL(request.url);
  if (url.hostname.toLowerCase() === 'soapyape.com') return go(SITE + url.pathname + url.search);
  if (!ready(env)) return go(safePath(url.searchParams.get('return')));
  const state = randomKey(18);
  const back = safePath(url.searchParams.get('return'));
  const q = new URLSearchParams({ client_id: APP_ID, redirect_uri: redirectUri(request), state, scope: 'public_profile', response_type: 'code' });
  return go(`${dialog(env)}/${GRAPH_VER}/dialog/oauth?${q}`, [cookie(STATE_COOKIE, state + '|' + back, 600, request)]);
}

async function callback(request, env) {
  const url = new URL(request.url);
  const [state, back] = (readCookies(request)[STATE_COOKIE] || '|/').split('|');
  const clear = cookie(STATE_COOKIE, '', 0, request);
  const home = safePath(back);
  const code = url.searchParams.get('code');
  if (!ready(env) || !code || !state || url.searchParams.get('state') !== state) return go(home, [clear]);
  try {
    const G = `${graph(env)}/${GRAPH_VER}`, secret = env.FB_APP_SECRET;
    const tq = new URLSearchParams({ client_id: APP_ID, redirect_uri: redirectUri(request), client_secret: secret, code });
    const tr = await fetch(`${G}/oauth/access_token?${tq}`);
    const tj = await tr.json();
    if (!tr.ok || !tj.access_token) return go(home, [clear]);
    const tok = tj.access_token, proof = hex(await hmac(secret, tok));
    const auth = `access_token=${encodeURIComponent(tok)}&appsecret_proof=${proof}`;
    const me = await (await fetch(`${G}/me?fields=id,name&${auth}`)).json();
    if (!me || !/^\d{3,40}$/.test(String(me.id || ''))) return go(home, [clear]);
    const fbid = String(me.id);
    const fbname = cleanName(me.name) || 'Player';
    // copy a small picture: Facebook's own picture links expire
    let pic = null, picType = null;
    try {
      const pj = await (await fetch(`${G}/me/picture?width=96&height=96&redirect=false&${auth}`)).json();
      const src = pj && pj.data && !pj.data.is_silhouette && pj.data.url;
      if (src) {
        const ir = await fetch(src);
        const type = (ir.headers.get('content-type') || '').split(';')[0];
        const buf = await ir.arrayBuffer();
        if (ir.ok && /^image\/(jpeg|png|webp|gif)$/.test(type) && buf.byteLength > 0 && buf.byteLength <= MAX_PIC) { pic = buf; picType = type; }
      }
    } catch (e) { /* no picture is fine */ }

    const db = env.DB;
    await ensureFb(db);
    const now = Math.floor(Date.now() / 1000);
    const old = await db.prepare('SELECT pkey FROM fb_players WHERE fbid = ?1').bind(fbid).first();
    if (old) {
      await db.prepare('UPDATE fb_players SET fbname = ?2, pic = ?3, pic_type = ?4, updated = ?5 WHERE fbid = ?1').bind(fbid, fbname, pic, picType, now).run();
    } else {
      await db.prepare('INSERT INTO fb_players (fbid, pkey, fbname, nick, show_pic, pic, pic_type, created, updated) VALUES (?1, ?2, ?3, \'\', 1, ?4, ?5, ?6, ?6)')
        .bind(fbid, randomKey(12), fbname, pic, picType, now).run();
    }
    const token = randomKey(32);
    await db.batch([
      db.prepare('INSERT INTO fb_sessions (token, fbid, created) VALUES (?1, ?2, ?3)').bind(await sha256hex(token), fbid, now),
      db.prepare('DELETE FROM fb_sessions WHERE created < ?1').bind(now - SESSION_DAYS * 86400),
    ]);
    return go(home, [clear, cookie(SESSION_COOKIE, token, SESSION_DAYS * 86400, request)]);
  } catch (e) {
    return go(home, [clear]);
  }
}

function meOut(p, env) {
  if (!p) return { ready: ready(env), loggedIn: false };
  return {
    ready: ready(env), loggedIn: true, name: displayName(p), fbname: p.fbname, nick: p.nick, showPic: !!p.show_pic,
    pic: p.show_pic ? `/api/fb/pic/${p.pkey}?v=${p.updated}` : '', picKey: p.pkey,
  };
}

async function updateMe(request, env) {
  const p = await sessionPlayer(request, env);
  if (!p) return json({ error: 'not_logged_in' }, 401);
  let body;
  try { body = await request.json(); } catch (e) { return json({ error: 'bad_json' }, 400); }
  const nick = cleanName(body.nick);
  if (nick && BAD.test(nick)) return json({ error: 'name_not_allowed' }, 400);
  const show = body.showPic ? 1 : 0;
  const now = Math.floor(Date.now() / 1000);
  await env.DB.prepare('UPDATE fb_players SET nick = ?2, show_pic = ?3, updated = ?4 WHERE fbid = ?1').bind(p.fbid, nick, show, now).run();
  const q = { ...p, nick, show_pic: show, updated: now };
  // keep the leaderboards in step right away
  for (const { t, follow } of PIC_TABLES) {
    const pic = follow ? (show ? p.pkey : '') : null;   // null: keep the game's own choice unless the picture is now hidden
    try {
      if (pic !== null) await env.DB.prepare(`UPDATE ${t} SET name = ?2, pic = ?3 WHERE id = ?1`).bind('f_' + p.pkey, displayName(q), pic).run();
      else await env.DB.prepare(`UPDATE ${t} SET name = ?2${show ? '' : ", pic = ''"} WHERE id = ?1`).bind('f_' + p.pkey, displayName(q)).run();
    } catch (e) { /* table not created yet */ }
  }
  return json(meOut(q, env));
}

async function logout(request, env) {
  const tok = readCookies(request)[SESSION_COOKIE];
  if (tok && env.DB) { await ensureFb(env.DB); await env.DB.prepare('DELETE FROM fb_sessions WHERE token = ?1').bind(await sha256hex(tok)).run(); }
  return json({ ok: true }, 200, { 'set-cookie': cookie(SESSION_COOKIE, '', 0, request) });
}

async function deleteMine(request, env) {
  const p = await sessionPlayer(request, env);
  if (!p) return json({ error: 'not_logged_in' }, 401);
  await deletePlayer(env.DB, p.fbid);
  return json({ ok: true }, 200, { 'set-cookie': cookie(SESSION_COOKIE, '', 0, request) });
}

// Facebook calls this when a person removes the app and asks for their data to be deleted.
async function deletionCallback(request, env) {
  if (!ready(env)) return json({ error: 'not_configured' }, 503);
  let sr = '';
  try { sr = (await request.formData()).get('signed_request') || ''; } catch (e) { /* not a form */ }
  const [sig, payload] = String(sr).split('.');
  if (!sig || !payload) return json({ error: 'bad_request' }, 400);
  const want = b64url(await hmac(env.FB_APP_SECRET, payload));
  if (want !== sig) return json({ error: 'bad_signature' }, 400);
  let data;
  try { data = JSON.parse(new TextDecoder().decode(b64urlDecode(payload))); } catch (e) { return json({ error: 'bad_payload' }, 400); }
  const fbid = String((data && data.user_id) || '');
  if (!/^\d{3,40}$/.test(fbid)) return json({ error: 'bad_user' }, 400);
  await deletePlayer(env.DB, fbid);
  const code = randomKey(9);
  await env.DB.prepare('INSERT INTO fb_deletions (code, created) VALUES (?1, ?2)').bind(code, Math.floor(Date.now() / 1000)).run();
  return json({ url: `${SITE}/privacy/deletion/?code=${code}`, confirmation_code: code });
}

async function picture(env, key) {
  if (!env.DB || !/^[A-Za-z0-9_-]{8,40}$/.test(key)) return new Response('Not found', { status: 404 });
  await ensureFb(env.DB);
  const r = await env.DB.prepare('SELECT pic, pic_type, show_pic FROM fb_players WHERE pkey = ?1').bind(key).first();
  if (!r || !r.pic || !r.show_pic) return new Response('Not found', { status: 404, headers: { 'cache-control': 'no-store' } });
  // D1 returns a BLOB as an array of byte values: turn it back into bytes
  const bytes = r.pic instanceof ArrayBuffer ? new Uint8Array(r.pic) : Uint8Array.from(r.pic);
  return new Response(bytes, { headers: { 'content-type': r.pic_type || 'image/jpeg', 'cache-control': 'public, max-age=3600', 'x-content-type-options': 'nosniff' } });
}

async function deletionStatus(env, code) {
  if (!env.DB || !/^[A-Za-z0-9_-]{6,20}$/.test(code)) return json({ found: false });
  await ensureFb(env.DB);
  const r = await env.DB.prepare('SELECT created FROM fb_deletions WHERE code = ?1').bind(code).first();
  return json(r ? { found: true, done: true, created: r.created } : { found: false });
}

export async function onRequest(context) {
  const { request, env, params } = context;
  const parts = [].concat(params.route || []);
  const what = parts[0] || '';
  const m = request.method;
  try {
    if (m === 'GET' && what === 'config') return json({ appId: APP_ID, ready: ready(env) });
    if (m === 'GET' && what === 'start') return start(request, env);
    if (m === 'GET' && what === 'callback') return callback(request, env);
    if (m === 'GET' && what === 'me') return json(meOut(await sessionPlayer(request, env), env));
    if (m === 'POST' && what === 'me') return updateMe(request, env);
    if (m === 'POST' && what === 'logout') return logout(request, env);
    if (m === 'POST' && what === 'delete') return deleteMine(request, env);
    if (m === 'POST' && what === 'deletion') return deletionCallback(request, env);
    if (m === 'GET' && what === 'deletion-status') return deletionStatus(env, new URL(request.url).searchParams.get('code') || '');
    if (m === 'GET' && what === 'pic') return picture(env, parts[1] || '');
    return json({ error: 'not_found' }, 404);
  } catch (e) {
    return json({ error: 'server' }, 500);
  }
}
