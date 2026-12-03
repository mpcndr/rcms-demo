/* shell/notifications.js - Bell panel and notification feed (bellPanel, bizNotifs, notifs).
   Load order: build-order.json. Each "// ==== from patches/<file>" section is code moved from that old patch file (23/11, no logic change);
   a section marked "(part)" is one piece of a split file, and "dup" helpers in it are copies of tiny helpers of that old file. */
// ==== from patches/review-2026-11-06.js (part; dup helpers: rvNKey; rvSortBy: core/helpers.js since 01/12) ====
(function () {
  function rvNKey(n) {   // notification time: hh:mm (today) above dd/mm (older)
    var x = String(n.x || ''), m = x.match(/^(\d\d):(\d\d)/);
    if (m) return [1000000 + Number(m[1]) * 60 + Number(m[2])];
    m = x.match(/^(\d\d)\/(\d\d)/);
    return [m ? Number(m[2]) * 100 + Number(m[1]) : 0];
  }
  notifs = function () {   // replaces base notifs (upstream)
    if (S.role === 'newuser') return S.notif;
    var ns = S.role === 'owner' ? bizNotifs() : STAFF_N;
    var n0 = S.role === 'owner' ? (S.notif || []).length : 0;   // runtime items (unshifted) stay on top
    return ns.slice(0, n0).concat(rvSortBy(ns.slice(n0), rvNKey));
  };
})();

