/* shared/approver-signing.js - DEC-254 (24/11): Approve and Sign are ONE step. approverSigned(), the Approve -> certificate preview -> OTP -> done flow and the Staff certificate-file buttons.
   Serves approver-task-review, approver-bundle (both call window.__rcmsRv.ss), owner-capital-detail (ss.cert).
   Load order: build-order.json. Each "// ==== from patches/<file>" section is code moved from that old patch file (23/11, no logic change);
   a section marked "(part)" is one piece of a split file, and "dup" helpers in it are copies of tiny helpers of that old file. */
// ==== from patches/zzzzzzzzzzzzzzzzzzz-approve-sign-split-2026-11-18.js (part; dup helpers: X, TODAY, ent, parseDMY, certNo, rowsOf, full, covered, unsignedRow, allPaid, awaitingEnt, trInfoOf, newestOf, lastTrHist, allRec) ====
/* Shared patch: DEC-254 (24/11) replaces DEC-202 (signing once per enterprise, a later "Pending signature" step).
   1  Approver presses Approve (review page [data-mxapprove] or bundle page "Approve all") -> certificate preview of the round (PDF viewer, watermark, NOT stamped, modal 'certPreview' of
      shared/moic-review-1611.js with its Sign button) -> Sign -> OTP modal ('mxSignOtp') -> approve(i) for every request of the round -> 'done' modal (shared/task-review.js, "Signed & stamped" + View / Download PDF).
      The round = the tranche the request pays (work reaches the Approver only when the tranche is 100% paid, so every Approve issues that tranche's certificate).
      Closing the preview or the OTP modal = not approved: nothing changes, the task stays in the queue. (The mock OTP accepts any 6 digits, so there is no wrong-OTP path.)
   2  Sign records e.certs.push({tr: <tranche id>, ids: [id], no, amt: tranche capital, at, by, ref, mode}); older seeds keep the whole-capital record (tr 'ALL') and the e.sigPendAt / e.unsignedTr marks
      (a fully paid tranche with neither mark is derived as signed). Nothing sets those marks any more.
   3  (DEC-290, 24/11: the staff / Owner certificates card and its Plain / Stamped download buttons are removed.)
   Retired by DEC-254: menu / list "Pending signature", "Preview & sign" button, "Go to sign now" / "Later" modal, the review-page banner (this approval completes ...).
   Screens (screens.js): ap-sign-preview, ap-sign-otp-modal, ap-approve-completes-modal (success), approver-bundle-approve.
   Lao texts: no real lo.json keys exist for these; written in the mockup's own Lao style.
   @vars: D
   @patches: approverSigned, vModal, bind
   (menus, vApproverDash, vTask, vDetail, vOwnerDash, approve, render, seedEnts read this file's hooks in their single definitions since 23/11 stage B1-B6)
*/
(function () {
  'use strict';
  var X = window.__rcmsRv = window.__rcmsRv || {};
  var TODAY = '04/08/2026';

  /* =================== text =================== */
  Object.assign(D.en, {
    mxAllCapital: 'All capital',
    mxStFull: 'Fully paid', mxStNotFull: 'Not fully paid', mxCStatus: 'Status', mxCUpd: 'Updated on', mxSignBtn: 'Sign',
    mxSignOtpT: 'Confirm with OTP to sign', mxCNoSigned: 'No signed certificate yet',
    mxCFiles: 'Certificate files', mxCFPlain: 'Plain', mxCFStamped: 'Stamped',
    mxCFPlainTip: 'Download the certificate without stamp or signature', mxCFStampedTip: 'Download the stamped and signed certificate'
  });
  Object.assign(D.lo, {
    mxAllCapital: 'ທຶນທັງໝົດ',
    mxStFull: 'ຊຳລະຄົບແລ້ວ', mxStNotFull: 'ຍັງຊຳລະບໍ່ຄົບ', mxCStatus: 'ສະຖານະ', mxCUpd: 'ວັນທີອັບເດດ', mxSignBtn: 'ລົງນາມ',
    mxSignOtpT: 'ຢືນຢັນດ້ວຍ OTP ເພື່ອລົງນາມ', mxCNoSigned: 'ຍັງບໍ່ມີໃບຢັ້ງຢືນທີ່ລົງນາມແລ້ວ',
    mxCFiles: 'ໄຟລ໌ໃບຢັ້ງຢືນ', mxCFPlain: 'ທຳມະດາ', mxCFStamped: 'ມີຕາ ແລະ ລາຍເຊັນ',
    mxCFPlainTip: 'ດາວໂຫຼດໃບຢັ້ງຢືນທີ່ບໍ່ມີຕາ ແລະ ລາຍເຊັນ', mxCFStampedTip: 'ດາວໂຫຼດໃບຢັ້ງຢືນທີ່ມີຕາ ແລະ ລາຍເຊັນແລ້ວ'
  });

  /* =================== helpers =================== */
  function ent(id) { return S.ents.filter(function (e) { return e.id === id; })[0]; }
  function parseDMY(s) { var m = String(s || '').match(/(\d{2})\/(\d{2})\/(\d{4})/); return m ? Date.UTC(+m[3], +m[2] - 1, +m[1]) : 0; }
  function certNo(e, trId) { return 'CERT-' + e.id.replace(/\D/g, '') + '-' + trId; }
  function rowsOf(e) { return X.tr ? X.tr.calc(e) : []; }
  function full(r) { return r.paid >= r.cap; }
  function covered(e, r) { return (e.certs || []).some(function (c) { return c.tr === r.id || (c.tr === 'ALL' && (c.ids || []).indexOf(r.id) >= 0); }); }
  function unsignedRow(e, r) { return full(r) && !covered(e, r) && !!(e.sigPendAt || (e.unsignedTr && e.unsignedTr[r.id])); }
  function allPaid(e) { var rs = rowsOf(e); return rs.length > 0 && rs.every(full); }
  function awaitingEnt(e) { return allPaid(e) && rowsOf(e).some(function (r) { return unsignedRow(e, r); }); }
  function trInfoOf(tk) {   // the tranche a request pays and where it stands after this approval; all = every tranche fully paid after it
    var e = tk.ent, rows = rowsOf(e), id = tk.tr;
    if (!id) { var r0 = rows.filter(function (q) { return q.out > 0; })[0]; id = r0 ? r0.id : 'T1'; }
    var row = rows.filter(function (q) { return q.id === id; })[0] || rows[0], after = row.paid + (tk.amt || 0);
    return { id: id, row: row, lbl: L(row.lbl), pct: Math.min(100, Math.round(after / row.cap * 100)), full: after >= row.cap,
      all: rows.every(function (q) { return q.id === row.id ? after >= q.cap : full(q); }) };
  }
  function newestOf(list) {   // 20/11 D3 Part 2: the NEWEST by date (hist order is not always oldest-first), ties -> the later row
    var best = null; list.forEach(function (x) { if (!best || parseDMY(x.d) >= parseDMY(best.d)) best = x; }); return best;
  }
  function lastTrHist(e, trId) {
    var ok = (e.hist || []).filter(function (x) { return x.st === 'complete' && Number(x.v) > 0; });
    return newestOf(ok.filter(function (x) { return x.tr === trId; })) || newestOf(ok) || null;
  }
  function paidModes(e) {   // 20/11 D3 Part 2: every capital type that was paid (cash, asset, labour), not only the last row's
    var seen = {}, add = function (h) {
      if (h.pays && h.pays.length) h.pays.forEach(function (p) { seen[p.type] = 1; }); else String(h.m || '').split(',').forEach(function (k) { if (k) seen[k] = 1; });
    };
    (e.hist || []).forEach(function (h) { if (h.st === 'complete' && Number(h.v) > 0) add(h); });
    ((X.payRows && X.payRows(e)) || []).forEach(function (r) { if ((r.st === 'approved' || r.st === 'complete') && r.h && Number(r.h.v) > 0) add(r.h); });   // a request approved in this session keeps its pay row
    return ['cash', 'asset', 'labour'].filter(function (k) { return seen[k]; }).join(',');
  }
  function allRec(e) { return (e.certs || []).filter(function (c) { return c.tr === 'ALL'; }).slice(-1)[0] || null; }
  function certAll(e) {   // ONE certificate of the whole capital for the PDF viewer / done modal (by + at empty while it is unsigned)
    var rows = rowsOf(e), rec = allRec(e), hh = lastTrHist(e, null), signed = !awaitingEnt(e);
    var legacy = (e.certs || []).filter(function (c) { return c.tr !== 'ALL'; }).slice(-1)[0];
    return { ref: (rec && rec.ref) || (hh && hh.ref) || '', no: rec ? rec.no : certNo(e, 'ALL'), ent: e.name, reg: e.id, tr: t('mxAllCapital'), mode: paidModes(e) || (rec && rec.mode) || (hh && hh.m) || '',
      amt: rows.reduce(function (a, r) { return a + r.cap; }, 0), pct: 100,
      by: signed ? ((rec && rec.by) || (legacy && legacy.by) || 'ຫົວໜ້າພະແນກ') : '', at: signed ? ((rec && rec.at) || (legacy && legacy.at) || (hh ? hh.d : '')) : '' };
  }

  /* =================== Approve + Sign flow (DEC-254) =================== */
  function tasksOf(refs) { return (refs || []).map(function (r) { return S.tasks.filter(function (q) { return q.ref === r; })[0]; }).filter(Boolean); }
  function modesOf(tks, e) {   // capital types of the requests of the round (fallback: every type paid so far)
    var seen = {};
    tks.forEach(function (x) {
      if (x.pays && x.pays.length) x.pays.forEach(function (p) { seen[p.type] = 1; });
      else String(x.mode || '').split(',').forEach(function (k) { if (k && k.indexOf('__') !== 0) seen[k] = 1; });
    });
    return ['cash', 'asset', 'labour'].filter(function (k) { return seen[k]; }).join(',') || paidModes(e);
  }
  function previewModal(refs) {   // the unstamped certificate of the tranche these requests pay (Sign button drawn by the certPreview modal because signKey is set)
    var tks = tasksOf(refs); if (!tks.length) return null;
    var e = tks[0].ent, amt = tks.reduce(function (a, x) { return a + (x.amt || 0); }, 0), ti = trInfoOf({ ent: e, tr: tks[0].tr, amt: amt });
    S.mxZoom = 100;
    return { type: 'certPreview', signed: false, signKey: 'sign', sign: { refs: tks.map(function (x) { return x.ref; }), tr: ti.id, full: ti.full },
      cert: { ref: tks[0].ref, no: certNo(e, ti.id), ent: e.name, reg: e.id, tr: ti.lbl, mode: modesOf(tks, e), amt: ti.row.cap, pct: ti.pct, by: '', at: '' } };
  }
  X.ss = {
    cert: function (entId) { var e = ent(entId); return e ? certAll(e) : null; },
    info: trInfoOf,
    previewModal: previewModal,
    otpModal: function (refs) { var m = previewModal(refs); return m ? { type: 'mxSignOtp', key: m.signKey, cert: m.cert, sign: m.sign } : null; },
    start: function (refs) { var m = previewModal(refs); if (!m) return; S.modal = m; render(); }   // Approve pressed
  };
  var _approverSigned = approverSigned;
  approverSigned = function () {   // signed = fully paid and not awaiting signature (certs record / no sigPendAt / no unsignedTr); newest last (callers reverse)
    var out = [];
    S.ents.forEach(function (e) {
      if (!(allPaid(e) && !awaitingEnt(e) && rowsOf(e).length)) return;
      var c = certAll(e);
      out.push({ e: e, h: { d: c.at, v: c.amt, a: { lo: 'ອະນຸມັດ ແລະ ລົງລາຍເຊັນດິຈິຕອນ', en: 'Approved and digitally signed' }, u: c.by, st: 'complete' } });
    });
    return out.sort(function (a, b) { return parseDMY(a.h.d) - parseDMY(b.h.d); });
  };

  /* =================== modals =================== */
  var _vModal = vModal;
  vModal = function () {
    var m = S.modal;
    if (m && m.type === 'mxSignOtp') {
      var c = m.cert || {};
      return '<div class="veil" id="veil"><div class="modal"><h3>' + t('mxSignOtpT') + '</h3><p>' + esc(c.ent || '') + ' · ' + esc(c.tr || '') + ' · ' + fmt(c.amt || 0) + ' LAK</p>' +
        '<div class="otp" id="mxOtp">' + [0, 1, 2, 3, 4, 5].map(function () { return '<input maxlength="1" size="1" inputmode="numeric">'; }).join('') + '</div>' +
        '<div class="hint" style="margin-bottom:16px">' + t('mfaAny') + '</div>' +
        '<div class="sig"><div class="nm">ຫົວໜ້າພະແນກ ທະບຽນວິສາຫະກິດ</div><div class="mt">' + t('sigNote') + '</div></div>' +
        '<div class="acts"><button class="btn" id="mxDoSign" disabled style="flex:1">' + t('mxSignBtn') + '</button><button class="btn ghost" data-close>' + t('cancel') + '</button></div></div></div>';
    }
    return _vModal.apply(this, arguments);   // (the Sign button of the unsigned certificate preview is drawn by the certPreview modal, shared/moic-review-1611.js)
  };
  var _bind = bind;
  bind = function () {
    _bind.apply(this, arguments);
    var all = function (s, f) { Array.prototype.slice.call(document.querySelectorAll(s)).forEach(f); };
    all('[data-mxapprove]', function (b) { b.onclick = function () { var tk = S.tasks[S.taskI]; if (tk) X.ss.start([tk.ref]); }; });   // DEC-254: Approve opens the certificate preview
    all('[data-mxsignstart]', function (b) {   // Sign in the preview -> OTP
      b.onclick = function () { var m = S.modal; if (!m || !m.sign) return; S.modal = { type: 'mxSignOtp', key: m.signKey, cert: m.cert, sign: m.sign }; render(); };
    });
    var o = document.getElementById('mxOtp');
    if (o && typeof otpWire === 'function') otpWire(o, function (f) { var b = document.getElementById('mxDoSign'); if (b) b.disabled = !f; });
    var go1 = document.getElementById('mxDoSign');
    if (go1) go1.onclick = function () {   // OTP confirmed: approve every request of the round, record the signed certificate of the tranche, show the done modal
      var m = S.modal, sg = m && m.sign, tks = sg ? tasksOf(sg.refs) : [];
      if (!tks.length) { S.modal = null; return render(); }
      var e = tks[0].ent, by = who().n, c = Object.assign({}, m.cert, { by: by, at: TODAY });
      var tbox = document.getElementById('toasts'), tbefore = tbox ? Array.prototype.slice.call(tbox.children) : [];
      S.modal = null; S.apBundle = null; S.dashTab = 'queue';
      sg.refs.forEach(function (ref) { var i = S.tasks.map(function (q) { return q.ref; }).indexOf(ref); if (i >= 0) approve(i); });
      if (tbox) Array.prototype.slice.call(tbox.children).forEach(function (n) { if (tbefore.indexOf(n) < 0) n.remove(); });   // drop the per-request toasts of approve(): one toast for the whole step
      if (sg.full) {
        e.certs = (e.certs || []).filter(function (q) { return q.tr !== sg.tr; });
        e.certs.push({ tr: sg.tr, ids: [sg.tr], no: c.no, amt: c.amt, at: TODAY, by: by, ref: c.ref, mode: c.mode });
        if (e.unsignedTr) delete e.unsignedTr[sg.tr];
      }
      S.view = 'dash'; S.modal = { type: 'done', name: e.name, status: stName(e.status), cert: c, complete: !!sg.full };
      render();
      if (sg.refs.length > 1) toast(t('apbAppDone').replace('{n}', sg.refs.length), '', true); else toast(t('mxSignedMark'), c.tr + ' · ' + by, true);
    };
  };
})();
