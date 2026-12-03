// queue screens: take the first row of the list the case opens and play that enterprise to the end
const L=require('./lib.cjs');const P=require('./play.cjs');
const IDS=['maker-dash-ret','checker-dash-queue','mx-ck-atap-pending','approver-dash-queue','mx-ap-queue-pending','ap-approve-completes-modal','checker-pen-proofs','mx-viewer-dash'];
(async()=>{ for(const cid of (process.argv.slice(2).length?process.argv.slice(2):IDS)){
  const w=await L.mk(''); await L.open(w,cid); const S=w.__rcms.getS(), d=w.document; let id=null, how='';
  if(!id){ const r=d.querySelector('#frame tr[data-task],#frame tr[data-apbundle],#frame tr[data-open],#frame tr[data-valjob]');
    if(r){ const a=r.getAttribute('data-task'),b=r.getAttribute('data-apbundle'),o=r.getAttribute('data-open');
      id=a!=null?S.tasks[+a].ent.id:b?b.split('|')[0]:o; how='first row '+[...r.attributes].map(x=>x.name+'='+x.value).join(','); } }
  if(!id||!S.ents.find(e=>e.id===id)){ console.log(`\n### ${cid} => static (no enterprise row; role=${S.role} view=${S.view})${w.__errs.length?' ERR '+w.__errs[0]:''}`); w.close(); continue; }
  const log=[]; let ok; try{ ok=await P.autoplay(w,id,log);}catch(err){ log.push(['EXC',{ok:false,msg:err.stack.split('\n').slice(0,2).join(' | ')}]); ok=false; }
  const bad=log.some(l=>!l[1].ok); console.log(`\n### ${cid} (${how} -> ${id}) => ${ok&&!bad?'PASS':'FAIL'}`); log.forEach(l=>console.log('  '+(l[1].ok?'ok  ':'XX  ')+l[0]+' :: '+(l[1].msg||'').slice(0,300))); w.close(); }
 process.exit(0); })();
