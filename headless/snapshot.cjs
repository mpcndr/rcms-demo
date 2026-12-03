// Usage: node snapshot.cjs <outDir> [shard i/n]   (env HTML overrides the built file; CONC = parallel windows, default 1)
// One file per screen/case: <outDir>/<kind>-<id>.html (normalized body markup). Meta files are written by shard 0 only.
// Date and Math.random are frozen inside the window so output is deterministic.
const {JSDOM}=require('/Users/opentechbox/Desktop/Prior/RCMS-Laos/Repo/FE/rcms-web/node_modules/jsdom');
const fs=require('fs'),path=require('path');
const L=require('./lib.cjs');
const HTML=process.env.HTML||'/Users/opentechbox/Desktop/Prior/RCMS-Laos/docs/design/mockups/rcms-role-screens.html';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const args=process.argv.slice(2); const out=path.resolve(args.shift());
const shard=args[0]&&args[0].includes('/')?args.shift().split('/').map(Number):[0,1];
const FIXED=Date.UTC(2026,10,20,10,0,0);
async function mk(hash){
  const html=fs.readFileSync(HTML,'utf8'); const errs=[];
  const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,url:'http://127.0.0.1/x.html#'+(hash||''),
    beforeParse(w){
      w.console.error=(...a)=>{errs.push(a.map(String).join(' ').slice(0,200))};
      w.Element.prototype.scrollIntoView=function(){};
      const RD=w.Date; w.Date=class extends RD{constructor(...a){ if(a.length) super(...a); else super(FIXED); } static now(){return FIXED}};
      let seed=12345; w.Math.random=()=>{seed=(seed*1664525+1013904223)%4294967296; return seed/4294967296};
      w.DataTransfer=class{constructor(){const f=[];this._f=f;this.items={add:x=>f.push(x)};}get files(){return this._f}};
      w.DragEvent=class extends w.Event{constructor(t,o){super(t,o);this.dataTransfer=(o||{}).dataTransfer}};
      w.__errs=errs;}});
  dom.virtualConsole.on('jsdomError',e=>errs.push('jsdom:'+(e.message||e)));
  await sleep(1000); const w=dom.window; w.__errs=errs; return w;
}
function norm(w){
  const c=w.document.body.cloneNode(true);
  c.querySelectorAll('script,style').forEach(n=>n.remove());
  let h=c.outerHTML;
  h=h.replace(/\b\d{8}-\d{4}-[0-9a-f]{6,}\+?/g,'<BUILD>');            // build id e.g. 20261121-0212-3d51ca6+
  h=h.replace(/(<[a-zA-Z][^>]*?>)/g,m=>m.replace(/ style="[^"]*"/g,s=>s)); // keep attrs as-is
  return h.replace(/></g,'>\n<');   // one tag boundary per line so diffs are readable
}
(async()=>{
  const w0=await mk(''); const screens=w0.RCMS_SCREENS.map(s=>({kind:'screen',id:s.id}));
  const cases=L.allCases(w0).map(c=>({kind:'case',id:c.id}));
  const items=[]; const seen=new Set(); [...screens,...cases].forEach(i=>{const k=i.kind+'-'+i.id; if(!seen.has(k)){seen.add(k);items.push(i)}});
  fs.mkdirSync(out,{recursive:true});
  if(shard[0]===0){
    fs.writeFileSync(path.join(out,'_order.txt'),items.map(i=>i.kind+'-'+i.id).join('\n')+'\n');
    w0.__rcms.reset();
    fs.writeFileSync(path.join(out,'_state.json'),JSON.stringify(w0.__rcms.getS(),(k,v)=>typeof v==='function'?'[fn]':v,1)+'\n');
    const html=fs.readFileSync(HTML,'utf8'); const css=[];
    html.replace(/<style[^>]*>([\s\S]*?)<\/style>/g,(m,b)=>{css.push(b);return m});
    fs.writeFileSync(path.join(out,'_css.txt'),css.join('\n').replace(/\s+/g,' ').replace(/\}/g,'}\n').replace(/\{/g,'{\n').replace(/;\s*/g,';\n').replace(/\n\s+/g,'\n')+'\n');
  }
  w0.close(); let n=0;
  for(let i=0;i<items.length;i++){
    if(i%shard[1]!==shard[0]) continue; const it=items[i];
    const w=await mk(''); await L.open(w,it.id);
    await sleep(30);
    let h=norm(w); if(w.__errs.length) h+='\n<!--ERR '+w.__errs.slice(0,3).join(' || ').replace(/--/g,'-')+'-->';
    fs.writeFileSync(path.join(out,it.kind+'-'+it.id.replace(/[^\w.@-]/g,'_')+'.html'),h+'\n'); w.close(); n++;
  }
  console.log(`snapshot shard ${shard[0]}/${shard[1]}: ${n} items written to ${out} (total items ${items.length})`);
  process.exit(0);
})();
