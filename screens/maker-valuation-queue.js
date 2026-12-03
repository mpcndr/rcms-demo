/* screens/maker-valuation-queue.js - code of screen maker-valuation-queue (the Maker's valuation queue + the valuation-job modal it opens).
   Screen states: screens/maker-valuation-queue.states.js. 23/11 stage B6: vValQueue is ONE definition (replaces the upstream base and the 17/11 wrap);
   the 'valjob' modal is rendered here with the file open / download links in the markup (was upstream output post-processed by rvFileLinks in screens/documents-viewers.js).
   @vars: VAL_LBL
   @patches: vValQueue, vModal, bind
*/
(function () {
  /* replaces base vValQueue (upstream) + wraps from: zzzzzzzzzzzzzzzz-review-1711-2026-11-17.js (DEC-155: tile subtitle "Pending acceptance") */
  vValQueue = function () {
    var counts = { doing: 0, wait: 0, outapprove: 0, accepted: 0 };
    S.valjobs.forEach(function (j) { counts[j.status]++; });
    var LO = lang === 'lo';
    var outJobs = S.valjobs.filter(function (j) { return j.status === 'outapprove'; });
    function entOf(j) { return S.ents.filter(function (y) { return y.id === j.ent; })[0]; }
    var kpis = sumCard({ title: t('wsOverview'),
      metrics: metric('', t('valAll'), fmt(S.valjobs.length), LO ? 'ໃນຄິວປະເມີນ' : 'In the valuation queue') +
        metric('warn', t('valDoing'), fmt(counts.doing), LO ? 'ບໍລິສັດກຳລັງເຮັດ' : 'Firms working on it') +
        metric('', t('valWait'), fmt(counts.wait), LO ? 'ລໍຢືນຢັນຜົນ' : 'Pending acceptance') +
        metric('bad', t('valOut'), fmt(counts.outapprove), LO ? 'ຕ້ອງອະນຸມັດກ່ອນ' : 'Approve the firm first'),
      notes: outJobs.map(function (j) { var ent = entOf(j);
        return { tone: 'warn', text: '<b class="num">' + j.id + '</b> · ' + (ent ? ent.name : j.ent) + ' · ' + j.firm + ' (' + t('outNet').split(' (')[0] + ')',
          act: '<button class="btn sm' + (S.ro ? ' ro-hide' : '') + '" data-valjob="' + S.valjobs.indexOf(j) + '">' + t('valOut') + '</button>' }; }) });
    var firms = []; S.valjobs.forEach(function (j) { if (firms.indexOf(j.firm) < 0) firms.push(j.firm); });
    var card = listCard({ key: 'valQueue', title: t('valTitle'), empty: t('noMatch'), all: S.valjobs.map(function (j, i) { return [j, i]; }),
      fields: [['ref', t('cRef')], ['ent', t('cEnt')], ['reg', t('regNo')], ['firm', t('valFirm'), firms.sort().map(function (f) { return [f, f]; })],
        ['net', t('valFirmType'), [['in', t('inNet')], ['out', t('outNet').split(' (')[0]]]],
        ['st', t('cStatus'), Object.keys(VAL_LBL).map(function (k) { return [k, t(VAL_LBL[k][0])]; })]],
      vals: function (p) { var j = p[0], e = entOf(j);
        return { ref: j.id, ent: (e ? e.name + ' ' + (e.nameEn || '') + ' ' : '') + L(j.asset), reg: j.ent, firm: j.firm, net: j.net, st: j.status }; },
      heads: [[t('cRef')], [t('cEnt')], [t('regNo')], [t('valFirm')], [t('valFirmType')], [t('valDeclared') + ' (LAK)', 1], [t('cStatus'), 1]],
      row: function (p) { var j = p[0], ent = entOf(j), lbl = VAL_LBL[j.status];
        return '<tr data-valjob="' + p[1] + '"><td style="padding-left:16px" class="num">' + j.id + '</td>' +
          '<td>' + (ent ? ent.name : j.ent) + '</td><td class="num">' + j.ent + '</td><td>' + j.firm + '</td>' +
          '<td>' + (j.net === 'in' ? '<span class="pill p-ok">' + t('inNet') + '</span>' : '<span class="pill p-warn">' + t('outNet').split(' (')[0] + '</span>') + '</td>' +
          '<td class="r num">' + fmt(j.amt) + '</td><td class="r" style="padding-right:16px">' + rvValPill(lbl) + '</td></tr>'; },
      foot: '<div class="audit" style="margin:14px 16px 16px">' + t('valRule') + '</div>' });
    return shell(t('valTitle'), '', kpis + card);
  };

  /* 'valjob' modal: replaces the upstream vModal branch + rvFileLinks (08/11 file-open: each file row opens / downloads by file name).
     Accept result / Approve firm buttons are handled in the capital-common bind ([data-acceptjob], [data-approvefirm]). */
  function fileRow(f) {
    var txt = f.lbl ? f.lbl + ': ' + f.name : f, s = String(txt), i = s.lastIndexOf(': '), fn = (i >= 0 ? s.slice(i + 2) : s).replace(/&amp;/g, '&');
    return '<div style="display:flex;align-items:center;gap:9px;padding:9px 11px;border:1px solid var(--line);border-radius:7px;margin-bottom:6px">' +
      '<span style="color:var(--bad)">▤</span><span style="font-size:11.5px;flex:1">' + txt + '</span>' +
      '<span style="font-size:10.5px;color:var(--m);cursor:pointer" data-file="' + esc(fn) + '">' + t(rvIsPdf(fn) || rvIsImg(fn) ? 'openDoc' : 'fileDl') + '</span></div>';
  }
  var _vModal = vModal;
  vModal = function () {
    var m = S.modal;
    if (!m || m.type !== 'valjob') return _vModal.apply(this, arguments);
    var j = S.valjobs[m.i]; if (!j) return '';
    var jEnt = S.ents.filter(function (x) { return x.id === j.ent; })[0], jLbl = VAL_LBL[j.status];
    return '<div class="veil" id="veil"><div class="modal">' +
      '<h3>' + j.id + '</h3><p>' + (jEnt ? jEnt.name : j.ent) + ' · ' + L(j.asset) + '</p>' +
      '<div class="kv">' +
      '<div><span class="k">' + t('valFirm') + '</span><span class="v">' + j.firm + '</span></div>' +
      '<div><span class="k">' + t('valFirmType') + '</span><span class="v">' + (j.net === 'in' ? t('inNet') : t('outNet').split(' (')[0]) + '</span></div>' +
      '<div><span class="k">' + t('valDeclared') + '</span><span class="v num">' + fmt(j.amt) + ' LAK</span></div>' +
      '<div><span class="k">' + t('cStatus') + '</span><span class="v">' + rvValPill(jLbl) + '</span></div></div>' +
      (j.files && j.files.length ? '<div style="margin-top:12px">' + j.files.map(fileRow).join('') + '</div>' : '') +
      '<div class="audit" style="margin-top:12px">' + t('valRule') + '</div>' +
      '<div class="acts" style="margin-top:16px">' +
      (j.status === 'wait' ? '<button class="btn" style="flex:1" data-acceptjob="' + m.i + '">' + t('acceptResult') + '</button>' : '') +
      (j.status === 'outapprove' ? '<button class="btn" style="flex:1" data-approvefirm="' + m.i + '">' + t('approveFirm') + '</button>' : '') +
      '<button class="btn ghost" data-close>' + t('close') + '</button></div></div></div>';
  };
  // 25/11 Black DEC-311: a queue row opens the job page (same page as the valuation firm's row click, view only), not the 'valjob' modal.
  // The summary-card button [data-valjob] (Approve the firm) still opens the modal.
  var _bind = bind;
  bind = function () {
    _bind.apply(this, arguments);
    if (S.view !== 'valQueue') return;
    document.querySelectorAll('tr[data-valjob]').forEach(function (r) {
      r.style.cursor = 'pointer';
      r.onclick = function () { S.valI = +r.dataset.valjob; S.valRo = true; S.valForm = { val: null, files: [], err: '', docErr: '' }; go('valjobdetail'); };
    });
  };
})();
