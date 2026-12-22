/* Farak engine: one file, used unchanged by the prototype page and by the test harness.
   1. RULES  – transcription of FSSAI's own "Kind of Business" table (updated 01.04.2026) + portal FAQ answers
   2. decide – pure function: facts in, official pathway out. No AI in this step.
   3. worlds – every version of the business that still fits what was heard
   4. next   – ask only if two of those versions lead to different results                                        */
(function(root,make){ if(typeof module==='object'&&module.exports) module.exports=make(); else root.Farak=make(); })(typeof self!=='undefined'?self:this,function(){
const L=1e5, C=1e7, T1=1.5*C, T2=50*C;
const SRC={
  table:{name:'FSSAI Kind of Business eligibility table',date:'1 Apr 2026',url:'https://foscos.fssai.gov.in/assets/docs/Revised_2ndApril2026KindofBusinessEligibility.pdf',rank:2},
  order:{name:'FSSAI Order, revised turnover threshold',date:'13 Mar 2026',url:'https://www.fssai.gov.in/upload/advisories/2026/03/69b4054bb6cd6Order%20dated%2013thMarch2026_Revised%20Turnover%20threshold.pdf',rank:1},
  faq:{name:'FoSCoS portal FAQ',date:'1 Apr 2023',url:'https://foscos.fssai.gov.in/faqs-license-registration?faqType=LR',rank:3},
  faq26:{name:'FSSAI FAQ on the 2026 amendment',date:'27 Mar 2026',url:'https://fssai.gov.in/upload/advisories/2026/03/69c6a23234827order_27032026.pdf',rank:1},
  docsL:{name:'FSSAI Order, documents for a licence',date:'19 Mar 2021',url:'https://foscos.fssai.gov.in/assets/docs/DocumentListMarch.pdf',rank:1},
  docsR:{name:'FoSCoS, documents for registration',date:'on portal Dec 2026',url:'https://foscos.fssai.gov.in/assets/docs/DocumentsrequiredforRegistrationCertificate.pdf',rank:2}};
const APPROVAL={
  REG:{name:'Registration',fee:100,rank:1}, STATE:{name:'State licence',fee:5000,rank:2}, CENTRAL:{name:'Central licence',fee:7500,rank:3},
  RREG:{name:'Central registration (Railways)',fee:100,rank:1}, RLIC:{name:'Central licence (Railways)',fee:2000,rank:3}, ASK:{name:'Ask the authority',fee:null,rank:0}, DEEMED:{name:'Already registered',fee:0,rank:0}};
const three=t=>t<=T1?'REG':t<=T2?'STATE':'CENTRAL', two=t=>t<=T1?'REG':'STATE', central=()=>'CENTRAL';
/* every row: official name, page in the table, rule */
const KIND={
  retail:    {row:'Retailer',page:6,rule:three,make:false,say:'kirana / general store'},
  sweets:    {row:'General manufacturing, 18 Indian sweets and snacks; Retailer',page:'3 and 6',rule:three,make:true,say:'sweet shop'},
  dhaba:     {row:'Food vending establishment: Dhaba',page:7,rule:two,food:true,say:'dhaba'},
  restaurant:{row:'Restaurants',page:7,rule:three,food:true,say:'restaurant'},
  tiffin:    {row:'Food vending establishment: Home based canteens / dabba wallas',page:7,rule:two,food:true,say:'tiffin service'},
  cloud:     {row:'Restaurants (take-out and delivery only)',page:7,rule:three,food:true,say:'cloud kitchen'},
  caterer:   {row:'Caterer',page:7,rule:t=>t<=T2?'STATE':'CENTRAL',food:true,say:'caterer at the customer’s venue'},
  banquet:   {row:'Food vending establishment: Banquet halls with food catering',page:7,rule:two,food:true,say:'own banquet hall'},
  teastall:  {row:'Petty retailer of snacks / tea shops',page:6,rule:two,food:true,street:true,say:'tea stall'},
  hawker:    {row:'Hawker',page:6,rule:two,food:true,fee:0,street:true,say:'cart / hawker'},
  bakery:    {row:'General manufacturing, 07 Bakery wares',page:3,rule:three,make:true,say:'bakery'},
  namkeen:   {row:'General manufacturing, 15 Ready-to-eat savouries',page:3,rule:three,make:true,say:'namkeen / pickle / masala unit'},
  chakki:    {row:'General manufacturing, grain milling',page:2,rule:t=>t<=T1?'ASK':'STATE',make:true,say:'atta chakki'},
  milk:      {row:'Dairy units (milk vendors)',page:1,rule:three,say:'milk vendor'},
  wholesale: {row:'Wholesaler',page:5,rule:three,say:'wholesaler'},
  importer:  {row:'Importer',page:6,rule:central,say:'importer'},
  supplement:{row:'Food or health supplements and nutraceuticals',page:3,rule:central,make:true,say:'health supplements'}};
/* ---------- 2. decide ---------- */
function decide(f){
  const K=KIND[f.kind],one=f.turnover>T2?T2:T1; let a=K.rule(f.turnover),ask=a==='ASK'?'mill':null; const why=[f.kind];
  if(f.card&&K.street&&f.turnover<=T1){a='DEEMED';why.push('card');}                                    // FSSAI FAQ 27 Mar 2026, Q8
  // sales are above a limit only when several shops are added up: neither the table nor the FAQ says how to count them
  if(f.split&&f.turnover>T1&&K.rule(one)!==a){a='ASK';ask='shops';why.push('split');}
  if(f.imports){a='CENTRAL';ask=null;why.push('imports');}
  if(f.ownSite){a='CENTRAL';ask=null;why.push('ownSite');}
  if(f.place==='airport'){a='CENTRAL';ask=null;why.push('airport');}
  else if(f.place==='railway'&&!f.imports&&!f.ownSite&&K.rule!==central&&a!=='DEEMED'){ if(f.split&&f.turnover>T1&&one<=T1){a='ASK';ask='shops';} else {a=f.turnover<=T1?'RREG':'RLIC';ask=null;} why.push('railway');}
  return {approval:a,ask,headOffice:!!f.twoStates,why,key:a+(ask==='shops'?'-shops':'')+(f.twoStates?'+HO':'')};
}
/* ---------- 3. worlds ---------- */
const DOMAIN={kind:Object.keys(KIND),turnover:[.4*C,5*C,80*C],ownSite:[false,true],twoStates:[false,true],imports:[false,true],place:['normal','railway','airport'],split:[false,true],card:[false,true]};
const FACTS=Object.keys(DOMAIN);
const PRIOR={ownSite:.08,twoStates:.08,imports:.03,place:.04,split:.15,card:.3};
const fresh=()=>{const s={};for(const k of FACTS)s[k]=DOMAIN[k].slice();return s;};
const memo=new Map();
function results(s){ // set of distinct results over every remaining version
  const id=FACTS.map(k=>s[k].join()).join('|'); let r=memo.get(id); if(r) return r;
  const m=new Map(); const w={};
  (function go(i){ if(i===FACTS.length){const d=decide(w); if(!m.has(d.key)) m.set(d.key,Object.assign({example:Object.assign({},w)},d)); return;}
    for(const v of s[FACTS[i]]){w[FACTS[i]]=v;go(i+1);} })(0);
  r=[...m.values()]; if(memo.size>2e5) memo.clear(); memo.set(id,r); return r;
}
const matters=(s,k)=>{ // would knowing fact k ever change the result?
  if(s[k].length<2) return false;
  // it matters if, with everything else held fixed in some version, two values of k give different results
  const others=FACTS.filter(x=>x!==k); const w={}; let hit=false;
  (function go(i){ if(hit) return; if(i===others.length){const ks=new Set(); for(const v of s[k]){w[k]=v;ks.add(decide(w).key);} if(ks.size>1) hit=true; return;}
    for(const v of s[others[i]]){w[others[i]]=v;go(i+1);if(hit)return;} })(0);
  return hit; };
const RARE=['ownSite','twoStates','place','imports'];
/* ---------- 4. next question ---------- */
function next(s){
  const R=results(s);
  if(s.kind.length>1) return {ask:s.kind.length===2&&s.kind.includes('caterer')&&s.kind.includes('banquet')?'venue':'kind',results:R};
  if(R.length===1) return R[0].approval==='ASK'?{stop:'authority',result:R[0],results:R}:{stop:'done',result:R[0],results:R};
  const m=FACTS.filter(k=>matters(s,k));
  if(m.includes('turnover')) return {ask:'turnover',line:lineFor(s),results:R,matters:m};
  if(m.includes('card')) return {ask:'card',results:R,matters:m}; if(m.includes('split')) return {ask:'split',results:R,matters:m};
  const rare=m.filter(k=>RARE.includes(k)); if(rare.length) return {ask:'rare',which:rare,results:R,matters:m};
  return {stop:'authority',result:R.find(r=>r.approval==='ASK')||R[0],results:R};
}
function lineFor(s){ // which limit separates the remaining results? ask about that limit, not about the amount
  const vals=s.turnover.slice().sort((a,b)=>a-b); for(const t of [T1,T2]) if(vals.some(v=>v<=t)&&vals.some(v=>v>t)){ const lo=Object.assign({},s,{turnover:vals.filter(v=>v<=t)}),hi=Object.assign({},s,{turnover:vals.filter(v=>v>t)}); if(String(results(lo).map(r=>r.key))!==String(results(hi).map(r=>r.key))) return t; } return T1; }
const skipped=s=>FACTS.filter(k=>s[k].length>1&&!matters(s,k));
/* what would change this result later (the licence no longer expires, so nobody re-checks it) */
function tripwires(f){
  const base=decide(f).key,out=[]; const t=(label,ch)=>{const d=decide(Object.assign({},f,ch)); if(d.key!==base) out.push({label,to:d});};
  if(f.turnover<=T1) t('Yearly sales cross ₹1.5 crore',{turnover:T1+1}); else if(f.turnover<=T2) t('Yearly sales cross ₹50 crore',{turnover:T2+1});
  if(f.card&&base==='DEEMED') t('Your street vendor certificate ends or is cancelled',{card:false});
  if(f.kind!=='caterer') t('You start catering at customers’ venues',{kind:'caterer'});
  if(!f.ownSite) t('You start selling on your own website or app',{ownSite:true});
  if(!f.twoStates) t('You open in a second state or UT (Noida counts for a Delhi shop)',{twoStates:true});
  if(!f.imports) t('You start importing food',{imports:true});
  return out; }
/* documents: needed / needed only if / not needed */
function documents(f,a){
  if(a==='DEEMED') return {src:'faq26',list:[{id:'cert',name:'Your street vendor certificate, kept at the cart',status:'needed'}]};
  if(a==='REG'||a==='RREG') return {src:'docsR',list:[
    {id:'photo',name:'Photo of the owner',status:'needed'},{id:'id',name:'Government photo ID (Aadhaar, PAN or voter ID)',status:'needed'},
    {id:'addr',name:'Proof of business address',status:'if',cond:'only if the shop address is different from the address on the ID'}]};
  const k=KIND[f.kind]; const l=[
    {id:'list',name:'Owner / partner list with contact details and authorised signatory, on letterhead',status:'needed'},{id:'id',name:'Government photo ID and address proof',status:'needed'},
    {id:'premises',name:'Proof of possession of premises (sale deed, rent agreement or electricity bill)',status:'needed'},{id:'const',name:'Self-declaration for proprietorship, or partnership deed / MoA',status:'needed'},
    {id:'formix',name:'Form IX nomination',status:f.owner==='proprietor'?'not':'if',cond:'only if the owner is not a sole proprietor'}];
  if(k.food) l.push({id:'water',name:'Water test report from a recognised lab',status:'if',cond:'only if water is used as an ingredient'});
  if(k.make) l.push({id:'layout',name:'Layout plan of the unit with dimensions',status:'needed'},{id:'photos',name:'Photographs of the production unit',status:'needed'},{id:'machines',name:'List of equipment and machinery',status:'needed'},
    {id:'water',name:'Water test report from a recognised lab',status:'if',cond:'only if water is used as an ingredient'},{id:'recall',name:'Recall plan, on letterhead',status:'needed'});
  if(f.imports||f.kind==='importer') l.push({id:'iec',name:'Import Export Code from DGFT',status:'needed'});
  if((f.imports||f.kind==='importer'||f.ownSite||f.twoStates)&&!k.make) l.push({id:'recall',name:'Recall plan, on letterhead',status:'needed'});
  return {src:'docsL',list:l}; }
return {L,C,T1,T2,SRC,APPROVAL,KIND,DOMAIN,FACTS,RARE,PRIOR,decide,fresh,results,matters,next,lineFor,skipped,tripwires,documents};
});
