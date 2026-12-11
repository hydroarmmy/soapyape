/* Number Garden — online leaderboard for soapyape.com (same system as Cozy Cat Combo).
   The Godot game calls window.NGLB through JavaScriptBridge:
     NGLB.enabled()            -> true only on soapyape.com (or ?lbtest=1 for testing)
     NGLB.gate(lang, done)     -> asks for a nickname once before the first game, then calls done()
     NGLB.open(lang)           -> shows the player ranking
     NGLB.sync(level, score)   -> quietly sends progress after a level (only once a name is set)
   Name / player id live in this browser's localStorage. The forms are plain HTML on top of the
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

  var T = {
    th: {
      firstTitle: 'ตั้งชื่อเล่นก่อนปลูก', nameTitle: 'ชื่อบนตารางอันดับ',
      nameInfo: 'ชื่อจะแสดงบนตารางอันดับของเว็บ พร้อมด่านที่คุณเล่นถึง และอัปเดตให้อัตโนมัติ',
      ph: 'ชื่อเล่น (ไม่เกิน 16 ตัวอักษร)', privacy: 'อย่าใส่ข้อมูลส่วนตัว เพราะทุกคนเห็นชื่อนี้',
      start: 'เริ่มปลูก', save: 'บันทึก', skip: 'ข้าม (ไม่ขึ้นอันดับ)', cancel: 'ยกเลิก', saving: 'กำลังบันทึก...',
      rankTitle: 'อันดับผู้เล่น', rankInfo: 'จัดอันดับจากด่านที่เล่นถึง ถ้าเท่ากันดูจากคะแนนสูงสุด',
      empty: 'ยังไม่มีใครบนตารางอันดับ เป็นคนแรกเลย!', loading: 'กำลังโหลด...',
      you: 'อันดับของคุณ', lv: 'ด่าน', pts: 'คะแนน', change: 'เปลี่ยนชื่อ', setName: 'ตั้งชื่อเพื่อขึ้นอันดับ', close: 'ปิด',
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
    '#nglb li{display:grid;grid-template-columns:30px 1fr auto;gap:8px;align-items:center;background:#fff;border:2px solid #ecd9b8;border-radius:12px;padding:6px 10px;font-size:16px}' +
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
  function send(nm) {
    var m = mine;
    return req('POST', { id: pid, name: nm, level: m.level, score: m.score }).then(function (j) {
      lastSent = nm + '|' + m.level + '|' + m.score; tellParent(); return j;
    });
  }
  function errText(e) { return t().err[e && e.error] || t().err.network; }
  function nameForm(o) {
    o = o || {};
    var L = t(), first = !!o.first;
    modal('<h2>' + (first ? L.firstTitle : L.nameTitle) + '</h2><p class="i">' + L.nameInfo + '</p>' +
      '<input id="nglbName" maxlength="16" autocomplete="nickname" placeholder="' + esc(L.ph) + '" value="' + esc(get(NK)) + '">' +
      '<p class="m" id="nglbMsg">' + esc(o.err || L.privacy) + '</p>' +
      '<div class="b"><button data-a="go">' + (first ? L.start : L.save) + '</button><button class="g" data-a="skip">' + (first ? L.skip : L.cancel) + '</button></div>',
      {
        go: function () {
          var inp = document.getElementById('nglbName'), nm = (inp ? inp.value : '').trim();
          if (!nm) { nameForm({ first: first, err: L.err.bad_name, done: o.done }); return; }
          var msg = document.getElementById('nglbMsg'); if (msg) msg.textContent = L.saving;
          send(nm).then(function () { put(NK, nm); put(SK, ''); close(o.done); })
            .catch(function (e) { nameForm({ first: first, err: errText(e), done: o.done }); });
        },
        skip: function () { if (first) put(SK, '1'); close(o.done); }
      });
    var inp = document.getElementById('nglbName');
    if (inp) {
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var b = box.querySelector('[data-a="go"]'); if (b) b.click(); } });
      if (!touch) setTimeout(function () { inp.focus({ preventScroll: true }); }, 50);
    }
  }
  function list(d) {
    var L = t();
    var rows = (d.top || []).map(function (r, i) {
      var me = d.me && d.me.name === r.name && d.me.level === r.level && d.me.score === r.score;
      return '<li' + (me ? ' class="me"' : '') + '><b>' + (i + 1) + '</b><span class="n">' + esc(r.name) + '</span><span class="s">' + L.lv + ' ' + r.level + ' · ' + r.score + ' ' + L.pts + '</span></li>';
    }).join('');
    modal('<h2>' + L.rankTitle + '</h2><p class="i">' + L.rankInfo + '</p>' +
      (rows ? '<ol>' + rows + '</ol>' : '<p class="i">' + L.empty + '</p>') +
      (d.me ? '<p class="i">' + L.you + ': #' + d.me.rank + ' · ' + esc(d.me.name) + ' · ' + L.lv + ' ' + d.me.level + '</p>' : '') +
      '<div class="b"><button data-a="name">' + (get(NK) ? L.change : L.setName) + '</button><button class="g" data-a="close">' + L.close + '</button></div>',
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

  window.NGLB = {
    enabled: function () { return on; },
    gate: function (lg, done) {
      if (lg) lang = lg;
      if (!on || get(NK) || get(SK) === '1') { call(done); return; }
      nameForm({ first: true, done: function () { call(done); } });
    },
    open: function (lg) { if (on) open(lg); },
    sync: function (level, score) {
      mine = { level: Math.max(1, Math.floor(Number(level) || 1)), score: Math.max(0, Math.floor(Number(score) || 0)) };
      if (!on || !get(NK)) return;
      if (lastSent === get(NK) + '|' + mine.level + '|' + mine.score) return;
      send(get(NK)).catch(function () {});
    }
  };
})();
