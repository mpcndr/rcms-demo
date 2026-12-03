// extra steps: Return / Reject / cancel reject / resubmit / bundle actions
const L=require('./lib.cjs');const P=require('./play.cjs');const sleep=L.sleep;
const typeIn=async(w,sel,v)=>{const el=w.document.querySelector(sel); if(!el) return false; el.value=v; el.dispatchEvent(new w.Event('input',{bubbles:true})); await sleep(5); return true;};
async function openCheckerTask(w,ref){ const {S,d}=P.ctx(w); await P.role(w,'checker'); await P.subtab(w,'queue'); const i=S.tasks.findIndex(t=>t.ref===ref); const row=await P.findRow(w,r=>r.getAttribute('data-task')===String(i)); if(!row) return false; await P.click(w,row); await P.claim(w); return S.view==='task'; }
async function checkerReturn(w,ref){ const {S,d}=P.ctx(w); if(!await openCheckerTask(w,ref)) return {ok:false,msg:'no checker row '+ref};
  await P.click(w,d.querySelector('[data-openback]')); await typeIn(w,'#reasonExtTxt','Slip unclear, please re-upload the bank statement'); await P.click(w,d.querySelector('[data-back]'));
  const x=S.tasks.find(t=>t.ref===ref); return {ok:!x,msg:x?'still task stage '+x.stage:'returned'}; }
async function checkerReject(w,ref){ const {S,d}=P.ctx(w); if(!await openCheckerTask(w,ref)) return {ok:false,msg:'no checker row '+ref};
  await P.click(w,d.querySelector('[data-rvreject]')); await typeIn(w,'#rvRejExtTxt','Transfer came from another company account'); await P.click(w,d.querySelector('[data-rvrejok]'));
  const x=S.tasks.find(t=>t.ref===ref); return {ok:!!x&&!!x.rvRejPending,msg:x?'stage '+x.stage+' RP='+!!x.rvRejPending:'gone'}; }
async function openRejq(w,ref){ const {S,d}=P.ctx(w); await P.role(w,'approver'); await P.subtab(w,'rejq'); const i=S.tasks.findIndex(t=>t.ref===ref); const row=await P.findRow(w,r=>r.getAttribute('data-task')===String(i)); if(!row) return false; await P.click(w,row); await P.claim(w); return S.view==='task'; }
async function approverConfirmReject(w,ref){ const {S,d}=P.ctx(w); if(!await openRejq(w,ref)) return {ok:false,msg:'not in Pending reject'}; await P.click(w,d.querySelector('[data-mxrejconfirm]')); const x=S.tasks.find(t=>t.ref===ref); return {ok:!x,msg:x?'still task':'rejected'}; }
async function approverCancelReject(w,ref){ const {S,d}=P.ctx(w); if(!await openRejq(w,ref)) return {ok:false,msg:'not in Pending reject'}; await P.click(w,d.querySelector('[data-mxrejcancel]')); await typeIn(w,'#mxCancelTxt','Evidence is fine after a second look'); await P.click(w,d.querySelector('[data-mxcancelok]')); const x=S.tasks.find(t=>t.ref===ref); return {ok:!!x&&x.stage==='checker'&&!x.rvRejPending,msg:x?'stage '+x.stage:'gone'}; }
// Owner (or Maker for enterprises the owner account does not hold): open the returned request and resubmit it unchanged
async function resubmit(w,id){ const {S,d,R}=P.ctx(w); const asOwner=await P.owned(w,id);
  const e=P.ENT(w,id); if(!e.rvRet) return {ok:false,msg:'no returned request on the enterprise'}; const ref=e.rvRet.ref;
  // only visible clicks: Maker = Returned menu row -> View -> Edit; Owner = enterprise list row -> capital page -> returned row -> View -> Edit
  if(asOwner){ await P.role(w,'owner'); R.go('dash'); await sleep(10); const lr=await P.findRow(w,r=>r.getAttribute('data-owncap')===id); if(!lr) return {ok:false,msg:'Owner list has no row for '+id};
    await P.click(w,lr); if(S.view!=='tx'){ const rr=d.querySelector('[data-rvretrow]'); if(!rr) return {ok:false,msg:'Owner capital page has no returned row (view '+S.view+')'}; await P.click(w,rr); } }
  else { await P.role(w,'maker'); R.go('dash'); await sleep(10); const lr=await P.findRow(w,r=>(r.getAttribute('data-mkrow')||'').split('|')[0]===id); if(!lr) return {ok:false,msg:'Maker Returned list has no row for '+id};
    await P.click(w,lr); if(S.view!=='tx'||!S.tx||!S.tx.ro) return {ok:false,msg:'Maker: row click did not open the view-only request page'};
    const ed=d.querySelector('[data-rvedit]'); if(!ed) return {ok:false,msg:'Maker: returned request View has no Edit (DEC-335)'};
    await P.click(w,ed); if(!S.modal||S.modal.type!=='mkClaim') return {ok:false,msg:'Maker: Edit did not ask to confirm the claim (DEC-335)'};
    await P.click(w,d.querySelector('[data-mkclaimok]')); if(S.view!=='declare') return {ok:false,msg:'Maker: Start editing did not open the edit form'}; }
  if(S.view!=='declare'){   // Owner path: Edit on the returned request View page (the Maker path above opened the form via Edit + claim modal)
  const ed=d.querySelector('[data-rvedit]'); if(!ed) return {ok:false,msg:'no Edit on the returned request view (view='+S.view+')'};
  await P.click(w,ed); if(S.view!=='declare') return {ok:false,msg:'Edit did not open the form'}; }
  if(!S.form||!S.form.rvResub) return {ok:false,msg:'form is not the resubmit of '+ref};
  await w.__rcmsAutofill.run(); await sleep(20);
  d.querySelectorAll('select[data-pf$="|shareholder"]').forEach(s=>{ if(!s.value){ const o=[...s.options].find(o=>o.value); if(o){ s.value=o.value; s.dispatchEvent(new w.Event('change',{bubbles:true})); } } }); await sleep(5);
  if(S.form&&!(S.form.petition&&S.form.petition.length)) S.form.petition=w.__rcmsRv.petMock();
  for(const el of d.querySelectorAll('[data-oc="email"]')){ if(!el.value){ el.value='owner@example.la'; el.dispatchEvent(new w.Event('input',{bubbles:true})); await sleep(5);} }
  await P.click(w,d.querySelector('#submitDeclare'));
  if(S.view==='declare'){ const ok=[...d.querySelectorAll('#veil button')].find(b=>!b.hasAttribute('data-close')&&!/Cancel/.test(b.textContent)); if(ok) await P.click(w,ok); }
  const x=S.tasks.find(t=>t.ref===ref); return {ok:!!x,msg:x?(asOwner?'':'(Maker) ')+'resubmitted '+ref.slice(-6)+' stage '+x.stage+' amt '+x.amt/1e6:'no task; errs '+L.errBoxes(d).join(' / ')}; }
