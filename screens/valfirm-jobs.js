/* screens/valfirm-jobs.js - code of screen valfirm-jobs (valuation firm: My jobs list + job detail). Screen states: screens/valfirm-jobs.states.js.
   23/11 stage B6: vValJobDetail is ONE definition (replaces the upstream base and its 5 wraps); vValFirm keeps one wrap (firm labels while the list renders).
   The valuer's upload slots ([data-rvvdrop]) and the result handlers stay in the capital-common bind; the declared-documents tiles come from
   window.__rcmsRv.valDeclDocs / thumbGroups / docRows (shared/capital-common.js). The Maker's valuation queue + job modal: screens/maker-valuation-queue.js.
   @vars: VAL_LBL, MASTER, ASSET_FIELDS
   17/12 DEC-373: My Valuation Jobs list without the Network type filter / column (window.__rcmsRv.listOpts.valFirm).
   @patches: vValJobDetail, vValFirm, valDocsErrMsg, vModal, bind
*/
(function () {
  var X = window.__rcmsRv = window.__rcmsRv || {};
  function rvDbNote(text) { return '<div class="dn-note"><span class="dn-tag">DB 08/11</span><span class="dn-txt">' + text + '</span></div>'; }
  // 06/11: one required "Valuation report" row (same rows / cards as the Declare page)
  function rvValDocOpts() { return [{ k: 'valReport', lbl: L(MASTER.doctype[3]), req: 1 }]; }

  /* 17/11 real-sync: the firm sees the BE labels (In progress / Completed / Returned); FJ = mockup status -> status that carries the label */
  var FJ = { doing: 'doing', outapprove: 'doing', wait: 'accepted', accepted: 'accepted', returned: 'returned' };
  var FIRM_LBL = { doing: ['rsFjIn', 'p-warn'], accepted: ['rsFjDone', 'p-ok'], returned: ['rsFjRet', 'p-warn'] };
  function jobLbl(j) { return S.role === 'valfirm' && FJ[j.status] ? FIRM_LBL[FJ[j.status]] : VAL_LBL[j.status]; }
  // list: only 3 filter options, and the jobs carry the normalised status while the list (listCard filter + rows) is built
  function withFirmLabels(fn) {
    var saved = {}, jobs = S.valjobs || [], oldSt = [];
    Object.keys(VAL_LBL).forEach(function (k) { saved[k] = VAL_LBL[k]; delete VAL_LBL[k]; });
    Object.assign(VAL_LBL, FIRM_LBL);
    jobs.forEach(function (j, i) { oldSt[i] = j.status; if (FJ[j.status]) j.status = FJ[j.status]; });
    try { return fn(); } finally {
      jobs.forEach(function (j, i) { j.status = oldSt[i]; });
      Object.keys(VAL_LBL).forEach(function (k) { delete VAL_LBL[k]; });
      Object.assign(VAL_LBL, saved);
    }
  }
  var ASSET_TYPE_LBL = { land: 'landType', building: 'buildingType', car: 'carType', machine: 'machineType' };
  window.__rcmsRv.assetTypeLbl = ASSET_TYPE_LBL;   // 01/12: one map of asset-type label keys, also read by screens/valfirm-dashboard.js
  Object.assign(D.en, { valAssetType: 'Asset type' });
  Object.assign(D.lo, { valAssetType: 'ປະເພດຊັບສິນ' });
  // 25/11 Black DEC-307: Appraise button + confirm modal (the job is reserved for 15 minutes), row click = view only
  var CLAIM_MIN = 15;
  Object.assign(D.en, { valClaimBtn: 'Appraise', valClTitle: 'Start appraising this job?',
    valClMsg: '{item} will be reserved for you for {min} minutes. Other users of your firm will not see it in their lists until you submit, cancel or the time runs out.', valClOk: 'Start appraising' });
  Object.assign(D.lo, { valClaimBtn: 'ປະເມີນ', valClTitle: 'ເລີ່ມປະເມີນວຽກນີ້ບໍ?',
    valClMsg: '{item} ຈະຖືກຈອງໄວ້ໃຫ້ທ່ານ {min} ນາທີ. ຜູ້ໃຊ້ຄົນອື່ນຂອງບໍລິສັດທ່ານຈະບໍ່ເຫັນວຽກນີ້ ຈົນກວ່າທ່ານຈະສົ່ງ, ຍົກເລີກ ຫຼື ໝົດເວລາ.', valClOk: 'ເລີ່ມປະເມີນ' });
  // 17/12 DEC-373 (missed on 11/12): My Valuation Jobs has no Network type filter and no Network type column (only in-network firms get jobs)
  X.listOpts.valFirm = function (o) {
    var row = o.row;
    return Object.assign({}, o, {
      fields: o.fields.filter(function (f) { return f[0] !== 'net'; }),
      heads: o.heads.filter(function (h) { return h[0] !== t('valFirmType'); }),
      row: function (p) { return row(p).replace(/<td><span class="pill (?:p-ok|p-idle)">[^<]*<\/span><\/td>/, ''); }
    });
  };
  var _vValFirm = vValFirm;
  vValFirm = function () { var a = arguments, self = this;
    var html = S.role === 'valfirm' ? withFirmLabels(function () { return _vValFirm.apply(self, a); }) : _vValFirm.apply(this, a);
    return html.split(t('cEnt') + ' / ' + t('valAsset')).join(t('cEnt'))
      .replace(/<th class="r" style="padding-right:16px">([^<]*)<\/th><\/tr>/, function (m, st) {   // 25/11 Black DEC-307: last "Action" column (same look as the Maker table)
        return S.role === 'valfirm' ? '<th class="r">' + st + '</th><th class="r" style="padding-right:16px">' + t('ckColAction') + '</th></tr>' : m; })
      .replace(/<td><span class="co">([^<]*)<small>[\s\S]*?<\/small><\/span><\/td>/g, '<td>$1</td>')   // 23/11 DEC-285: the Enterprise cell is the name only (no "co" block, no asset line)
      // 23/11 DEC-285: an "Asset type" column right after Enterprise (Land / Building / Car / Machinery from the job's type)
      .replace('<th>' + t('cEnt') + '</th>', '<th>' + t('cEnt') + '</th><th>' + t('valAssetType') + '</th>')
      .replace(/(<tr data-valjobfirm="(\d+)">[\s\S]*?<\/td><td>[^<]*<\/td>)/g, function (m, head, i) {
        var j = S.valjobs[+i], k = j && ASSET_TYPE_LBL[j.type];
        return head + '<td>' + (k ? t(k) : '-') + '</td>'; })   // 23/11 DEC-285: column and search field say "Enterprise", not "Enterprise / Asset"
      // 25/11 Black DEC-307: last cell = Appraise button on an In progress job that is ready to appraise (real status 'doing'); other statuses: empty
      .replace(/(<tr data-valjobfirm="(\d+)">[\s\S]*?<td class="r") style="padding-right:16px">(<span class="pill[^>]*>[^<]*<\/span>)<\/td><\/tr>/g, function (m, head, i, pill) {
        if (S.role !== 'valfirm') return m;
        var j = S.valjobs[+i];
        return head + '>' + pill + '</td><td class="r" style="padding-right:16px;white-space:nowrap">' +
          (j && j.status === 'doing' ? '<button class="btn sm" data-valclaim="' + i + '">' + t('valClaimBtn') + '</button>' : '') + '</td></tr>'; })
      .replace(/(<h3>[^<]*<\/h3>)<span class="cnt"[^>]*>[^<]*<\/span>/, S.role === 'valfirm' ? '$1' : '$&');   // 25/11 Black DEC-307: no count badge next to the card title
  };

  valDocsErrMsg = function (f) {
    var miss = rvValDocOpts().filter(function (o) { return o.req && !f.files.some(function (x) { return x.k === o.k; }); });
    return miss.length ? t('errFile') + ' - ' + t('reqLbl') + ': ' + miss.map(function (o) { return o.lbl; }).join(', ') : '';
  };

  /* Job detail page. replaces base vValJobDetail (upstream) + wraps from: review-2026-11-06.js (declared documents as tiles under "Valuation document",
     evidence heading = the valuation-report type, one required upload row; DB note for a job created from a declaration), review-2026-11-08-z-capital-flow.js
     (F6 / DEC-054: Return on every 'doing' job; a returned job shows the reason + a waiting note instead of the evidence card), zzzzzzzz-checker-gate-2026-11-11.js
     ("Est. value (LAK)" header), zzzzzzzzzzzzzzzzzz-real-sync-2026-11-17.js (firm labels). */
  vValJobDetail = function () {
    var j = S.valjobs[S.valI]; if (!j) return vValFirm();
    var e = S.ents.filter(function (x) { return x.id === j.ent; })[0], F = S.valForm;
    var lbl = jobLbl(j), canSubmit = j.status === 'doing' && !S.valRo && S.role === 'valfirm';   // 25/11 Black DEC-307: S.valRo = opened from a row click = view only
    var typeLbl = { land: 'landType', building: 'buildingType', car: 'carType', machine: 'machineType' };
    var col = e && e.collateral ? e.collateral.filter(function (c) { return L(c.label) === L(j.asset); })[0] : null;
    var sl = function (rows) { return '<dl class="sl">' + rows.map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>'; }).join('') + '</dl>'; };
    var num = function (v) { return '<span class="num">' + v + '</span>'; };
    var head = sumCard({ title: t('reqDetail'), badge: rvValPill(lbl), metrics:   // 01/12: frame = upstream sumCard, status pill = rvValPill (core/helpers.js); the 2 text tiles keep their own markup (11/12 DEC-373: no Network type tile, every job is in-network) (14px text value, no .num span)
      '<div class="sm"><div class="k">' + t('cEnt') + '</div><div class="v" style="font-size:14px">' + (e ? e.name : j.ent) + '</div><div class="s num">' + j.ent + '</div></div>' +
      '<div class="sm"><div class="k">' + t('valAsset') + '</div><div class="v" style="font-size:14px">' + L(j.asset) + '</div>' + (j.part ? '<div class="s num">' + valPartLbl(j) + '</div>' : '') + '</div>' +
      metric('', t('valDeclared') + ' (LAK)', fmt(j.amt)) });
    // declared documents: heading "Valuation document" + the files the Owner uploaded for this asset (no matching collateral: from the job's own category, mock)
    var docs = function (c) { return '<h4>' + t('valDocHead') + '</h4>' + X.thumbGroups(X.valDeclDocs(e, c)); };
    var assetCard = '<div class="card"><div class="h"><h3>' + t('valAssetCard') + '</h3></div><div class="c" style="padding-top:0">' +
      (col ? '<div class="rgrid rgrid2">' +
        '<section class="rsec"><h4>' + t('collateral') + '</h4>' + sl([[t('cType'), t(typeLbl[col.type] || 'cType')], [t('cItem'), L(col.label)],
          [t('colDetail'), L(col.detail)], [t('colVal'), num(fmt(col.value) + ' LAK')]]) + '</section>' +
        (col.fields ? '<section class="rsec"><h4>' + t('submittedFields') + '</h4>' + sl((ASSET_FIELDS[col.type] || []).filter(function (af) { return col.fields[af[0]]; })
          .map(function (af) { return [L(af[1]), num(col.fields[af[0]])]; })) + '</section>' : '') + '</div>' +
        '<section class="rsec">' + docs(col) + '</section>'
        : '<section class="rsec" style="margin-top:14px">' + docs({ type: j.type || 'other' }) + '</section>') + '</div></div>';
    var formCard;
    if (canSubmit) {
      formCard = '<div class="card"><div class="h"><h3>' + t('submitJob') + '</h3></div><div class="c">' +
        '<div class="g4" style="grid-template-columns:minmax(0,1fr) minmax(0,2fr);margin-bottom:14px">' +
        '<div class="field"><label for="fjVal">' + t('valPrice') + '</label><input class="num" inputmode="numeric" id="fjVal" value="' + esc(F.val != null ? F.val : fmt(j.amt)) + '">' +
        (F.err ? '<div class="hint err">' + F.err + '</div>' : '') + '</div>' +
        '<div class="field"><label for="fjRemark">' + t('valRemark') + '</label><input id="fjRemark" placeholder="' + esc(t('valRemarkPh')) + '" value="' + esc(F.remark || '') + '"></div></div>' +
        '<div class="field" style="margin:0">' +
        X.docRows(rvValDocOpts(), F.files, function (k) { return 'data-rvvdrop="' + k + '"'; }, function (k, idx) { return 'data-rvvrm="' + k + '|' + idx + '"'; }) +
        (F.docErr ? '<div class="hint err" style="margin-top:12px">' + F.docErr + '</div>' : '') + '</div>' +
        '<div class="pfoot" style="padding-top:24px"><button type="button" class="btn danger" data-cfvalret="' + S.valI + '">' + t('cfValRet') + '</button>' +
        '<button class="btn" style="min-width:240px" data-submitjob="' + S.valI + '">' + t('submitJob') + '</button></div>' +
        '</div></div>';
    } else if (j.status === 'returned') {   // 09/11: returned asset (the Return clears j.files) - the reason + a waiting note
      formCard = '<div class="card"><div class="h"><h3>' + t('valReturned') + '</h3></div><div class="c">' +
        '<div class="rv-cmt">' + esc(L(j.retReason) || '') + '</div><div class="hint" style="margin-top:10px">' + t('cfValWait') + '</div></div></div>';
    } else {
      formCard = '<div class="card"><div class="h"><h3>' + L(MASTER.doctype[3]) + '</h3></div><div class="c">' + (j.files && j.files.length ? docList(j.files) : '<div class="empty doc"><b>' + t('noFiles') + '</b></div>') + '</div></div>';
    }
    var note = j.rvTaskRef ? rvDbNote('งานนี้มาจากคำขอ ' + esc(j.rvTaskRef) + ' (ยื่นเมื่อเลือกทรัพย์สิน) · รายการนี้ = rcms_wf_capital_detail.status APPRAISAL_PENDING → APPRAISAL_COMPLETED เมื่อบริษัทส่งผลประเมิน · คำขอ (rcms_wf_capital.status) ยังเป็น PENDING · ประเมินครบทุกชิ้นแล้วคำขอถึงไปที่ Checker (DEC-004)') : '';
    return shell(j.id, S.role === 'valfirm' ? [t('valPortal'), 'valfirm'] : [t('valTitle'), S.saFrom || 'valQueue'],   // 25/11 DEC-311: from the Valuation Job queue, Back goes to the queue
       '<div class="vstack">' + note + head + assetCard + formCard + '</div>', '', (e ? e.name : j.ent));
  };

  /* F6 (DEC-054): the valuer's Return modal (handlers: [data-cfvalretok] in shared/capital-flow.js bind) */
  var _vModal = vModal;
  vModal = function () {
    var m = S.modal;
    if (m && m.type === 'valClaim') {   // 25/11 Black DEC-307: confirm before the job is reserved
      var ji = m.ji != null ? m.ji : firstDoing(), j = S.valjobs[ji] || {}, e = S.ents.filter(function (x) { return x.id === j.ent; })[0];
      var item = '<b>' + (j.id ? '<span class="num">' + esc(j.id) + '</span> · ' : '') + esc(e ? e.name : (j.ent || '')) + '</b>';
      return '<div class="veil" id="veil"><div class="modal" style="max-width:460px"><h3>' + t('valClTitle') + '</h3>' +
        '<p>' + t('valClMsg').replace('{item}', item).replace('{min}', '<b class="num">' + CLAIM_MIN + '</b>') + '</p>' +
        '<div class="acts"><button class="btn" data-valclaimok="1">' + t('valClOk') + '</button><button class="btn ghost" data-close>' + t('cancel') + '</button></div></div></div>';
    }
    if (m && m.type === 'cfValRet') {
      return '<div class="veil" id="veil"><div class="modal"><h3>' + t('cfValRetTitle') + '</h3>' +
        '<div class="field" style="margin-top:12px;margin-bottom:8px"><label>' + t('reasonExtLbl') + '</label>' +
        '<textarea id="cfValRetTxt" rows="3" placeholder="' + esc(t('cfValRetPh')) + '">' + esc(S.cfValRetTxt || '') + '</textarea></div>' +
        (m.err ? '<div class="hint err">' + m.err + '</div>' : '') +
        '<div class="acts" style="margin-top:14px"><button class="btn danger" data-cfvalretok="1">' + t('confirm') + '</button><button class="btn ghost" data-close>' + t('cancel') + '</button></div></div></div>';
    }
    return _vModal();
  };

  function firstDoing() { var f = -1; S.valjobs.forEach(function (j, i) { if (f < 0 && j.firm === who().n && j.status === 'doing') f = i; }); return f; }
  // 25/11 Black DEC-307: row click = view-only job page; Appraise button -> confirm modal -> job page with the form
  var _bind = bind;
  bind = function () {
    _bind.apply(this, arguments);
    if (S.role !== 'valfirm') return;
    var fresh = function () { return { val: null, files: [], err: '', docErr: '' }; };
    if (S.view === 'valfirm') {
      S.valRo = false;
      document.querySelectorAll('tr[data-valjobfirm]').forEach(function (r) {
        r.style.cursor = 'pointer';
        r.onclick = function () { S.valI = +r.dataset.valjobfirm; S.valRo = true; S.valForm = fresh(); go('valjobdetail'); };
      });
      document.querySelectorAll('[data-valclaim]').forEach(function (b) {
        b.onclick = function (ev) { ev.stopPropagation(); S.modal = { type: 'valClaim', ji: +b.dataset.valclaim }; render(); };
      });
    }
    document.querySelectorAll('[data-valclaimok]').forEach(function (b) {
      b.onclick = function () {
        var m = S.modal, ji = m && m.ji != null ? m.ji : firstDoing();
        S.modal = null; S.valI = ji; S.valRo = false; S.valForm = fresh(); go('valjobdetail');
      };
    });
  };
})();
