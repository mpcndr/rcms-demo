// D3 play harness: load every capital case, auto-play the natural next steps to the end, check every role after each step.
const L=require('./lib.cjs');
const sleep=L.sleep;
const num=s=>Number(String(s||'').replace(/[^\d]/g,''))||0;
function ctx(w){return {w,d:w.document,R:w.__rcms,S:w.__rcms.getS(),X:w.__rcmsRv};}
const ENT=(w,id)=>w.__rcms.getS().ents.find(e=>e.id===id);
const tasksOf=(w,id)=>w.__rcms.getS().tasks.filter(t=>t.ent&&t.ent.id===id);
async function click(w,el){ if(!el) throw new Error('click: no element'); el.click(); await sleep(15); }
async function role(w,r){ const {R,S}=ctx(w); if(S.role!==r){R.switchRole(r);await sleep(10);} S.modal=null; }
async function subtab(w,tab){ const d=w.document; let el=d.querySelector(`[data-subtab="dash:${tab}"]`); if(!el){ const nx=d.querySelector('[data-navx="dash"],[data-nav="dash"]'); if(nx){nx.click();await sleep(10);} else {w.__rcms.go('dash');await sleep(10);} el=d.querySelector(`[data-subtab="dash:${tab}"]`);} if(!el) throw new Error('no subtab '+tab); await click(w,el); }
// find a row in a paged list (clicks the pager)
async function findRow(w,pred){
  const d=w.document;
  for(let p=0;p<20;p++){ const pg=[...d.querySelectorAll('#frame [data-pg]')]; const prv=pg[0]; if(!prv||prv.disabled) break; prv.click(); await sleep(5); }
  for(let p=0;p<20;p++){
    const r=[...d.querySelectorAll('#frame tr')].find(pred); if(r) return r;
    const pg=[...d.querySelectorAll('#frame [data-pg]')]; const nxt=pg[pg.length-1];
    if(!nxt||nxt.disabled) return null;
    const before=d.querySelector('#frame').innerHTML; nxt.click(); await sleep(10); if(d.querySelector('#frame').innerHTML===before) return null;
  }
  return null;
}
// ---------- steps ----------
async function ownerPage(w,id){ const {R,S}=ctx(w); await role(w,'owner'); S.sel=id; S.modal=null; R.go('mycap'); await sleep(10); }
function tin(id){ return '00'+id.slice(4).replace('-',''); }
async function owned(w,id){ await ownerPage(w,id); const t=w.document.querySelector('#frame'); return !!t&&t.textContent.includes(tin(id))&&w.__rcms.getS().view==='mycap'; }
async function makerPage(w,id){ const {R,S}=ctx(w); await role(w,'maker'); S.sel=id; S.modal=null; R.go('detail'); await sleep(10); }
async function valfirmDo(w,ref){
  const {R,S,d}=ctx(w); const out=[];
  for(let k=0;k<6;k++){
    const js=S.valjobs.filter(j=>j.rvTaskRef===ref&&j.status!=='accepted'); if(!js.length) break;
    const j=js.find(j=>j.firm==='Lao Valuation Co., Ltd.'||j.firm==='Mekong Appraisal'); if(!j) return {ok:false,limit:true,msg:out.join(',')+' LIMIT: job(s) '+js.map(j=>j.id+'@'+j.firm+':'+j.status).join(',')+' belong to a firm with no login'};
    const acct=j.firm==='Mekong Appraisal'?'valfirm2':'valfirm'; if(!(S.role==='valfirm'&&(S.acct||'valfirm')===acct)){ R.switchRole(acct); await sleep(10); }
    R.go('valfirm'); await sleep(10); const i=S.valjobs.indexOf(j);
    const row=await findRow(w,r=>r.getAttribute('data-valjobfirm')===String(i)); if(!row) return {ok:false,msg:'no job row '+j.id+' status '+j.status};
    const cb=d.querySelector('[data-valclaim="'+i+'"]');
    if(cb){ await click(w,cb); const ok=d.querySelector('[data-valclaimok]'); if(ok) await click(w,ok); } else await click(w,row);   // DEC-307: Appraise button + confirm modal (no button = row click, view only)
    const acc=d.querySelector('[data-acceptjob]'); if(acc){ await click(w,acc); }
    if(S.view!=='valjobdetail'){ const r2=await findRow(w,r=>r.getAttribute('data-valjobfirm')===String(i)); if(r2) await click(w,r2); }
    await w.__rcmsAutofill.run(); await sleep(30);
    const sb=d.querySelector('[data-submitjob]'); if(!sb) return {ok:false,msg:'no Submit on job '+j.id+' view='+S.view+' status='+j.status};
    await click(w,sb); if(S.modal){ const ok=[...d.querySelectorAll('#veil button')].find(b=>!b.hasAttribute('data-close')&&!/Cancel/.test(b.textContent)); if(ok) await click(w,ok); }
    out.push(j.id+':'+j.status);
  }
  const x=S.tasks.find(t=>t.ref===ref); return {ok:!!x&&x.stage==='checker',msg:out.join(',')+' -> stage '+(x&&x.stage)};
}
async function ownerDeclare(w,id,kind){
  const {S,X}=ctx(w); const asOwner=await owned(w,id); if(!asOwner) await makerPage(w,id);
  const e=ENT(w,id);
  const n=await L.needBy(w,{btn:asOwner?'[data-selfpay]':'[data-pay]'}); if(!n) return {ok:false,msg:'no Declare button on owner page'};
  if(n.blocked) return {ok:false,msg:'declare blocked (rule BLOCKED)'};
  let amts;
  if(n._d2){ amts={cash:n.cash,asset:n.asset,labour:n.labour}; }
  else if(kind==='full'){ amts={cash:n.cash,asset:n.asset,labour:n.labour}; }
  else { // first declaration: reach the 30% minimum, cash first (never above the eBRS amount per type)
    let left=n._min30||n._min; amts={cash:0,asset:0,labour:0};
    for(const k of ['cash','labour','asset']){ const v=Math.min(left,n[k]); amts[k]=v; left-=v; }
  }
  const r=await L.declare(w,amts,{btn:asOwner?'[data-selfpay]':'[data-pay]',mode:(!n._d2&&kind!=='full')?'partial':undefined});   // 24/11 DEC-287: Pay once is the default
  return {ok:r.ok,msg:(asOwner?'':'(Maker) ')+(r.ok?'':'declare failed: '+r.errs.join(' / '))+(n._tr?' '+n._tr:'')+(n._d2?' D2':' D1')+' amts='+JSON.stringify(amts),amts};
}
// DEC-259 / DEC-327 / DEC-337: an unpaid penalty locks Declare. Each penalty invoice is paid on its own: the Owner (the Maker for an enterprise outside the owner account)
// uploads a proof per invoice, then the Checker approves each proof in the Penalty proofs tab (final, no Approver step).
async function payPenalties(w,id){
  const {S,d,X}=ctx(w); const pens=st=>S.invs.filter(x=>x.ent===id&&x.kind==='penalty'&&x.status===st); const log=[];
  for(let k=0;k<8&&pens('PENDING').length;k++){
    const asOwner=await owned(w,id); if(!asOwner) await makerPage(w,id);
    const iv=pens('PENDING')[0], b=d.querySelector(`[data-pproof="${iv.id}"]`); if(!b) return {ok:false,msg:(asOwner?'Owner':'Maker')+' page has no Upload proof button for '+iv.id};
    await click(w,b); const dr=d.querySelector('[data-ppdrop]'); if(!dr) return {ok:false,msg:'no proof modal for '+iv.id}; await click(w,dr); await click(w,d.querySelector('[data-ppok]'));
    if(iv.status!=='PROOF_SENT') return {ok:false,msg:iv.id+' still '+iv.status+' after the upload'}; log.push(iv.id+' proof');
  }
  for(const iv of pens('PROOF_SENT')){
    await role(w,'checker'); await subtab(w,'penproofs'); const row=await findRow(w,r=>r.getAttribute('data-ppvopen')===iv.id); if(!row) return {ok:false,msg:'Checker Penalty proofs has no row for '+iv.id};
    await click(w,row); for(const sel of ['[data-ppvreview]','[data-ppvclaimok]','[data-ppvdo="approve"]']){ const b=d.querySelector(sel); if(!b) return {ok:false,msg:'no '+sel+' for '+iv.id}; await click(w,b); }
    if(iv.status!=='PAID') return {ok:false,msg:iv.id+' is '+iv.status+' after the Checker approved the proof'}; log.push(iv.id+' paid');
  }
  S.modal=null; return {ok:!X.penLocked(ENT(w,id)),msg:log.join(', ')+(X.penLocked(ENT(w,id))?' STILL LOCKED':'')};
}
// DEC-335/336 (2026-12-01): rows open view-only; Review (Checker/Approver) or Edit (Maker) on the page asks to claim first
async function claim(w){ const {d}=ctx(w); const b=d.querySelector('[data-ckrvstart],[data-apreview]'); if(b) await click(w,b);
  const ok=d.querySelector('[data-ckclaimok],[data-apclaimok],[data-mkclaimok]'); if(ok) await click(w,ok); }
