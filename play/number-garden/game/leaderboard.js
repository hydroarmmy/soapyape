/* Number Garden — online leaderboard for soapyape.com (same system as Cozy Cat Combo).
   The Godot game calls window.NGLB through JavaScriptBridge:
     NGLB.enabled()            -> true only on soapyape.com (or ?lbtest=1 for testing)
     NGLB.gate(lang, done)     -> asks for a nickname once before the first game, then calls done()
     NGLB.open(lang)           -> shows the player ranking
     NGLB.sync(level, score)   -> quietly sends progress after a level (only once a name is set)
   Name / player id live in this browser's localStorage, or the player logs in with Facebook (shared
   SoapyApe login, /api/fb): then the name and profile photo come from there and the save is kept in
   the cloud (/api/save). The cloud save is merged into the game's save.cfg BEFORE Godot starts: the
   .wasm download is held until the merge is done (at most a few seconds), so the game simply loads it. The forms are plain HTML on top of the
   game so Thai typing and phone keyboards work normally. */
(function () {
  var host = '';
  try { host = location.hostname; } catch (e) {}
  var on = /(^|\.)soapyape\.com$/i.test(host) || /(^|\.)soapyape\.pages\.dev$/i.test(host) || /[?&]lbtest=1/.test(location.search);
  var API = '/api/scores?game=number-garden';
  var NK = 'ng-name-v1', IK = 'ng-pid-v1', SK = 'ng-name-skip-v1';
  function get(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function put(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  var pid = get(IK);
  if (!/^[A-Za-z0-9_-]{8,64}$/.test(pid)) {
    pid = ((window.crypto && crypto.randomUUID) ? crypto.randomUUID() : (String(Math.random()).slice(2) + Date.now().toString(36) + '0000000000')).replace(/[^A-Za-z0-9_-]/g, '');
    put(IK, pid);
  }
  var lang = 'th', lastSent = '', mine = { level: 1, score: 0 };
  var FB = { ready: false, loggedIn: false }, delArm = false;
  var hasName = function () { return FB.loggedIn || !!get(NK); };
  var fbMe = on ? fetch('/api/fb/me', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) { FB = j || FB; return FB; }).catch(function () { return FB; }) : Promise.resolve(FB);

  var T = {
    th: {
      firstTitle: 'ตั้งชื่อเล่นก่อนปลูก', nameTitle: 'ชื่อบนตารางอันดับ',
      nameInfo: 'ชื่อจะแสดงบนตารางอันดับของเว็บ พร้อมด่านที่คุณเล่นถึง และอัปเดตให้อัตโนมัติ',
      ph: 'ชื่อเล่น (ไม่เกิน 16 ตัวอักษร)', privacy: 'อย่าใส่ข้อมูลส่วนตัว เพราะทุกคนเห็นชื่อนี้',
      start: 'เริ่มปลูก', save: 'บันทึก', skip: 'ข้าม (ไม่ขึ้นอันดับ)', cancel: 'ยกเลิก', saving: 'กำลังบันทึก...',
      rankTitle: 'อันดับผู้เล่น', rankInfo: 'จัดอันดับจากด่านที่เล่นถึง ถ้าเท่ากันดูจากคะแนนสูงสุด',
      empty: 'ยังไม่มีใครบนตารางอันดับ เป็นคนแรกเลย!', loading: 'กำลังโหลด...',
      you: 'อันดับของคุณ', lv: 'ด่าน', pts: 'คะแนน', change: 'เปลี่ยนชื่อ', setName: 'ตั้งชื่อเพื่อขึ้นอันดับ', close: 'ปิด',
      fbBtn: 'เข้าสู่ระบบด้วย Facebook', fbNote: 'ขึ้นอันดับพร้อมรูป และเล่นต่อได้ทุกเครื่อง · หรือตั้งชื่อเล่นด้านล่าง',
      fbAs: 'เข้าสู่ระบบด้วย Facebook ในชื่อ', cloud: 'เซฟเกมเก็บบนคลาวด์แล้ว เล่นต่อได้ทุกเครื่อง', showPic: 'แสดงรูปโปรไฟล์บนตาราง',
      logout: 'ออกจากระบบ', del: 'ลบข้อมูล Facebook', delConfirm: 'กดอีกครั้งเพื่อยืนยันการลบ',
      delWarn: 'จะลบชื่อ รูป อันดับ และเซฟบนคลาวด์ที่ผูกกับ Facebook (เซฟในเครื่องนี้ยังอยู่)', delDone: 'ลบข้อมูล Facebook ของคุณแล้ว', loggedOut: 'ออกจากระบบแล้ว เกมยังเซฟไว้ในเครื่องนี้',
      err: { not_configured: 'ระบบอันดับยังไม่เปิดใช้งาน', name_not_allowed: 'ชื่อนี้ใช้ไม่ได้ ลองชื่ออื่นนะ', bad_name: 'กรอกชื่อก่อนนะ', slow_down: 'ส่งบ่อยเกินไป รอสักครู่แล้วลองใหม่', network: 'เชื่อมต่อไม่ได้ ลองใหม่อีกครั้ง' }
    },
    en: {
      firstTitle: 'Pick a nickname', nameTitle: 'Leaderboard name',
      nameInfo: 'Your name shows on the website leaderboard with the level you have reached. It updates automatically.',
      ph: 'Nickname (up to 16 characters)', privacy: "Don't use personal info, everyone can see this name",
      start: 'Start planting', save: 'Save', skip: 'Skip (no ranking)', cancel: 'Cancel', saving: 'Saving...',
      rankTitle: 'Leaderboard', rankInfo: 'Ranked by level reached, ties broken by best score',
      empty: 'Nobody on the leaderboard yet. Be the first!', loading: 'Loading...',
      you: 'Your rank', lv: 'Level', pts: 'pts', change: 'Change name', setName: 'Set a name to join', close: 'Close',
      fbBtn: 'Log in with Facebook', fbNote: 'Join with your photo and continue on any device · or pick a nickname below',
      fbAs: 'Logged in with Facebook as', cloud: 'Your save is kept in the cloud, continue on any device', showPic: 'Show my profile photo',
      logout: 'Log out', del: 'Delete Facebook data', delConfirm: 'Tap again to delete',
      delWarn: 'This deletes your name, photo, ranking and cloud save linked to Facebook (the save on this device stays)', delDone: 'Your Facebook data was deleted', loggedOut: 'Logged out. Your game is still saved on this device',
      err: { not_configured: 'The leaderboard is not open yet', name_not_allowed: "That name isn't allowed, try another", bad_name: 'Please enter a name', slow_down: 'Too many tries, wait a moment', network: "Couldn't connect, please try again" }
    }
  };
  function t() { return T[lang] || T.th; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  var css = document.createElement('style');
  css.textContent =
    'html,body{position:fixed;inset:0;overflow:hidden;overscroll-behavior:none}#nglb,#nglb *{box-sizing:border-box}#nglb{position:fixed;inset:0;z-index:50;display:none;align-items:center;justify-content:center;background:rgba(40,25,10,.55);font-family:Kanit,"Noto Sans Thai",system-ui,sans-serif;color:#5b3417}' +
    '#nglb.show{display:flex}' +
    '#nglb .p{width:min(88vw,460px);max-height:88vh;overflow:auto;background:#fff8e7;border:4px solid #d9b88a;border-radius:24px;box-shadow:0 8px 0 rgba(91,52,23,.35);padding:18px 18px 16px;text-align:center}' +
    '#nglb h2{margin:2px 0 6px;font-size:24px;font-weight:600;color:#3f7d2c}' +
    '#nglb .i{margin:4px 0 8px;font-size:15px;line-height:1.45}' +
    '#nglb input{width:100%;font:inherit;font-size:19px;padding:10px 12px;border-radius:14px;border:3px solid #d9b88a;background:#fff;color:#5b3417;text-align:center;outline:none}' +
    '#nglb input:focus{border-color:#5aa64b}' +
    '#nglb .m{min-height:20px;margin:6px 0;font-size:14px;color:#9a6a3a}' +
    '#nglb .b{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:8px}' +
    '#nglb button{font:inherit;font-size:17px;border:0;border-radius:16px;padding:10px 18px;cursor:pointer;background:#5aa64b;color:#fff;border-bottom:5px solid #3f7d35}' +
    '#nglb button.g{background:#fff3d6;color:#5b3417;border-bottom-color:#d9b88a}' +
    '#nglb ol{list-style:none;margin:6px 0;padding:0;display:grid;gap:5px;text-align:left}' +
    '#nglb .fb{background:#1877f2;border-bottom-color:#0f5bc4;width:100%}#nglb .who{font-weight:600}#nglb .pc{display:flex;gap:8px;align-items:center;justify-content:center;margin:6px 0;font-size:15px}#nglb .pc input{width:20px;height:20px}' +
    '#nglb .av{width:26px;height:26px;border-radius:50%;object-fit:cover;background:#f3e2c6;display:block}' +
    '#nglb li{display:grid;grid-template-columns:30px 26px 1fr auto;gap:8px;align-items:center;background:#fff;border:2px solid #ecd9b8;border-radius:12px;padding:6px 10px;font-size:16px}' +
    '#nglb li.me{background:#ffe9a8}#nglb li b{font-variant-numeric:tabular-nums;color:#3f7d2c}' +
    '#nglb li .n{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#nglb li .s{font-size:13px;opacity:.85;white-space:nowrap}';
  document.head.appendChild(css);
  var box = null;
  function modal(html, acts) {
    if (!box) {
      box = document.createElement('div'); box.id = 'nglb';
      document.body.appendChild(box);
      // keep clicks/keys away from the game while the form is open
      ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'keydown', 'keyup', 'keypress', 'wheel'].forEach(function (ev) {
        box.addEventListener(ev, function (e) { e.stopPropagation(); });
      });
    }
    box.innerHTML = '<div class="p">' + html + '</div>';
    box.classList.add('show');
    Array.prototype.forEach.call(box.querySelectorAll('[data-a]'), function (b) {
      b.addEventListener('click', function () { var f = acts && acts[b.getAttribute('data-a')]; if (f) f(); });
    });
  }
  var touch = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
  // after the on-screen keyboard closes, phones can leave the page scrolled or the canvas
  // sized for the keyboard; put everything back so taps land on the right seed again
  function fixView() {
    try { window.scrollTo(0, 0); document.documentElement.scrollTop = 0; document.body.scrollTop = 0; } catch (e) {}
    try { window.dispatchEvent(new Event('resize')); } catch (e) {}
    try { if (window.parent && window.parent !== window) window.parent.postMessage({ type: 'ng-fix' }, location.origin); } catch (e) {}
  }
  function close(done) {
    var a = document.activeElement;
    if (a && box && box.contains(a) && a.blur) a.blur();
    if (box) { box.classList.remove('show'); box.innerHTML = ''; }
    fixView(); setTimeout(fixView, 250); setTimeout(fixView, 700);
    var c = document.getElementById('canvas'); if (c) { try { c.focus({ preventScroll: true }); } catch (e) { c.focus(); } }
    if (done) setTimeout(done, touch ? 350 : 0);
  }
  function tellParent() { try { if (window.parent && window.parent !== window) window.parent.postMessage({ type: 'lb-refresh', game: 'number-garden' }, location.origin); } catch (e) {} }
  function req(method, body) {
    return fetch(API + (method === 'GET' ? '&id=' + encodeURIComponent(pid) : ''), method === 'GET' ? { cache: 'no-store' } :
      { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw j; return j; }); });
  }
  var sig = function (nm) { return [FB.loggedIn ? 'fb' : nm, mine.level, mine.score].join('|'); };
  function send(nm) {
    var m = mine;
    return req('POST', { id: pid, name: nm, level: m.level, score: m.score }).then(function (j) {
      lastSent = sig(nm); tellParent(); return j;
    });
  }
  function errText(e) { return t().err[e && e.error] || t().err.network; }
  function fbLogin() {
    var back = '/play/number-garden/';
    try { back = top.location.pathname; } catch (e) {}
    var to = '/api/fb/start?return=' + encodeURIComponent(back);
    try { top.location.href = to; } catch (e) { location.href = to; }
  }
  function fbPost(path, body) {
    return fetch(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body || {}) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw j; return j; }); });
  }
  function nameForm(o) {
    o = o || {};
    var L = t(), first = !!o.first, fb = FB.loggedIn;
    var head = fb
      ? '<p class="i who">' + L.fbAs + ' ' + esc(FB.fbname) + '</p><p class="i">' + L.cloud + '</p>'
      : (FB.ready ? '<div class="b"><button class="fb" data-a="fb">' + L.fbBtn + '</button></div><p class="i">' + L.fbNote + '</p>' : '');
    var val = o.nm != null ? o.nm : (fb ? (FB.nick || FB.fbname) : get(NK));
    modal('<h2>' + (first ? L.firstTitle : L.nameTitle) + '</h2>' + head + '<p class="i">' + L.nameInfo + '</p>' +
      '<input id="nglbName" maxlength="16" autocomplete="nickname" placeholder="' + esc(L.ph) + '" value="' + esc(val) + '">' +
      (fb && FB.picKey ? '<label class="pc"><input type="checkbox" id="nglbPic"' + (FB.showPic ? ' checked' : '') + '>' + L.showPic + '</label>' : '') +
      '<p class="m" id="nglbMsg">' + esc(o.err || L.privacy) + '</p>' +
      '<div class="b"><button data-a="go">' + (first ? L.start : L.save) + '</button><button class="g" data-a="skip">' + (first ? L.skip : L.cancel) + '</button></div>' +
      (fb ? '<div class="b"><button class="g" data-a="out">' + L.logout + '</button><button class="g" data-a="del">' + (delArm ? L.delConfirm : L.del) + '</button></div>' : ''),
      {
        go: function () {
          var inp = document.getElementById('nglbName'), nm = (inp ? inp.value : '').trim();
          if (!nm) { nameForm({ first: first, err: L.err.bad_name, done: o.done }); return; }
          var msg = document.getElementById('nglbMsg'); if (msg) msg.textContent = L.saving;
          var pc = document.getElementById('nglbPic');
          var pre = fb ? fbPost('/api/fb/me', { nick: nm === FB.fbname ? '' : nm, showPic: pc ? pc.checked : FB.showPic }).then(function (j) { FB = j; }) : Promise.resolve();
          pre.then(function () { return send(fb ? '' : nm); })
            .then(function () { if (!fb) put(NK, nm); put(SK, ''); close(o.done); })
            .catch(function (e) { nameForm({ first: first, err: errText(e), done: o.done, nm: nm }); });
        },
        skip: function () { if (first) put(SK, '1'); delArm = false; close(o.done); },
        fb: fbLogin,
        out: function () {
          fbPost('/api/fb/logout').then(function () { FB = { ready: FB.ready, loggedIn: false }; CLOUD.stop(); lastSent = ''; tellParent(); nameForm({ first: first, err: L.loggedOut, done: o.done }); })
            .catch(function (e) { nameForm({ first: first, err: errText(e), done: o.done }); });
        },
        del: function () {
          if (!delArm) { delArm = true; nameForm({ first: first, err: L.delWarn, done: o.done }); return; }
          delArm = false;
          fbPost('/api/fb/delete').then(function () { FB = { ready: FB.ready, loggedIn: false }; CLOUD.stop(); lastSent = ''; tellParent(); nameForm({ first: first, err: L.delDone, done: o.done }); })
            .catch(function (e) { nameForm({ first: first, err: errText(e), done: o.done }); });
        }
      });
    var inp = document.getElementById('nglbName');
    if (inp) {
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var b = box.querySelector('[data-a="go"]'); if (b) b.click(); } });
      if (!touch && !fb) setTimeout(function () { inp.focus({ preventScroll: true }); }, 50);
    }
  }
  function list(d) {
    var L = t();
    var rows = (d.top || []).map(function (r, i) {
      var me = r.mine || (d.me && d.me.name === r.name && d.me.level === r.level && d.me.score === r.score);
      var av = /^[A-Za-z0-9_-]{8,40}$/.test(r.pic || '') ? '<img class="av" src="/api/fb/pic/' + r.pic + '" alt="">' : '<span class="av"></span>';
      return '<li' + (me ? ' class="me"' : '') + '><b>' + (i + 1) + '</b>' + av + '<span class="n">' + esc(r.name) + '</span><span class="s">' + L.lv + ' ' + r.level + ' · ' + r.score + ' ' + L.pts + '</span></li>';
    }).join('');
    modal('<h2>' + L.rankTitle + '</h2><p class="i">' + L.rankInfo + '</p>' +
      (rows ? '<ol>' + rows + '</ol>' : '<p class="i">' + L.empty + '</p>') +
      (d.me ? '<p class="i">' + L.you + ': #' + d.me.rank + ' · ' + esc(d.me.name) + ' · ' + L.lv + ' ' + d.me.level + '</p>' : '') +
      '<div class="b"><button data-a="name">' + (hasName() ? L.change : L.setName) + '</button><button class="g" data-a="close">' + L.close + '</button></div>',
      { name: function () { nameForm({ done: open }); }, close: close });
  }
  function open(lg) {
    if (lg) lang = lg;
    var L = t();
    modal('<h2>' + L.rankTitle + '</h2><p class="i">' + L.loading + '</p><div class="b"><button class="g" data-a="close">' + L.close + '</button></div>', { close: close });
    req('GET').then(list).catch(function (e) {
      modal('<h2>' + L.rankTitle + '</h2><p class="i">' + errText(e) + '</p><div class="b"><button class="g" data-a="close">' + L.close + '</button></div>', { close: close });
    });
  }
  function call(cb) { try { if (typeof cb === 'function') cb(); } catch (e) {} }

  /* ---------- cloud save for players logged in with Facebook ----------
     Godot keeps the save as a text file (ConfigFile) in IndexedDB '/userfs', store FILE_DATA, the layout of
     Emscripten's IDBFS. Before the engine starts we merge the cloud copy into it: furthest level, most
     harvests, best score, every flower/tool/pest seen; petals, gifts and ad counters from the save that got
     further; settings stay per device. Afterwards the file is uploaded whenever it changes. */
  var CLOUD = (function () {
    var API = '/api/save?game=number-garden', DIR = '/userfs/godot/app_userdata/NumberGarden', FILE = DIR + '/save.cfg';
    var DIRS = ['/userfs/godot', '/userfs/godot/app_userdata', DIR];
    var active = false, lastUp = '', timer = 0;
    function db() {
      return new Promise(function (res, rej) {
        var rq = indexedDB.open('/userfs', 21);
        rq.onupgradeneeded = function () {
          var d = rq.result;
          if (!d.objectStoreNames.contains('FILE_DATA')) d.createObjectStore('FILE_DATA').createIndex('timestamp', 'timestamp', { unique: false });
        };
        rq.onsuccess = function () { res(rq.result); };
        rq.onerror = function () { rej(rq.error); };
      });
    }
    function readLocal() {
      return db().then(function (d) {
        return new Promise(function (res) {
          var rq = d.transaction('FILE_DATA', 'readonly').objectStore('FILE_DATA').get(FILE);
          rq.onsuccess = function () { d.close(); var v = rq.result; res(v && v.contents ? new TextDecoder().decode(v.contents) : null); };
          rq.onerror = function () { d.close(); res(null); };
        });
      });
    }
    function writeLocal(text) {
      return db().then(function (d) {
        return new Promise(function (res, rej) {
          var tx = d.transaction('FILE_DATA', 'readwrite'), st = tx.objectStore('FILE_DATA'), now = new Date();
          DIRS.forEach(function (p) { var g = st.get(p); g.onsuccess = function () { if (!g.result) st.put({ timestamp: now, mode: 16893 }, p); }; });
          st.put({ timestamp: now, mode: 33206, contents: new TextEncoder().encode(text) }, FILE);
          tx.oncomplete = function () { d.close(); res(); };
          tx.onerror = function () { d.close(); rej(tx.error); };
        });
      });
    }
    function parse(t) {
      var o = { _order: [] }, sec = null, ok = true;
      String(t || '').split(/\r?\n/).forEach(function (line) {
        var l = line.trim(); if (!l) return;
        var m = /^\[([^\]]+)\]$/.exec(l);
        if (m) { sec = m[1]; if (!o[sec]) { o[sec] = {}; o._order.push(sec); } return; }
        var i = l.indexOf('=');
        if (i > 0 && sec) o[sec][l.slice(0, i)] = l.slice(i + 1); else ok = false;
      });
      return ok && o.player ? o : null;
    }
    function write(o) {
      return o._order.map(function (sec) { return '[' + sec + ']\n\n' + Object.keys(o[sec]).map(function (k) { return k + '=' + o[sec][k]; }).join('\n') + '\n'; }).join('\n');
    }
    var norm = function (t) { var o = parse(t); return o ? write(o) : t; };
    var num = function (v) { var n = parseFloat(v); return isFinite(n) ? n : 0; };
    var items = function (v) { var m = /^(.*?)\[(.*)\](\)?)$/.exec(v || ''); return m ? { pre: m[1], post: m[3], list: m[2].trim() ? m[2].split(/,\s*/) : [] } : null; };
    var rank = function (p) { return [num(p.level), num(p.harvested), num(p.petals)]; };
    function ahead(a, b) { var x = rank(a), y = rank(b); for (var i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]; return false; }
    function merge(loc, cl) {
      var Lo = parse(loc), Cl = parse(cl);
      if (!Lo || !Cl) {   // a layout we don't know: keep whichever got further
        var lv = function (t) { var m = /\nlevel=(\d+)/.exec('\n' + t); return m ? +m[1] : 0; };
        return lv(cl) > lv(loc) ? cl : loc;
      }
      var cAhead = ahead(Cl.player, Lo.player), base = cAhead ? Cl : Lo, other = cAhead ? Lo : Cl;
      var out = JSON.parse(JSON.stringify(base)), p = out.player, q = other.player;
      ['level', 'harvested', 'best_score', 'served_total', 'pests_removed'].forEach(function (k) { if (k in q && (!(k in p) || num(q[k]) > num(p[k]))) p[k] = q[k]; });
      ['unlocked', 'tools_seen', 'pests_seen'].forEach(function (k) {
        var a = items(p[k]), b = items(q[k]); if (!a || !b) return;
        b.list.forEach(function (x) { if (a.list.indexOf(x) < 0) a.list.push(x); });
        p[k] = a.pre + '[' + a.list.join(', ') + ']' + a.post;
      });
      ['tutorial_seen', 'remove_ads'].forEach(function (k) { if (q[k] === 'true') p[k] = 'true'; });
      if (Lo.settings) { out.settings = Lo.settings; if (out._order.indexOf('settings') < 0) out._order.push('settings'); }
      return write(out);
    }
    function upload(text) {
      if (!active || !text || text === lastUp) return;
      lastUp = text;
      fetch(API, { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ data: { cfg: text } }) })
        .then(function (r) { if (!r.ok) lastUp = ''; }).catch(function () { lastUp = ''; });
    }
    function check() { if (active) readLocal().then(function (t) { if (t) upload(t); }).catch(function () {}); }
    // runs while the game downloads; the engine waits for it (never longer than a few seconds)
    var ready = new Promise(function (resolve) {
      if (!on || !window.indexedDB) { resolve(); return; }
      var done = false, finish = function () { if (!done) { done = true; resolve(); } };
      setTimeout(function () { if (!done) { active = false; finish(); } }, 6000);   // too slow: play on this device's save, don't upload this time
      fbMe.then(function (me) {
        if (!me.loggedIn) { finish(); return; }
        return Promise.all([fetch(API, { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }), readLocal()]).then(function (x) {
          if (done) return;
          var cl = x[0] && x[0].save && x[0].save.data && x[0].save.data.cfg, loc = x[1];
          active = true;
          if (!cl) { upload(loc); finish(); return; }
          if (!loc) { lastUp = cl; return writeLocal(cl).then(finish); }
          var m = merge(loc, cl), work = m !== norm(loc) ? writeLocal(m) : Promise.resolve();
          if (m !== norm(cl)) upload(m); else lastUp = cl;
          return work.then(finish);
        });
      }).catch(finish);
    });
    // hold the engine's .wasm download until the save is ready, so Godot reads the merged file
    var realFetch = window.fetch;
    window.fetch = function (input, init) {
      var url = typeof input === 'string' ? input : (input && input.url) || '';
      var p = realFetch(input, init);
      return /\.wasm(\?|$)/.test(url) ? Promise.all([p, ready]).then(function (x) { return x[0]; }) : p;
    };
    setInterval(check, 45000);
    document.addEventListener('visibilitychange', function () { if (document.hidden) check(); });
    return {
      ready: ready,
      // level and best score in this device's save, for the leaderboard
      progress: function () { return readLocal().then(function (t) { var o = parse(t); return o ? { level: num(o.player.level), score: num(o.player.best_score) } : null; }); },
      soon: function () { if (!active) return; clearTimeout(timer); timer = setTimeout(check, 4000); },
      stop: function () { active = false; clearTimeout(timer); }
    };
  })();

  // just logged in (or came back logged in): put this save's progress on the board under the Facebook name
  CLOUD.ready.then(function () {
    if (!FB.loggedIn) return;
    CLOUD.progress().then(function (pr) {
      if (!pr) return;
      mine = { level: Math.max(mine.level, Math.max(1, Math.floor(pr.level))), score: Math.max(mine.score, Math.max(0, Math.floor(pr.score))) };
      if (lastSent !== sig(get(NK))) send(get(NK)).catch(function () {});
    }).catch(function () {});
  });

  window.NGLB = {
    enabled: function () { return on; },
    gate: function (lg, done) {
      if (lg) lang = lg;
      fbMe.then(function () {
        if (!on || hasName() || get(SK) === '1') { call(done); return; }
        nameForm({ first: true, done: function () { call(done); } });
      });
    },
    open: function (lg) { if (on) open(lg); },
    sync: function (level, score) {
      mine = { level: Math.max(1, Math.floor(Number(level) || 1)), score: Math.max(0, Math.floor(Number(score) || 0)) };
      CLOUD.soon();
      if (!on || !hasName()) return;
      if (lastSent === sig(get(NK))) return;
      send(get(NK)).catch(function () {});
    }
  };
})();
