// scripted Return / Reject scenarios, then auto-play to the end
const L=require('./lib.cjs');const P=require('./play.cjs');const T=require('./steps2.cjs');
async function rowsOf(w,id){ const S=w.__rcms.getS(); const asOwner=await P.owned(w,id); if(!asOwner) await P.makerPage(w,id); return [...w.document.querySelectorAll('[data-histrow]')].map(r=>{const i=+r.getAttribute('data-histrow').split('|')[1]; const h=P.ENT(w,id).hist[i]||{}; return (h.ref||'').slice(-6)+':'+(r.children[4]||{}).textContent.trim();}).join(', '); }
const SC=[
 ['approver-dash-queue','ELN-2025-1105','bundle: Approver Return request 2 (DEC-232)',async(w,id,log)=>{ log.push(['Approver bundle Return 001102',await T.bundleAct(w,id,'CAP-202608-001102','ret')]); log.push(['  rows',{ok:true,msg:await rowsOf(w,id)}]); }],
 ['approver-dash-queue','ELN-2025-1105','bundle: Approver Reject request 1 (DEC-232)',async(w,id,log)=>{ log.push(['Approver bundle Reject 001101',await T.bundleAct(w,id,'CAP-202608-001101','rej')]); log.push(['  rows',{ok:true,msg:await rowsOf(w,id)}]); }],
 ['mx-ck-reject-modal','ELN-2025-1002','Checker Reject -> Approver confirm',async(w,id,log)=>{ log.push(['Checker reject 000912',await T.checkerReject(w,'CAP-202608-000912')]); log.push(['  rows',{ok:true,msg:await rowsOf(w,id)}]); log.push(['Approver confirm reject',await T.approverConfirmReject(w,'CAP-202608-000912')]); log.push(['  rows',{ok:true,msg:await rowsOf(w,id)}]); }],
 ['mx-ap-cancel-reject-modal','ELN-2025-1002','Approver cancel reject -> Checker',async(w,id,log)=>{ log.push(['Approver cancel reject',await T.approverCancelReject(w,'CAP-202608-000912')]); log.push(['  rows',{ok:true,msg:await rowsOf(w,id)}]); }],
 ['mx-ap-pending-reject','ELN-2025-1002','Approver confirm reject',async(w,id,log)=>{ log.push(['Approver confirm reject',await T.approverConfirmReject(w,'CAP-202608-000912')]); log.push(['  rows',{ok:true,msg:await rowsOf(w,id)}]); }],
 ['checker-task','ELN-2025-1002','Checker Return -> resubmit',async(w,id,log)=>{ log.push(['Checker return 000912',await T.checkerReturn(w,'CAP-202608-000912')]); log.push(['  rows',{ok:true,msg:await rowsOf(w,id)}]); }],
 ['owner-mycap-overdue-nopay','ELN-2025-1013','split: Checker Return of Declaration 2',async(w,id,log)=>{ log.push(['Checker return 001104',await T.checkerReturn(w,'CAP-202608-001104')]); log.push(['  rows',{ok:true,msg:await rowsOf(w,id)}]); }],
 ['owner-mycap-overdue-nopay','ELN-2025-1013','owner bundle: Checker pass D2 -> Approver Return D2 -> Owner edit',async(w,id,log)=>{ log.push(['Checker pass 001104',await P.checkerPass(w,id,'CAP-202608-001104')]); log.push(['Approver bundle Return 001104',await T.bundleAct(w,id,'CAP-202608-001104','ret')]); log.push(['  rows',{ok:true,msg:await rowsOf(w,id)}]); }],
 ['owner-mycap-overdue-nopay','ELN-2025-1013','owner bundle: Approver Reject D1',async(w,id,log)=>{ log.push(['Checker pass 001104',await P.checkerPass(w,id,'CAP-202608-001104')]); log.push(['Approver bundle Reject 001103',await T.bundleAct(w,id,'CAP-202608-001103','rej')]); log.push(['  rows',{ok:true,msg:await rowsOf(w,id)}]); }],
];
(async()=>{ const pick=process.argv.slice(2).map(Number);
 for(const [k,sc] of SC.entries()){ if(pick.length&&!pick.includes(k)) continue; const [cid,id,name,fn]=sc;
  const w=await L.mk(''); await L.open(w,cid); const log=[];
  try{ await fn(w,id,log); await P.check(w,id).then(e=>{ if(e.length) log.push(['  CHECK after scenario',{ok:false,msg:e.join(' ;; ')}]); }); var ok=await P.autoplay(w,id,log);}catch(err){ log.push(['EXC',{ok:false,msg:err.stack.split('\n').slice(0,3).join(' | ')}]); ok=false; }
  const bad=log.some(l=>!l[1].ok); console.log(`\n### SCEN ${k} ${cid} · ${name} (${id}) => ${ok&&!bad?'PASS':'FAIL'}`); log.forEach(l=>console.log('  '+(l[1].ok?'ok  ':'XX  ')+l[0]+' :: '+(l[1].msg||'').slice(0,500)));
  if(w.__errs.length) console.log('  JSERR',w.__errs.slice(0,2).join(' || ').slice(0,300)); w.close(); }
 process.exit(0);})();
