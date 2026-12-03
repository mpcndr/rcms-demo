// Store audit: does every copy of a capital request agree? Run on the seed and on every picker screen / case.
//   node headless/audit.cjs            -> the seed only (after reset), one line per enterprise (truth table) + findings
//   node headless/audit.cjs all [i/n]  -> every picker screen and case (shard i of n), findings only
//   node headless/audit.cjs <id> ...   -> the given screen / case ids
// What is compared, per enterprise e (S.ents):
//   rows   = X.payRows(e): the Capital & History rows every role sees (folded from the event log e.hist)
//   tasks  = S.tasks of e: the open requests the Checker / Approver queues read
//   e.paid, e.status, X.tr.calc(e) (tranche paid), X.pendSum(e) (Under Review), e.certs, e.rvRet / e.rvRej, S.valjobs
const L=require('./lib.cjs');
const M=v=>(v/1e6)+'M';
function auditEnt(w,e){
  const S=w.__rcms.getS(), X=w.__rcmsRv, out=[];
  const rows=X.payRows(e), tk=S.tasks.filter(t=>t.ent&&t.ent.id===e.id);
  const sum=(a,f)=>a.reduce((n,x)=>n+(Number(f(x))||0),0);
  tk.forEach(t=>{ if(t.ent!==e) out.push(`task ${t.ref} points at a COPY of the enterprise record`); });
  // 1. Completed rows = Paid
  const compl=sum(rows.filter(r=>r.st==='complete'),r=>r.h.v);
  if(compl!==e.paid) out.push(`Completed rows sum ${M(compl)} != paid ${M(e.paid)}`);
  // 2. every open request has ONE open row (same ref, same amount, label of its stage); every open row has a request
  const open=rows.filter(r=>r.st==='pending'||r.st==='approved');
  const used=new Set();
  tk.forEach(t=>{
    const r=open.find(r=>!used.has(r)&&r.ref&&r.ref===t.ref)||open.find(r=>!used.has(r)&&!r.ref&&r.h.v===t.amt);
    if(!r){ out.push(`request ${t.ref} (${t.stage}, ${M(t.amt)}) has no open row in Capital & History`); return; }
    used.add(r);
    if(r.h.v!==t.amt) out.push(`request ${t.ref} amount ${M(t.amt)} != its row ${M(r.h.v)}`);
    const want=t.stage==='approve'&&!t.rvRejPending?'approved':'pending';
    if(r.st!==want) out.push(`request ${t.ref} stage ${t.stage}${t.rvRejPending?' (reject pending)':''} but its row is ${r.st}`);
  });
  open.filter(r=>!used.has(r)).forEach(r=>out.push(`open row ${r.ref||'(no ref)'} ${r.st} ${M(r.h.v)} has no request in S.tasks (no queue shows it)`));
  if(new Set(tk.map(t=>t.ref)).size!==tk.length) out.push('two requests share one ref: '+tk.map(t=>t.ref).join(','));
  // 3. Under Review
  if(X.pendSum){ const p=X.pendSum(e), s=sum(tk,t=>t.amt); if(p!==s) out.push(`Under Review (pendSum) ${M(p)} != requests ${M(s)}`); }
  // 3b. per-type figures of the summary tiles: Confirmed per type sums to Paid and never exceeds the registered amount of the type
  if(X.capBy&&X.paidBy){ const cb=X.capBy(e), pb=X.paidBy(e), ps=pb.cash+pb.asset+pb.labour; if(ps!==e.paid) out.push(`Confirmed per type sums to ${M(ps)} != paid ${M(e.paid)}`);
    ['cash','asset','labour'].forEach(k=>{ if(pb[k]>cb[k]) out.push(`Confirmed ${k} ${M(pb[k])} > registered ${k} ${M(cb[k])}`); });
    if(cb.cash+cb.asset+cb.labour!==e.cap) out.push(`registered per type sums to ${M(cb.cash+cb.asset+cb.labour)} != capital ${M(e.cap)}`); }
  // 4. tranches
  let trs=[]; try{ trs=X.tr.calc(e); }catch(x){ out.push('tr.calc threw '+x.message); }
  if(trs.length){ const tp=sum(trs,r=>r.paid), tc=sum(trs,r=>r.cap);
    if(tp!==e.paid) out.push(`tranche paid sum ${M(tp)} != paid ${M(e.paid)}`);
    if(tc!==e.cap) out.push(`tranche capital sum ${M(tc)} != capital ${M(e.cap)}`); }
  // 5. status
  const st=e.status;
  if(e.paid>e.cap) out.push(`paid ${M(e.paid)} > capital ${M(e.cap)}`);
  if(e.paid>=e.cap&&st!=='COMPLETED') out.push(`fully paid but status ${st}`);
  if(e.paid<e.cap&&st==='COMPLETED') out.push(`status COMPLETED but paid ${M(e.paid)} of ${M(e.cap)}`);
  if(e.paid===0&&st==='PARTIAL') out.push('status PARTIAL but nothing paid');
  if(e.paid>0&&st==='PENDING') out.push(`status PENDING but paid ${M(e.paid)}`);
  // 6. certificates only for fully paid tranches
  (e.certs||[]).forEach(c=>{ const ids=c.tr==='ALL'?(c.ids||trs.map(r=>r.id)):[c.tr];
    ids.forEach(id=>{ const r=trs.find(x=>x.id===id); if(!r) out.push(`certificate ${c.no} names tranche ${id} that does not exist`); else if(r.paid<r.cap) out.push(`certificate ${c.no} covers ${id} but it is paid ${M(r.paid)} of ${M(r.cap)}`); }); });
  // 7. returned / rejected markers
  const rowOf=ref=>rows.filter(r=>r.ref===ref).slice(-1)[0];
  // one row per request: a ref never shows on two rows; a Returned row that is not the stored returned request (nothing to edit) next to an open row of the same amount is a stale copy
  const refs=rows.map(r=>r.ref).filter(Boolean); if(new Set(refs).size!==refs.length) out.push('one request shows as two rows: '+refs.filter((r,i)=>refs.indexOf(r)!==i).join(','));
  rows.filter(r=>r.st==='returned'&&!(e.rvRet&&e.rvRet.ref===r.ref)).forEach(r=>{ if(open.some(o=>o.h.v===r.h.v)) out.push(`Returned row ${r.ref||'(no ref)'} ${M(r.h.v)} stands next to an open row of the same amount (same request shown twice)`); });
  if(e.rvRet){ const r=rowOf(e.rvRet.ref), t=tk.find(t=>t.ref===e.rvRet.ref);
    if(!t&&(!r||r.st!=='returned')) out.push(`e.rvRet ${e.rvRet.ref} but its row is ${r?r.st:'missing'}`); }
  if(e.rvRej){ const r=rowOf(e.rvRej.ref); if(!r||r.st!=='rejected') out.push(`e.rvRej ${e.rvRej.ref} but its row is ${r?r.st:'missing'}`); }
  rows.filter(r=>r.st==='returned').forEach((r,i,a)=>{ if(i===a.length-1&&!e.rvRet&&!tk.length&&rows[rows.length-1]===r) out.push(`last row ${r.ref||''} is Returned but e.rvRet is not stored (nothing to edit)`); });
  // 7b. DEC-259: an unpaid penalty blocks a declaration, so an open request is never dated on or after the day an unpaid penalty invoice was issued
  { const dmy=x=>{ const m=String(x||'').match(/(\d\d)\/(\d\d)\/(\d{4})/); return m?Date.UTC(+m[3],+m[2]-1,+m[1]):0; };
    const unp=(S.invs||[]).filter(iv=>iv.ent===e.id&&iv.kind==='penalty'&&(iv.status==='PENDING'||iv.status==='PROOF_SENT')&&dmy(iv.iss));
    // the day the request was FIRST submitted counts: fixing and resubmitting a returned request is the same request (DEC-093), not a new declaration
    const firstDay=r=>{ const ds=(e.hist||[]).filter(h=>h&&r.ref&&h.ref===r.ref&&h.m&&Number(h.v)>0).map(h=>dmy(h.d)).filter(Boolean); return ds.length?Math.min.apply(null,ds):dmy(r.h.d); };
    open.forEach(r=>{ const late=unp.filter(iv=>firstDay(r)>=dmy(iv.iss)); if(late.length) out.push(`open request ${r.ref||''} dated ${r.h.d} but penalty ${late.map(iv=>iv.id+' (issued '+iv.iss+')').join(', ')} is unpaid (DEC-259: could not have been submitted)`); }); }
  // 8. valuation jobs
  tk.filter(t=>t.stage==='appraisal').forEach(t=>{ const js=(S.valjobs||[]).filter(j=>j.rvTaskRef===t.ref); if(!js.length) out.push(`request ${t.ref} waits for appraisal but has no valuation job`); else if(js.every(j=>j.status==='accepted')) out.push(`request ${t.ref} waits for appraisal but every job is accepted`); });
  return out;
}
function auditStore(w){
  const S=w.__rcms.getS(), out=[];
  (S.ents||[]).forEach(e=>auditEnt(w,e).forEach(m=>out.push(e.id+': '+m)));
  (S.tasks||[]).forEach(t=>{ if(!t.ent||!S.ents.includes(t.ent)) out.push(`task ${t.ref} belongs to an enterprise that is not in S.ents (${t.ent&&t.ent.id})`); });
  (S.valjobs||[]).forEach(j=>{ if(j.rvTaskRef&&!S.tasks.some(t=>t.ref===j.rvTaskRef)&&j.status!=='accepted') out.push(`valuation job ${j.id} (${j.status}) names request ${j.rvTaskRef} that is not open`); });
  return out;
}
function truthRow(w,e){
  const S=w.__rcms.getS(), X=w.__rcmsRv, rows=X.payRows(e), tk=S.tasks.filter(t=>t.ent&&t.ent.id===e.id);
  let trs=[]; try{ trs=X.tr.calc(e); }catch(x){}
  return [e.id,(e.nameEn||e.name||'').slice(0,22),M(e.cap),M(e.paid),e.status,
    'tasks['+tk.map(t=>t.ref.slice(-6)+':'+t.stage+(t.rvRejPending?'(RP)':'')+':'+M(t.amt)).join(' ')+']',
    'rows['+rows.map(r=>(r.ref?r.ref.slice(-6)+':':'')+r.st+':'+M(r.h.v)).join(' ')+']',
    'tr['+trs.map(r=>r.id+' '+M(r.paid)+'/'+M(r.cap)).join(' ')+']',
    'certs['+(e.certs||[]).map(c=>c.tr).join(',')+']',(e.rvRet?'rvRet ':'')+(e.rvRej?'rvRej ':'')].join(' | ');
}
module.exports={auditEnt,auditStore,truthRow};
if(require.main===module)(async()=>{
  const args=process.argv.slice(2);
  if(!args.length){ const w=await L.mk(''); w.__rcms.reset(); const S=w.__rcms.getS();
    console.log('# truth table of the seed (after reset)'); S.ents.forEach(e=>console.log(truthRow(w,e)));
    const f=auditStore(w); console.log('\n# findings: '+f.length); f.forEach(x=>console.log('XX '+x)); process.exit(0); }
  let ids=args, shard=null;
  if(args[0]==='all'){ const w0=await L.mk(''); ids=[...new Set(w0.RCMS_SCREENS.map(s=>s.id).concat(L.allCases(w0).map(c=>c.id)))]; shard=args[1]?args[1].split('/').map(Number):null; w0.close(); }
  let bad=0,n=0;
  for(let i=0;i<ids.length;i++){ if(shard&&i%shard[1]!==shard[0]) continue; const w=await L.mk(''); await L.open(w,ids[i]); n++;
    const f=w.__rcms.getS()?auditStore(w):['no store']; if(f.length){ bad++; console.log('\n### '+ids[i]); f.forEach(x=>console.log('XX '+x)); } w.close(); }
  console.log(`\naudit: ${n} states, ${bad} with findings`); process.exit(0);
})();
