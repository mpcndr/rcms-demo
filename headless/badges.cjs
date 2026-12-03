// sidebar badge vs rows in the list, for Checker queue and Approver Pending approval / Pending signature / Pending reject
const P=require('./play.cjs');const L=require('./lib.cjs');
async function countRows(w,sel){ const d=w.document; let n=0; for(let p=0;p<20;p++){ const pg=[...d.querySelectorAll('#frame [data-pg]')]; const prv=pg[0]; if(!prv||prv.disabled) break; prv.click(); await L.sleep(3);} 
  for(let p=0;p<30;p++){ n+=d.querySelectorAll('#frame '+sel).length; const pg=[...d.querySelectorAll('#frame [data-pg]')]; const nx=pg[pg.length-1]; if(!nx||nx.disabled) break; const b=d.querySelector('#frame').innerHTML; nx.click(); await L.sleep(3); if(b===d.querySelector('#frame').innerHTML) break; } return n; }
async function badges(w){ const out=[]; const d=w.document;
  for(const [role,tab,sel] of [['checker','queue','tr[data-task]'],['approver','queue','tr[data-task],tr[data-apbundle]'],['approver','rejq','tr[data-task]']]){
    await P.role(w,role); await P.subtab(w,tab); const el=d.querySelector(`[data-subtab="dash:${tab}"]`); const badge=Number((el.textContent.match(/(\d+)\s*$/)||[0,0])[1]); const n=await countRows(w,sel);
    if(badge!==n) out.push(`${role} ${tab} badge ${badge} != rows ${n}`); }
  return out; }
module.exports={badges};
if(require.main===module)(async()=>{ const w=await L.mk(process.argv[2]||''); for(const id of process.argv.slice(2)){ await L.open(w,id); console.log(id, (await badges(w)).join(' ; ')||'badges ok'); } process.exit(0); })();
