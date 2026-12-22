/* Shabu Feast — online leaderboard for soapyape.com (same system as Number Garden / Shabu Sort).
   The Godot game calls window.SFLB through JavaScriptBridge (scripts/web_lb.gd):
     SFLB.enabled()             -> true only on soapyape.com (or ?lbtest=1 for testing)
     SFLB.gate(lang, done)      -> asks for a nickname once before the first game, then calls done()
     SFLB.open(lang)            -> shows the ranking
     SFLB.sync(cleared, stars)  -> quietly sends progress after a level (only once a name is set)
   Ranked by levels cleared, then total stars (API /api/scores?game=shabu-feast, table scores_sf).
   Name / player id live in this browser's localStorage, or the player logs in with Facebook (shared
   SoapyApe login, /api/fb): then the name and profile photo come from there. The forms are plain HTML
   on top of the game so Thai typing and phone keyboards work normally. */
(function () {
  var host = '';
  try { host = location.hostname; } catch (e) {}
  var on = /(^|\.)soapyape\.com$/i.test(host) || /(^|\.)soapyape\.pages\.dev$/i.test(host) || /[?&]lbtest=1/.test(location.search);
  try { if (!on && window.parent !== window && /[?&]lbtest=1/.test(window.parent.location.search)) on = true; } catch (e) {}
  var API = '/api/scores?game=shabu-feast';
  var NK = 'sf-name-v1', IK = 'sf-pid-v1', SK = 'sf-name-skip-v1';
  function get(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function put(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  var pid = get(IK);
  if (!/^[A-Za-z0-9_-]{8,64}$/.test(pid)) {
    pid = ((window.crypto && crypto.randomUUID) ? crypto.randomUUID() : (String(Math.random()).slice(2) + Date.now().toString(36) + '0000000000')).replace(/[^A-Za-z0-9_-]/g, '');
    put(IK, pid);
  }
  var lang = 'th', lastSent = '', mine = { level: 0, stars: 0 };
  var FB = { ready: false, loggedIn: false }, delArm = false;
  var hasName = function () { return FB.loggedIn || !!get(NK); };
  var fbMe = on ? fetch('/api/fb/me', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) { FB = j || FB; return FB; }).catch(function () { return FB; }) : Promise.resolve(FB);

  var T = {
    th: {
      firstTitle: 'ตั้งชื่อร้านก่อนเปิดร้าน', nameTitle: 'ชื่อบนตารางอันดับ',
      nameInfo: 'ชื่อจะแสดงบนตารางอันดับของเว็บ พร้อมจำนวนด่านที่ผ่านและดาวที่ได้ อัปเดตให้อัตโนมัติ',
      ph: 'ชื่อเล่น (ไม่เกิน 16 ตัวอักษร)', privacy: 'อย่าใส่ข้อมูลส่วนตัว เพราะทุกคนเห็นชื่อนี้',
      start: 'เปิดร้านเลย', save: 'บันทึก', skip: 'ข้าม (ไม่ขึ้นอันดับ)', cancel: 'ยกเลิก', saving: 'กำลังบันทึก...',
      rankTitle: 'อันดับผู้เล่น', rankInfo: 'จัดอันดับจากจำนวนด่านที่ผ่าน ถ้าเท่ากันดูจากดาวรวม',
      empty: 'ยังไม่มีใครบนตารางอันดับ เป็นคนแรกเลย!', loading: 'กำลังโหลด...',
      you: 'อันดับของคุณ', lv: 'ผ่าน', lvU: 'ด่าน', change: 'เปลี่ยนชื่อ', setName: 'ตั้งชื่อเพื่อขึ้นอันดับ', close: 'ปิด',
      fbBtn: 'เข้าสู่ระบบด้วย Facebook', fbNote: 'ขึ้นอันดับพร้อมรูปโปรไฟล์ · หรือตั้งชื่อเล่นด้านล่าง',
      fbAs: 'เข้าสู่ระบบด้วย Facebook ในชื่อ', showPic: 'แสดงรูปโปรไฟล์บนตาราง',
      logout: 'ออกจากระบบ', del: 'ลบข้อมูล Facebook', delConfirm: 'กดอีกครั้งเพื่อยืนยันการลบ',
      delWarn: 'จะลบชื่อ รูป และอันดับที่ผูกกับ Facebook (เซฟเกมในเครื่องนี้ยังอยู่)', delDone: 'ลบข้อมูล Facebook ของคุณแล้ว', loggedOut: 'ออกจากระบบแล้ว เกมยังเซฟไว้ในเครื่องนี้',
      err: { not_configured: 'ระบบอันดับยังไม่เปิดใช้งาน', name_not_allowed: 'ชื่อนี้ใช้ไม่ได้ ลองชื่ออื่นนะ', bad_name: 'กรอกชื่อก่อนนะ', slow_down: 'ส่งบ่อยเกินไป รอสักครู่แล้วลองใหม่', network: 'เชื่อมต่อไม่ได้ ลองใหม่อีกครั้ง' }
    },
    en: {
      firstTitle: 'Name your shop', nameTitle: 'Leaderboard name',
      nameInfo: 'Your name shows on the website leaderboard with the levels you have cleared and your stars. It updates automatically.',
      ph: 'Nickname (up to 16 characters)', privacy: "Don't use personal info, everyone can see this name",
      start: 'Open the shop', save: 'Save', skip: 'Skip (no ranking)', cancel: 'Cancel', saving: 'Saving...',
      rankTitle: 'Leaderboard', rankInfo: 'Ranked by levels cleared, ties broken by total stars',
      empty: 'Nobody on the leaderboard yet. Be the first!', loading: 'Loading...',
      you: 'Your rank', lv: '', lvU: 'levels', change: 'Change name', setName: 'Set a name to join', close: 'Close',
      fbBtn: 'Log in with Facebook', fbNote: 'Join with your profile photo · or pick a nickname below',
      fbAs: 'Logged in with Facebook as', showPic: 'Show my profile photo',
      logout: 'Log out', del: 'Delete Facebook data', delConfirm: 'Tap again to delete',
      delWarn: 'This deletes your name, photo and ranking linked to Facebook (the save on this device stays)', delDone: 'Your Facebook data was deleted', loggedOut: 'Logged out. Your game is still saved on this device',
      err: { not_configured: 'The leaderboard is not open yet', name_not_allowed: "That name isn't allowed, try another", bad_name: 'Please enter a name', slow_down: 'Too many tries, wait a moment', network: "Couldn't connect, please try again" }
    }
  };
  function t() { return T[lang] || T.th; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function lvText(n) { var L = t(); return (L.lv ? L.lv + ' ' : '') + n + ' ' + L.lvU; }

  var css = document.createElement('style');
  css.textContent =
    'html,body{position:fixed;inset:0;overflow:hidden;overscroll-behavior:none}#sflb,#sflb *{box-sizing:border-box}#sflb{position:fixed;inset:0;z-index:50;display:none;align-items:center;justify-content:center;background:rgba(40,20,8,.6);font-family:"Noto Sans Thai",Kanit,system-ui,sans-serif;color:#5b3417}' +
    '#sflb.show{display:flex}' +
    '#sflb .p{width:min(88vw,460px);max-height:88vh;overflow:auto;background:#fdf3dc;border:4px solid #8a5530;border-radius:6px;box-shadow:0 0 0 4px #e0b27a,0 8px 0 4px rgba(74,38,18,.45);padding:18px 18px 16px;text-align:center}' +
    '#sflb h2{margin:2px 0 6px;font-size:24px;font-weight:700;color:#c8402a}' +
    '#sflb .i{margin:4px 0 8px;font-size:15px;line-height:1.45}' +
    '#sflb input{width:100%;font:inherit;font-size:19px;padding:10px 12px;border-radius:4px;border:3px solid #b07444;background:#fff;color:#5b3417;text-align:center;outline:none}' +
    '#sflb input:focus{border-color:#d9412b}' +
    '#sflb .m{min-height:20px;margin:6px 0;font-size:14px;color:#9a6a3a}' +
    '#sflb .b{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:8px}' +
    '#sflb button{font:inherit;font-size:17px;font-weight:600;border:0;border-radius:4px;padding:10px 18px;cursor:pointer;background:#d9412b;color:#fff;border-bottom:5px solid #8f2a1a}' +
    '#sflb button.g{background:#f6e2bf;color:#5b3417;border-bottom-color:#b07444}' +
    '#sflb ol{list-style:none;margin:6px 0;padding:0;display:grid;gap:5px;text-align:left}' +
    '#sflb .fb{background:#1877f2;border-bottom-color:#0f5bc4;width:100%}#sflb .who{font-weight:600}#sflb .pc{display:flex;gap:8px;align-items:center;justify-content:center;margin:6px 0;font-size:15px}#sflb .pc input{width:20px;height:20px}' +
    '#sflb .av{width:26px;height:26px;border-radius:50%;object-fit:cover;background:#f3d9b0;display:block}' +
    '#sflb li{display:grid;grid-template-columns:30px 26px 1fr auto;gap:8px;align-items:center;background:#fff;border:2px solid #e8c99a;border-radius:4px;padding:6px 10px;font-size:16px}' +
    '#sflb li.me{background:#ffe2a8}#sflb li b{font-variant-numeric:tabular-nums;color:#c8402a}' +
    '#sflb li .n{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#sflb li .s{font-size:13px;opacity:.9;white-space:nowrap}#sflb .st{color:#e0a21b}';
  document.head.appendChild(css);
  var box = null;
  function modal(html, acts) {
    if (!box) {
      box = document.createElement('div'); box.id = 'sflb';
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
  // after the on-screen keyboard closes, phones can leave the page scrolled; put everything back
  function fixView() {
    try { window.scrollTo(0, 0); document.documentElement.scrollTop = 0; document.body.scrollTop = 0; } catch (e) {}
    try { window.dispatchEvent(new Event('resize')); } catch (e) {}
    try { if (window.parent && window.parent !== window) window.parent.postMessage({ type: 'sf-fix' }, location.origin); } catch (e) {}
  }
  function close(done) {
    var a = document.activeElement;
    if (a && box && box.contains(a) && a.blur) a.blur();
    if (box) { box.classList.remove('show'); box.innerHTML = ''; }
    fixView(); setTimeout(fixView, 250); setTimeout(fixView, 700);
    var c = document.getElementById('canvas'); if (c) { try { c.focus({ preventScroll: true }); } catch (e) { c.focus(); } }
    if (typeof done === 'function') setTimeout(done, touch ? 350 : 0);
  }
  function tellParent() { try { if (window.parent && window.parent !== window) window.parent.postMessage({ type: 'lb-refresh', game: 'shabu-feast' }, location.origin); } catch (e) {} }
  function req(method, body) {
    return fetch(API + (method === 'GET' ? '&id=' + encodeURIComponent(pid) : ''), method === 'GET' ? { cache: 'no-store' } :
      { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw j; return j; }); });
  }
  var sig = function (nm) { return [FB.loggedIn ? 'fb' : nm, mine.level, mine.stars].join('|'); };
  function send(nm) {
    var m = mine;
    if (m.level < 1) { lastSent = sig(nm); tellParent(); return Promise.resolve({}); }   // nothing cleared yet: just remember the name
    return req('POST', { id: pid, name: nm, level: m.level, stars: m.stars }).then(function (j) {
      lastSent = sig(nm); tellParent(); return j;
    });
  }
  function errText(e) { return t().err[e && e.error] || t().err.network; }
  function fbLogin() {
    var back = '/play/shabu-feast/';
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
      ? '<p class="i who">' + L.fbAs + ' ' + esc(FB.fbname) + '</p>'
      : (FB.ready ? '<div class="b"><button class="fb" data-a="fb">' + L.fbBtn + '</button></div><p class="i">' + L.fbNote + '</p>' : '');
    var val = o.nm != null ? o.nm : (fb ? (FB.nick || FB.fbname) : get(NK));
    modal('<h2>' + (first ? L.firstTitle : L.nameTitle) + '</h2>' + head + '<p class="i">' + L.nameInfo + '</p>' +
      '<input id="sflbName" maxlength="16" autocomplete="nickname" placeholder="' + esc(L.ph) + '" value="' + esc(val) + '">' +
      (fb && FB.picKey ? '<label class="pc"><input type="checkbox" id="sflbPic"' + (FB.showPic ? ' checked' : '') + '>' + L.showPic + '</label>' : '') +
      '<p class="m" id="sflbMsg">' + esc(o.err || L.privacy) + '</p>' +
      '<div class="b"><button data-a="go">' + (first ? L.start : L.save) + '</button><button class="g" data-a="skip">' + (first ? L.skip : L.cancel) + '</button></div>' +
      (fb ? '<div class="b"><button class="g" data-a="out">' + L.logout + '</button><button class="g" data-a="del">' + (delArm ? L.delConfirm : L.del) + '</button></div>' : ''),
      {
        go: function () {
          var inp = document.getElementById('sflbName'), nm = (inp ? inp.value : '').trim();
          if (!nm) { nameForm({ first: first, err: L.err.bad_name, done: o.done }); return; }
          var msg = document.getElementById('sflbMsg'); if (msg) msg.textContent = L.saving;
          var pc = document.getElementById('sflbPic');
          var pre = fb ? fbPost('/api/fb/me', { nick: nm === FB.fbname ? '' : nm, showPic: pc ? pc.checked : FB.showPic }).then(function (j) { FB = j; }) : Promise.resolve();
          pre.then(function () { return send(fb ? '' : nm); })
            .then(function () { if (!fb) put(NK, nm); put(SK, ''); close(o.done); })
            .catch(function (e) { nameForm({ first: first, err: errText(e), done: o.done, nm: nm }); });
        },
        skip: function () { if (first) put(SK, '1'); delArm = false; close(o.done); },
        fb: fbLogin,
        out: function () {
          fbPost('/api/fb/logout').then(function () { FB = { ready: FB.ready, loggedIn: false }; lastSent = ''; tellParent(); nameForm({ first: first, err: L.loggedOut, done: o.done }); })
            .catch(function (e) { nameForm({ first: first, err: errText(e), done: o.done }); });
        },
        del: function () {
          if (!delArm) { delArm = true; nameForm({ first: first, err: L.delWarn, done: o.done }); return; }
          delArm = false;
          fbPost('/api/fb/delete').then(function () { FB = { ready: FB.ready, loggedIn: false }; lastSent = ''; tellParent(); nameForm({ first: first, err: L.delDone, done: o.done }); })
            .catch(function (e) { nameForm({ first: first, err: errText(e), done: o.done }); });
        }
      });
    var inp = document.getElementById('sflbName');
    if (inp) {
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var b = box.querySelector('[data-a="go"]'); if (b) b.click(); } });
      if (!touch && !fb) setTimeout(function () { inp.focus({ preventScroll: true }); }, 50);
    }
  }
  function list(d) {
    var L = t();
    var rows = (d.top || []).map(function (r, i) {
      var me = r.mine || (d.me && d.me.name === r.name && d.me.level === r.level && d.me.stars === r.stars);
      var av = /^[A-Za-z0-9_-]{8,40}$/.test(r.pic || '') ? '<img class="av" src="/api/fb/pic/' + r.pic + '" alt="">' : '<span class="av"></span>';
      return '<li' + (me ? ' class="me"' : '') + '><b>' + (i + 1) + '</b>' + av + '<span class="n">' + esc(r.name) + '</span><span class="s">' + lvText(r.level) + ' · <span class="st">★</span>' + r.stars + '</span></li>';
    }).join('');
    modal('<h2>' + L.rankTitle + '</h2><p class="i">' + L.rankInfo + '</p>' +
      (rows ? '<ol>' + rows + '</ol>' : '<p class="i">' + L.empty + '</p>') +
      (d.me ? '<p class="i">' + L.you + ': #' + d.me.rank + ' · ' + esc(d.me.name) + ' · ' + lvText(d.me.level) + '</p>' : '') +
      '<div class="b"><button data-a="name">' + (hasName() ? L.change : L.setName) + '</button><button class="g" data-a="close">' + L.close + '</button></div>',
      { name: function () { nameForm({ done: function () { open(); } }); }, close: close });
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

  window.SFLB = {
    enabled: function () { return on; },
    gate: function (lg, done) {
      if (lg) lang = lg;
      fbMe.then(function () {
        if (!on || hasName() || get(SK) === '1') { call(done); return; }
        nameForm({ first: true, done: function () { call(done); } });
      });
    },
    open: function (lg) { if (on) open(lg); },
    sync: function (level, stars) {
      mine = { level: Math.max(0, Math.floor(Number(level) || 0)), stars: Math.max(0, Math.floor(Number(stars) || 0)) };
      if (!on || mine.level < 1) return;
      fbMe.then(function () {
        if (!hasName() || lastSent === sig(get(NK))) return;
        send(get(NK)).catch(function () {});
      });
    }
  };
})();
