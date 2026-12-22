/* Which question first? Exact search over the rule table: the cheapest order on average, not a guess by a language model. */
(function(root,make){ if(typeof module==='object'&&module.exports) module.exports=make(require('./engine.js')); else root.Plan=make(root.Farak); })(typeof self!=='undefined'?self:this,function(F){
const PT=v=>v<=F.T1?.90:v<=F.T2?.095:.005; const memo=new Map();
const id=s=>F.FACTS.map(k=>s[k].join()).join('|');
const set=(s,ch)=>Object.assign({},s,ch);
function options(s){ // every useful question from here, with its possible answers and their chances
  const out=[]; for(const t of [F.T1,F.T2]){ const lo=s.turnover.filter(v=>v<=t),hi=s.turnover.filter(v=>v>t); if(lo.length&&hi.length){ const a=lo.reduce((x,v)=>x+PT(v),0),b=hi.reduce((x,v)=>x+PT(v),0); out.push({ask:'turnover',line:t,to:[[a/(a+b),set(s,{turnover:lo})],[b/(a+b),set(s,{turnover:hi})]]}); } }
  const rare=F.RARE.filter(k=>s[k].length>1&&F.matters(s,k)); if(rare.length){ const none=set(s,{}); rare.forEach(k=>none[k]=[F.DOMAIN[k][0]]); const ps=rare.map(k=>F.PRIOR[k]); const p0=ps.reduce((x,p)=>x*(1-p),1); const tot=ps.reduce((x,p)=>x+p,0);
    out.push({ask:'rare',which:rare,to:[[p0,none],...rare.map((k,i)=>[(1-p0)*ps[i]/tot,set(none,{[k]:[k==='place'?'railway':true]})])]}); }
  if(s.card.length>1&&F.matters(s,'card')) out.push({ask:'card',to:[[.7,set(s,{card:[false]})],[.3,set(s,{card:[true]})]]});
  if(s.split.length>1&&s.turnover.length===1&&F.matters(s,'split')) out.push({ask:'split',to:[[.85,set(s,{split:[false]})],[.15,set(s,{split:[true]})]]});
  return out; }
function cost(s){ const i=id(s); if(memo.has(i)) return memo.get(i).c; if(F.results(s).length===1){memo.set(i,{c:0});return 0;}
  let best=null; for(const o of options(s)){ const c=1+o.to.reduce((x,[p,n])=>x+p*cost(n),0); if(!best||c<best.c-1e-9) best={c,o}; } if(!best) best={c:0}; memo.set(i,best); return best.c; }
function next(s){ if(s.kind.length>1||F.results(s).length===1) return F.next(s); cost(s); const b=memo.get(id(s)); return b.o?Object.assign({expected:b.c,results:F.results(s)},b.o):F.next(s); }
return {next,cost,options}; });
