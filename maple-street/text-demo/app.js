{
const $=i=>document.getElementById(i), KEY='appt-test-v1';
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const TASK={1:'Confirm',2:'Change'};
const BRIEF={
 1:'You can go to your visit. Tell the clinic.',
 2:'You told the clinic you are coming. Now you need a different time. Change your visit.'};

/* Four made-up openings, always in the near future. The three not in use are offered. */
function firstTuesday(){const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()+5);while(d.getDay()!==2)d.setDate(d.getDate()+1);return +d}
const OPEN=[[0,'10:00 in the morning'],[2,'2:00 in the afternoon'],[3,'9:30 in the morning'],[6,'11:00 in the morning']];
const slot=i=>{const d=new Date(S.base);d.setDate(d.getDate()+OPEN[i][0]);
 return{day:d.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'}),name:d.toLocaleDateString('en-US',{weekday:'long'}),time:OPEN[i][1]}};

let S, rows=[], gone=null;
try{const r=JSON.parse(localStorage.getItem(KEY));if(Array.isArray(r))rows=r}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(rows))}catch(e){}};

function fresh(task,run){S={screen:run?'brief':task===2?'done':'text',base:firstTuesday(),visit:0,moved:false,back:'ask',run:run||null}}

/* Test log */
const secs=()=>Math.round((Date.now()-S.run.start)/100)/10;
function note(label){if(S.run&&S.run.start)S.run.log.push([secs(),label])}
function finish(ok){
 const r=S.run;if(!r)return;
 rows.unshift({id:Date.now(),p:r.p,round:r.round,task:r.task,ok,sec:r.start?secs():0,log:r.log,person:r.log.some(l=>l[1]==='Talk to a person'),helped:false,note:''});
 S.run=null;save();side();
}

/* Patient screens: one message, then the buttons that answer it */
function go(s){S.screen=s;draw()}
const ACT={
 start(){S.run.start=Date.now();go(S.run.task===2?'done':'text')},
 open(){note('Tapped the link');go('ask')},
 phone(){note('Talk to a person');S.from='text';go('person')},
 yes(){note('Yes, I can come');if(S.run&&S.run.task===1)finish(true);go('done')},
 no(){note('No, change it');S.back='ask';go('pick')},
 change(){note('Change my visit');S.back='done';go('pick')},
 pick(b){S.visit=+b.dataset.i;S.moved=true;note('Picked '+slot(S.visit).name);if(S.run&&S.run.task===2)finish(true);go('done')},
 back(){note('Went back');go(S.back)},
 call(){note('Pressed Call the clinic');go('calling')},
 home(){note('Went back');go(S.from||'ask')}
};
const btn=(a,html,c='',x='')=>`<button type="button" class="big ${c}" data-a="${a}" ${x}>${html}</button>`;
const msg=t=>`<div id="msg" tabindex="-1">${t}</div>`;
const when=()=>`<p class="when">${slot(S.visit).day}<br>${slot(S.visit).time}</p>`;
let last=0, wait=0;
function draw(){
 const s=S.screen,v=$('view');last=Date.now();clearTimeout(wait);wait=0;v.classList.remove('out');$('help').classList.remove('chosen');
 $('foot').hidden=['person','calling','brief','text'].includes(s);
 $('sub').hidden=s!=='text';
 v.innerHTML={
  text:()=>`<div id="msg" class="sms" tabindex="-1"><p>Hello, Mrs. Carter. You have a visit on</p>${when()}<p>Can you come? Tap here to answer:</p><button type="button" class="link" data-a="open">maplestreet.example</button><p>Or call a person:</p><button type="button" class="link" data-a="phone">555-0142</button></div>`,
  ask:()=>msg(`<p>Hello, Mrs. Carter.<br>Your visit is</p>${when()}<h2>Can you come?</h2>`)+btn('yes','Yes','go')+btn('no','No, change it'),
  pick:()=>msg('<h2>Pick a new time</h2>')+[0,1,2,3].filter(i=>i!==S.visit).map(i=>btn('pick',`${slot(i).day}<small>${slot(i).time}</small>`,'',`data-i="${i}"`)).join('')+btn('back','Go back','back'),
  done:()=>msg(`<svg id="tick" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="30"/><path d="M18 31l9 9 16-19"/></svg><h2>${S.moved?'Your visit is changed.':'You are all set.'}</h2><p>We will see you</p>${when()}`)+btn('change','Change my visit'),
  person:()=>msg('<h2>Talk to a person</h2><p>We are happy to help.</p><p class="when">555-0142</p>')+btn('call','Call the clinic','go')+btn('home','Go back','back')+'<p>In an emergency, call 911.</p>',
  calling:()=>msg('<h2>Your phone would call the clinic now.</h2><p>This is a demo. No real call is made.</p>')+btn('home','Go back','go'),
  brief:()=>msg(`<h2>Pretend you are Mrs. Carter.</h2><p>${BRIEF[S.run.task]}</p>`)+btn('start','Start','go')
 }[s]();
 v.scrollTop=0;
 if(!document.body.classList.contains('tester'))$('msg').focus({preventScroll:true});
 live();
}
/* Show the tap landed, fade out, then move on. Drawing a screen cancels a waiting tap. */
function press(b,act){
 if(wait||Date.now()-last<400)return;
 b.classList.add('chosen');$('view').classList.add('out');wait=setTimeout(act,300);
}
/* The short wait stops a double tap from pressing a button on the next screen. */
$('view').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)press(b,()=>ACT[b.dataset.a](b))});
$('help').addEventListener('click',()=>press($('help'),()=>{note('Talk to a person');S.from=S.screen;go('person')}));

