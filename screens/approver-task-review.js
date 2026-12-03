/* screens/approver-task-review.js - Approver-only parts of the review page (vTask itself is ONE definition in shared/task-review.js and calls window.__rcmsRv.apTask).
   Screen states: screens/approver-task-review.states.js. Also seen by the read-only Super Admin viewer (S.role 'approver' + S.ro, DEC-141): no buttons.
   - DEC-145 / DEC-178: a request the Checker asked to reject (tk.rvRejPending) shows the Checker's reason at the top of the page (red error style); its decide card is
     Cancel + Approve only (DEC-133).
   - DEC-254 (24/11): every other request at the Approver stage: Return / Reject / Approve (no comment field). Approve opens the certificate preview -> Sign -> OTP -> done modal
     (Approve and Sign are one step; the handler is in shared/approver-signing.js). No banner above the buttons any more.
   Moved here from shared/task-review.js on 23/11 (stage B3). */
(function () {
  'use strict';
  var X = window.__rcmsRv = window.__rcmsRv || {};
  function act(cls, attr, label, extra) { return '<div class="rv-act"><button class="btn ' + cls + '" ' + attr + '="1"' + (extra || '') + '>' + label + '</button></div>'; }
  function card(inner) { return '<div class="card decide rv-dec rv-dec-ap mx-dec"><div class="c"><div class="rv-acts">' + inner + '</div></div></div>'; }

  X.apTask = {
    // DEC-145: the Checker's reject reason, top of the page content (provisional position, open question 8); DEC-178 (17/11): red error style
    rejBanner: function (tk) {
      var p = tk.rvRejPending;
      return '<div class="rv-banner mx-rjr" data-rvstate="rejpending"><span class="ni">' + luSvg('triangleAlert') + '</span><div class="nt"><b class="rv-bh1">' + t('mxRjrHead') +
        '<span class="mx-rjr-tag" title="' + esc(t('mxRjrTagTip')) + '">' + t('mxRjrTag') + '</span></b>' +
        '<div class="rv-bmut">' + esc(p.by) + ' · <span class="num">' + esc(p.at || '') + '</span></div>' +
        '<div class="rv-bsub"><b>' + t('reasonExtLbl') + ':</b> ' + esc(p.ext) + '</div>' +
        (p.int ? '<div class="rv-bsub"><b>' + t('reasonIntLbl') + ':</b> ' + esc(p.int) + '</div>' : '') + '</div></div>';
    },
    // 01/12: the claim bar of the view-only page (Pending approval / Pending reject), same helper and look as the other three pages
    claimBar: function (tk) {
      return S.apView && !S.ro && S.role === 'approver' && tk.stage === 'approve' ? X.claimBar(tk.rvRejPending ? 'cbApRej' : 'cbApPend', '<button class="btn" data-apreview="task|' + S.taskI + '">' + t('apReviewBtn') + '</button>') : '';
    },
    // decide card of a request at stage 'approve' (pending reject: any role; otherwise the Approver)
    decide: function (tk) {   // 25/11 DEC-309: S.apView (row click on the Approval workspace) = view only: just the Review button (DEC-336); S.ro (Super Admin) gets nothing
      var rev = '';   // DEC-336: view only (row click) -> claim bar (X.apTask.claimBar, first element of the page) with the text button Review -> claim modal -> decide actions
      if (tk.rvRejPending) {   // DEC-133 / DEC-145: Cancel + Approve (confirm the reject) only; nobody else gets buttons
        return S.role === 'approver' && !S.ro && !S.apView ? card(act('rv-ret', 'data-mxrejcancel', t('cancel'), ' title="' + esc(t('mxCancelRejTip')) + '"') + act('', 'data-mxrejconfirm', t('mxConfirmRej'), ' title="' + esc(t('mxApproveRejTip')) + '"')) : rev;
      }
      return S.ro ? '' : S.apView ? rev : card(act('rv-ret', 'data-openback', t('sendBack')) + act('danger', 'data-rvreject', t('rvRejectBtn')) + act('', 'data-mxapprove', t('rvActApprove')));   // DEC-254: Approve = preview + Sign + OTP in one step
    }
  };
})();
