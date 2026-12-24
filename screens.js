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
    /* 17/12: the list can group screens by DEC (default) or by role group as before; search also finds DEC numbers / titles.
       DECs of a screen = DEC numbers written in its label + the screens the decision docs name (DEC_INDEX, screens/dec-index.states.js). */
    var MODE_KEY = 'rcmsPickerMode', mode = 'dec', decOpen = {};
    try { mode = localStorage.getItem(MODE_KEY) === 'grp' ? 'grp' : 'dec'; } catch (e) { /* file:// storage may be blocked */ }
    var NO_DEC = 'ไม่ระบุ DEC';
    function decKey(n) { return 'DEC-' + String(+n).padStart(3, '0'); }
    var decsOf = {}, decScreens = {};
    SCREENS.forEach(function (s) {
      var d = {};
      (s.label.match(/DEC-\d+/g) || []).forEach(function (x) { d[decKey(x.slice(4))] = 1; });
      decsOf[s.id] = d;
    });
    Object.keys(DEC_INDEX).forEach(function (k) { DEC_INDEX[k].s.forEach(function (id) { if (decsOf[id]) decsOf[id][k] = 1; }); });
    SCREENS.forEach(function (s) { Object.keys(decsOf[s.id]).forEach(function (k) { (decScreens[k] = decScreens[k] || []).push(s); }); });
    var DEC_LIST = Object.keys(decScreens).sort(function (a, b) { return b.localeCompare(a); });
    function decTitle(k) { return DEC_INDEX[k] && DEC_INDEX[k].t || ''; }
    // "374" / "dec-374" / "dec 374" = that DEC (a shorter number = every DEC that starts with it); any other text = label / id / group / DEC title
    function decQuery(q) { var m = q.replace(/\s+/g, '').match(/^(?:dec-?)?(\d{1,3})$/); return m ? m[1] : null; }
    function decHit(k, q, dq) {
      if (dq) return dq.length === 3 ? +k.slice(4) === +dq : k.slice(4).replace(/^0+/, '').indexOf(dq) === 0;
      return (k + ' ' + decTitle(k)).toLowerCase().indexOf(q) >= 0;
    }
    function scrHit(s, q, dq) { return !dq && (s.label + ' ' + s.id + ' ' + s.group).toLowerCase().indexOf(q) >= 0; }
    function roleTag(g) { return g.split(' · ')[0]; }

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
      '<div class="scr-search"><input id="scr-q" type="search" placeholder="ค้นหาชื่อจอ / id / role / DEC (เช่น 374)" autocomplete="off">' +
      '<div class="scr-mode"><span>จัดกลุ่ม</span><div class="scr-seg" id="scr-mode"><button type="button" data-m="dec">ตาม DEC</button><button type="button" data-m="grp">ตาม role</button></div></div>' +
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
    function itemHtml(s, tag) {
      // 03/12: s.fresh = flow of today (badge), s.retired = no longer part of the flow (struck through, disabled; the state is kept): screens/waive-request.states.js
      return '<button type="button" class="scr-item' + (s.id === curId ? ' scr-cur' : '') + (s.retired ? ' scr-off' : '') + '" data-id="' + esc(s.id) + '"' + (s.retired ? ' disabled title="' + esc(s.retired) + '"' : '') + '>' +
        (s.fresh ? '<span class="scr-new">flow ใหม่ ' + esc(s.fresh) + '</span>' : '') + (s.retired ? '<span class="scr-old">ตัดออก</span>' : '') +
        '<s-l>' + esc(s.label) + '</s-l><code>#' + esc(s.id) + (tag ? '<em class="scr-tag">' + esc(tag) + '</em>' : '') + '</code></button>';
    }
    // 17/12: by DEC, newest first; a screen under every DEC it belongs to; screens with no DEC in one group at the end.
    // Groups start closed; the DEC of the open screen and every group a search hits are open.
    function renderDec(q, dq) {
      var html = '', curDecs = curId && decsOf[curId] || {};
      DEC_LIST.concat([NO_DEC]).forEach(function (k) {
        var pool = k === NO_DEC ? SCREENS.filter(function (s) { return !Object.keys(decsOf[s.id]).length; }) : decScreens[k];
        var items = !q ? pool : (k !== NO_DEC && decHit(k, q, dq)) ? pool : pool.filter(function (s) { return scrHit(s, q, dq); });
        if (!items.length) return;
        var open = q ? true : decOpen[k] !== undefined ? decOpen[k] : !!curDecs[k];
        var t = k === NO_DEC ? '' : decTitle(k);
        html += '<div class="scr-grp"><div class="scr-gh scr-dh" data-d="' + esc(k) + '"><i>' + (open ? '▾' : '▸') + '</i><b>' + esc(k) + '</b>' +
          (t ? '<em title="' + esc(t) + '">' + esc(t) + '</em>' : '') + '<span>' + items.length + '</span></div>';
        if (open) items.forEach(function (s) { html += itemHtml(s, roleTag(s.group)); });
        html += '</div>';
      });
      return html;
    }
    function renderList(keep) {   // 24/12 13:40: keep = a group was opened / closed - stay where the reviewer scrolled
      var q = filter.trim().toLowerCase(), dq = decQuery(q), html = '', top0 = $list().scrollTop;
      Array.prototype.forEach.call(panel.querySelectorAll('#scr-mode button'), function (b) { b.className = b.getAttribute('data-m') === mode ? 'scr-on' : ''; });
      if (mode === 'dec') html = renderDec(q, dq);
      else GROUP_ORDER.forEach(function (g) {
        var items = SCREENS.filter(function (s) {
          return s.group === g && (!q || scrHit(s, q, dq) || Object.keys(decsOf[s.id]).some(function (k) { return decHit(k, q, dq); }));
        });
        if (!items.length) return;
        var closed = collapsed[g] && !q;
        html += '<div class="scr-grp"><div class="scr-gh" data-g="' + esc(g) + '"><i>' + (closed ? '▸' : '▾') + '</i>' + esc(g) +
          '<span>' + items.length + '</span></div>';
        if (!closed) items.forEach(function (s) { html += itemHtml(s, Object.keys(decsOf[s.id]).sort().reverse().join(' ')); });
        html += '</div>';
      });
      $list().innerHTML = html || '<div class="scr-empty">ไม่พบจอที่ค้นหา</div>';
      if (keep) { $list().scrollTop = top0; return; }
      var cur = $list().querySelector('.scr-cur'), L = $list();
      if (cur && !q) {   // bring the current screen into view inside the list only (scrollIntoView also moved the page)
        var r = cur.getBoundingClientRect(), lr = L.getBoundingClientRect();
        if (r.top < lr.top || r.bottom > lr.bottom) L.scrollTop += r.top - lr.top - (lr.height - r.height) / 2;
      }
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
    document.getElementById('scr-mode').addEventListener('click', function (ev) {
      var m = ev.target.getAttribute && ev.target.getAttribute('data-m'); if (!m || m === mode) return;
      mode = m; try { localStorage.setItem(MODE_KEY, m); } catch (e) { /* ignore */ }
      renderList();
    });
    $list().addEventListener('click', function (ev) {
      var dh = ev.target.closest && ev.target.closest('.scr-dh');
      if (dh) { if (filter.trim()) return; var k = dh.getAttribute('data-d'); decOpen[k] = dh.querySelector('i').textContent !== '▾'; renderList(true); return; }
      var g = ev.target.closest && ev.target.closest('.scr-gh');
      if (g) { var n = g.getAttribute('data-g'); collapsed[n] = !collapsed[n]; renderList(true); return; }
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
