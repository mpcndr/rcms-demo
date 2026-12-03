/* shared/lists.js - List helpers used by many lists: listCard (search fields, newest-first sorting), paginate, counts, metric cards.
   23/11 stage B6: listCard is ONE wrap of the upstream renderer (was 5 wraps). What it does for every list: TIN in the search text (DEC-134),
   the INCREASE_PENDING status filter option, newest-first sort per list key (RV_SORT), and a per-list option hook window.__rcmsRv.listOpts[key]
   registered by the screen that owns the list (checker-finance: finPen / finFee). Screen-specific columns and pills are in the screens' own row
   functions (maker-dashboard mkPend, checker-dashboard ckQueue / ckAtAp, approver-dashboard apQueue), not post-processed here.
   @patches: listCard, paginate, metric
*/
(function () {
  var X = window.__rcmsRv = window.__rcmsRv || {};
  X.listOpts = X.listOpts || {};
  // newest-first helpers rvParseDT / rvNum / rvSortBy / rvTaskKey: core/helpers.js (01/12: the local copies are gone)
  function rvRetKey(e) {   // latest return event of an enterprise: [date, hist index]
    var best = [0, -1];
    (e.hist || []).forEach(function (h, i) {
      if (h.st !== 'returned') return;
      var k = [parseD(h.d), i];
      if (k[0] > best[0] || (k[0] === best[0] && k[1] > best[1])) best = k;
    });
    if (best[0] === 0 && e.rvRet) best = [parseD(e.rvRet.at), 0];
    return best;
  }
  function rvInvDue(id) { var iv = S.invs.filter(function (x) { return x.id === id; })[0]; return iv ? iv.due : '25/08/2026'; }   // the hard-coded INV-2026-1181 row of Finance Fees has no invoice: same due as its sibling, so id desc decides
  // listCard key -> [keyFn, undo upstream .reverse()?]. The queues sorted oldest-first by age (DEC-143) use their own keys (ckQueueAge, apQueueAge, apRejQAge) and are not in this table.
  var RV_SORT = {
    mkPend: [rvTaskKey], ckQueue: [function (p) { return rvTaskKey(p[0]); }], ckAtAp: [function (p) { return rvTaskKey(p[0]); }],
    apQueue: [function (p) { return rvTaskKey(p[0]); }],
    mkRet: [rvRetKey],
    apSigned: [function (o) { return [parseD(o.h.d), o.e.hist.indexOf(o.h)]; }, 1],
    portal: [function (e) { return [parseD(lastUpd(e))]; }],
    finRec: [function (x) { return [parseD(x.paidAt), rvNum(x.receipt)]; }],
    finFee: [function (x) { return [parseD(rvInvDue(x[1])), rvNum(x[1])]; }],
    setGl: [function (g) { return [parseD(g.d)]; }],
    setUser: [function (p) { return [p[1]]; }],
    valFirm: [function (p) { return [rvNum(p[0].id)]; }], valQueue: [function (p) { return [rvNum(p[0].id)]; }],
    // most urgent first: the most days overdue, then the soonest due date
    mkDue: [function (e) { return [-parseD(e.due)]; }], apRisk: [function (e) { return [-parseD(e.due)]; }],
    finPen: [function (x) { return [typeof x[2] === 'number' ? x[2] : 0]; }]
  };
  /* replaces the listCard wraps from: review-2026-11-06.js (L1 sort; A7 Finance penalty tab -> screens/checker-finance.js; mkPend appraisal -> screens/maker-dashboard.js),
     zzzzzzzzzzzz-moic-1611-2026-11-16.js (DEC-134 TIN search; DEC-143 queue age + DEC-144 reject queue + DEC-133 Status column -> the dashboards' rows),
     zzz...-d2-play-state-2026-11-20.js (mkPend pills -> screens/maker-dashboard.js; its ownList branch never matched: no enterprise pill is p-rev),
     zzz...-d3-part2-2026-11-20.js (B21 fee dedupe -> screens/checker-finance.js; B17 queue pill -> screens/checker-dashboard.js; INCREASE_PENDING filter option),
     screens/approver-bundle.js (DEC-227 wait pill -> screens/checker-dashboard.js) */
  var _listCard = listCard;
  listCard = function (o) {
    if (o && Array.isArray(o.fields)) {   // d3-part2: a 4-option paid-status filter also offers INCREASE_PENDING
      o = Object.assign({}, o, {
        fields: o.fields.map(function (f) {
          if (f[0] !== 'st' || !Array.isArray(f[2]) || f[2].length !== 4 || f[2][3][0] !== 'OVERDUE') return f;
          return [f[0], f[1], f[2].concat([['INCREASE_PENDING', stName('INCREASE_PENDING')]])].concat(f.slice(3));
        })
      });
    }
    if (o && typeof o.vals === 'function') {   // DEC-134: the search box also finds the TIN
      var v0 = o.vals;
      o = Object.assign({}, o, { vals: function (p) { var v = v0(p); return v && typeof v.reg === 'string' && /^ELN-/.test(v.reg) ? Object.assign({}, v, { reg: v.reg + ' ' + rvTinOf(v.reg) }) : v; } });
    }
    if (o && X.listOpts[o.key]) o = X.listOpts[o.key](o);
    var r = o && RV_SORT[o.key];
    return _listCard(r ? Object.assign({}, o, { all: rvSortBy(r[1] ? o.all.slice().reverse() : o.all, r[0]) }) : o);
  };
  var _paginate = paginate;
  paginate = function (key, list, sig, n0) {   // lists not built by listCard
    if (key === 'ent') list = rvSortBy(list, function (e) { return [parseD(lastUpd(e))]; });
    else if (key === 'apiLog') list = rvSortBy(list, function (l) { return [Number(String(l[0]).replace(/\D/g, ''))]; });
    return _paginate(key, list, sig, n0);
  };
  counts = function () {          // upstream does c[e.status]++ on a fixed object: NaN for statuses it does not list
    var c = { PENDING: 0, PARTIAL: 0, COMPLETED: 0, OVERDUE: 0 };
    S.ents.forEach(function (e) { c[e.status] = (c[e.status] || 0) + 1; });
    return c;
  };
})();

/* 07/11: Approver dashboard 'X / N' cards - denominator at half size (from patches/review-2026-11-07.js) */
var _metric = metric;
metric = function(tone,label,val,sub,delta){
  if(typeof val==='string' && val.indexOf('<')<0){
    var m=/^(.+?) \/ (.+)$/.exec(val);
    if(m) val=m[1]+'<span class="v-of"> / '+m[2]+'</span>';
  }
  return _metric(tone,label,val,sub,delta);
};