async function checkerPass(w,id,ref){
  const {R,S,d}=ctx(w); await role(w,'checker'); await subtab(w,'queue');
  const x=S.tasks.find(t=>t.ref===ref); const i=S.tasks.indexOf(x);
  const row=await findRow(w,r=>r.getAttribute('data-task')===String(i));
  if(!row) return {ok:false,msg:'Checker queue has no row for '+ref};
  await click(w,row); await claim(w); const b=d.querySelector('[data-fwd]'); if(!b) return {ok:false,msg:'no Approve on Checker task '+ref};
  await click(w,b); const ok2=d.querySelector('[data-ckfwdok]'); if(ok2) await click(w,ok2);   // DEC-262: Approve opens the confirm modal
  return {ok:x.stage==='approve'||!S.tasks.includes(x),msg:'stage='+x.stage};
}
async function approverQueueRow(w,id){
  const {S}=ctx(w); await role(w,'approver'); await subtab(w,'queue');
  return findRow(w,r=>{ const b=r.getAttribute('data-apbundle'); if(b) return b.split('|')[0]===id; const t=r.getAttribute('data-task'); return t!=null&&S.tasks[+t]&&S.tasks[+t].ent.id===id&&r.closest('#frame'); });
}
async function approverApprove(w,id){   // DEC-254: Approve -> certificate preview -> Sign -> OTP -> done modal (request COMPLETED / PARTIAL)
  const {S,d,R}=ctx(w); const row=await approverQueueRow(w,id);
  if(!row) return {ok:false,msg:'no Approver queue row'};
  const paid0=ENT(w,id).paid; const tr0=trRows(w,ENT(w,id)).map(r=>r.paid), c0=(ENT(w,id).certs||[]).length;
  if(row.hasAttribute('data-apbundle')){ await click(w,row); await claim(w); const b=d.querySelector('[data-apbapprove]'); if(!b) return {ok:false,msg:'no Approve all on bundle page'}; await click(w,b); }
  else { await click(w,row); await claim(w); const b=d.querySelector('[data-mxapprove]'); if(!b) return {ok:false,msg:'no Approve on Approver task'}; await click(w,b); }
  const pv=S.modal&&S.modal.type; const st=d.querySelector('[data-mxsignstart]');
  if(pv!=='certPreview'||!st) return {ok:false,msg:'no certificate preview with Sign after Approve; modal='+pv};
  if(!d.querySelector('#veil [data-close]')) return {ok:false,msg:'preview has no Cancel / close button'};
  await click(w,st); if(!(S.modal&&S.modal.type==='mxSignOtp')) return {ok:false,msg:'no OTP modal after Sign; modal='+(S.modal&&S.modal.type)};
  d.querySelectorAll('#veil input').forEach(i=>{i.value='1';i.dispatchEvent(new w.Event('input',{bubbles:true}));}); await sleep(10);
  const ok=d.getElementById('mxDoSign'); if(!ok||ok.disabled) return {ok:false,msg:'OTP confirm missing or disabled'};
  await click(w,ok); const m=S.modal&&S.modal.type; S.modal=null; R.render();
  const tr1=trRows(w,ENT(w,id)); const part=tr1.filter((r,i)=>r.paid!==tr0[i]&&r.paid<r.cap).map(r=>r.id+' '+r.paid/1e6+'/'+r.cap/1e6);
  const full=tr1.some((r,i)=>r.paid!==tr0[i]&&r.paid>=r.cap), c1=(ENT(w,id).certs||[]).length;
  return {ok:ENT(w,id).paid>paid0&&!part.length&&m==='done'&&(!full||c1>c0),msg:'paid '+paid0/1e6+'->'+ENT(w,id).paid/1e6+' modal='+m+' certs '+c0+'->'+c1+(part.length?' APPROVED A PART OF A TRANCHE (DEC-227): '+part.join(','):'')};
}
// ---------- checks ----------
function trRows(w,e){ try{return w.__rcmsRv.tr.calc(e);}catch(x){return [];} }
function awaiting(w,e){ const X=w.__rcmsRv; return X.sigAwait?X.sigAwait(e):null; }
async function check(w,id){
  const {S,d,X,R}=ctx(w), e=ENT(w,id), out=[]; const tk=tasksOf(w,id).filter(t=>!['apHold','apBundled'].includes(t.stage));
  const review=tk.reduce((a,t)=>a+t.amt,0);
  // owner page
  if(await owned(w,id)){
    const t=L.txt(d.querySelector('#frame'));
    const g=re=>{const m=t.match(re);return m?num(m[1]):null;};
    const c=g(/Confirmed\s*([\d,]+) LAK/), u=g(/Under Review\s*([\d,]+) LAK/), o=g(/Outstanding\s*([\d,]+) LAK/);   // 23/11 DEC-250 hero tiles
    if(c!==e.paid) out.push(`owner Confirmed ${c} != paid ${e.paid}`);
    if(u!==review) out.push(`owner UnderReview ${u} != tasks ${review}`);
    if(o!==e.cap-e.paid) out.push(`owner Outstanding ${o} != ${e.cap-e.paid}`);
    const rows=[...d.querySelectorAll('[data-histrow]')].map(r=>({amt:num(r.children[3]&&r.children[3].textContent),st:(r.children[4]&&r.children[4].textContent.trim())||''}));
    // every open task has a row of its amount with the right label
    tk.forEach(x=>{ const want=x.rvRejPending?/Pending/:x.stage==='approve'?/Approved/:/Pending|Apprais/; if(!rows.some(r=>r.amt===x.amt&&want.test(r.st))) out.push(`owner row for ${x.ref.slice(-6)} ${x.amt/1e6}M (${x.stage}) missing/wrong label; rows=${rows.map(r=>r.amt/1e6+':'+r.st).join(',')}`); });
    const openRows=rows.filter(r=>/Pending|Approved|Apprais/.test(r.st)).length; if(openRows>tk.length) out.push(`owner has ${openRows} open rows but ${tk.length} tasks: ${rows.map(r=>r.amt/1e6+':'+r.st).join(',')}`);
    const compl=rows.filter(r=>/^Completed/.test(r.st)).reduce((a,r)=>a+r.amt,0); if(compl!==e.paid) out.push(`owner Completed rows sum ${compl/1e6} != paid ${e.paid/1e6}`);
    // DEC-290: the Capital certificates card is gone; the read-only Capital tranches card lists Capital / Paid / Outstanding per tranche
    const tc=d.querySelector('#frame .rv-trcard');
    if(tc){ const trs=trRows(w,e), cr=[...tc.querySelectorAll('[data-rvtr]')].map(r=>({id:r.getAttribute('data-rvtr'),n:[...r.querySelectorAll('.rv-trpm b')].map(b=>num(b.textContent))}));
      trs.forEach(r=>{ const c=cr.find(x=>x.id===r.id); if(!c){ out.push('tranche card has no row for '+r.id); return; } if(c.n[0]!==r.cap||c.n[1]!==r.paid||c.n[2]!==r.cap-r.paid) out.push(`tranche card ${r.id} shows ${c.n.join('/')} but tranche is cap ${r.cap} paid ${r.paid}`); });
      const ts=trs.reduce((a,r)=>a+r.paid,0); if(ts!==e.paid) out.push(`tranche card paid sum ${ts} != paid ${e.paid}`); }
    else out.push('owner page has no Capital tranches card');
  }
  require('./audit.cjs').auditEnt(w,e).forEach(m=>out.push('store: '+m));
  out.push.apply(out, await require('./badges.cjs').badges(w));
  // checker queue: every checker-stage task listed; staff detail numbers
  await role(w,'checker'); S.sel=id; R.go('detail'); await sleep(5);
  { const t=L.txt(d.querySelector('#frame')); const m=t.match(/Confirmed\s*([\d,]+) LAK/); if(!m) out.push('checker detail has no Confirmed tile'); else if(num(m[1])!==e.paid) out.push(`checker detail Confirmed ${num(m[1])} != ${e.paid}`);
    const u=t.match(/Under Review\s*([\d,]+) LAK/); if(!u) out.push('checker detail has no Under Review tile'); else if(num(u[1])!==review) out.push(`checker detail UnderReview ${num(u[1])} != ${review}`);
    const hr=[...d.querySelectorAll('[data-histrow]')].length, pr=X.payRows(e).length; if(!d.querySelector('#rv-hist')) out.push('checker detail has no Capital & History card'); else if(hr!==Math.min(pr,hr||pr)&&hr===0&&pr>0) out.push(`checker detail shows no history rows but the enterprise has ${pr}`); }
  // search enterprises status
  R.go('ent'); await sleep(5);
  { const row=await findRow(w,r=>r.getAttribute('data-open')===id);
    if(row){ const c=[...row.children].map(x=>x.textContent.trim()); const hd=[...row.closest('table').querySelectorAll('thead th')].map(x=>x.textContent.trim()), col=n=>c[hd.indexOf(n)];
      const paid=num(col('Paid')), outst=num(col('Outstanding')); const st=col('Status');   // columns by header name (the table lost a column in late November)
      if(st===undefined) out.push('search table has no Status column: '+hd.join('|'));
      if(paid!==e.paid) out.push(`search Paid ${paid} != ${e.paid}`); if(outst!==e.cap-e.paid) out.push(`search Outstanding ${outst} != ${e.cap-e.paid}`);
      check.lastSearch=st+'/'+e.status; const want={PENDING:/Pending/,PARTIAL:/Partial/,COMPLETED:/Complet|Fully/,OVERDUE:/Overdue/,INCREASE_PENDING:/Increase|Pending/}[e.status];
      if(want&&!want.test(st)) out.push(`search status "${st}" vs e.status ${e.status}`);
      if(e.paid>=e.cap&&e.status!=='COMPLETED') out.push(`fully paid but e.status ${e.status}`);
    } else check.lastSearch='(not listed)'; }
  return out;
}
function ownsEnt(w,id){ const S=w.__rcms.getS(); const r=S.role; S.role='owner'; let ok=false; try{ ok=!!w.eval('typeof OWNER_ENTS')}catch(x){} S.role=r; return true; }
// ---------- auto-play ----------
async function autoplay(w,id,log,opt){
  opt=opt||{}; const {S}=ctx(w);
  for(let step=0;step<24;step++){
    const e=ENT(w,id), tk=tasksOf(w,id);
    // 1. Checker-stage requests
    const ck=tk.find(t=>t.stage==='checker'&&!t.rvRejPending);
    if(ck){ const r=await checkerPass(w,id,ck.ref); log.push(['Checker pass '+ck.ref.slice(-6),r]); if(!r.ok) return false; await post(w,id,log); continue; }
    const ap=tk.find(t=>t.stage==='appraisal');
    if(ap&&S.valjobs.some(j=>j.rvTaskRef===ap.ref&&j.status==='returned')){ const r=await require('./steps2.cjs').partResubmit(w,id,ap.ref); log.push(['Owner partial edit (firm Return) '+ap.ref.slice(-6),r]); if(!r.ok) return false; await post(w,id,log); continue; }
    if(ap){ const r=await valfirmDo(w,ap.ref); log.push(['Valuation firm submit '+ap.ref.slice(-6),r]); if(!r.ok) return r.limit?'LIMIT':false; await post(w,id,log); continue; }
    if(tk.some(t=>t.rvRejPending)){ log.push(['stop: pending reject',{ok:true,msg:''}]); return true; }
    // 2. Approver queue
    const row=tk.some(t=>t.stage==='approve')?await approverQueueRow(w,id):null;
    if(row){ const r=await approverApprove(w,id); log.push(['Approver approve',r]); if(!r.ok) return false; await post(w,id,log); continue; }
    // 3. declare what is left (tranche by tranche)
    if(e.rvRet&&!tk.some(t=>t.ref===e.rvRet.ref)&&!opt.noResub){ const rref=e.rvRet.ref; const r=await require('./steps2.cjs').resubmit(w,id); log.push(['Resubmit returned '+rref.slice(-6),r]); if(!r.ok) return false; await post(w,id,log); continue; }
    if(w.__rcmsRv.penLocked(e)&&e.paid<e.cap){ const r=await payPenalties(w,id); log.push(['Pay penalties (DEC-259)',r]); if(!r.ok) return false; await post(w,id,log); continue; }
    const trs=trRows(w,e), open=trs.filter(r=>r.paid<r.cap);
    const pendTot=tk.reduce((a,t)=>a+t.amt,0);
    if(e.paid+pendTot<e.cap){
      const n0=tk.length;
      const r=await ownerDeclare(w,id,opt.full?'full':'first'); log.push(['Owner declare',r]); if(!r.ok) return false; if(tasksOf(w,id).length===n0){ log.push(['declare made no task',{ok:false,msg:''}]); return false;} await post(w,id,log); continue;
    }
    if(tk.length){ log.push(['stuck: tasks waiting but not in Approver queue: '+tk.map(t=>t.ref.slice(-6)+':'+t.stage+':'+t.amt/1e6).join(','),{ok:false,msg:'held? trs='+trs.map(r=>r.id+' '+r.paid/1e6+'/'+r.cap/1e6).join(',')}]); return false; }
    // 4. done: Approve signs in the same step (DEC-254), so a fully paid enterprise is finished
    if(e.paid>=e.cap){ const pt=perType(w,e); log.push(['done: signed',{ok:pt.ok,msg:pt.msg}]); return pt.ok; }
    log.push(['stuck: nothing to do',{ok:false,msg:'paid '+e.paid/1e6+' cap '+e.cap/1e6}]); return false;
  }
  log.push(['too many steps',{ok:false,msg:''}]); return false;
}
// paid per type over all Completed rows vs the eBRS amount per type (capBy) - only for a fully paid enterprise
function perType(w,e){ const X=w.__rcmsRv, cb=X.capBy(e), o={cash:0,asset:0,labour:0}; let unk=0;
  const n=v=>Number(String(v||'').replace(/[^\d]/g,''))||0, pa=p=>p.type==='cash'?n(p.amt):p.type==='labour'?n((p.lb||{}).value):(n(p.appraised)||n(Object.values(p.vals||{}).find(v=>/\d{3}/.test(String(v)))));
  X.payRows(e).filter(r=>r.st==='complete').forEach(r=>{ const h=r.h; if(h.pays&&h.pays.length) h.pays.forEach(p=>o[p.type]+=Math.min(pa(p),h.v)); else { const ms=String(h.m||'').split(','); if(ms.length===1&&o[ms[0]]!=null) o[ms[0]]+=h.v; else unk+=h.v; } });
  const bad=['cash','asset','labour'].filter(k=>o[k]>cb[k]);
  return {ok:!bad.length, msg:'per type paid '+['cash','asset','labour'].map(k=>k+' '+o[k]/1e6+'/'+cb[k]/1e6).join(', ')+(unk?' unknown '+unk/1e6:'')+(bad.length?' OVER eBRS: '+bad.join(','):'')}; }
