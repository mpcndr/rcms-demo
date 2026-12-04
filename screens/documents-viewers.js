/* screens/documents-viewers.js - code of screen documents-viewers (file open / download, e-receipt, certificate viewers). Screen states: screens/documents-viewers.states.js.
   Load order: build-order.json. Each "// ==== from patches/<file>" section is code moved from that old patch file (23/11, no logic change);
   a section marked "(part)" is one piece of a split file, and "dup" helpers in it are copies of tiny helpers of that old file. */
// ==== from patches/review-2026-11-08-zz-file-open.js ====
/* Shared patch (both designs): 08/11 attached files are previewable; 16/11 rule (Black): click a PDF -> opens in a new browser tab;
   an image (jpg / jpeg / png) -> opens in a PREVIEW MODAL (title = file name, X in the header, no footer; closes on X / backdrop / Escape;
   desktop = centered dialog min(960px, 92vw); Owner phone preview or viewport < 768px = FULL SCREEN inside the phone frame / viewport,
   only the X closes); any other type (docx / xlsx ...) -> downloads to the computer. Styles: review-2026-11-08-zz-file-open.css. Replaces the old "coming soon" toast (data-soon) on file controls.
   Entry points (all carry data-file="<name>" and are handled by ONE delegated document click listener):
     - upchip file chips (rvChip in capital-common.js, used by rvDocRows and rvThumbGroups; approver-bundle still has rv-card tiles) (attributes edited in review-2026-11-06.js; the card's X still only removes)
     - upstream docRow() "Open" link (wrapped here; covers docList / payFiles / the valuer evidence list / declare lists)
     - valuer job modal file list (the 'valjob' modal, rendered with data-file links in screens/maker-valuation-queue.js since 23/11 stage B6)
   Real uploaded Files: the dropzones only keep name + size on the file entry, so a capture-phase `drop` / `change` listener here remembers the real
   File object per file name (window.__rvRealFiles). rvFileOpen(name) uses it when present, otherwise it builds a placeholder
   (hand-written one-page PDF, canvas image for jpg/png, text/plain for the rest). Tooltip (title) is set lazily on hover.
   @vars: D
   @patches: docRow
*/
D.en.fileDl = 'Download'; D.lo.fileDl = 'ດາວໂຫຼດ';
D.en.fileTipOpen = 'Open in new tab'; D.lo.fileTipOpen = 'ເປີດໃນແຖບໃໝ່';
D.en.fileTipDl = 'Download'; D.lo.fileTipDl = 'ດາວໂຫຼດ';
D.en.fileTipView = 'Preview'; D.lo.fileTipView = 'ເບິ່ງຕົວຢ່າງ';

var rvRealFiles = window.__rvRealFiles = window.__rvRealFiles || {};
function rvIsPdf(name) { return /\.pdf$/i.test(String(name || '')); }
function rvIsImg(name) { return /\.(jpe?g|png)$/i.test(String(name || '')); }
function rvFileExt(name) { return ((String(name || '').split('.').pop()) || '').toLowerCase(); }
function rvRemember(list) { if (list) for (var i = 0; i < list.length; i++) if (list[i] && list[i].name) rvRealFiles[list[i].name] = list[i]; }
document.addEventListener('drop', function (ev) { rvRemember(ev.dataTransfer && ev.dataTransfer.files); }, true);
document.addEventListener('change', function (ev) {
  var el = ev.target;
  if (el && el.tagName === 'INPUT' && el.type === 'file') rvRemember(el.files);
}, true);

