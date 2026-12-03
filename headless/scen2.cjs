// DEC-246/247 status-flow checks: Pending reject for Owner/Maker, Approver Reject, Return->resubmit routing, reject confirm clears amounts
const L=require('./lib.cjs');const P=require('./play.cjs');const T=require('./steps2.cjs');
const txt=el=>el?el.textContent.replace(/\s+/g,' ').trim():'';
async function ownerPills(w,id){ // pills of the Owner list row, Capital history rows, request detail
  const {S,d,R}=P.ctx(w); const out={};
  await P.role(w,'owner'); R.go('dash'); await L.sleep(10);
  const lr=await P.findRow(w,r=>r.getAttribute('data-owncap')===id); out.list=lr?txt(lr):'(no row)';
  await P.ownerPage(w,id); out.hist=[...d.querySelectorAll('[data-histrow]')].map(r=>txt(r.children[4])).join(',');
  return out;
}
const SC=[
 ['a. Approver Reject (request in Approver queue) -> Rejected, no Pending reject','approver-dash-queue','ELN-2025-1105',async(w,id,log)=>{
   const {S,d}=P.ctx(w); const x0=S.tasks.find(t=>t.stage==='approve'&&!t.rvRejPending&&!t.rvHold); if(!x0){ log.push(['single approve task',{ok:false,msg:'none'}]); return; }
   const ref=x0.ref, eid=x0.ent.id, i=S.tasks.indexOf(x0); await P.role(w,'approver'); await P.subtab(w,'queue');
   const row=await P.findRow(w,r=>r.getAttribute('data-task')===String(i)); if(!row){ log.push(['Approver queue row '+ref,{ok:false,msg:'none'}]); return; }
   await P.click(w,row); await P.claim(w); const rb=d.querySelector('[data-rvreject]'); log.push(['Approver has Reject btn',{ok:!!rb,msg:ref}]); if(!rb) return;
   await P.click(w,rb); const ta=d.querySelector('#rvRejExtTxt'); if(ta){ ta.value='No'; ta.dispatchEvent(new w.Event('input',{bubbles:true})); }
   await P.click(w,d.querySelector('[data-rvrejok]'));
   const x=S.tasks.find(t=>t.ref===ref); log.push(['task closed directly (no rvRejPending)',{ok:!x,msg:x?'stage '+x.stage+' RP='+!!x.rvRejPending:'gone'}]);
   const h=P.ENT(w,eid).hist.filter(h=>h.ref===ref).map(h=>h.st).join(','); log.push(['hist',{ok:/rejected/.test(h)&&!/rejectpending/.test(h),msg:h}]); }],
 ['b. Approver Return -> Returned; Owner Edit & resubmit -> Checker (cash/labour) / Pending Appraisal (assets)','approver-dash-queue','ELN-2025-1105',async(w,id,log)=>{
   const {S,d}=P.ctx(w); const X=w.__rcmsRv;
   for(const kind of ['cash(MOIC asset only)','asset']){
     const x0=S.tasks.find(t=>t.stage==='approve'&&!t.rvRejPending&&(t.pays||[]).length&&(t.pays||[]).some(p=>p.type==='asset')&&!(P.ENT(w,t.ent.id).rvRet)&&!(kind==='asset'&&false));
     if(!x0){ log.push([kind+': candidate task',{ok:false,msg:'none in seed (pays types: '+S.tasks.filter(t=>t.stage==='approve').map(t=>(t.pays||[]).map(p=>p.type+':'+p.firmType).join('+')).slice(0,8).join(' | ')+')'}]); continue; }
     if(kind==='asset') x0.pays.forEach(p=>{ if(p.type==='asset') p.firmType='in'; });   // seed assets are all MOIC: make one an In-network (appraiser) asset
     const ref=x0.ref, eid=x0.ent.id, i=S.tasks.indexOf(x0); await P.role(w,'approver'); await P.subtab(w,'queue');
     const row=await P.findRow(w,r=>r.getAttribute('data-task')===String(i)); if(!row){ log.push([kind+': queue row '+ref,{ok:false,msg:'none'}]); continue; }
     await P.click(w,row); await P.claim(w); const ob=d.querySelector('[data-openback]'); if(!ob){ log.push([kind+': Return btn',{ok:false,msg:'none'}]); continue; }
     await P.click(w,ob); const ta=d.querySelector('#reasonExtTxt'); if(ta){ ta.value='Please fix'; ta.dispatchEvent(new w.Event('input',{bubbles:true})); } await P.click(w,d.querySelector('[data-back]'));
     const e=P.ENT(w,eid); const h=e.hist.filter(h=>h.ref===ref).map(h=>h.st).join(','); log.push([kind+': Approver Return '+ref.slice(-6),{ok:!S.tasks.find(t=>t.ref===ref)&&!!e.rvRet,msg:'hist '+h}]);
     const r=await T.resubmit(w,eid); const x=S.tasks.find(t=>t.ref===ref);
     log.push([kind+': Owner resubmit -> stage',{ok:r.ok&&x&&x.stage===(kind==='asset'?'appraisal':'checker'),msg:r.msg+' ; jobs '+S.valjobs.filter(j=>j.rvTaskRef===ref).map(j=>j.status).join(',')}]);
     if(x&&x.stage==='checker'){ const pill=await ownerPills(w,eid); log.push([kind+': Owner list pill',{ok:true,msg:pill.list.slice(-60)}]); }
   } }],
 ['c. Checker Reject -> Pending reject for Owner/Checker/Approver','mx-ck-reject-modal','ELN-2025-1002',async(w,id,log)=>{
   log.push(['Checker reject',await T.checkerReject(w,'CAP-202608-000912')]);
   const o=await ownerPills(w,id); log.push(['Owner list shows the payment status only, no Pending reject pill (DEC-282)',{ok:o.list!=='(no row)'&&!/Pending reject/.test(o.list),msg:o.list.slice(-40)}]); log.push(['Owner history',{ok:/Pending reject/.test(o.hist),msg:o.hist}]);
   const {S,d,R}=P.ctx(w); await P.ownerPage(w,id); const dr=d.querySelector('[data-histrow]'); 
   const row=[...d.querySelectorAll('[data-histrow]')].find(r=>/Pending reject/.test(txt(r))); if(row){ await P.click(w,row); log.push(['Owner request detail',{ok:/Pending reject/.test(txt(d.querySelector('#frame'))),msg:'view '+S.view}]); }
   await P.role(w,'maker'); await P.makerPage(w,id); log.push(['Maker history',{ok:/Pending reject/.test([...d.querySelectorAll('[data-histrow]')].map(r=>txt(r)).join('|')),msg:''}]);
   await P.role(w,'checker'); S.sel=id; R.go('detail'); await L.sleep(10); log.push(['Checker detail',{ok:/Pending reject/.test(txt(d.querySelector('#frame'))),msg:''}]);
   await P.role(w,'approver'); S.sel=id; R.go('detail'); await L.sleep(10); log.push(['Approver detail',{ok:/Pending reject/.test(txt(d.querySelector('#frame'))),msg:''}]);
   log.push(['Approver cancel',await T.approverCancelReject(w,'CAP-202608-000912')]);
   const x=S.tasks.find(t=>t.ref==='CAP-202608-000912'); const lbl=x?(w.__rcmsRv.apprDone&&w.__rcmsRv.apprDone(x)?'apprdone':'plain'):'gone'; log.push(['back at Checker (Pending Review; asset: Appraised Completed)',{ok:!!x&&x.stage==='checker',msg:lbl}]);
   await P.ownerPage(w,id); log.push(['Owner history after cancel',{ok:true,msg:[...d.querySelectorAll('[data-histrow]')].map(r=>txt(r.children[4])).join(',')}]); }],
 ['d. Approver confirm reject -> Rejected + Owner amounts cleared','mx-ck-reject-modal','ELN-2025-1002',async(w,id,log)=>{
   const {S,d}=P.ctx(w); const e=P.ENT(w,id);
   const sumBefore=await ownerAmts(w,id); log.push(['before',{ok:true,msg:JSON.stringify(sumBefore)}]);
   log.push(['Checker reject',await T.checkerReject(w,'CAP-202608-000912')]);
   log.push(['Approver confirm',await T.approverConfirmReject(w,'CAP-202608-000912')]);
   const a=await ownerAmts(w,id); log.push(['after',{ok:sumBefore.under>0&&a.under===0&&/Rejected/.test(a.hist),msg:JSON.stringify(a)}]); }],
];
async function ownerAmts(w,id){ const {d}=P.ctx(w); await P.owned(w,id); const t=L.txt(d.querySelector('#frame')); const g=re=>{const m=t.match(re);return m?Number(m[1].replace(/[^\d]/g,'')):null;};
  return {under:g(/Under Review\s*([\d,]+) LAK/),hist:[...d.querySelectorAll('[data-histrow]')].map(r=>txt(r.children[4])).join(',')}; }
(async()=>{ const pick=process.argv.slice(2);
 for(const [name,cid,id,fn] of SC){ if(pick.length&&!pick.includes(name.split('.')[0])) continue;
  const w=await L.mk(''); await L.open(w,cid); const log=[];
  try{ await fn(w,id,log); }catch(err){ log.push(['EXC',{ok:false,msg:err.stack.split('\n').slice(0,3).join(' | ')}]); }
  const bad=log.some(l=>!l[1].ok); console.log(`\n### ${name} => ${bad?'FAIL':'PASS'}`); log.forEach(l=>console.log('  '+(l[1].ok?'ok  ':'XX  ')+l[0]+' :: '+(l[1].msg||'').slice(0,300)));
  if(w.__errs.length) console.log('  JSERR',w.__errs.slice(0,2).join(' || ').slice(0,300)); w.close(); }
 process.exit(0);})();
