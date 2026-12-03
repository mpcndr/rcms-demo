/* screens/external-portal.js - code of screen external-portal (public enterprise list). Screen states: screens/external-portal.states.js.
   23/11 stage B6: vPortal is ONE definition. replaces base vPortal (upstream) + wraps from: zzzzzzzzzzzzzzzz-review-1711-2026-11-17.js (a row opens the enterprise
   page and its button reads "View" instead of the "Download PDF" placeholder; was a text replace of the rendered rows).
   @patches: vPortal
*/
vPortal = function () {
  var card = listCard({ key: 'portal', title: t('entList'), empty: t('noMatch'), all: S.ents,
    fields: [['ent', t('cEnt')], ['reg', t('regNo')], ['prov', t('cProv'), provinceOptions()]],
    vals: function (e) { return { ent: e.name + ' ' + (e.nameEn || ''), reg: e.id, prov: e.prov.lo }; },
    heads: [[t('cEnt')], [t('regNo')], [t('cProv')], [t('cDue')], [t('cStatus'), 1]],
    row: function (e) {
      var eln = /^ELN-/.test(e.id);
      return (eln ? '<tr data-open="' + e.id + '" style="cursor:pointer">' : '<tr>') + '<td style="padding-left:16px"><span class="co">' + e.name + '</span></td><td class="num">' + e.id + '</td>' +
        '<td>' + L(e.prov) + '</td><td class="num">' + e.due + '</td>' +
        '<td class="r" style="padding-right:16px">' + pill(e.status) + (eln ? ' <button class="btn ghost sm" style="margin-left:8px" data-open="' + e.id + '">' + t('pdView') + '</button>'
          : ' <button class="btn ghost sm" style="margin-left:8px" data-soon="' + t('dlPdf') + '">' + luSvg('download') + t('dlPdf') + '</button>') + '</td></tr>';
    } });
  return shell(t('portalTitle'), '', card + '<div class="audit" style="margin-top:12px">' + t('portalNote') + '</div>');
};