// owner partial edit after a valuation-firm Return
async function partResubmit(w,id,ref){ const {S,d}=P.ctx(w); const asOwner=await P.owned(w,id); if(!asOwner) await P.makerPage(w,id);
  const row=[...d.querySelectorAll('[data-histrow]')].find(r=>{ const i=+r.getAttribute('data-histrow').split('|')[1]; return (P.ENT(w,id).hist[i]||{}).ref===ref; })||d.querySelector('[data-histrow]');
  if(!row) return {ok:false,msg:'no row'}; await P.click(w,row); const ed=d.querySelector('[data-cfpedit]'); if(!ed) return {ok:false,msg:'no partial Edit button'};
  await P.click(w,ed); await P.claim(w); await w.__rcmsAutofill.run(); await sleep(20); await P.click(w,d.querySelector('#submitDeclare'));
  if(S.view==='declare'){ const ok=[...d.querySelectorAll('#veil button')].find(b=>!b.hasAttribute('data-close')&&!/Cancel/.test(b.textContent)); if(ok) await P.click(w,ok); }
  const js=S.valjobs.filter(j=>j.rvTaskRef===ref); return {ok:!js.some(j=>j.status==='returned'),msg:'jobs '+js.map(j=>j.id+':'+j.status).join(',')+' view '+S.view}; }
async function bundleAct(w,id,ref,kind){ const {S,d}=P.ctx(w); const row=await P.approverQueueRow(w,id); if(!row||!row.hasAttribute('data-apbundle')) return {ok:false,msg:'no bundle row'};
  await P.click(w,row); await P.claim(w); let b=d.querySelector(`[data-apb${kind}="${ref}"]`); if(!b){ const tg=d.querySelector(`[data-apbtoggle="${ref}"]`); if(tg){ await P.click(w,tg); b=d.querySelector(`[data-apb${kind}="${ref}"]`);} } if(!b) return {ok:false,msg:'no '+kind+' button for '+ref};
  await P.click(w,b); await typeIn(w,'#apbReasonTxt','Bank statement does not match the declared amount'); await P.click(w,d.querySelector('[data-apbreasonok]'));
  const x=S.tasks.find(t=>t.ref===ref); const still=await P.approverQueueRow(w,id); const e=P.ENT(w,id); const editable=kind!=='ret'||!!(e.rvRet&&e.rvRet.ref===ref);
  return {ok:!x&&!still&&editable,msg:(x?'task still there':'request out')+(still?'; bundle STILL in queue':'; bundle left queue')+(editable?'':'; NOTHING TO EDIT (e.rvRet not stored) - Owner/Maker can only file a new declaration')}; }
module.exports={checkerReturn,checkerReject,approverConfirmReject,approverCancelReject,resubmit,partResubmit,bundleAct,openCheckerTask};