function rvAscii(s) { return String(s).replace(/[^\x20-\x7e]/g, '?').replace(/([\\()])/g, '\\$1'); }
function rvMockPdf(name) {
  var content = 'BT /F1 20 Tf 72 720 Td (RCMS mock document) Tj 0 -32 Td /F1 12 Tf (' + rvAscii(name) + ') Tj ET';
  var objs = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    '<< /Length ' + content.length + ' >>\nstream\n' + content + '\nendstream',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'
  ];
  var out = '%PDF-1.4\n', offs = [];
  objs.forEach(function (o, i) { offs.push(out.length); out += (i + 1) + ' 0 obj\n' + o + '\nendobj\n'; });
  var xref = out.length;
  out += 'xref\n0 ' + (objs.length + 1) + '\n0000000000 65535 f \n';
  offs.forEach(function (o) { out += ('0000000000' + o).slice(-10) + ' 00000 n \n'; });
  out += 'trailer\n<< /Size ' + (objs.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF';
  return new Blob([out], { type: 'application/pdf' });
}
function rvSaveBlob(blob, name) {
  var url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = name; a.style.display = 'none';
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
}
function rvImgClose() {
  var o = document.getElementById('rvImgModal');
  if (!o) return;
  if (o._url) URL.revokeObjectURL(o._url);
  if (o._key) document.removeEventListener('keydown', o._key, true);
  o.remove();
}
function rvImgShow(name, blob) {
  rvImgClose();
  var url = URL.createObjectURL(blob);
  var phone = (typeof S !== 'undefined' && S.mobile) ? document.querySelector('.phone') : null;
  var full = !!phone || window.innerWidth < 768;
  var o = document.createElement('div');
  o.id = 'rvImgModal';
  o.className = 'veil rv-imgveil' + (phone ? ' in-phone' : (full ? ' rv-full' : ''));
  o.innerHTML = '<div class="modal rv-imgmodal" role="dialog" aria-modal="true"><div class="rv-imghd"><div class="rv-imgt"></div>' +
    '<button type="button" class="rv-imgx" aria-label="Close">\u00d7</button></div>' +
    '<div class="rv-imgbd"><img alt=""></div></div>';
  o.querySelector('.rv-imgt').textContent = name;
  o.querySelector('img').src = url;
  o._url = url;
  o._key = function (ev) { if (ev.key === 'Escape') { ev.stopPropagation(); rvImgClose(); } };
  document.addEventListener('keydown', o._key, true);
  o.addEventListener('click', function (ev) {
    if (ev.target === o || ev.target.closest('.rv-imgx')) rvImgClose();
  });
  (phone || document.body).appendChild(o);
}
function rvFileOpen(name, file) {
  name = String(name || 'document.pdf');
  file = file || rvRealFiles[name];
  var ext = rvFileExt(name);
  if (rvIsPdf(name)) {   // synchronous so popup blockers allow the new tab
    var blob = file ? (file.type === 'application/pdf' ? file : new Blob([file], { type: 'application/pdf' })) : rvMockPdf(name);
    var url = URL.createObjectURL(blob);
    window.open(url, '_blank');
    setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
    return;
  }
  if (rvIsImg(name)) {   // 16/11: images open in a preview modal
    if (file) { rvImgShow(name, file); return; }
    var mime = ext === 'png' ? 'image/png' : 'image/jpeg', cv = document.createElement('canvas');
    cv.width = 640; cv.height = 480;
    var cx = cv.getContext('2d');
    cx.fillStyle = '#d9dde3'; cx.fillRect(0, 0, 640, 480);
    cx.fillStyle = '#5b6470'; cx.font = '20px sans-serif'; cx.textAlign = 'center';
    cx.fillText('RCMS mock image', 320, 225); cx.fillText(name, 320, 255);
    cv.toBlob(function (b) { if (b) rvImgShow(name, b); }, mime);
    return;
  }
  if (file) { rvSaveBlob(file, name); return; }
  rvSaveBlob(new Blob(['RCMS mock document\n' + name + '\n'], { type: 'text/plain' }), name);
}
document.addEventListener('click', function (ev) {
  var el = ev.target && ev.target.closest ? ev.target.closest('[data-file]') : null;
  if (!el || ev.target.closest('.frm')) return;
  ev.preventDefault();
  rvFileOpen(el.dataset.file);
});
document.addEventListener('mouseover', function (ev) {
  var el = ev.target && ev.target.closest ? ev.target.closest('[data-file]') : null;
  if (!el) return;
  var tip = t(rvIsPdf(el.dataset.file) ? 'fileTipOpen' : (rvIsImg(el.dataset.file) ? 'fileTipView' : 'fileTipDl')) + ' - ' + el.dataset.file;
  if (el.title !== tip) el.title = tip;
});

