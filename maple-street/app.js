{
const $=i=>document.getElementById(i);
const IC={cal:'<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8 3v4M16 3v4"/>',res:'<rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 4h6v3H9zM9 12h6M9 16h4"/>',
 ins:'<path d="M12 3l8 3v6c0 5-3.500 7.500-8 9-4.500-1.500-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',next:'<path d="M9 5l7 7-7 7"/>',back:'<path d="M15 5l-7 7 7 7"/>',
 say:'<path d="M4 9v6h4l5 4V5L8 9zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/>'};
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
const TICK='<svg class="tick" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="30"/><path d="M18 31l9 9 16-19"/></svg>';

/* Made-up data. Dates are always near today. */
function tuesday(){const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()+5);while(d.getDay()!==2)d.setDate(d.getDate()+1);return +d}
const TIMES=[[0,'10:00 in the morning'],[2,'2:00 in the afternoon'],[3,'9:30 in the morning'],[6,'11:00 in the morning']];
const fmt=(ms,o)=>new Date(ms).toLocaleDateString('en-US',o);
const day=(off)=>{const d=new Date(S.base);d.setDate(d.getDate()+off);return +d};
const vd=v=>day(v.start+TIMES[v.t][0]);
const long=ms=>fmt(ms,{weekday:'long',month:'long',day:'numeric'});
const KINDS={checkup:['Yearly checkup','Dr. Ana Reyes'],eye:['Eye exam','Dr. Paul Kim'],hearing:['Hearing test','Dr. Joan Ellis']};
const RESULTS=[
 {id:'sugar',name:'Blood sugar test (A1c)',isNew:true,val:5.9,unit:'%',lo:4,hi:8,a:4,b:5.6,line:'A little high',usual:'4.0 to 5.6',what:'This test shows your average blood sugar over about 3 months.',say:'This is a little above the usual range. We will go over it together at your visit.'},
 {id:'cholesterol',name:'Total cholesterol',val:182,unit:'mg/dL',lo:100,hi:300,a:100,b:199,line:'In the usual range',usual:'under 200',what:'This test measures a type of fat in your blood.',say:'This looks good. Nothing new to do from this test.'},
 {id:'vitamin',name:'Vitamin D',val:38,unit:'ng/mL',lo:0,hi:100,a:30,b:100,line:'In the usual range',usual:'30 to 100',what:'This test shows how much vitamin D is in your blood.',say:'This looks good. We will check it again next year.'}];
const COVER=[
 {id:'checkup',name:'Yearly checkup',yes:'Yes, it is covered',cost:'$0',more:'Your plan pays for one checkup each year.'},
 {id:'flu',name:'Flu shot',yes:'Yes, it is covered',cost:'$0',more:'Your plan pays for one flu shot each season.'},
 {id:'eye',name:'Eye exam',yes:'Yes, it is covered',cost:'$20',more:'You pay $20. Your plan pays the rest.'},
 {id:'hearing',name:'Hearing test',yes:'Yes, it is covered',cost:'$25',more:'You pay $25. Your plan pays the rest.'},
 {id:'therapy',name:'Physical therapy',yes:'Yes, but ask first',cost:'$30 a visit',more:'Your plan must say yes before your first visit. We can ask them for you.'},
 {id:'dental',name:'Teeth cleaning',yes:'No, it is not covered',cost:'Full price',more:'This plan does not include dental care. A person can go over your choices with you.'}];

let S;
const fresh=()=>({base:tuesday(),ok:false,called:null,asked:{},visits:[{id:1,k:'checkup',start:0,t:0,ok:false},{id:2,k:'eye',start:21,t:0,ok:true}]});