// ==== from patches/zzzz-notif-2026-11-10.js ====
/* Shared patch (both designs): 10/11 header bell rework + owner Returned / Rejected notifications (user review).
   Bell (owner, staff, newuser): every item has a stable id (n.id, else a hash of its content + role). Per-item state in S.nRead (read) and S.nDel (deleted), both cleared in reset() / clearCache().
   Badge = unread and not deleted. The dropdown lists ONLY unread items (newest first = notifs() order); a click on a row marks it read (no toast, it leaves the list).
   Dropdown footer "View all notifications" closes the dropdown and opens the modal S.modal = {type:'notifs'}: ALL non-deleted items, unread ones marked (dot + bold title),
   full sub text, a trash button per row (delete), footer Mark all read + Close. Opening the modal does not mark anything read; clicking a row in it does.
   Owner: an enterprise with e.rvRet / e.rvRej gets a notification (the banner was removed from the owner Capital Details page). Skipped when the capital-flow patch already pushed one for that ref (S.notif).
   Upstream S.read / [data-read] are no longer used.
   @vars: D, S, LU
   @patches: bellPanel, bizNotifs, vModal, bind
*/
(function () {
  'use strict';
  function B(lo, en) { return { lo: lo, en: en }; }
  Object.assign(D.en, {
    nfNone: 'No new notifications', nfViewAll: 'View all notifications', nfDelete: 'Delete',
    nfRetT: 'Returned for correction · {ref}', nfRetS: 'by {stage} on {date} · Reason: {reason}',
    nfRejT: 'Request {ref} was rejected', nfRejS: 'on {date} · Reason: {reason} · {closed}'
  });
  Object.assign(D.lo, {
    nfNone: 'ບໍ່ມີການແຈ້ງເຕືອນໃໝ່', nfViewAll: 'ເບິ່ງການແຈ້ງເຕືອນທັງໝົດ', nfDelete: 'ລຶບ',
    nfRetT: 'ຖືກຕີກັບໃຫ້ແກ້ໄຂ · {ref}', nfRetS: 'ໂດຍ {stage} ວັນທີ {date} · ເຫດຜົນ: {reason}',
    nfRejT: 'ຄຳຂໍ {ref} ຖືກປະຕິເສດ', nfRejS: 'ວັນທີ {date} · ເຫດຜົນ: {reason} · {closed}'
  });
  if (!LU.trash2) LU.trash2 = '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>';

  /* ---------- owner: Returned / Rejected as notifications ---------- */
  function fill(s, o) { Object.keys(o).forEach(function (k) { s = s.split('{' + k + '}').join(o[k]); }); return s; }
  function both(key, o) {   // {lo, en} text of a dict key with the same placeholders in both languages
    return { lo: fill(D.lo[key], o.lo || o), en: fill(D.en[key], o.en || o) };
  }
  function stageKey(r) { return r.stage === 'approve' ? 'stageApprover' : r.stage === 'appraisal' ? 'stageAppraisal' : 'stageChecker'; }
  function reasonOf(r) { var x = r && r.reason; return x && typeof x === 'object' ? { lo: x.lo || x.en || '', en: x.en || x.lo || '' } : { lo: x || '', en: x || '' }; }
  function seen(base, ref) { return base.some(function (n) { return n && n.t && String((n.t.en || '') + (n.t.lo || '')).indexOf(ref) >= 0; }); }
  /* Owner notification feed. replaces base bizNotifs (upstream) + wraps from: review-2026-11-08-z-capital-flow.js (a sub-text naming the code OVERDUE reads
     the status label), zzz-tranches-2026-11-10.js (the upstream "14 days left" item is replaced by the per-tranche e-mails, window.__rcmsRv.trNotifs), and this
     file's 10/11 Returned / Rejected items (skipped when the capital-flow notify already put one for that ref in S.notif). */
  function overdueLbl(n) {
    if (!n.s || !/OVERDUE/.test((n.s.en || '') + (n.s.lo || ''))) return n;
    return Object.assign({}, n, { s: { lo: (n.s.lo || '').replace('OVERDUE', 'ເກີນກຳນົດ'), en: (n.s.en || '').replace('OVERDUE', 'Overdue') } });
  }
  bizNotifs = function () {
    var X = window.__rcmsRv || {};
    var base = S.notif.map(overdueLbl).concat([
      { t: { lo: 'ບໍລິສັດປະເມີນຮັບງານແລ້ວ', en: 'Valuation firm has accepted the job' },
        s: { lo: 'Lao Valuation ເລີ່ມປະເມີນທີ່ດິນ 2 ຕອນ', en: 'Lao Valuation began appraising the 2 land plots' }, x: '30/07', c: 'var(--line)' }
    ]).concat(X.trNotifs ? X.trNotifs() : []);
    var mine = ownerEnts(), multi = mine.length > 1, gen = [];
    mine.forEach(function (e) {
      var nm = multi ? { lo: e.name + ' · ', en: (e.nameEn || e.name) + ' · ' } : { lo: '', en: '' }, r = e.rvRet, j = e.rvRej, rs;
      if (r && r.ref && !seen(base, r.ref)) {
        rs = reasonOf(r);
        var st = { lo: D.lo[stageKey(r)].split(' (')[0], en: D.en[stageKey(r)].split(' (')[0] };
        var s = both('nfRetS', { lo: { stage: st.lo, date: r.at, reason: rs.lo }, en: { stage: st.en, date: r.at, reason: rs.en } });
        gen.push({ id: 'ret:' + e.id + ':' + r.ref, t: both('nfRetT', { ref: r.ref }), s: B(nm.lo + s.lo, nm.en + s.en), x: String(r.at || '').slice(0, 5), c: 'var(--warn)' });
      }
      if (j && j.ref && !seen(base, j.ref)) {
        rs = reasonOf(j);
        var s2 = both('nfRejS', { lo: { date: j.at, reason: rs.lo, closed: D.lo.rvRejClosed }, en: { date: j.at, reason: rs.en, closed: D.en.rvRejClosed } });
        gen.push({ id: 'rej:' + e.id + ':' + j.ref, t: both('nfRejT', { ref: j.ref }), s: B(nm.lo + s2.lo, nm.en + s2.en), x: String(j.at || '').slice(0, 5), c: 'var(--bad)' });
      }
    });
    return base.concat(gen);
  };

  /* ---------- per-item read / deleted state ---------- */
  function hash(str) { var h = 5381, i; for (i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
  function nid(n) { return (S.role || '') + ':' + (n.id || hash((n.t && (n.t.en || n.t.lo) || '') + '|' + (n.s && (n.s.en || n.s.lo) || '') + '|' + (n.x || ''))); }
  function items() {   // all non-deleted notifications of the current role, newest first
    S.nRead = S.nRead || {}; S.nDel = S.nDel || {};
    return notifs().map(function (n) { return { n: n, id: nid(n) }; }).filter(function (o) { return !S.nDel[o.id]; });
  }
  function unread() { return items().filter(function (o) { return !S.nRead[o.id]; }); }
  function rr() {   // re-render, keeping the modal list scroll position
    var l = document.querySelector('.nmlist'), y = l ? l.scrollTop : 0;
    render();
    l = document.querySelector('.nmlist'); if (l) l.scrollTop = y;
  }

  bellPanel = function () {
    var un = unread();
    var rows = un.length ? un.map(function (o) {
      return '<div class="nrow" data-nrd="' + o.id + '"><span class="dot" style="background:' + (o.n.c || 'var(--line)') + '"></span><div><div class="nt">' + L(o.n.t) + '</div>' +
        '<div class="ns">' + L(o.n.s) + '</div><div class="nx num">' + (o.n.x || '') + '</div></div></div>';
    }).join('') : '<div class="empty" style="padding:30px">' + t('nfNone') + '</div>';
    return '<div class="bellwrap"><div class="bell' + (S.bell ? ' open' : '') + '" data-bell>' + luSvg('bell') + (un.length ? '<b>' + un.length + '</b>' : '') + '</div>' +
      (S.bell ? '<div class="panel" id="panel"><div class="ph"><h4>' + t('notif') + '</h4>' +
        (un.length ? '<span data-nreadall>' + t('markRead') + '</span>' : '') + '</div><div class="pb">' + rows + '</div>' +
        '<div class="pf"><button class="btn sm ghost" data-nall>' + t('nfViewAll') + '</button></div></div>' : '') + '</div>';
  };

  var _vModal = vModal;
  vModal = function () {
    var m = S.modal;
    if (!m || m.type !== 'notifs') return _vModal();
    var all = items(), un = all.filter(function (o) { return !S.nRead[o.id]; });
    var rows = all.length ? all.map(function (o) {
      var isU = !S.nRead[o.id];
      return '<div class="nrow nmrow' + (isU ? ' unread' : ' read') + '" data-nmrd="' + o.id + '"><span class="dot" style="background:' + (isU ? (o.n.c || 'var(--line)') : 'var(--line)') + '"></span>' +
        '<div class="nmb"><div class="nt">' + L(o.n.t) + '</div><div class="ns">' + L(o.n.s) + '</div><div class="nx num">' + (o.n.x || '') + '</div></div>' +
        '<button class="nmdel" data-ndel="' + o.id + '" title="' + esc(t('nfDelete')) + '" aria-label="' + esc(t('nfDelete')) + '">' + luSvg('trash2') + '</button></div>';
    }).join('') : '<div class="empty" style="padding:30px">' + t('noNotif') + '</div>';
    return '<div class="veil" id="veil"><div class="modal nmodal"><h3>' + t('notif') + '</h3>' +
      '<div class="nmlist">' + rows + '</div>' +
      '<div class="acts"><button class="btn" data-nreadall' + (un.length ? '' : ' disabled') + '>' + t('markRead') + '</button><button class="btn ghost" data-close>' + t('close') + '</button></div></div></div>';
  };

  var _bind = bind;
  bind = function () {
    _bind();
    var all = function (sel, fn) { document.querySelectorAll(sel).forEach(fn); };
    all('[data-nrd]', function (b) { b.onclick = function (ev) { ev.stopPropagation(); S.nRead = S.nRead || {}; S.nRead[b.dataset.nrd] = true; rr(); }; });
    all('[data-nmrd]', function (b) { b.onclick = function (ev) { ev.stopPropagation(); S.nRead = S.nRead || {}; S.nRead[b.dataset.nmrd] = true; rr(); }; });
    all('[data-ndel]', function (b) { b.onclick = function (ev) { ev.stopPropagation(); S.nDel = S.nDel || {}; S.nDel[b.dataset.ndel] = true; rr(); }; });
    all('[data-nreadall]', function (b) { b.onclick = function (ev) { ev.stopPropagation(); S.nRead = S.nRead || {}; items().forEach(function (o) { S.nRead[o.id] = true; }); rr(); }; });
    all('[data-nall]', function (b) { b.onclick = function (ev) { ev.stopPropagation(); S.bell = false; S.umenu = false; S.modal = { type: 'notifs' }; render(); }; });
  };

  // S.nRead / S.nDel are cleared by reset() / clearCache() (data/seed.js)
})();