// upstream docRow: the "Open" link. f.name / f.lbl are swapped in some callers (payFiles passes the file name as lbl), so pick whichever looks like a file name.
var _docRowFo = docRow;
docRow = function (f, opt) {
  var h = _docRowFo(f, opt);
  var name = (f && f.name) || f, lbl = f && f.lbl, pick = /\.[A-Za-z0-9]{2,5}$/;
  var fn = pick.test(String(name)) ? name : (pick.test(String(lbl)) ? lbl : name);
  var soon = '<span class="lnk" data-soon="' + t('openDoc') + '">' + t('openDoc') + '</span>';
  var link = '<span class="lnk" data-file="' + esc(fn) + '">' + t(rvIsPdf(fn) || rvIsImg(fn) ? 'openDoc' : 'fileDl') + '</span>';
  return h.split(soon).join(link);
};
// ==== from patches/zzzzzzzzzzzzzzzzzzzzzzzzz-ereceipt-2026-11-18.js (part; dup helpers: paidMap, isPaid, TODAY, NOW, FEE, INV_0, NO_0, UNK, dkey, rows, sum, lastErcOf, fakeVerifyQR, entById, mailOf, nextInvId) ====
/* Shared patch: DEC-204 (18/11) + DEC-223 / DEC-221 (19/11, Black) - Owner "e-Receipt" (fee 100,000 LAK per request, paid by QR direct to APB, document sent by email).
   A  Owner Capital & history table (Capital tab, role owner only; rendered by historySection in shared/capital-common.js since 23/11): extra last column "Action". Rows whose capital payment is complete (value > 0)
      get a ghost button [e-Receipt] (data-erq = hist index); other rows show a muted "-". No button in Capital Detail any more.
   B  Modal S.modal={type:'erq', step:'ask'|'qr'|'sent', ent, row}: ask = fee info + email + preview of the row (date, activity, amount) + [Cancel] [Next];
      qr = placeholder APB QR (click = simulate paid) + [Back]; sent = "Payment received. Your e-Receipt has been sent to <email>." + [Close].
      Paid -> invoice INV-ERC-2026-<running> (kind 'sysfee', PAID, View receipt) in S.invs; every request gets its own invoice bound to its enterprise
      (20/11 D3 Part 2 A12: the running number is the next free one, so two companies get two numbers and a repeat request in one company a new one; DEC-204). No slip upload for this fee.
   C  Document view 'ereceipt' (mapped to mycap + S.erView like the admin API-log view): A4-style card, cumulative statement of approved payments up to today (user decision 18/11).
      Only [Download PDF] (toast); no Print button. Signature / issuer line is unknown -> Q-tim-75 (open). Not the MOIC capital certificate. Kept as a preview screen (owner-ereceipt-doc).
   Demo "today" = 04/08/2026 like the other fee patches.
   @vars: D, LU, S
   @patches: vModal, bind
*/
(function () {
  'use strict';
  var TODAY = '04/08/2026', NOW = '10:42', FEE = 100000, INV_0 = 'INV-ERC-2026-0001', NO_0 = 'ERC-2026-0001', UNK = 'ไม่ทราบ — ถามผู้ใช้';

  Object.assign(D.en, {
    erBtn: 'e-Receipt', erPrint: 'Document Tracking', erAct: 'Action', erTitle: 'Request e-Receipt',
    erInfo: 'An e-Receipt costs 100,000 LAK. After payment, it is sent to your email {email}.',
    erPvDate: 'Date', erPvAct: 'Activity', erPvAmt: 'Amount (LAK)', erNext: 'Next', erBackBtn: 'Back', erClose: 'Close',
    erFeeItem: 'e-Receipt fee', erScan: 'Scan with your APB banking app to pay', erQrTag: 'APB',
    erWait: 'Waiting for payment… this page opens automatically once paid', erDemo: '(demo: click the QR to simulate payment)',
    erPaid: 'Payment received', erPaidS: 'Your e-Receipt has been sent to {email}.', erBack: 'Capital details',
    erDocTitle: 'E-receipt', erHead: 'E-RECEIPT · Capital payment statement', erNo: 'Receipt no.', erIssued: 'Issued', erIssuer: 'Issuer', erIssuerV: 'RCMS (collected by APB)',
    erFeePaid: 'Fee paid', erEnt: 'Enterprise', erEntName: 'Enterprise name', erTin: 'TIN', erType: 'Enterprise type', erRegCap: 'Registered capital',
    erColNo: 'No.', erColDate: 'Approved date', erColRef: 'Payment ref', erColType: 'Capital type', erColAmt: 'Amount (LAK)',
    erSumTotal: 'Total approved', erSumRemain: 'Remaining', erFoot: 'This e-receipt confirms payments approved in RCMS up to the issue date. It is not the MOIC capital certificate.',
    erVerify: 'Verify at rcms…', erCode: 'code', erSign: 'Signature / stamp', erDraft: 'Draft layout — scope pending Q-tim-75', erPdf: 'Download PDF'
  });
  Object.assign(D.lo, {
    erBtn: 'ໃບຮັບເງິນ', erPrint: 'ໃບຕິດຕາມເອກະສານ', erAct: 'ການດຳເນີນການ', erTitle: 'ຂໍໃບຮັບເງິນເອເລັກໂຕຣນິກ',
    erInfo: 'ໃບຮັບເງິນເອເລັກໂຕຣນິກມີຄ່າທຳນຽມ 100,000 LAK. ຫຼັງຊຳລະແລ້ວ ຈະສົ່ງໄປທີ່ອີເມວ {email} ຂອງທ່ານ.',
    erPvDate: 'ວັນທີ', erPvAct: 'ກິດຈະກຳ', erPvAmt: 'ຈຳນວນເງິນ (LAK)', erNext: 'ຕໍ່ໄປ', erBackBtn: 'ກັບຄືນ', erClose: 'ປິດ',
    erFeeItem: 'ຄ່າທຳນຽມໃບຮັບເງິນເອເລັກໂຕຣນິກ', erScan: 'ສະແກນດ້ວຍແອັບທະນາຄານ APB ເພື່ອຊຳລະ', erQrTag: 'APB',
    erWait: 'ກຳລັງລໍຖ້າການຊຳລະ… ໜ້ານີ້ຈະເປີດອັດຕະໂນມັດເມື່ອຊຳລະແລ້ວ', erDemo: '(ເດໂມ: ກົດທີ່ QR ເພື່ອຈຳລອງການຊຳລະ)',
    erPaid: 'ໄດ້ຮັບການຊຳລະແລ້ວ', erPaidS: 'ໃບຮັບເງິນເອເລັກໂຕຣນິກຖືກສົ່ງໄປທີ່ {email} ແລ້ວ.', erBack: 'ລາຍລະອຽດທຶນ',
    erDocTitle: 'ໃບຮັບເງິນເອເລັກໂຕຣນິກ', erHead: 'E-RECEIPT · ໃບສະຫຼຸບການຊຳລະທຶນ', erNo: 'ເລກທີໃບຮັບເງິນ', erIssued: 'ວັນທີອອກ', erIssuer: 'ຜູ້ອອກ', erIssuerV: 'RCMS (ເກັບໂດຍ APB)',
    erFeePaid: 'ຄ່າທຳນຽມທີ່ຊຳລະ', erEnt: 'ວິສາຫະກິດ', erEntName: 'ຊື່ວິສາຫະກິດ', erTin: 'TIN', erType: 'ປະເພດວິສາຫະກິດ', erRegCap: 'ທຶນຈົດທະບຽນ',
    erColNo: 'ລ/ດ', erColDate: 'ວັນທີອະນຸມັດ', erColRef: 'ເລກອ້າງອີງການຊຳລະ', erColType: 'ປະເພດທຶນ', erColAmt: 'ຈຳນວນ (LAK)',
    erSumTotal: 'ຍອດອະນຸມັດລວມ', erSumRemain: 'ຍອດຄົງເຫຼືອ', erFoot: 'ໃບຮັບເງິນນີ້ຢັ້ງຢືນການຊຳລະທີ່ອະນຸມັດໃນ RCMS ຈົນເຖິງວັນທີອອກ. ບໍ່ແມ່ນໃບຢັ້ງຢືນທຶນຂອງ MOIC.',
    erVerify: 'ກວດສອບທີ່ rcms…', erCode: 'ລະຫັດ', erSign: 'ລາຍເຊັນ / ຕາປະທັບ', erDraft: 'ຮູບແບບຮ່າງ — ຂອບເຂດລໍຖ້າ Q-tim-75', erPdf: 'ດາວໂຫຼດ PDF'
  });
  LU.receipt = LU.receipt || '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 17.5v-11"/>';
  LU.download = LU.download || '<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>';

  function dkey(d) { var p = String(d).split('/'); return p[2] + p[1] + p[0]; }
  // approved capital payments of an enterprise, oldest first
  function paidMap(e) {   // 20/11 D2: the paired status of each pay row (rvPayRows), not the raw h.st: a row approved during play stays raw 'pending'
    var m = {}, X = window.__rcmsRv;
    (X && X.payRows ? X.payRows(e) : []).forEach(function (r) { m[r.idx] = r.st === 'complete' ? 1 : 0; });
    return m;
  }
  function isPaid(h, idx, m) { return !!h && h.v > 0 && (m[idx] === 1 || (m[idx] === undefined && (!h.st || h.st === 'complete'))); }
  function rows(e) {
    if (!e || !e.hist) return [];
    var pm = paidMap(e);
    return e.hist.filter(function (h, i) { return isPaid(h, i, pm); })
      .sort(function (a, b) { return dkey(a.d) < dkey(b.d) ? -1 : dkey(a.d) > dkey(b.d) ? 1 : 0; })
      .map(function (h, i) { return { n: i + 1, d: h.d, ref: 'PAY-' + dkey(h.d) + '-' + String(i + 1).padStart(3, '0'), m: h.m, v: h.v }; });
  }
  function sum(rs) { return rs.reduce(function (a, r) { return a + r.v; }, 0); }

  /* A: the Action column of the Owner Capital tab (e-Receipt button per approved row) is rendered by historySection (shared/capital-common.js) */
  function entById(id) { return S.ents.filter(function (x) { return x.id === id; })[0] || ownerEnt(); }
  function mailOf(e) { return (e && e.email) || 'owner@example.la'; }

  /* C: the document view */
  function nextInvId() {   // next free INV-ERC-2026-<running> (an id already in S.invs, e.g. the 1015 example invoice, is never reused)
    var n = 0; S.invs.forEach(function (x) { var m = /^INV-ERC-2026-(\d+)$/.exec(x.id); if (m) n = Math.max(n, Number(m[1])); });
    return 'INV-ERC-2026-' + ('000' + (n + 1)).slice(-4);
  }
  function lastErcOf(e) {   // the e-receipt invoice this enterprise paid last (the document shows it); none -> the preview constants
    var l = S.invs.filter(function (x) { return x.ent === e.id && x.kind === 'sysfee' && x.status === 'PAID' && x.channel === 'qr' && /^INV-ERC-/.test(x.id); });
    return l.length ? l[l.length - 1] : null;
  }
  function fakeVerifyQR(no) { try { return fakeQR(no || NO_0); } catch (x) { return ''; } }
  function docHtml() {
    var e = ownerEnt(); if (!e) return '';
    var li = lastErcOf(e), INV = li ? li.id : INV_0, NO = li ? li.id.replace(/^INV-/, '') : NO_0;
    var rs = rows(e), tot = sum(rs), rem = Math.max(0, e.cap - tot);
    var nm = (lang === 'lo' ? e.name : (e.nameEn || e.name));
    var kv = function (k, v) { return '<div><span class="k">' + k + '</span><span class="v">' + v + '</span></div>'; };
    var body = rs.map(function (r) {
      return '<tr><td class="num">' + r.n + '</td><td class="num">' + r.d + '</td><td class="num">' + r.ref + '</td><td>' + (r.m ? modeLbl(r.m) : '-') + '</td><td class="r num">' + fmt(r.v) + '</td></tr>';
    }).join('');
    var inner = '<div class="er-page"><div class="er-doc">' +
      '<div class="er-head"><div><div class="er-h1">' + esc(t('erHead')) + '</div><div class="er-sub">' + esc(t('erIssuerV')) + '</div></div>' +
      '<div class="er-no"><span>' + esc(t('erNo')) + '</span><b class="num">' + NO + '</b></div></div>' +
      '<div class="er-meta">' + kv(t('erIssued'), '<span class="num">' + TODAY + ' ' + NOW + '</span>') + kv(t('erIssuer'), esc(t('erIssuerV'))) +
      kv(t('erFeePaid'), '<span class="num">' + fmt(FEE) + ' LAK</span> · <span class="num">' + INV + '</span>') + '</div>' +
      '<div class="er-sec">' + esc(t('erEnt')) + '</div>' +
      '<div class="er-meta">' + kv(t('erEntName'), esc(nm)) + kv(t('erTin'), '<span class="num">' + esc(e.taxris || '-') + '</span>') +
      kv(t('erType'), esc(L(e.type))) + kv(t('erRegCap'), '<span class="num">' + fmt(e.cap) + ' LAK</span>') + '</div>' +
      '<div class="er-tblwrap"><table class="er-tbl"><thead><tr><th>' + t('erColNo') + '</th><th>' + t('erColDate') + '</th><th>' + t('erColRef') + '</th><th>' + t('erColType') + '</th><th class="r">' + t('erColAmt') + '</th></tr></thead><tbody>' + body +
      '<tr class="er-sum"><td colspan="4">' + t('erSumTotal') + '</td><td class="r num">' + fmt(tot) + '</td></tr>' +
      '<tr class="er-sum2"><td colspan="4">' + t('erRegCap') + '</td><td class="r num">' + fmt(e.cap) + '</td></tr>' +
      '<tr class="er-sum"><td colspan="4">' + t('erSumRemain') + '</td><td class="r num">' + fmt(rem) + '</td></tr></tbody></table></div>' +
      '<div class="er-foot"><div class="er-note">' + esc(t('erFoot')) + '</div>' +
      '<div class="er-sig"><div class="er-vq">' + fakeVerifyQR(NO) + '<div class="er-vt">' + esc(t('erVerify')) + '<br>' + esc(t('erCode')) + ' <b class="num">' + NO + '</b></div></div>' +
      '<div class="er-stamp"><span>' + esc(t('erSign')) + '</span><b>' + UNK + '</b></div></div></div>' +
      '<div class="er-draft">' + esc(t('erDraft')) + '</div></div>' +
      '<div class="er-acts"><button class="btn" data-soon="' + esc(t('erPdf')) + '">' + luSvg('download') + t('erPdf') + '</button></div></div>';
    return shell(t('erDocTitle'), [t('erBack'), 'mycap'], inner, '', esc(nm) + ' · <span class="num">' + e.id + '</span>');
  }
  window.__rcmsRv.erDoc = docHtml;   // vOwnerDash (screens/owner-capital-detail.js) shows it while S.erView
  // go('ereceipt') / S.view 'ereceipt' -> S.erView on the capital page: shell/render.js

  /* B: the modal */
  var _vModal = vModal;
  vModal = function () {   // the e-Receipt request modal (DEC-204)
    var m = S.modal;
    if (!m || m.type !== 'erq') return _vModal.apply(this, arguments);
    var e = entById(m.ent), mail = esc(mailOf(e)), hh = e && e.hist && e.hist[Number(m.row)];
    var wrap = function (inner) { return '<div class="veil" id="veil"><div class="modal er-modal" style="text-align:center">' + inner + '</div></div>'; };
    if (m.step === 'sent') {
      return wrap('<div class="er-ok">' + luSvg('check') + '</div><h3>' + esc(t('erPaid')) + '</h3><p>' + t('erPaidS').replace('{email}', '<b>' + mail + '</b>') + '</p>' +
        '<div class="acts" style="margin-top:16px;justify-content:center"><button class="btn" data-close>' + t('erClose') + '</button></div>');
    }
    if (m.step === 'qr') {
      var qr = fakeQR(m.inv || nextInvId()).replace('width:180px;height:180px', 'width:160px;height:160px');
      return wrap('<h3>' + esc(t('erFeeItem')) + '</h3>' +
        '<div class="num" style="font-size:24px;font-weight:600;margin:6px 0 12px">' + fmt(FEE) + ' <span style="font-size:12px;color:var(--muted);font-weight:400">LAK</span></div>' +
        '<button type="button" class="rf-qr" data-ersim="1" aria-label="' + esc(t('erScan')) + '">' + qr + '<span class="rf-qrtag">' + t('erQrTag') + '</span></button>' +
        '<div class="rf-scan">' + t('erScan') + '</div><div class="rf-wait">' + t('erWait') + '</div><div class="rf-demo">' + t('erDemo') + '</div>' +
        '<div class="acts" style="margin-top:16px;justify-content:center"><button class="btn ghost" data-erback="1">' + t('erBackBtn') + '</button></div>');
    }
    var pv = function (k, v) { return '<div><span class="k">' + k + '</span><span class="v num">' + v + '</span></div>'; };
    return wrap('<h3 style="text-align:left">' + esc(t('erTitle')) + '</h3><div class="er-infobox">' + t('erInfo').replace('{email}', '<b>' + mail + '</b>') + '</div>' +
      '<div class="kv er-pv" style="text-align:left">' + pv(t('erPvDate'), hh ? hh.d : '-') + pv(t('erPvAct'), hh ? esc(L(hh.a)) : '-') + pv(t('erPvAmt'), hh ? fmt(hh.v) : '-') + '</div>' +
      '<div class="acts" style="margin-top:16px"><button class="btn ghost" data-close>' + t('cancel') + '</button><button class="btn" data-ernext="1">' + t('erNext') + '</button></div>');
  };
  var _bind = bind;
  bind = function () {
    _bind.apply(this, arguments);
    var all = function (sel, fn) { document.querySelectorAll(sel).forEach(fn); };
    all('[data-erq]', function (b) { b.onclick = function (ev) { ev.stopPropagation(); S.modal = { type: 'erq', step: 'ask', ent: b.dataset.erent, row: b.dataset.erq }; render(); }; });
    all('[data-ernext]', function (b) { b.onclick = function () { S.modal.step = 'qr'; S.modal.inv = nextInvId(); render(); }; });
    all('[data-erback]', function (b) { b.onclick = function () { S.modal.step = 'ask'; render(); }; });
    all('[data-ersim]', function (b) {
      b.onclick = function () {
        var e = entById(S.modal.ent), id = S.modal.inv || nextInvId(), iv = S.invs.filter(function (x) { return x.id === id; })[0];
        if (!iv) { iv = { id: id, ent: e.id, kind: 'sysfee', title: { lo: 'ໃບຮັບເງິນເອເລັກໂຕຣນິກ', en: 'E-receipt' }, amt: FEE, due: TODAY }; S.invs.push(iv); }
        iv.status = 'PAID'; iv.paidAt = TODAY; iv.receipt = 'RCP-2026-06' + id.slice(-2); iv.channel = 'qr'; iv.proofFile = null;
        S.modal.step = 'sent'; render(); toast(t('erPaid'), t('erPaidS').replace('{email}', mailOf(e)), true);
      };
    });
  };
})();