async function post(w,id,log){ const errs=await check(w,id); if(errs.length) log.push(['  CHECK',{ok:false,msg:errs.join(' ;; ')}]); else log[log.length-1][1].msg+=' [checks ok; search='+check.lastSearch+']'; }
module.exports={payPenalties,owned,valfirmDo,makerPage,ctx,ENT,tasksOf,ownerPage,ownerDeclare,checkerPass,approverApprove,approverQueueRow,check,autoplay,role,subtab,findRow,click,claim};
if(require.main===module)(async()=>{
  const w=await L.mk(''); const ids=process.argv.slice(2);
  const cs=L.allCases(w);
  for(const id of ids){
    const c=cs.find(x=>x.id===id)||{id};
    await L.open(w,id); const S=w.__rcms.getS();
    const eid=c.ent||(S.view==='task'&&S.tasks[S.taskI]&&S.tasks[S.taskI].ent.id)||S.sel;
    const log=[]; const pre=await check(w,eid); if(pre.length) log.push(['initial CHECK',{ok:false,msg:pre.join(' ;; ')}]);
    let ok; try{ ok=await autoplay(w,eid,log);}catch(err){ log.push(['EXC',{ok:false,msg:err.stack.split('\n').slice(0,3).join(' | ')}]); ok=false; }
    console.log(`\n### ${id} (${eid}) => ${ok?'PASS':'FAIL'}`); log.forEach(l=>console.log('  '+(l[1].ok?'ok  ':'XX  ')+l[0]+' :: '+(l[1].msg||'')));
    if(w.__errs.length) console.log('  JSERR',w.__errs.slice(0,2).join(' || '));
  }
  process.exit(0);
})();
