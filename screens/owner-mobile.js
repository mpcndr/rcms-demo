/* screens/owner-mobile.js - code of screen owner-mobile (Owner phone preview: My capital + Notifications). Screen states: screens/owner-mobile.states.js.
   23/11 stage B6: vMobile is ONE definition. replaces base vMobile (upstream) + wraps from: zzzzzzzzz-no-capital-2026-11-12.js (an enterprise with no capital yet shows
   "-" + the "No capital yet" chip instead of a NaN% / 0 LAK card and its status pill; was a text replace of the rendered page).
   @patches: vMobile
*/
vMobile = function () {
  var e = ownerEnt(), remain = e.cap - e.paid, pct = Math.round(e.paid / e.cap * 100), nc = !!e.noCap;
  var unpaid = S.invs.filter(function (x) { return x.ent === e.id && x.status === 'PENDING'; })[0];   // build.mjs maps upstream UNPAID -> PENDING
  var nav = function (on) { return '<div class="mnav"><div' + (on === 0 ? ' class="on"' : '') + '><span class="ic">▦</span>' + t('myCap') + '</div>' +
    '<div' + (on === 1 ? ' class="on"' : '') + '><span class="ic">◷</span>' + t('notif') + '</div></div>'; };
  var capCard = nc
    ? '<div class="pcard" style="border-color:var(--m-line);background:var(--m-lite)"><div class="l">' + t('ncProg') + '</div>' +
      '<div class="v num" style="color:var(--muted)">-</div><div style="font-size:10px;color:var(--muted)">' + t('ncChip') + '</div></div>'
    : '<div class="pcard" style="border-color:var(--m-line);background:var(--m-lite)"><div class="l">' + (remain > 0 ? t('bizRemain') : t('bizDone')) + '</div>' +
      '<div class="v num" style="color:var(--' + (remain > 0 ? 'warn' : 'ok') + ')">' + fmt(remain > 0 ? remain : e.cap) + ' LAK</div>' +
      '<div style="font-size:10px;color:var(--muted)">' + t('cPaid') + ' ' + pct + '% · ' + t('cDue') + ' ' + e.due + '</div></div>';
  return '<div class="mstage"><div><div class="phone"><div class="sb"><span class="num">09:41</span><span>▮▮▮ ⌁</span></div>' +
    '<div class="hd"><div class="n">' + t('myEnt') + '</div><div class="c">' + e.name + '</div></div><div class="bd">' + capCard +
    '<div class="mrow"><span>' + t('cStatus') + '</span>' + (nc ? '<span class="pill p-idle">' + t('ncChip') + '</span>' : pill(e.status)) + '</div>' +
    '<div class="mrow"><span>' + t('bizVal') + '</span><span style="color:var(--muted)">-</span></div>' +
    '<div class="mrow" style="border:0"><span>' + t('bizReg') + '</span><span style="color:var(--m)">' + t('bizDl') + '</span></div>' +
    (unpaid ? '<div class="pcard" style="border-color:#F0CBC6;background:var(--badbg);margin-top:12px">' +
      '<div class="l">' + L(unpaid.title) + '</div><div class="v num" style="color:var(--bad)">' + fmt(unpaid.amt) + ' LAK</div>' +
      '<button class="btn" style="width:100%;margin-top:6px;padding:10px" data-payinv="' + unpaid.id + '">' + t('bizPayQR') + '</button></div>'
      : '<div class="pcard" style="margin-top:12px"><div class="l">' + t('noInvoice') + '</div></div>') +
    '</div>' + nav(0) + '</div><div class="plabel">' + t('myCap') + '</div></div>' +
    '<div><div class="phone"><div class="sb"><span class="num">09:41</span><span>▮▮▮ ⌁</span></div>' +
    '<div class="hd"><div class="n">' + t('notif') + '</div><div class="c">' + t('myEnt') + '</div></div><div class="bd">' +
    bizNotifs().map(function (n) { return '<div class="pcard" style="border-left:3px solid ' + n.c + '">' +
      '<div style="font-size:12px;font-weight:600">' + L(n.t) + '</div>' +
      '<div style="font-size:10.5px;color:var(--muted);margin-top:3px;line-height:1.7">' + L(n.s) + '</div></div>'; }).join('') +
    '</div>' + nav(1) + '</div><div class="plabel">' + t('notif') + '</div></div></div>';
};