/* Tester panel */
const tester=on=>{document.body.classList.toggle('tester',on);$('toggle').textContent=on?'Back to phone':'For testers';if(!on)draw()};
$('toggle').addEventListener('click',()=>tester(!document.body.classList.contains('tester')));
const begin=task=>{if(S.run&&S.run.start)finish(false);fresh(task,{p:$('who').value,round:$('round').value,task,start:0,log:[]});draw();tester(false)};
$('t1').addEventListener('click',()=>begin(1));
$('t2').addEventListener('click',()=>begin(2));
$('free').addEventListener('click',()=>{if(S.run&&S.run.start)finish(false);fresh(1);draw();tester(false)});
$('stop').addEventListener('click',()=>{if(S.run.start)finish(false);fresh(1);draw()});
$('resume').addEventListener('click',()=>tester(false));
function live(){$('live').hidden=!S.run;if(S.run)$('liveText').textContent=`Person ${S.run.p}, ${TASK[S.run.task].toLowerCase()} task: ${S.run.start?'in progress':'waiting for them to press Start'}.`}
const outcome=r=>!r.ok?'Not finished':r.helped?'Finished with help':'Finished';
function pause(r){let a=0,best=null;for(const[t,l]of r.log){if(!best||t-a>best[0])best=[t-a,l];a=t}
 if(!r.ok&&(!best||r.sec-a>best[0]))best=[r.sec-a,'stopping'];
 return best?`${Math.round(best[0])} sec before “${best[1]}”`:'none'}
function sumLine(){
 if(!rows.length)return'Nothing recorded yet. Results are saved only in this browser, on this device.';
 return[...new Set(rows.map(r=>r.round))].sort().map(n=>`Round ${n}: `+[1,2].map(t=>{const a=rows.filter(r=>r.round===n&&r.task===t);if(!a.length)return'';
  const g=a.filter(r=>r.ok&&!r.helped).length;return`${TASK[t].toLowerCase()}, ${g} of ${a.length} finished without help`}).filter(Boolean).join('; ')+'.').join(' ');
}
function side(){
 $('sum').textContent=sumLine();$('copy').hidden=!rows.length;$('undo').hidden=!gone;
 $('list').innerHTML=rows.map(r=>`<div class="res"><b>Person ${esc(r.p)}, round ${esc(r.round)}: ${TASK[r.task]}</b>
 <p><span id="o${r.id}">${outcome(r)}</span> in ${Math.round(r.sec)} seconds${r.person?'. Pressed Talk to a person':''}</p>
 <p>Longest pause: ${esc(pause(r))}</p><p>Steps: ${esc(r.log.map(l=>l[1]).join(' → ')||'none')}</p>
 <label class="chk"><input type="checkbox" id="h${r.id}" data-h="${r.id}" ${r.helped?'checked':''}>I helped them</label>
 <label>Where they got stuck<textarea rows="2" id="n${r.id}" data-n="${r.id}" placeholder="What they said or did. No names.">${esc(r.note)}</textarea></label>
 <button class="plain" type="button" data-x="${r.id}">Remove this result</button></div>`).join('');
}
$('list').addEventListener('input',e=>{const d=e.target.dataset,r=rows.find(r=>r.id==(d.n||d.h));if(!r)return;
 if(d.n)r.note=e.target.value;else{r.helped=e.target.checked;$('o'+r.id).textContent=outcome(r);$('sum').textContent=sumLine()}save()});
$('list').addEventListener('click',e=>{const x=e.target.dataset.x;if(!x)return;const i=rows.findIndex(r=>r.id==x);gone=[i,rows.splice(i,1)[0]];save();side()});
$('undo').addEventListener('click',()=>{rows.splice(gone[0],0,gone[1]);gone=null;save();side()});
$('copy').addEventListener('click',async()=>{
 const text=[sumLine(),...rows.slice().reverse().map(r=>`Round ${r.round}, person ${r.p}, ${TASK[r.task]}: ${outcome(r)}, ${Math.round(r.sec)} sec. Pressed Talk to a person: ${r.person?'yes':'no'}. Longest pause: ${pause(r)}. Steps: ${r.log.map(l=>l[1]).join(' > ')}. Notes: ${r.note||'none'}`)].join('\n');
 try{await navigator.clipboard.writeText(text);$('copy').textContent='Copied';setTimeout(()=>$('copy').textContent='Copy results',1500)}
 catch(e){$('out').hidden=false;$('out').value=text;$('out').select()}});

function start(d){
 if(d&&d.S&&'moved' in d.S){S=d.S;$('who').value=d.who;$('round').value=d.round}else fresh(1);
 side();if(d&&d.t)tester(true);draw();
}
start();
}