/* Small pieces */
const btn=(a,t,c='',d='')=>`<button type="button" class="act ${c}" data-a="${a}" ${d}>${t}</button>`;
const link=(h,t,c='')=>`<a class="act ${c}" href="#${h}">${t}</a>`;
const top=(t,sub='',back)=>`<section class="top">${back?`<a class="back" href="#${back[0]}">${ic('back')}${back[1]}</a>`:''}<h1 tabindex="-1">${t}</h1>${sub?`<p>${sub}</p>`:''}</section>`;
const done=(t,body,acts)=>`<section class="top">${TICK}<h1 tabindex="-1">${t}</h1>${body}</section><div class="acts">${acts}</div>`;
const row=(h,lead,t,sub,tag='',ask=0)=>`<a class="row" href="#${h}">${lead}<div><b>${t}</b><span>${sub}</span>${tag?`<span class="tag ${ask?'ask':''}">${tag}</span>`:''}</div>${ic('next')}</a>`;
const cal=ms=>`<div class="cal" aria-hidden="true"><i>${fmt(ms,{month:'short'})}</i><b>${fmt(ms,{day:'numeric'})}</b></div>`;
const talk='speechSynthesis' in window;
const readBtn=()=>talk?btn('read',ic('say')+'<span>Read it to me</span>'):'';
const visit=id=>S.visits.find(v=>v.id==id);
const sorted=()=>S.visits.slice().sort((a,b)=>vd(a)-vd(b));
const times=(pre,start,skip)=>TIMES.map((t,i)=>i===skip?'':`<button type="button" class="row" data-a="${pre}" data-t="${i}">${cal(day(start+t[0]))}<div><b>${long(day(start+t[0]))}</b><span>${t[1]}</span></div>${ic('next')}</button>`).join('');

