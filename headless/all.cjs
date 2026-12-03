// node all.cjs [i/n] [case ids]   env FULL=1: every new declaration pays the whole remaining amount at once (ONETIME)
const L=require('./lib.cjs');const P=require('./play.cjs');
(async()=>{
 const w0=await L.mk(''); const cs=L.allCases(w0); const args=process.argv.slice(2); const shard=args[0]&&args[0].includes('/')?args.shift().split('/').map(Number):null; const only=args;
 const seen=new Set();
 for(const c of cs){
  if(only.length&&!only.includes(c.id)) continue; const ci=cs.indexOf(c); if(shard&&ci%shard[1]!==shard[0]) continue;
  const key=c.id; if(seen.has(key)) continue; seen.add(key);
  const w=await L.mk(''); await L.open(w,c.id); const S=w.__rcms.getS();
  const eid=c.ent||(S.view==='task'&&S.tasks[S.taskI]&&S.tasks[S.taskI].ent.id)||(S.ents.find(e=>e.id===S.sel)?S.sel:null);
  const openErr=w.__errs.slice();
  if(!eid||!S.ents.find(e=>e.id===eid)){ console.log(`\n### ${c.id} [${c.grp.slice(0,14)}] static => ${openErr.length?'FAIL '+openErr[0].slice(0,200):'static OK'} (role=${S.role} view=${S.view})`); w.close(); continue; }
  const log=[]; const pre=await P.check(w,eid); if(pre.length) log.push(['initial CHECK',{ok:false,msg:pre.join(' ;; ')}]);
  let ok; try{ ok=await P.autoplay(w,eid,log,process.env.FULL?{full:true}:undefined);}catch(err){ log.push(['EXC',{ok:false,msg:err.stack.split('\n').slice(0,3).join(' | ')}]); ok=false; }
  const anyCheck=log.some(l=>!(l[1]&&l[1].ok));
  console.log(`\n### ${c.id} [${c.grp.slice(0,14)}] (${eid}) => ${ok==='LIMIT'?'LIMIT':ok&&!anyCheck?'PASS':'FAIL'}${openErr.length?' OPENERR '+openErr[0].slice(0,150):''}`); log.forEach(l=>{ const r=l[1]||{ok:false,msg:'step returned nothing'}; console.log('  '+(r.ok?'ok  ':'XX  ')+l[0]+' :: '+(r.msg||'').slice(0,600)); });
  if(w.__errs.length) console.log('  JSERR',w.__errs.slice(0,2).join(' || ').slice(0,400));
  w.close();
 }
 process.exit(0);
})();
