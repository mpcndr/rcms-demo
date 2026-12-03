/* Screen index, part 3 of 3: picker (overlay UI) for rcms-role-screens.html. Classic script; relies on window.__rcms (injected by build.mjs).
   NOT a standalone file: build.mjs composes ONE closure from screens/_lib.js (helpers, G, R) + every screens/<slug>.states.js
   (build-order.json "states") + this file, and defines SCREEN_ORDER (from screens/_order.json) just before it.
   Add a screen: one R(...) in screens/<slug>.states.js and its id in screens/_order.json at the place it should show in the picker.
   Each run() starts from api.reset(). */
  SCREENS.sort(function (a, b) { return SCREEN_ORDER.indexOf(a.id) - SCREEN_ORDER.indexOf(b.id); });   // picker order = screens/_order.json
  /* ---------- Overlay UI ---------- */
  window.RCMS_SCREENS = SCREENS;
  window.RCMS_GROUP_ORDER = GROUP_ORDER;
  window.RCMS_R = R;      // variants/*.screens.js reuse these to add or replace entries
  window.RCMS_G = G;
  if (window.__rcmsScreensTest) return;   // build.mjs loads this file headless just to count/validate entries

  var NOTES_KEY = 'rcmsDesignNotes2';   // 19/11 (พี่ทีม): notes start hidden; new key so an old saved "on" does not carry over

  function init() {
    var api = window.__rcms;
    var byId = {};
    SCREENS.forEach(function (s) { byId[s.id] = s; });
    var jumpLang = 'lo', curId = '', filter = '';
    var collapsed = {};

    function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function parseHash() {
      var h = decodeURIComponent((location.hash || '').replace(/^#/, ''));
      var p = h.split('@');
      return { id: p[0], lang: p[1] === 'en' ? 'en' : 'lo' };
    }
    function notesOn() { try { return localStorage.getItem(NOTES_KEY) === '1'; } catch (e) { return false; } }
    function applyNotes(on) {
      document.documentElement.classList[on ? 'remove' : 'add']('dn-off');
      try { localStorage.setItem(NOTES_KEY, on ? '1' : '0'); } catch (e) { /* file:// storage may be blocked */ }
      syncNoteBtn(on);
    }
    function syncNoteBtn(on) {   // dock button (Alt+N) + the panel checkbox follow the same state
      var b = document.getElementById('scr-notebtn'), c = document.getElementById('scr-notes');
      if (b) b.innerHTML = (on ? 'ซ่อน note' : 'แสดง note') + ' <kbd>Alt+N</kbd>';
      if (c) c.checked = on;
    }
    applyNotes(notesOn());

    var fab = document.createElement('button');
    fab.className = 'scr-fab'; fab.type = 'button'; fab.id = 'scr-fab';
    fab.innerHTML = 'รายการจอ <b>' + SCREENS.length + '</b>';
    var panel = document.createElement('aside');
    panel.className = 'scr-panel'; panel.id = 'scr-panel';
    panel.innerHTML =
      '<div class="scr-head"><h2>รายการจอ<small>' + SCREENS.length + '</small></h2>' +
      '<div class="scr-seg" title="ภาษาของจอที่เปิด"><button type="button" data-l="lo">LO</button><button type="button" data-l="en">EN</button></div>' +
      '<button type="button" class="scr-hide" id="scr-hide">ซ่อน</button></div>' +
      '<div class="scr-search"><input id="scr-q" type="search" placeholder="ค้นหาชื่อจอ / id / role" autocomplete="off">' +
      '<label class="scr-notes"><input type="checkbox" id="scr-notes"> แสดงหมายเหตุดีไซน์</label></div>' +
      '<div class="scr-list" id="scr-list"></div>' +
      '<div class="scr-foot">กด <kbd>\\</kbd> เพื่อซ่อน/แสดง · ลิงก์ตรง <kbd>#id</kbd> หรือ <kbd>#id@en</kbd></div>';
    var dock = document.getElementById('scr-dock');
    if (!dock) { dock = document.createElement('div'); dock.id = 'scr-dock'; dock.className = 'scr-dock'; document.body.appendChild(dock); }
    dock.insertBefore(fab, dock.firstChild);
    document.body.appendChild(panel);
    var notesBox = document.getElementById('scr-notes');
    notesBox.checked = notesOn();
    notesBox.addEventListener('change', function () { applyNotes(notesBox.checked); });
    var noteBtn = document.createElement('button');   // hide / show the reviewer notes (case chips stay)
    noteBtn.type = 'button'; noteBtn.id = 'scr-notebtn'; noteBtn.className = 'scr-fill'; noteBtn.title = 'ซ่อน/แสดงหมายเหตุของผู้รีวิว (Alt+N)';
    noteBtn.addEventListener('click', function () { applyNotes(!notesOn()); });
    dock.appendChild(noteBtn);
    syncNoteBtn(notesOn());
    document.addEventListener('keydown', function (ev) {
      if (ev.altKey && !ev.ctrlKey && !ev.metaKey && ev.code === 'KeyN') { ev.preventDefault(); applyNotes(!notesOn()); }
    });

    function $list() { return document.getElementById('scr-list'); }
    function renderList() {
      var q = filter.trim().toLowerCase(), html = '';
      GROUP_ORDER.forEach(function (g) {
        var items = SCREENS.filter(function (s) {
          return s.group === g && (!q || (s.label + ' ' + s.id + ' ' + s.group).toLowerCase().indexOf(q) >= 0);
        });
        if (!items.length) return;
        var closed = collapsed[g] && !q;
        html += '<div class="scr-grp"><div class="scr-gh" data-g="' + esc(g) + '"><i>' + (closed ? '▸' : '▾') + '</i>' + esc(g) +
          '<span>' + items.length + '</span></div>';
        if (!closed) items.forEach(function (s) {
          // 03/12: s.fresh = flow of today (badge), s.retired = no longer part of the flow (struck through, disabled; the state is kept): screens/waive-request.states.js
          html += '<button type="button" class="scr-item' + (s.id === curId ? ' scr-cur' : '') + (s.retired ? ' scr-off' : '') + '" data-id="' + esc(s.id) + '"' + (s.retired ? ' disabled title="' + esc(s.retired) + '"' : '') + '>' +
            (s.fresh ? '<span class="scr-new">flow ใหม่ ' + esc(s.fresh) + '</span>' : '') + (s.retired ? '<span class="scr-old">ตัดออก</span>' : '') +
            '<s-l>' + esc(s.label) + '</s-l><code>#' + esc(s.id) + '</code></button>';
        });
        html += '</div>';
      });
      $list().innerHTML = html || '<div class="scr-empty">ไม่พบจอที่ค้นหา</div>';
      var cur = $list().querySelector('.scr-cur');
      if (cur && cur.scrollIntoView && !q) cur.scrollIntoView({ block: 'nearest' });
    }
    function syncSeg() {
      Array.prototype.forEach.call(panel.querySelectorAll('.scr-seg button'), function (b) {
        b.className = b.getAttribute('data-l') === jumpLang ? 'scr-on' : '';
      });
    }
    function setOpen(on) {
      panel.className = 'scr-panel' + (on ? ' scr-open' : '');
      fab.style.display = on ? 'none' : '';
    }

    function activate() {
      var h = parseHash(), s = byId[h.id];
      if (!s) { curId = ''; renderList(); return; }
      curId = s.id; jumpLang = h.lang; syncSeg();
      api.setLang(h.lang);
      try { s.run(api); } catch (err) { if (window.console) console.error('screen ' + s.id + ' failed', err); }
      setTimeout(function () {
        var b = document.querySelector('.body'); if (b) b.scrollTop = 0;
      }, 0);
      renderList();
    }
    function jump(id) {
      var h = '#' + id + (jumpLang === 'en' ? '@en' : '');
      if (location.hash === h) activate(); else location.hash = h;
    }

    fab.addEventListener('click', function () { setOpen(true); });
    document.getElementById('scr-hide').addEventListener('click', function () { setOpen(false); });
    panel.querySelector('.scr-seg').addEventListener('click', function (ev) {
      var l = ev.target.getAttribute && ev.target.getAttribute('data-l'); if (!l) return;
      jumpLang = l; syncSeg();
      if (curId) jump(curId);   // re-open the current screen in the chosen language
    });
    document.getElementById('scr-q').addEventListener('input', function (ev) { filter = ev.target.value; renderList(); });
    $list().addEventListener('click', function (ev) {
      var g = ev.target.closest && ev.target.closest('.scr-gh');
      if (g) { var n = g.getAttribute('data-g'); collapsed[n] = !collapsed[n]; renderList(); return; }
      var it = ev.target.closest && ev.target.closest('.scr-item');
      if (it && !it.disabled) jump(it.getAttribute('data-id'));
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key !== '\\' || ev.altKey || ev.ctrlKey || ev.metaKey) return;
      var tag = (ev.target.tagName || '').toLowerCase();
      if ((tag === 'input' || tag === 'select' || tag === 'textarea') && ev.target.id !== 'scr-q') return;
      ev.preventDefault();
      setOpen(panel.className.indexOf('scr-open') < 0);
    });
    window.addEventListener('hashchange', activate);

    syncSeg(); renderList();
    if (parseHash().id) activate();
  }

  // Run after the whole document (including variant scripts appended after this file) has been parsed.
  window.RCMS_SCREENS_INIT = init;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
