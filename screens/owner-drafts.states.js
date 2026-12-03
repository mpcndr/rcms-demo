// Screen states of "owner-drafts" for the screen index (picker). Loaded by build.mjs inside the screens.js closure: helpers and R() come from screens/_lib.js;
// the picker order is screens/_order.json (not the order of this file). Each R(...) call keeps its original comments.
  R('owner-mycap-drafts', G.owner, 'ใหม่ 08/11 · Owner · แท็บ Capital มีแถว DRAFT 1 ฉบับ (วิสาหกิจละ 1 draft · คลิกแถว → หน้า Draft view) · ไม่นับในตัวเลข', 'owner', 'mycap', function (S, api) { draftNow(S, api, E1001, 1); });
  R('modal-draft-delete', G.owner, 'ใหม่ 08/11 · Modal ยืนยันลบ draft', 'owner', 'mycap', function (S, api) {
    draftNow(S, api, E1001, 1); S.modal = { type: 'cfDelDraft', ent: E1001, id: ent(S, E1001).rvDrafts[0].id };
  });
  R('owner-draft-view', G.owner, 'ใหม่ 08/11 · Owner · หน้า Draft view (อ่านอย่างเดียว · ปุ่ม Delete draft + Edit draft มุมขวาบนของการ์ด)', 'owner', 'tx', function (S, api) {
    draftNow(S, api, E1001, 1); S.tx = { ent: E1001, draft: ent(S, E1001).rvDrafts[0].id, back: 'mycap' }; S.view = 'tx';
  });
  R('modal-draft-inprogress', G.owner, 'ใหม่ 08/11 · Modal เตือนตอน Submit draft ขณะมีคำขออื่นอยู่ระหว่างดำเนินการ (Submit anyway)', 'owner', 'declare', function (S, api) {
    draftNow(S, api, E1001, 1);
    var e = ent(S, E1001), d = e.rvDrafts[0];
    S.tasks.push(taskRow({ ref: 'CAP-202608-000900', ptype: 'INSTALLMENT', ent: e, amt: 50000000, mode: 'cash', ch: 'online', by: e.rep, at: '09:00', stage: 'checker', files: [], trail: [] }));   // 01/12 D4: + its Capital & History row
    S.form = { payMode: d.payMode, pays: JSON.parse(JSON.stringify(d.pays)), err: '', rvDraftId: d.id, rvDraftMode: d.payMode }; S.view = 'declare'; api.render();
    if (S.form) S.form.petition = window.__rcmsRv.petMock();   // 10/11: the petition form is required at Submit
    var b = document.getElementById('submitDeclare'); if (b && b.onclick) b.onclick();
  });
