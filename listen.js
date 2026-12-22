/* Turns a transcript (Devanagari Hindi, Roman Hinglish or English) into facts, and keeps the doubt.
   Rule-based on purpose: in the product a language model fills the same slots, under the same checks. */
(function(root,make){ if(typeof module==='object'&&module.exports) module.exports=make(); else root.Listen=make(); })(typeof self!=='undefined'?self:this,function(){
const L=1e5,C=1e7;
const norm=t=>(' '+String(t).toLowerCase().normalize('NFD').replace(/़/g,'').normalize('NFC')
  .replace(/[क़-य़]/g,c=>({'क़':'क','ख़':'ख','ग़':'ग','ज़':'ज','ड़':'ड','ढ़':'ढ','फ़':'फ','य़':'य'}[c]))
  .replace(/ँ/g,'ं').replace(/[०-९]/g,d=>String(d.charCodeAt(0)-0x966)).replace(/₹|\brs\b\.?|\brupees?\b|रुपये|रुपए/g,' ').replace(/(\d),(?=\d)/g,'$1').replace(/[।,;!?"'“”‘’()\-–]/g,' ').replace(/\.(?!\d)/g,' ')+' ').replace(/\s+/g,' ');
/* numbers */
const DEV='एक,दो,तीन,चार,पांच,छह,सात,आठ,नौ,दस,ग्यारह,बारह,तेरह,चौदह,पंद्रह,सोलह,सत्रह,अठारह,उन्नीस,बीस,इक्कीस,बाईस,तेईस,चौबीस,पच्चीस,छब्बीस,सत्ताईस,अट्ठाईस,उनतीस,तीस,इकतीस,बत्तीस,तैंतीस,चौंतीस,पैंतीस,छत्तीस,सैंतीस,अड़तीस,उनतालीस,चालीस,इकतालीस,बयालीस,तैंतालीस,चौवालीस,पैंतालीस,छियालीस,सैंतालीस,अड़तालीस,उनचास,पचास,इक्यावन,बावन,तिरपन,चौवन,पचपन,छप्पन,सत्तावन,अट्ठावन,उनसठ,साठ,इकसठ,बासठ,तिरसठ,चौंसठ,पैंसठ,छियासठ,सड़सठ,अड़सठ,उनहत्तर,सत्तर,इकहत्तर,बहत्तर,तिहत्तर,चौहत्तर,पचहत्तर,छिहत्तर,सतहत्तर,अठहत्तर,उनासी,अस्सी,इक्यासी,बयासी,तिरासी,चौरासी,पचासी,छियासी,सत्तासी,अट्ठासी,नवासी,नब्बे,इक्यानवे,बानवे,तिरानवे,चौरानवे,पचानवे,छियानवे,सत्तानवे,अट्ठानवे,निन्यानवे,सौ'.split(',');
const NUM={}; DEV.forEach((w,i)=>NUM[norm(w).trim()]=i+1);
Object.assign(NUM,{'पन्द्रह':15,'पंद्रा':15,'असी':80,'छे':6,'छः':6,'पाच':5,'पच्यास':50,'पच्टास':50,
 'वन':1,'टू':2,'थ्री':3,'फोर':4,'फाइव':5,'टेन':10,'फिफ्टीन':15,'ट्वेंटी':20,'थर्टी':30,'फोर्टी':40,'फिफ्टी':50,'सिक्स्टी':60,'एटी':80,
 ek:1,do:2,teen:3,char:4,chaar:4,paanch:5,panch:5,chhe:6,che:6,saat:7,aath:8,nau:9,das:10,dus:10,gyarah:11,barah:12,baarah:12,terah:13,chaudah:14,pandrah:15,pandra:15,solah:16,satrah:17,atharah:18,unnis:19,bees:20,bis:20,pachees:25,pachchis:25,pacchis:25,tees:30,tis:30,paintis:35,chalis:40,chalees:40,paintalis:45,pachas:50,pachaas:50,saath:60,sath:60,sattar:70,pachattar:75,pachhattar:75,assi:80,nabbe:90,sau:100,
 one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,twelve:12,fifteen:15,twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90,hundred:100});
const FR={sava:['सवा','सबा','सभा','सवाल','sava','sawa'],paune:['पौने','पोने','पॉने','औने','ऑने','पाने','paune','pone','pauney'],saadhe:['साढे','साडे','सादे','सार्षे','सारहे','साढ','saadhe','sadhe','saade','sade'],dedh:['डेढ','देढ','डेड','देड','dedh','ded','derh'],dhai:['ढाई','धाई','ढाइ','दाई','dhai','dhaai','adhai']};
const FRW={}; for(const k in FR) FR[k].forEach(w=>FRW[norm(w).trim()]=k);
const UNIT={}; [['हजार',1e3],['thousand',1e3],['hazar',1e3],['hazaar',1e3],['k',1e3],['लाख',L],['लाक',L],['लाग',L],['लैख',L],['लाक्क',L],['lakh',L],['lakhs',L],['lac',L],['lacs',L],['lack',L],['करोड',C],['करोर',C],['करोल',C],['करूड',C],['करूर',C],['करो',C],['करू',C],['करूं',C],['crore',C],['crores',C],['karod',C],['karor',C],['cr',C]].forEach(([w,v])=>UNIT[w]=v);
const FILLER=new Set(norm('जी यही कोई का की के है हैं साल महीने टर्नओवर बिक्री लगभग करीब और और वह यह तो बस ji yahi koi ka ki ke hai saal mahine turnover bikri lagbhag kareeb about around is of the my our sales yearly annual almost just').trim().split(' '));
const POINT=/^(पॉइंट|पॉइन्ट|प्वाइंट|पाइंट|पोइंट|प्वॉइंट|point)$/;
function amount(text){
  const w=norm(text).trim().split(' '); let total=0,any=false,bare=false,frac=null,lost=false,digits=false,parts=0,gap=false;
  for(let i=0;i<w.length;i++){
    let u=UNIT[w[i]]; let m; if(!u&&(m=w[i].match(/^([\d.]+)(cr|l|k|lakh|crore)$/))){w.splice(i,1,m[1],m[2]==='l'?'lakh':m[2]);u=undefined;continue;}
    if(u){ let j=i-1,n=null,f=null;
      if(j>=0){ if(/^\d+(\.\d+)?$/.test(w[j])){n=+w[j];j--;} else if(NUM[w[j]]!=null){n=NUM[w[j]];j--; if(j>=0&&POINT.test(w[j])){ if(j>0&&NUM[w[j-1]]!=null){n=NUM[w[j-1]]+n/10;j-=2;} else return {value:0,said:0,period:null,lost:true,bare:false,gap:false,frac:null,digits:false,parts:0}; } } }   // "... point five crore": the first number is lost
      if(j>=0&&w[j]==='ने'&&w[j-1]==='पौ'){f='paune';j-=2;} else if(j>=0&&FRW[w[j]]){f=FRW[w[j]];j--;}
      else if(n==null&&j>=0&&w[j]==='पौ'){f=null;}
      let v; if(f==='dedh') v=1.5; else if(f==='dhai') v=2.5; else if(f==='sava') v=n==null?1.25:n+.25; else if(f==='paune') v=n==null?.75:n-.25; else if(f==='saadhe'&&n!=null) v=n+.5; else v=n;
      if(v==null){ if(parts===0){v=1;bare=true; if(j>=0&&!FILLER.has(w[j])) lost=true;} else {v=0;gap=true;} }
      if(u===L&&v>=100) return null;                                                          // "250 lakh" is a misread number, not an amount people say
      if(f&&parts===0) frac=f; total+=v*u; any=true; parts++;
    } else if(/^\d{5,}$/.test(w[i])&&!UNIT[w[i+1]]){ total+=+w[i]; any=true; digits=true; parts++; }
  }
  const t=norm(text); const period=/महीन|महिन|month|mahin|माह|maheen/.test(t)?'m':/साल|सालाना|year|saal|annual|वार्षिक/.test(t)?'y':null;
  if(!any) return null; return {value:total*(period==='m'?12:1),said:total,period,bare,lost,gap,frac,digits,parts}; }
/* which other amounts sound like this one? A dropped first word or a dropped quarter word still leaves a clean sentence. */
function soundAlike(a){
  if(!a) return null; const k=a.period==='m'?12:1,S=new Set([a.value]); const add=v=>{if(v>0) S.add(v*k);};
  const u=a.said>=C?C:L, n=a.said/u;
  if(a.bare) [1.5,2,2.5,3,5,10,50].forEach(x=>add(a.said-u+x*u));               // "... crore": the count was lost
  if(a.gap) [.1,.25,.5,.6,.75,.9].forEach(x=>add(a.said+x*C));                          // "ek crore ... lakh": the second count was lost
  if(a.parts===1&&!a.frac&&!a.bare&&Number.isInteger(n)){ add((n-.25)*u);add((n+.25)*u);add((n+.5)*u); }  // paune / sava / saadhe lost
  if(a.parts===1&&u===L&&a.period!=='m'&&n>=5) add(a.said+C);                                              // "ek crore assi lakh" heard as "assi lakh"
  if(a.parts===1&&u===C&&!a.bare&&!a.frac&&Number.isInteger(n)) [.1,.2,.4,.6,.8,.95].forEach(x=>add(a.said+x*C)); // "ek crore assi lakh" heard as "ek crore"
  const p={15:50,50:15,20:30,30:20,60:7,7:60}[n]; if(p) add(p*u);                      // fifteen/fifty, bees/tees, saath/saat
  if(a.digits) add(a.said/10);                                                        // 15 lakh written out as 15,000,000
  if(!a.period&&u===L) S.add(a.said*12);                                                     // nobody said year or month
  if(a.value>2e8) [1,2,10].forEach(x=>S.add(x*C));                                           // "do crore" heard as "sau crore"
  return [...S]; }
/* ... and people round: close to a limit, ask which side */
function couldBe(a){ return a&&!a.lost?[...new Set([...soundAlike(a),a.value*.85,a.value*1.15])]:null; }
/* kinds of work */
const KW=[['caterer',/कैटरिंग|केटरिंग|कैटरर|केटरर|catering|caterer|cater\b|पार्टी की जगह|जाकर खाना/],['banquet',/बैंक्वेट|बैंकेट|क्वेट|मैरिज ह|मैरेज ह|banquet|marriage hall|shaadi ka hall|wedding hall/],
 ['importer',/इम्पोर्ट|इंपोर्ट|import|विदेश से|bahar se manga|videsh se/],['supplement',/प्रोटीन|सप्लीमेंट|protein|supplement|vitamin|विटामिन/],['chakki',/चक्की|चकी|चक की|आटा पीस|गेहूं पीस|गेहूं बीस|chakki|flour mill|atta/],
 ['tiffin',/[टड]िफिन|डब्बा|tiffin|dabba/],['cloud',/क्लाउड|प्लाउड|cloud|किचन से ऑनलाइन|ऑनलाइन ऑर्डर/],['bakery',/केक|बेकरी|कुकी|cake|baker|cookie/],['sweets',/मि[ठथ]ाई|विठाई|स्वीट|हलवाई|mithai|sweet|halwai/],['namkeen',/नमकीन|अचार|पापड|मसाले|namkeen|achaar|achar|pickle|papad|masala/],
 ['teastall',/चाय|चाई|chai|tea\b|tapri/],['hawker',/ठेल|रेहडी|गोलगप्प|घूम घूम|चाट|thela|rehdi|cart|hawker|golgappa|chaat/],['dhaba',/ढाबा|धाबा|dhaba/],['restaurant',/रेस्टोर|रेस्तरा|restaurant|cafe/],['milk',/दूध|डेयरी|doodh|milk|dairy/],
 ['wholesale',/थोक|होलसेल|होल सेल|wholesale|thok/],['retail',/किराना|किराने|परचून|जनरल स्टोर|पैकेट वाला सामान|दुकान चलाते|kirana|parchun|general store|grocery/]];
/* near-miss spellings: compare sounds, not letters. Used only when no known word is found. */
const GRP={}; [['क','k'],['ख','k'],['ग','g'],['घ','g'],['च','c'],['छ','c'],['ज','j'],['झ','j'],['ट','t'],['ठ','t'],['ड','d'],['ढ','d'],['त','t'],['थ','t'],['द','d'],['ध','d'],['प','p'],['फ','p'],['ब','b'],['भ','b'],['व','b'],['म','m'],['न','n'],['ण','n'],['ं','n'],['र','r'],['ल','l'],['स','s'],['श','s'],['ष','s'],['ह','h'],['य','i'],
 ['ा','A'],['ि','I'],['ी','I'],['ु','U'],['ू','U'],['े','E'],['ै','E'],['ो','O'],['ौ','O'],['ॉ','O'],['अ','A'],['आ','A'],['इ','I'],['ई','I'],['उ','U'],['ऊ','U'],['ए','E'],['ऐ','E'],['ओ','O'],['औ','O'],['ऑ','O']].forEach(([a,b])=>GRP[a]=b);
const ROM={k:'k',q:'k',c:'k',g:'g',j:'j',z:'j',t:'t',d:'d',p:'p',f:'p',b:'b',v:'b',w:'b',m:'m',n:'n',r:'r',l:'l',s:'s',x:'s',h:'h',y:'I',a:'A',e:'E',i:'I',o:'O',u:'U'};
const phon=w=>{ let o=''; const r=/[a-z]/.test(w); if(r) w=w.replace(/ch/g,'C').replace(/([ps])h/g,'$1'); for(const ch of w){ const c=ch==='C'?'c':r?ROM[ch]:GRP[ch]; if(c&&c.replace('i','I')!==o.slice(-1)) o+=c==='i'?'I':c; if('खघझठढथधभ'.includes(ch)) o+='h'; } return o; };
const VOW=/[AIUEO]/, NEARC=[['k','g'],['c','j'],['t','d'],['p','b'],['m','n'],['g','d'],['s','c'],['s','j'],['l','n'],['l','r']];
const sub=(a,b)=>a===b?0:VOW.test(a)&&VOW.test(b)?.2:VOW.test(a)||VOW.test(b)?1.2:NEARC.findIndex(p=>p.includes(a)&&p.includes(b))>=0?(NEARC.findIndex(p=>p.includes(a)&&p.includes(b))<5?.25:.5):1, gone=a=>VOW.test(a)?.25:a==='h'?.5:1;
const apart=(a,b)=>{ let r=[0]; for(const y of b) r.push(r[r.length-1]+gone(y)); for(const x of a){ const n=[r[0]+gone(x)]; for(let j=1;j<=b.length;j++) n.push(Math.min(r[j]+gone(x),n[j-1]+gone(b[j-1]),r[j-1]+sub(x,b[j-1]))); r=n; } return r[b.length]; };
const SOUND=[['caterer','कैटरिंग catering caterer'],['banquet','बैंक्वेट मैरिज+हॉल banquet marriage+hall'],['importer','इम्पोर्ट import'],['supplement','प्रोटीन सप्लीमेंट protein supplement'],['tiffin','टिफिन डब्बा tiffin dabba'],['cloud','क्लाउड+किचन cloud+kitchen'],['sweets','मिठाई हलवाई mithai halwai'],['namkeen','नमकीन namkeen'],['hawker','गोलगप्पे golgappe'],['dhaba','ढाबा dhaba'],['restaurant','रेस्टोरेंट restaurant'],['wholesale','होलसेल होल+सेल wholesale'],['retail','किराना परचून kirana grocery'],['market','जोमैटो स्विगी zomato swiggy']]
  .map(([k,v])=>[k,v.split(' ').map(w=>({p:phon(norm(w.replace('+','')).trim()),two:w.includes('+'),rom:/[a-z]/.test(w)}))]);
/* ordinary words are never misspellings of something else */
const PLAIN=new Set(norm('पार्टी पार्टियों पार्टियां पर घर दुकान काम सामान बेचते बनाते बनाती बेचता बेचती खाना खाने हमारा हमारी हमारे हम मेरा मेरी अपना अपनी अपने है हैं में का की के को जी और से यहां वाला वाले ठेले बाजार मार्केट रोड पास छोटी छोटा दबा तब दवा दावा जगह दवाई दवाइयां धूप घूम घूमकर करते करता करती चलाते चलाता देते देता भेजते भेजती लोग साहब भाई वहीं बिक्री party dawai dawa dava davai dava ghar dukaan dukan kaam saman hamara meri apni hai mein ka ki ke aur se karte bechte banate chalate shop small business food sell make the my our').trim().split(' '));
function sounds(text,only){ const w=norm(text).trim().split(' '); let best=null,next=9;
  for(const [k,keys] of SOUND){ if(only?k!==only:k==='market') continue; let d=9; for(const key of keys){ const c=key.p.replace(/[AIUEO]/g,'').length, words=key.two?w.map((x,i)=>i?w[i-1]+x:'').filter(Boolean):w.filter(x=>!PLAIN.has(x));
      for(const x of words){ if(/[a-z]/.test(x)!==key.rom) continue; const v=apart(phon(x),key.p)/(c*.24+.1); if(v<d) d=v; } }
    if(d<(best?best.d:9)){ next=best?best.d:9; best={k,d}; } else if(d<next) next=d; }
  return best&&best.d<=1&&next>best.d*1.2+.1?best.k:null; }
function kinds(text){ const t=norm(text),out=[]; for(const [k,re] of KW) if(re.test(t)) out.push(k);
  if(out.includes('sweets')) return ['sweets']; if(out.includes('cloud')) return ['cloud'];
  if(!out.includes('caterer')&&!out.includes('banquet')&&/शादी|शादिय|ब्याह|shaadi|shadi|wedding|marriage/.test(t)) return ['caterer','banquet'];
  if(out.includes('caterer')&&out.length>1) return ['caterer']; if(!out.length){ const k=sounds(text); if(k) return [k]; } return out.slice(0,1); }
function answer(text){ const t=norm(text),r={};
  r.ownSite=/वेबसाइट|वेब साइट|website|own app|apni app|अपनी ऐप|अपना ऐप/.test(t); r.market=/जोमैटो|सोमेटो|जोमेटो|स्विगी|zomato|swiggy|blinkit|amazon|flipkart/.test(t)||sounds(text,'market')==='market';
  r.twoStates=/नोएडा|लोएडा|गुडगांव|गुडगाव|गुरुग्राम|फरीदाबाद|गाजियाबाद|दूसरे राज्य|दूसरे स्टेट|noida|gurgaon|gurugram|faridabad|ghaziabad|doosre (rajya|state)|dusre (rajya|state)|another state|two states|second state/.test(t);
  r.place=/एयरपोर्ट|airport/.test(t)?'airport':/रेलवे|स्टेशन|प्लेटफ|railway|station|platform/.test(t)?'railway':null; r.imports=/इम्पोर्ट|इंपोर्ट|import|बाहर से मंग|विदेश से|bahar se/.test(t);
  r.low=/(^| )कम( |$)|नीचे|इतना नहीं|\b(kam|less|below|under|neeche|niche)\b/.test(t); r.high=/ज्यादा|जादा|ऊपर|अधिक|\b(zyada|jyada|more|above|over|upar|cross)\b/.test(t);
  r.theirs=/उनके यहां|उनकी यहां|जगह पर|जहां शादी|\bunk[ei]\b|jagah|venue par|their (venue|place)|customer/.test(t); r.ours=/हॉल|अपने|हमारे|(^| )हाल( |$)|\b(hall|apne|humare|hamare|own)\b/.test(t)&&!r.theirs;
  r.no=/नहीं|नही|\b(nahi|nahin|no|none|nope)\b/.test(t); r.none=/कुछ नहीं|कोई नहीं|kuch nahi|koi nahi|none|nothing/.test(t)||(r.no&&!r.ownSite&&!r.twoStates&&!r.place&&!r.imports);
  r.yes=!r.no&&/हां|\b(haan|han|yes|ji haan|sahi|bilkul)\b|सही|बिल्कुल|बिलकुल/.test(t); r.unsure=/पता नहीं|मालूम नहीं|pata nahi|not sure|don t know/.test(t); 
  r.one=/एक ही|एक दुकान|सिर्फ एक|अकेली|\b(ek hi|ek dukaan|ek dukan|sirf ek|one shop|one|single|just one)\b/.test(t); r.several=/मिलाकर|मिला के|दो दुकान|तीन दुकान|कई|दोनों|\b(milakar|mila ke|do dukaan|do dukan|do dukaanein|teen dukaan|kai|dono|several|two|both|added)\b/.test(t); return r; }
return {norm,amount,soundAlike,couldBe,kinds,sounds,answer,L,C};
});