/* Pages. The address after # picks the page, so the phone's own back button works. */
const PAGES={
 home(){
  const v=sorted()[0],d=vd(v),n=RESULTS.filter(r=>r.isNew&&!S.asked['seen-'+r.id]).length;
  return`<section class="hero"><div><p>Hello, Mrs. Carter</p><h1 tabindex="-1">${v.ok?'You are all set for your visit':'Can you come to your visit?'}</h1><p class="when">${long(d)}<br>${TIMES[v.t][1]}</p><p>${KINDS[v.k][0]} with ${KINDS[v.k][1]}</p>
  <div class="acts">${v.ok?link('visit-'+v.id,'See what to bring')+link('change-'+v.id,'Change it'):btn('yes','Yes','',`data-id="${v.id}"`)+link('change-'+v.id,'No, change it')}</div></div>
  <div class="sheet" aria-hidden="true"><i>${fmt(d,{month:'long'})}</i><b>${fmt(d,{day:'numeric'})}</b>${fmt(d,{weekday:'long'})}</div></section>
  <section class="tiles"><a class="tile t-v" href="#visits">${ic('cal')}<b>Visits</b><span>You have ${S.visits.length} coming up.</span><u>See or book visits</u></a>
  <a class="tile t-r" href="#results">${ic('res')}<b>Test results</b><span>${n?n+' new result is ready.':'No new results.'}</span><u>See my results</u></a>
  <a class="tile t-i" href="#insurance">${ic('ins')}<b>Insurance</b><span>Your bill, your card, and what is covered.</span><u>See my insurance</u></a></section>
  <div class="foot"><div id="size" role="group" aria-label="Word size"><b>Word size</b>${['A','A','A'].map((a,i)=>`<button type="button" data-a="size" data-n="${i}" aria-pressed="${size===i}" aria-label="${['Large','Larger','Largest'][i]}">${a}</button>`).join('')}</div><button type="button" class="plain" data-a="reset">Start the demo over</button></div>`},
 visits:()=>top('Your visits','Tap a visit to see it or change it.')+`<div class="stack">${sorted().map(v=>row('visit-'+v.id,cal(vd(v)),KINDS[v.k][0],long(vd(v))+', '+TIMES[v.t][1],v.ok?'You are coming':'Can you come?',!v.ok)).join('')}</div><div class="acts">${link('book','Book a new visit','go')}</div>`,
 visit(id){const v=visit(id);if(!v)return PAGES.visits();
  return top(KINDS[v.k][0],`<span class="when">${long(vd(v))}<br>${TIMES[v.t][1]}</span>`,['visits','All visits'])
  +`<div class="acts">${v.ok?'':btn('yes','Yes, I can come','go',`data-id="${v.id}"`)}${link('change-'+v.id,'Change this visit')}</div>
  <div class="card"><h2>Where to go</h2><p>${KINDS[v.k][1]}<br>Maple Street Clinic, 100 Maple Street<br>Go in the front door. The desk is on your right.</p></div>
  <div class="card"><h2>What to bring</h2><ul><li>Your insurance card</li><li>A list of the medicines you take</li><li>${v.k==='eye'?'The glasses you wear now':'Any questions you have'}</li></ul></div>`},
 change(id){const v=visit(id);if(!v)return PAGES.visits();return top('Pick a new time',`Your visit now: ${long(vd(v))}, ${TIMES[v.t][1]}.`,['visit-'+v.id,'Keep this time'])+`<div class="stack">${times('move',v.start,v.t).replaceAll('data-a="move"',`data-a="move" data-id="${v.id}"`)}</div><p class="note">None of these work? Talk to a person and we will find a time.</p>`},
 set(id){const v=visit(id);if(!v)return PAGES.visits();return done('You are all set',`<p>${KINDS[v.k][0]} with ${KINDS[v.k][1]}</p><p class="when">${long(vd(v))}<br>${TIMES[v.t][1]}</p>`,link('visit-'+v.id,'See what to bring','go')+link('change-'+v.id,'Change it')+link('home','Go home'))},
 book:()=>top('What do you need?','Pick one. Then you will pick a time.',['visits','All visits'])+`<div class="stack">${Object.entries(KINDS).map(([k,a])=>row('when-'+k,'',a[0],'With '+a[1])).join('')}${row('help','','Something else','A person will help you')}</div>`,
 when:k=>KINDS[k]?top('Pick a time',KINDS[k][0]+' with '+KINDS[k][1],['book','Go back'])+`<div class="stack">${times('add',14,3).replaceAll('data-a="add"',`data-a="add" data-k="${k}"`)}</div>`:PAGES.book(),
 results:()=>top('Your test results','Tap a test to see it in plain words.')+`<div class="stack">${RESULTS.map(r=>row('result-'+r.id,'',r.name,(r.isNew?'New. ':'')+'From '+fmt(day(-26),{month:'long',day:'numeric'}),r.line,r.id==='sugar')).join('')}</div><p class="note">This page does not give medical advice. Your care team can answer your questions.</p>`,
 result(id){const r=RESULTS.find(r=>r.id===id);if(!r)return PAGES.results();S.asked['seen-'+id]=1;const p=x=>(x-r.lo)/(r.hi-r.lo)*100,v=S.visits.find(v=>v.k==='checkup');
  return top(r.line,r.name,['results','All results'])+`<div class="card"><p class="num">${r.val}<small>${r.unit}</small></p>
  <div class="scale" role="img" aria-label="Your number is ${r.val}. The usual range is ${r.usual}."><span class="ok" data-l="${p(r.a)}" data-w="${p(r.b)-p(r.a)}"></span><span class="pin" data-l="${p(r.val)}"></span><span class="you" data-l="${Math.max(12,p(r.val))}">You</span></div><p class="key">Usual range: ${r.usual}</p></div>
  <div class="card"><h2>What this test is</h2><p>${r.what}</p></div><div class="card"><h2>Note from Dr. Reyes</h2><p>${r.say}</p>${id==='sugar'&&v?`<p><b>Your visit: ${long(vd(v))}, ${TIMES[v.t][1]}.</b></p>`:''}</div>
  <div class="acts">${link('ask-'+id,'Ask the nurse a question','go')}${readBtn()}</div><p class="note">Sample result. Ranges can differ from lab to lab.</p>`},
 ask(id){const r=RESULTS.find(r=>r.id===id);if(!r)return PAGES.results();return top('What would you like to ask?',r.name,['result-'+id,'Go back'])+`<div class="stack">${['What does this number mean for me?','Should I do anything before my visit?','Can someone call me about this?'].map((q,i)=>`<button type="button" class="row" data-a="ask" data-id="${id}"><div><b>${q}</b></div>${ic('next')}</button>`).join('')}</div>`},
 asked:id=>done('The nurse has your question','<p>In a real clinic, a nurse would call you back. This is a demo, so nothing was sent.</p>',link('results','Back to my results','go')+link('home','Go home')),
 insurance:()=>top('Your insurance','Harbor Health Plan')+`<div class="stack">${row('bill','','You owe $36','See why, in plain words')}${row('card','','Show my card','For the front desk or the drug store')}${row('cover','','Is it covered?','Check before you go')}</div><p class="note">We will never text or call to ask for your card number or password.</p>`,
 bill:()=>top('You owe $36',`For your visit on ${fmt(day(-26),{month:'long',day:'numeric'})}. Pay by ${fmt(day(23),{month:'long',day:'numeric'})}.`,['insurance','Insurance'])+`<div class="card"><h2>Where the money goes</h2><div class="split" role="img" aria-label="Your plan paid $204 of the $240 price. You owe $36."><i data-w="85"></i><i data-w="15"></i></div>
  <p class="sum"><span>Price of the visit</span><b>$240</b></p><p class="sum"><span class="key plan">Your plan paid</span><b>$204</b></p><p class="sum"><b class="key owe">You owe</b><b>$36</b></p></div><div class="card"><h2>How to pay</h2><p>A paper bill comes in the mail. You can also pay with a person by phone. You cannot pay on this page.</p></div><div class="acts">${link('help','This looks wrong to me')}${readBtn()}</div>`,
 card:()=>top('Your card','Show this page at the front desk.',['insurance','Insurance'])+`<div class="idcard"><b>Harbor Health Plan</b><p><span>Name</span><b>Ruth Carter</b></p><p><span>Member number</span><b>SAMPLE 0142</b></p><p><span>Plan phone</span><b>555-0163</b></p></div><p class="note">Sample card. Not real insurance.</p>`,
 cover:()=>top('Is it covered?','Tap what you need.',['insurance','Insurance'])+`<div class="stack two">${COVER.map(c=>row('covered-'+c.id,'',c.name,c.yes)).join('')}</div>`,
 covered(id){const c=COVER.find(c=>c.id===id);if(!c)return PAGES.cover();const yes=c.yes[0]==='Y',k=KINDS[id];return top(c.yes,c.name,['cover','Check something else'])+`<div class="card"><h2>What you pay</h2><p class="num">${c.cost.split(' a ')[0]}${c.cost.includes(' a ')?'<small>a visit</small>':''}</p><p>${c.more}</p></div><div class="acts">${yes&&k?link('when-'+id,'Book this visit','go'):link('help','Talk to a person','go')}</div><p class="note">Sample plan. Not real coverage.</p>`},
 help:()=>top('Talk to a person','We are happy to help. No question is too small.')+`<div class="card"><p>Call us</p><p class="num">555-0142</p><p>Monday to Friday, 8:00 in the morning to 5:00 in the afternoon</p></div><h2>Want us to call you?</h2><div class="acts stack">${btn('call','Call me in the morning','','data-w="in the morning"')}${btn('call','Call me in the afternoon','','data-w="in the afternoon"')}</div><p class="note"><b>In an emergency, call 911.</b></p>`,
 called:()=>done(`We will call you ${S.called||'soon'}`,'<p>In a real clinic, a person would call your phone. This is a demo, so no call is coming.</p>',link('home','Go home','go')),
 code(arg,area){const r=area==='results';return top(r?'Open your test results':'Open your insurance','This is private, so we texted a code to your phone. We filled it in for you.')+`<div class="card filled">${TICK}<div><p>Your code</p><p class="num">4821</p></div></div><div class="acts">${btn('code',r?'Open my results':'Open my insurance','go')}${link('help','I need help')}</div><p class="note">You only do this once each time you come back.</p>`}
};
const AREA={visits:'visits',visit:'visits',change:'visits',set:'visits',book:'visits',when:'visits',results:'results',result:'results',ask:'results',asked:'results',insurance:'insurance',bill:'insurance',card:'insurance',cover:'insurance',covered:'insurance',home:'home'};
const TONE={visits:'--sky',results:'--lilac',insurance:'--peach'};

