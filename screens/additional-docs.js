/* screens/additional-docs.js - 21/12 DEC-381: "Additional documents" card on the staff enterprise page (vDetail, screens/enterprise-detail.js), under Capital & History.
   Screen states: screens/additional-docs.states.js.
   Shown to staff only (Maker, Checker, Approver; Super Admin = Approver read-only) once the enterprise has at least one tranche paid in full. The Owner never sees it.
   Maker: "Upload documents" -> modal: Capital no. (a Completed request of this enterprise = the request its Document Tracking slip belongs to) + documents (up to 5 files, PDF / JPG / PNG, 15 MB each) + Note (optional)
     -> Upload = saved at once (21/12: NO approval step, nobody approves) -> one row in the card.
   Checker / Approver: view the rows and download the documents (no upload, no approve / reject). Super Admin: the same, read-only.
   Row: Uploaded at | Capital no. | Documents | Note | Uploaded by | Action (Download). Row click / "View" = modal with every file (Download each).
   Record: e.addDocs = [{ id, ref, files: [name], note, name, at }].
   window.__rcmsRv: adCard, adList.
   @vars: S, D
   @patches: vModal, bind
*/
(function () {
  'use strict';
  var TODAY = '04/08/2026', TIME = '11:05', MAX = 5;
  var X = window.__rcmsRv = window.__rcmsRv || {};
  Object.assign(D.en, {
    adTitle: 'Additional documents', adSub: 'Documents added after the capital is paid in full. Staff only, the Owner does not see them.', adUpBtn: 'Upload documents', adEmpty: 'No additional documents yet',
    adColAt: 'Uploaded at', adColRef: 'Capital no.', adColFiles: 'Documents', adColNote: 'Note', adColBy: 'Uploaded by', adColAct: 'Action', adDl: 'Download', adView: 'View',
    adUpTitle: 'Upload additional documents', adUpLead: 'The documents are added to the selected request. They do not change the capital, the approval or the certificate.',
    adRefLbl: 'Capital no.', adFilesLbl: 'Supporting documents', adSlotLbl: 'Additional documents', adFilesHint: 'PDF, JPG, PNG · up to 5 files per document · 15 MB per file', adNoteLbl: 'Note', adUpOk: 'Upload',
    adErrFile: 'Attach at least one document', adDone: 'Documents uploaded', adDoneSub: 'Added to Additional documents', adDlDone: 'Downloaded', adViewTitle: 'Additional documents', adFilesN: '{n} files', adFile1: '1 file'
  });
  Object.assign(D.lo, {
    adTitle: 'ເອກະສານເພີ່ມເຕີມ', adSub: 'ເອກະສານທີ່ເພີ່ມຫຼັງຊຳລະທຶນຄົບ. ສະເພາະເຈົ້າໜ້າທີ່ ເຈົ້າຂອງບໍ່ເຫັນ.', adUpBtn: 'ອັບໂຫຼດເອກະສານ', adEmpty: 'ຍັງບໍ່ມີເອກະສານເພີ່ມເຕີມ',
    adColAt: 'ອັບໂຫຼດເມື່ອ', adColRef: 'ເລກທີທຶນ', adColFiles: 'ເອກະສານ', adColNote: 'ໝາຍເຫດ', adColBy: 'ອັບໂຫຼດໂດຍ', adColAct: 'ການດຳເນີນການ', adDl: 'ດາວໂຫຼດ', adView: 'ເບິ່ງ',
    adUpTitle: 'ອັບໂຫຼດເອກະສານເພີ່ມເຕີມ', adUpLead: 'ເອກະສານຈະຖືກເພີ່ມເຂົ້າຄຳຂໍທີ່ເລືອກ. ບໍ່ປ່ຽນແປງທຶນ, ຜົນອະນຸມັດ ຫຼື ໃບຢັ້ງຢືນ.',
    adRefLbl: 'ເລກທີທຶນ', adFilesLbl: 'ເອກະສານປະກອບ', adSlotLbl: 'ເອກະສານເພີ່ມເຕີມ', adFilesHint: 'PDF, JPG, PNG · ສູງສຸດ 5 ໄຟລ໌ຕໍ່ເອກະສານ · ໄຟລ໌ລະ 15 MB', adNoteLbl: 'ໝາຍເຫດ', adUpOk: 'ອັບໂຫຼດ',
    adErrFile: 'ກະລຸນາແນບເອກະສານຢ່າງໜ້ອຍ 1 ໄຟລ໌', adDone: 'ອັບໂຫຼດເອກະສານແລ້ວ', adDoneSub: 'ເພີ່ມເຂົ້າ ເອກະສານເພີ່ມເຕີມ ແລ້ວ', adDlDone: 'ດາວໂຫຼດແລ້ວ', adViewTitle: 'ເອກະສານເພີ່ມເຕີມ', adFilesN: '{n} ໄຟລ໌', adFile1: '1 ໄຟລ໌'
  });
  var SAMPLE = ['bank-confirmation-letter.pdf', 'board-resolution.pdf', 'shareholder-id-copy.jpg', 'transfer-statement-page2.pdf', 'other-document.png'];

  function entOf(id) { return S.ents.filter(function (x) { return x.id === id; })[0]; }
  function staff() { return S.role === 'maker' || S.role === 'checker' || S.role === 'approver'; }
  function canUpload() { return S.role === 'maker' && !S.ro; }
  // "paid in full": at least one tranche fully paid (same idea as Request certificate, DEC-290 / DEC-378)
  function paidFull(e) {
    if (e.status === 'COMPLETED') return true;
    var rows = X.tr ? X.tr.calc(e) : [];
    return rows.some(function (r) { return r.paid >= r.cap; });
  }
  // the Completed requests of the enterprise (Capital no. options), newest first
  function doneReqs(e) {
    var rows = X.payRows ? X.payRows(e) : [];
    return rows.filter(function (r) { return r.st === 'complete'; }).map(function (r) {
      return { ref: r.ref || r.h.ref || ('CAP-' + String(r.h.d || '').split('/').reverse().join('').slice(0, 6) + '-' + ('00000' + (r.idx + 1)).slice(-6)), d: r.h.d, v: r.h.v };
    }).reverse();
  }
  function seed(e) {
    if (e.adSeeded) return;
    e.adSeeded = true;
    if (e.id === 'ELN-2025-1005' && !(e.addDocs || []).length) {
      var rq = doneReqs(e)[0];
      e.addDocs = [{ id: 'ADOC-2026-0001', ref: rq ? rq.ref : 'CAP-202607-000012', files: ['bank-confirmation-letter.pdf', 'board-resolution.pdf'], note: 'Original bank letter received at the counter', name: 'FE0000002', at: '28/07/2026 10:20' }];
    }
  }
  X.adList = function (e) { seed(e); return (e.addDocs || []).slice().reverse(); };   // newest first
  function filesCell(a) {
    var n = a.files.length, first = esc(a.files[0] || '');
    return '<span class="ad-file">' + luSvg('fileText') + '<span class="ad-fn" title="' + esc(a.files.join(', ')) + '">' + first + '</span></span>' +
      (n > 1 ? '<div class="fs-sub">' + t('adFilesN').replace('{n}', n) + '</div>' : '');
  }

  X.adCard = function (e) {
    if (!e || !staff() || !paidFull(e)) return '';
    var list = X.adList(e), pg = paginate('addocs', list, e.id);
    var up = canUpload() ? '<button class="btn sm" data-adup="' + e.id + '" style="margin-left:auto">' + luSvg('upload') + t('adUpBtn') + '</button>' : '';
    var body = list.length ? '<table><thead><tr><th style="padding-left:16px">' + t('adColAt') + '</th><th>' + t('adColRef') + '</th><th>' + t('adColFiles') + '</th><th>' + t('adColNote') + '</th><th>' + t('adColBy') +
      '</th><th class="r" style="padding-right:16px">' + t('adColAct') + '</th></tr></thead><tbody>' +
      pg.items.map(function (a) {
        return '<tr class="ad-row" data-adopen="' + e.id + '|' + a.id + '"><td style="padding-left:16px" class="num">' + esc(a.at) + '</td><td class="num">' + esc(a.ref) + '</td><td>' + filesCell(a) + '</td>' +
          '<td><span class="rv-ell" title="' + esc(a.note || '-') + '">' + esc(a.note || '-') + '</span></td><td class="num">' + esc(a.name) + '</td>' +
          '<td class="r" style="padding-right:16px"><div class="pw-acts"><button class="btn ghost sm" data-addl="' + e.id + '|' + a.id + '">' + luSvg('download') + t('adDl') + '</button></div></td></tr>';
      }).join('') + '</tbody></table>' + pg.bar : '<div class="empty">' + t('adEmpty') + '</div>';
    return '<div class="card" id="rv-addocs" style="margin-top:16px"><div class="h"><h3>' + t('adTitle') + '</h3><span class="hs">' + t('adSub') + '</span>' + up + '</div>' +
      '<div class="c" style="padding:12px 0 0">' + body + '</div></div>';
  };

  function dl(name) { if (typeof rvSaveBlob === 'function' && typeof rvMockPdf === 'function') rvSaveBlob(rvMockPdf(name), name); }
  function recOf(key) { var p = String(key).split('|'), e = entOf(p[0]); return { e: e, a: e ? (e.addDocs || []).filter(function (x) { return x.id === p[1]; })[0] : null }; }
  function newId() {
    var n = 0; S.ents.forEach(function (e) { (e.addDocs || []).forEach(function (a) { var m = /(\d+)$/.exec(a.id); if (m) n = Math.max(n, +m[1]); }); });
    return 'ADOC-2026-' + ('000' + (n + 1)).slice(-4);
  }

  var _vModal = vModal;
  vModal = function () {
    var m = S.modal;
    if (m && m.type === 'adup') {
      var e = entOf(m.ent); if (!e) return '';
      var reqs = doneReqs(e), files = m.files || [];
      if (!m.ref && reqs[0]) m.ref = reqs[0].ref;
      var opts = reqs.map(function (r) { return '<option value="' + esc(r.ref) + '"' + (r.ref === m.ref ? ' selected' : '') + '>' + esc(r.ref) + ' · ' + esc(r.d) + ' · ' + fmt(r.v) + ' LAK</option>'; }).join('');
      return '<div class="veil" id="veil"><div class="modal ad-up"><h3>' + t('adUpTitle') + '</h3><p>' + t('adUpLead') + '</p>' +
        '<div class="kv"><div><span class="k">' + t('cEnt') + '</span><span class="v">' + esc(lang === 'lo' ? e.name : (e.nameEn || e.name)) + '<div class="fs-sub num">' + e.id + '</div></span></div></div>' +
        '<div class="field" style="margin-top:14px"><label for="adRef">' + t('adRefLbl') + ' *</label><select id="adRef" data-adref="1">' + opts + '</select></div>' +
        // 21/12 (11:21): the same upload slot as the cash / asset / labour documents of the Declare form (.uplist / .upslot: label, n/5, Attach, file chips)
        '<div class="field" style="margin-top:12px"><label>' + t('adFilesLbl') + '</label><div class="hint uprule">' + t('adFilesHint') + '</div>' +
        '<div class="uplist"><div class="upslot ad-slot"><div class="uphead"><span class="uplbl">' + t('adSlotLbl') + ' *</span><span class="upcnt num">' + files.length + '/' + MAX + '</span>' +
        (files.length < MAX ? '<button type="button" class="upbtn" data-addrop="1">' + luSvg('upload') + t('upAttach') + '</button>' : '') + '</div>' +
        (files.length ? '<div class="upfiles">' + files.map(function (f, i) {
          return '<span class="upchip" title="' + esc(f) + '">' + luSvg('circleCheck') + '<span class="nm">' + esc(f) + '</span><small>' + (typeof fileSizeMock === 'function' ? fileSizeMock(f) : '284 KB') + '</small>' +
            '<span class="frm" data-adrm="' + i + '" title="' + esc(t('cancel')) + '">✕</span></span>';
        }).join('') + '</div>' : '') +
        (files.length >= MAX ? '<div class="hint nd-full">' + t('rvLimitReached').replace('{n}', files.length).replace('{max}', MAX) + '</div>' : '') +
        (m.err ? '<div class="hint err">' + t('adErrFile') + '</div>' : '') + '</div></div></div>' +
        '<div class="field" style="margin-top:12px"><label for="adNote">' + t('adNoteLbl') + '</label><textarea id="adNote" rows="3" placeholder="' + esc(t('adNoteLbl')) + '">' + esc(m.note || '') + '</textarea></div>' +
        '<div class="acts" style="margin-top:16px"><button class="btn" data-adok="1">' + luSvg('upload') + t('adUpOk') + '</button><button class="btn ghost" data-close>' + t('close') + '</button></div></div></div>';   // .acts is row-reverse: first = right
    }
    if (m && m.type === 'adview') {
      var o = recOf(m.key); if (!o.a) return '';
      var ve = o.e, a = o.a, kv = function (k, v, cls) { return '<div><span class="k">' + k + '</span><span class="v' + (cls ? ' ' + cls : '') + '">' + v + '</span></div>'; };
      return '<div class="veil" id="veil"><div class="modal"><h3>' + t('adViewTitle') + '</h3>' +
        '<div class="kv">' + kv(t('cEnt'), esc(lang === 'lo' ? ve.name : (ve.nameEn || ve.name)) + '<div class="fs-sub num">' + ve.id + '</div>') + kv(t('adColRef'), esc(a.ref), 'num') +
        kv(t('adColBy'), esc(a.name), 'num') + kv(t('adColAt'), esc(a.at), 'num') + kv(t('adColNote'), esc(a.note || '-')) + '</div>' +
        '<div class="ad-files">' + a.files.map(function (f) {
          return '<div class="fs-slip"><span class="fs-ico">' + luSvg('fileText') + '</span><div style="flex:1;min-width:0"><b>' + esc(f) + '</b><div class="fs-sub num">284 KB</div></div>' +
            '<button class="btn ghost sm" data-adfile="' + esc(f) + '">' + luSvg('download') + t('adDl') + '</button></div>';
        }).join('') + '</div>' +
        '<div class="acts" style="margin-top:16px"><button class="btn ghost" data-close>' + t('close') + '</button></div></div></div>';
    }
    return _vModal.apply(this, arguments);
  };

  var _bind = bind;
  bind = function () {
    _bind.apply(this, arguments);
    var each = function (sel, fn) { document.querySelectorAll(sel).forEach(fn); };
    function keep() {
      var n = document.getElementById('adNote'), r = document.getElementById('adRef');
      if (S.modal && n) S.modal.note = n.value;
      if (S.modal && r) S.modal.ref = r.value;
    }
    each('[data-adup]', function (b) { b.onclick = function (ev) { ev.stopPropagation(); S.modal = { type: 'adup', ent: b.dataset.adup, files: [], note: '' }; render(); }; });
    each('[data-addrop]', function (b) {   // mock: a click attaches the next sample document
      b.onclick = function () { keep(); var f = S.modal.files; if (f.length < MAX) f.push(SAMPLE[f.length]); S.modal.err = false; render(); };
    });
    each('[data-adrm]', function (b) { b.onclick = function () { keep(); S.modal.files.splice(+b.dataset.adrm, 1); render(); }; });
    each('[data-adok]', function (b) {
      b.onclick = function () {
        keep();
        var m = S.modal, e = entOf(m.ent); if (!e) return;
        if (!m.files.length) { m.err = true; render(); return; }
        seed(e);
        (e.addDocs = e.addDocs || []).push({ id: newId(), ref: m.ref, files: m.files.slice(), note: (m.note || '').trim(), name: who().n, at: TODAY + ' ' + TIME });   // saved at once, no approval (21/12)
        S.modal = null; render(); toast(t('adDone'), t('adDoneSub'), true);
        setTimeout(function () { var el = document.getElementById('rv-addocs'); if (el && el.scrollIntoView) el.scrollIntoView(); }, 60);
      };
    });
    each('[data-adopen]', function (r) {
      r.onclick = function (ev) { if (ev.target.closest && ev.target.closest('button, a')) return; S.modal = { type: 'adview', key: r.dataset.adopen }; render(); };
    });
    each('[data-addl]', function (b) {
      b.onclick = function (ev) {
        ev.stopPropagation();
        var o = recOf(b.dataset.addl); if (!o.a) return;
        o.a.files.forEach(dl);
        toast(t('adDlDone'), o.a.files.length === 1 ? o.a.files[0] : t('adFilesN').replace('{n}', o.a.files.length), true);
      };
    });
    each('[data-adfile]', function (b) { b.onclick = function () { dl(b.dataset.adfile); toast(t('adDlDone'), b.dataset.adfile, true); }; });
  };
})();
