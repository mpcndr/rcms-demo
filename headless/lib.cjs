const {JSDOM}=require('/Users/opentechbox/Desktop/Prior/RCMS-Laos/Repo/FE/rcms-web/node_modules/jsdom');
const fs=require('fs');
const HTML=process.env.HTML||'/Users/opentechbox/Desktop/Prior/RCMS-Laos/docs/design/mockups/rcms-role-screens.html';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function mk(hash){
  const html=fs.readFileSync(HTML,'utf8');
  const errs=[];
  const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,url:'http://127.0.0.1/x.html#'+(hash||''),
    beforeParse(w){w.console.error=(...a)=>{errs.push(a.map(x=>x&&x.stack?x.stack.split('\n').slice(0,3).join(' | '):String(x)).join(' '))};w.Element.prototype.scrollIntoView=function(){};w.DataTransfer=class{constructor(){const f=[];this._f=f;this.items={add:x=>f.push(x)};}get files(){return this._f}};w.DragEvent=class extends w.Event{constructor(t,o){super(t,o);this.dataTransfer=(o||{}).dataTransfer}};w.__errs=errs;}});
  dom.virtualConsole.on('jsdomError',e=>errs.push('jsdom:'+(e.message||e)+' '+(e.detail&&e.detail.stack?e.detail.stack.split('\n').slice(0,3).join('|'):'')));
  await sleep(1000);
  const w=dom.window; w.__errs=errs; return w;
}
async function open(w,id){ w.__errs.length=0; w.location.hash="#"+id+(id.includes("@")?"":"@en"); await sleep(30); if(!w.__rcms.getS()) await sleep(50); }
const txt=d=>{const c=(d.body||d).cloneNode(true);c.querySelectorAll('script,style,.scr-panel,#scr-panel').forEach(n=>n.remove());return c.textContent.replace(/\s+/g,' ');};
function allCases(w){
  const out=[];(w.RCMS_CASES||[]).forEach(g=>g[2].forEach(c=>out.push({id:c[0],lbl:c[1],grp:g[0]})));
  (w.__rcmsRv.caseGroups||[]).forEach(g=>g[1].forEach(c=>out.push({id:c[1],lbl:c[2],grp:g[0],ent:c[0]})));
  return out;
}
module.exports={mk,open,sleep,txt,allCases};
const errBoxes=d=>[...d.querySelectorAll('#declTotalErr,#declErrList,.hint.err,.field.ferr .ferrmsg, .ferr')].map(n=>n.textContent.trim().replace(/\s+/g,' ').slice(0,160)).filter((v,i,a)=>v&&a.indexOf(v)===i);
const modalBtns=d=>[...d.querySelectorAll('#veil button, .modal button, .mdl button')].map(b=>[...b.attributes].filter(a=>/^data-|^id$/.test(a.name)).map(a=>a.name+'='+a.value).join(',')+':'+b.textContent.trim().slice(0,30));
// amounts: {cash:..,asset:..,labour:..}; returns {ok, errs, steps}
async function declare(w, amts, opt){
  opt=opt||{}; const d=w.document,R=w.__rcms,S=R.getS();
  if(S.view!=='declare'){ const b=d.querySelector(opt.btn||'[data-selfpay]'); if(!b) return {ok:false,errs:['no declare button']}; b.click(); await sleep(20); }
  if(S.view!=='declare') return {ok:false,errs:['declare view did not open: '+S.view]};
  if(opt.mode) S.form.payMode=opt.mode;
  S.form.pays=[]; Object.keys(amts).forEach(k=>{ if(amts[k]>0){ const p=R.payNew(k,amts[k]); S.form.pays.push(p);} });
  R.render(); await sleep(10);
  // payNew may clamp: force the amount fields
  S.form.pays.forEach((p,i)=>{ const k=p.type, v=amts[k]; if(k==='cash') p.amt=v.toLocaleString('en-US'); });
  R.render(); await sleep(10);
  await w.__rcmsAutofill.run(); await sleep(30);
  // labour / asset amounts typed via the fields autofill skipped (non-empty) - set them exactly
  S.form.pays.forEach(p=>{ const v=amts[p.type]; if(p.type==='labour'){p.lb=p.lb||{};p.lb.value=v.toLocaleString('en-US');} else if(p.type==='asset'){ const PK={land:'landEstimatedPrice',building:'totalPrice',car:'estimatedPrice',machine:'estimatedPrice'}; p.vals=p.vals||{}; p.vals[PK[p.cat||'land']]=v.toLocaleString('en-US'); } });
  // Maker: owner contact e-mail when eBRS has none
  for(const el of d.querySelectorAll('[data-oc="email"]')){ if(!el.value){ el.value='owner@example.la'; el.dispatchEvent(new w.Event('input',{bubbles:true})); await sleep(5);} }
  // shareholder selects
  d.querySelectorAll('select[data-pf$="|shareholder"]').forEach(s=>{ if(!s.value){ const o=[...s.options].find(o=>o.value); if(o){ s.value=o.value; s.dispatchEvent(new w.Event('change',{bubbles:true})); } } });
  await sleep(10);
  R.render(); await sleep(10);
  const sb=d.querySelector('#submitDeclare'); sb.click(); await sleep(40);
  let errs=errBoxes(d);
  if(S.view!=='declare') return {ok:true,errs};
  // confirm modal
  const mb=[...d.querySelectorAll('#veil button, .modal button')];
  const ok=mb.find(b=>/Submit|Confirm|ຢືນຢັນ|ສົ່ງ/.test(b.textContent)&&!/Cancel|ຍົກເລີກ|Back/.test(b.textContent));
  if(!ok) return {ok:false,errs:errs.length?errs:['no confirm modal; modal btns: '+modalBtns(d).join(' | ')]};
  ok.click(); await sleep(40);
  errs=errBoxes(d);
  return {ok:S.view!=='declare',errs:S.view!=='declare'?[]:errs.concat(['still on declare; modal='+(S.modal&&S.modal.type)])};
}
module.exports.declare=declare; module.exports.errBoxes=errBoxes; module.exports.modalBtns=modalBtns;
// open Declare (if needed) and read the per-type exact amount the rule wants (parses xtLine "must be exactly N")
async function needBy(w, opt){
  opt=opt||{}; const d=w.document,R=w.__rcms,S=R.getS(),X=w.__rcmsRv;
  if(S.view!=='declare'){ const b=d.querySelector(opt.btn||'[data-selfpay]'); if(!b) return null; b.click(); await sleep(20); }
  if(S.view!=='declare') return null;
  const e=S.ents.find(x=>x.id===S.sel), f=Object.assign({},S.form,{pays:[{type:'cash'},{type:'asset'},{type:'labour'}]});
  const rule=X.cbtRule(e,f), ins=X.inst(e,S.form), out={};
  if(!rule) return {blocked:true,ins};
  const num=x=>Number(x.replace(/,/g,''));
  ['cash','asset','labour'].forEach(k=>{ const a=rule.line(k,0)||'', m1=a.match(/([\d,]+) LAK still|ອີກ ([\d,]+)/); const b=rule.line(k,1e15)||'', m2=b.match(/exactly ([\d,]+)|capital of ([\d,]+)/);
    out[k]=m1?num(m1[1]||m1[2]):(m2?num(m2[1]||m2[2]):0); });
  out._d2=!!(rule.line('cash',0)||rule.line('asset',0)||rule.line('labour',0));
  const f2=Object.assign({},S.form,{payMode:'partial'}); const ins2=X.inst(e,f2);
  out._min=ins.min; out._min30=ins2.min; out._remain=ins.remain; out._split=ins.split; out._tr=ins.cx?ins.cx.tr:''; return out;
}
module.exports.needBy=needBy;
