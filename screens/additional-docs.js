/* screens/additional-docs.js - 21/12 DEC-381: "Additional documents" section card on the staff enterprise page (vDetail, screens/enterprise-detail.js), under Capital & History.
   Screen states: screens/additional-docs.states.js.
   21/12 11:25: no modal and no table. The card IS the upload section, built like a document box of the Declare form (cash / asset / labour, Capital payment
   notification form): title, rule line, one upload slot "Additional documents" (n/5, Attach) and the files as chips under it.
   Shown to staff only (Maker, Checker, Approver; Super Admin = Approver read-only) once the enterprise has at least one tranche paid in full. The Owner never sees it.
   Maker: Attach adds a file at once (no Save step, NO approval: nobody approves), x on a chip removes it. Up to 5 files (BR-012), PDF / JPG / PNG, 15 MB each; a full slot has no Attach button and no "Limit reached" line (11:29).
   Checker / Approver: the same card without Attach and without x; a chip click downloads the file (every role).
   Record: e.addDocs = [{ name, size, by, at }].
   window.__rcmsRv: adCard, adList.
   @vars: S, D
   @patches: bind
*/
(function () {
  'use strict';
  var TODAY = '04/08/2026', TIME = '11:05', MAX = 5;
  var X = window.__rcmsRv = window.__rcmsRv || {};
  Object.assign(D.en, {
    adTitle: 'Additional documents', adSub: 'Documents added after the capital is paid in full. Staff only, the Owner does not see them.',
    adSlotLbl: 'Documents (optional)',   /* 22/12 14:58 DEC-400 */ adRule: 'PDF, JPG, PNG - up to 5 files per document - 15 MB per file', adNone: 'No additional documents yet',
    adDone: 'Document uploaded', adRm: 'Document removed', adDlDone: 'Downloaded', adBy: 'Uploaded by {by} · {at}'
  });
  Object.assign(D.lo, {
    adTitle: 'ເອກະສານເພີ່ມເຕີມ', adSub: 'ເອກະສານທີ່ເພີ່ມຫຼັງຊຳລະທຶນຄົບ. ສະເພາະເຈົ້າໜ້າທີ່ ເຈົ້າຂອງບໍ່ເຫັນ.',
    adSlotLbl: 'ເອກະສານ (ບໍ່ບັງຄັບ)', adRule: 'PDF, JPG, PNG - ສູງສຸດ 5 ໄຟລ໌ຕໍ່ເອກະສານ - ໄຟລ໌ລະ 15 MB', adNone: 'ຍັງບໍ່ມີເອກະສານເພີ່ມເຕີມ',
    adDone: 'ອັບໂຫຼດເອກະສານແລ້ວ', adRm: 'ລຶບເອກະສານແລ້ວ', adDlDone: 'ດາວໂຫຼດແລ້ວ', adBy: 'ອັບໂຫຼດໂດຍ {by} · {at}'
  });
  var SAMPLE = ['bank-confirmation-letter.pdf', 'board-resolution.pdf', 'shareholder-id-copy.jpg', 'transfer-statement-page2.pdf', 'other-document.png'];

  function entOf(id) { return S.ents.filter(function (x) { return x.id === id; })[0]; }
  function staff() { return S.role === 'maker' || S.role === 'checker' || S.role === 'approver'; }
  function canUpload() { return S.role === 'maker' && !S.ro; }
  // "paid in full": at least one tranche fully paid (same idea as Request certificate, DEC-290 / DEC-378)
  function paidFull(e) {
    if (e.status === 'COMPLETED') return true;
    return (X.tr ? X.tr.calc(e) : []).some(function (r) { return r.paid >= r.cap; });
  }
  function size(n) { return typeof fileSizeMock === 'function' ? fileSizeMock(n) : '284 KB'; }
  function seed(e) {
    if (e.adSeeded) return;
    e.adSeeded = true;
    if (e.id === 'ELN-2025-1005' && !(e.addDocs || []).length) {
      e.addDocs = [{ name: 'bank-confirmation-letter.pdf', size: size('bank-confirmation-letter.pdf'), by: 'FE0000002', at: '28/07/2026 10:20' }];
    }
  }
  X.adList = function (e) { seed(e); return e.addDocs || (e.addDocs = []); };

  X.adCard = function (e) {
    if (!e || !staff() || !paidFull(e)) return '';
    var files = X.adList(e), up = canUpload(), full = files.length >= MAX;
    var chips = files.map(function (f, i) {
      var tip = f.name + ' · ' + t('adBy').replace('{by}', f.by || '-').replace('{at}', f.at || '-');
      return '<span class="upchip ad-chip" data-addl="' + e.id + '|' + i + '" title="' + esc(tip) + '" style="cursor:pointer">' + luSvg('circleCheck') +
        '<span class="nm">' + esc(f.name) + '</span><small>' + esc(f.size || size(f.name)) + '</small>' +
        (up ? '<span class="frm" data-adrm="' + e.id + '|' + i + '" title="' + esc(t('cancel')) + '">✕</span>' : '') + '</span>';
    }).join('');
    var slot = '<div class="uplist"><div class="upslot ad-slot"><div class="uphead"><span class="uplbl">' + t('adSlotLbl') + '</span>' +
      '<span class="upcnt num">' + files.length + '/' + MAX + '</span>' +
      (up && !full ? '<button type="button" class="upbtn" data-adattach="' + e.id + '">' + luSvg('upload') + t('upAttach') + '</button>' : '') + '</div>' +
      (files.length ? '<div class="upfiles">' + chips + '</div>' : (up ? '' : '<div class="hint ad-none">' + t('adNone') + '</div>')) + '</div></div>';   // 21/12 11:29: no "Limit reached (5/5)" line (a full slot only loses its Attach button)
    return '<div class="card rv-petcard ad-card" id="rv-addocs" style="margin-top:16px"><div class="c" style="padding:16px"><div class="fsec"><div class="fsh"><span class="n">' + t('adTitle') + '</span></div>' +
      '<div class="fsub" style="margin:4px 0 16px">' + t('adSub') + ' · ' + t('adRule') + '</div>' + slot + '</div></div></div>';
  };

  function dl(name) { if (typeof rvSaveBlob === 'function' && typeof rvMockPdf === 'function') rvSaveBlob(rvMockPdf(name), name); }
  function at(key) { var p = String(key).split('|'), e = entOf(p[0]); return { e: e, i: +p[1], f: e ? X.adList(e)[+p[1]] : null }; }

  var _bind = bind;
  bind = function () {
    _bind.apply(this, arguments);
    var each = function (sel, fn) { document.querySelectorAll(sel).forEach(fn); };
    each('[data-adattach]', function (b) {   // mock: a click attaches the next sample document, saved at once (no Save step, no approval)
      b.onclick = function (ev) {
        ev.stopPropagation();
        var e = entOf(b.dataset.adattach); if (!e) return;
        var list = X.adList(e); if (list.length >= MAX) return;
        var used = list.map(function (f) { return f.name; }), name = SAMPLE.filter(function (n) { return used.indexOf(n) < 0; })[0] || ('document-' + (list.length + 1) + '.pdf');
        list.push({ name: name, size: size(name), by: who().n, at: TODAY + ' ' + TIME });
        render(); toast(t('adDone'), name, true);
      };
    });
    each('[data-adrm]', function (b) {
      b.onclick = function (ev) {
        ev.stopPropagation();
        var o = at(b.dataset.adrm); if (!o.f) return;
        X.adList(o.e).splice(o.i, 1); render(); toast(t('adRm'), o.f.name, false);
      };
    });
    each('[data-addl]', function (c) {
      c.onclick = function (ev) {
        if (ev.target.closest && ev.target.closest('[data-adrm]')) return;
        var o = at(c.dataset.addl); if (!o.f) return;
        dl(o.f.name); toast(t('adDlDone'), o.f.name, true);
      };
    });
  };
})();