let size=0,at=0;
try{size=+localStorage.getItem('maple-size')||0}catch(e){}
const setSize=()=>{document.documentElement.className=size?'big'+size:''};
const hush=()=>{if(talk)speechSynthesis.cancel()};
function draw(first){
 hush();
 let[,p,arg]=location.hash.match(/^#([a-z]+)(?:-([a-z0-9]+))?$/)||[,'home'];
 if(!Object.hasOwn(PAGES,p)||p==='code')p='home';
 const area=AREA[p]||'';
 const page=!S.ok&&(area==='results'||area==='insurance')?'code':p;
 const m=$('main');m.style.setProperty('--tone',`var(${TONE[area]||'--sky'})`);
 m.innerHTML=PAGES[page](arg,area);
 m.querySelectorAll('[data-l]').forEach(e=>e.style.left=e.dataset.l+'%');
 m.querySelectorAll('.scale [data-w],.split [data-w]').forEach(e=>e.style.width=e.dataset.w+'%');
 m.querySelectorAll('.tile').forEach((e,i)=>e.style.background=`var(${['--sky','--lilac','--peach'][i]})`);
 $('nav').querySelectorAll('a').forEach(a=>a.hash==='#'+area?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 at=Date.now();
 if(first!==true){scrollTo(0,0);m.querySelector('h1').focus({preventScroll:true})}
}
const go=h=>{if(location.hash==='#'+h)draw();else location.hash=h};
const ACT={
 yes(d){visit(d.id).ok=true;go('set-'+d.id)},
 move(d){const v=visit(d.id);v.t=+d.t;v.ok=true;go('set-'+d.id)},
 add(d){const id=Math.max(...S.visits.map(v=>v.id))+1;S.visits.push({id,k:d.k,start:14,t:+d.t,ok:true});go('set-'+id)},
 code(){S.ok=true;draw()},
 ask(d){go('asked-'+d.id)},
 call(d){S.called=d.w;go('called')},
 size(d){size=+d.n;try{localStorage.setItem('maple-size',size)}catch(e){}setSize();document.querySelectorAll('#size button').forEach((b,i)=>b.setAttribute('aria-pressed',i===size))},
 reset(){S=fresh();go('home')},
 read(d,b){const l=b.querySelector('span');
  if(speechSynthesis.speaking){hush();l.textContent='Read it to me';return}
  const u=new SpeechSynthesisUtterance([...$('main').querySelectorAll('h1,h2,.top p,.card p,.key')].map(e=>e.innerText.trim()).join('. '));u.rate=.9;u.lang='en-US';
  u.onend=u.onerror=()=>{l.textContent='Read it to me'};l.textContent='Stop reading';speechSynthesis.speak(u)}
};
/* The short wait stops a double tap from pressing something on the next page. */
$('main').addEventListener('click',e=>{
 const b=e.target.closest('a,button');if(!b)return;
 if(Date.now()-at<350){e.preventDefault();return}
 if(b.dataset.a)ACT[b.dataset.a](b.dataset,b);
});
addEventListener('hashchange',draw);
function start(d){S=d&&d.S||fresh();setSize();draw(true)}
start();
}
