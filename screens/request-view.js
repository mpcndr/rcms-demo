/* screens/request-view.js - code of screen request-view: the View page of one capital request (S.tx = {ent, idx, back}) and the read-only Draft View
   (S.tx = {ent, draft, back}). Screen states: screens/request-view.states.js.
   23/11 stage B4: vTxDetail is ONE definition here (it falls back to the upstream page only for an S.tx that is no capital row). The shareholder cell of
   the read-only capital item is window.__rcmsRv.shCell (called by payCardView, shared/declare-form.js); the holding card of the staff enterprise page is
   window.__rcmsRv.shHolding (vDetail, screens/enterprise-detail.js).
   Hooks it reads at render time (shared/capital-common.js unless noted): payRows, reqOf, ent, dbPill, pendSum, incSplit, rowPill (shared/capital-flow.js),
   reqStepper (shared/task-review.js), tr (shared/tranches.js), shareholders (shared/declare-form.js).
   @patches: vTxDetail
*/
(function () {
  var X = window.__rcmsRv = window.__rcmsRv || {};
  function taskOf(ref) { return S.tasks.filter(function (x) { return x.ref === ref; })[0] || null; }
  function blank(v) { return !String(v == null ? '' : v).trim(); }
  function info(k, v) { return '<div class="rv-case-row"><span class="rv-case-k">' + k + '</span><span class="rv-case-v">' + v + '</span></div>'; }
  function typesOf(pays) { var types = []; pays.forEach(function (p) { if (types.indexOf(p.type) < 0) types.push(p.type); }); return types; }
  function chips(pays) { return '<div class="rv-case-chips">' + typesOf(pays).map(function (ty) { return '<span class="rv-case-chip">' + ptLabel(ty) + '</span>'; }).join('') + '</div>'; }
  function payCard(pays, extra) { return '<div class="card"><div class="h"><h3>' + t('dcSec2') + '</h3></div><div class="c" style="padding-top:16px">' + X.payGroups(pays, payCardView) + (extra || '') + '</div></div>'; }
  function uniq(list) { var out = []; list.forEach(function (p) { if (out.indexOf(p) < 0) out.push(p); }); return out; }

  /* =================== DEC-208 shareholders (18/11) + DEC-237 holding card (19/11) =================== */
  function paidMap(e) {   // 20/11 D2: paired status of each pay row (rvPayRows), not the raw h.st (a row approved during play stays raw 'pending')
    var m = {};
    (X.payRows ? X.payRows(e) : []).forEach(function (r) { m[r.idx] = r.st === 'complete' ? 1 : 0; });
    return m;
  }
  function isPaid(h, idx, m) { return !!h && h.v > 0 && !!h.m && (m[idx] === 1 || (m[idx] === undefined && h.st === 'complete')); }

  function viewEnt() {
    if (S.view === 'tx' && S.tx) return rvEntOf(S.tx.ent);
    if (S.view === 'task' && S.tasks[S.taskI]) { var te = S.tasks[S.taskI].ent; return rvEntOf(te.id) || te; }
    return rvEntOf(S.sel);
  }
  function shOfIdx(e, i) { var l = X.shareholders(e); return l[i % l.length]; }
  // Shareholder cell, first cell of a read-only capital item (payCardView). Items without one get the enterprise's shareholders in turn (mock);
  // Not on items added in the partial return form, not in the Declare form itself.
  X.shCell = function (p, i) {
    var inForm = S.view === 'declare' && S.form && S.form.pays && S.form.pays.indexOf(p) >= 0;
    if (p.rvAdded) return '';
    var e = viewEnt(), name = p.shareholder;
    if (blank(name) && !inForm && e) { name = shOfIdx(e, i); p.shareholder = name; }   // 25/11: every item names a shareholder (DEC-208), also on the oldest seeded request
    if (blank(name)) return '';
    return '<div><span class="k">' + t('shLbl') + '</span><span class="v">' + esc(name === UNSP ? t('shUnspec') : name) + '</span></div>';
  };
  function r2(v) { return Math.round(v * 100) / 100; }
  function legacyIdx(e) {   // the first approved hist row with no item data (the oldest seeded request): its items show shareholders in turn (shCell)
    var hs = (e && e.hist) || [], k, pm = paidMap(e);
    for (k = 0; k < hs.length; k++) { var h = hs[k]; if (isPaid(h, k, pm) && !h.ref && !(h.pays && h.pays.length)) return k; }   // 20/11 D2: a row of a seeded / played request (has a ref) is not legacy
    return -1;
  }
  var UNSP = '__unspecified__';   // a row with no shareholder (BE shareholderName null) would read "Unspecified", always last; 25/11: the sample data no longer makes one
  function histTrOf(e, idx) {   // tranche id of hist row idx: h.tr, else the cumulative approved amount (same as TR.histTag), else the oldest unpaid tranche
    var h = (e.hist || [])[idx], raw = X.tr && X.tr.raw ? X.tr.raw(e) : [], id = h && h.tr;
    if (!h || !X.tr) return X.tr ? X.tr.taskTr(e, {}) : '';
    if (id) return id;
    if (raw.length >= 2) {
      if (h.rvInc) (e.capChg || []).forEach(function (c, i) { if (c.to === h.rvInc.to) id = 'T' + (i + 2); });
      if (!id && Number(h.v) > 0) {
        var cum = 0, acc = 0;
        var pm2 = paidMap(e);
        e.hist.forEach(function (x, i) { if (i < idx && x && Number(x.v) > 0 && (pm2[i] === 1 || (pm2[i] === undefined && x.st === 'complete'))) cum += Number(x.v); });
        raw.forEach(function (q) { if (!id && cum < acc + q.cap) id = q.id; acc += q.cap; });
        if (!id) id = raw[raw.length - 1].id;
      }
      if (id) return id;
    }
    return X.tr.taskTr(e, {});
  }
  function histEntries(e, before, trId) {   // approved (complete) hist rows before index `before` (and of tranche trId when given) -> [{n, a}]
    var out = [], l = X.shareholders(e), legacy = legacyIdx(e), pm = paidMap(e);
    (e.hist || []).forEach(function (h, idx) {
      if (idx >= before || !isPaid(h, idx, pm)) return;
      if (trId && histTrOf(e, idx) !== trId) return;
      if (h.pays && h.pays.length) h.pays.forEach(function (p, j) { out.push({ n: p.shareholder || l[j % l.length], a: payAmt(p) }); });
      else if (idx === legacy) out.push({ n: l[0], a: h.v });   // 25/11: one item -> the first shareholder, same as its shCell (was Unspecified)
      else mockSpread(e, h.v).forEach(function (x) { out.push(x); });   // no item data on a seeded row: spread 5:3:2 (mock)
    });
    return out;
  }
  function mockSpread(e, amt) {
    var l = X.shareholders(e), w = [5, 3, 2], tw = 0, left = amt, out = [], k;
    for (k = 0; k < l.length; k++) tw += w[k % 3];
    for (k = 0; k < l.length; k++) { var v = k === l.length - 1 ? left : Math.round(amt * w[k % 3] / tw); out.push({ n: l[k], a: v }); left -= v; }
    return out;
  }
  var COLORS = ['#1677FF', '#52C41A', '#FA8C16', '#722ED1', '#13C2C2', '#EB2F96'];
  function holdingCard(e, thisE, toDate, withThis, gap, base, round, eb) {   // eb: amounts are eBRS shareholdings (Capital Details card, 01/12)
    var l = X.shareholders(e), rows = {}, order = [];
    function add(n, k, a) { if (!(a > 0)) return; if (!rows[n]) { rows[n] = { th: 0, td: 0 }; order.push(n); } rows[n][k] += a; }
    (thisE || []).forEach(function (x) { add(x.n, 'th', x.a); });   // this declaration only; to date = approved rows (toDate)
    toDate.forEach(function (x) { add(x.n, 'td', x.a); });
    var names = l.filter(function (n) { return rows[n]; }).concat(order.filter(function (n) { return l.indexOf(n) < 0 && n !== UNSP; })), cap = base > 0 ? base : (e.cap || 1);
    if (rows[UNSP]) names.push(UNSP);
    var sumTh = 0, sumTd = 0, sumPct = 0;
    var data = names.map(function (n, k) { var r = rows[n], pc = r2(r.td / cap * 100); sumTh += r.th; sumTd += r.td; sumPct = r2(sumPct + pc); return { n: n === UNSP ? t('shUnspec') : n, th: r.th, td: r.td, pc: pc, c: n === UNSP ? '#8C8C8C' : COLORS[k % COLORS.length] }; });
    var rest = Math.max(0, r2(100 - sumPct)), pct = function (v) { return v.toFixed(2) + '%'; };
    var bar = '<div class="dec208-bar">' + data.map(function (x) { return '<span style="width:' + x.pc + '%;background:' + x.c + '" title="' + esc(x.n) + ' ' + pct(x.pc) + '"></span>'; }).join('') +
      (eb && !rest ? '' : '<span style="width:' + rest + '%;background:#D9D9D9" title="' + t('shNot') + ' ' + pct(rest) + '"></span>') + '</div>';   // eBRS amounts add up to 100%: no grey part
    var leg = '<div class="dec208-leg">' + data.map(function (x) { return '<span><i style="background:' + x.c + '"></i>' + esc(x.n) + ' · ' + pct(x.pc) + '</span>'; }).join('') +
      (eb && !rest ? '' : '<span><i style="background:#D9D9D9"></i>' + t('shNot') + ' · ' + pct(rest) + '</span>') + '</div>';
    var th = '<tr><th>' + t('shLbl') + '</th>' + (withThis ? '<th class="r">' + t('shThis') + '</th>' : '') + '<th class="r">' + t(eb ? 'shEbrsAmt' : 'shToDate') + '</th><th class="r">' + t(round ? 'shPctRound' : 'shPct') + '</th></tr>';
    var trs = data.map(function (x) { return '<tr><td>' + esc(x.n) + '</td>' + (withThis ? '<td class="r num">' + fmt(x.th) + '</td>' : '') + '<td class="r num">' + fmt(x.td) + '</td><td class="r num">' + pct(x.pc) + '</td></tr>'; }).join('');
    trs += '<tr class="tot"><td>' + t('shTotal') + '</td>' + (withThis ? '<td class="r num">' + fmt(sumTh) + '</td>' : '') + '<td class="r num">' + fmt(sumTd) + '</td><td class="r num">' + pct(sumPct) + '</td></tr>';
    var body = data.length ? bar + leg + '<table class="dec208-tbl"><thead>' + th + '</thead><tbody>' + trs + '</tbody></table>' : '<div class="dec208-empty">' + t('shNone') + '</div>';
    return '<div class="card" data-dec208="holding"' + (gap ? ' style="margin-bottom:16px"' : '') + '><div class="h"><h3>' + t('shCard') + '</h3></div><div class="c" style="padding:16px">' + body + '<div class="dec208-note">' + t(round ? 'shNoteRound' : 'shNote') + '</div></div></div>';
  }
  // DEC-208: shareholder holding card of Capital Details (staff vDetail + Owner page). 01/12 (Black): amounts per shareholder come straight from eBRS
  // (every capital round, paid in full or not), no longer the approved declarations. Mock: e.shEbrs [{n, a}] when seeded, else the registered capital spread 5:3:2.
  X.shHolding = function (e) {
    return holdingCard(e, null, e.shEbrs || mockSpread(e, e.cap || 0), false, true, e.cap, false, true);
  };
  // the holding card under "Capital being paid" of a request / draft: this request per shareholder + approved to date; DEC-237: base = capital of the request's round,
  // approved rows of that round only
  function reqHolding(e, pays, idx) {
    var thisE = uniq(pays).map(function (p, j) { return { n: p.shareholder || shOfIdx(e, j), a: payAmt(p) }; });
    var trId = histTrOf(e, idx), rr = X.tr ? X.tr.calc(e).filter(function (q) { return q.id === trId; })[0] : null;
    return pays.length ? holdingCard(e, thisE, histEntries(e, 1e9, trId), true, false, rr ? rr.cap : e.cap, true) : '';
  }

  /* =================== info notes on the View page =================== */
  // DEC-028: how far the request total (after appraisal) is above the outstanding capital (0 when it fits); the owner tops up capital later
  function overOf(tk) {
    var e = tk.ent, outst = e.cap - e.paid - (X.pendSum(e) - tk.amt);
    return tk.amt > outst ? tk.amt - outst : 0;
  }
  // DEC-213 (19/11): appraised above the declared asset value
  function overInfo(tk) {
    if (!tk || !tk.pays) return null;
    var apr = 0, cnt = 0, over = false;
    tk.pays.forEach(function (p) {
      if (p.type !== 'asset') return;
      var c = payAmt(p), a = p.appraised != null ? Number(p.appraised) || 0 : c;
      apr += a; cnt += c; if (p.appraised != null && a > c) over = true;
    });
    return over ? { apr: apr, cnt: cnt, rem: tk.assetRem != null ? tk.assetRem : cnt, exc: apr - cnt } : null;
  }
  function box213(o) {
    var b = function (n) { return '<b class="num">' + fmt(n) + '</b>'; };
    var txt = esc(t('d213Over')).replace('{apr}', b(o.apr)).replace('{rem}', b(o.rem)).replace('{cnt}', b(o.cnt)).replace('{exc}', b(o.exc));
    return '<div class="ck-alert ck-info" role="status" data-dec213="over"><span class="ck-ic">' + luSvg('info') + '</span><div class="ck-body"><div class="ck-d">' + txt + '</div></div></div>';
  }
  // 17/11 real-sync O4.3: the RequestStatusBanner of a returned / rejected request (cur = the enterprise's current returned request)
  function realBanner(e, row, cur) {
    var rj = row.st === 'rejected', rs = (cur ? L(e.rvRet.reason) : L(row.reason)) || '';
    if (rj && !rs && e.rvRej) rs = L(e.rvRej.reason) || '';
    var staff = S.role !== 'owner' && (cur ? e.rvRet.internal : row.internal);
    return '<div class="rv-banner' + (rj ? '' : ' warn') + '" data-rvstate="' + (rj ? 'rejected' : 'returned') + '"><span class="ni">' + luSvg('triangleAlert') + '</span><div class="nt"><b class="rv-bh1">' +
      t(rj ? 'rvViewRejTitle' : 'rvRetTitle') + '</b>' +
      (rs ? '<div class="rv-bsub"><b>' + t('rvReason') + '</b>' + esc(rs) + '</div>' : '') +
      (staff ? '<div class="rv-bmut">' + t('rvIntNote') + esc(staff) + '</div>' : '') +
      (rj ? '<div class="rv-bsub">' + t('rvViewRejClosed') + '</div>' : '') + '</div></div>';
  }

  /* =================== F8: read-only Draft View (real-sync O3.1-O3.3) =================== */
  // Drafts are private to the side that created them (d.byRole = 'owner' | 'maker'). Edit draft / Delete draft top-right.
  function draftView(tx) {
    var e = X.ent(tx.ent), d = e && (e.rvDrafts || (e.rvDrafts = [])).filter(function (x) { return x.id === tx.draft && x.byRole === (S.ro ? 'maker' : S.role); })[0], back = tx.back || 'detail';   // 25/11 DEC-310: the Super Admin opens the Maker's drafts
    var crumb = (back === 'dash' && S.role === 'maker') || (back === 'saMaker' && S.ro) ? t('cfMDrafts') : (e ? e.name : '');   // opened from the Maker Drafts menu: Back goes there
    if (!d) return shell(t('cfDraftView'), [crumb, back], '<div class="card"><div class="c" style="padding:24px;text-align:center;color:var(--muted)">' + t('cfDraftGone') + '</div></div>');
    var acts = !tx.ro && (S.role === 'owner' || S.role === 'maker') ?   // 25/11 Black: S.tx.ro (Maker Drafts row click) = view only
 '<div style="margin-left:auto;display:flex;gap:8px"><button type="button" class="btn sm ghost danger" data-cfdraftdel="' + e.id + '|' + esc(d.id) + '">' + luSvg('trash2') + t('cfDeleteDraft') + '</button>' +
      '<button type="button" class="btn sm" data-cfdraftgo="' + e.id + '|' + esc(d.id) + '|v">' + luSvg('squarePen') + t('cfEditDraft') + '</button></div>' : '';
    var T = X.tr, multi = !!(T && T.raw(e).length > 1), tr = multi ? T.calc(e).filter(function (r) { return r.id === d.tr; })[0] : null;
    var paid = tr ? tr.paid : e.paid, no = d.payMode === 'partial' ? 1 : (paid > 0 && !(X.incSplit && X.incSplit(e, 0)) ? 2 : 0);
    // O3.3: room = tranche outstanding - other pending in that tranche; single tranche = whole capital - pending
    var room = multi && tr ? Math.max(0, tr.out - T.pend(e, tr.id)) : Math.max(0, e.cap - e.paid - (S.tasks || []).filter(function (x) { return x.ent.id === e.id; }).reduce(function (a, x) { return a + x.amt; }, 0));
    var caseCard = '<div class="card"><div class="h" style="display:flex;align-items:center;gap:12px"><h3>' + t('reqDetail') + '</h3>' + acts + '</div><div class="c"><div class="rv-case-box">' +
      '<div class="rv-case-hero"><div class="rv-case-lbl">' + t('cfDraftAmt') + '</div>' +
      '<div class="rv-case-amt"><span class="num">' + fmt(payTotal(d.pays)) + '</span><span class="rv-case-cur"> LAK</span></div>' + chips(d.pays) + '</div>' +
      '<div class="rv-case-info">' + info(t('rsCSaved'), '<span class="num">' + esc(d.savedAt) + '</span>') +
      info(t('rsCPayType'), no ? t('rsPtInst').replace('{no}', no) : t('rsPtOnce')) +
      (multi ? info(t('rsCTranche'), d.tr ? esc(T.label(e, d.tr)) : '-') : '') +
      info(t('rsCStatus'), X.dbPill('DRAFT')) + info(t('rsCBy'), esc(d.by)) + '</div></div></div></div>';
    var pc = payCard(d.pays, '<div style="margin-top:16px">' + paySummary(d.pays, room) + '</div>');
    return shell(t('rsDraftTitle'), [crumb, back], '<div class="vstack">' + entBrief(e) + caseCard + pc + reqHolding(e, d.pays, tx.idx) + '</div>');
  }

  /* =================== R2/R4: the request View page (one template for every role and status) =================== */
  var _vTxDetailUp = vTxDetail;   // upstream page, only for an S.tx that is no capital row
  // replaces base vTxDetail (shared/capital-common.js 06/11) + wraps from: task-review (DEC-142 viewer stepper), review-2026-11-08-z-capital-flow (row pill F1,
  // asset returned by its firm, DEC-028 note, draft view), zzzzzzzzzzzzzzzzzz-real-sync (O4.1 Edit, O4.3 banner, O3 draft view), dec208-shareholders (holding card),
  // dec213-over-appraisal (note). Built from the normalised request X.reqOf (open task, stored returned submission or hist row).
  vTxDetail = function () {
    var tx = S.tx;
    if (tx && tx.draft) return draftView(tx);
    var e = tx && rvEntOf(tx.ent), h = e && e.hist[tx.idx];
    var row = h && X.payRows(e).filter(function (x) { return x.idx === tx.idx; })[0];
    if (!row) return _vTxDetailUp();
    var q = X.reqOf(e, row), pays = q.pays, side = S.role === 'owner' || S.role === 'maker';
    var tk = row.ref ? taskOf(row.ref) : null;
    var retAsset = side && tk && tk.stage === 'appraisal' && (tk.pays || []).some(function (p) { return p.ret; });   // 09/11: an asset returned by its valuation firm (partial edit)
    var mk = S.role === 'maker' && !S.ro;   // 01/12 DEC-335: the Maker opens every View page from the workspace table (S.tx.ro) and still gets a text "Edit" when the request can be fixed (returned, or an asset returned by its firm); click = claim modal (screens/maker-dashboard.js)
    var ic = luSvg('squarePen');
    var cls = 'btn sm', sty = ' style="margin-left:auto"';   // 08/12 DEC-370: no claim bar for the Maker any more; Edit sits in the Case detail card header like the Owner's (click still opens the claim modal)
    var btns = tx.ro && !mk ? '' : (retAsset && !S.ro ? '<button class="' + cls + '"' + sty + ' data-cfpedit="' + e.id + '|' + esc(tk.ref) + '">' + ic + t('edit') + '</button>' : '') +
      (side && row.st === 'returned' && e.rvRet && (!mk || row.idx === X.curRetIdx(e)) ? '<button class="' + cls + '"' + sty + ' data-rvedit="' + e.id + '">' + ic + t('edit') + '</button>' : '');   // R3 + O4.1: any returned row while a returned submission is stored; 25/11 Black: S.tx.ro (Owner view-only opens) = no Edit; Maker (DEC-335) only on the current returned request
    var caseCard = '<div class="card"><div class="h" style="display:flex;align-items:center;gap:12px"><h3>' + t('reqDetail') + '</h3>' + btns + '</div><div class="c"><div class="rv-case-box">' +
      '<div class="rv-case-hero"><div class="rv-case-lbl">' + t('amtNow') + '</div>' +
      '<div class="rv-case-amt"><span class="num">' + fmt(q.amt) + '</span><span class="rv-case-cur"> LAK</span></div>' + chips(pays) + '</div>' +   // 09/11: no channel chip
      '<div class="rv-case-info">' +
      (q.ref ? info(t('cCapNo'), '<span class="num">' + esc(q.ref) + '</span>') : '') +
      info(t('rvSubmittedOn'), '<span class="num">' + q.date + '</span>') +
      info(t('rvPayType'), '<span title="' + esc(t('rvPt' + q.pt)) + '">' + t('cfPt' + q.pt) + '</span>') +
      info(t('cStatus'), X.rowPill(row, true) || histPill(q.st)) +   // F1: the same status as the Capital row
      info(t('cBy'), esc(q.by)) + '</div></div></div></div>';
    var ov = tk && (tk.pays || []).some(function (p) { return p.appraised != null; }) ? overOf(tk) : 0, o213 = side ? overInfo(tk) : null;
    var pc = payCard(pays);   // 08/11: no totals bar on this page
    var inner = X.reqStepper(e, row) + '<div class="vstack">' +
      (retAsset ? '<div class="rv-banner warn" data-rvstate="assetret"><span class="ni">' + luSvg('triangleAlert') + '</span><div class="nt"><b class="rv-bh1">' + t('cfAssetRetBanner') + '</b></div></div>' : '') +
      ((X.sbfReqBanner && X.sbfReqBanner(e, q.ref)) || (row.st === 'returned' || row.st === 'rejected' ? realBanner(e, row, row.st === 'returned' && !!q.cur) : '')) +   // 21/12 DEC-388: fee rejected = its own banner (reason, no action)   // 21/12 DEC-387: returned submission fee
      entBrief(e) + caseCard +
      (ov > 0 ? '<div class="rv-info">' + luSvg('info') + '<span>' + rvFill(t('cfOverInfo'), { n: '<b class="num">' + fmt(ov) + '</b>' }) + '</span></div>' : '') +   // DEC-028
      (o213 ? box213(o213) : '') + pc + reqHolding(e, pays, tx.idx) +
      X.histCard(e, { ref: q.ref, pays: pays, by: q.by, at: q.date, counter: q.counter, st: q.st, pt: q.pt, tk: tk, h: h }) + '</div>';   // DEC-299: per-request History (collapsed)
    return shell(t('rvReqView') + ' ' + (q.ref ? esc(q.ref) : '<span class="num">' + q.date + '</span>'), [e.name, tx.back || 'detail'], inner);
  };
})();
