/* screens/owner-capital-detail.js - code of screen owner-capital-detail (Owner Capital Details: summary, tranches, registration card, certificates, history, My Invoices).
   Screen states: screens/owner-capital-detail.states.js.
   23/11 stage B4: vOwnerDash is ONE definition here (no wrap; the rejected-proof hint under an invoice pill comes from window.__rcmsRv.ppRejHint, screens/penalty-proofs.js).
   Hooks it reads at render time: window.__rcmsRv.caseStrip / waitTxt / heldAtAp / pendSum (shared/capital-common.js), .tr (shared/tranches.js),
   .erDoc (screens/documents-viewers.js). The Capital & history table is historySection (shared/capital-common.js).
   @patches: vOwnerDash
*/
(function () {
  var X = window.__rcmsRv = window.__rcmsRv || {};
  Object.assign(D.en, { penBlockMsg: 'Unpaid penalty — pay each penalty invoice in My Invoices before declaring', penBlockGo: 'Go to My Invoices' });
  Object.assign(D.lo, { penBlockMsg: 'ມີຄ່າປັບຄ້າງຊຳລະ — ກະລຸນາຊຳລະໃບແຈ້ງໜີ້ຄ່າປັບແຕ່ລະໃບໃນ My Invoices ກ່ອນແຈ້ງຊຳລະ', penBlockGo: 'ໄປທີ່ My Invoices' });
  /* DEC-290 (24/11, replaces DEC-280 / DEC-281 button rules): ONE button "Request certificate" top-right of the Capital Details header, label never changes. Shown when a certificate is issued
     (e.certs non-empty, or a fully paid + signed legacy seed). Disabled (same look as Declare) when the enterprise is OVERDUE or has an unpaid penalty. Click (screens/owner-invoices.js):
     17/12 DEC-377 (replaces the QR + 15-minute window): upload the fee slip -> Checker approves -> certificate modal -> Download (one request = one download); screens/cert-slips.js.
     The certificate covers only capital fully paid so far (cumulative of the fully paid tranches). No "Capital certificates" card on this page any more. Button built by X.ownerCertAct. */
  X.CERT_FEE = 100000;
  /* DEC-329 (01/12): My Invoices "Type" pill by category */
  X.invTypePill = function (iv) {
    var m = iv.kind === 'penalty' ? ['invTyPen', 'p-bad'] : iv.kind === 'certfee' ? ['invTyCert', 'p-idle'] : iv.kind === 'sysfee' && iv.cs ? ['invTySub', 'p-proof'] : /^INV-ERC-/.test(iv.id) ? ['invTyErc', 'p-pend'] : ['invTySvc', 'p-idle'];
    return '<span class="pill ' + m[1] + '">' + t(m[0]) + '</span>';
  };
  /* 17/12 DEC-377: the card is "My Invoices & Receipts" (it also lists the approved certificate-fee receipts; pending / rejected slips are not listed) */
  Object.assign(D.en, { myInvoices: 'My Invoices & Receipts' });
  Object.assign(D.lo, { myInvoices: 'ໃບແຈ້ງໜີ້ ແລະ ໃບຮັບເງິນຂອງຂ້ອຍ' });
  Object.assign(D.en, { invTyHead: 'Type', invTyPen: 'Penalty', invTyCert: 'Request certificate', invTyErc: 'e-Receipt', invTySvc: 'Service fee', invTySub: 'Submission fee', invSubRej: 'Rejected', invSubReq: 'Ref no' });
  Object.assign(D.lo, { invTyHead: 'ປະເພດ', invTyPen: 'ຄ່າປັບ', invTyCert: 'ຂໍໃບຢັ້ງຢືນ', invTyErc: 'ໃບຮັບເງິນເອເລັກໂຕຣນິກ', invTySvc: 'ຄ່າທຳນຽມ', invTySub: 'ຄ່າທຳນຽມຍື່ນຄຳຮ້ອງ', invSubRej: 'ຖືກປະຕິເສດ', invSubReq: 'ເລກອ້າງອີງ' });
  Object.assign(D.en, {
    ocReq: 'Request certificate', ocBlock: 'Certificate cannot be requested while the capital is overdue or a penalty is unpaid', ocQrTitle: 'Certificate fee',
    ocModalTitle: 'Capital certificate', ocUpSub: 'Upload payment slip', ocUpLead: 'Pay the one-time certificate issuance fee to download this certificate.', ocFeeLbl: 'Certificate issuance fee', ocTrCov: 'Covered tranches', ocSend: 'Send', ocUpNote: 'Note', ocUpErr: 'Upload the payment slip',
    ocUpRej: 'The previous slip was rejected: {why}',
    ocRejHead: 'Payment slip {inv} was rejected on {date}', ocRejNext: 'Upload a new slip to request the certificate again.', ocUpDone: 'Payment slip sent', ocUpDoneSub: 'Waiting for the Checker. See the status in My Invoices & Receipts.',
    ocWait: 'Your payment slip is waiting for the Checker to approve. The certificate can be downloaded once it is approved.', ocCovers: 'The certificate covers only capital fully paid so far', ocCum: 'Fully paid capital',
    ocScope: 'Coverage', ocPreview: 'Preview', ocDownload: 'Download', ocDlDone: 'Certificate downloaded'
  });
  Object.assign(D.lo, {
    ocReq: 'ຂໍໃບຢັ້ງຢືນ', ocBlock: 'ບໍ່ສາມາດຂໍໃບຢັ້ງຢືນໄດ້ ໃນຂະນະທີ່ທຶນເກີນກຳນົດ ຫຼື ມີຄ່າປັບຄ້າງຊຳລະ', ocQrTitle: 'ຄ່າທຳນຽມໃບຢັ້ງຢືນ',
    ocModalTitle: 'ໃບຢັ້ງຢືນທຶນ', ocUpSub: 'ອັບໂຫຼດສະລິບການຊຳລະ', ocUpLead: 'ຊຳລະຄ່າທຳນຽມອອກໃບຢັ້ງຢືນຄັ້ງດຽວ ເພື່ອດາວໂຫຼດໃບຢັ້ງຢືນນີ້.', ocFeeLbl: 'ຄ່າທຳນຽມອອກໃບຢັ້ງຢືນ', ocTrCov: 'ສ່ວນທຶນທີ່ຄຸ້ມຄອງ', ocSend: 'ສົ່ງ', ocUpNote: 'ໝາຍເຫດ', ocUpErr: 'ກະລຸນາອັບໂຫຼດສະລິບການຊຳລະ',
    ocUpRej: 'ສະລິບກ່ອນໜ້າຖືກປະຕິເສດ: {why}',
    ocRejHead: 'ສະລິບການຊຳລະ {inv} ຖືກປະຕິເສດ ວັນທີ {date}', ocRejNext: 'ອັບໂຫຼດສະລິບໃໝ່ເພື່ອຂໍໃບຢັ້ງຢືນອີກຄັ້ງ.', ocUpDone: 'ສົ່ງສະລິບການຊຳລະແລ້ວ', ocUpDoneSub: 'ລໍຖ້າ Checker ກວດສອບ. ເບິ່ງສະຖານະໃນ My Invoices & Receipts.',
    ocWait: 'ສະລິບການຊຳລະຂອງທ່ານກຳລັງລໍຖ້າ Checker ອະນຸມັດ. ດາວໂຫຼດໃບຢັ້ງຢືນໄດ້ເມື່ອອະນຸມັດແລ້ວ.', ocCovers: 'ໃບຢັ້ງຢືນຄຸ້ມຄອງສະເພາະທຶນທີ່ຊຳລະຄົບແລ້ວຈົນເຖິງປັດຈຸບັນ', ocCum: 'ທຶນທີ່ຊຳລະຄົບແລ້ວ',
    ocScope: 'ຂອບເຂດ', ocPreview: 'ເບິ່ງຕົວຢ່າງ', ocDownload: 'ດາວໂຫຼດ', ocDlDone: 'ດາວໂຫຼດໃບຢັ້ງຢືນແລ້ວ'
  });
  // eligibility of the legacy seed (no e.certs), DEC-290: at least ONE tranche fully paid and signed (a fully paid tranche is signed unless e.sigPendAt / e.unsignedTr marks it pending);
  // other tranches (e.g. a capital increase) may still be unpaid - the certificate then covers only the fully paid capital
  X.ownerCertAct = function (e) {
    var rows = X.tr ? X.tr.calc(e) : [], full = function (r) { return r.paid >= r.cap; };
    var oc = X.ownerCertInfo(e, rows, rows.some(function (r) { return full(r) && !(e.sigPendAt || (e.unsignedTr && e.unsignedTr[r.id])); }));
    return oc ? oc.act : '';
  };
  X.ownerCertInfo = function (e, rows, legacyIssued) {
    var certs = e.certs || [];
    if (!certs.length && !legacyIssued) return null;
    var rec = certs[certs.length - 1] || {};
    var cum = rows.filter(function (r) { return r.paid >= r.cap; }).reduce(function (a, r) { return a + r.cap; }, 0) || e.paid || 0;   // fully paid tranches only
    var no = rec.no || ('CERT-' + e.id.replace(/\D/g, '') + '-ALL');
    var blocked = e.status === 'OVERDUE' || !!(X.penLocked && X.penLocked(e));   // same lock as the Declare button (penLocked) + plain overdue
    var rqP = X.csReqOf && X.csReqOf(e), waiting = !!(rqP && rqP.cs.st === 'PENDING');   // 24/12 14:11 DEC-405: fee slip waiting for the Checker = button disabled, the status is in My Invoices & Receipts
    var act = blocked || waiting ? '<button class="btn" disabled title="' + esc(t(waiting ? 'ocWaitTip' : 'ocBlock')) + '">' + t('ocReq') + '</button>' : '<button class="btn" data-ocertreq="' + e.id + '">' + t('ocReq') + '</button>';
    return { act: act, no: no, cum: cum, notes: '' };
  };
  function note(text) { return '<div class="dn-note"><span class="dn-tag">รีวิว 06/11</span><span class="dn-txt">' + text + '</span></div>'; }
  // 10/11 (user review): the owner banner shows ONLY the per-tranche overdue lines (tr.overHead); penalty invoices live in My Invoices.
  // Red when any tranche is in a penalty tier (tier 1 / tier 2 / past day 180) or a penalty invoice is unpaid, yellow (warn) when every overdue tranche is still in grace.
  function penBanner(e, pens) {
    var head = X.tr ? X.tr.overHead(e) : '';
    if (!head) return '';
    var unp = pens.filter(function (x) { return x.status === 'PENDING'; });
    var red = unp.length || (X.tr && X.tr.calc(e).some(function (r) { return r.st === 't1' || r.st === 't2' || r.st === 'susp'; }));
    return '<div class="rv-banner' + (red ? '' : ' warn') + '"><span class="ni">' + luSvg('triangleAlert') + '</span><div class="nt"><b class="rv-bh1">' + head + '</b></div></div>';
  }
  // Action button of the capital summary (17/11 real-sync O1.1 / O1.2). The Owner can declare up to (capital - approved - pending);
  // a RETURNED request no longer hides Declare; when everything left is already pending the disabled button names who it waits for.
  function payBtn(e) {
    var remain = e.cap - e.paid, pend = pendingOf(e.id), full = !!pend && remain - X.pendSum(e) <= 0;
    var decl = '<button class="btn" data-selfpay="1">' + t('selfDeclare') + '</button>';
    if (!(remain > 0)) return '';
    // DEC-259 (24/11): an unpaid penalty (stage PENALTY_1 / PENALTY_2 / SUSPEND) blocks a capital payment and a capital increase; plain OVERDUE (grace) stays open
    if (S.role === 'owner' && X.penLocked(e)) return '<button class="btn" disabled title="' + esc(t('penBlockMsg')) + '">' + t('selfDeclare') + '</button>';
    if (S.role !== 'owner') return e.rvRet ? '' : full ? '<button class="btn ghost" disabled>' + X.waitTxt(pend) + '</button>' : decl;
    if (!full) return decl;
    if (e.rvRet) return '';
    // 20/11 D2 (DEC-241): a request passed by the Checker that waits for the rest of the tranche reads APPROVED, never "waiting for the Approver"
    var held = function (q) { return !!(X.heldAtAp && X.heldAtAp(q)); };
    var mv = (S.tasks || []).filter(function (q) { return q.ent === pend.ent && !held(q); })[0], pm = mv || pend;
    var key = pm && !pm.rvRejPending ? (pm.stage === 'appraisal' ? 'rsWaitAppraiser' : pm.stage === 'checker' ? 'rsWaitChecker' : 'rsWaitApprover') : '';
    return '<button class="btn ghost" disabled>' + (!mv && held(pend) ? t('rvLblAPPROVED') : key ? t(key) : X.waitTxt(pend)) + '</button>';
  }
  // DEC-258: the pill next to "Capital Details" shows the penalty stage of an OVERDUE enterprise (Owner page only; staff pages keep OVERDUE)
  function stageChip(e, html) {
    var st = X.overStage(e);
    return st ? html.replace(/(<span class="pill )p-bad( rv-db"[^>]*>)[^<]*(<\/span>)/, '$1p-bad$2' + X.stageName(st) + '$3') : html;
  }
  // DEC-259: message + link to My Invoices while the Declare button is locked (action handler: screens/owner-invoices.js)
  function penBlockNote(e) {
    return X.penLocked(e) && e.cap - e.paid > 0 ? { tone: 'bad', text: t('penBlockMsg'), act: '<button class="btn sm ghost" data-penblock-inv="1">' + t('penBlockGo') + '</button>' } : null;
  }
  function invCard(rows) {
    return '<div class="card" id="rv-myinv" style="margin:16px 0"><div class="h"><h3>' + t('myInvoices') + '</h3></div><div class="c" style="padding:12px 0 0">' + rows + '</div></div>';
  }
  /* 21/12 DEC-382: My Invoices & Receipts = ONE card for the Owner (Capital Details) and the Maker (enterprise page, in place of the Maker's Penalties card).
     X.myInvList(e) = the rows (a certificate fee only once PAID, DEC-377; unpaid first), X.invRows(e, list, mk) = table rows, X.invCard(e, mk) = the card.
     mk (Maker): the same columns and buttons as the Owner (Upload proof of payment / View receipt), plus the Maker's Waive button (DEC-354) on an unpaid penalty
     and its waive pill; a row with an open waive request has no buttons; a penalty row opens the waive info modal (data-wrinfo, shared/waive-request.js). */
  X.myInvList = function (e) {
    return S.invs.filter(function (x) { return x.ent === e.id && !(x.kind === 'sysfee' && x.cs && x.status !== 'PAID' &&   /* 24/12 13:34 DEC-404: a requested certificate fee is listed at once (Pending) */ !(x.kind === 'sysfee' && (x.cs.trail || []).some(function (r) { return r.act === 'reject'; })))   /* 21/12 DEC-386: a rejected submission fee slip is listed (Upload proof of payment) */; }).sort(function (a, b) {   // P11: unpaid first
      var ua = a.status === 'PENDING' ? 0 : 1, ub = b.status === 'PENDING' ? 0 : 1;
      return ua - ub || parseD(a.due) - parseD(b.due) || (a.id < b.id ? -1 : 1);
    });
  };
  X.invActsOf = {};
  /* 24/12 13:34 DEC-404: certificate fee of a Request certificate - Pending while the Checker checks the slip, Paid once approved, Rejected when the slip is rejected */
  X.certFeePill = function (iv) {
    if (iv.kind !== 'certfee' || !iv.cs || iv.status === 'PAID') return '';
    return iv.cs.st === 'REJECTED' ? '<span class="pill p-bad">' + t('cfRej') + '</span>' : '<span class="pill p-warn">' + t('cfPend') + '</span>';
  };
  Object.assign(D.en, { ocWaitTip: 'Your certificate fee slip is waiting for the Checker. See its status in My Invoices & Receipts.', cfPend: 'Pending Payment', cfRej: 'Rejected' });   // status.nameEn of the API
  Object.assign(D.lo, { ocWaitTip: 'ສະລິບຄ່າທຳນຽມໃບຢັ້ງຢືນລໍຖ້າ Checker ກວດສອບ. ເບິ່ງສະຖານະໃນ My Invoices & Receipts.', cfPend: 'ລໍຊຳລະ', cfRej: 'ຖືກປະຕິເສດ' });
  /* 21/12 17:02 DEC-395: My Invoices & Receipts - every row has one View button; it opens the invoice detail, whose footer carries what can be done
     (Upload proof of payment, Request waive (Maker), View receipt) + Close. A submission fee opens its own detail (Ref no, slip, reject, View request). */
  /* 23/12 17:40 DEC-402: the proof of payment of a penalty in the invoice detail - slip, uploaded by / at, Proof result, and when rejected Reject reason / Rejected by / at */
  /* 23/12 18:32 DEC-402 (as the real screen): after Status - Proof reason (a rejected proof), Waive by (Maker, time, Reason), Waive result (Rejected / Approved by, time, Reason) */
  function prRows(iv, kv) {
    if (iv.kind === 'certfee' && iv.cs && iv.cs.st === 'REJECTED' && iv.status !== 'PAID') return kv(t('prReason'), esc(iv.cs.reason || '-'));   // 24/12 14:29 DEC-406: a rejected certificate fee slip shows its reason
    if (iv.kind !== 'penalty') return '';
    var pr = iv.pr, w = iv.wr, out = '';
    if (pr && pr.st === 'REJECTED') out += kv(t('prReason'), esc(pr.reason || '-'));
    if (w) {
      out += kv(t('wvBy'), esc(w.byName || '-') + ' <span class="num">' + esc(w.at || '') + '</span><div>' + t('wvReasonL') + ' ' + esc(w.reason || '-') + '</div>');
      var d = w.st === 'REJECTED' ? w[w.rejRole || 'checker'] : w.st === 'APPROVED' ? w.approver : w.st === 'CHECKED' ? w.checker : null;
      var res = w.st === 'REJECTED' ? t('wvRejBy') : w.st === 'APPROVED' ? t('wvApBy') : w.st === 'CHECKED' ? t('wvChkBy') : '';
      out += kv(t('wvResult'), d ? res + ' ' + esc(d.name || '-') + ' <span class="num">' + esc(d.at || '') + '</span>' + (w.st === 'REJECTED' ? '<div>' + t('wvReasonL') + ' ' + esc(d.note || '-') + '</div>' : '') : t('wvPend'));
    }
    return out;
  }
  Object.assign(D.en, { prReason: 'Proof reason', wvBy: 'Waive by', wvResult: 'Waive result', wvReasonL: 'Reason:', wvRejBy: 'Rejected by', wvApBy: 'Approved by', wvChkBy: 'Checked by', wvPend: 'Pending review', invStRej: 'Rejected', prResult: 'Proof result', prUpBy: 'Uploaded by', prResPend: 'Pending review', prResChk: 'Checked', prResOk: 'Approved', prResRej: 'Rejected' });
  Object.assign(D.lo, { prReason: 'ເຫດຜົນ (ຫຼັກຖານ)', wvBy: 'ຂໍຍົກເວັ້ນໂດຍ', wvResult: 'ຜົນການຂໍຍົກເວັ້ນ', wvReasonL: 'ເຫດຜົນ:', wvRejBy: 'ປະຕິເສດໂດຍ', wvApBy: 'ອະນຸມັດໂດຍ', wvChkBy: 'ກວດແລ້ວໂດຍ', wvPend: 'ລໍຖ້າກວດສອບ', invStRej: 'ຖືກປະຕິເສດ', prResult: 'ຜົນການກວດຫຼັກຖານ', prUpBy: 'ອັບໂຫຼດໂດຍ', prResPend: 'ລໍຖ້າກວດສອບ', prResChk: 'ກວດແລ້ວ', prResOk: 'ອະນຸມັດ', prResRej: 'ຖືກປະຕິເສດ' });
  X.invDetail = function (iv) {
    var e = rvEntOf(iv.ent) || ownerEnt(), W = window.__rcmsWr, w = iv.wr;
    var kv = function (k, v, cls) { return '<div><span class="k">' + k + '</span><span class="v' + (cls ? ' ' + cls : '') + '">' + v + '</span></div>'; };
    var pen = iv.kind === 'penalty', pill = X.certFeePill(iv) || (W && pen && S.role === 'maker' ? W.pill(iv) : rvInvPill(iv));
    if (pen && iv.status === 'PENDING' && ((iv.pr && iv.pr.st === 'REJECTED') || (iv.wr && iv.wr.st === 'REJECTED'))) pill = '<span class="pill p-bad">' + t('invStRej') + '</span>';   // as the real screen
    var acts = '';   // 17:08: read-only detail - the actions stay in the row
    return '<div class="veil" id="veil"><div class="modal fs-modal"><h3>' + t('invDetT') + ' <span class="num">' + esc(iv.id) + '</span></h3>' +
      '<div class="kv">' + kv(t('pwInv'), esc(iv.id), 'num') + kv(t('invTyHead'), X.invTypePill(iv)) + kv(t('cItem'), L(iv.title)) +
      (pen && e ? kv(t('pwTranche'), esc(window.__rcmsPw.trLbl(e, iv))) + kv(t('pwTier'), window.__rcmsPw.tierLbl(iv)) : '') +
      (iv.kind === 'certfee' && iv.certNo ? kv(t('invCertNo'), esc(iv.certNo), 'num') : '') +
      kv(t('pwAmt'), fmt(iv.amt) + ' LAK', 'num') + (iv.iss ? kv(t('ppvIssued'), esc(iv.iss), 'num') : '') +
      kv(t('cDue'), esc(iv.due || '-'), 'num') + kv(t('cStatus'), pill) + prRows(iv, kv) +
      (iv.proofFile && !iv.pr ? kv(t('sbfDetSlip'), '<a href="#" class="num slip-lnk" data-slipopen="' + esc(iv.proofFile) + '" title="' + esc(t('fileTipOpen')) + '">' + luSvg('download') + esc(iv.proofFile) + '</a>') + (iv.proofAt ? kv(t('sbfDetAt'), esc(iv.proofAt), 'num') : '') : '') +
      (iv.receipt ? kv(t('sbfDetRcp'), esc(iv.receipt), 'num') : '') +
      '</div>' +
      '<div class="acts" style="margin-top:16px">' + acts + '<button class="btn ghost" data-close>' + t('close') + '</button></div></div></div>';
  };
  Object.assign(D.en, { invRcptDl: 'Receipt downloaded', invRcpt: 'Receipt', invView: 'View', invDetT: 'Invoice', invCertNo: 'Certificate no.' });
  Object.assign(D.lo, { invRcptDl: 'ດາວໂຫຼດໃບຮັບເງິນແລ້ວ', invRcpt: 'ໃບຮັບເງິນ', invView: 'ເບິ່ງ', invDetT: 'ໃບແຈ້ງໜີ້', invCertNo: 'ເລກໃບຢັ້ງຢືນ' });
  var _vModalInv = vModal;
  vModal = function () {
    var m = S.modal;
    if (m && m.type === 'invdet') { var div = S.invs.filter(function (x) { return x.id === m.inv; })[0]; if (div) return X.invDetail(div); }
    return _vModalInv();
  };
  var _bindInv = bind;
  bind = function () {
    _bindInv();
    document.querySelectorAll('[data-rcptdl]').forEach(function (b) {   // 21/12 17:44 DEC-397: Receipt = download the receipt PDF at once (no modal)
      b.onclick = function (ev) {
        ev.stopPropagation(); var iv = S.invs.filter(function (x) { return x.id === b.dataset.rcptdl; })[0]; if (!iv) return;
        var no = iv.receipt || ('RCP-' + String(iv.id).replace(/^INV-/, '')), name = 'receipt-' + no + '.pdf';
        if (typeof rvSaveBlob === 'function' && typeof rvMockPdf === 'function') rvSaveBlob(rvMockPdf('Payment receipt ' + no + ' - ' + iv.id + ' - ' + fmt(iv.amt) + ' LAK'), name);
        toast(t('invRcptDl'), name, true);
      };
    });
    document.querySelectorAll('[data-invview]').forEach(function (b) {
      b.onclick = function (ev) {
        if (ev.target.closest && ev.target.closest('button, a')) return;   // the action buttons do their own thing
        ev.stopPropagation(); var iv = S.invs.filter(function (x) { return x.id === b.dataset.invview; })[0]; if (!iv) return;
        S.modal = iv.kind === 'sysfee' && iv.cs ? { type: 'sbfinv', inv: iv.id } : { type: 'invdet', inv: iv.id }; render();
      };
    });
  };
  X.invRows = function (e, list, mk) {
    var W = mk ? window.__rcmsWr : null;
    var pg = paginate(mk ? 'mkInv' : 'ownInv', list, mk ? e.id : undefined);
    X.invPgBar = pg.bar;
    return pg.items.map(function (iv) {
      var sub = iv.kind === 'penalty' && iv.tier
        ? '<div class="rv-chips"><span class="rv-chip t' + iv.tier + '">' + t(iv.tier === 1 ? 'rvTier1' : 'rvTier2') + '</span>' + (X.tr ? X.tr.chip(e, iv.tr) : '') + '</div>' : '';
      var subRej = iv.kind === 'sysfee' && iv.cs && iv.cs.st === 'REJECTED' && iv.status === 'PENDING';   // 21/12 DEC-386
      if (iv.kind === 'sysfee' && iv.task) sub = '<div style="font-size:11px;color:var(--muted);margin-top:2px">' + t('invSubReq') + ' <span class="num">' + esc(iv.task) + '</span></div>' +
        '';   // 21/12 DEC-387: the reason is on the request page banner (View request), not in the row
      if (iv.kind === 'certfee' && iv.certNo) sub = '<div style="font-size:10px;color:var(--muted);margin-top:2px" class="num">' + esc(iv.certNo) + '</div>';   // DEC-329
      // 16/11 (user review): Status column = pill only; buttons in a separate Action column.
      // 19/11 DEC-211: no pay-by-QR. PENDING (fee or penalty) -> Upload proof of payment only (same flow as the Maker) · PAID -> View receipt · WAIVED / PROOF_SENT -> none
      var btn = function (cls, attr, icon, label) { return '<button class="btn sm pw-btn' + cls + '" ' + attr + '="' + iv.id + '">' + luSvg(icon) + label + '</button>'; };
      var wopen = W && iv.kind === 'penalty' && iv.wr && iv.status === 'PENDING' && (iv.wr.st === 'REQUESTED' || iv.wr.st === 'CHECKED');   // 03/12 DEC-354: no buttons while a waive request is open
      var subFee = iv.kind === 'sysfee' && iv.cs;   // 21/12 DEC-388: no action for a submission fee; the row opens its detail
      var act = wopen || subFee ? ''
        : iv.status === 'PENDING' && iv.kind !== 'certfee' ? (W && iv.kind === 'penalty' ? W.makerAct(iv) : '') + btn('', 'data-pproof', 'upload', t('ppBtn'))   // 17/12 DEC-377: a rejected certificate slip is uploaded again from Request certificate
        : iv.status === 'PENDING' ? ''   // DEC-327 (01/12): each penalty invoice is paid on its own (own Upload proof button), not bundled with the submission fee
        : iv.status === 'PAID' ? btn(' ghost', 'data-rcptdl', 'download', t('invRcpt')) : '';   // DEC-329 / 08/12 DEC-369: the certificate-fee row opens the same Payment receipt modal as the other paid rows
      // 21/12 17:12 DEC-395: no View button - the whole row opens the detail; the Action column keeps only the actions
      var cfp = X.certFeePill(iv);
      var pill = cfp ? cfp : W && iv.kind === 'penalty' ? W.pill(iv) : subRej ? '<span class="pill p-bad">' + t('invSubRej') + '</span>' : rvInvPill(iv);
      return '<tr' + (iv.kind === 'penalty' ? ' data-rvpen="' + (iv.status === 'PENDING' ? 'u' : 'p') + '"' : '') + ' class="inv-row" data-invview="' + iv.id + '" tabindex="0"' + '><td style="padding-left:16px" class="num">' + iv.id + '</td><td>' + X.invTypePill(iv) + '</td><td>' + L(iv.title) + sub + '</td>' +
        '<td class="r num">' + fmt(iv.amt) + '</td><td class="num">' + (iv.kind === 'sysfee' && iv.cs ? '-' : iv.due) + '</td><td class="r">' + pill + X.ppRejHint(iv) + '</td><td class="r" style="padding-right:16px"><div class="pw-acts">' + act + '</div></td></tr>';
    }).join('');
  };
  X.invCard = function (e, mk) {
    var rows = X.invRows(e, X.myInvList(e), mk);
    return invCard(rows ? '<table><thead><tr><th style="padding-left:16px">' + t('cRef') + '</th><th>' + t('invTyHead') + '</th><th>' + t('cItem') + '</th>' +
      '<th class="r">' + t('cAmt') + ' (LAK)</th><th>' + t('cDue') + '</th><th class="r">' + t('cStatus') + '</th><th class="r" style="padding-right:16px">' + t('pwAction') + '</th></tr></thead><tbody>' + rows + '</tbody></table>' + X.invPgBar
      : '<div class="empty">' + t('noInvoice') + '</div>');
  };
  // replaces base vOwnerDash (review-2026-11-06 A5) + wraps from: zzzzzzzzz-no-capital (empty page), zzzzzzzzzzzzzzzzzz-real-sync (action button, its capSummary wrap),
  // moic-1611 + approve-sign-split (certificates card, screens/enterprise-detail.js), no-qr (Action column rewrite, matched nothing since DEC-211), ereceipt (document view)
  vOwnerDash = function () {
    if (S.erView) return X.erDoc();   // DEC-204: the e-Receipt document is shown in place of the page (go('ereceipt'))
    var e = ownerEnt(), cc = X.ownerCertAct(rvEntOf(S.sel) || e);   // button html or '' (DEC-290: no certificates card on this page)
    var head = function (acts) { return cc ? (acts ? acts + ' ' + cc : cc) : acts; };   // the certificate action sits top-right of the summary
    var regCard = regDetailCard(e).replace('<div class="card" style="margin-bottom:14px">', '<div class="card" style="margin-bottom:16px">');
    var inner;
    if (e.noCap) {   // 12/11: an enterprise with no capital yet
      var dash = function (k) { return metric('', t(k), '-'); };
      inner = X.caseStrip(e) +
        sumCard({ title: t('capDetails'), badge: '<span class="pill p-idle">' + t('ncChip') + '</span>', acts: head(undefined), prog: { pct: 0, html: t('ncProg') },
          metrics: dash('rvCapTotal') + dash('rvApproved') + dash('rvOutstanding') + dash('rvAwaiting'), notes: [{ tone: 'info', text: t('ncNote') }] }) +
        '<div class="card rv-trcard" data-rvstate="tranches" style="margin-bottom:16px"><div class="h"><h3>' + L({ lo: 'ງວດທຶນ', en: 'Capital tranches' }) + '</h3></div>' +
        '<div class="c"><div class="empty">' + t('ncTranche') + '</div></div></div>' +
        regCard + historySection(e) + invCard('<div class="empty">' + t('noInvoice') + '</div>');
    } else {
      var myInv = X.myInvList(e);
      var pens = myInv.filter(function (iv) { return iv.kind === 'penalty'; });
      // the banner carries status + penalties, so the in-card note only counts the other unpaid invoices
      var unpaid = myInv.filter(function (iv) { return iv.status === 'PENDING' && iv.kind !== 'penalty'; });
      var unpaidAmt = unpaid.reduce(function (a, iv) { return a + iv.amt; }, 0);
      var notes = [unpaid.length ? { tone: 'bad', text: unpaid.length + ' ' + t('unpaidInv') + ' · <b class="num">' + fmt(unpaidAmt) + ' LAK</b>' + t('rvPayEach') } : null];
      inner = X.caseStrip(e) +
        (e.status === 'OVERDUE' ? note('ค่าปรับตามกฎล่าสุด (DEC-071, 10/11): นับแยกรายส่วนทุน (ทุนจดทะเบียน + การเพิ่มทุนแต่ละครั้ง) · วันที่ 1-60 หลังครบกำหนด = ผ่อนผัน ไม่มีค่าปรับ (แจ้งเตือนเท่านั้น) · วันที่ 61-120 ใบแจ้งหนี้ช่วง 1 = 500,000 LAK ทุกประเภท · วันที่ 121-180 ช่วง 2 = บุคคล 1M / ห้างหุ้นส่วนและบริษัทจำกัด 5M · สูงสุด 2 ใบต่อส่วนทุน · เกินวันที่ 180 ไม่ออกใบใหม่ ระงับการใช้ใบรับรองจนกว่าจะชำระ (มาตรา 17) · สถานะยังเป็น Overdue (Suspended เป็นสถานะการจดทะเบียนจาก eBRS แยกต่างหาก) · เปลี่ยนทุนหลังครบกำหนดไม่เริ่มนับใหม่') : '') +
        ((e.rvRet || e.rvRej) ? note('Return: หน้า Capital Details ไม่มีแบนเนอร์และไม่มีปุ่มแก้ไข (10/11: ข้อมูล Returned / Rejected ย้ายไปอยู่ในกระดิ่งแจ้งเตือนของ Owner) · กดแถว Revision Required ในประวัติเพื่อเข้าหน้าแก้ไข (comment อยู่บนสุด) · Return = แก้ไขคำขอเดิมแล้วส่งใหม่ (ฟอร์มดึงข้อมูลเดิมมาให้ เลขคำขอเดิม รอบที่ 2) · Reject = ปิดคำขอ ยื่นใหม่เป็นคำขอใหม่ฟอร์มว่าง · Owner เห็นเฉพาะเหตุผลภายนอก · วันครบกำหนดและค่าปรับยังนับต่อ (ตามคุณหยก 06/11)') : '') +
        (X.sbfRejBanner ? X.sbfRejBanner(e) : '') + penBanner(e, pens) +   // 21/12 DEC-385: rejected submission fee slip, same banner as a returned request

        stageChip(e, capSummary(e, head([X.docTrackBtn ? X.docTrackBtn(e) : '', payBtn(e)].filter(Boolean).join(' ')),   /* 21/12 DEC-380: Document Tracking next to Declare */ notes.concat(penBlockNote(e)), { noDue: true })) +
        X.shHolding(e) + X.tr.listCard(e) + regCard + historySection(e) +   // 01/12: shareholder amounts from eBRS (screens/request-view.js), above the tranches card as on vDetail
        X.invCard(e, false);
    }
    return shell(t('capDetails'), ownerEnts().length > 1 ? [t('bizTitle'), 'dash'] : '', inner, '', e.name + ' · <span class="num">' + e.id + '</span>');
  };
})();
