/* screens/owner-invoices.js - code of screen owner-invoices (My Invoices, pay without QR). Screen states: screens/owner-invoices.states.js.
   Load order: build-order.json. Each "// ==== from patches/<file>" section is code moved from that old patch file (23/11, no logic change);
   a section marked "(part)" is one piece of a split file, and "dup" helpers in it are copies of tiny helpers of that old file. */
// ==== from patches/zzzzzzzzzzzzzzzzzzzzzzzzzzzz-no-qr-2026-11-19.js ====
/* Shared patch: DEC-211 (19/11, Black) - no payment gateway, so no pay-by-QR anywhere. The Owner gets the invoice by email, pays at the bank outside RCMS,
   then uploads the transfer slip in RCMS. The Maker has no QR either. NOT touched: certificate-verify QR (modal-verify-*, the verify QR on the e-receipt document).
   1. Owner My Invoices Action column (vOwnerDash output of review-2026-11-06.js): PENDING penalty row = only [Upload proof of payment]; no Pay by QR. (01/12 DEC-327: one button per penalty row, paid one by one)
      PAID = View receipt, PROOF_SENT / WAIVED = none (unchanged). (19/11 DEC-221/223: no sysfee / e-receipt proof upload any more - the e-receipt fee is paid by QR direct to APB
      in the ereceipt patch and its invoice is PAID at once.)
   2. Any remaining base [data-payinv] button (Owner capital note, mobile unpaid card = screen owner-mobile-overdue) becomes "Go to My Invoices" (opens My Invoices, web view);
      the base data-payinv handler never runs and S.modal type 'qr' renders nothing, so no QR pay modal can open. D.bizPayQR is relabelled too.
   3. (removed 19/11) the old e-receipt 'sent' step now lives in zzzzzzzzzzzzzzzzzzzzzzzzz-ereceipt.
   4. Maker hint ppWalkin: no "by QR".
   5. Seed receipts with channel 'qr' (PAID invoices) say "Bank transfer": D.chQR relabelled (receipt modal channel label). dcChQR / modeCashD are not rendered by any screen (base dict only), left as they are.
   17/12 DEC-377: certificate by payment slip (no QR, no 15-minute window): modals certup (upload slip + note), certwait, certmodal; Checker side in screens/cert-slips.js.
   @vars: S, D
   @patches: bind, vModal
   (reads t, esc, fmt, luSvg, render, toast, go, ownerEnt, invOf-style S.invs lookups)
*/
(function () {
  'use strict';
  Object.assign(D.en, {
    ppWalkin: 'Walk-in: if the owner does not upload the proof themselves, upload it here.',
    bizPayQR: 'Go to My Invoices', chQR: 'Bank transfer',
    nqGoInv: 'Go to My Invoices',
    payRcpt: 'Payment receipt'   // 08/12 DEC-369: title of the View receipt modal (was "E-Receipts", which is the name of the paid capital-payment document)
  });
  Object.assign(D.lo, {
    ppWalkin: 'ລູກຄ້າມາເຄົາເຕີ: ຖ້າເຈົ້າຂອງບໍ່ອັບໂຫຼດຫຼັກຖານເອງ ໃຫ້ອັບໂຫຼດທີ່ນີ້.',
    bizPayQR: 'ໄປທີ່ My Invoices', chQR: 'ໂອນຜ່ານທະນາຄານ',
    nqGoInv: 'ໄປທີ່ My Invoices',
    payRcpt: 'ໃບຮັບເງິນການຊຳລະ'
  });

  var X = window.__rcmsRv = window.__rcmsRv || {};
  var certEnt = function (id) { return S.ents.concat(ownerEnts()).filter(function (x) { return x.id === id; })[0]; };
  var certInfo = function (e) { return e && X.tr ? X.ownerCertInfo(e, X.tr.calc(e), true) : null; };
  var _vModalInv = vModal;
  vModal = function () {
    // 17/12 DEC-377: which tranches the certificate covers (fully paid ones), one per line, labels as the Capital tranches card
    function coveredTr(e) {
      var rows = e && X.tr ? X.tr.calc(e).filter(function (r) { return r.paid >= r.cap; }) : [];
      var lbl = function (r) { return (window.__rcmsPw && window.__rcmsPw.trLbl ? window.__rcmsPw.trLbl(e, { tr: r.id }) : r.id).replace(/ · /g, ' - '); };   // no middle dot on screen
      return rows.length ? rows.map(function (r) { return '<div>' + esc(lbl(r)) + '</div>'; }).join('') : '-';
    }
    if (S.modal && S.modal.type === 'certmodal') {   // DEC-290 / 17/12 DEC-377: certificate modal after the Checker approved the slip (no 15-minute note); Download closes it (one request = one download)
      var cm = certEnt(S.modal.ent), cmi = certInfo(cm);
      // 04/12: same layout as the e-receipt modal (title, label / value rows, buttons with Close; no Preview)
      return '<div class="veil" id="veil"><div class="modal"><h3>' + t('ocModalTitle') + '</h3>' +
        '<div class="kv">' +
        '<div><span class="k">' + t('cEnt') + '</span><span class="v">' + esc(cm ? (lang === 'lo' ? cm.name : cm.nameEn || cm.name) : S.modal.ent) + '</span></div>' +   // 17/12: name in the page language (as the upload modal)
        '<div><span class="k">' + t('ocTrCov') + '</span><span class="v">' + coveredTr(cm) + '</span></div>' +
        '<div><span class="k">' + t('ocCum') + '</span><span class="v num">' + fmt(cmi ? cmi.cum : 0) + ' LAK</span></div>' +
        '</div>' +   // 17/12: no Coverage row (Covered tranches says it)
        '<div class="acts" style="margin-top:16px"><button class="btn" data-certdl="1">' + luSvg('download') + t('ocDownload') + '</button>' +   // .acts is row-reverse: first = right
        '<button class="btn ghost" data-close>' + t('close') + '</button></div></div></div>';
    }
    if (S.modal && S.modal.type === 'certup') {   // 17/12 DEC-377: Request certificate = upload the payment slip of the certificate fee (no QR); Note is optional
      // 17/12 layout of the real screen: title, one-time fee line, rows (Enterprise, Fully paid capital, Coverage, Certificate issuance fee),
      // "Upload payment slip" + drop zone (always shown) + file line under it (name · size, red x), Note, Close / Request certificate
      var ue = certEnt(S.modal.ent), uci = certInfo(ue), rq = X.csReqOf(ue), rej = rq && rq.cs.st === 'REJECTED', f = S.modal.file;
      var row = function (k, v, cls) { return '<div><span class="k">' + k + '</span><span class="v' + (cls ? ' ' + cls : '') + '">' + v + '</span></div>'; };
      return '<div class="veil" id="veil"><div class="modal cs-up">' +   // 17/12: no x at the top right
        '<h3>' + t('ocModalTitle') + '</h3><p>' + t('ocUpLead') + '</p>' +
        (rej ? X.csRejBox(rq) : '') +   // 17/12: the team's red banner (head, Reason, next step)
        '<div class="kv">' + row(t('cEnt'), esc(ue ? (lang === 'lo' ? ue.name : ue.nameEn || ue.name) : S.modal.ent)) + row(t('ocTrCov'), coveredTr(ue)) + row(t('ocCum'), fmt(uci ? uci.cum : 0) + ' LAK', 'num') +   // 17/12: plain rows (no grey box), amounts in mono
        row(t('ocFeeLbl'), fmt(X.CERT_FEE) + ' LAK', 'num') + '</div>' +
        '<div class="field" style="margin-top:16px"><label>' + t('ocUpSub') + '</label>' +
        '<div class="drop" data-certupdrop="1" role="button" tabindex="0"><span class="dropIcon">' + luSvg('upload') + '</span><b>' + t('suDropT') + '</b></div>' +
        (f ? '<div class="cs-file"><span>' + esc(f) + ' · 284 KB</span><button type="button" class="cs-frm" data-certuprm="1" aria-label="' + esc(t('cancel')) + '">' + luSvg('x') + '</button></div>' : '') +
        (S.modal.err ? '<div class="hint err">' + t('ocUpErr') + '</div>' : '') + '</div>' +
        '<div class="field" style="margin-top:12px"><label for="certUpNote">' + t('ocUpNote') + '</label><textarea id="certUpNote" rows="3" placeholder="' + esc(t('ocUpNote')) + '">' + esc(S.modal.note || '') + '</textarea></div>' +
        '<div class="acts" style="margin-top:16px"><button class="btn" data-certupok="1">' + t('ocReq') + '</button><button class="btn ghost" data-close>' + t('close') + '</button></div></div></div>';   // 17/12: Close / Request certificate
    }
    if (S.modal && S.modal.type === 'certwait') {   // 17/12 DEC-377: slip sent, the Checker has not approved it yet
      var we = certEnt(S.modal.ent), wq = X.csReqOf(we);
      return '<div class="veil" id="veil"><div class="modal"><h3 style="display:flex;align-items:center;gap:10px">' + t('ocModalTitle') + ' <span class="pill p-proof" style="font-size:12px">' + t('ocWaitPill') + '</span></h3><p>' + t('ocWait') + '</p>' +   // 24/12 15:27: as the real screen - Pending review pill beside the title
        (wq ? '<div class="kv"><div><span class="k">' + t('ppvColInv') + '</span><span class="v num">' + wq.id + '</span></div><div><span class="k">' + t('ppvColAt') + '</span><span class="v num">' + wq.cs.at + '</span></div></div>' : '') +
        '<div class="acts" style="margin-top:16px"><button class="btn ghost" data-close>' + t('close') + '</button></div></div></div>';
    }
    if (S.modal && S.modal.type === 'receipt') {   // 08/12 DEC-369: the View receipt modal is the receipt of a paid invoice, not the e-Receipt document -> title "Payment receipt"
      var rh = String(_vModalInv.apply(this, arguments)).replace('<h3>' + t('recTab') + '</h3>', '<h3>' + t('payRcpt') + '</h3>');
      var ri = S.invs.filter(function (x) { return x.id === S.modal.inv; })[0];
      if (ri && ri.kind === 'certfee' && ri.certNo) {   // DEC-329: the certificate-fee receipt also names the certificate
        var amtRow = '<div><span class="k">' + t('cAmt') + '</span>';
        rh = rh.replace(amtRow, '<div><span class="k">' + t('ciNo') + '</span><span class="v num">' + esc(ri.certNo) + '</span></div>' + amtRow);
      }
      return rh;
    }
    return _vModalInv.apply(this, arguments);
  };

  function goInvoices() {
    S.modal = null; go('mycap');
    setTimeout(function () { var el = document.getElementById('rv-myinv'); if (el && el.scrollIntoView) el.scrollIntoView(); }, 60);
  }

  /* 1: Owner My Invoices Action column: rendered by vOwnerDash (screens/owner-capital-detail.js) without a QR button since DEC-211.
     2: S.modal type 'qr' is only set by the upstream [data-payinv] handler, which the bind below removes, so the QR pay modal can never open. */
  var _bind = bind;
  bind = function () {
    _bind.apply(this, arguments);
    var all = function (s, fn) { document.querySelectorAll(s).forEach(fn); };
    /* 17/12 DEC-377: Request certificate -> open request PENDING ? waiting modal : APPROVED ? certificate modal : upload-slip modal (also after a rejected slip) */
    all('[data-ocertreq]', function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-ocertreq'), rq = X.csReqOf(certEnt(id)), st = rq ? rq.cs.st : '';
        S.modal = { type: st === 'PENDING' ? 'certwait' : st === 'APPROVED' ? 'certmodal' : 'certup', ent: id }; render();
      };
    });
    all('[data-certupdrop]', function (b) { b.onclick = function () { S.modal.file = 'payment-slip.pdf'; S.modal.err = false; keepNote(); render(); }; });   // mock: a click attaches a sample slip
    all('[data-certuprm]', function (b) { b.onclick = function () { S.modal.file = ''; keepNote(); render(); }; });
    all('[data-certupok]', function (b) {
      b.onclick = function () {
        keepNote();
        if (!S.modal.file) { S.modal.err = true; render(); return; }
        var e = certEnt(S.modal.ent); if (!e) return;
        X.csSubmit(e, S.modal.file, S.modal.note);
        S.modal = { type: 'certwait', ent: e.id }; render(); toast(t('ocUpDone'), t('ocUpDoneSub'), true);   // 17/12: straight to the waiting modal
      };
    });
    function keepNote() { var n = document.getElementById('certUpNote'); if (n && S.modal) S.modal.note = n.value; }
    all('[data-certprev]', function (b) {
      b.onclick = function () {
        var e = certEnt(S.modal && S.modal.ent), ci = certInfo(e); if (!ci) return;
        var html = '<!doctype html><meta charset="utf-8"><title>Certificate preview</title><body style="margin:0;font:16px Helvetica,Arial,sans-serif;background:#eee">' +
          '<div style="position:relative;overflow:hidden;width:794px;height:1000px;margin:20px auto;background:#fff;box-shadow:0 0 8px #aaa;padding:80px 70px;box-sizing:border-box">' +
          '<h1 style="text-align:center">Capital certificate</h1><p style="text-align:center;color:#666">' + ci.no + '</p>' +
          '<p>Enterprise: <b>' + e.name + '</b> (' + e.id + ')</p><p>Fully paid capital: <b>' + fmt(ci.cum) + ' LAK</b></p>' +
          '<div style="position:absolute;left:0;top:0;right:0;bottom:0;display:flex;align-items:center;justify-content:center;pointer-events:none">' +
          '<div style="transform:rotate(-35deg);font-size:64px;font-weight:700;color:rgba(200,0,0,.22);white-space:nowrap">PREVIEW — NOT VALID</div></div></div></body>';
        window.open(URL.createObjectURL(new Blob([html], { type: 'text/html' })), '_blank');
      };
    });
    all('[data-crtrcpt]', function (b) {   // DEC-329: receipt of the certificate fee itself (no fee, no watermark; not the DEC-204 e-Receipt document)
      b.onclick = function () {
        var id = b.getAttribute('data-crtrcpt'), iv = S.invs.filter(function (x) { return x.id === id; })[0]; if (!iv) return;
        var e = certEnt(iv.ent) || {}, row = function (k, v) { return '<tr><td style="padding:6px 0;color:#666;width:180px">' + k + '</td><td><b>' + v + '</b></td></tr>'; };
        var html = '<!doctype html><meta charset="utf-8"><title>Payment receipt</title><body style="margin:0;font:16px Helvetica,Arial,sans-serif;background:#eee">' +
          '<div style="width:640px;margin:20px auto;background:#fff;box-shadow:0 0 8px #aaa;padding:50px 60px;box-sizing:border-box"><h1 style="text-align:center">Payment receipt</h1><table style="width:100%;margin-top:24px">' +
          row('Receipt no', iv.receipt) + row('Invoice', iv.id) + row('Item', 'Capital certificate fee') + row('Certificate no', iv.certNo || '-') +
          row('Enterprise', (e.name || '') + ' (' + iv.ent + ')') + row('Amount', fmt(iv.amt) + ' LAK') + row('Paid on', iv.paidAt) + row('Channel', 'APB QR') + '</table></div></body>';
        window.open(URL.createObjectURL(new Blob([html], { type: 'text/html' })), '_blank');
      };
    });
    all('[data-certdl]', function (b) {
      b.onclick = function () {
        var e = certEnt(S.modal && S.modal.ent), ci = certInfo(e); if (!ci) return;
        var nm = 'capital-certificate-' + ci.no.replace(/[^A-Za-z0-9-]/g, '') + '.pdf'; rvSaveBlob(rvMockPdf(nm), nm);
        X.csDownloaded(e);   // 17/12 DEC-377: one request = one download; the next Request certificate starts with the upload again
        S.modal = null; render(); toast(t('ocDlDone'), nm + ' · ' + fmt(ci.cum) + ' LAK', true);
      };
    });
    all('[data-penblock-inv]', function (b) { b.onclick = function () { goInvoices(); }; });
    /* 2: leftover base Pay-by-QR buttons -> Go to My Invoices (clone drops the base handler) */
    all('[data-payinv]', function (b) {
      var n = b.cloneNode(false); n.removeAttribute('data-payinv'); n.setAttribute('data-goinv', '1'); n.textContent = t('nqGoInv');
      n.onclick = function (ev) { ev.stopPropagation(); goInvoices(); };
      b.parentNode.replaceChild(n, b);
    });
  };
})();
