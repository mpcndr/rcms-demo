/* screens/checker-finance.js - code of screen checker-finance (Finance: fees / penalties / receipts tabs of the upstream vFin). Screen states: screens/checker-finance.states.js.
   23/11 stage B6: the Finance list options live here as window.__rcmsRv.listOpts hooks that listCard (shared/lists.js) applies by list key:
   finPen (A7 penalty tab, from review-2026-11-06.js; the d3-part2 B21 filter of the old hard-coded 1004 row was dead - this list is rebuilt from S.invs) and
   finFee (d3-part2 B21: the hard-coded fee row is a real invoice now, drop the duplicate).
   @patches: vFin
*/
(function () {
  var X = window.__rcmsRv = window.__rcmsRv || {};
  X.listOpts = X.listOpts || {};
  function rvOverDays(e) { var T = X.tr; return T ? T.overDays(e) : Math.max(0, -daysLeft(e.due)); }   // oldest unpaid tranche (10/11 tranches)
  function rvTierLbl(iv) { return iv.tier ? t(iv.tier === 1 ? 'rvTier1' : 'rvTier2') : ''; }

  /* A7: Fin penalty tab - one row per penalty invoice; days late of the invoice's own tranche (10/11) */
  X.listOpts.finPen = function (o) {
    var entName = function (id) { var e = rvEntOf(id); return e ? e.name : id; };
    var range = { '61-120': [61, 120], '121-180': [121, 180], '180+': [181, 1e9] };
    var all = S.invs.filter(function (x) { return x.kind === 'penalty'; }).map(function (x) {
      var e = rvEntOf(x.ent), T = X.tr;
      return [entName(x.ent), x.ent, e ? (T ? T.overOf(e, x.tr) : rvOverDays(e)) : 0, rvTierLbl(x) || '-', x.amt, x.status, T && e ? T.label(e, x.tr) : '-'];
    });
    return Object.assign({}, o, {
      all: all,
      fields: [['ent', t('cEnt')], ['reg', t('regNo')],
        ['days', t('penDays'), [['61-120', t('rvTier1')], ['121-180', t('rvTier2')], ['180+', t('rvLate120')]], null,
          function (x, q) { var r = range[q]; return x[2] >= r[0] && x[2] <= r[1]; }],
        ['st', t('payStatus'), [['paid', t('ivPaid')], ['due', t('ivDue')]]]],
      vals: function (x) { return { ent: x[0], reg: x[1], st: x[5] === 'PAID' ? 'paid' : 'due' }; },
      heads: [[t('cEnt')], [t('regNo')], [t('trCol')], [t('penDays'), 1], [t('rvTierCol')], [t('penaltyAmt') + ' (LAK)', 1], [t('payStatus'), 1]],
      row: function (x) {
        var paid = x[5] === 'PAID';
        return '<tr><td style="padding-left:16px"><span class="co">' + x[0] + '</span></td><td class="num">' + x[1] + '</td>' +
          '<td>' + x[6] + '</td><td class="r num">' + x[2] + '</td><td>' + x[3] + '</td><td class="r num" style="color:var(--' + (paid ? 'ok' : 'bad') + ')">' + fmt(x[4]) + '</td>' +
          '<td class="r" style="padding-right:16px">' + (x[5] === 'WAIVED' || x[5] === 'PROOF_SENT' ? rvInvPill({ status: x[5] }) : '<span class="pill ' + (paid ? 'p-ok' : 'p-bad') + '">' + (paid ? t('ivPaid') : t('ivDue')) + '</span>') + '</td></tr>';
      }
    });
  };
  X.listOpts.finFee = function (o) {
    if (!Array.isArray(o.all)) return o;
    var seen = {};
    return Object.assign({}, o, { all: o.all.filter(function (x) { if (seen[x[1]]) return false; seen[x[1]] = 1; return true; }) });
  };

  /* 08/11 capital-flow: Finance fee / penalty status reads Pending Payment / Paid (stDue / stPaid stay as they are: the valuation-job 'Confirmed' state shares stPaid) */
  var swapTxt = function (h, from, to) { return h.split('>' + from + '<').join('>' + to + '<'); };
  var _vFin = vFin;
  vFin = function () { return swapTxt(swapTxt(_vFin(), t('stDue'), t('cfPendPay')), t('stPaid'), t('cfPaidS')); };
})();
