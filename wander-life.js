'use strict';
// Personal histories and household life share the existing clock, decision menu, diary and save.
const LIFE_YEAR = 28;
const TOWNS = ['Lyon','Utrecht','Porto','Turin','Galway','Gdansk'];
/* ---------------- Life dreams ---------------- */
// re, fit: whom it suits · cost and work: money and sessions · steps: what is reached after each quarter · bad: what can go wrong · end: the big moment · leave: it can end with moving out
const DREAMS = {
  bakery:{name:'Open a bakery',task:'test a recipe',cost:850,work:16,re:/café|barista|bakery|chef|bak(?:e|ing)/i,fit:s=>has(s,'Foodie')?1:-.2,steps:['The bread is good enough to sell','Found a small shop with an old oven','The first customers ordered in advance'],bad:['A whole batch burned','The shop costs more than expected'],end:'The bakery is open. The first loaf was sold at seven in the morning.'},
  book:{name:'Publish a book',task:'write a chapter',cost:260,work:24,re:/writer|illustrat|book/i,fit:s=>.8*big5(s).O-.2*big5(s).E,steps:['The first part is written','The whole story stands','A publisher wants to read it'],bad:['A publisher said no','A whole chapter had to go'],end:'The book is printed. It smells of paper and it has my name on it.'},
  house:{name:'Buy a house',task:'research properties',cost:1400,work:12,re:/\bown (?:house|home)\b/i,fit:s=>.6*big5(s).C,leave:'a small house of my own',steps:['Know exactly what the house must have','The bank is willing to talk','Found a house with a pear tree'],bad:['Somebody else bought the house','The roof of the house turned out to be rotten'],end:'The keys of the house are in my hand.'},
  marathon:{name:'Run a marathon',task:'train for the marathon',cost:180,work:22,re:/\brun(?:s|ner|ning)?\b|marathon|trainer|athlet/i,fit:s=>has(s,'Athletic')||has(s,'Energetic')?1.1:-.8,steps:['Ran ten kilometres without a stop','Ran a half marathon','Got a start number'],bad:['A sore ankle, two weeks without running','Had to stop halfway'],end:'I ran the whole marathon. Forty-two kilometres!'},
  album:{name:'Record an album',task:'work on a song',cost:420,work:20,re:/music|sing(?:s|er|ing)\b|guitar|piano|band\b|\bDJ\b/i,fit:s=>.5*big5(s).O+.1*big5(s).E-.3,steps:['The first song is finished','Six songs are ready','A small studio is booked'],bad:['The best song sounds like an old one','The recording was lost'],end:'The album is out. Ten songs, all mine.'},
  exhibition:{name:'Have an exhibition',task:'make a picture',cost:380,work:18,re:/paint|artist|photograph|draw|sculpt|design/i,fit:s=>.7*big5(s).O-.2,steps:['Ten pictures that belong together','A gallery came to look','The date is set'],bad:['The gallery changed its mind','The best picture was ruined by water'],end:'The exhibition opened, and strangers stood in front of my pictures.'},
  study:{name:'Get a second degree',task:'study for the course',cost:620,work:26,re:/scien|professor|teacher|stud(?:y|ies|ious)|research|curious/i,fit:s=>.5*big5(s).C+.4*big5(s).O-.2,steps:['Passed the first exam','Halfway through the course','Only the final paper is left'],bad:['Failed an exam','The paper has to be written again'],end:'I have my second degree. I passed!'},
  company:{name:'Start a company',task:'work on the business plan',cost:900,work:20,re:/developer|engineer|business|entrepreneur|startup|ambitio/i,fit:s=>.4*big5(s).C+.4*big5(s).E-.1,steps:['The idea fits on one page','The first person wants to pay for it','The papers are at the office'],bad:['A bigger company had the same idea','The first customer cancelled'],end:'My company exists. It has a name, a stamp and a customer.'},
  abroad:{name:'Live abroad for a year',task:'prepare the year abroad',cost:1100,work:14,re:/travel|adventur|abroad|explor/i,fit:s=>.8*big5(s).O-.3*big5(s).N-.1,leave:'a year in another country',steps:['Know which country it will be','Can order a meal in the language','Found a room over there'],bad:['The papers were refused the first time','The room over there is gone'],end:'Everything is ready for the year abroad.'},
  shelter:{name:'Start an animal shelter in the country',task:'plan the animal shelter',cost:1200,work:16,re:/animal|\bvet\b|\bdogs?\b|\bcats?\b/i,fit:s=>has(s,'Animal Lover')?1.2:-.9,leave:'an old farm for the animals',steps:['Learned what the animals need','A farmer has an empty barn','The first helpers signed up'],bad:['The barn is too wet for animals','The village asked for more papers'],end:'The shelter has a sign, a fence and room for twelve animals.'},
  garden:{name:'Win the garden prize',task:'work on the garden plan',cost:240,work:16,re:/garden|plant|flower|botan/i,fit:s=>has(s,'Outdoorsy')?.7:-.4,steps:['Know every plant by name','The first roses are flowering','The jury has the garden on its list'],bad:['The snails ate half of it','A late frost'],end:'The garden won the prize. There is a ribbon on the roses.'},
  language:{name:'Speak three languages',task:'practise a language',cost:160,work:24,re:/language|translat|linguist/i,fit:s=>.4*big5(s).O+.3*big5(s).C-.2,steps:['Can talk about the weather in the second one','Read a whole book in it','Dreamt in the third one'],bad:['Mixed up two languages in front of everybody','Forgot half of the words'],end:'I talked a whole evening in three languages, and everybody understood me.'},
  stage:{name:'Stand on a stage',task:'practise for the stage',cost:220,work:18,re:/actor|theat|comed|perform|stage/i,fit:s=>.8*big5(s).E-.3*big5(s).N-.1,steps:['Know the whole text by heart','Played for five friends','Got a small part'],bad:['Forgot the text at the rehearsal','Somebody else got the part'],end:'I stood on the stage, and they clapped for a long time.'},
  family:{name:'Bring the whole family to one table',task:'organise the family day',cost:300,work:12,re:/family|grand(?:mother|father|ma|pa)/i,fit:s=>.7*big5(s).A-.2*big5(s).O,steps:['Everybody has been asked','Two who did not speak will both come','A long table is found'],bad:['Three of them cancelled','The date does not suit anybody'],end:'The whole family sat at one long table, and nobody wanted to go home.'},
  cabin:{name:'Buy a cabin for the weekends',task:'look for a cabin',cost:1300,work:12,re:/quiet|solitude|nature|forest|lake/i,fit:s=>-.7*big5(s).E-.1,steps:['Know which lake it will be','Saw a cabin with a stove','The price is agreed'],bad:['The cabin was sold to somebody else','The bridge to it is broken'],end:'The cabin is mine. It has a stove, a lake and no neighbours.'}
};
function pickDream(s,not=[]) {const p=String(s.persona||'');return Object.keys(DREAMS).filter(k=>!not.includes(k)).map(k=>[k,(DREAMS[k].re.test(p)?1.6:0)+DREAMS[k].fit(s)+.6*quirk(s,'dream:'+k)]).sort((a,b)=>b[1]-a[1])[0][0];}
const seen={at:performance.now(),always:false};       // is anybody looking? The big moments wait for it
const watching=()=>!world.away&&(seen.always||document.visibilityState!=='hidden'&&performance.now()-seen.at<600000);
for(const e of ['pointerdown','pointermove','keydown','wheel'])try{window.addEventListener(e,()=>{seen.at=performance.now();},{passive:true});}catch{}
// b.wish is the dream; b.dream stays one of the first three, so that an older version of the game can still open the save
const dreamKey=b=>DREAMS[b.wish]?b.wish:DREAMS[b.dream]?b.dream:'book',oldKey=k=>['bakery','book','house'].includes(k)?k:'book',dreamOf=s=>DREAMS[dreamKey(biography(s))],dreamRests=b=>b.dreamRest!=null&&dayIndex()<b.dreamRest;
const dreamReady=s=>{const b=biography(s),d=dreamOf(s);return !b.fulfilled&&!dreamRests(b)&&b.work>=d.work&&b.fund>=d.cost;};
const quarterOf=(b,d)=>Math.min(3,Math.floor(4*b.work/d.work));
function dreamWork(s,helper=null) {       // one session, and what comes of it
  const b=biography(s),d=dreamOf(s),{C,N}=big5(s),was=quarterOf(b,d);b.dreamDay=dayIndex();
  const deposit=Math.max(0,Math.min(45,d.cost-b.fund,Math.floor(freeMoney(s)-80)));if(deposit)b.fund+=spend(s,deposit,'Dream fund: '+d.name,'home');
  if(b.work>1&&b.work<d.work&&!world.away&&Math.random()<.075-.025*C-(helper?.03:0)&&dayIndex()-(b.setDay??-9)>=3){b.setDay=dayIndex();b.work-=Math.min(b.work,randi(1,2));b.doubt=(b.doubt||0)+1+(N>.4?.5:0);const t=pick(d.bad);b.setback=t;s.needs.stress=clamp(s.needs.stress+7,0,100);addMoodlet(s,'dream_setback');noteLife(s,'A setback for my dream, '+lowFirst(d.name)+'. '+t+'.','goal');return;}
  b.work=Math.min(d.work,b.work+1);const q=quarterOf(b,d);
  if(q>was&&q<4&&!(b.steps||[]).includes(q)){(b.steps||=[]).push(q);b.doubt=Math.max(0,(b.doubt||0)-1);addMoodlet(s,'dream_step');noteLife(s,'A step nearer to my dream, '+lowFirst(d.name)+': '+lowFirst(d.steps[q-1])+'.','goal');if(helper)tie(s,helper,'dream','worked on '+s.name+'\'s dream together',20);}
  else remember(s,'I made time to '+d.task+(helper?' with '+helper.name:'')+(deposit?' and set aside '+cash$(deposit):'')+'.',{type:'goal'});
}
function newDream(s,k,keepMoney=true) {const b=biography(s);(b.dreamsPast||=[]).push({k:dreamKey(b),done:!!b.fulfilled,d:dayIndex()});if(b.dreamsPast.length>6)b.dreamsPast.shift();b.wish=k;b.dream=oldKey(k);b.work=0;if(!keepMoney)b.fund=0;giveBack(s,b.fund-DREAMS[k].cost);b.fulfilled=false;b.steps=[];b.doubt=0;b.setback=null;b.dreamRest=null;}
function giveBack(s,n){const b=biography(s);n=Math.min(b.fund,Math.round(n));if(n>0){b.fund-=n;earn(s,n,'Back from the dream fund');}}
function dreamDoubt(s) {       // after several setbacks they think it over: go on, dream of something else, or let it go for a while
  const b=biography(s),d=dreamOf(s),{C,O,N}=big5(s),other=pickDream(s,[dreamKey(b),...(b.dreamsPast||[]).map(x=>x.k)]);b.doubt=0;
  const own=()=>{const v={on:.5+.5*C+.6*b.work/d.work,change:.45+.5*O+.3*quirk(s,'change:'+dreamKey(b)),rest:.35+.5*N};return [Object.keys(v).sort((x,y)=>v[y]-v[x])[0],''];};
  ponder('dream:'+s.id,s,()=>({icon:'🌱',title:'What becomes of the dream',about:'Your dream is: '+lowFirst(d.name)+'. You did '+b.work+' of '+d.work+' steps. Lately it went badly: '+lowFirst(b.setback||'nothing worked')+'. This is not about a house rule, it is only about you.',options:[['on','Go on, now more than ever'],['change','Dream of something else: '+lowFirst(DREAMS[other].name)],['rest','Let it go for now']]}),own,(k,why)=>{
    const w=why&&why.length>5?' “'+why.slice(0,140)+'”':'';if(k==='on'){s.needs.stress=clamp(s.needs.stress-4,0,100);return noteLife(s,'I thought about giving up, but I go on: '+lowFirst(d.name)+'.'+w,'goal');}
    if(k==='change'){const old=d.name;newDream(s,other);return noteLife(s,'I have a new dream: '+lowFirst(DREAMS[other].name)+'. The old one, '+lowFirst(old)+', was not mine any more.'+w,'goal');}
    b.dreamRest=dayIndex()+randi(14,24);giveBack(s,b.fund/2);noteLife(s,'I let my dream go for now: '+lowFirst(d.name)+'. Half of the money came back.'+w,'goal');});
}
function dreamTrue(s) {       // the big moment. It waits until somebody is looking
  const b=biography(s),d=dreamOf(s);if(!dreamReady(s)||s.conv||!isHere(s)||s.leaving||atWork(s)||sleeping(s)||['passed_out','meltdown'].includes(s.activity)||minuteOfDay()<540||minuteOfDay()>1290||!watching())return false;
  b.fulfilled=true;b.dreamEnd=dayIndex();b.fund=0;addMoodlet(s,'dream_true');s.needs.stress=clamp(s.needs.stress-20,0,100);s.thought={icon:'🌟',text:d.end};noteLife(s,'My dream has come true: '+lowFirst(d.name)+'. '+d.end,'goal');addLog('system','🌟 '+s.name+'\'s dream has come true: '+lowFirst(d.name)+'!',s);
  for(const o of residents())if(o!==s){const f=relOf(o,s).f;if(f>10){nudge(o,s,1.5);o.thought={icon:'🎉',text:s.name+' really did it!'};}remember(o,s.name+'\'s dream has come true: '+lowFirst(d.name)+'.',{type:'friends'});}
  if(d.leave&&!household.move&&residents().length>=3&&!residents().some(o=>o.id===s.partnerId)&&!familyChildren(s).length)leaveForDream(s,d);else if(residents().length>1)makeCalendar(s,'a party for '+s.name+'\'s dream',300);
  return true;
}
function leaveForDream(s,d) {       // go there, or stay with the others
  const q=homePull(s,s),own=()=>[q.leave+6+16*quirk(s,'go:'+s.name)>q.stay-6?'go':'stay',''];
  ponder('dreamgo:'+s.id,s,()=>({icon:'🧳',title:'Go, or stay',about:'Your dream has come true: '+d.leave+' is waiting. You would leave this house and the people in it. This is not about a house rule, it is only about you.',options:[['go','Go: move out in two days'],['stay','Stay here with the others, and go there now and then']]}),own,(k,why)=>{
    if(k==='go'&&!household.move&&!s.guest){planMove(s,'out',null,null);household.move.why=['my dream has come true: '+d.leave,'a dream has come true: '+d.leave.replace(/\bmy own\b/,pr(s).their+' own')];return noteLife(s,'I am going: '+d.leave+'. I will miss this house.'+(why&&why.length>5?' “'+why.slice(0,140)+'”':''),'goal');}
    noteLife(s,'I stay in this house, with my dream in my pocket: '+d.leave+'.','goal');makeCalendar(s,'a party for '+s.name+'\'s dream',300);});
}
function dreamChoices(s,once,targets) {
  if(s.guest)return;const b=biography(s),d=dreamOf(s);
  if(!b.fulfilled&&!dreamRests(b)&&!dreamReady(s)){const late=dayIndex()-(b.dreamDay??dayIndex());
    once('lifedream',(b.work>=d.work?'Save money for':cap(d.task)+' toward')+' your dream: '+lowFirst(d.name),b.work>=d.work?48:59+Math.min(6,late),()=>{idleWith(s,'🌱',cap(d.task),35);s.label=cap(d.task);dreamWork(s);},480);
    if((b.doubt||0)>=2.5&&!s.conv)dreamDoubt(s);}
  const o=targets.find(o=>!o.guest&&relOf(s,o).f>=35&&!biography(o).fulfilled&&!dreamRests(biography(o))&&biography(o).work<dreamOf(o).work&&readyForPlans(o));
  if(o)once('helpdream','Help '+o.name+' to '+dreamOf(o).task+' for the dream: '+lowFirst(dreamOf(o).name),44+9*big5(s).A+relOf(s,o).f/12,()=>{if(!readyForPlans(o))return idleWith(s,'🙂',o.name+' is busy now.',4);for(const p of [s,o]){idleWith(p,'🌱',cap(dreamOf(o).task),30);p.label=p===o?cap(dreamOf(o).task):'Helping '+o.name;}dreamWork(o,s);nudge(o,s,2);nudge(s,o,1);remember(s,'I helped '+o.name+' to '+dreamOf(o).task+'.',{type:'friends'});},2880);
}
function dreamDay(s) {       // after a while there is room for a new dream
  const b=biography(s);if(s.guest||world.away)return;if(b.fulfilled&&dayIndex()-(b.dreamEnd??(b.dreamEnd=dayIndex()))>=21){const k=pickDream(s,[dreamKey(b),...(b.dreamsPast||[]).map(x=>x.k)]);newDream(s,k,false);noteLife(s,'I have a new dream: '+lowFirst(DREAMS[k].name)+'.','goal');}
  else if(b.dreamRest!=null&&dayIndex()>=b.dreamRest){b.dreamRest=null;noteLife(s,'I think about my old dream again: '+lowFirst(dreamOf(s).name)+'.','goal');}
}
function dreamTick(){for(const s of residents())if(dreamReady(s)&&dreamTrue(s))break;}
const dreamFact=s=>{const b=biography(s),d=dreamOf(s);return 'Dream: '+lowFirst(d.name)+(b.fulfilled?', and it has come true':dreamRests(b)?', let go for now':'; '+b.work+'/'+d.work+' steps, $'+Math.round(b.fund)+' of $'+d.cost+' saved')+(b.setback&&dayIndex()-(b.setDay??-9)<4?'; a setback: '+lowFirst(b.setback):'')+'.';};
function dreamLines(s) {
  const b=biography(s),d=dreamOf(s),q=quarterOf(b,d),past=(b.dreamsPast||[]).map(x=>(x.done?'🌟 ':'🍂 ')+DREAMS[x.k]?.name+(x.done?' · came true':' · let go'));
  return [b.fulfilled?'🌟 '+d.end:dreamRests(b)?'🍂 Let go for now':b.work+' of '+d.work+' sessions · '+cash$(b.fund)+' of '+cash$(d.cost)+' saved',...(b.fulfilled?[]:d.steps.map((x,i)=>(q>i?'✓ ':'○ ')+x)),...(!b.fulfilled&&dreamReady(s)?['✨ Everything is ready. The big moment comes when you are looking']:[]),...(b.setback&&!b.fulfilled?['Last setback: '+b.setback]:[]),...past];
}

function biography(s) {
  if (s.biography) return s.biography;
  const wish = pickDream(s), dream = oldKey(wish);
  const taken=new Set(everyone().flatMap(o=>[o.name,...(o.biography?.contacts||[]).map(c=>c.name)])),names=shuffle(['Lou','Romy','Sasha','Noor','Camille','Ivo','Ellis','Jo',...FAMILY_NAMES]).sort((a,c)=>taken.has(a)-taken.has(c));
  return s.biography = {town:pick(TOWNS),age:s.job?.key==='retired'?randi(60,71):randi(23,48),birthday:randi(0,LIFE_YEAR-1),
    contacts:['parent','sibling','ex'].map((role,i)=>({role,name:names[i],id:null})), kin:[], exes:[], dates:[], married:null,
    dream, wish, fund:0, work:0, fulfilled:false, secret:'Nothing at the moment.', confidant:null, public:false,
    dish:pick(['vegetable stew','mushroom pasta','lentil soup','potato gratin']),skill:randi(1,4),
    rhythm:has(s,'Night Owl')?'night owl':has(s,'Energetic')?'early bird':quirk(s,'rhythm')+.6*big5(s).C+(s.job&&JOBS[s.job.key]?.start<9?.5:s.job&&JOBS[s.job.key]?.start>12?-.4:0)>=0?'early bird':'night owl',
    gymDay:randi(0,5), used:{}, phone:[], visitMinutes:0, fatigueDays:0, strain:null};
}
function householdLife() {
  return household.dailyLife ||= {stock:Math.max(12,residents().length*4),pantry:null,children:[],calendar:[],fault:null,weather:null,live:true,sky:2,days:0};
}
function noteLife(s,text,type='daily') {
  remember(s,text,{type});
  addLog('event',esc(s.name)+' · '+esc(text),s);
}
function sendText(from,to,body) {
  const name=x=>typeof x==='string'?x:x.name;
  const entry={t:Math.floor(world.minutes),from:name(from),to:name(to),body};
  for (const x of [from,to]) if (typeof x!=='string') {
    const list=biography(x).phone; list.push(entry); if(list.length>90) list.shift();
  }
}
function relatives(a,b) {
  const x=a.biography,y=b.biography;
  return !!(x?.kin.includes(b.id)||y?.kin.includes(a.id)||x?.parents?.some(id=>y?.parents?.includes(id)));
}
/* ---------------- Family and past: written once for everybody, then it only grows ---------------- */
// d: how the family member is · good, bad, none: what they say to good news, bad news or none
const NATURE={
  warm:{d:'warm',good:['I am so proud of you!','You deserve it, all of it.'],bad:['Oh, my dear. I wish I could sit next to you now.','Come home for a day whenever you want.'],none:['It is just good to hear your voice.']},
  worrier:{d:'always a little worried',good:['How lovely! But do not overdo it.'],bad:['I knew something was wrong. Do you eat enough?','Call me tomorrow, or I will not sleep.'],none:['Is everything really all right? You sound tired.']},
  joker:{d:'always joking',good:['Look at you! Shall I tell the newspapers?'],bad:['Shall I come over and be loud at somebody?','That is awful. Do you want to hear a bad joke? You get it anyway.'],none:['Nothing new? I will invent something for the family, then.']},
  strict:{d:'strict, but fair',good:['Good. Now keep it up.'],bad:['It happens. What are you going to do about it?'],none:['Well, no news is good news. Do you save some money?']},
  distant:{d:'a person of few words',good:['Good for you.'],bad:['Hm. That is not nice.'],none:['Right. Well. Take care.']},
  dreamer:{d:'full of plans',good:['You see? Everything finds its way.'],bad:['One day you will laugh about it. Not today, I know.'],none:['I was just thinking that we should all go to the sea together.']}
};
// something in the life of a family member, told bit by bit over several calls
const FAMILY_NEWS={
  dance:['I started a dance class, can you imagine?','We practise for a small show. I am terrible at it.','The show was lovely. I forgot two steps and nobody noticed.'],
  roof:['The roof leaks a little.','They put a new roof on, and there is dust in my soup.','The roof is done. It rained all night, and I slept like a baby.'],
  dog:['There is a dog in the street that follows me home.','The dog sleeps on my sofa now. Only for a few days, I said.','The dog stays. The name is Biscuit.'],
  course:['I am learning Italian.','I ordered a coffee in Italian today, and it worked!','I passed the exam. Next year I go to Italy.'],
  garden:['I am planting tomatoes this year.','The snails love my tomatoes.','I have so many tomatoes that the neighbours hide from me.'],
  jobnews:['There is a lot of change at my work.','They asked me to lead a small team. I have to think about it.','I said yes, and I like it more than I expected.'],
  attic:['I am clearing out the attic.','I found your old school drawings. The horse looks like a table.','The attic is empty, and your drawings are on my wall.'],
  knee:['My knee hurts when I take the stairs.','I have exercises for the knee now. I do most of them.','The knee is much better. I walked to the market and back.'],
  choir:['I joined the choir in our street.','We sing too loudly, but we sing together.','We sang in the big church. I cried a little, do not tell anybody.']
};
const QUARRELS=['about money that was never paid back','because I left without a real goodbye','about a promise that was not kept','about how I live my life'];
// the past: t(s) says how well it fits the person
const CHILDHOOD=[
  [s=>big5(s).O,'As a child I drew on everything, even on the kitchen wall.'],[s=>has(s,'Foodie')?2:/cook|bak|barista|chef/i.test(s.persona||'')?2:-.6,'As a child I stood on a chair next to the cooker and was allowed to stir.'],
  [s=>-big5(s).E,'As a child I had a secret place behind the garden shed, with a blanket and a torch.'],[s=>big5(s).E,'As a child I knew everybody in our street, and everybody knew me.'],
  [s=>big5(s).C,'As a child I kept lists of everything: birds, number plates, clouds.'],[s=>big5(s).N,'As a child we moved house three times, and I always had to find new friends.'],
  [s=>big5(s).A,'As a child I brought every lost animal home with me.'],[s=>has(s,'Athletic')||has(s,'Energetic')?2:-.4,'As a child I ran everywhere. Nobody ever saw me walk.'],[s=>/book|writ|read/i.test(s.persona||'')||has(s,'Bookworm')?2:-.4,'As a child I read under the covers until the batteries were empty.']];
const YOUTH=[
  [s=>big5(s).O,'At twenty I travelled for a summer with one bag and very little money.'],[s=>big5(s).C,'I had two jobs while I was studying, and I am still proud of it.'],[s=>-big5(s).C,'I started a study, stopped it, and started something completely different.'],
  [s=>big5(s).E,'I sang in a small band for two years. We played in eleven cafés.'],[s=>big5(s).N,'I failed an important exam once, and it took me a year to talk about it.'],[s=>big5(s).A,'When I was twenty-one I looked after somebody in the family who was ill for a long time.'],[s=>-big5(s).A,'I once walked out of a job on the first day, and I would do it again.']];
const CAME=[
  [s=>big5(s).E,'I moved into a shared house because an empty flat is too quiet for me.'],[s=>-big5(s).E*.7,'I moved into a shared house because I was getting too used to being alone.'],[s=>moneyStyle(s)==='saver'?1:.1,'I moved into a shared house to save money for something of my own.'],
  [s=>biography(s).contacts.some(c=>c.role==='ex')?.7:-9,'I moved here after {ex} and I broke up. I needed a new beginning.'],[s=>big5(s).O*.8,'I moved here because I wanted to live with people who are not like me.']];
const fits=(L,s)=>L.map(([t,x],i)=>[t(s)+.5*quirk(s,'past:'+x.slice(0,24)),x]).sort((a,b)=>b[0]-a[0])[0][1];
const FAMILY_NAMES=['Alix','Wout','Marthe','Robin','Edda','Remy','Tine','Bas','Oona','Willem','Fien','Rosa','Gust','Lien','Achille','Marcel','Odette','Kaat','Ward','Simone','Leon','Nele','Pia','Arno','Josse','Greet','Emile','Lena','Warre','Stella','Tibo','Agnes'];
const kinOf=s=>biography(s).contacts;
function familyOf(s) {       // fills only what is missing, once
  const b=biography(s);settleKin(b);if(b.family)return b.contacts;b.family=1;if(b.parents?.length&&!b.contacts.length)return b.contacts;       // grown up in this house: the family lives here
  const names=new Set([...everyone().map(o=>o.biography?.workMate?.n),...everyone().map(o=>o.name),...everyone().flatMap(o=>o.biography?.contacts?.map(c=>c.name)||[])]),name=()=>{const l=FAMILY_NAMES.filter(n=>!names.has(n)),n=l.length?pick(l):null;if(n)names.add(n);return n;};
  const say=/\b(grand(?:mother|father|ma|pa|parents?)|granny)\b/i.test(s.persona||''),add=role=>{const n=name();if(n&&!b.contacts.some(c=>c.name===n))b.contacts.push({role,name:n,id:null});};
  if(!s.guest){if(quirk(s,'parent2')>-.3)add('parent');if((say||quirk(s,'grand')>.35)&&b.age<45)add('grandparent');}
  const old=!s.guest&&quirk(s,'quarrel')+.5*big5(s).N-.4*big5(s).A>.25?b.contacts.find(c=>c.role==='sibling')||b.contacts.find(c=>c.role==='parent'):null;
  for(const c of b.contacts){c.nature||=pick(Object.keys(NATURE));c.age||=c.role==='parent'?b.age+randi(22,34):c.role==='grandparent'?b.age+randi(46,54):Math.max(19,b.age+randi(-6,6));c.close??=c===old?-.6:c.role==='ex'?rand(-.1,.3):rand(.25,.8);if(c===old)c.quarrel||=pick(QUARRELS);c.last??=dayIndex()-randi(1,6);}
  if(!s.guest&&!b.past){const ex=b.contacts.find(c=>c.role==='ex');b.past={child:fits(CHILDHOOD,s),youth:fits(YOUTH,s),came:fits(CAME,s).replace('{ex}',ex?.name||'my ex')};}
  settleKin(b);return b.contacts;
}
const closeWord=c=>c.quarrel&&c.close<0?'we do not speak much since we quarrelled '+c.quarrel:c.close>.6?'very close':c.close>.25?'close':c.close>0?'in touch':'not in touch much';
const familyFact=s=>{const b=biography(s);familyOf(s);const l=b.contacts.slice(0,5).map(c=>roleWord(c)+' '+c.name+' ('+NATURE[c.nature].d+', '+closeWord(c)+')').join('; ');return (l?'Family and past loves: '+l+'. ':'')+(b.past?(b.past[b.past.shaped]||b.past.child)+(b.past.how?' '+b.past.how:''):'');};
const knownFact=s=>{const k=biography(s).knows?.at(-1),o=k&&simById(k.id);return o?o.name+' told you about the past: “'+k.text+'”':'';};
function homeNews(s) {       // what there is to tell at home: only what is so
  const b=biography(s),w=workNews(s),t=storyOut(s);return b.strain?{sad:true,text:b.strain.kind==='grief'?'I am sad these days.':'I am not well these days.'}:w?{sad:workHeavy(w),text:w.text}:t?{sad:false,text:t}:s.needs.stress>60?{sad:true,text:'It is all a bit much at the moment.'}:null;
}
function lifeNews(s,c,mine=false) {       // a call: they tell, I tell, they answer. Now and then an old quarrel comes back, or ends
  const b=biography(s),h=householdLife(),day=dayIndex();familyOf(s);const N=NATURE[c.nature]||NATURE.warm,call=(from,to,x)=>sendText(from,to,'📞 '+x),{A,N:nerves}=big5(s),who='my '+roleWord(c)+' '+c.name;c.calls=(c.calls||0)+1;
  const bad=!world.away&&c.role!=='ex'&&Math.random()<.05&&!b.strain&&day-(b.lastGrief??-99)>=56&&day-(h.lastGrief??-99)>=14;
  if(bad){const m='We lost an old friend from '+b.town+'. I wanted you to hear it from me.';call(c.name,s,m);noteLife(s,(mine?'I phoned '+who+'. ':cap(who)+' called. ')+m,'home');b.lastGrief=h.lastGrief=day;b.strain={kind:'grief',days:4};s.needs.stress=clamp(s.needs.stress+9,0,100);c.last=day;return;}
  if(c.quarrel&&c.close<0&&!world.away){
    const well=Math.random()<.62+.12*A-.12*nerves;c.last=day;c.close=clamp(c.close+(well?.15:-.05),-1,1);
    if(c.close>=0){const m='I do not want to be angry any more. I missed you.';call(c.name,s,m);c.peace=day;c.close=.35;addMoodlet(s,'made_peace');b.past&&(b.past.peace='I made peace with '+who+' after a long time.');return noteLife(s,'I made peace with '+who+'. We had quarrelled '+c.quarrel+'. “'+m+'”','home');}
    const m=well?pick(['It is strange to talk again. But good.','Let us not talk about that today. How are you?']):'We always end up at the same point, do we not?';call(c.name,s,m);s.needs.stress=clamp(s.needs.stress+(well?1:5),0,100);return noteLife(s,(mine?'I phoned '+who:cap(who)+' called')+'. '+(well?'We were careful with each other. “':'We quarrelled again. “')+m+'”','home');
  }
  if(!c.thread||c.thread.i>2)c.thread={k:pick(Object.keys(FAMILY_NEWS).filter(k=>k!==c.thread?.k&&!kinOf(s).some(x=>x.thread?.k===k))),i:0};
  const theirs=FAMILY_NEWS[c.thread.k][c.thread.i++],news=homeNews(s),answer=pick(news?N[news.sad?'bad':'good']:N.none);call(c.name,s,theirs);if(news){call(s,c.name,news.text);}call(c.name,s,answer);
  const helps=clamp(.5+c.close,.2,1.4);s.needs.social=clamp(s.needs.social+5*helps,0,100);s.needs.stress=clamp(s.needs.stress-(news?.sad?5:2)*helps,0,100);c.close=clamp(c.close+(c.role==='ex'?.01:.03),-1,1);c.last=day;
  noteLife(s,(mine?'I phoned '+who:cap(who)+' called')+'. “'+theirs+'”'+(news?' I told: “'+news.text+'”':'')+' “'+answer+'”','home');
}
const wantsToCall=(s,c)=>30+12*c.close+Math.min(14,(dayIndex()-(c.last??dayIndex()))*2)+(homeNews(s)?.sad?8:0)+5*big5(s).A+4*quirk(s,'call:'+c.name)-(c.role==='ex'?14:0)+(c.quarrel&&c.close<0?6*big5(s).A+8:0);
function familyChoices(s,once,targets) {
  if(s.guest)return;const L=familyOf(s),b=biography(s);if(L.length){
    const c=[...L].sort((x,y)=>wantsToCall(s,y)-wantsToCall(s,x))[0];if(minuteOfDay()>510&&minuteOfDay()<1290)once('homecall',c.quarrel&&c.close<0?'Phone '+c.name+', your '+roleWord(c)+', after the quarrel '+c.quarrel.replace(/\bI\b/g,'you').replace(/\bmy\b/g,'your'):'Phone '+c.name+', your '+roleWord(c),wantsToCall(s,c),()=>{lifeNews(s,c,true);idleWith(s,'📞','Calling home',12);});
    const v=L.filter(c=>c.close>.1&&(!c.id&&!everyone().some(o=>o.name===c.name)||outsiders.some(g=>g.id===c.id&&!g.visit&&!g.barred)));if(v.length){const c=v[(s.id+dayIndex())%v.length];once('familyvisit','Invite '+c.name+', your '+roleWord(c)+', to visit',56+12*c.close,()=>inviteContact(s,c),2880);}
  }
  if(b.past){const o=targets.filter(o=>!o.guest||s.partnerId===o.id).find(o=>relOf(s,o).f>=25&&pastLeft(s,o).length);if(o){const k=pastLeft(s,o)[0];once('tellpast','Tell '+o.name+' something about your past: '+lowFirst(b.past[k]).replace(/^i\b/,'I').slice(0,110),43+7*big5(s).O+4*big5(s).E+(s.partnerId===o.id?8:0),()=>goSpeak(s,o,b.past[k],'chat',null,'past'),2880);}}
  if(b.past&&!b.past.shaped&&!s.conv)shapedBy(s);
}
const pastLeft=(s,o)=>{const b=biography(s),t=b.pastTold?.[o.id]||[];return ['child','youth','came','peace'].filter(k=>b.past[k]&&!t.includes(k));};
function shapedBy(s) {       // one question in a whole life: which of these made you who you are
  const p=biography(s).past,own=()=>[['child','youth','came'].sort((a,b)=>quirk(s,'shape:'+b)-quirk(s,'shape:'+a))[0],''],done=(k,why,by)=>{if(p.shaped)return;p.shaped=p[k]?k:'child';if(by.by==='llm'&&why&&why.length>8)p.how=why.slice(0,160);};
  if((hostsInfo.api||0)<23){if(whyBuiltIn(s)){const [k]=own();done(k,'',{by:'brain'});}return;}
  ponder('past:'+s.id,s,()=>({game:'past',icon:'🌱',title:'Looking back',about:'You think about your own life.',options:['child','youth','came'].map(k=>[k,p[k]])}),own,done);
}
function pastTold(a,b,rec) {
  const p=biography(a).past;if(!p||!rec.turns.length)return;const k=pastLeft(a,b)[0];if(!k)return;((biography(a).pastTold||={})[b.id]||=[]).push(k);const l=biography(b).knows||=[];l.push({id:a.id,text:p[k]});if(l.length>12)l.shift();
  remember(b,a.name+' told me about the past: “'+p[k]+'”',{type:'friends'});const kind=big5(b).A+relOf(b,a).f/60>.1;nudge(a,b,kind?1.5:-.5);if(kind){nudge(b,a,1);think(a,b,{trust:2});tie(a,b,'trust','told each other about the past');}
}
const PAST_SAYS=['I did not know that about you, {n}. Thank you for telling me.','I can see you there, {n}. What happened then?','That explains a lot, {n}. In a good way.'],PAST_COLD=['Hm. Long ago, {n}.'];
const pastReply=(sim,from)=>big5(sim).A+relOf(sim,from).f/60>.1?PAST_SAYS:PAST_COLD;
function familyLines(s) {
  familyOf(s);const b=biography(s);return [...b.contacts.map(c=>cap(roleWord(c))+' '+c.name+' · '+c.age+' · '+NATURE[c.nature].d+' · '+closeWord(c)+(c.thread?' · “'+FAMILY_NEWS[c.thread.k][Math.max(0,c.thread.i-1)]+'”':'')),...(b.past?['child','youth','came','peace'].filter(k=>b.past[k]).map(k=>(b.past.shaped===k?'🌱 ':'')+b.past[k]+(b.past.shaped===k&&b.past.how?' “'+b.past.how+'”':'')):[])];
}
function inviteContact(s,contact) {
  settleKin(biography(s));
  let g=simById(contact.id);
  if (!g) {
    if(everyone().filter(x=>x.guest&&!x.biography?.familyVisitor).length>=MAX_FRIENDS && contact.role==='friend') return;
    g=newFriend(s,'from home',contact); if(!g)return;
    contact.id=g.id;contact.name=g.name;
    const b=biography(g); b.familyVisitor=true;b.town=biography(s).town;g.home=b.town;
    if(contact.role==='ex'){ b.exes.push(s.id);biography(s).exes.push(g.id); }
    else {b.kin.push(s.id);biography(s).kin.push(g.id);if(contact.age)b.age=contact.age;}
    if(contact.nature)g.persona='The '+roleWord(contact)+' of '+s.name+', '+NATURE[contact.nature].d+'. '+g.persona;
  }
  if(!outsiders.includes(g)||g.visit||g.barred)return;
  const slot=visitSlot(g,s);if(!slot)return;
  g.visit={...slot,host:s.id};sendText(s,g,'Come over '+whenText(slot.at)+'?');sendText(g,s,'Yes, see you then.');
  noteLife(s,'My '+roleWord(contact)+' '+g.name+' is visiting '+whenText(slot.at)+'.','friends');
}
/* ---------------- The weather outside ---------------- */
// The real weather of a place the player chooses in the Daybook (Open-Meteo, once an hour, only while the game is open), otherwise one that fits the season.
// Day and night follow the clock of the house, the season follows the real date.
const SKY={clear:'☀️',cloudy:'☁️',rain:'🌧️',snow:'🌨️',fog:'🌫️',storm:'⛈️'},MONTH_TEMP=[4,5,8,11,15,18,20,20,17,12,8,5];
const seasonNow=()=>['winter','spring','summer','autumn'][Math.floor(((new Date().getMonth()+1)%12)/3)];
const isWet=c=>['rain','snow','storm'].includes(c.kind);
function likelyWeather(h) {
  const part=Math.floor(world.minutes/360),w=h.weather,season=seasonNow();
  if(w?.v===2&&w.part===part)return w;
  const stays=w?.v===2&&w.season===season&&part-w.part<3&&Math.random()<.6,base=MONTH_TEMP[new Date().getMonth()];
  const odds={winter:{cloudy:40,rain:27,clear:20,snow:8,fog:5},spring:{cloudy:34,rain:27,clear:36,fog:2,storm:1},summer:{clear:52,cloudy:27,rain:15,storm:6},autumn:{cloudy:38,rain:33,clear:19,fog:8,storm:2}}[season];
  let kind=w?.kind,warm=w?.warm??0;
  if(!stays){let r=Math.random()*100;kind='cloudy';for(const k in odds)if((r-=odds[k])<0){kind=k;break;}warm=rand(-4,4);if(kind==='snow')warm=-base-rand(0,3);}
  const temp=Math.round(base+warm+(kind==='snow'?0:[-3,-1,2,0][part%4]+(kind==='clear'&&season==='summer'?3:0)));
  return h.weather={v:2,part,day:dayIndex(),season,kind,warm,temp,wind:Math.round(kind==='storm'?rand(55,80):rand(5,30)),cloud:{clear:10,cloudy:85,fog:95}[kind]??100,mm:{rain:rand(.2,3),storm:rand(2,7),snow:rand(.3,1.5)}[kind]||0};
}
function climate() {
  const h=householdLife(),o=h.observed,age=o?Date.now()-o.at:-1;
  if(h.live&&h.place&&o?.v===2&&age>-60000&&age<7200000)return {...o,season:seasonNow(),real:true};
  return likelyWeather(h);
}
function readSky(v) {       // a WMO weather code and the wind, as one of the six skies of the game
  const num=(x,d=0)=>Number.isFinite(x)?x:d,code=v?.weather_code,temp=v?.temperature_2m;
  if(!Number.isInteger(code)||!Number.isFinite(temp)||Math.abs(temp)>60)throw Error('no weather');
  const wind=clamp(num(v.wind_speed_10m),0,250),gust=clamp(num(v.wind_gusts_10m),0,300);
  const kind=code>=95||gust>=80?'storm':[71,73,75,77,85,86].includes(code)?'snow':code>=51?'rain':code===45||code===48?'fog':code<=1?'clear':'cloudy';
  return {v:2,at:Date.now(),temp:Math.round(temp),kind,wind:Math.round(wind),gust:Math.round(gust),cloud:clamp(num(v.cloud_cover,50),0,100),mm:clamp(num(v.precipitation),0,50),depth:clamp(num(v.snow_depth),0,5)};
}
let weatherBusy=false;
async function syncClimate() {
  const h=householdLife(),now=Date.now();
  if(!h.live||!h.place||weatherBusy||world.away||(h.askedAt<=now&&now-h.askedAt<3600000))return;
  weatherBusy=true;h.askedAt=now;const at=h.place;
  try {
    const r=await fetch('https://api.open-meteo.com/v1/forecast?latitude='+at.lat+'&longitude='+at.lon+'&current=temperature_2m,precipitation,snow_depth,weather_code,cloud_cover,wind_speed_10m,wind_gusts_10m&timezone=auto',{signal:AbortSignal.timeout(8000),credentials:'omit',referrerPolicy:'no-referrer'});
    if(!r.ok)throw Error('no weather');
    const sky=readSky((await r.json()).current);if(h.place===at)h.observed=sky;
  }catch{ /* no internet: the likely weather of the season goes on */ }finally{weatherBusy=false;}
}
async function setPlace(text) {       // looks a town up at Open-Meteo; an empty text turns the real weather off. Gives back what to tell the player
  const h=householdLife(),q=String(text||'').trim().slice(0,80);
  if(!q){h.place=null;h.live=false;h.observed=null;return 'No place set. The game makes up its own weather.';}
  try {
    const r=await fetch('https://geocoding-api.open-meteo.com/v1/search?count=1&language=en&format=json&name='+encodeURIComponent(q),{signal:AbortSignal.timeout(8000),credentials:'omit',referrerPolicy:'no-referrer'});
    if(!r.ok)throw Error('no answer');const p=(await r.json()).results?.[0];
    if(!p||!Number.isFinite(p.latitude)||!Number.isFinite(p.longitude))return 'No place found with that name.';
    h.place={name:String(p.name).slice(0,60),lat:Math.round(p.latitude*100)/100,lon:Math.round(p.longitude*100)/100};h.live=true;h.observed=null;h.askedAt=0;await syncClimate();
    return 'Weather place: '+[p.name,p.admin1,p.country].filter(Boolean).join(', ')+'.'+(h.observed?'':' There is no weather for it yet; the game tries again in an hour.');
  }catch{return 'The place could not be looked up. Is there internet?';}
}
function skyWords(c=climate()) {
  const what={clear:isDark()?'a clear night':c.temp>=26?'hot and sunny':'sunny',cloudy:c.cloud>=95?'overcast':'cloudy',rain:c.mm>=2.5?'heavy rain':c.mm<.4?'light rain':'rain',snow:c.mm>=1.5?'heavy snow':'snow',fog:'fog',storm:'a storm'}[c.kind];
  return what+(c.kind!=='storm'&&c.wind>=35?', windy':'');
}
// What somebody makes of it: it follows from who they are, and it stays the same
const rainLove=s=>clamp(.75*quirk(s,'rain')+(has(s,'Gloomy')?.35:0)+(has(s,'Outdoorsy')?.2:0)+(has(s,'Creative')?.15:0)-(has(s,'Neat')?.25:0)-(has(s,'Cheerful')?.1:0),-1,1);
const snowLove=s=>clamp(.15+.6*quirk(s,'snow')+.25*big5(s).O+(has(s,'Outdoorsy')?.35:0)+(has(s,'Energetic')?.2:0)-(has(s,'Lazy')?.3:0)-(has(s,'Gloomy')?.2:0),-1,1);
const OPEN_AIR=['pool','lounger','bench','track','tennis','ball_machine','basketball','shoot_hoops','volleyball','garden_bench','park_bench'];
function shutOutside(what) {       // why something outside can't be used now, or ''
  if(!OPEN_AIR.includes(what))return '';const c=climate(),snow=(householdLife().cover||0)>.2;
  if(c.kind==='storm')return 'Not in this storm.';if(['bench','track','garden_bench','park_bench'].includes(what))return '';
  if(isWet(c))return c.kind==='snow'?'It is snowing.':'It is raining.';if(snow&&what!=='pool')return 'There is too much snow on it.';
  if(what==='pool'&&c.temp<3)return 'The water is icy.';if(what==='lounger'&&c.temp<10)return 'It is too cold to lie there.';return '';
}
const actOverrideOf=([,obj,,act])=>act==='tennis'||act==='ball_machine'?'tennis':act==='basketball'||act==='shoot_hoops'?'basketball':act?'':obj?.type;
const dinnerSoon=(s,mins=80)=>householdLife().calendar.some(e=>!e.done&&/dinner/.test(e.kind)&&(e.host===s.id||e.guests.includes(s.id))&&e.at-world.minutes<mins&&e.at-world.minutes>-100)||!!householdLife().meal?.late?.includes(s.id);
function weatherPull(s,what) {       // points for or against doing this outside now
  if(!OPEN_AIR.includes(what))return 0;const c=climate();let v={clear:4,cloudy:0,fog:-6,rain:-26+22*rainLove(s),snow:-14+24*snowLove(s),storm:-80}[c.kind];
  if(c.kind==='clear'&&c.temp>=16)v+=what==='pool'||what==='lounger'?6+Math.min(12,c.temp-16):5;
  if(what==='pool'||what==='lounger')v-=Math.max(0,17-c.temp)*(1.9-.7*snowLove(s));else v-=Math.min(14,Math.max(0,8-c.temp)*(1.1-.6*snowLove(s)));
  if(c.temp>28&&['track','tennis','ball_machine','basketball','shoot_hoops','volleyball'].includes(what))v-=12;return v;
}
function wearsOutside(s) {       // an umbrella in the rain, a hat and a scarf in the cold
  if(s.isPet||s.y<14.6*T||s.activity==='swim')return null;const c=climate(),sport=['jog','tennis','ball_machine','basketball','shoot_hoops','volleyball'].includes(s.activity);
  return {umbrella:['rain','storm'].includes(c.kind)&&!sport,hat:c.temp<8};
}
let skySeen=null;
function skyTick() {
  const h=householdLife();if(h.sky!==2){h.sky=2;h.live=false;h.place=null;h.observed=null;}const now=world.minutes,c=climate(),dt=clamp(now-(h.skyAt??now),0,120);h.skyAt=now;
  if(h.live)void syncClimate();
  h.cover=clamp((h.cover||0)+(c.kind==='snow'?dt/180:c.temp>2?-dt/(c.kind==='rain'?240:700):0),0,1);
  if(c.real&&c.depth>.01)h.cover=Math.max(h.cover,Math.min(1,.35+c.depth*10));
  if(h.snowman?.x===6&&h.snowman.y===15)h.snowman.x=10;
  if(h.snowman&&h.cover<.08&&c.temp>2){if(!world.away)addLog('event','⛄ The snowman in the garden has melted.');h.snowman=null;}
  if(world.away){skySeen=c.kind;return;}
  const w=h.snowmanWork;if(w&&now>=w.until){h.snowmanWork=null;const l=w.by.map(simById).filter(s=>s&&s.label==='Building a snowman');if(l.length){h.snowman={x:w.x,y:w.y,by:l.map(s=>s.name),at:now};for(const s of l){addMoodlet(s,'snow_joy');remember(s,'I built a snowman in the garden'+(l.length>1?' with '+joinNames(l.filter(o=>o!==s).map(o=>o.name)):'')+'.',{type:'home'});}if(l[1])bumpRel(l[0],l[1],3);addLog('event','⛄ '+joinNames(l.map(s=>s.name))+' built a snowman in the garden.',l[0]);}}
  if(skySeen&&skySeen!==c.kind&&(isWet(c)||isWet({kind:skySeen}))){
    addLog('event',SKY[c.kind]+' '+({rain:'It started to rain.',snow:'It started to snow.',storm:'A storm is coming up.'}[c.kind]||'It is dry again.'));
    if(isWet(c))for(const s of sims)if(s.state==='using'&&s.y>14.6*T&&!s.conv&&(c.kind==='storm'||shutOutside({swim:'pool',sunbathe:'lounger',tennis:'tennis',ball_machine:'ball_machine',basketball:'basketball',shoot_hoops:'shoot_hoops'}[s.activity])||(c.kind==='rain'?rainLove(s):snowLove(s))<.1)){
      if(['volleyball'].includes(s.activity))continue;endActivity(s,'early');if(c.kind!=='snow'&&c.mm>=.4)addMoodlet(s,'soaked');
      s.thought={icon:c.kind==='snow'?'🌨️':'🌧️',text:c.kind==='storm'?'Inside, quick!':c.kind==='snow'?'It is getting cold out here.':'I am getting wet!'};goToZone(s,'living_room');
    }
  }
  skySeen=c.kind;yuleTick();
}
function skyDay() {       // once a house day: a little mood, by who they are
  const c=climate();if(world.away)return;
  for(const s of residents()){
    if(isWet(c)&&c.kind!=='snow'){if(rainLove(s)>.35)addMoodlet(s,'cosy_rain');else if(rainLove(s)<-.3&&big5(s).N>-.3)addMoodlet(s,'grey_day');}
    else if(c.kind==='snow'&&snowLove(s)>.3)addMoodlet(s,'snow_joy');
    else if(c.kind==='clear'&&(has(s,'Outdoorsy')||quirk(s,'sun')>0))addMoodlet(s,'sunny_day');
  }
}
function weatherChoices(s,once,targets) {
  const h=householdLife(),c=climate(),wet=isWet(c),pal=targets.find(p=>readyForPlans(p)&&relOf(p,s).f>15);
  if((h.cover||0)>.35&&!h.snowman&&!h.snowmanWork&&c.kind!=='storm'&&!isDark()&&snowLove(s)>-.2)once('snowman','Build a snowman in the garden'+(pal?' with '+pal.name:''),60+22*snowLove(s),()=>buildSnowman(s,pal));
  const out=(what,mins,mood,l=[s])=>{startOuting(l,what,mins);for(const p of l){p.needs.stress=clamp(p.needs.stress-6,0,100);if(mood)addMoodlet(p,mood);remember(p,'I went for '+what+(l.length>1?' with '+l.find(o=>o!==p).name:'')+'.',{type:'daily'});}};
  if(c.kind==='rain'&&rainLove(s)>.3)once('weatherplan','Go for a walk in the rain with an umbrella',54,()=>out('a walk in the rain',35,'cosy_rain'));
  else if(wet&&c.kind!=='snow')once('weatherplan','Sit by the window with a hot drink and watch the '+(c.kind==='storm'?'storm':'rain'),46+8*rainLove(s),()=>{idleWith(s,'☕','Listening to the '+(c.kind==='storm'?'storm':'rain'),20);s.label='Watching the '+(c.kind==='storm'?'storm':'rain');s.needs.stress=clamp(s.needs.stress-6,0,100);});
  else if(c.kind==='snow'||(h.cover||0)>.3)once('weatherplan','Take a walk through the snow'+(pal?' with '+pal.name:''),50+12*snowLove(s),()=>out('a walk through the snow',40,'snow_joy',pal?[s,pal]:[s]));
  else if(c.kind==='clear'&&c.temp>=19)once('weatherplan','Head to the pool',54,()=>goUse(s,OBJECTS.find(o=>o.type==='pool')));
  else once('weatherplan','Take a walk in town',c.kind==='fog'?44:54,()=>out('a walk in town',40));
}
function buildSnowman(s,pal) {
  const h=householdLife(),ok=(x,y)=>[[0,0],[1,0],[-1,0]].every(([dx])=>walkable(x+dx,y)&&grid[y][x+dx].zone==='park'),spot=[[10,15],[9,15],[37,25],[2,15]].find(p=>ok(...p));
  if(!spot)return idleWith(s,'⛄','There is no good place for it.');
  const team=[s,...(pal&&readyForPlans(pal)?[pal]:[])];h.snowmanWork={x:spot[0],y:spot[1],until:world.minutes+75,by:team.map(p=>p.id)};
  team.forEach((p,i)=>{releaseClaims(p);p.label='Going to build a snowman';walkTo(p,spot[0]+(i?-1:1),spot[1],()=>{idleWith(p,'⛄','A big one!',80);p.label='Building a snowman';p.dir=i?0:Math.PI;});});
}

/* ---------------- Christmas and New Year, by the real date: a tradition of the house for those who like it, never a duty ---------------- */
const yuleTime=(d=new Date())=>d.getMonth()===11||d.getMonth()===0&&d.getDate()<=6;
const christmasNow=(d=new Date())=>d.getMonth()===11&&(d.getDate()===24||d.getDate()===25);
const newYearNow=(d=new Date())=>d.getMonth()===11&&d.getDate()===31&&d.getHours()>=18||d.getMonth()===0&&d.getDate()===1;
const OWN_FEAST=[[/\b(jewish|hanukkah|chanukah)\b/i,'Hanukkah'],[/\b(muslim|ramadan|eid)\b/i,'Eid'],[/\b(hindu|diwali)\b/i,'Diwali'],[/\b(buddhist)\b/i,'Bodhi Day'],[/\b(solstice|pagan)\b/i,'the winter solstice']];
const ownFeast=s=>OWN_FEAST.find(([re])=>wordsFor(s.persona,re)>0)?.[1]||'';       // only when their persona says so
function yuleLove(s) {
  const {E,A,O}=big5(s);
  return clamp(.1+.3*A+.2*E+.5*quirk(s,'christmas')+(has(s,'Cheerful')?.3:0)+(has(s,'Romantic')?.15:0)+(has(s,'Creative')?.12:0)-(has(s,'Gloomy')?.35:0)-(has(s,'Loner')?.25:0)+.5*wordsFor(s.persona,/\b(christmas|holidays?|family|tradition\w*)\b/i)-(ownFeast(s)?.35:0)+.05*O,-1,1);
}
function yule() {
  const h=householdLife(),d=new Date(),key=d.getMonth()===0?d.getFullYear()-1:d.getFullYear();
  if(!yuleTime(d))return h.yule||null;if(h.yule?.key!==key)h.yule={key,tree:h.yule?.tree||null,lights:!!h.yule?.lights,asked:0};return h.yule;
}
const yuleTree=()=>homeOf().additions?.find(a=>a.type==='xmastree')||null;
function treeSpot() {
  const H=homeOf(),z=ZONES.living_room,l=ZONE_TILES.living_room.map(t=>({...t,v:(t.y===z.y+z.h-1?2:0)+(t.x<=z.x+1||t.x>=z.x+z.w-2?1.5:0)+(t.y===z.y?1:0)+Math.random()*.5})).sort((a,b)=>b.v-a.v);
  for(const t of l){const a=extraPiece('xmastree',t.x,t.y,'#2f7a45');if(a&&!sims.some(s=>tileOf(s).x===t.x&&tileOf(s).y===t.y)&&housePlan(H.pos,plantsOf(),{},undefined,[...(H.additions||[]),a]))return a;}
  return null;
}
function askForTree(s) {
  const y=yule(),others=residents().filter(o=>o!==s),vote=y.vote={id:diaryId('x'),by:s.id,at:world.minutes,votes:{[s.id]:'yes'}};y.asked++;y.askedDay=dayIndex();
  addLog('event','🎄 '+s.name+' would like a Christmas tree and lights in the house, and asks the others.',s);remember(s,'I asked the others about a Christmas tree for the house.',{type:'home'});idleWith(s,'🎄','A tree would be nice.',6);
  for(const o of others)ponder('yule:'+vote.id+':'+o.id,o,()=>({game:'house',icon:'🎄',title:'A Christmas tree?',
    about:s.name+' would like to put up a Christmas tree with lights in the living room. It costs '+cash$(TREE_COST)+' in all, shared by those who want it. Nobody has to join in. '+yuleFeeling(o)+' Say what you want, as yourself.',
    options:[['yes','Yes, and I pay a share'],['fine','Fine with me, but I don\'t pay'],['no','I\'d rather not have one']]}),
    ()=>[yuleLove(o)>.05&&freeMoney(o)>25?'yes':yuleLove(o)>-.55?'fine':'no',''],(v,why,by)=>{
      if(yule()?.vote!==vote)return;vote.votes[o.id]=v;addLog('event','🎄 '+o.name+': '+(why?'“'+why+'” ':'')+{yes:'yes, and pays a share',fine:'fine, without paying',no:'rather not'}[v]+' ('+(by.by==='llm'?by.model:'built-in')+').',o);
    });
}
const TREE_COST=60;
function settleTree(y) {
  const vote=y.vote,here=residents().filter(s=>vote.votes[s.id]||s.movedIn<vote.at),by=simById(vote.by);if(here.some(s=>!vote.votes[s.id])&&world.minutes-vote.at<600)return;
  const said=v=>here.filter(s=>vote.votes[s.id]===v);y.vote=null;
  if(!by||said('no').length>=said('yes').length+said('fine').length){if(by){addLog('event','🎄 No tree for now: most of them would rather not.',by);remember(by,'The others didn\'t want a Christmas tree.',{type:'home'});}return;}
  const pay=said('yes').filter(s=>wealth(s)>=TREE_COST/said('yes').length),a=pay.length?treeSpot():null;if(!a){addLog('event','🎄 The tree has to wait: '+(pay.length?'there is no good place for it':'nobody can pay for it now')+'.',by);return;}
  const H=homeOf();for(const s of pay)spend(s,TREE_COST/pay.length,'Christmas tree and lights','home');(H.additions||=[]).push(a);syncAdditions(H.additions);applyHome();
  y.tree={by:by.id,at:world.minutes,paid:pay.map(s=>s.name)};y.lights=true;addLog('event','🎄 '+joinNames(pay.map(s=>s.name))+' bought a Christmas tree and lights and put them up in the living room ('+cash$(TREE_COST)+').',by);
  for(const s of residents()){if(yuleLove(s)>.1)addMoodlet(s,'xmas_spirit');remember(s,pay.includes(s)?'We put up a Christmas tree with lights in the living room, and I paid a share.':'There is a Christmas tree in the living room now.',{type:'home'});}
}
function takeTreeDown(s,why) {
  const H=homeOf(),y=householdLife().yule;H.additions=(H.additions||[]).filter(a=>a.type!=='xmastree');syncAdditions(H.additions);applyHome();if(y){y.tree=null;y.lights=false;}
  addLog('event','🎄 '+(s?s.name+' took down the Christmas tree and the lights.':why),s);if(s){remember(s,'I took down the Christmas tree.',{type:'home'});idleWith(s,'📦','Until next year.',25);s.label='Taking down the tree';}
}
/* ---- presents: nobody gets one by itself. Who gives, to whom and what, is up to every APC; what is bought lies wrapped until it is opened ---- */
const PRESENTS={       // by pastime: something small, something nice, something special: [price, things]
  reading:[[9,'a paperback','a bookmark made of leather','a little book of poems'],[17,'a novel','a book of short stories','a detective story'],[34,'a beautiful illustrated book','a reading lamp','a signed first edition']],
  tv:[[12,'a warm blanket for the sofa','a snack bowl','thick socks for the sofa'],[22,'a box with a good series','a soft cushion','a quiz about TV series'],[36,'a big fleece blanket','a set of cushions','a foot warmer']],
  cinema:[[8,'a big box of popcorn','a film magazine','a mug from a film'],[19,'an old film poster','a box of film classics','a set of film stills'],[35,'a book about great films','a framed film poster','a small film projector']],
  falling_blocks:[[8,'a keyring from a video game','a video game mug','stickers from a video game'],[26,'a video game','a game soundtrack','a retro game'],[42,'a good controller','a headset for games','a little arcade machine']],
  checkers:[[7,'a pack of cards','a set of dice','a small puzzle'],[22,'a board game','a big jigsaw puzzle','a strategy game'],[38,'a wooden checkers set','a chess set','a box with ten classic games']],
  music:[[9,'a concert poster','a badge of a favourite band','a harmonica'],[20,'a record','a songbook','a live album'],[44,'good headphones','a small speaker','a ukulele']],
  basketball:[[8,'a wristband','a pump for the ball','basketball socks'],[18,'a basketball','a basketball shirt','a book about a basketball team'],[40,'basketball shoes','a signed basketball','a sports bag']],
  tennis:[[8,'new tennis balls','a grip for the racket','wristbands'],[18,'a tennis cap','a tennis shirt','a book by a tennis champion'],[40,'a tennis bag','tennis shoes','a tennis racket']],
  sport:[[9,'a water bottle','a skipping rope','a sweatband'],[18,'a sports towel set','resistance bands','a sports shirt'],[37,'a sports bag','a set of small weights','a fitness watch']],
  pool:[[11,'swimming goggles','a pool ball','a sun hat'],[19,'a soft beach towel','a big inflatable flamingo','flip-flops'],[38,'a bathrobe','a swimming bag','a waterproof radio']],
  garden:[[6,'a packet of seeds','a plant label set','a bird feeder'],[18,'a garden book','a watering can','a pot with herbs'],[36,'a fine set of garden tools','a bonsai','a pair of binoculars']],
  computer:[[8,'a funny mouse mat','a cable tidy','a sticker set for a laptop'],[21,'a clever gadget for the desk','a small desk lamp','a kit to build a robot'],[44,'a good keyboard','a webcam','a comfortable mouse']]
};
const GIFT_COLORS=[['#c0392f','#f3d27a'],['#2f7a58','#f6efe0'],['#e9dfc8','#b8342f'],['#33538f','#e8c65a'],['#7a4a8c','#f0d9a0'],['#d8923a','#fff4dc']],MAX_PRESENTS=16;
const presentSeason=(d=new Date())=>d.getMonth()===11&&d.getDate()>=6&&(d.getDate()<25||d.getDate()===25&&d.getHours()<20);
const presentsOf=()=>householdLife().yule?.presents||[];
const wrapped=()=>presentsOf().filter(p=>p.placed!=null&&p.opened==null);
// How much this APC would like to give that one something: a liking, a love, the feast itself and a kind heart
const giftWill=(s,o)=>.45*clamp(relOf(s,o).f/60,-1,1)+(s.partnerId===o.id?.4:0)+.3*yuleLove(s)+.15*big5(s).A+(moneyStyle(s)==='generous'?.15:0)-.1;
const giftsWanted=s=>clamp(Math.round(1.4+1.1*big5(s).A+.9*yuleLove(s)),1,3);
function giftPlans(s) {       // what this APC could buy without getting into debt, best first
  const mine=presentsOf().filter(p=>p.by===s.id),free=freeMoney(s)-40;if(free<6||mine.length>=giftsWanted(s)||presentsOf().length>=MAX_PRESENTS)return [];
  const purse=Math.min(free*.12,46)*(.7+.3*(1+big5(s).A)/2);
  return residents().filter(o=>o!==s&&!o.leaving&&!mine.some(p=>p.to===o.id)).map(o=>({o,v:giftWill(s,o)})).filter(x=>x.v>.12).sort((a,b)=>b.v-a.v).slice(0,3).flatMap(({o,v})=>{
    const near=relOf(s,o).f>25||s.partnerId===o.id,loves=Object.keys(PRESENTS).sort((a,b)=>interest(o,b)+(near?0:.6*quirk(s,'guess:'+o.id+b))-interest(o,a)-(near?0:.6*quirk(s,'guess:'+o.id+a))).slice(0,2);
    return loves.map((k,i)=>{const l=PRESENTS[k].filter(x=>x[0]<=Math.max(purse,9)&&x[0]<=free);if(!l.length)return null;const [price,...things]=l[Math.min(l.length-1,v>.6?2:v>.3?1:0)],what=things[Math.floor((quirk(s,'thing:'+o.id+k+householdLife().yule?.key)+1)*1.4999)];return {o,k,what,price,v:v-i*.05-price/900};}).filter(Boolean);
  });
}
function choosePresent(s) {
  const l=giftPlans(s);if(!l.length)return idleWith(s,'🎁','Not this time.',4);
  idleWith(s,'🎁','What would they like?',10);s.label='Thinking about Christmas presents';
  ponder('gift:'+householdLife().yule.key+':'+s.id+':'+dayIndex(),s,()=>({game:'house',icon:'🎁',title:'A Christmas present?',
    about:'You are thinking about giving somebody in the house a Christmas present. You don\'t have to: no present is fine too. You pay it yourself; you have '+cash$(Math.max(0,freeMoney(s)))+' to spend freely. '+yuleFeeling(s)+' '+[...new Set(l.map(x=>x.o))].map(o=>o.name+' likes '+Object.keys(PASTIMES).filter(k=>interest(o,k)>.1).sort((a,b)=>interest(o,b)-interest(o,a)).slice(0,2).map(k=>PASTIMES[k].text).join(' and ')+(s.partnerId===o.id?' and is your partner':'')+'.').join(' ').replace(/ likes ( and|\.)/g,'$1'),
    options:[...l.map((x,i)=>['g'+i,x.what+' for '+x.o.name+' ('+cash$(x.price)+')']),['none','No present']]}),
    ()=>[l.sort((a,b)=>b.v-a.v)[0].v>.2?'g'+l.indexOf(l[0]):'none',''],(v,why,by)=>{
      const x=v==='none'?null:l[+v.slice(1)];if(!x||!residents().includes(s)||!residents().includes(x.o)){biography(s).used.xmasgift=world.minutes;return;}buyPresent(s,x.o,x);
    });
}
function buyPresent(s,o,{k,what,price}) {
  const y=yule();if(!y||world.away||freeMoney(s)<price+20||(y.presents||[]).some(p=>p.by===s.id&&p.to===o.id))return null;
  const hour=minuteOfDay()/60,shop=climate().kind!=='storm'&&hour>=9&&hour<18&&isHere(s)&&!s.conv&&!volleyHeld(s)&&quirk(s,'shops:'+dayIndex())>-.3,p={id:diaryId('p'),by:s.id,to:o.id,from:s.name,name:o.name,k,what,price,at:Math.round(world.minutes),how:shop?'shop':'online',col:Math.floor(Math.random()*GIFT_COLORS.length),placed:null,opened:null};
  spend(s,price,'Christmas present for '+o.name,'gifts');(y.presents||=[]).push(p);p.ready=p.at+(shop?70:randi(180,330));
  if(shop)startOuting([s],'the shops',60);else{idleWith(s,'🎁','Ordered. Hopefully nobody sees the box.',8);s.label='Ordering something online';}
  // the others must not hear what is in it: only the diary and the player's log know
  addLog('secret','🎁 '+s.name+' bought '+what+' for '+o.name+(shop?' in a shop':' online')+' ('+cash$(price)+').',s);
  remember(s,'I bought '+what+' for '+o.name+' for Christmas, '+(shop?'in a shop':'online')+', for '+cash$(price)+'.',{type:'home'},'I bought '+o.name+' a Christmas present. What it is stays a surprise.');return p;
}
function giftBase() {       // the tree, or a quiet corner of the living room
  const t=yuleTree();if(t)return {x:t.x,y:t.y,tree:true};const y=householdLife().yule;if(!y)return null;
  if(y.pile&&walkable(y.pile.x,y.pile.y)&&!KEEP_CLEAR.has(cell(y.pile.x,y.pile.y)))return y.pile;
  const z=ZONES.living_room,l=ZONE_TILES.living_room.filter(t=>!KEEP_CLEAR.has(cell(t.x,t.y))&&(t.x===z.x||t.x===z.x+z.w-1||t.y===z.y)&&!DOORS.some(d=>Math.hypot(d.x-t.x,d.y-t.y)<2.5)).sort((a,b)=>(a.y-b.y)*3+Math.abs(a.x-12)-Math.abs(b.x-12));
  return y.pile=l[0]?{x:l[0].x,y:l[0].y}:{x:z.x+1,y:z.y+1};
}
// Every wrapped present with its place, in tiles (x, y = middle on the floor, z = height): for both views and for other files
function presentSpots() {
  const l=wrapped();if(!l.length)return [];const b=giftBase(),low=b.y>=ZONES.living_room.y+ZONES.living_room.h-1,at=b.tree?low?[[-.5,.12],[.5,.1],[-.62,-.24],[.62,-.26],[.78,.14],[-.4,-.52],[.42,-.54],[0,-.66]]:[[-.34,.4],[.32,.42],[0,.52],[-.58,.18],[.58,.2],[-.2,.66],[.24,.68],[.52,.56]]:[[-.24,.1],[.22,.14],[0,.34],[-.3,-.16],[.28,-.14],[-.28,.4],[.3,.4],[0,-.1]];
  return l.map((p,i)=>{const [dx,dy]=at[i%8];return {p,x:b.x+.5+dx,y:b.y+.5+dy,z:i>=8?.24:0,w:.24+.04*((p.at+i)%3),h:.18+.05*((p.at+p.col)%3),col:GIFT_COLORS[p.col]};});
}
function giftLabels(c,x,y) {       // who gets one, and from whom: one line for each person
  const to=new Map();for(const p of wrapped())to.set(p.name,[...(to.get(p.name)||[]),p.from]);const l=[...to].map(([n,f])=>'🎁 For '+n+' from '+joinNames(f)),top=Math.max(y-(l.length-1)*17,(c.vw?0:visibleNorth()*T)+18);l.forEach((s,i)=>label(c,s,x,top+i*17,'rgba(15,18,25,.9)','#fff'));
}
const giftsNear=(x,y)=>{const b=wrapped().length&&giftBase();return !!b&&Math.hypot(x-b.x-.5,y-b.y-.6)<.85;};
const houseLeft=()=>{const d=new Date();return (new Date(d.getFullYear(),11,25,21)-d)/60000*rate();};       // house minutes until the evening of the 25th
const canGather=s=>s&&isHere(s)&&!s.leaving&&!s.biography?.outing&&!atWork(s)&&!s.conv&&!s.pending&&!volleyHeld(s)&&!sleeping(s)&&!['passed_out','meltdown','shower','bath','cook','eat'].includes(s.activity);
function gather(s,label) {
  if(s.state==='using')interrupt(s);const b=giftBase(),t=nearestWalkable(b.x+randi(-1,1),b.y+(b.y>=12?-1:1));goToZone(s,'living_room',t);s.label=label;
}
function presentTick() {
  const y=householdLife().yule,now=world.minutes;if(!y?.presents?.length||world.away)return;const min=minuteOfDay(),L=y.presents,day=min>=9*60&&min<23*60;
  for(const p of [...L]){
    const by=simById(p.by),to=simById(p.to);
    if(p.opened==null&&(!to||to.guest)){L.splice(L.indexOf(p),1);if(by&&!by.guest){earn(by,p.price,'Took a present back to the shop');remember(by,p.name+' moved out before Christmas. I took the present back to the shop.',{type:'home'});}addLog('event','🎁 The present for '+p.name+' won\'t be opened: '+p.name+' doesn\'t live here any more.');continue;}
    if(p.placed==null&&now>=p.ready){
      if(by&&!by.guest){if(now<p.ready+1440&&!readyForPlans(by))continue;if(readyForPlans(by)){gather(by,'Hiding a present under the '+(yuleTree()?'tree':'wrapping paper'));}}
      p.placed=Math.round(now);addLog('event','🎁 A wrapped present lies '+(yuleTree()?'under the tree':'in the living room')+': for '+p.name+', from '+p.from+'.',by||undefined);
    }
    // whoever opened something and got no answer from a model in time
    if(p.opened!=null&&!p.felt&&now-p.opened>260)feltPresent(p,presentFeel(p)[0],'',{by:'brain'});
  }
  const open=wrapped();if(!open.length)return;
  if(y.queue){
    if(now<y.nextAt)return;const p=L.find(p=>p.id===y.queue[0]);y.queue.shift();y.nextAt=now+5;
    if(p&&p.opened==null&&canGather(simById(p.to)))openPresent(p);
    if(!y.queue.length){y.queue=null;if(!y.opened){y.opened=Math.round(now);nothingForMe(y);}}return;
  }
  if(!day)return;
  if(!y.opened&&christmasNow()){       // the Christmas moment: an evening, with house days in between for everybody to buy something
    const left=houseLeft();if(y.openAt==null){const first=Math.min(...open.map(p=>p.placed)),from=Math.max(now+Math.min(1440,left/3),first+Math.min(3*1440,left/2)),d=Math.floor(from/1440);y.openAt=(from%1440<=19.5*60?d:d+1)*1440+19.5*60;if(y.openAt>now+left)y.openAt=from;}
    if(now>=y.openAt){const l=open.filter(p=>canGather(simById(p.to)));if(l.length)startOpening(y,l,'Christmas presents!');}
    return;
  }
  if(!y.opened&&!christmasNow()&&new Date().getMonth()===11&&new Date().getDate()<24)return;
  y.opened??=Math.round(now);       // late ones, and those that waited while the game was closed
  const late=open.filter(p=>now-p.placed>120&&canGather(simById(p.to))&&(canGather(simById(p.by))||!simById(p.by)||simById(p.by).guest||now-Math.max(p.placed,y.opened)>3*1440)).slice(0,1);if(late.length)startOpening(y,late,'A late present');
}
function startOpening(y,l,label) {
  y.queue=l.map(p=>p.id);y.nextAt=world.minutes+12;const who=new Set(l.flatMap(p=>[p.to,p.by]));if(l.length>1)for(const s of residents())if(yuleLove(s)>-.4)who.add(s.id);
  for(const id of who){const s=simById(id);if(canGather(s)&&!s.guest)gather(s,label);}
  if(l.length>1)addLog('event','🎁 The presents are being opened '+(yuleTree()?'under the tree':'in the living room')+'.');
}
// What the receiver can truly feel about it, the likeliest first: the thing, the giver and the person
function presentFeel(p) {
  const o=simById(p.to),s=simById(p.by),v=interest(o,p.k)+(s?.3*clamp(relOf(o,s).f/60,-1,1):0)+.15*big5(o).A+(p.price>30?.12:0)-.05;
  return v>.95?['love','like']:v>.6?['like','love']:v>.25?['like','polite']:['polite','like'];
}
const FELT_GIFT={love:['You love it','loves it'],like:['You like it','is happy with it'],polite:['It isn\'t really your thing, but you thank them kindly','smiled politely']};
function openPresent(p) {
  const o=simById(p.to),s=simById(p.by),there=s&&!s.guest&&isHere(s)&&!sleeping(s)&&!atWork(s);p.opened=Math.round(world.minutes);
  if(o.state==='using'||o.path?.length)interrupt(o);idleWith(o,'🎁','For me?',8);o.label='Opening a present';if(there&&s.state==='idle'&&!s.conv)faceEachOther(o,s);
  addLog('event','🎁 '+o.name+' opened the present from '+p.from+': '+p.what+'.'+(there||!s?'':' '+p.from+' wasn\'t there.'),o);
  const feel=presentFeel(p);ponder('open:'+p.id,o,()=>({game:'house',icon:'🎁',title:'A present from '+p.from,about:'You have just opened your Christmas present from '+p.from+'. It is '+p.what+'. '+(s?viewText(o,s)+' ':'')+(there?p.from+' is watching you.':p.from+' isn\'t here right now.')+' '+yuleFeeling(o)+' How do you take it? Say one short sentence, as yourself.',
    options:feel.map(k=>[k,FELT_GIFT[k][0].replace('thank them',()=>'thank '+pr(p.from).them)])}),()=>[feel[0],''],(k,why,by)=>feltPresent(p,k,why,by));
}
function feltPresent(p,k,why,by) {
  if(p.felt)return;p.felt=k;const o=simById(p.to),s=simById(p.by);if(!o)return;
  addMoodlet(o,k==='polite'?'odd_present':'nice_present');
  if(s){nudge(o,s,{love:5,like:3,polite:1}[k]);nudge(s,o,k==='polite'?.5:2);if(k!=='polite'){feel(o,'grateful',s,'{o} gave {me} '+p.what+' for Christmas',k==='love'?.55:.35,'xmas');if(!s.guest)addMoodlet(s,'kind');}
    if(!s.guest)remember(s,o.name+' opened my present, '+p.what+(k==='love'?', and loves it.':k==='like'?', and is happy with it.':'. It wasn\'t quite the right thing.'),{type:'home'});}
  addLog('event','🎁 '+o.name+' '+FELT_GIFT[k][1]+(why?': “'+why+'”':'.')+(by.by==='llm'?' ('+by.model+')':''),o);
  remember(o,p.from+' gave me '+p.what+' for Christmas. '+{love:'I love it.',like:'I am happy with it.',polite:'It is not really my thing, but it was kind.'}[k],{type:'home'});
}
function nothingForMe(y) {       // no present: some mind, most don't
  if(y.gifts)return;for(const s of residents()){if(y.presents.some(p=>p.to===s.id))continue;const gave=y.presents.some(p=>p.by===s.id),v=.45*big5(s).N+.45*yuleLove(s)+(gave?.25:0)-(ownFeast(s)?.4:0);
    if(v>.3){addMoodlet(s,'no_present');remember(s,'There was no Christmas present for me. It stung a little.',{type:'feeling'});}else remember(s,'There was no Christmas present for me. I didn\'t mind.',{type:'home'});}
}
const giftFact=s=>{const w=wrapped(),mine=w.filter(p=>p.to===s.id),gave=presentsOf().filter(p=>p.by===s.id&&p.opened==null);return (mine.length?' There is a wrapped present for you from '+joinNames(mine.map(p=>p.from))+'; you don\'t know what is in it.':'')+(gave.length?' You have a present for '+joinNames(gave.map(p=>p.name))+'; what it is stays a surprise.':'');};
function drawPresents(c) {
  for(const q of presentSpots().sort((a,b)=>a.y-b.y||a.z-b.z)){
    const w=q.w*T*1.25,h=q.h*T*1.2,x=q.x*T-w/2,y=(q.y-q.z)*T-h,top=h*.42;c.fillStyle='rgba(0,0,0,.2)';c.beginPath();c.ellipse(q.x*T,q.y*T+.5,w*.6,2.4,0,0,7);c.fill();
    c.fillStyle=shade(q.col[0],-.14);rr(c,x,y,w,h,1.4);c.fill();c.fillStyle=q.col[0];rr(c,x,y,w,top+1,1.4);c.fill();c.fillStyle=q.col[1];c.fillRect(q.x*T-1.1,y,2.2,h);c.fillRect(x,y+top*.4,w,1.7);
    circle(c,q.x*T-2.3,y-.6,1.9,q.col[1]);circle(c,q.x*T+2.3,y-.6,1.9,q.col[1]);c.strokeStyle='rgba(40,24,16,.65)';c.lineWidth=.8;rr(c,x,y,w,h,1.4);c.stroke();c.fillStyle='#fffdf4';c.fillRect(x+w-3.4,y+top+1,4.6,3.2);
  }
}
function yuleTick() {
  const h=householdLife(),y=yule(),min=minuteOfDay();if(!y)return;
  if(y.vote)settleTree(y);
  if(y.tree&&!yuleTree()){y.tree=null;}       // taken away in the house editor
  if(!yuleTime()&&yuleTree()&&min>600){const d=new Date();if(d.getMonth()>0||d.getDate()>12)takeTreeDown(null,'The last needles have fallen: the Christmas tree is gone.');}
  if(christmasNow()&&!y.dinner&&min>=9*60&&min<=17*60&&y.triedDay!==dayIndex()){
    const l=residents().filter(s=>!onShift(s)&&!s.leaving).sort((a,b)=>yuleLove(b)-yuleLove(a)),host=l[0];y.triedDay=dayIndex();
    if(host&&(yuleLove(host)>-.3||residents().length===1)){h.calendar=h.calendar.filter(e=>e.done||e.host!==host.id);makeCalendar(host,'Christmas dinner',18*60-min);addLog('event','🎄 '+host.name+' is planning a Christmas dinner for tonight.',host);}
    else if(l.length===residents().length)y.dinner='none';
  }
  presentTick();
  if(!yuleTime()&&y.presents&&y.presents.every(p=>p.opened!=null&&p.felt))delete y.presents;
  if(newYearNow()&&!y.newYear&&min>=23*60+35){y.newYear=dayIndex();
    for(const s of residents())if(yuleLove(s)>-.75&&readyForPlans(s)){s.newYear=1;goToZone(s,'park');s.label='Going out for midnight';}}
  if(y.newYear!=null&&!y.midnight&&dayIndex()>y.newYear){
    y.midnight=world.minutes;const l=sims.filter(s=>s.newYear||s.state!=='using'||!['sleep','passed_out','work'].includes(s.activity)).filter(s=>!atWork(s));
    addLog('event','🎆 Happy New Year! '+(l.length?joinNames(l.map(s=>s.name))+(l.length>1?' are':' is')+' watching the fireworks.':'The house slept through it.'),l[0]);
    for(const s of l){delete s.newYear;addMoodlet(s,'new_year');for(const o of l)if(o!==s)nudge(s,o,1.5);if(s.guest)continue;const low=Object.entries({'sleep more':s.needs.energy,'move more':s.fitness,'eat better':s.diet,'save some money':clamp(wealth(s)/6,0,100),'see friends more often':s.needs.social}).sort((a,b)=>a[1]-b[1])[0][0];remember(s,'We watched the fireworks at midnight. This year I want to '+low+'.',{type:'goal'});}
  }
}
const fireworksOn=()=>{const y=householdLife().yule;return y?.midnight!=null&&world.minutes-y.midnight>=0&&world.minutes-y.midnight<30;};
function yuleFeeling(s) {
  const own=ownFeast(s),v=yuleLove(s);return own?'Your own feast is '+own+'; Christmas is something of others that you may join as a guest.':v>.4?'You love Christmas.':v>0?'You like Christmas well enough.':v>-.4?'Christmas does not mean much to you.':'You don\'t care for Christmas at all.';
}
function yuleFact(s) {
  if(!yuleTime())return '';const d=new Date(),y=householdLife().yule,day=d.getMonth()===11?d.getDate()+' December':'the first days of January';
  return 'It is '+day+'. '+yuleFeeling(s)+(yuleTree()?' There is a Christmas tree with lights in the living room.':'')+(christmasNow()&&y?.dinner&&y.dinner!=='none'?' You already had the Christmas dinner.':'')+giftFact(s);
}
function yuleChoices(s,once) {
  const y=yule(),v=yuleLove(s);if(!y)return;
  if(presentSeason()&&!world.away){const l=giftPlans(s);if(l.length)once('xmasgift','Look for a Christmas present for somebody in the house',56+22*l[0].v+(new Date().getDate()>19?8:0),()=>choosePresent(s),300);}
  if(yuleTime()){const d=new Date();if(!yuleTree()&&!y.vote&&!y.tree&&y.asked<2&&d.getMonth()===11&&d.getDate()<30&&v>.05&&freeMoney(s)>TREE_COST/2&&(y.askedDay==null||dayIndex()-y.askedDay>=4))once('xmastree','Ask the others about a Christmas tree with lights for the house',74+20*v,()=>askForTree(s),1440);}
  else if(yuleTree())once('treedown','Take down the Christmas tree',56+18*big5(s).C,()=>takeTreeDown(s),720);
}

/* ---- the weather in the flat view: only over the garden ---- */
let snowLayer=null;
const calmScreen=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches;}catch{return false;}};
function drawSnowGround(c) {
  const h=householdLife(),k=h.cover||0,wetK=['rain','storm'].includes(climate().kind);
  if(k>.03){
    if(!snowLayer){snowLayer=document.createElement('canvas');snowLayer.width=W;snowLayer.height=H;const l=snowLayer.getContext('2d');l.fillStyle='#f3f7fc';
      for(let y=15;y<ROWS;y++)for(let x=0;x<COLS;x++)if(grid[y][x].kind!=='water'){const e=(x*73+y*151)%97;l.globalAlpha=1;l.fillRect(x*T,y*T,T,T);l.globalAlpha=.4;l.fillStyle=e%2?'#dfe9f5':'#ffffff';l.beginPath();l.ellipse(x*T+e%T,y*T+(e*7)%T,9,5,0,0,7);l.fill();l.fillStyle='#f3f7fc';}}
    c.save();c.globalAlpha=Math.min(.9,k*1.05);c.drawImage(snowLayer,0,0);c.restore();
  }else if(wetK){c.save();c.fillStyle='rgba(28,44,70,.13)';c.fillRect(0,14.7*T,W,H);c.restore();}
  if(h.snowman)drawSnowman(c,(h.snowman.x+.5)*T,(h.snowman.y+.7)*T);
}
function drawSnowman(c,x,y) {
  c.fillStyle='rgba(0,0,0,.18)';c.beginPath();c.ellipse(x,y+9,12,4.5,0,0,7);c.fill();
  for(const [dy,r] of [[1,10],[-12,7.5],[-22,5.6]]){circle(c,x,y+dy,r+1,'#8fa3ba');circle(c,x,y+dy,r,'#fbfdff');}
  c.fillStyle='#ef8b2c';c.beginPath();c.moveTo(x,y-23);c.lineTo(x+6,y-21.5);c.lineTo(x,y-20.5);c.fill();circle(c,x-2.2,y-24,1,'#26232a');circle(c,x+2.2,y-24,1,'#26232a');for(const d of [-14,-10])circle(c,x,y+d,1,'#26232a');
  c.fillStyle='#c4423c';c.fillRect(x-5.5,y-18,11,2.6);c.fillStyle='#2b2830';c.fillRect(x-6,y-28.5,12,2);c.fillRect(x-3.8,y-35,7.6,7);
}
function drawWearing(c,s) {       // on top of the person: a hat, a scarf, an umbrella
  const w=wearsOutside(s);if(!w||s.state==='using'&&['nap','sunbathe','passed_out'].includes(s.activity))return;
  const x=s.x,y=s.y,col=shade(s.color,-.25);
  if(w.hat){c.fillStyle=col;c.beginPath();c.arc(x,y-13.5,7,Math.PI,0);c.fill();c.fillStyle=shade(s.color,.35);c.fillRect(x-7.4,y-14.5,14.8,2.6);circle(c,x,y-21,2.3,'#f7f4ee');c.fillStyle=col;c.fillRect(x-5.5,y-3.2,11,2.6);}
  if(w.umbrella){const u=shade(s.color,-.08);c.strokeStyle='#3a3438';c.lineWidth=1.4;c.beginPath();c.moveTo(x+6,y+1);c.lineTo(x+3,y-30);c.stroke();c.fillStyle=u;c.beginPath();c.arc(x+3,y-22,15,Math.PI,0);c.quadraticCurveTo(x+13,y-25,x+8,y-22);c.quadraticCurveTo(x+3,y-25,x-2,y-22);c.quadraticCurveTo(x-7,y-25,x-12,y-22);c.fill();c.strokeStyle='rgba(0,0,0,.3)';c.lineWidth=.8;c.stroke();}
}
function drawSky(c,t) {
  const w=climate(),y0=14.7*T,hh=H-y0,wind=clamp(w.wind/55,0,1.3),still=calmScreen(),fr=(i,a)=>{const v=Math.sin(i*a)*43758.5453;return v-Math.floor(v);};
  c.save();c.beginPath();c.rect(0,y0,W,hh);c.clip();
  const tint={cloudy:`rgba(60,72,98,${(.03+.07*w.cloud/100).toFixed(3)})`,rain:'rgba(44,58,88,.17)',storm:'rgba(26,34,60,.3)',snow:'rgba(150,170,205,.12)',fog:'rgba(196,204,212,.34)',clear:w.temp>=20?'rgba(255,214,120,.07)':''}[w.kind];
  if(tint){c.fillStyle=tint;c.fillRect(0,y0,W,hh);}
  if(w.kind==='fog')for(let i=0;i<7;i++){const x=(i*230+(still?0:t*(6+i%3*3)))%(W+500)-250,y=y0+hh*fr(i+1,12.9),g=c.createRadialGradient(x,y,10,x,y,200);g.addColorStop(0,'rgba(232,236,240,.36)');g.addColorStop(1,'rgba(232,236,240,0)');c.fillStyle=g;c.fillRect(x-200,y-200,400,400);}
  if(w.kind==='rain'||w.kind==='storm'){
    const n=Math.round(70+Math.min(1,w.mm/4)*170),slant=3+wind*10;c.strokeStyle='rgba(205,226,248,.5)';c.lineWidth=1.1;c.beginPath();
    for(let i=0;i<n;i++){const v=430+fr(i,3.1)*200,p=((still?0:t*v)+fr(i,78.2)*hh*3)%(hh+40),x=(fr(i,12.98)*(W+200)+p*slant/16)%(W+60)-30,y=y0+p-20;c.moveTo(x,y);c.lineTo(x-slant*.75,y-11);}
    c.stroke();c.strokeStyle='rgba(220,236,250,.35)';for(let i=0;i<n/7;i++){const q=still?.4:(t*1.7+fr(i,5.3))%1,k=Math.floor(t*1.7+fr(i,5.3)),x=fr(i+k*31,9.7)*W,y=y0+fr(i+k*17,4.4)*hh;c.globalAlpha=1-q;c.beginPath();c.ellipse(x,y,2+q*6,1+q*3,0,0,7);c.stroke();}
    c.globalAlpha=1;
    if(w.kind==='storm'&&!still){const q=t%23;if(q<.5){c.fillStyle=`rgba(235,240,255,${(.2*(1-q/.5)).toFixed(3)})`;c.fillRect(0,y0,W,hh);}}
  }
  if(w.kind==='snow'){c.fillStyle='rgba(255,255,255,.92)';const n=Math.round(90+Math.min(1,w.mm/2)*150);c.beginPath();for(let i=0;i<n;i++){const v=26+fr(i,3.1)*30,p=((still?0:t*v)+fr(i,78.2)*hh)%(hh+20),x=(fr(i,12.98)*(W+80)+Math.sin(t*.9+i)*9+p*wind*.7)%(W+40)-20,y=y0+p-10,r=1+fr(i,7.7)*1.7;c.moveTo(x+r,y);c.arc(x,y,r,0,7);}c.fill();}
  if(fireworksOn())for(const b of fireworksNow(t))for(let i=0;i<34;i++){const a=i/34*6.283,q=b.q,r=Math.sqrt(q)*(62+(i%3)*14);circle(c,b.x*T+Math.cos(a)*r,(b.y+15.5)*T+Math.sin(a)*r*.8+q*q*26,2.1*(1-q)+.5,b.col);}
  c.restore();
}
function fireworksNow(t) {       // the same bursts for both views: where, which colour, how far
  const l=[],C=['#ffd45e','#ff7f6e','#8fe3ff','#c9a2ff','#a6f08f'];for(let i=0;i<4;i++){const k=t/1.9+i*.27,n=Math.floor(k),fr=a=>{const v=Math.sin((n*4+i+1)*a)*43758.5453;return v-Math.floor(v);};l.push({x:3+fr(12.98)*34,y:1+fr(78.2)*7,q:k-n,col:C[Math.floor(fr(3.7)*C.length)]});}return l;
}
function drawHouseLights(c,t) {       // Christmas lights along the front of the house
  if(!householdLife().yule?.lights)return;const C=['#ff6b5e','#ffd45e','#7fe08a','#7fc4ff'],still=calmScreen();c.save();c.strokeStyle='rgba(30,40,34,.6)';c.lineWidth=1;c.beginPath();for(let x=.3;x<39.6;x+=1.3)if(x<11.9||x>15){c.moveTo(x*T,14.86*T);c.quadraticCurveTo((x+.65)*T,15.06*T,(x+1.3)*T,14.86*T);}c.stroke();
  let i=0;for(let x=.6;x<39.6;x+=.65)if(x<12.6||x>15.4){i++;const a=still?.9:.62+.38*Math.sin(t*.9+i*1.7),y=(14.88+(i%2?.09:.02))*T,col=C[i%4];c.globalAlpha=a*.3;circle(c,x*T,y,6,col);c.globalAlpha=a;circle(c,x*T,y,2.2,col);}c.restore();
}
function showSky() {       // the small line at the top right of the picture
  const el=$('skyLine');if(!el?.firstElementChild)return;const w=climate(),text=SKY[w.kind]+' '+w.temp+' °C · '+skyWords(w)+(w.real?' · '+householdLife().place.name:' · simulated');
  if(el.dataset.t!==text){el.dataset.t=text;el.firstElementChild.textContent=text;el.title=cap(w.season)+(w.real?'. The real weather in '+householdLife().place.name+' now, looked up once an hour.':'. No live weather now, so the game makes up one that fits the season.');}el.lastElementChild.hidden=!w.real;
}

/* ---------------- Children: they live here and grow up. They are never among the residents (sims): so no job, no vote, no rent,
   no landlord, no eviction, no model of their own, and nobody can ask them out, quarrel with them or order them about ---------------- */
const KID_MAX=2, KID_WORDS={infant:'baby',preschooler:'small child',schoolchild:'schoolchild',teen:'teenager','young adult':'young adult'};
const KID_LIKES={play:'building things',draw:'drawing',read:'stories and books',outside:'being outside',animals:'animals'};
const KID_COSTS={infant:[14,'Nappies and baby clothes'],preschooler:[13,'Clothes and pencils'],schoolchild:[20,'Clothes and things for school'],teen:[27,'Clothes, school and pocket money']}, COT_COST=70, SITTER_PAY=2.5;
function childStage(k){return k.age<3?'infant':k.age<6?'preschooler':k.age<13?'schoolchild':k.age<18?'teen':'young adult';}
const kidWord=k=>KID_WORDS[childStage(k)],kidChild=k=>k.gender==='f'?'daughter':'son',kidPr=k=>PRONOUNS[k.gender]||PRONOUNS.n;
const kidSize=k=>clamp([.44,.5,.56,.6,.64,.67,.7,.73,.75,.78,.8,.83,.85,.88,.91,.93,.95,.97][Math.floor(k.age)]||.97,.44,.97);
const youngOnes=()=>householdLife().children.filter(k=>!k.adult);
const kidsHome=()=>youngOnes().filter(k=>!k.home||k.stay);       // in this house now, for good or for a weekend
const kidById=id=>typeof id==='string'&&id[0]==='k'?householdLife().children.find(k=>k.id===id&&!k.adult):undefined;
function familyChildren(s){return householdLife().children.filter(k=>k.parents.includes(s.id)&&!k.adult);}
const parentsOf=k=>k.parents.map(simById).filter(Boolean),parentsHere=k=>parentsOf(k).filter(s=>!s.guest);
const raisedWith=(a,b)=>!!(a.biography?.raised?.includes(b.id)||b.biography?.raised?.includes(a.id));
const offLimits=(a,b)=>relatives(a,b)||raisedWith(a,b);       // family, and everybody who lived here while one of the two was a child
const kidLog=(k,text,type='event')=>addLog(type,text,kidFig(k));
function kidStory(k,text){(k.story||=[]).push({t:Math.floor(world.minutes),x:text});if(k.story.length>40)k.story.splice(1,1);}
function setupKid(k) {       // fills only what is missing; a child from before keeps everything
  const h=householdLife();if(!k.id){h.nextKid=(h.nextKid||0)+1;k.id='k'+h.nextKid;}
  k.gender||=nameGender(k.name)||anyGender();if(k.adult){const s=simById(k.adult),b=s?.biography;if(b&&!b.raised)b.raised=everyone().filter(o=>o!==s&&(!o.guest||k.parents.includes(o.id))&&(o.movedIn||0)<(s.movedIn||0)).map(o=>o.id);return k;}
  if(!k.body){const R=mulberry32(h.days*31+k.name.length*977+(+k.id.slice(1))*7919);k.body={skin:SKINS[R()*SKINS.length|0],hair:HAIRS[R()*(HAIRS.length-1)|0],pants:PANTS[R()*PANTS.length|0]};k.color=pick(AVATAR_COLORS());k.look=pick(k.gender==='f'?['long','bun','curls']:['short','plain','curls']);k.like=Object.keys(KID_LIKES)[R()*5|0];k.way=[R()*2-1,R()*2-1,R()*2-1].map(v=>Math.round(v*100)/100);}       // way: quiet … lively, shy … open, dreamy … careful
  k.bond||={};k.knew||=[];k.needs||={food:80,rest:80,fun:70,love:70};k.home??=null;
  if(!k.home&&!parentsHere(k).length){const p=parentsOf(k)[0];k.home=p?p.id:'family';}       // the parents moved out before children were part of the house
  return k;
}
const kidMood=k=>Math.round((k.needs.food+k.needs.rest+1.5*k.needs.fun+2*k.needs.love)/5.5);
/* ---- the figure: only for the eye, never saved ---- */
const kidRun=new Map();let sitter=null;
function figure(id,name,color,gender,body,x,y,more={}) {
  return {id,n:/\d/.test(id)?50+(+id.slice(1)):49,isKid:true,name,color,gender,look:more.look||(gender==='f'?'long':'short'),body,x,y,dir:DOWN,walkPhase:0,path:[],onArrive:null,state:'idle',activity:null,obj:null,spotIdx:-1,timer:1,label:'',needs:{mood:75,stress:0,hygiene:90},moodlets:[],traits:[],guest:false,partnerId:null,thought:null,bubble:null,climb:null,...more};
}
function kidFig(k) {
  let f=kidRun.get(k.id);if(f?.kid===k)return f;const l=ZONE_TILES[ZONE_TILES[kidBed(k)?.zone]?.length?kidBed(k).zone:'living_room'],t=pick(l);
  kidRun.set(k.id,f=figure(k.id,k.name,k.color,k.gender,k.body,(t.x+.5)*T,(t.y+.5)*T,{kid:k,look:k.look}));return f;
}
const figOut=f=>!!f.out;
const kidFigures=()=>[...kidsHome().map(kidFig).filter(f=>!figOut(f)),...(sitter&&!sitter.gone?[sitter]:[])];
const figSize=f=>f.kid?kidSize(f.kid):1;
const figTag=f=>f.kid?f.name:f.name+' · sitter';
/* ---- a bed of their own ---- */
const kidBunk=key=>!!household.dailyLife?.children.some(k=>k.bunk===key&&!k.adult);       // that place is taken by a child
const kidsIn=z=>kidsHome().some(k=>kidBed(k)?.zone===z||!kidFig(k).out&&grid[tileOf(kidFig(k)).y][tileOf(kidFig(k)).x].zone===z);       // not a room for the two of them
const kidBeds=()=>(homeOf().additions||[]).filter(a=>/^(cot|kidbed)(side)?$/.test(a.type));       // …side: along the wall, where there is no room for one that stands in the room
const isCot=a=>a.type.startsWith('cot'), bedSide=a=>!!a?.type?.endsWith?.('side');
function kidBed(k) {
  const l=kidBeds(),own=k.cot&&l.find(a=>a.x===k.cot[0]&&a.y===k.cot[1]);if(own)return own;
  const free=l.find(a=>!youngOnes().some(o=>o!==k&&o.cot&&o.cot[0]===a.x&&o.cot[1]===a.y));if(free){k.cot=[free.x,free.y];return free;}k.cot=null;
  if(k.bunk){const [id,i]=k.bunk.split(':'),o=itemOf(id);if(o?.type==='bed'&&o.spots[+i]&&!residents().some(s=>s.bunk===k.bunk))return o;k.bunk=null;k.bedAt=0;}return null;
}
function kidRooms(k) {       // the room of the parents first, then rooms with a free bed, then the other bedrooms
  const own=[...new Set(parentsHere(k).map(s=>placeOf(s)?.o.zone).filter(Boolean))],free=z=>beds().some(o=>o.zone===z&&o.spots.some((_,i)=>!residents().some(s=>s.bunk===o.id+':'+i)));
  return [...own,...BEDROOMS.filter(z=>!own.includes(z)).sort((a,b)=>free(b)-free(a))];
}
function kidBedSpot(k) {
  const H=homeOf(),on=(x,y,w,h)=>sims.some(s=>{const t=tileOf(s);return t.x>=x&&t.x<x+w&&t.y>=y&&t.y<y+h;});
  for(const room of kidRooms(k))for(const side of ['','side']){
    const type=(k.age<3?'cot':'kidbed')+side,[,w,h]=furnishings[type];
    const z=ZONES[room],l=[];for(let y=z.y;y<=z.y+z.h-h;y++)for(let x=z.x;x<=z.x+z.w-w;x++)if(!on(x,y,w,h))l.push([(x===z.x||x===z.x+z.w-w?0:3)+(y===z.y||y===z.y+z.h-h?0:1),x,y]);
    for(const [,x,y] of l.sort((a,b)=>a[0]-b[0])){const a=extraPiece(type,x,y,k.color);if(a&&a.zone===room&&housePlan(H.pos,plantsOf(),{},undefined,[...H.additions,a]))return a;}
  }return null;
}
function placeKidBed(k) {       // the parents buy it. If there is no room for one anywhere: a free bed of the grown-ups
  if(kidBed(k)||world.minutes<(k.bedAt||0))return;k.bedAt=world.minutes+180;const H=homeOf(),a=kidBedSpot(k);
  if(a){H.additions.push(a);syncAdditions(H.additions);applyHome();k.cot=[a.x,a.y];const by=kidPay(k,COT_COST,isCot(a)?'A cot for '+k.name:'A bed for '+k.name);kidLog(k,(isCot(a)?'🧸 A cot':'🛏️ A small bed')+' for '+k.name+' now stands in '+ZONES[a.zone].name+(by?'. '+by:'')+'.');return;}
  for(const z of kidRooms(k))for(const o of beds())if(o.zone===z)for(const i of o.spots.keys())if(!residents().some(s=>s.bunk===o.id+':'+i)&&!youngOnes().some(q=>q!==k&&q.bunk===o.id+':'+i)){k.bunk=o.id+':'+i;kidLog(k,'🛏️ There was no room for a small bed, so '+k.name+' sleeps in the free bed in '+ZONES[z].name+'.');return;}
}
function growBed(k) {       // from the cot to the small bed, in the same place
  const a=kidBed(k);if(!a||a.type==='bed'||!isCot(a)||k.age<3)return;const f=kidRun.get(k.id);if(f?.activity==='sleep')return;a.type=bedSide(a)?'kidbedside':'kidbed';syncAdditions(homeOf().additions);applyHome();const by=kidPay(k,COT_COST,'A bed for '+k.name);kidLog(k,'🛏️ '+k.name+' has outgrown the cot and sleeps in a real bed now'+(by?'. '+by:'')+'.');
}
function dropKidBed(k) {
  const a=k.cot&&kidBeds().find(a=>a.x===k.cot[0]&&a.y===k.cot[1]);k.cot=k.bunk=null;if(!a)return;const H=homeOf();H.additions=H.additions.filter(b=>b!==a);syncAdditions(H.additions);applyHome();
}
/* ---- money: the parents share it. If they are short the house helps, and the child never goes without ---- */
function kidPay(k,cost,what) {
  let left=cost;const got=[],take=(l,note)=>{const can=l.filter(s=>freeMoney(s)>6),each=left/(can.length||1);for(const s of can){const a=Math.min(each,Math.max(0,freeMoney(s)-5)),p=spend(s,Math.round(a*100)/100,note,'home');if(p>0){left-=p;got.push(s);}}};
  const P=parentsOf(k);take(P,what);if(left>.5)take(got.length?P.filter(s=>freeMoney(s)>6):[],what);const own=got.length;
  if(left>.5){const H=residents().filter(s=>!P.includes(s));take(H,what+' (helping out)');const help=[...new Set(got.slice(own))];if(help.length){for(const p of P)if(!p.guest)for(const o of help)feel(p,'grateful',o,'{o} helped to pay for '+k.name,.3,'child');k.spent=(k.spent||0)+cost-Math.max(0,left);return joinNames(help.map(s=>s.name))+' helped to pay';}}
  k.spent=(k.spent||0)+cost-Math.max(0,left);return left>.5?'A neighbour gave the rest':'';
}
/* ---- the day of a child ---- */
const kidBedtime=k=>k.age<3?19:k.age<6?19.5:k.age<10?20:k.age<13?20.5:21.75,kidWakes=k=>k.age<3?6.5:weekdayOf(dayIndex())>4?8.5:7;
const kidAsleep=k=>kidRun.get(k.id)?.activity==='sleep';
function kidNight(k){const h=minuteOfDay()/60;return h>=kidBedtime(k)||h<kidWakes(k);}
const kidNap=k=>{const h=minuteOfDay()/60;return k.age<2&&h>=9.5&&h<10.5||k.age<5&&h>=13&&h<14.5;};
function schoolOpen(day=dayIndex()) {       // weekdays, not in the holidays
  if(weekdayOf(day)>4)return false;const d=dateOf(day),m=d.getUTCMonth()+1,q=d.getUTCDate();return !isReal()||!(m===7||m===8||m===12&&q>=24||m===1&&q<=3);
}
const schoolEnd=k=>k.age<13?15:16,atSchool=k=>{const h=minuteOfDay()/60;return k.age>=6&&!k.stay&&schoolOpen()&&h>=8&&h<schoolEnd(k);};
const KID_WAITS={jog:1,tennis:1,ball_machine:1,basketball:1,shoot_hoops:1};       // no child runs after somebody on the track or a court
const KID_GARDEN=15;       // children play on this side of the garden, never near the pool
const awakeAdult=s=>isHere(s)&&(!atWork(s)||s.biography?.outing?.k==='two')&&!['passed_out'].includes(s.activity)&&!(s.guest&&s.leaving);
const adultsHome=()=>sims.filter(s=>(s.biography?.age??30)>=18&&awakeAdult(s)&&(!s.guest||kidsHome().some(k=>k.parents.includes(s.id))));
const twoIn=z=>sims.some(s=>s.biography?.outing?.k==='two'&&placeOf(s)?.o.zone===z);       // a closed door
function kidWalk(f,x,y,cb) {
  const st=nearestWalkable(tileOf(f).x,tileOf(f).y),p=findPath(st.x,st.y,x,y);if(!p)return false;f.path=p;f.inPose=false;f.state='walking';f.activity=null;f.obj=null;f.onArrive=cb||null;if(!f.going&&!f.leaving)f.label='On the way';return true;
}
function kidDo(f,act,mins,label,icon,dir=DOWN) {f.state='using';f.activity=act;f.timer=mins;f.label=label;f.dir=dir;f.thought=icon?{icon,text:label}:null;}
function kidStop(f) {const k=f.kid;if(f.activity==='sleep'){const a=f.bedAt;if(a){f.x=(a.x+.5)*T;f.y=(a.y+.5)*T;}}f.state='idle';f.activity=null;f.obj=null;f.path=[];f.onArrive=null;f.timer=1;f.thought=null;f.label=k?.name?'':f.label;f.bedAt=null;f.inPose=false;}
function toBed(f) {
  const k=f.kid,b=kidBed(k);if(!b){kidDo(f,'nap',60,'Sleeping','😴');return true;}const bed=b.type==='bed',i=bed?+k.bunk.split(':')[1]:0;
  const at=bed?{x:b.spots[i].ax,y:b.spots[i].ay}:(bedSide(b)?[[b.x,b.y-1],[b.x+1,b.y-1],[b.x,b.y+1],[b.x+1,b.y+1],[b.x-1,b.y],[b.x+2,b.y]]:[[b.x+1,b.y+1],[b.x-1,b.y+1],[b.x+1,b.y],[b.x-1,b.y],[b.x,b.y+2]]).map(([x,y])=>({x,y})).find(p=>walkable(p.x,p.y)&&grid[p.y][p.x].zone===b.zone);if(!at)return false;
  return kidWalk(f,at.x,at.y,()=>{f.bedAt=at;kidDo(f,'sleep',30,'Sleeping','😴');f.obj=b;f.spotIdx=i;f.inPose=true;if(bed){f.x=b.spots[i].px*T;f.y=b.spots[i].py*T;}else if(bedSide(b)){f.x=(b.x+1)*T;f.y=(b.y+.5)*T;f.inPose=true;}else{f.x=(b.x+.5)*T;f.y=(b.y+1.02)*T;f.inPose=true;}});
}
function kidSeat() {       // a free chair at the table; nobody is sent away for it
  const t=mealTable(8,null);if(!t)return null;const m=householdLife().meal,used=[...sims.filter(s=>s.inPose&&s.pose).map(s=>s.pose),...kidFigures().filter(f=>f.seat&&f.state==='using').map(f=>({x:f.x,y:f.y}))];
  return seatsAt(t).filter(p=>p.chair&&!used.some(u=>Math.hypot(u.x-p.x*T,u.y-p.y*T)<14)&&!(m?.seats||[]).some(q=>q.id&&q.ax===p.ax&&q.ay===p.ay)).at(-1)||null;
}
function kidSit(f,act,mins,label,icon) {
  const p=kidSeat();if(!p)return false;return kidWalk(f,p.ax,p.ay,()=>{f.seat=p;f.inPose=true;kidDo(f,act,mins,label,icon,p.dir);f.x=p.x*T;f.y=p.y*T;f.bedAt={x:p.ax,y:p.ay};});
}
function kidThings(k) {       // what a child of this age can do now, with how much they would like it
  const h=minuteOfDay()/60,w=k.way,q=(key,v)=>v+(k.like===key?1.1:0)+Math.random(),l=[],own=kidBed(k)?.zone,room=()=>pick(['living_room','living_room','landing',...(own&&!twoIn(own)?[own]:[])]);
  const floor=(act,label,icon,mins,zone=room())=>f=>{const own=(ZONE_TILES[zone]||[]).filter(p=>zone!=='park'||p.x<KID_GARDEN),t=pick(own.length?own:ZONE_TILES.living_room);return kidWalk(f,t.x,t.y,()=>kidDo(f,act,mins,label,icon));};
  l.push([q('play',1.2-(k.age>12?1.3:0)),floor('kid_play',k.age<3?'Playing on the floor':k.age<9?'Building with blocks':'Building a model','🧱',rand(20,45))]);
  if(k.age>=2)l.push([q('draw',.9+(w[2]<0?.3:0)),floor('kid_draw','Drawing','🖍️',rand(20,40))]);
  if(k.age>=6)l.push([q('read',.5+(k.age>9?.4:0)),floor('read','Reading','📖',rand(20,45))]);
  if(k.age>=12)l.push([q('phone',.9),floor('job_hunt','Writing to friends','💬',rand(15,35))]);
  if(k.age>=6&&pets.length)l.push([q('animals',.6),f=>{const p=pick(pets.filter(p=>p.state!=='sleeping'&&['living_room','landing','kitchen','park','hallway'].includes(zoneAt(p.x,p.y))&&p.x<(zoneAt(p.x,p.y)==='park'?KID_GARDEN:COLS)*T));if(!p)return false;const t=adjacentTile(currentTile(p),tileOf(f));return kidWalk(f,t.x,t.y,()=>{kidDo(f,'play_pet',rand(10,20),'Playing with '+p.name,'🐾');p.needs.fun=clamp(p.needs.fun+15,0,100);});}]);
  if(k.age>=3&&h>=9&&h<18.5&&!isWet(climate())&&climate().temp>-2&&adultsHome().some(s=>!sleeping(s))&&ZONE_TILES.park?.length)l.push([q('outside',.7+.5*w[0]),floor(k.age<13?'kid_play':'bench_kid',k.age<13?'Playing in the garden':'Out in the garden','🌳',rand(20,45),'park')]);
  const by=adultsHome().filter(s=>!sleeping(s)&&!s.biography?.outing&&!KID_WAITS[s.activity]&&zoneOf(s)!=='pool'&&!(zoneOf(s)==='park'&&s.x>KID_GARDEN*T)&&!BEDROOMS.includes(zoneOf(s))&&!['bathroom','gym'].includes(zoneOf(s))).sort((a,b)=>(k.bond[b.id]||0)-(k.bond[a.id]||0))[0];
  if(by&&k.age<11)l.push([.8+(100-k.needs.love)/60+Math.random(),f=>{f.follow=by.id;f.state='following';f.timer=rand(15,35);f.label='Following '+by.name+' around';f.thought={icon:'👣',text:f.label};return true;}]);
  return l.sort((a,b)=>b[0]-a[0]);
}
function kidDecide(f) {
  const k=f.kid,h=minuteOfDay()/60;f.seat=null;f.follow=null;f.thought=null;
  if(kidNight(k)||kidNap(k)){if(toBed(f))return;}
  const m=householdLife().meal,ate=k.ateAt??-1e9,due=[7,12,17.75].some(t=>h>=t&&h<t+1.6)&&world.minutes-ate>200;
  if(k.age>=1&&(due||m&&m.ate.length>1&&world.minutes-m.at<40&&world.minutes-ate>100)&&kidSit(f,'eat',22,'Eating at the table','🍽️')){k.ateAt=world.minutes;return;}
  if(k.age>=6&&schoolOpen()&&k.hw!==dayIndex()&&h>=schoolEnd(k)+.75&&h<20&&kidSit(f,'kid_write',k.age<13?30:50,'Doing homework','✏️')){k.hw=dayIndex();return;}
  for(const [,go] of kidThings(k).slice(0,3))if(go(f))return;
  f.state='idle';f.timer=rand(5,12);f.label='Looking around';
}
function moveFig(f,dt) {
  let d=(f.kid?f.kid.age<3?1.3:f.kid.age<6?2.3:2.9:2.8)*T*dt;const s=f.path[0];if(s&&!walkable(s.x,s.y)){f.path=[];kidStop(f);return;}
  while(d>0&&f.path.length){const c=f.path[0],x=(c.x+.5)*T,y=(c.y+.5)*T,q=Math.hypot(x-f.x,y-f.y);if(q>.01)f.dir=Math.atan2(y-f.y,x-f.x);if(q<=d){f.x=x;f.y=y;d-=q;f.path.shift();}else{f.x+=(x-f.x)/q*d;f.y+=(y-f.y)/q*d;d=0;}}f.walkPhase+=dt*11;
}
function kidFigStep(f,dtReal,dt) {
  if(f.state==='walking'){moveFig(f,dtReal);if(f.state==='walking'&&!f.path.length){f.state='idle';f.timer=1;const cb=f.onArrive;f.onArrive=null;cb?.();}return;}
  if(f.state==='following'){const s=simById(f.follow),z=s&&isHere(s)&&zoneOf(s);f.timer-=dt;if(!s||!isHere(s)||atWork(s)||f.timer<=0||['pool','bathroom','gym'].includes(z)||BEDROOMS.includes(z)&&z!==kidBed(f.kid)?.zone||z==='park'&&s.x>KID_GARDEN*T||KID_WAITS[s.activity]||s.biography?.outing){kidStop(f);return;}
    f.look2=(f.look2||0)-dtReal;if(f.look2<=0){f.look2=.8;const a=currentTile(s),b=tileOf(f);if(Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y))>2){const g=adjacentTile(a,b),p=walkable(b.x,b.y)&&findPath(b.x,b.y,g.x,g.y);if(p)f.path=p;}}moveFig(f,dtReal);return;}
  f.timer-=dt;
}
function kidTick(dtReal,dt) {
  const h0=householdLife();if(!h0.children.length&&!sitter)return;let fresh=false;for(const k of h0.children)if(!k.id||!k.adult&&(!k.body||!k.needs)){setupKid(k);fresh=true;}if(fresh)renderChips();const all=youngOnes();if(!all.length){if(sitter)sitter=null;if(kidRun.size)kidRun.clear();return;}
  kidPlaces();const here=kidsHome(),now=world.minutes;
  for(const id of kidRun.keys())if(!here.some(k=>k.id===id))kidRun.delete(id);
  for(const k of here) {
    const f=kidFig(k),n=k.needs;for(const s of sims)if(!k.knew.includes(s.id))k.knew.push(s.id);       // whoever knew the child is never a partner later
    placeKidBed(k);growBed(k);
    if(atSchool(k)){if(!f.out&&f.going!=='school'){kidStop(f);f.going='school';f.label='Going to school';f.thought={icon:'🎒',text:'Off to school.'};if(!kidWalk(f,GATE.x,GATE.y,()=>{f.out='school';f.going=null;}))f.out='school';}}
    else if(f.out==='school'||f.going==='school'){const was=f.out;f.out=f.going=null;if(was){f.x=(GATE.x+.5)*T;f.y=(GATE.y+.5)*T;}kidStop(f);if(was)schoolDone(k);}
    const asleep=f.activity==='sleep'||f.activity==='nap',play=['kid_play','kid_draw','play_pet','read','job_hunt','bench_kid'].includes(f.activity);
    n.rest=clamp(n.rest+dt*(asleep?.2:-.06),40,100);n.food=clamp(n.food+dt*(f.activity==='eat'?2.2:-.045),45,100);n.fun=clamp(n.fun+dt*(play?.35:asleep||f.out?0:-.05),30,100);n.love=clamp(n.love+dt*(f.with?.7:f.state==='following'?.2:asleep?0:-.018),30,100);f.needs.mood=kidMood(k);if(k.age<1&&n.food<55)n.food=96;       // the bottle
    if(f.with&&(!isHere(simById(f.with)||{})||now>=f.withUntil||f.kid&&simById(f.with)?.label!==f.withLabel)){f.with=null;kidStop(f);}
    if(f.out)continue;const fire=itemOf('stove')?.fireUntil>performance.now();
    if(fire&&!f.fled&&grid[tileOf(f).y][tileOf(f).x].zone==='kitchen'){f.fled=true;const t=pick(ZONE_TILES.living_room);kidStop(f);kidWalk(f,t.x,t.y);}else if(!fire)f.fled=false;
    if(f.obj&&f.activity==='sleep'&&f.obj!==kidBed(k))kidStop(f);
    if(asleep&&!kidNight(k)&&!kidNap(k))kidStop(f);else if(asleep)f.timer=30;
    else if((kidNight(k)||kidNap(k))&&!f.with&&!f.going&&f.state!=='walking'&&(f.timer<=0||f.state==='following'||minuteOfDay()/60>kidBedtime(k)+.4))kidDecide(f);
    kidFigStep(f,dtReal,dt);
    if((f.state==='idle'||f.state==='using')&&f.timer<=0&&!f.with&&!f.going){const was=f.bedAt;if(f.state==='using'&&was){f.x=(was.x+.5)*T;f.y=(was.y+.5)*T;}f.state='idle';f.activity=null;f.obj=null;f.bedAt=null;f.inPose=false;kidDecide(f);}
    if(f.state==='idle'&&!walkable(tileOf(f).x,tileOf(f).y)){const t=nearestWalkable(tileOf(f).x,tileOf(f).y);f.x=(t.x+.5)*T;f.y=(t.y+.5)*T;}
  }
  sitterTick(here.filter(k=>!kidFig(k).out),dtReal,dt);tellSchool(here);
}
/* ---- never alone: when the last grown-up leaves, a sitter is there ---- */
const SITTERS=['Nele','Bram','Alicia','Koen'];
const kidWatch=()=>{const l=householdLife().children.length?kidsHome().filter(k=>!kidFig(k).out):[];if(l.length)sitterTick(l,0,0);};       // once more at the end of a step: whoever leaves in it leaves no child alone
function sitterTick(here,dtReal,dt) {
  const need=here.length&&!adultsHome().length;
  if(need&&(!sitter||sitter.gone)){const name=pick(SITTERS.filter(n=>!everyone().some(o=>o.name===n))),t=pick(ZONE_TILES.living_room);sitter=figure('sitter',name,'#6f8fae',nameGender(name),randomBody(),(t.x+.5)*T,(t.y+.5)*T);sitter.label='Looking after '+joinNames(here.map(k=>k.name));sitter.thought={icon:'🧸',text:sitter.label};sitter.from=world.minutes;if(!world.away||world.minutes-(householdLife().sitAt??-1e9)>1440)addLog('event','🧸 '+name+', the sitter, looks after '+joinNames(here.map(k=>k.name))+' while everybody is out.',kidFig(here[0]));householdLife().sitAt=world.minutes;}
  if(!sitter)return;sitter.mins=(sitter.mins||0)+dt;
  if(!need&&!sitter.leaving){const cost=Math.max(3,Math.round(sitter.mins/60*SITTER_PAY));sitter.leaving=true;sitter.label='Going home';if(here[0]||youngOnes()[0])kidPay(here[0]||youngOnes()[0],cost,'Sitter');if(!kidWalk(sitter,GATE.x,GATE.y,()=>{sitter.gone=true;}))sitter.gone=true;}
  if(need&&sitter.leaving){sitter.leaving=false;sitter.mins=0;kidStop(sitter);}
  if(sitter.gone){sitter=null;return;}
  if(sitter.state==='walking')return kidFigStep(sitter,dtReal,dt);
  sitter.timer-=dt;if(sitter.timer<=0&&here.length){sitter.timer=rand(8,20);const f=kidFig(here[0]),t=adjacentTile(tileOf(f),tileOf(sitter));if(walkable(t.x,t.y))kidWalk(sitter,t.x,t.y,()=>{sitter.timer=rand(10,25);});}
}
/* ---- school: good days and bad ones, told at the table ---- */
const SCHOOL={good:['got a good mark','read aloud, and everybody listened','was praised for a drawing','made a new friend','solved the hardest sum','scored in the ball game','was chosen for the school play'],bad:['got a bad mark','sat alone in the break','forgot the homework','did not understand the sums','had words with a friend','was laughed at for a wrong answer'],usual:['had a day like most others','learned something about whales','had pancakes for lunch','practised writing','went to the library with the class']};
function schoolDone(k) {
  const v=.52+.12*k.way[2]+.06*k.way[1]+(k.hwDay?.09:-.03)+(k.helped?.08:0)+(k.needs.love-60)/260+rand(-.42,.42),how=v>.74?'good':v<.27?'bad':'usual';k.hwDay=k.helped=0;
  k.school={day:dayIndex(),how,x:pick(SCHOOL[how]),told:0};const s=k.marks||=[0,0,0];s[{good:0,usual:1,bad:2}[how]]++;k.needs.fun=clamp(k.needs.fun+(how==='good'?12:how==='bad'?-12:0),30,100);
  if(how!=='usual')kidStory(k,cap(k.school.x)+' at school.');
}
function tellSchool(here) {
  if(world.away)return;const h=minuteOfDay()/60,m=householdLife().meal;
  for(const k of here){const q=k.school;if(!q||q.told||q.day!==dayIndex())continue;const table=h>=17&&m&&m.ate.length&&world.minutes-m.at>8?m.ate.map(simById).filter(s=>s&&isHere(s)&&s.activity==='eat'):[],P=parentsOf(k).filter(s=>isHere(s)&&!atWork(s)&&!sleeping(s));
    const ears=table.some(s=>k.parents.includes(s.id))?table:h>=19.25?P:[];if(!ears.length)continue;q.told=1;
    kidLog(k,(q.how==='good'?'🎒 ':q.how==='bad'?'🎒 ':'🎒 ')+k.name+' told '+joinNames(ears.map(s=>s.name))+(table.length?' at dinner':'')+': '+kidPr(k).they+' '+q.x+' at school today.');
    for(const s of ears){k.bond[s.id]=clamp((k.bond[s.id]||0)+.6,0,100);const mine=k.parents.includes(s.id);if(mine||q.how!=='usual')remember(s,k.name+' '+q.x+' at school.',{type:mine?'home':'daily'});if(mine){s.needs.fun=clamp(s.needs.fun+(q.how==='good'?3:0),0,100);s.needs.stress=clamp(s.needs.stress+(q.how==='good'?-2:q.how==='bad'?2:0),0,100);}}
    const p=ears.find(s=>k.parents.includes(s.id));if(q.how==='bad'&&p&&!p.guest&&dayIndex()-(k.asked??-99)>=5){k.asked=dayIndex();badDay(k,p);}
  }
}
function badDay(k,p) {       // now and then the model of a parent is asked what they do about it
  const {A,C}=big5(p),x=k.school.x,o=[['comfort','Listen, and comfort '+k.name],['practise','Sit down together and practise'],['teacher','Go and talk with the teacher'],['wait','Let '+k.name+' try it alone']];
  ponder('kid:'+k.id,p,()=>({icon:'🎒',title:'A bad day at school',about:'Your '+kidChild(k)+' '+k.name+' ('+Math.floor(k.age)+' years old) '+x+' at school today. This is not about a house rule. You are the parent: what do you do?',options:o}),
    ()=>[Object.entries({comfort:.5+.5*A,practise:.4+.5*C,teacher:.3+.3*C+.2*big5(p).E,wait:.3-.3*A}).map(([a,v])=>[a,v+.3*Math.random()]).sort((a,b)=>b[1]-a[1])[0][0],''],
    (c,why)=>{const w=why&&why.length>5?' “'+why.slice(0,140)+'”':'',b=k.bond;if(c==='comfort'){k.needs.love=clamp(k.needs.love+18,30,100);b[p.id]=clamp((b[p.id]||0)+2.5,0,100);}else if(c==='practise'){k.helped=1;b[p.id]=clamp((b[p.id]||0)+1.5,0,100);}else if(c==='teacher')k.hwDay=k.helped=1;else k.way[2]=clamp(k.way[2]+.04,-1,1);
      noteLife(p,{comfort:'I comforted '+k.name+' after a bad day at school.',practise:'I sat down with '+k.name+' to practise for school.',teacher:'I talked with the teacher of '+k.name+'.',wait:'I let '+k.name+' try it alone, and said that I am there.'}[c]+w,'home');});
}
/* ---- what the grown-ups can do: the parents first, others when they like the child ---- */
function goToKid(s,k,mins,icon,label,done,act='kid_play') {
  const f=kidFig(k);if(f.out||f.activity==='sleep'&&act!=='story')return idleWith(s,'🙂',k.name+' is '+(f.out?'at school':'asleep')+'.',4);
  const start=()=>{if(f.out)return idleWith(s,'🙂',k.name+' is at school.',4);idleWith(s,icon,label,mins);s.label=label;if(f.activity!=='sleep'){f.path=[];f.follow=null;f.seat=null;kidDo(f,act==='story'?'read':act==='kid_play'&&k.age>12?null:act,mins+5,act==='story'?'Listening to a story':'With '+s.name,icon);f.dir=Math.atan2(s.y-f.y,s.x-f.x);}s.dir=Math.atan2(f.y-s.y,f.x-s.x);f.with=s.id;f.withUntil=world.minutes+mins;f.withLabel=label;k.bond[s.id]=clamp((k.bond[s.id]||0)+(k.parents.includes(s.id)?1.6:1.3),0,100);done?.();};
  const t=adjacentTile(tileOf(f),currentTile(s),s);if(f.activity!=='sleep'){const at=f.bedAt;if(f.inPose&&at){f.x=(at.x+.5)*T;f.y=(at.y+.5)*T;}f.path=[];f.onArrive=null;f.follow=null;f.seat=null;f.obj=null;f.bedAt=null;f.inPose=false;kidDo(f,null,20,'Waiting for '+s.name,'');}releaseClaims(s);s.label='Going to '+k.name;if(!walkTo(s,t.x,t.y,start))start();
}
function kidChoices(s,once) {
  const h=householdLife(),hr=minuteOfDay()/60,B=big5(s),day=dayIndex(),list=kidsHome().filter(k=>!kidFig(k).out&&!kidFig(k).with);if(!list.length)return;
  const mine=list.find(k=>k.parents.includes(s.id)&&k.cared!==h.days),care=(k,score)=>once('childcare','Care for '+k.name,score,()=>goToKid(s,k,k.age<3?40:22,'🧸','Caring for '+k.name,()=>{k.cared=h.days;s.needs.energy=clamp(s.needs.energy-4,0,100);k.needs.love=clamp(k.needs.love+10,30,100);noteLife(s,'I spent time caring for '+k.name+'.','home');}),120);
  if(mine&&!kidAsleep(mine))return care(mine,95);
  const l=[];for(const k of list){
    const P=k.parents.includes(s.id),b=k.bond[s.id]||0,warm=P?16+6*B.A:b/6+12*B.A+7*quirk(s,'kids')-4;if(!P&&warm<3)continue;const f=kidFig(k),bed=kidBedtime(k);
    if(!P&&k.cared!==h.days&&hr>=17&&!kidAsleep(k)&&parentsHere(k).every(p=>!isHere(p)||atWork(p)))l.push([48+warm,()=>care(k,48+warm)]);
    if(k.story2!==day&&k.age<10&&hr>=bed-.75&&hr<bed+.75)l.push([48+warm,()=>once('kidstory','Read '+k.name+' a story before bed',48+warm,()=>{k.story2=day;goToKid(s,k,15,'📖','Reading '+k.name+' a story',()=>{k.needs.love=clamp(k.needs.love+8,30,100);remember(s,'I read '+k.name+' a story before bed.',{type:'home'});},'story');},900)]);
    if(k.age>=6&&schoolOpen()&&!k.helped&&hr>=schoolEnd(k)+.5&&hr<19.5&&!kidAsleep(k))l.push([42+warm+5*B.C,()=>once('kidhomework','Help '+k.name+' with homework',42+warm+5*B.C,()=>goToKid(s,k,25,'✏️','Helping '+k.name+' with homework',()=>{k.helped=k.hwDay=1;k.hw=day;remember(s,'I helped '+k.name+' with homework.',{type:'home'});},'kid_draw'),900)]);
    if(!kidAsleep(k)&&hr>=8&&hr<bed-.5)l.push([36+warm+(70-s.needs.fun)/8+(70-k.needs.love)/6,()=>once('kidplay',(k.age<13?'Play with ':'Spend some time with ')+k.name,36+warm+(70-s.needs.fun)/8+(70-k.needs.love)/6,()=>goToKid(s,k,25,'🧱',(k.age<13?'Playing with ':'Talking with ')+k.name,()=>{s.needs.fun=clamp(s.needs.fun+7,0,100);s.needs.social=clamp(s.needs.social+5,0,100);remember(s,(k.age<13?'I played with ':'I had a good talk with ')+k.name+'.',{type:'home'});}),420)]);
  }
  l.sort((a,b)=>b[0]-a[0])[0]?.[1]();
}
/* ---- wanting a child: a matter of character and circumstances, never of gender ---- */
const kidWish=s=>signed(.45*big5(s).A+.8*quirk(s,'wantchild')-.2*big5(s).N+(has(s,'Loner')?-.3:0)+(biography(s).age>52?-.8:0));
const kidRoom=(more=1)=>kidsHome().length+(household.move?.kind==='in'?youngOnes().filter(k=>k.home===household.move.who).length:0)+more<=KID_MAX;
const kidsFit=g=>!familyChildren(g).some(k=>k.home===g.id)||kidRoom(youngOnes().filter(k=>k.home===g.id&&!k.stay).length);       // may this friend move in with the children who live with them?
const keepsTouch=g=>householdLife().children.some(k=>!k.adult&&k.parents.includes(g.id)||k.adult===g.id&&k.parents.some(id=>simById(id)&&!simById(id).guest));
function mayAdopt(a,b) {
  return !a.guest&&!b.guest&&!!simById(a.id)&&grown(a)&&grown(b)&&!a.going&&!b.going&&kidRoom()&&!(household.move&&[a.id,b.id].includes(household.move.who))&&[a,b].every(s=>familyChildren(s).every(k=>k.age>=3))&&freeMoney(a)+freeMoney(b)>220&&kidWish(a)>-.15&&dayIndex()-(biography(a).noChild??-99)>=8;
}
function adoptChild(a,b) {
  const h=householdLife(),used=new Set([...h.children,...everyone(),...pets].map(v=>v.name)),gender=anyGender(),name=pick({f:['Lea','Louise','Rowan','Ari','Robin','Mila','Nora'],m:['Tijs','Maxim','Rowan','Pip','Robin','Milo','Noah']}[gender].filter(n=>!used.has(n)))||'Robin '+(h.children.length+1);
  const k=setupKid({name,gender,parents:[a.id,b.id],age:0,days:0,cared:h.days,home:null});h.children.push(k);kidStory(k,'Came to live with '+a.name+' and '+b.name+'.');renderChips();
  for(const o of residents())if(o!==a&&o!==b)remember(o,a.name+' and '+b.name+' adopted a '+(gender==='f'?'girl':'boy')+', '+name+'.',{type:'home'});return k;
}
/* ---- parents who part or move: the child goes with one of them, and keeps the other ---- */
function kidLean(k,p,o) {       // above 0: rather with p. How close they are, and home and school that stay the same
  return (k.bond[p.id]||0)-(k.bond[o.id]||0)+6*kidWish(p)-6*kidWish(o)+clamp((freeMoney(p)-freeMoney(o))/120,-4,4);
}
function planKids() {       // as soon as a parent is about to leave, the two talk about it
  const m=household.move;if(!m||m.kind!=='out')return;const s=simById(m.who);if(!s||s.guest)return;
  for(const k of kidsHome().filter(k=>!k.stay&&k.parents.includes(s.id))){
    if(k.plan?.at===m.at&&k.plan.who===s.id)continue;const o=parentsHere(k).find(p=>p!==s);k.plan={who:s.id,at:m.at,with:o?null:s.id};
    if(!o){kidLog(k,'🧳 '+k.name+' goes along with '+s.name+'.');continue;}
    const own=()=>[kidLean(k,s,o)-8>0?'me':'other',''];
    ponder('kidhome:'+k.id,s,()=>({icon:'🧳',title:'Where the child lives',about:'You are moving out. '+o.name+' stays in the house. Your '+kidChild(k)+' '+k.name+' ('+Math.floor(k.age)+' years old) is '+(kidLean(k,s,o)>4?'closer to you':kidLean(k,s,o)<-4?'closer to '+o.name:'close to both of you')+' and has a bed'+(k.age>=6?' and school':'')+' here. This is not about a house rule. What do you want to agree with '+o.name+'?',options:[['me',k.name+' comes with me, and sees '+o.name+' often'],['other',k.name+' stays here with '+o.name+', and I see '+k.name+' often']]}),own,
      (c,why)=>{if(!k.plan||k.plan.at!==m.at)return;const lean=kidLean(k,o,s)+8,want=c==='me'?s:o,other=lean>0?o:s,w=want===other?want:Math.abs(lean)>14?other:want;k.plan.with=w.id;const q=why&&why.length>5?' “'+why.slice(0,140)+'”':'',t=w===s?k.name+' will live with '+s.name:k.name+' stays here with '+o.name;
        addLog('event','🧳 '+s.name+' and '+o.name+' agreed: '+t+', and sees the other parent often.'+(want===w?q:''),s);for(const p of [s,o])remember(p,(p===s?o:s).name+' and I agreed: '+t+'.',{type:'home',big:true});});
  }
}
function kidsLeave(s,removed) {       // called when a parent has just moved out
  for(const k of youngOnes().filter(k=>(!k.home||k.stay)&&k.parents.includes(s.id))){
    if(k.stay){if(k.home===s.id||!parentsHere(k).length){k.stay=null;kidRun.delete(k.id);dropKidBed(k);}continue;}
    const o=parentsHere(k).find(p=>p!==s),w=!o?s:k.plan?.who===s.id&&k.plan.with!=null?k.plan.with===s.id?s:o:kidLean(k,s,o)-8>0?s:o;k.plan=null;
    if(w===s){k.home=s.id;kidRun.delete(k.id);if(!o)dropKidBed(k);kidStory(k,'Moved out with '+s.name+'.');addLog('event','🧒 '+k.name+' moved out with '+s.name+(o?' and comes to stay with '+o.name+' every second weekend':'')+'.',s);remember(s,k.name+' lives with me.',{type:'home',big:true});if(o)remember(o,k.name+' lives with '+s.name+' now, and is here every second weekend.',{type:'home',big:true});}
    else{kidStory(k,s.name+' moved out. '+k.name+' stayed with '+o.name+'.');addLog('event','🧒 '+k.name+' stays here with '+o.name+'. '+s.name+' will come and visit.',o);remember(s,k.name+' stays with '+o.name+'. I will visit often.',{type:'home',big:true});}
    for(const r of residents())if((k.bond[r.id]||0)>35&&w===s&&r!==o)remember(r,'I miss '+k.name+'.',{type:'feeling'});
  }renderChips();
}
function kidPlaces() {       // whatever happens, a child is where one of the parents is
  planKids();
  for(const k of youngOnes()){
    if(typeof k.home==='number'){const p=simById(k.home);if(p&&!p.guest){if(!k.stay&&!kidRoom()){const o=kidsHome().find(q=>q.stay);if(o)o.stay=null;}k.home=k.stay=null;kidStory(k,'Came to live in the house with '+p.name+'.');addLog('event','🧒 '+k.name+' moved in with '+p.name+'.',p);renderChips();}
      else if(!p){const o=parentsOf(k)[0];if(!o)k.home='family';else if(o.guest)k.home=o.id;else k.home=null;k.stay=null;}
      else if(k.stay&&(world.minutes>=k.stay||!parentsHere(k).length)){k.stay=null;kidRun.delete(k.id);addLog('event','🎒 '+k.name+' went back to '+p.name+'.',p);renderChips();}}
    else if(!k.home&&!parentsHere(k).length){const p=parentsOf(k)[0];k.home=p?p.id:'family';kidRun.delete(k.id);dropKidBed(k);renderChips();}
  }
}
function kidContact(k) {       // the parent who lives somewhere else stays part of the child's life
  const P=parentsOf(k),out=P.find(p=>p.guest&&(k.home?p.id!==k.home:true)),here=parentsHere(k)[0],day=dayIndex();
  if(!k.home&&out&&here){if(day%3===0){sendText(out,here,pick(['How is '+k.name+'? Give '+kidPr(k).them+' a hug from me.','Can I speak to '+k.name+' tonight?','Tell '+k.name+' that I am thinking of '+kidPr(k).them+'.']));k.bond[out.id]=clamp((k.bond[out.id]||0)+.5,0,100);}
    if(!world.away&&!out.visit&&isHere(out)===false&&day-(k.seen??-99)>=5){const t=visitSlot(out,here);if(t){out.visit={...t,host:here.id};k.seen=day;addLog('event','📱 '+out.name+' will come and see '+k.name+' '+whenText(t.at)+'.',out);}}}
  if(typeof k.home==='number'&&here&&!k.stay){const p=simById(k.home);if(day%3===0&&p){sendText(here,p,'How is '+k.name+'? Say hello from me.');k.bond[here.id]=clamp((k.bond[here.id]||0)+.5,0,100);}
    if(p?.guest&&weekdayOf(day)===5&&day-(k.lastStay??-99)>=12&&kidRoom()&&!here.going&&household.move?.who!==here.id){k.lastStay=day;k.stay=(day+1)*1440+17*60;setupKid(k);kidLog(k,'🎒 '+k.name+' is here for the weekend, with '+here.name+'.');remember(here,k.name+' is with me for the weekend.',{type:'home'});renderChips();}}
}
/* ---- once a day ---- */
function kidsDay() {
  const h=householdLife();for(const k of h.children){if(k.adult)continue;setupKid(k);
    if(++k.days%LIFE_YEAR===0){const was=childStage(k);k.age++;const now=childStage(k);kidStory(k,'Turned '+k.age+'.');for(const p of parentsOf(k))if(!p.guest||p===parentsOf(k)[0])noteLife(p,k.name+' turned '+k.age+(was!==now&&k.age<18?' and is a '+KID_WORDS[now]+' now':'')+'.','home');}
    if(k.age>=18){growChild(k);continue;}
    const carers=parentsOf(k).filter(x=>k.home?x.id===k.home:!x.guest);for(const s of carers){s.needs.energy=clamp(s.needs.energy-(k.age<3?8:3),0,100);if(!k.home&&k.cared!==h.days-1)s.needs.stress=clamp(s.needs.stress+4,0,100);}
    if(!k.home||k.stay)household.food=(household.food||0)+(k.age<3?5:3);
    if(k.days%7===0){const [c,what]=KID_COSTS[childStage(k)],by=kidPay(k,c,what+' for '+k.name);if(by&&!k.home&&!world.away)kidLog(k,'👕 '+what+' for '+k.name+': the parents were short. '+by+'.');}
    if(k.home!=='family')kidContact(k);
  }
}
/* ---- eighteen: a grown-up like all the others, with a home of their own if the house is full ---- */
function kidCharacter(k) {
  const w=k.way,l=[];l.push(k.needs.love>=62?'Cheerful':w[0]<-.4?'Loner':'Creative');l.push({play:'Geek',draw:'Creative',read:'Bookworm',outside:'Outdoorsy',animals:'Animal Lover'}[k.like]||'Energetic');if(w[0]>.45)l.push('Energetic');else if(w[1]>.45&&!l.includes('Loner'))l.push('Social Butterfly');else if(w[2]>.45)l.push('Neat');
  return [...new Set(l)];
}
function growChild(k) {
  if(k.age<18||k.adult)return;const P=parentsOf(k),full=residents().length>=MAX_RESIDENTS,out=full||!!k.home;
  if(k.home==='family'||!P.length){k.adult=-1;kidRun.delete(k.id);dropKidBed(k);return;}
  const f=kidRun.get(k.id),traits=kidCharacter(k),persona='Grew up with '+joinNames(P.map(p=>p.name))+', loves '+KID_LIKES[k.like]+', and is finding a place in adult life.',cfg={name:k.name,gender:k.gender,color:k.color,body:k.body,look:k.look,traits,ocean:oceanFromTraits(traits),oceanFrom:'traits',job:'student',persona};
  const mates=youngOnes().filter(o=>o!==k&&!o.home&&!k.home),s=out?createSim(cfg):spawnSim(cfg),b=biography(s);
  b.age=k.age;b.birthday=householdLife().days%LIFE_YEAR;b.parents=k.parents.slice();b.kin=[...k.parents];b.contacts=[];b.raised=[...new Set([...k.knew,...k.parents])].filter(id=>id!==s.id);
  for(const p of P){const x=biography(p);if(!x.kin.includes(s.id))x.kin.push(s.id);}for(const o of mates)if(!o.knew.includes(s.id))o.knew.push(s.id);
  for(const o of everyone())if(o!==s&&(k.bond[o.id]||P.includes(o)))Object.assign(relOf(s,o),{f:clamp(P.includes(o)?35+(k.bond[o.id]||0)*.5:(k.bond[o.id]||0)*.7,5,85),met:true}),Object.assign(relOf(o,s),{f:clamp(P.includes(o)?40+(k.bond[o.id]||0)*.45:(k.bond[o.id]||0)*.7,5,85),met:true});
  k.adult=s.id;dropKidBed(k);kidRun.delete(k.id);k.stay=null;
  if(out){sims.splice(sims.indexOf(s),1);outsiders.push(s);const p=P.find(p=>p.id===k.home);Object.assign(s,{guest:true,movedIn:null,home:p?.home||pick(HOMES),label:'At home',lastSeen:world.minutes,x:(GATE.x+.5)*T,y:(GATE.y+.5)*T});remember(s,'I turned 18 and live on my own now, in '+s.home+'.',{type:'home',big:true});
    addLog('system','🎓 '+s.name+' turned 18 and is grown up. '+(full&&!k.home?'All '+MAX_RESIDENTS+' places in the house are taken, so '+pr(s).they+' moved to '+(p?'live near '+p.name:'a place of '+pr(s).their+' own')+' and can come to visit.':cap(pr(s).they)+' lives in '+s.home+' and can come to visit.'),s);for(const p of P)noteLife(p,s.name+' is grown up now and has a place of '+pr(s).their+' own.','home');}
  else{if(f){s.x=f.x;s.y=f.y;const t=nearestWalkable(tileOf(s).x,tileOf(s).y);s.x=(t.x+.5)*T;s.y=(t.y+.5)*T;}noteLife(s,'I turned 18. From now on I live here as a grown-up.','home');if(!settings.mockAI)provisionLLM(s).catch(console.warn);}
  renderChips();
}
/* ---- texts ---- */
const kidAge=k=>k.age<1?'under one':String(Math.floor(k.age));
const LOVE_TALK=['firstdate','reunion','couple','marriage','shareroom'];
function kidFact(s) {
  if(s.conv&&(s.conv.lastInteraction==='flirt'||LOVE_TALK.includes(s.conv.purpose)))return '';       // children are never part of that talk
  const own=familyChildren(s),here=kidsHome().filter(k=>!own.includes(k)),q=k=>k.school&&dayIndex()-k.school.day<2&&k.school.told&&k.school.how!=='usual'?' '+k.name+' '+k.school.x+' at school.':'';
  return [...own.map(k=>cap(roleWord({role:'parent',gender:s.gender}))+' of '+k.name+' ('+kidAge(k)+', '+kidWord(k)+', '+(k.gender==='f'?'girl':'boy')+(k.home&&k.home!==s.id&&!k.stay?', lives with '+(simById(k.home)?.name||'family'):'')+').'+q(k)),...(here.length&&!s.guest?['Children in this house: '+here.map(k=>k.name+' ('+kidAge(k)+'), '+kidChild(k)+' of '+joinNames(parentsOf(k).map(p=>p.name))).join('; ')+'.']:[])].join(' ');
}
const kidLines=s=>familyChildren(s).map(k=>GENDER[k.gender].icon+' '+k.name+' · '+kidWord(k)+' · age '+kidAge(k)+(k.home&&!k.stay?' · lives with '+(simById(k.home)?.name||'family'):''));
const namesKid=t=>{const l=householdLife().children;return !!l.length&&youngOnes().some(k=>new RegExp('(^|[^\\p{L}])'+k.name.replace(/[^\p{L}\p{N} ]/gu,'.')+'($|[^\\p{L}])','iu').test(String(t||'')));};
const kidWhere=(k,f)=>k.home&&!k.stay?'Lives with '+(simById(k.home)?.name||'family'):f.out?'At school':ZONES[grid[tileOf(f).y][tileOf(f).x].zone]?.name||'';
function kidPanel(k,el,full) {       // only to look
  const f=kidFig(k),bed=kidBed(k),m=k.marks||[0,0,0],P=kidPr(k),day=t=>dateText(Math.floor(t/1440)),near=everyone().filter(s=>k.bond[s.id]>=1).sort((a,b)=>k.bond[b.id]-k.bond[a.id]).slice(0,6);if(full)el.__h=null;el.dataset.for=k.id;
  setHTML(el,'<div class="sim-head"><div class="avatar" style="background:'+shade(k.color,-.45)+' url('+portrait(f)+') center/cover"></div><div class="grow"><div class="sim-name">'+esc(k.name)+'</div><div class="sim-sub">'+GENDER[k.gender].icon+' '+cap(kidWord(k))+' · age '+kidAge(k)+' · '+esc(kidWhere(k,f))+'</div><div class="sim-sub">'+cap(kidChild(k))+' of '+esc(joinNames(parentsOf(k).map(p=>p.name))||'former residents')+'</div></div></div>'+
    '<div class="persona">Loves '+KID_LIKES[k.like]+'. '+cap(P.they)+' '+(k.way[0]>.3?'is always moving':k.way[0]<-.3?'is a quiet child':'is calm and lively in turns')+(k.way[1]>.3?', and talks to everybody':k.way[1]<-.3?', and is a little shy':'')+'.</div>'+
    '<div class="needs" style="margin-top:8px">'+[['Food','food','hunger'],['Rest','rest','energy'],['Fun','fun','fun'],['Affection','love','social']].map(([l,n,c])=>'<div class="need"><span>'+l+'</span><div class="bar"><i style="width:'+Math.round(k.needs[n])+'%;background:var(--'+c+')"></i></div><span class="v">'+Math.round(k.needs[n])+'</span></div>').join('')+'</div>'+
    '<div class="kv"><div class="k">Doing</div><div class="v">'+esc(k.home&&!k.stay?'Not here':f.out?'At school until '+schoolEnd(k)+':00':f.label||'Looking around')+'</div><div class="k">Bed</div><div class="v">'+(bed?(bed.type.startsWith('cot')?'A cot in ':bed.type.startsWith('kidbed')?'A small bed in ':'The free bed in ')+ZONES[bed.zone].name:'No bed yet')+'</div><div class="k">School</div><div class="v">'+(k.age<6?'Starts at 6':m[0]+' good days, '+m[2]+' bad ones'+(k.school?.told?' · last: '+esc(k.school.x):''))+'</div><div class="k">Costs</div><div class="v">'+cash$(k.spent||0)+' so far, paid by the parents</div></div>'+
    '<div class="sub-title">Close to</div>'+(near.map(s=>'<div class="rel"><span class="dot" style="background:'+s.color+'"></span><span class="n">'+esc(s.name)+'</span>'+bar(k.bond[s.id],'var(--social)')+'</div>').join('')||'<div class="sim-sub">Nobody in particular yet.</div>')+
    '<div class="sub-title">So far</div>'+((k.story||[]).slice(-8).reverse().map(e=>'<div class="sim-sub">'+day(e.t)+' · '+esc(e.x)+'</div>').join('')||'<div class="sim-sub">Nothing yet.</div>'));
}

const LOVE_WORDS=/\b(kiss\w*|sexy|flirt\w*|date|crush|seduc\w*|naked|make love|in bed|turn(s|ed)? (me|you) on|hot|babe|darling|sweetheart|gorgeous|attract\w*|just the two of us)\b/i, KID_TALK=/\b(child(ren)?|kids?|daughter|son|teen(ager)?s?|toddler|schoolgirl|schoolboy)\b/i;
function kidSafe(speaker,listener,text,interaction) {       // a line that mixes a child with flirting is not said: they ask after the child instead
  if(!householdLife().children.length||!youngOnes().length)return null;const kid=namesKid(text);
  if(!(kid||KID_TALK.test(text))||!(interaction==='flirt'||LOVE_WORDS.test(text)))return null;
  const k=kidsHome()[0]||youngOnes()[0];return {interaction:'chat',text:pick(['Have you seen '+k.name+' today, {n}?','How was your day, {n}?','What shall we cook today, {n}?']).replace('{n}',listener.name)};
}
function kidLeaveText(s) {       // for the question before somebody is removed
  const l=familyChildren(s).filter(k=>!k.home||k.stay);if(!l.length)return '';
  return l.map(k=>{const o=parentsHere(k).find(p=>p!==s);return '• '+k.name+' ('+kidAge(k)+'): '+(k.home?'goes back home.':!o?'goes along with '+s.name+'.':kidLean(k,s,o)-8>0?'goes along with '+s.name+', and comes to stay with '+o.name+' every second weekend.':'stays here with '+o.name+'. '+s.name+' can visit.');}).join('\n');
}
/* ---- drawing, flat view ---- */
const KID_POSE={kid_play:'play_pet',kid_draw:'play_pet',bench_kid:'play_pet',kid_write:'eat'};
function drawKidThings(c,f,x,y) {
  if(f.activity==='kid_play')[['#d9534a',-13,4],['#4f86c6',-9,9],['#e8c34a',-15,10],['#6fae4e',12,8]].forEach(([q,a,b])=>slab(c,x+a,y+b,5,5,.8,q,.8));
  if(f.activity==='kid_draw'){slab(c,x+7,y+6,13,9,.6,'#fffdf6',.8);c.strokeStyle='#d9534a';c.lineWidth=1.2;c.beginPath();c.arc(x+12,y+10,2,0,7);c.stroke();c.strokeStyle='#4f86c6';c.beginPath();c.moveTo(x+15,y+13);c.lineTo(x+18,y+8);c.stroke();}
}
function drawKid(c,f,t) {
  const k=figSize(f),sel=f.id===selectedId,x=f.x,y=f.y,low=f.activity==='sleep';
  if(low){const b=f.obj,own=b&&b.type!=='bed',side=bedSide(b),hx=own?(side?b.x*T+15:(b.x+.5)*T):x,hy=own?(side?(b.y+.5)*T:b.y*T+15):y-17,z=.55+.45*k;c.save();c.translate(hx,hy);if(side)c.rotate(-Math.PI/2);c.scale(z,z);drawHead(c,f,0,0,{shut:true,skin:f.body.skin});c.restore();}
  if(sel){c.strokeStyle='rgba(124,196,164,'+(.6+Math.sin(t*5)*.3)+')';c.lineWidth=2.2;c.beginPath();c.ellipse(x,low&&!bedSide(f.obj)?y-10:y+10,6+11*k,3+4*k,0,0,7);c.stroke();}
  if(!low){
    drawKidThings(c,f,x,y);const seated=f.inPose&&SEATED.has(KID_POSE[f.activity]||f.activity),q=Object.create(f,{id:{value:f.n},isKid:{value:false},name:{value:''},activity:{value:KID_POSE[f.activity]==='eat'?'eat':f.activity},noTag:{value:true}}),base=y+(seated?4:11);
    c.save();c.translate(x,base);c.scale(k,k);c.translate(-x,-(y+11));drawSim(c,q,t);drawWearing(c,q);c.restore();
  } else for(let i=0;i<3;i++){const p=(t*.5+i/3)%1;c.globalAlpha=1-p;c.fillStyle='#fff';c.font='700 '+(7+p*5)+'px system-ui';c.textAlign='center';c.fillText('z',x+8+p*8,y-20-p*16);}c.globalAlpha=1;
  c.font=(sel?700:600)+' 9.5px system-ui, sans-serif';c.textAlign='center';c.textBaseline='middle';const tag=figTag(f),w=c.measureText(tag).width+8,ny=low?y+(bedSide(f.obj)?21:27):y+20;
  rr(c,x-w/2,ny-6,w,12,4);c.fillStyle=sel?'rgba(124,196,164,.95)':f.kid?'rgba(120,72,20,.8)':'rgba(70,62,130,.85)';c.fill();c.fillStyle=sel?'#0f1f18':'#fff';c.fillText(tag,x,ny);
}
function kidAt(p) {let best=null,bd=14;for(const f of kidFigures()){const d=Math.hypot(f.x-p.x,f.y-p.y);if(d<bd){bd=d;best=f;}}return best;}
const kidChip=k=>'<button class="chip pet '+(k.id===selectedId?'on':'')+'" data-id="'+k.id+'" title="'+cap(kidWord(k))+', '+kidAge(k)+'"><span class="dot" style="background:'+(k.color||'#888')+'">🧒</span>'+esc(k.name)+' <span data-mood="'+k.id+'">'+moodEmoji(k.needs?kidMood(k):70)+'</span></button>';
const kidMoods=()=>{for(const k of kidsHome()){const m=k.needs&&document.querySelector('[data-mood="'+k.id+'"]');if(m)m.textContent=kidRun.get(k.id)?.out?'🎒':moodEmoji(kidMood(k));}};
function drawKidBed(c,d,px,py) {
  const cot=isCot(d);c.save();if(bedSide(d)){c.translate(px,py+T);c.rotate(-Math.PI/2);}else c.translate(px,py);
  wood(c,4,3,24,58,2.5,cot?'#e9dcc4':'#b9824e',true,1.1);rr(c,7,7,18,50,3);c.fillStyle='#fbf6ea';c.fill();ink(c,.8);slab(c,8.5,9,15,11,4,'#fffdf8',.8);slab(c,7,27,18,29,3,d.color,1);c.fillStyle=shade2(d.color,.4);c.fillRect(7.5,27.5,17,5);
  if(cot){c.strokeStyle='rgba(120,92,58,.75)';c.lineWidth=1.3;for(let i=0;i<9;i++)for(const q of [4.5,27.5]){c.beginPath();c.moveTo(q-1.5,8+i*6);c.lineTo(q+1.5,8+i*6);c.stroke();}}else circle(c,16,44,4,shade2(d.color,.55));c.restore();
}
function makeCalendar(host,kind,delay=90) {
  const h=householdLife();
  if(h.calendar.some(e=>!e.done&&e.host===host.id))return;
  const xmas=kind==='Christmas dinner',at=Math.floor(world.minutes+delay), ids=residents().filter(x=>x!==host).map(x=>x.id);
  const guest=friendsOf(host).find(x=>!x.barred&&!x.visit);
  if(guest){const slot=visitSlot(guest,host);if(slot&&(!xmas||slot.at<=at+45)){guest.visit={...slot,host:host.id};ids.push(guest.id);}}
  const visit=guest?.visit?.host===host.id?guest.visit:null;
  const event={host:host.id,kind,at:visit?visit.at+10:at,guests:ids,attended:[],done:false};
  h.calendar.push(event);
  for(const id of ids){const g=simById(id);if(g?.guest)sendText(host,g,cap(kind)+' '+whenText(event.at)+'. Can you join?');}
  groupNews(host,cap(kind)+' '+whenText(event.at)+'. Who joins?','plan');
  noteLife(host,'I arranged '+kind+' for '+whenText(event.at)+'.','friends');
}
function lifeDay(day) {
  const h=householdLife();if(h.lastDay===day)return;h.lastDay=day;h.days++;
  tieDay();secretDay();for(const s of residents())dreamDay(s);climate();h.calendar=h.calendar.filter(e=>!e.done||world.minutes-e.at<3*1440);
  for(const s of residents()){
    const b=biography(s);
    healthDay(s);ageDay(s);
    if(h.days%LIFE_YEAR===b.birthday){b.age++;noteLife(s,'Today is my birthday. I turned '+b.age+'.','home');ageBirthday(s);birthday(s);}
    if(b.contacts.length && (h.days+s.id)%4===0)lifeNews(s,pick(b.contacts));
  }
  kidsDay();
  if(h.days%3===1&&!(christmasNow()&&!h.yule?.dinner)&&!world.away)planGathering();
  skyDay();faultDay();foodDay();habitDay();
}
const wornOut=s=>s.needs.energy<22||s.needs.hygiene<12;
const mayStillCome=s=>isHere(s)&&!s.leaving&&!onShift(s)&&!shiftOpen(s,25)&&!s.biography?.outing&&!wornOut(s)&&!['sleep','passed_out','meltdown'].includes(s.activity);
const strolling=s=>s.state==='walking'&&!s.speakIntent&&!s.petIntent&&!s.conv&&!s.pending&&!s.heading&&/^(Heading to|Pottering)/.test(s.label||'')&&mayStillCome(s);
const freeForDinner=s=>couldCome(s,null)||strolling(s);
function readyForPlans(s){return s&&!volleyHeld(s)&&isHere(s)&&!s.leaving&&!s.pending&&!s.conv&&!s.speakIntent&&s.state==='idle'&&!onShift(s)&&!bodyFirst(s)&&!s.biography?.outing;}
function startOuting(people,place,duration) {
  for(const s of people){const b=biography(s);if(isWet(climate()))b.wetDay=dayIndex();b.outing={place,until:world.minutes+duration};idleWith(s,'🚶',place,duration);s.label='Out · '+place;}
}
function lifeTick(){
  const h=householdLife();settleBeds();skyTick();{const now=world.minutes;mealTick(clamp(now-(h.mealAt??now),0,60));nightNoise(clamp(now-(h.mealAt??now),0,60));faultTick(clamp(now-(h.mealAt??now),0,60));phoneTick(clamp(now-(h.mealAt??now),0,60));groupTick();dreamTick();socialTick(clamp(now-(h.mealAt??now),0,60));drawPhone();drawWhere();h.mealAt=now;}
  for(const s of everyone()){const b=s.biography;if(b?.outing && world.minutes>=b.outing.until){if(b.outing.k){if(b.outing.k==='two')twoOver(s);else tripOver(s);continue;}const place=b.outing.place;b.outing=null;s.label='Back from '+place;s.idleTimer=1;}}
  for(const e of h.calendar){
    if(e.done||world.minutes<e.at)continue;
    const xmas=e.kind==='Christmas dinner';if(world.minutes>e.at+(xmas?270:100)||xmas&&!christmasNow()){e.done=true;continue;}
    const host=simById(e.host),table=/dinner/.test(e.kind),free=table?s=>s&&(readyForPlans(s)||freeForDinner(s)&&!wornOut(s)):readyForPlans;if(!free(host))continue;
    const asked=e.guests.map(simById).filter(s=>s&&(!table||s.id===host.id||relOf(s,host).f>-25)),guests=asked.filter(free),still=table?asked.filter(s=>!guests.includes(s)&&(isHere(s)?mayStillCome(s):s.visit?.host===host.id&&s.visit.at<=world.minutes+30)):[];
    if(still.length&&world.minutes<e.at+30)continue;       // a moment for the others
    if(!guests.length&&!(xmas&&residents().length===1))continue;
    const people=[host,...guests],dinner=/dinner/.test(e.kind);
        e.attended=people.map(x=>x.id);e.done=true;
    if(xmas)christmasDinner(e,people,h);
    for(const s of people){s.needs.social=clamp(s.needs.social+12,0,100);noteLife(s,people.length>1?'I joined '+(xmas?'our ':'')+e.kind+' with '+people.filter(p=>p!==s).map(p=>p.name).join(', ')+'.':'I made myself a small Christmas dinner.','friends');
      if(s!==host)bumpRel(host,s,3);}
    if(e.kind==='an evening out')startOuting(people,'a walk in town',60);
    else if(dinner){
      partyMeal(host,people,xmas,still);h.meal.event=e.at;
    }else{for(const s of people)goToZone(s,'living_room');gathering(e,host,people);}
  }
}
function christmasDinner(e,people,h) {       // everybody who can pays a part of the special food
  const pay=people.filter(s=>!s.guest&&freeMoney(s)>25),cost=9*people.length,y=yule();
  for(const s of pay)spend(s,cost/pay.length,'Christmas dinner','home');
  y.dinner=dayIndex();y.guests=people.map(s=>s.id);
  for(const s of people)if(yuleLove(s)>-.1)addMoodlet(s,'xmas_dinner');
}
/* ---------------- Real meals: a shared fridge and pantry, shopping, dishes, one table ---------------- */
// name, icon, days it keeps, price for one portion, and: cold (fridge) · snack (can be eaten as it is) · meat/fish/dairy/egg for diets
const FOODS={
  bread:{n:'bread',i:'🍞',d:4,p:1,snack:1},pasta:{n:'pasta',i:'🍝',d:90,p:1},rice:{n:'rice',i:'🍚',d:90,p:1},potatoes:{n:'potatoes',i:'🥔',d:14,p:1},lentils:{n:'lentils',i:'🫘',d:90,p:1},beans:{n:'beans',i:'🥫',d:90,p:1},
  vegetables:{n:'vegetables',i:'🥕',d:6,p:1,cold:1},tomatoes:{n:'tomatoes',i:'🍅',d:5,p:1,cold:1},mushrooms:{n:'mushrooms',i:'🍄',d:4,p:1,cold:1},salad:{n:'salad',i:'🥬',d:3,p:1,cold:1},fruit:{n:'fruit',i:'🍎',d:6,p:1,snack:1},
  eggs:{n:'eggs',i:'🥚',d:14,p:1,cold:1,egg:1},milk:{n:'milk',i:'🥛',d:6,p:1,cold:1,dairy:1},cheese:{n:'cheese',i:'🧀',d:12,p:2,cold:1,snack:1,dairy:1},yoghurt:{n:'yoghurt',i:'🥣',d:9,p:1,cold:1,snack:1,dairy:1},
  tofu:{n:'tofu',i:'⬜',d:8,p:2,cold:1},meat:{n:'meat',i:'🥩',d:3,p:3,cold:1,meat:1},fish:{n:'fish',i:'🐟',d:2,p:3,cold:1,fish:1},biscuits:{n:'biscuits',i:'🍪',d:60,p:1,snack:1},coffee:{n:'coffee',i:'☕',d:120,p:.5,drink:1},tea:{n:'tea',i:'🍵',d:180,p:.3,drink:1}
};
// what goes in for each person, how hard it is (1–10), and how it is known
const DISHES={
  stew:{n:'vegetable stew',i:'🍲',f:['vegetables','potatoes'],s:1,warm:1},tomatopasta:{n:'pasta with tomatoes',i:'🍝',f:['pasta','tomatoes'],s:1},lentilsoup:{n:'lentil soup',i:'🥣',f:['lentils','vegetables'],s:1,warm:1},
  omelette:{n:'omelette with salad',i:'🍳',f:['eggs','salad'],s:2},pancakes:{n:'pancakes with fruit',i:'🥞',f:['eggs','milk','fruit'],s:2,sweet:1},friedrice:{n:'fried rice with egg',i:'🍚',f:['rice','eggs','vegetables'],s:2},
  chili:{n:'bean chili',i:'🌶️',f:['beans','tomatoes','rice'],s:2,warm:1},mushroompasta:{n:'mushroom pasta',i:'🍝',f:['pasta','mushrooms','cheese'],s:3},gratin:{n:'potato gratin',i:'🥔',f:['potatoes','milk','cheese'],s:4,warm:1},
  tofubowl:{n:'tofu with rice and vegetables',i:'🍛',f:['tofu','rice','vegetables'],s:3},curry:{n:'chicken curry',i:'🍛',f:['meat','rice','tomatoes'],s:4},risotto:{n:'vegetable risotto',i:'🍚',f:['rice','vegetables','cheese'],s:5},
  bakedfish:{n:'baked fish with potatoes',i:'🐟',f:['fish','potatoes','salad'],s:4},waterzooi:{n:'waterzooi',i:'🍲',f:['fish','vegetables','milk'],s:6,warm:1},stoofvlees:{n:'Flemish beef stew',i:'🍖',f:['meat','potatoes','bread'],s:6,warm:1},
  lasagne:{n:'lasagne',i:'🧀',f:['pasta','meat','tomatoes','cheese'],s:7,warm:1},xmas:{n:'Christmas dinner',i:'🎄',f:[],s:3,feast:1}
};
const tagsOf=k=>new Set(DISHES[k].f.flatMap(f=>Object.keys(FOODS[f]).filter(t=>['meat','fish','dairy','egg'].includes(t))));
const DIET_NO={vegan:['meat','fish','dairy','egg'],vegetarian:['meat','fish'],'no fish':['fish'],'':[]};
const DIETS=new Map();
function dietOf(s) {const k=s.id+'|'+s.persona;let d=DIETS.get(k);if(d===undefined){if(DIETS.size>200)DIETS.clear();DIETS.set(k,d=dietFrom(s));}return d;}
function dietFrom(s) {       // from the persona's own words; without a word about it a few are vegetarian or leave out fish, always the same ones
  const text=String(s.persona||''),says=re=>{const m=re.exec(text);return !!m&&!/\b(not|isn.t|aren.t|never|no|used to|married to|hates?|dislikes?)\b[^.,;]{0,24}$/i.test(text.slice(0,m.index));};
  if(says(/\bvegan\b/i))return 'vegan';if(says(/\b(vegetarian|veggie)\b/i))return 'vegetarian';if(says(/\b(steak|barbecue|bbq|butcher|sausages?|burgers?)\b/i))return '';
  return quirk(s,'diet')>.72?'vegetarian':quirk(s,'diet')<-.78?'no fish':'';
}
const mayEat=(s,k)=>{const no=DIET_NO[dietOf(s)],t=tagsOf(k);return !no.some(x=>t.has(x));},mayEatFood=(s,f)=>!DIET_NO[dietOf(s)].some(x=>FOODS[f][x]);
function dishTaste(s,k) {       // −1 (can't stand it) … 1 (loves it)
  if(k==='xmas')return clamp(.3+.6*yuleLove(s),-1,1);const d=DISHES[k],b=biography(s);
  return clamp(.75*quirk(s,'dish:'+k)+(b.dish===d.n?.8:0)+(has(s,'Foodie')?.03*d.s:0)+(d.sweet&&has(s,'Fitness Buff')?-.3:0)+(d.warm&&climate().temp<9?.12:0)+.1*big5(s).O*(d.s>4?1:0),-1,1);
}
const favourite=s=>Object.keys(DISHES).filter(k=>k!=='xmas'&&mayEat(s,k)).sort((a,b)=>dishTaste(s,b)-dishTaste(s,a))[0];
const dishBy=s=>DISHES[favourite(s)].n,cookSkill=s=>biography(s).skill;
const howGood=q=>q<.25?'not a success':q<.45?'all right':q<.7?'good':q<.88?'very good':'excellent';

/* what is in the house: [{f, n, by}], leftovers are {f:'left', k: dish, q, n, by} */
function pantry() {
  const h=householdLife();if(Array.isArray(h.pantry)){if(h.pantry.some(x=>x.f!=='left'&&!FOODS[x.f]))h.pantry=h.pantry.filter(x=>x.f==='left'||FOODS[x.f]);return h.pantry;}h.pantry=[];const n=Math.max(residents().length*4,h.stock||0);       // the old number of portions becomes real food
  for(const f of ['pasta','rice','lentils','potatoes','vegetables','tomatoes','eggs','bread','fruit','cheese'])addFood(f,Math.max(1,Math.round(n/5)));return h.pantry;
}
const cups=()=>householdLife().cups||={coffee:(residents().length||1)*3,tea:(residents().length||1)*3};       // coffee and tea, kept apart from the food
const foodCount=f=>FOODS[f]?.drink?cups()[f]||0:pantry().reduce((a,x)=>a+(x.f===f?x.n:0),0);
function addFood(f,n) {if(FOODS[f].drink){cups()[f]=(cups()[f]||0)+n;return;}const l=pantry(),by=dayIndex()+FOODS[f].d,o=l.find(x=>x.f===f&&x.by===by);if(o)o.n+=n;else l.push({f,n,by});}
function useFood(f,n) {if(FOODS[f]?.drink){const c=cups();if((c[f]||0)<n)return false;c[f]-=n;return true;}const l=pantry();for(const x of l.filter(x=>x.f===f).sort((a,b)=>a.by-b.by)){const m=Math.min(n,x.n);x.n-=m;n-=m;if(n<=0)break;}householdLife().pantry=l.filter(x=>x.n>0);syncStock();return n<=0;}
const portionsOf=k=>DISHES[k].f.length?Math.min(...DISHES[k].f.map(foodCount)):0;
function mealsLeft() {const l=pantry(),u=l.reduce((a,x)=>a+x.n*(x.f==='left'?2.6:1),0);return Math.floor(u/2.6);}
function syncStock() {householdLife().stock=mealsLeft();}
const snackable=s=>pantry().filter(x=>x.f==='left'?mayEat(s,x.k):FOODS[x.f].snack&&mayEatFood(s,x.f));
const canCook=s=>!outOfOrder('stove')&&!dinnerSoon(s,60)&&Object.keys(DISHES).some(k=>portionsOf(k)>0&&mayEat(s,k));

/* ---- cooking ---- */
const cooksNow=()=>sims.filter(s=>s.state==='using'&&s.activity==='cook'&&s.cooking);
const LEISURE=['watch_tv','computer','read','music','bench','yoga','console','cinema','sunbathe','weights','treadmill','jog','play_pet','nap'];
const couldCome=(o,cook)=>o!==cook&&isHere(o)&&!o.conv&&!o.leaving&&!o.pending&&!o.speakIntent&&!o.biography?.outing&&!volleyHeld(o)&&!shiftOpen(o,25)&&!onShift(o)&&o.activity!=='eat'&&o.needs.energy>12&&(o.state==='idle'||o.state==='using'&&LEISURE.includes(o.activity));
function dishChoices(s) {       // what this cook could make now, best first; the people who may join count too, by how kind the cook is
  const near=sims.filter(o=>couldCome(o,s)&&o.needs.hunger<82),A=big5(s).A,skill=cookSkill(s),last=householdLife().lastDishes||[];
  return Object.keys(DISHES).filter(k=>portionsOf(k)>0&&mayEat(s,k)).map(k=>{
    const d=DISHES[k],eat=near.filter(o=>mayEat(o,k)),soon=d.f.filter(f=>pantry().some(x=>x.f===f&&x.by-dayIndex()<=1)).length;
    return {k,v:9*dishTaste(s,k)+(5+4*A)*(near.length?near.reduce((a,o)=>a+(mayEat(o,k)?.35+dishTaste(o,k):-.9),0)/near.length:0)+3.5*soon-2.6*Math.max(0,d.s-skill-1-big5(s).O)-(last[0]===k?9:0)-4*last.filter(x=>x===k).length+Math.min(eat.length,portionsOf(k)-1)*1.2+rand(0,5),eat:eat.length};
  }).sort((a,b)=>b.v-a.v);
}
function startCooking(s) {
  const l=dishChoices(s),b=biography(s);if(!l.length)return false;s.cooking={k:null,at:Math.floor(world.minutes)};s.label='Deciding what to cook';
  const settle=(k,by)=>{if(!s.cooking||s.cooking.k||s.activity!=='cook'||!portionsOf(k))return;takeIngredients(s,k,by);};
  if(world.away||l.length<2||b.askedDish===dayIndex()||whyBuiltIn(s)){settle(l[0].k,{by:'brain'});return true;}       // at most one question a day for each cook
  b.askedDish=dayIndex();const cook=s.cooking,near=sims.filter(o=>couldCome(o,s)&&o.needs.hunger<82).map(o=>o.name+(dietOf(o)?' ('+dietOf(o)+')':''));
  ponder('dish:'+s.id+':'+s.cooking.at,s,()=>({game:'house',icon:'🍳',title:'What to cook',about:'You are in the kitchen and want to cook now. You cook at '+Math.round(b.skill)+' out of 10. '+(near.length?'Also at home and maybe hungry: '+joinNames(near)+'. ':'You are cooking for yourself. ')+'What will you make, as yourself?',
    options:l.slice(0,4).map(x=>[x.k,'Cook '+DISHES[x.k].n+(DISHES[x.k].s>b.skill+2?' (difficult for you)':''),])}),()=>[l[0].k,''],(k,why,by)=>{if(s.cooking===cook){if(why)s.thought={icon:'🍳',text:why};settle(k,by);}});
  return true;
}
function takeIngredients(s,k,by) {
  const d=DISHES[k],A=big5(s).A,near=sims.filter(o=>couldCome(o,s)&&o.needs.hunger<82&&mayEat(o,k)).length,n=clamp(1+(A>-.6?near:0)+(big5(s).C>.2?1:0),1,Math.min(8,portionsOf(k)));
  for(const f of d.f)useFood(f,n);const h=householdLife();h.lastDishes=[k,...(h.lastDishes||[])].slice(0,10);Object.assign(s.cooking,{k,n,by});s.label='Cooking '+d.n;
}
function mealCooked(s) {       // the pan is ready: how did it turn out, and who comes to the table?
  const c=s.cooking,b=biography(s);s.cooking=null;if(!c)return;if(!c.k){const l=dishChoices(s);if(!l.length)return;s.cooking=c;takeIngredients(s,l[0].k,{by:'brain'});s.cooking=null;}
  const d=DISHES[c.k],q=clamp(.42+.065*b.skill-.085*Math.max(0,d.s-b.skill)+rand(-.2,.2)-(has(s,'Clumsy')?.1:0)+(has(s,'Foodie')?.06:0)-(s.needs.stress>70?.08:0),.05,1);
  b.skill=Math.min(10,Math.round((b.skill+(q<.25?.3:.18)*(1.15-b.skill/11))*100)/100);const bad=q<.25;
  remember(s,'I cooked '+d.n+'. '+(bad?'It went wrong.':'It was '+howGood(q)+'.'),{type:'daily'});
  if(bad){addLog('event','🍳 '+s.name+'\'s '+d.n+' went wrong. It can be eaten, just.',s);s.needs.stress=clamp(s.needs.stress+4,0,100);}
  serveMeal(s,c.k,q,c.n);
}
function mealTable(n,party) {       // the kitchen for a few, the long table when more are home or when it is a dinner
  const small=DECOR.find(d=>d.type==='table'&&!d.extra&&d.w===3&&d.h===2),l=DECOR.filter(d=>d.type==='dining').sort((a,b)=>b.w-a.w||!!a.extra-!!b.extra),big=l[0];if(!small||!big)return small||big||null;return n>3||party&&n>2?big:small;
}
const tableOf=m=>m?.table?DECOR.find(d=>d.type===m.table&&(m.tx==null?!d.extra:d.x===m.tx&&d.y===m.ty)):null;
function seatsAt(t) {       // chairs first; then any free side of the table, on a stool
  const l=[],free=(x,y)=>walkable(x,y)&&grid[y][x].zone===grid[t.y][t.x].zone,add=(ax,ay,x,y,chair)=>{if(free(ax,ay)&&!l.some(s=>s.ax===ax&&s.ay===ay))l.push({ax,ay,x,y,chair,dir:Math.atan2(t.y+1-y,t.x+1.5-x)});};
  if(t.w===6){for(const s of TEN)if(free(t.x+s.ax,t.y+s.ay))l.push({ax:t.x+s.ax,ay:t.y+s.ay,x:t.x+s.x,y:t.y+s.y,chair:true,dir:s.dir});return l;}
  if(t.type==='table')for(const j of [0,1]){add(t.x-1,t.y+j,t.x+.02,t.y+.5+j,true);add(t.x+3,t.y+j,t.x+2.98,t.y+.5+j,true);}
  else for(const i of [0,2]){add(t.x+i,t.y-1,t.x+.75+i*.75,t.y-.05,true);add(t.x+i,t.y+2,t.x+.75+i*.75,t.y+2.05,true);}
  for(let i=0;i<3;i++){add(t.x+i,t.y-1,t.x+.5+i,t.y-.25);add(t.x+i,t.y+2,t.x+.5+i,t.y+2.25);}for(const j of [0,1]){add(t.x-1,t.y+j,t.x-.3,t.y+.5+j);add(t.x+3,t.y+j,t.x+3.3,t.y+.5+j);}return l;
}
function serveMeal(cook,k,q,n,party=null,late=[]) {       // puts it on the table, calls the others; party: who sits down anyway
  const h=householdLife(),d=DISHES[k];putAway();const come=[],no=[];
  if(party)come.push(...party);else for(const o of sims.filter(o=>couldCome(o,cook)&&o.needs.hunger<88)){
    if(!mayEat(o,k)){if(o.needs.hunger<65)no.push(o);continue;}
    const pull=(80-o.needs.hunger)/55+.3*relOf(o,cook).f/100+.2*big5(o).E+.35*dishTaste(o,k)+rand(-.25,.25);if(pull>.3&&come.length<n-1)come.push(o);
  }
  const t=mealTable(come.length+1+late.length,party),m=h.meal={k,q,left:Math.max(n,party?party.length+1+late.length:1),late:late.map(o=>o.id),xmas:k==='xmas',cook:cook.id,by:cook.name,at:Math.floor(world.minutes),table:t?t.type:null,...(t?{tx:t.x,ty:t.y}:{}),who:[],ate:[],seats:t?seatsAt(t):[]};
  if(!party)addLog('event',d.i+' '+cook.name+' cooked '+d.n+(come.length?' and called '+joinNames(come.map(o=>o.name))+' to the table.':'.'),cook);
  for(const o of no){o.thought={icon:'🥗',text:tagsOf(k).has('meat')||dietOf(o)==='vegetarian'?'I don\'t eat that.':'Not for me.'};if(relOf(o,cook).f>0&&Math.random()<.3)remember(o,cook.name+' cooked '+d.n+', but I don\'t eat that.',{type:'daily'});}
  if(come.length&&!party){cook.bubble={text:pick(['Dinner is ready!','Food is ready!','Who is hungry?','Come and eat!']),t:3,icon:'🍽️',kind:'chat'};}
  if(cook.state!=='idle')interrupt(cook);sitDown(cook,m,0);come.forEach((o,i)=>{interrupt(o);sitDown(o,m,i+1);});
}
// plates that are kept for those who are on the way, or were asked and still have to come
const keptFor=(m,s)=>m.who.filter(id=>id!==s?.id&&!m.ate.includes(id)&&simById(id)?.label==='Coming to the table').length+(m.late||[]).filter(id=>id!==s?.id).length;
function lateCome(m) {
  if(!m.late?.length)return;const e=householdLife().calendar.find(x=>x.at===m.event&&x.host===m.cook);
  for(const id of [...m.late]){const s=simById(id),drop=()=>{m.late=m.late.filter(x=>x!==id);};if(!s||world.minutes-m.at>60||isHere(s)&&!mayStillCome(s)||m.left<1){drop();continue;}
    if(!(readyForPlans(s)||freeForDinner(s)))continue;drop();interrupt(s);sitDown(s,m,0);
    if(e&&!e.attended.includes(id)){e.attended.push(id);s.needs.social=clamp(s.needs.social+12,0,100);noteLife(s,'I came a little later to '+(m.xmas?'our ':'')+e.kind+' of '+m.by+'.','friends');const host=simById(m.cook);if(host)bumpRel(host,s,3);if(m.xmas){yule()?.guests?.push(id);if(yuleLove(s)>-.1)addMoodlet(s,'xmas_dinner');}}
  }
}
function sitDown(s,m,i) {
  for(const p of m.seats)if(p.id===s.id)p.id=null;const free=m.seats.filter(p=>!p.id),p=free[0];m.who.push(s.id);if(!p)return beginEating(s,m,null);p.id=s.id;s.label='Coming to the table';s.thought={icon:'🍽️',text:DISHES[m.k].n+'!'};
  if(!walkTo(s,p.ax,p.ay,()=>beginEating(s,m,p)))beginEating(s,m,null);
}
function beginEating(s,m,p) {
  if(householdLife().meal!==m||m.left<1)return idleWith(s,'😕','Nothing left.',4);m.left--;const t=currentTile(s);
  s.state='using';s.activity='eat';s.obj=null;s.anchor={x:t.x,y:t.y};s.pose=p?{x:p.x*T,y:p.y*T}:null;s.inPose=!!p;if(p)s.dir=p.dir;s.plainMeal=false;s.actAt=world.minutes;s.actionTimer=rand(24,34)*(m.event!=null?1.6:1);s.ate={k:m.k,q:m.q,cook:m.cook};s.label='Eating '+DISHES[m.k].n;s.thought={icon:'🍽️',text:'Mmm, '+DISHES[m.k].n+'.'};m.ate.push(s.id);
}
function mealEaten(s) {       // done eating: what they thought of it
  const a=s.ate;s.ate=null;if(!a)return;const m=householdLife().meal,d=DISHES[a.k],cook=simById(a.cook),v=.55*a.q+.45*(dishTaste(s,a.k)+1)/2,others=m&&m.cook===a.cook?m.ate.filter(id=>id!==s.id).map(simById).filter(Boolean):[];
  if(a.left)s.diet=clamp(s.diet+9,0,100);s.lastTopic={key:'cook',at:world.minutes};if(v>.42)addMoodlet(s,'great_meal');else if(v<.25)addMoodlet(s,'bad_meal');
  if(a.left)return;
  const w=v>.72?'I loved it':v>.42?'It was good':v>.25?'It was all right':'I didn\'t like it';
  if(others.length||cook!==s)remember(s,'I ate '+d.n+(others.length?' at the table with '+joinNames(others.map(o=>o.name)):'')+(cook===s?'':', cooked by '+(cook?.name||'somebody'))+'. '+w+'.',{type:'friends'});
  for(const o of others)nudge(s,o,.5);if(cook&&cook!==s){nudge(s,cook,v>.6?1.5:.5);if(v<.25&&big5(s).A<0){cook.needs.stress=clamp(cook.needs.stress+3,0,100);nudge(cook,s,-1.5);remember(cook,s.name+' didn\'t like my '+d.n+' and said so.',{type:'feeling'});}else if(v>.72&&Math.random()<.5){addMoodlet(cook,'praised_cook');remember(cook,s.name+' loved my '+d.n+'.',{type:'feeling'});}}
}
function putAway() {       // what is left goes into the fridge
  const h=householdLife(),m=h.meal;h.meal=null;if(m&&m.left>0&&DISHES[m.k].f.length){pantry().push({f:'left',k:m.k,q:m.q,n:m.left,by:dayIndex()+2});syncStock();}
}
function mealTick(dt) {
  for(const s of sims)if(s.cooking?.done&&!s.conv&&s.activity!=='cook')mealCooked(s);
  const h=householdLife(),m=h.meal;if(h.delivery&&world.minutes>=h.delivery.at)delivered();if(!m)return;lateCome(m);const eat=sims.filter(s=>s.activity==='eat'&&s.state==='using'&&m.ate.includes(s.id));
  if(eat.length>1)for(const s of eat)s.needs.social=clamp(s.needs.social+.35*dt,0,100);
  if(!m.talk&&m.ate.length>1&&!eat.length&&world.minutes-m.at>20){m.talk=true;       // they stay for a word at the table
    const l=m.ate.map(simById).filter(s=>s&&isHere(s)&&s.state==='idle'&&!s.conv&&!s.pending&&!bodyFirst(s)&&!shiftOpen(s,10)).sort((a,b)=>big5(b).E-big5(a).E),a=l[0],b=l.slice(1).find(o=>canTalk(o,'chat'));
    if(a&&b&&!world.away){const d=DISHES[m.k],cook=m.cook===b.id;goSpeak(a,b,cook?(m.q>.45?'That '+d.n+' was good, {n}. Thank you for cooking.':'The '+d.n+' was a bit unusual, {n}, but thank you for cooking.').replace('{n}',b.name):pick(['Shall we stay at the table for a moment, {n}? How was your day?','It is nice to eat together, {n}. What did you do today?']).replace('{n}',b.name),'chat');}
  }
  if(world.minutes-m.at>75&&!eat.length||world.minutes-m.at>200)putAway();
}
/* ---- something quick from the fridge ---- */
function takeSnack(s) {
  const l=snackable(s);if(!l.length)return false;const x=l.sort((a,b)=>(b.f==='left'?3:0)+(b.by-dayIndex()<=1?1:0)+quirk(s,'food:'+(b.f+(b.k||'')))-((a.f==='left'?3:0)+(a.by-dayIndex()<=1?1:0)+quirk(s,'food:'+(a.f+(a.k||'')))))[0];
  x.n--;householdLife().pantry=pantry().filter(y=>y.n>0);syncStock();s.snackOf=x.f==='left'?'left-over '+DISHES[x.k].n:FOODS[x.f].n;s.ate=x.f==='left'?{k:x.k,q:x.q*.9,cook:null,left:true}:null;return true;
}
function startMeal(s,key) {
  s.snackOf='';s.ate=null;if(key!=='cook')return takeSnack(s);if(canCook(s))return true;return false;
}

/* ---- shopping: a list that fits the people, a budget, turns, and everybody who can pays a share ---- */
const shopOpen=()=>{const h=minuteOfDay()/60;return weekdayOf(dayIndex())===6?h>=9&&h<13:h>=8&&h<20;};
const needsFood=()=>mealsLeft()<residents().length*1.7+1;
function shoppingTurn() {const h=householdLife(),c=h.turns||={},day=dayIndex();return residents().filter(s=>!s.leaving).sort((a,b)=>(c[a.id]??-99)-(c[b.id]??-99)||a.id-b.id)[0]||null;}
function shoppingList(s,money) {
  const home=residents(),n=home.length,days=clamp(2.6+big5(s).C*.9,2,3.6),want={},cost=()=>Object.entries(want).reduce((a,[f,k])=>a+k*FOODS[f].p,0),put=(f,k)=>{want[f]=(want[f]||0)+k;},cheap=money<n*days*3.4;
  const batch=clamp(n,1,4),rounds=Math.max(1,Math.round(n*days*.75/batch)),L=Object.keys(DISHES).filter(k=>k!=='xmas'),seen={};
  for(let r=0;r<rounds;r++){
    const best=L.map(k=>{const d=DISHES[k],p=d.f.reduce((a,f)=>a+FOODS[f].p,0),like=home.reduce((a,o)=>a+(mayEat(o,k)?.4+dishTaste(o,k):-.8),0)/n;return {k,v:8*like+4*(mayEat(s,k)?dishTaste(s,k):-1)-(cheap?2:.45)*p-9*(seen[k]||0)-3.5*(householdLife().lastDishes||[]).filter(x=>x===k).length-Math.max(0,d.s-Math.max(...home.map(cookSkill))-1)*3+rand(0,4)};}).sort((a,b)=>b.v-a.v)[0].k;
    seen[best]=(seen[best]||0)+1;const before={...want};for(const f of DISHES[best].f)put(f,Math.max(0,batch-Math.max(0,foodCount(f)-(r?batch:0))));if(cost()>money){for(const f in want)delete want[f];Object.assign(want,before);break;}
  }
  for(const d of ['coffee','tea']){const n2=home.filter(o=>hotDrink(o)===d||d==='tea'&&habitsOf(o).tea).length;if(n2&&foodCount(d)<n2*4&&cost()<money)put(d,n2*7);}
  const have=pantry().filter(x=>x.f!=='left'&&FOODS[x.f].snack).reduce((a,x)=>a+x.n,0),S=['bread','fruit','cheese','yoghurt','biscuits'];
  for(let i=have;i<n*days*1.15&&cost()<money;i++)put(home.length?S.filter(f=>home.some(o=>mayEatFood(o,f))).sort((a,b)=>quirk(pick(home),'food:'+b)-quirk(pick(home),'food:'+a)+rand(-.6,.6))[0]:'bread',1);
  for(const f in want)if(!want[f])delete want[f];return {want,cost:cost()};
}
const listText=w=>Object.entries(w).sort((a,b)=>b[1]-a[1]).map(([f,k])=>k+'× '+FOODS[f].n).join(', ');
function payFood(s,cost,what) {       // equal shares; who can't pay is helped by the one who shops
  const home=residents(),n=home.length||1,share=cost/n,pay=home.filter(o=>o!==s&&freeMoney(o)>share+4),short=home.filter(o=>o!==s&&!pay.includes(o));
  for(const o of pay)spend(o,share,'My share of the groceries','food');spend(s,cost-share*pay.length,what,'food');
  for(const o of short)if(Math.random()<.4)feel(o,'grateful',s,'{o} paid {my} share of the groceries',.3,'groceries');return pay;
}
function foodMoney(s) {const n=residents().length||1,rich=residents().filter(o=>o!==s&&freeMoney(o)>12).length;return Math.min(n*3.3*4.6,(freeMoney(s)-10)*.6*(rich+1));}
function stockUp(s,how='shop') {
  if(s.guest||how==='shop'&&!shopOpen())return false;const h=householdLife(),money=foodMoney(s)-(how==='order'?DELIVERY:0);if(money<6||h.delivery)return false;
  const L=shoppingList(s,money);if(L.cost<3)return false;const bill=L.cost+(how==='order'?DELIVERY:0),pay=payFood(s,bill,how==='order'?'Groceries, delivered':'Supermarket groceries');
  (h.turns||={})[s.id]=world.minutes;h.receipts=[{day:dayIndex(),at:Math.floor(minuteOfDay()),by:s.name,how,cost:Math.round(bill),want:L.want,pay:pay.map(o=>o.name)},...(h.receipts||[])].slice(0,8);
  if(how==='order'){const at=world.minutes+rand(90,150),day=Math.floor(at/1440)*1440;h.delivery={at:at%1440>21*60?day+1440+9*60:at,want:L.want,by:s.name};idleWith(s,'📱','Ordering groceries',8);s.label='Ordering groceries';noteLife(s,'I ordered groceries for '+cash$(bill)+' for the house.');return true;}
  for(const f in L.want)addFood(f,L.want[f]);syncStock();noteLife(s,'I did the shopping for the house: '+cash$(bill)+(pay.length?', shared with '+joinNames(pay.map(o=>o.name)):'')+'.');startOuting([s],'the supermarket',rand(25,40));groupNews(s,'I am doing the shopping for the house.','shop');return true;
}
const DELIVERY=4;
function delivered() {
  const h=householdLife(),d=h.delivery;h.delivery=null;pantry();for(const f in d.want)if(FOODS[f])addFood(f,d.want[f]);syncStock();addLog('event','📦 The groceries that '+d.by+' ordered were delivered.');
}
function foodDay() {       // once a day: what is past its date goes
  const h=householdLife(),l=pantry(),old=l.filter(x=>x.by<dayIndex()),n=old.reduce((a,x)=>a+x.n,0);if(n){h.pantry=l.filter(x=>x.by>=dayIndex());h.wasted=(h.wasted||0)+n;const s=residents().sort((a,b)=>big5(b).C-big5(a).C)[0];if(n>=3&&s&&!world.away)addLog('event','🗑️ '+s.name+' threw away food past its date: '+joinNames([...new Set(old.map(x=>x.f==='left'?'left-overs':FOODS[x.f].n))])+'.',s);}syncStock();
}
function mealChoices(s,once,add) {
  const h=householdLife(),m=h.meal,hungry=100-s.needs.hunger;
  if(m&&m.left>keptFor(m,s)&&mayEat(s,m.k)&&s.needs.hunger<72&&!m.ate.includes(s.id))add('eatmeal','Eat the '+DISHES[m.k].n+' that '+m.by+' cooked, at the table',hungry*1.35+24,'There is still food on the table.',()=>sitDown(s,m,m.who.length));
  if(!needsFood()||h.delivery||s.guest||residents().some(o=>o.biography?.outing?.place==='the supermarket')||foodMoney(s)<8)return;
  const turn=shoppingTurn()===s,empty=mealsLeft()<residents().length*.7,c=climate(),wet=isWet(c)&&(c.kind==='snow'?snowLove(s):rainLove(s))<.1,v=(turn?84:60)+(empty?16:0)+8*big5(s).A+6*big5(s).C;
  if(shopOpen())once('groceries',(turn?'Do the shopping for the house, it is your turn':'Do the shopping for the house')+': '+(empty?'the fridge is nearly empty':'food is running low'),v-(wet?14:0)-(c.kind==='storm'?30:0)-(s.needs.energy<30?20:0),()=>{if(!stockUp(s))idleWith(s,'🧺','Not enough money for the shopping.',5);},180);
  if(minuteOfDay()>420&&minuteOfDay()<1320&&foodMoney(s)>DELIVERY+8)once('ordergroceries','Order groceries online for the house ('+cash$(DELIVERY)+' more)',v-15+(wet?16:0)+(has(s,'Lazy')?12:0)-(moneyStyle(s)==='saver'?12:0)-(shopOpen()?0:4),()=>{if(!stockUp(s,'order'))idleWith(s,'🧺','Not enough money for the shopping.',5);},180);
}
function foodFact(s) {
  const h=householdLife(),b=biography(s),c=cooksNow().find(o=>o!==s&&o.cooking.k),left=pantry().filter(x=>x.f==='left'),fresh=[...new Set(pantry().filter(x=>x.f!=='left').map(x=>FOODS[x.f].n))].slice(0,7),d=dietOf(s);
  return ['Food at home for about '+mealsLeft()+' meals'+(fresh.length?': '+fresh.join(', '):'')+'.',left.length?'Left-overs: '+[...new Set(left.map(x=>DISHES[x.k].n))].join(', ')+'.':'',c?c.name+' is cooking '+DISHES[c.cooking.k].n+' now.':'',h.meal?.left>0?DISHES[h.meal.k].n+' is on the table.':'',(d?'You are '+(d==='no fish'?'somebody who eats no fish':d)+'. ':'')+'You cook at '+Math.round(b.skill)+'/10 and love '+dishBy(s)+'.',needsFood()&&shoppingTurn()===s?'It is your turn to shop.':''].filter(Boolean).join(' ');
}

/* ---- the window: only to look ---- */
function drawFridge() {
  if($('foodModal').hidden)return;const h=householdLife(),l=[...pantry()].sort((a,b)=>a.by-b.by),day=dayIndex(),when=x=>{const n=x.by-day;return n>30?'keeps for months':n<=0?'use today':n===1?'use by tomorrow':'use by '+dateText(x.by);};
  const row=x=>'<div class="chore"><span>'+(x.f==='left'?DISHES[x.k].i:FOODS[x.f].i)+'</span><span class="n">'+x.n+'× '+esc(x.f==='left'?'left-over '+DISHES[x.k].n:FOODS[x.f].n)+'</span><span style="color:'+(x.by-day<=1?'var(--accent2)':'var(--muted)')+';font-size:12px">'+when(x)+'</span></div>',sec=(t,b)=>'<section><h3>'+t+'</h3>'+(b||'<div class="sim-sub">Nothing</div>')+'</section>';
  const m=h.meal,turn=shoppingTurn(),c=cooksNow().filter(s=>s.cooking.k);
  setHTML($('foodInfo'),sec('🍽️ Now',[...c.map(s=>'<div>'+esc(s.name)+' is cooking '+DISHES[s.cooking.k].n+' for '+s.cooking.n+'.</div>'),m?'<div>'+DISHES[m.k].i+' On the table: '+DISHES[m.k].n+' by '+esc(m.by)+' ('+howGood(m.q)+'), '+m.left+' left.'+(m.ate.length?' Ate with it: '+esc(joinNames(m.ate.map(id=>simById(id)?.name||'a former resident')))+'.':'')+'</div>':''].join('')||'<div class="sim-sub">Nobody is cooking and the table is empty.</div>')
    +sec('🧊 In the fridge',l.filter(x=>x.f==='left'||FOODS[x.f].cold).map(row).join(''))+sec('🥫 In the pantry',l.filter(x=>x.f!=='left'&&!FOODS[x.f].cold).map(row).join('')+['coffee','tea'].filter(d=>foodCount(d)>0).map(d=>'<div class="chore"><span>'+FOODS[d].i+'</span><span class="n">'+d+' for '+foodCount(d)+(foodCount(d)===1?' cup':' cups')+'</span></div>').join(''))
    +sec('🛒 Shopping','<div>Food for about '+mealsLeft()+' meals. '+(turn?'Next turn: '+esc(turn.name)+'.':'')+(h.delivery?' A delivery ordered by '+esc(h.delivery.by)+' comes '+whenText(h.delivery.at)+'.':'')+'</div>'+(h.receipts||[]).slice(0,5).map(r=>'<div class="law"><b>'+dateText(r.day)+' '+hhmm(r.at)+' · '+esc(r.by)+(r.how==='order'?' ordered':' shopped')+' · '+cash$(r.cost)+'</b><div class="sim-sub">'+esc(listText(r.want))+(r.pay.length?'. Shared with '+esc(joinNames(r.pay)):'')+'</div></div>').join(''))
    +sec('👩‍🍳 Who eats what',residents().map(s=>'<div class="chore"><span class="n"><b style="color:'+s.color+'">'+esc(s.name)+'</b> · cooks '+Math.round(cookSkill(s))+'/10 · loves '+dishBy(s)+(dietOf(s)?' · '+(dietOf(s)==='no fish'?'eats no fish':dietOf(s)):'')+'</span></div>').join('')));
}
const openFridge=()=>{openModal('foodModal');drawFridge();};
function drawMealHere(c,t) {       // pan and plates on the table, stools where there is no chair
  const m=householdLife().meal;if(!m||!m.table)return;const t0=tableOf(m);if(!t0)return;const cx=(t0.x+t0.w/2)*T,cy=(t0.y+.85)*T;
  for(const p of m.seats)if(p.id&&!p.chair){c.fillStyle='#6b4327';c.beginPath();c.ellipse(p.x*T,p.y*T+7,8,5,0,0,7);c.fill();c.fillStyle='#a8733f';c.beginPath();c.ellipse(p.x*T,p.y*T+5,8,5,0,0,7);c.fill();}
  for(const p of m.seats)if(p.id){const side=t0.w===6&&(p.y<t0.y+.5||p.y>t0.y+1.5),x=side?p.x*T:cx+(p.x*T-cx)*(t0.w===6?.86:.62),y=cy+(p.y*T-cy)*.52;circle(c,x,y,5.4,INK);circle(c,x,y,4.7,'#fbfaf4');circle(c,x,y,2.6,'#d08a45');}
  circle(c,cx,cy,9,INK);circle(c,cx,cy,8,'#59606a');circle(c,cx,cy,6.2,m.left>0?'#c9743a':'#3c4048');if(m.left>0&&world.minutes-m.at<40){c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=1.3;for(const k of [-3,2]){c.beginPath();for(let i=0;i<8;i++)c.lineTo(cx+k+Math.sin(t*3+i*.8+k)*1.8,cy-7-i*2);c.stroke();}}
}
function emergencyMeal(s,got=false) {       // there is always something cheap to eat: nobody starves because the shopping was not done
  household.food=(household.food||0)+(got?4:2);const t=currentTile(s);s.plainMeal=!got;s.ate=null;s.state='using';s.activity='eat';s.obj=null;s.anchor={x:t.x,y:t.y};s.pose=null;s.inPose=false;s.actAt=world.minutes;s.actionTimer=rand(20,28);s.label='Eating crackers and tinned soup';if(got)return;s.thought={icon:'🥫',text:'There was still a tin of soup.'};remember(s,'The fridge was empty, so I ate a tin of soup from the back of the cupboard.',{type:'daily'});
}
function mealFirst(s) {       // on the way to the stove: is there food already?
  const m=householdLife().meal;if(m&&m.left>keptFor(m,s)&&mayEat(s,m.k)){sitDown(s,m,m.who.length);return true;}
  const c=cooksNow().find(o=>o!==s);if(c&&s.needs.hunger>14){idleWith(s,'🍳',c.name+' is cooking. I can wait a little.',10);return true;}return false;
}
function partyMeal(host,people,xmas,late=[]) {       // a dinner that was arranged: made before the others come
  let k='xmas',n=people.length+late.length;const bought=!xmas&&outOfOrder('stove');if(!xmas){const all=[...people,...late],suits=k=>all.filter(o=>mayEat(o,k)).length,l=bought?[]:dishChoices(host).filter(x=>portionsOf(x.k)>=n&&suits(x.k)===all.length);if(l.length){k=l[0].k;for(const f of DISHES[k].f)useFood(f,n);}else{k=Object.keys(DISHES).filter(x=>x!=='xmas'&&mayEat(host,x)).sort((a,b)=>suits(b)-suits(a)||people.reduce((v,o)=>v+(mayEat(o,b)?dishTaste(o,b):-1)-(mayEat(o,a)?dishTaste(o,a):-1),0))[0];const cost=Math.min((bought?7:DISHES[k].f.length)*n,Math.max(0,freeMoney(host)));if(cost>=1)spend(host,cost,bought?'Takeaway for a dinner at home':'Food for a dinner at home','food');if(bought)noteLife(host,'I ordered takeaway for our dinner, because the cooker doesn\'t work.','home');}}
  const q=clamp(.5+.05*cookSkill(host)-.05*Math.max(0,DISHES[k].s-cookSkill(host))+rand(-.12,.12),.3,1);serveMeal(host,k,q,n,people.filter(o=>o!==host),late);
}

/* ---------------- Personal routines: bed and rising times, morning and evening habits, one weekly thing, Sundays ---------------- */
// at: morning (after getting up) · evening (before bed) · week (one day of it) · like: how much this person would take to it, −1 … 1 · acts: what counts as having done it
const inter=(s,k)=>clamp(interest(s,k),-1.3,1.3)/1.3;
const HABITS={
  drink:{at:'morning',i:'☕',n:s=>'a cup of '+hotDrink(s)+' in the morning',acts:['coffee'],like:s=>hotDrink(s)?.8:-1},
  stretch:{at:'morning',i:'🧘',n:()=>'stretching after getting up',acts:['yoga'],like:s=>.7*inter(s,'sport')+.35*big5(s).C,use:'yoga'},
  wash:{at:'morning',i:'🚿',n:()=>'a shower before anything else',acts:['shower'],like:s=>.5*big5(s).C+(has(s,'Neat')?.5:0)+.4*quirk(s,'wash'),use:'shower'},
  garden:{at:'morning',i:'🌳',n:()=>'a quiet moment outside in the morning',acts:['bench'],like:s=>inter(s,'garden')+.2*quirk(s,'garden'),use:'bench'},
  news:{at:'morning',i:'📺',n:()=>'the morning news on TV',acts:['watch_tv'],like:s=>.8*inter(s,'tv')+.3*quirk(s,'news'),use:'tv'},
  jog:{at:'morning',i:'🏃',n:()=>'a morning run',acts:['jog'],like:s=>inter(s,'sport')-.25,use:'track'},
  pages:{at:'evening',i:'📖',n:()=>'a few pages before bed',acts:['read'],like:s=>inter(s,'reading')+.1,use:'bookshelf'},
  tea:{at:'evening',i:'🍵',n:()=>'a cup of tea in the evening',acts:['tea'],like:s=>.55*quirk(s,'tea')-.2*big5(s).E+.15},
  soak:{at:'evening',i:'🛁',n:()=>'a hot bath before bed',acts:['bath'],like:s=>.5*big5(s).N+.5*quirk(s,'soak'),use:'bathtub'},
  tunes:{at:'evening',i:'🎵',n:()=>'music to end the day',acts:['music'],like:s=>inter(s,'music')-.05,use:'music'},
  sport:{at:'week',i:'🏋️',n:()=>'sport',acts:['treadmill','weights','jog','swim','yoga'],like:s=>.3+inter(s,'sport')},
  film:{at:'week',i:'🎬',n:()=>'a film night',acts:['cinema'],like:s=>.1+inter(s,'cinema'),use:'cinema'},
  tidy:{at:'week',i:'🧹',n:()=>'a big clean',acts:['clean'],like:s=>.7*big5(s).C+(has(s,'Neat')?.4:0)-(has(s,'Lazy')?.6:0)-.1}
};
const hotDrink=s=>/\bcoffee\b/i.test(s.persona||'')?'coffee':/\btea\b/i.test(s.persona||'')?'tea':quirk(s,'hot')>-.15?'coffee':quirk(s,'hot')>-.8?'tea':'';
const slowSunday=s=>.45*quirk(s,'sunday')-.5*big5(s).C+(has(s,'Lazy')?.5:0)-(has(s,'Energetic')?.5:0)>-.12;
const sundayThing=s=>[['reading','bookshelf','a book'],['garden','bench','a bench in the sun'],['music','music','some music'],['cinema','cinema','a film'],['computer','computer','the computer'],['pool','lounger','a lounger']].filter(x=>!shutOutside(x[1])).sort((a,b)=>interest(s,b[0])-interest(s,a[0]))[0];
/* bed and rising time, in minutes after midnight (bed may be past 1440): the person's rhythm, a drift by what they really do, and their work */
function bedTimes(s) {
  const b=biography(s),owl=b.rhythm==='night owl',o=Math.round(40*quirk(s,'bed'))+(b.drift||0),bed=(owl?1490:1315)+o,sunday=weekdayOf(dayIndex())===6&&slowSunday(s),t=shiftToday(s);
  let wake=(owl?540:375)+Math.round(o*.8)+(sunday?75:0);if(t&&s.job?.skip!==dayIndex())wake=Math.max(270,Math.min(wake,t.start-70));return {bed,wake};
}
const between=(m,a,b)=>{a=((a%1440)+1440)%1440;b=((b%1440)+1440)%1440;return a<=b?m>=a&&m<b:m>=a||m<b;};
const nightFor=s=>{const t=bedTimes(s);return between(minuteOfDay(),t.bed,t.wake-10);},sleepsOn=s=>{const t=bedTimes(s);return between(minuteOfDay(),t.bed+45,t.wake);};

function habitsOf(s) {
  const b=biography(s);if(b.habits)return b.habits;const best=at=>Object.keys(HABITS).filter(k=>HABITS[k].at===at&&k!=='drink'&&HABITS[k].like(s)>.05).sort((x,y)=>HABITS[y].like(s)-HABITS[x].like(s));
  const h=b.habits={},put=(k,v,day)=>{h[k]={v,n:0,...(day!=null?{day}:{})};};if(hotDrink(s))put('drink',.45);
  const m=best('morning')[0],e=best('evening')[0],w=best('week')[0];if(m)put(m,.3);if(e)put(e,.3);if(w)put(w,.35,b.gymDay);if(w!=='sport'&&HABITS.sport.like(s)>.1)put('sport',.35,(b.gymDay+3)%7);return h;       // sport next to another weekly thing, for who likes it at least a bit
}
function habitOpen(s,k) {       // is this the time for it?
  const m=minuteOfDay(),t=bedTimes(s),H=HABITS[k],x=habitsOf(s)[k];if(H.at==='morning')return between(m,t.wake-20,t.wake+190);if(H.at==='evening')return between(m,t.bed-160,t.bed-5);return !!x&&weekdayOf(dayIndex())===x.day&&m>=540&&m<1300;
}
const habitDone=(s,k)=>HABITS[k].acts.some(a=>s.biography.did?.[HABITS[k].at==='week'?a:a+'@'+HABITS[k].at]);
function habitSeen(s,key) {       // called when an activity begins: this is how a routine forms
  if(s.guest||s.isPet)return;const b=biography(s),d=b.did||={};if(d[key]===undefined)d[key]=1;const m=minuteOfDay(),t=bedTimes(s);habitsOf(s);
  if(between(m,t.wake-20,t.wake+190))d[key+'@morning']=1;else if(between(m,t.bed-150,t.bed+30))d[key+'@evening']=1;
  if(key==='sleep'&&(m>1140||m<330)){const at=m<600?m+1440:m;b.drift=clamp(Math.round((b.drift||0)*.93+.07*(at-35-(b.rhythm==='night owl'?1500:1320)-40*quirk(s,'bed'))),-40,40);}       // the usual hour slowly moves with what they do
  for(const k in b.habits)if(!b.habits[k].today&&HABITS[k].acts.includes(key)&&habitOpen(s,k)){const x=b.habits[k];x.today=true;x.n++;if(x.v>=.7&&!world.away)addMoodlet(s,'my_routine');}
}
function habitDay() {       // once a day: kept ones grow, missed ones fade, something done again and again becomes a new one
  const wd=weekdayOf(dayIndex()-1);for(const s of residents()){
    const b=biography(s),h=habitsOf(s),off=hasMoodlet(s,'sick')||b.strain;
    for(const k of Object.keys(h)){const x=h[k],H=HABITS[k];if(!H){delete h[k];continue;}const due=H.at!=='week'||x.day===wd,was=x.v;
      if(x.today){x.v=Math.min(1,x.v+(H.at==='week'?.22:.065)*(1.1-x.v));if(was<.6&&x.v>=.6)remember(s,cap(H.n(s))+(H.at==='week'?' on '+WEEKDAYS[x.day]:'')+' has become a habit of mine.',{type:'daily'});}
      else if(due&&!off)x.v-=H.at==='week'?.1:.035;x.today=false;if(x.v<.1){delete h[k];(b.gone||={})[k]=dayIndex();if(was>.1&&x.n>5)remember(s,'I no longer keep up '+H.n(s)+'.',{type:'daily'});}
    }
    const e=b.often||={};for(const k in HABITS){const H=HABITS[k];if(H.at==='week'){if(!Object.keys(h).some(q=>HABITS[q].at==='week')&&dayIndex()-(b.gone?.[k]??-99)>21&&H.like(s)>.05&&habitDone(s,k))h[k]={v:.3,n:1,day:wd};continue;}
      e[k]=Math.round(((e[k]||0)*.82+(habitDone(s,k)?.18:0))*1000)/1000;if(e[k]>.55&&!h[k]&&Object.keys(h).length<6&&H.like(s)>-.3){h[k]={v:.4,n:Math.round(e[k]*10)};}}
    b.did={};
  }
}
/* ---- a cup of coffee or tea ---- */
const cupsLeft=d=>foodCount(d);
function kitchenTile() {const l=(ZONE_TILES.kitchen||[]).filter(t=>t.y<=2&&walkable(t.x,t.y));const apart=n=>l.filter(t=>!sims.some(o=>{const q=o.path?.length?o.path.at(-1):currentTile(o);return Math.abs(q.x-t.x)<n&&Math.abs(q.y-t.y)<2;})),free=apart(3).length?apart(3):apart(2).length?apart(2):apart(1);return pick(free.length?free:l.length?l:[{x:18,y:2}]);}
function makeCup(s,what,key) {
  if(cupsLeft(what)<1){if((habitsOf(s).drink?.v||0)>.55&&key==='coffee'&&!hasMoodlet(s,'no_coffee')){addMoodlet(s,'no_coffee');remember(s,'There was no '+what+' left this morning.',{type:'daily'});}return idleWith(s,'😩','No '+what+' left!',6);}
  const t=kitchenTile();if(!walkTo(s,t.x,t.y,()=>{
    if(!useFood(what,1))return idleWith(s,'😩','Somebody took the last one.',5);
    const morning=key==='coffee',by=sims.find(o=>o!==s&&(o.activity==='coffee'||o.activity==='tea')&&!o.conv);
    beginWork(s,key,rand(6,10),(morning?'Morning ':'Evening ')+what,what==='tea'?'🍵':'☕',by?'A cup together with '+by.name+'.':'First a cup of '+what+'.');if(!morning)s.thought.text='A quiet cup of tea.';habitSeen(s,key);
    if(by&&!world.away){s.needs.social=clamp(s.needs.social+4,0,100);by.needs.social=clamp(by.needs.social+4,0,100);nudge(s,by,.4);nudge(by,s,.4);}
  }))idleWith(s,'☕','Can\'t get to the kitchen.',4);
}
/* ---- what the routine offers now ---- */
function habitChoices(s,once,add) {
  const b=biography(s),h=habitsOf(s),t=bedTimes(s);if(b.outing||world.away)return;const n=s.needs,body=n.hygiene<38||n.hunger<34||n.energy<26;       // the body comes first, then the habits
  for(const k in h){const x=h[k],H=HABITS[k];if(x.today||!habitOpen(s,k)||body&&!['wash','soak'].includes(k)&&!(k==='drink'&&n.hunger>=22&&n.hygiene>=22))continue;const text=cap(H.n(s))+(x.v>=.6?', as always':x.v>=.35?', as you often do':''),v=(H.at==='week'?62:50)+26*x.v+6*H.like(s);
    if(k==='drink'){once('habit_drink',text,v+8,()=>makeCup(s,hotDrink(s),'coffee'),700);continue;}if(k==='tea'){once('habit_tea',text,v,()=>makeCup(s,'tea','tea'),700);continue;}
    if(k==='tidy'){const m=messes.filter(m=>!m.claimedBy)[0];if(m)once('habit_tidy','Your weekly big clean',v,()=>goClean(s,m),240);continue;}
    const use=k==='sport'?['treadmill','weights','yoga','track','pool'].filter(q=>!shutOutside(q)&&OBJECTS.some(o=>o.type===q&&freeSpot(o)>=0)).sort((p,q)=>quirk(s,'sp:'+q)-quirk(s,'sp:'+p))[0]:H.use;if(!use||shutOutside(use)||H.at==='evening'&&k==='tunes'&&someoneAsleep(s))continue;
    const o=OBJECTS.find(o=>o.type===use&&freeSpot(o)>=0);if(!o||k==='sport'&&(hasMoodlet(s,'sick')||s.needs.energy<30)||cantAfford(s).includes(use))continue;
    once('habit_'+k,H.at==='week'?'Your '+(k==='sport'?'weekly sport':'weekly '+H.n(s).replace(/^a /,''))+' ('+WEEKDAYS[x.day]+')':text,v,()=>goUse(s,o),700);}
  if(!body&&weekdayOf(dayIndex())===6&&slowSunday(s)&&minuteOfDay()>540){const x=sundayThing(s),o=x&&OBJECTS.find(o=>o.type===x[1]&&freeSpot(o)>=0);if(o)once('sunday','Have a slow Sunday with '+x[2],60,()=>goUse(s,o));}
}
/* ---- clash: noise at night ---- */
const LOUDNESS={music:1,cinema:.7,watch_tv:.6,gaming:.5,treadmill:.7,weights:.6,tennis:.4,ball_machine:.4,basketball:.5,shoot_hoops:.4};
const someoneAsleep=s=>sims.some(o=>o!==s&&o.activity==='sleep'),nightQuiet=(s,target)=>{const m=minuteOfDay();if(m>=420&&m<1290||!someoneAsleep(s))return 0;const l=PAST_OF[target];return ['music','cinema','tv','falling_blocks','sport','tennis','basketball'].includes(l)?-Math.max(0,9+13*big5(s).A):0;};
function nightNoise(dt) {
  const m=minuteOfDay();if(world.away||m>=420&&m<1320)return;const loud=sims.filter(s=>s.state==='using'&&LOUDNESS[s.activity]);if(!loud.length)return;
  for(const s of sims){if(s.activity!=='sleep'||s.guest||world.minutes-(s.biography?.wokenAt??-1e9)<4*1440||s.needs.energy<25)continue;const o=loud.sort((a,b)=>LOUDNESS[b.activity]-LOUDNESS[a.activity])[0];if(Math.random()>dt*LOUDNESS[o.activity]*.0012*(1+.8*big5(s).N))continue;
    biography(s).wokenAt=world.minutes;const what=ACTIVITIES[o.activity].label.toLowerCase(),A=big5(s).A,O=big5(o).A;getUp(s);if(s.activity==='sleep')interrupt(s);addMoodlet(s,'woken');s.thought={icon:'😤',text:'What is that noise?'};s.idleTimer=4;
    addLog('event','😤 '+o.name+' woke '+s.name+' ('+what+').',s);remember(s,o.name+' woke me at '+clockParts().hhmm+' ('+what+').',{type:'feeling'});nudge(s,o,A>.2?-1:-3);
    if(canTalk(o,'chat')||o.activity){if(O>-.35){interrupt(o);o.thought={icon:'😳',text:'Oh no, I woke '+s.name+'.'};o.idleTimer=5;remember(o,'I woke '+s.name+' with my noise and stopped.',{type:'feeling'});if(O>.1)nudge(s,o,1);}else remember(o,s.name+' complained about my noise at night. I carried on.',{type:'feeling'});}
    return;}
}
/* ---- shown as information ---- */
const howFirm=v=>v>=.8?'fixed':v>=.6?'a habit':v>=.35?'growing':'just starting';
const clock5=m=>hhmm(((Math.round(m/5)*5)%1440+1440)%1440);
function habitLines(s) {
  const b=biography(s),h=habitsOf(s),t=bedTimes(s);return [(b.rhythm==='night owl'?'🦉 Night owl':'🐦 Early bird')+' · bed around '+clock5(t.bed)+' · up around '+clock5(t.wake),...Object.entries(h).filter(([k])=>HABITS[k]).sort((a,b)=>b[1].v-a[1].v).map(([k,x])=>(k==='drink'&&hotDrink(s)==='tea'?'🍵':HABITS[k].i)+' '+cap(HABITS[k].n(s))+(HABITS[k].at==='week'?' on '+WEEKDAYS[x.day]:'')+' · '+howFirm(x.v)),slowSunday(s)?'🛋️ Slow Sundays':'🗓️ Sundays like any other day'];
}
const habitsHTML=s=>s.guest?'':'<div class="stats">'+habitLines(s).map(x=>'<span class="stat">'+esc(x)+'</span>').join('')+'</div>';
function habitFact(s) {
  const h=habitsOf(s),t=bedTimes(s),l=Object.entries(h).filter(([k,x])=>HABITS[k]&&x.v>=.35).sort((a,b)=>b[1].v-a[1].v).slice(0,3).map(([k,x])=>HABITS[k].n(s)+(HABITS[k].at==='week'?' on '+WEEKDAYS[x.day]:''));
  return (biography(s).rhythm==='night owl'?'Night owl':'Early bird')+', usually in bed by '+clock5(t.bed)+'.'+(l.length?' Your habits: '+l.join('; ')+'.':'');
}

/* ---------------- Things that break: wear by use, real effects, and who does something about it ---------------- */
// n: what it is called · life: how many uses it takes with three people, about · off: what can't be used meanwhile · hard: how difficult for somebody without the trade · pay: a repairer
const FAULTS={
  tap:{n:'leaking tap',i:'🚰',life:270,acts:['shower','bath','cook','coffee','tea','watering'],off:[],trade:['plumber'],hard:.5,pay:55,at:()=>[22.5,1.5],s:'the tap in the kitchen leaks',fixed:'the tap'},
  washer:{n:'washing machine failure',i:'🧺',life:24,acts:['laundry'],off:[],trade:['electromechanic','mechanic'],hard:.8,elec:1,pay:90,s:'the washing machine is broken, laundry has to be washed by hand',fixed:'the washing machine'},
  fridge:{n:'broken fridge',i:'🧊',life:280,acts:['snack','cook'],off:[],trade:['electromechanic'],hard:.95,elec:1,pay:110,at:()=>thingAt('fridge'),s:'the fridge is broken, so fresh food goes off sooner',fixed:'the fridge'},
  oven:{n:'broken cooker',i:'🍳',life:115,acts:['cook'],off:['stove'],trade:['electromechanic','electrician'],hard:.9,elec:1,pay:95,at:()=>thingAt('stove'),s:'the cooker is broken, so nobody can cook a warm meal',fixed:'the cooker'},
  boiler:{n:'broken boiler',i:'🥶',life:200,acts:['shower','bath'],off:['bathtub'],trade:['plumber'],hard:.95,elec:1,pay:130,at:()=>thingAt('shower'),s:'the boiler is broken, there is no hot water',fixed:'the boiler'},
  tv:{n:'broken TV',i:'📺',life:32,acts:['watch_tv','gaming'],off:['tv'],trade:['electromechanic','electrician'],hard:.9,elec:1,pay:80,at:()=>thingAt('tv'),s:'the TV is broken',fixed:'the TV'},
  lamp:{n:'dead ceiling lamp',i:'💡',life:26,acts:['day'],off:[],trade:['electrician','electromechanic'],hard:.1,pay:45,part:4,at:()=>[6,10.5],s:'the ceiling lamp in the living room is dead',fixed:'the ceiling lamp'},
  power:{n:'power cut',i:'🔌',life:1e9,acts:[],off:['stove','computer','console','tv','cinema','music','treadmill'],trade:['electrician','electromechanic'],hard:.35,elec:1,pay:85,s:'the power is out',fixed:'the power'}
};
const HANDY=['mechanic','electromechanic','plumber','electrician','engineer','carpenter'];
const thingAt=type=>{const o=OBJECTS.find(o=>o.type===type);return o&&[o.x+o.w/2,o.y+o.h/2];};
const faultKey=()=>{const f=householdLife().fault;return f?Object.keys(FAULTS).find(k=>FAULTS[k].n===f)||null:null;};
function broken() {       // the details of what is broken now; older saves only had its name
  const h=householdLife(),k=faultKey();if(!k){if(h.broken)h.broken=null;return null;}
  if(h.broken?.k!==k)h.broken={k,at:Math.floor(world.minutes),by:null,tries:0};return h.broken;
}
const outOfOrder=type=>{const k=faultKey();return !!k&&FAULTS[k].off.includes(type);};
const powerOut=()=>faultKey()==='power',lampOut=(x,y)=>{const k=faultKey();return k==='power'?y<14.6:k==='lamp'&&x===6&&y===10.5;};
const streetCut=()=>broken()?.street===true;
const faultText=()=>{const k=faultKey(),b=broken();if(!k)return '';return k==='power'&&b.street?'the whole street has no power, it comes back by itself':FAULTS[k].s;};
function wearOut(act,s) {       // every use wears a little; more people share more use without the house falling apart
  if(world.away||s?.guest&&act!=='day')return;const h=householdLife(),W=h.wear||={},L=h.lasts||={},n=Math.max(1,residents().length),step=act==='day'?1:Math.sqrt(3/Math.max(3,n));
  for(const k in FAULTS){const F=FAULTS[k];if(!F.acts.includes(act))continue;L[k]||=Math.round(F.life*rand(.5,1.5));W[k]=(W[k]||0)+step;
    if(W[k]<L[k]||h.fault||world.minutes-(h.faultEnd??-1e9)<3*1440||(k==='oven'||k==='fridge')&&h.calendar.some(e=>!e.done&&/dinner/.test(e.kind)&&e.at-world.minutes<1440))continue;
    breakDown(k,s);return;}
}
function breakDown(k,s=null,street=false) {
  const h=householdLife(),F=FAULTS[k];if(h.fault)return false;h.fault=F.n;h.broken={k,at:Math.floor(world.minutes),by:s?.id??null,tries:0};if(h.wear)h.wear[k]=0;if(h.lasts)delete h.lasts[k];
  if(street){h.broken.street=true;h.broken.until=Math.floor(world.minutes+rand(60,240));}
  const quiet=s&&!s.guest&&k!=='power'&&!residents().some(o=>o!==s&&isHere(o)&&!asleepNow(o)&&zoneOf(o)===zoneOf(s))&&.18-.4*big5(s).C+.2*big5(s).N+.25*quirk(s,'quiet:'+dayIndex())>0&&keepSecret(s,'broke',null,F.fixed);if(quiet){h.broken.by=null;remember(s,cap(F.fixed)+' broke while I was using it. Nobody saw it, and I said nothing.',{type:'home'});}
  addLog('warn',F.i+' '+(k==='power'?street?'The power is out in the whole street.':'The power went out in the house.':cap(F.s)+(s&&!quiet?'. It happened when '+s.name+' used it':'')+'.'),quiet?undefined:s||undefined);
  if(s&&!quiet)remember(s,cap(F.fixed)+' broke while I was using it.',{type:'home'});
  {const w=s&&!s.guest&&!quiet?s:residents().find(o=>o!==s&&isHere(o)&&!asleepNow(o));if(w)groupNews(w,cap(faultText())+'.','fault');}
  for(const o of sims)if(o.state==='using'&&o.obj&&outOfOrder(o.obj.type)&&!['nap','sleep'].includes(o.activity)){interrupt(o);idleWith(o,F.i,k==='power'?'The power is gone.':cap(F.fixed)+' just stopped working.',5);}
  // whoever is quick to blame does so when somebody careless had it in hand; what they say is what happened
  if(s&&!quiet&&!s.guest&&(has(s,'Clumsy')||big5(s).C<-.3)){const o=residents().filter(o=>o!==s&&isHere(o)&&big5(o).A<-.1)[0];if(o&&Math.random()<.6)feel(o,'angry',s,cap(F.fixed)+' broke while {o} was using it',.4,'broke');}
  repaint();return true;
}
function mended(how) {
  const h=householdLife(),k=faultKey();if(!k)return;h.fault=null;h.broken=null;h.faultEnd=Math.floor(world.minutes);(h.repairs||=[]).unshift({t:h.faultEnd,k,how});h.repairs.length=Math.min(h.repairs.length,8);repaint();
}
const isTrade=(s,k)=>FAULTS[k].trade.includes(s.job?.key);
function repairChance(s,k) {       // the trade counts most, then what somebody is like and has learned
  if(isTrade(s,k))return .95;const {C,O}=big5(s),b=biography(s);
  return clamp(.45+(HANDY.includes(s.job?.key)?.3:0)+.12*C+.1*O-(has(s,'Clumsy')?.2:0)+.05*(b.handy||0)+.25-FAULTS[k].hard,.03,.92);
}
function startRepair(s) {
  const b=broken();if(!b||b.street||b.fix)return idleWith(s,'🤷','Somebody is on it already.',3);const F=FAULTS[b.k],me=biography(s);me.repairRequest=false;
  if(F.part)spend(s,F.part,'A new bulb','home');b.fix={id:s.id,until:Math.floor(world.minutes+(b.k==='lamp'?8:30)),ok:Math.random()<repairChance(s,b.k)};idleWith(s,'🔧','Repairing '+F.fixed,b.k==='lamp'?8:30);s.label='Repairing '+F.fixed;
}
function repairDone(b,s) {
  const F=FAULTS[b.k],me=biography(s),ok=b.fix.ok;b.fix=null;me.handy=Math.min(5,(me.handy||0)+(ok?.5:.25));
  if(ok){noteLife(s,'I repaired '+F.fixed+'.','home');addMoodlet(s,'fixed_it');const asked=simById(b.asked);mended(s.name);
    for(const o of residents())if(o!==s)nudge(o,s,o===asked?2:1);if(asked&&asked!==s)feel(asked,'grateful',s,'{o} repaired '+F.fixed+' when I asked',.6,'repair');return;}
  b.tries++;const bad=!isTrade(s,b.k)&&F.elec;noteLife(s,'I tried to repair '+F.fixed+', but it still doesn\'t work.'+(bad?' Electricity is better left to somebody who knows it.':''),'home');s.needs.stress=clamp(s.needs.stress+4,0,100);
  if(b.k==='tap'&&Math.random()<.5)spawnMess('puddle','kitchen',{x:22,y:2},s);
}
const repairPrice=b=>FAULTS[b.k].pay+15*Math.min(3,b.tries);       // a repairer has more work when somebody tried before
function callRepairer(s,own) {
  const b=broken(),F2=b&&FAULTS[b.k];if(!b||b.street||b.come)return idleWith(s,'🤷','A repairer is coming already.',3);let at=world.minutes+rand(90,300),m=at%1440;if(m<540)at+=540-m+rand(0,120);else if(m>1080)at+=1440-m+540+rand(0,120);
  b.come={at:Math.floor(at),by:s.id,own:!!own,price:repairPrice(b)};noteLife(s,'I called a repairer for '+FAULTS[b.k].fixed+' ('+whenText(b.come.at)+', '+cash$(b.come.price)+', '+(own?'I pay for it':'shared by everybody')+').','home');groupNews(s,'I called a repairer for '+F2.fixed+'. '+cap(whenText(b.come.at))+'.','repair');idleWith(s,'📞','Calling a repairer',6);
}
function repairerHere(b) {
  const by=simById(b.come.by),c=b.come,home=residents(),in_=sims.filter(s=>!s.guest&&isHere(s)&&s.activity!=='sleep');if(!in_.length){c.at+=180;const m=c.at%1440;if(m>1110||m<540)c.at+=(m>1110?1440-m:-m)+600;return;}
  const F=FAULTS[b.k],own=c.own&&by&&home.includes(by)&&freeMoney(by)>=c.price;if(own){spend(by,c.price,'Repair of '+F.fixed,'home');for(const o of home)if(o!==by){nudge(o,by,1);think(o,by,{respect:2});}const o=home.filter(o=>o!==by).sort((p,q)=>big5(q).A-big5(p).A)[0];if(o)feel(o,'grateful',by,'{o} paid for the repair of '+F.fixed,.45,'repair');}
  else household.meter=(household.meter||0)+c.price;
  addLog('event','🧰 A repairer fixed '+F.fixed+' for '+cash$(c.price)+(own?'. '+by.name+' paid for it.':home.length>1?', shared by everybody with the next bill.':', on the next bill.'),by||undefined);for(const s of in_)remember(s,'A repairer fixed '+F.fixed+'.',{type:'home'});mended('a repairer');
}
function faultTick(dt) {
  const h=householdLife(),b=broken();if(!b){if(!world.away&&dt>0&&climate().kind==='storm'&&world.minutes-(h.faultEnd??-1e9)>2*1440&&Math.random()<dt/1440*.3)breakDown('power',null,true);return;}
  if(b.street){if(world.minutes>=b.until){addLog('event','💡 The power is back.');mended('by itself');}return;}
  if(b.fix&&world.minutes>=b.fix.until){const s=simById(b.fix.id);if(s&&!s.guest)repairDone(b,s);else b.fix=null;}
  else if(b.come&&world.minutes>=b.come.at)repairerHere(b);
  else if(!b.come&&!b.fix&&!world.away&&dt>0&&['power','oven','fridge','boiler'].includes(b.k))seeToIt(b);
}
function seeToIt(b) {       // without a warm meal or hot water somebody acts within the day, sooner in a house with somebody conscientious
  const now=world.minutes,h=minuteOfDay()/60;if(h<8||h>20||now-(b.seen||0)<30)return;b.seen=now;const L=residents().filter(s=>readyForPlans(s)&&!bodyFirst(s)&&s.state==='idle'),care=Math.max(-1,...residents().map(s=>big5(s).C));
  if(!L.length||now-b.at<600-300*care)return;const t=L.find(s=>isTrade(s,b.k));if(t)return startRepair(t);if(residents().some(s=>isTrade(s,b.k))&&now-b.at<1300)return;callRepairer(L.sort((x,y)=>big5(y).C-big5(x).C)[0],false);
}
function faultDay() {       // once a day: what a broken thing does when nobody cares
  const h=householdLife();wearOut('day',null);if(!h.fault&&!world.away&&world.minutes-(h.faultEnd??-1e9)>3*1440&&Math.random()<.016)breakDown('power');
  const b=broken();if(!b||world.away)return;const days=Math.floor((world.minutes-b.at)/1440);
  if(b.k==='tap'){household.meter=(household.meter||0)+4;if(Math.random()<.4)spawnMess('puddle','kitchen',{x:22,y:2});}
  if(b.k==='fridge')for(const x of pantry())if(x.f==='left'||FOODS[x.f].cold)x.by--;
  if(days<2||b.come||b.fix)return;for(const s of residents())s.needs.stress=clamp(s.needs.stress+1.5+big5(s).N,0,100);
  const l=landlord();if(days===3){addLog('event','🔧 Nobody has done anything about '+FAULTS[b.k].fixed+' for '+days+' days.');if(l)for(const s of residents())if(s!==l&&big5(s).C>0)think(s,l,{respect:-3});}
}
function coldShower(s) {       // the shower still runs without the boiler, but nobody enjoys it
  s.moodlets=s.moodlets.filter(m=>m.key!=='refreshed');addMoodlet(s,'cold_shower');s.thought={icon:'🥶',text:'That was ice cold!'};
}
function faultChoices(s,once,targets) {
  const b=broken();if(!b||b.street||b.fix||s.guest||world.away)return;const F=FAULTS[b.k],me=biography(s),{C,A}=big5(s),trade=isTrade(s,b.k),p=repairChance(s,b.k),days=Math.min(4,(world.minutes-b.at)/1440),miss=F.off.some(t=>PAST_OF[t]&&interest(s,PAST_OF[t])>.4)?8:0;
  if(me.repairRequest&&!trade&&!HANDY.includes(s.job?.key))me.repairRequest=false;
  if(!b.come||trade)once('fixfault',trade?'Repair '+F.fixed+', it is your trade':b.k==='lamp'?'Put a new bulb in the ceiling lamp ('+cash$(F.part)+')':'Try to repair '+F.fixed+' yourself'+(F.elec?', although you know little about electricity, which is a bad idea':p<.3?', although it looks difficult':''),(trade?88:38+40*p+6*big5(s).O)+6*C+miss+(me.repairRequest?16+8*A:0)-(F.elec&&!trade?14:0),()=>startRepair(s),trade?200:900);
  if(b.come)return;
  const tech=targets.find(o=>!o.guest&&(isTrade(o,b.k)||HANDY.includes(o.job?.key)&&repairChance(o,b.k)>.5));
  if(tech&&!trade&&!biography(tech).repairRequest)once('askrepair','Ask '+tech.name+' to look at '+F.fixed,70,()=>{sendText(s,tech,'Can you have a look at '+F.fixed+'?');biography(tech).repairRequest=true;b.asked=s.id;noteLife(s,'I asked '+tech.name+' to look at '+F.fixed+'.','home');idleWith(s,'📱','Writing to '+tech.name,3);});
  if(b.k==='lamp'||trade||tech&&days<1.5)return;const price=repairPrice(b),l=landlord()===s;
  once('payrepair','Call a repairer for '+F.fixed+' ('+cash$(price)+', shared by everybody)',44+12*C+7*days+(l?14:0)+miss,()=>callRepairer(s,false),600);
  if(residents().length>1&&freeMoney(s)>price*3)once('payrepairown','Call a repairer for '+F.fixed+' and pay the '+cash$(price)+' yourself',36+15*A+5*days,()=>callRepairer(s,true),600);
}
function faultFact() {       // for the models: what is broken, and what is being done about it
  const b=broken();if(!b)return '';const t=cap(faultText())+'.';if(b.street)return t;return t+(b.fix?' '+(simById(b.fix.id)?.name||'Somebody')+' is repairing it.':b.come?' A repairer comes '+whenText(b.come.at)+'.':'');
}
const faultLine=()=>{const b=broken();return b?'🔧 '+faultFact():'';};
const faultSpot=()=>{const k=faultKey();return k&&FAULTS[k].at?FAULTS[k].at():null;};
function drawFault(c,x,y) {       // a small spanner above what is broken
  c.save();c.beginPath();c.arc(x,y,9,0,7);c.fillStyle='rgba(20,24,34,.82)';c.fill();c.strokeStyle='#ffb35c';c.lineWidth=1.5;c.stroke();c.font='11px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.fillText('🔧',x,y+.5);c.restore();
}

/* ---------------- Stories from work: what happened there, told at home ---------------- */
// for every job: where it is · good days · funny ones · bad ones · difficult matters that go on until the next shift
const WORK_DAYS={
  barista:['the café',['A guest came back only to say how good my coffee was.','I got through the morning rush without one wrong order.'],['Somebody ordered a coffee without coffee, and meant it.','A pigeon walked in and queued like everybody else.'],['The machine gave up in the middle of the rush.','I spilled a whole tray of coffee over the counter.'],['a guest who sends every coffee back','a coffee machine that only works when it wants to']],
  clerk:['the shop',['I found the perfect thing for somebody who had looked for weeks.','We sold more today than all of last week.'],['A customer argued with the talking till.','Somebody wanted to return a melon because it was too round.'],['The till was short, and I had to count everything again.','A customer shouted at me about a price I don\'t make.'],['a delivery that has gone missing','a customer who wants money back without a receipt']],
  courier:['the depot',['Every parcel was at the right door before three.','An old couple waited for me with cake.'],['A parrot told me to leave the parcel at the door.','I delivered a parcel to somebody who had sent it to themselves.'],['I stood in traffic for two hours and everybody was angry about it.','I dropped a parcel, and it sounded expensive.'],['a parcel without a readable address','a gate with a dog that hates my van']],
  gardener:['the gardens',['The roses I had nearly given up on are in bud.','The owner of the big garden asked for me by name.'],['A robin sat on my spade for ten minutes and supervised.','I dug up somebody\'s old lunch box with a love letter in it.'],['Snails ate a whole week of work.','I cut through a water hose, and everybody saw it.'],['a hedge that dies and nobody knows why','a pond that will not stay clear']],
  chef:['the kitchen',['A guest came to the kitchen to thank me.','The new dish was sold out by eight.'],['A guest sent the soup back because it was wet.','The waiter carried a cake out for the wrong birthday, and they sang anyway.'],['I burnt a whole pan of sauce at the worst moment.','Two people were off and the orders never stopped.'],['a new menu that does not come together','a supplier who sends the wrong fish again and again']],
  mechanic:['the garage',['I found in ten minutes what two garages had missed.','An old car I had worked on for days started at once.'],['Somebody brought in a rattling car, and it was a tin of peas.','A customer had named every part of the car, and introduced us.'],['I fitted a part, and it was the wrong one.','A customer refused to pay for hours of work.'],['a noise in an engine that is gone whenever I listen','an old van that nobody has parts for']],
  trainer:['the gym in town',['Somebody I train ran five kilometres for the first time.','My class was full, and they all came back for more.'],['Somebody fell asleep during the stretching, and snored.','My whole class went left when I said right.'],['A client told me that my training does nothing.','Half of my class did not turn up.'],['a client who wants to give up','a sore knee that does not get better in one of my clients']],
  musician:['the rehearsal room',['Everything fitted together at the rehearsal today.','Somebody hummed my tune in the corridor.'],['The drummer counted us in, and we all began a different song.','A dog howled along, and it was in tune.'],['A string broke in the middle of the best part.','The concert I had looked forward to was cancelled.'],['a bridge in a song that does not work','a concert without a hall']],
  illustrator:['the studio',['The client took my first sketch without one change.','I saw a child laugh at one of my pictures.'],['The client asked if the cat could look more like a dog, but stay a cat.','I drew all day with a pen behind my ear and looked for that pen.'],['The client wants everything different, by tomorrow.','I lost half a day of drawings when the program stopped.'],['a book cover that never looks right','a client who can not say what is wrong']],
  writer:['the publisher',['I wrote a page today that I would not change.','A reader sent me a kind letter.'],['I wrote "the the" on the first page, and three people had checked it.','I named a villain, and it is the name of my editor\'s partner.'],['The editor crossed out a whole chapter.','I looked at an empty page all day.'],['a chapter that does not want to end','a character who does not do what the story needs']],
  teacher:['the school',['The quietest child in class put up a hand today.','A class that hated fractions asked for more of them.'],['A child told me I look like somebody who was young once.','We all looked for the class hamster, and it slept in my bag.'],['The class did not listen to me for one minute.','A parent complained about me to the head.'],['a child who has stopped talking in class','two children who can not leave each other in peace']],
  researcher:['the institute',['The results fit, for the first time in months.','Somebody I admire asked to read my work.'],['We argued for an hour about a graph that was upside down.','The experiment worked only because somebody had forgotten to switch it on.'],['A month of measurements turned out to be useless.','My paper was turned down.'],['a number that should not be there','a result that nobody can repeat']],
  nurse:['the hospital',['Somebody I looked after for weeks walked out of the door today.','A patient held my hand and said that I made the night shorter.'],['A patient of ninety tried to teach me to dance.','Two patients swapped beds because of the view, and told nobody.'],['We were two people short, and I did not sit down once.','I had to give a family bad news.'],['a patient who will not eat','a patient who is afraid of the operation']],
  accountant:['the office',['The books came out right to the last cent.','I found money for a small shop that it did not know it had.'],['A client brought me receipts in a shoebox, with the shoes.','Somebody tried to claim a llama as an office expense.'],['A mistake of mine cost us the afternoon.','Three clients came at once, all of them too late.'],['a sum that is wrong by eleven cents','a client whose papers do not add up']],
  developer:['the office',['My code ran the first time. I checked twice.','I removed a thousand lines, and it works better now.'],['The bug I looked for all day was a missing dot.','Somebody asked me to make the button more button.'],['I broke the whole site for half an hour.','The meeting about fewer meetings took two hours.'],['a bug that only one customer has','a program nobody dares to touch']],
  manager:['the office',['The team finished a big order a day early.','Two colleagues who never spoke worked together today.'],['I talked for five minutes in a call with the sound off.','The fire drill interrupted my talk about calm.'],['I had to tell somebody that their work isn\'t good enough.','The plan of three weeks was thrown out in one minute.'],['two people in my team who do not get along','an order that will be late']],
  entrepreneur:['my business',['I won a customer I had hoped for all year.','Somebody I don\'t know recommended my business.'],['I pitched my idea with great feeling to the wrong company.','My first fan letter came from my own bank.'],['A big customer left us.','The money I counted on did not come.'],['a loan the bank has not decided about','a customer who does not pay']],
  electromechanic:['the workshop',['A machine that had stood still for a week runs again.','The whole line started on the first try after my repair.'],['The machine they called me for had simply not been plugged in.','Somebody had repaired a motor with chewing gum, and it nearly worked.'],['A motor I had just repaired stopped again.','I was called out twice for the same fault.'],['a motor that stops every hour and shows no fault','a control box without any drawings']],
  electrician:['the building site',['I got the lights back on for a whole street.','A fault three people had looked for, I found it.'],['Every switch in the house worked the lamp of the neighbours.','A customer wanted a socket for a candle.'],['I pulled a cable through the wrong wall.','The plans were wrong, and I had to start again.'],['an old house with wires that lead nowhere','a fuse that goes every evening at eight']],
  plumber:['work',['I stopped a leak just before it came through the ceiling.','A customer hugged me because of a hot shower.'],['I pulled a toy crocodile out of a drain, and a child was very happy.','The leak was a cat that had learned to open the tap.'],['A pipe burst right in front of me.','I worked in a wet cellar all day.'],['a leak that nobody can find','a boiler that is older than its owner']],
  carpenter:['the workshop',['The staircase fitted to the millimetre.','A customer stroked the table I made and said nothing for a while.'],['I looked for my pencil for an hour. It was behind my ear.','I built a dog house, and the cat moved in.'],['I measured twice and still cut it too short.','The wood I had waited for was all bent.'],['an old door that does not want to close','a table that wobbles on every floor']],
  careworker:['the home',['Somebody who never speaks told me about their wedding day.','We sang together this afternoon, every one of us.'],['I lost at cards to somebody of ninety-four, who cheats.','Somebody hid all the biscuits and drew me a map.'],['There were too few of us, and I could not take the time people need.','A family was angry with me about something I could not change.'],['somebody at the home who misses their own house','a family that does not visit any more']],
  physio:['the practice',['Somebody took the first steps without a stick today.','A patient sent me a photo from the top of a hill.'],['A patient did all the exercises, but with the wrong leg.','The skeleton in our room wore a hat, and nobody will say who did it.'],['A patient told everybody that my exercises hurt.','I had patients all day without one break.'],['a back that does not get better','a patient who never does the exercises']],
  firefighter:['the fire station',['We got everybody out in time.','A school class painted a picture of us.'],['We rescued a cat from a tree, and it went straight back up.','The alarm went, and it was our own toast.'],['We came too late to save the house. Everybody got out, but still.','I was called a fool by somebody I had just helped.'],['a fire with a cause nobody understands','an old block of flats with blocked escape ways']],
  police:['the station',['We found a lost child, safe, eating ice cream.','I talked two people out of a fight.'],['Somebody reported a stolen bicycle while sitting on it.','We were called to a burglar, and it was a hedgehog.'],['I was shouted at all day for doing my job.','I wrote reports until my hand hurt.'],['a row of stolen bicycles','two neighbours who call us every week']],
  busdriver:['the depot',['A child waved at me at every stop.','I was on time all day, in the rain.'],['A goose got on, rode two stops and got off again.','A passenger asked me if this bus goes to where they want to go.'],['Somebody was rude to me because the road was closed.','The bus broke down with everybody in it.'],['a timetable that nobody can keep','a passenger who never has a ticket']],
  postal:['the post office',['I brought a letter that somebody had waited for for years.','Somebody left me a hot drink on the wall.'],['A letter was addressed to "the house with the angry goose". I found it.','A dog brought me the post back.'],['My whole bag got wet.','I brought a parcel to the wrong house and had to go and ask for it.'],['a letter with half an address','a street with two houses number seven']],
  librarian:['the library',['I found a book somebody had looked for since childhood.','A teenager asked me what to read next, and then for one more.'],['A book came back after thirty-one years, with a very long excuse.','Somebody used a slice of cheese as a bookmark.'],['Somebody tore pages out of an old book.','They want to cut our opening hours.'],['a rare book that is not on its shelf','a reader who only remembers that the book was blue']],
  baker:['the bakery',['Everything was sold before nine.','The new bread rose exactly as I had hoped.'],['Somebody asked if the bread with nuts has nuts.','I baked two hundred rolls in the shape of nothing at all.'],['The oven went out in the night.','I mixed up salt and sugar, in all of it.'],['a dough that will not rise','an oven that burns only the left side']],
  hairdresser:['the salon',['Somebody looked in the mirror and cried, in a good way.','A child who is afraid of scissors sat still for me.'],['A customer told me a secret about the customer in the next chair.','Somebody wanted to look like a star, and brought a photo of a dog.'],['Somebody hated the haircut, and told everybody.','I stood all day, and my back hurts.'],['a colour that turned out green','a customer who never says what they want']],
  waiter:['the restaurant',['A table of ten said they came back because of me.','I carried six plates at once and nobody noticed how scared I was.'],['A guest proposed, and the ring was in the wrong dessert.','A guest ordered for the teddy bear too.'],['I dropped a whole tray, and the room went quiet.','A table left without paying.'],['a guest who complains every Friday','two bookings for the same table']],
  cleaner:['work',['Somebody left me a note: thank you for the shining floor.','I finished early, and everything smelled of lemon.'],['I dusted a plant for a year. It is plastic.','I said good morning to a coat stand.'],['Somebody walked over the wet floor, twice.','They had a party in the office, and I had to clean it up.'],['a stain that comes back every night','an office where somebody never throws anything away']],
  photographer:['the studio',['I caught exactly the second in which they both laughed.','One of my pictures hangs in a shop window now.'],['The whole wedding smiled, and the horse ate the flowers.','I photographed a family of twelve, and one always blinked.'],['The card with the pictures of a whole day was broken.','It rained on the one picture that needed sun.'],['a couple that does not like any of the pictures','a portrait that does not look like the person']],
  journalist:['the paper',['My story is on the front page.','Somebody finally picked up the phone and talked to me.'],['We printed "public" without the L.','I asked the mayor a hard question, with spinach in my teeth.'],['My story was cut to four lines.','Somebody I wrote about was furious.'],['a story that nobody wants to confirm','a source who has gone quiet']],
  actor:['the theatre',['The room was so quiet that I heard them listening.','They clapped until we had to come out again.'],['My moustache fell off in the love scene.','A door on the stage did not open, so I left through the window.'],['I forgot my line, and it felt like an hour.','I did not get the part I wanted.'],['a scene that never works','a role I do not understand yet']],
  farmer:['the farm',['A calf was born this morning, and it stood up at once.','The harvest is in, and it is dry.'],['The goats opened the gate again. I think they have a plan.','A hen moved into the tractor.'],['The rain took part of the field.','The tractor stopped at the far end of the farm.'],['a cow that does not eat','a fox that comes every night']],
  receptionist:['the hotel',['A guest left a letter only about how kind I was.','I found a room for a family that had nowhere to go.'],['A guest complained that the sea was too loud. We are not at the sea.','Somebody checked in with four suitcases full of hats.'],['A guest shouted at me because of the weather.','The computer lost all the bookings.'],['a guest who does not want to leave','a suitcase that belongs to nobody']],
  engineer:['the office',['The test load held, with room to spare.','A mistake I found saved us months.'],['The model of the bridge was held up by a coffee cup, and nobody had noticed.','We measured the hall in metres and ordered in feet.'],['My calculation was wrong, and I had to say so in front of everybody.','The project was stopped for lack of money.'],['a calculation that does not add up','a vibration in a bridge that should not be there']],
  architect:['the building site',['I walked through a house that was only a drawing a year ago.','The town said yes to my plan.'],['They built the door exactly as drawn. It opens into a cupboard.','A client asked if the round house could have more corners.'],['The client wants to save money exactly where it hurts.','A wall stands in the wrong place, and it was my drawing.'],['a roof that is too heavy for its walls','a client who changes the plan every week']],
  datascientist:['the office',['The pattern was really there, and I could show it.','My forecast was right almost to the point.'],['My model was sure that every photo shows a toaster.','We found out that ice cream makes people swim.'],['I found a mistake in three weeks of work, my own.','Nobody in the meeting wanted to hear the numbers.'],['a data set with a hole in the middle','a forecast that is right for the wrong reason']],
  biologist:['the laboratory',['I saw a beetle today that nobody had counted here for years.','The cells finally grow as they should.'],['A frog escaped and gave the talk for me.','I greeted a heron, and it bowed. I am sure it bowed.'],['The freezer failed, and a year of samples is gone.','I stood in a cold pond for hours and found nothing.'],['a pond in which the frogs are gone','a sample that is not what the label says']],
  chemist:['the laboratory',['The reaction gave exactly what we had hoped for.','My method is used by the whole laboratory now.'],['The solution turned pink, and nobody knows why. It is lovely.','Somebody labelled a bottle "not this one".'],['A flask cracked, and with it four days of work.','The measurements were spoiled by a dirty glass.'],['a substance that should not be there','a reaction that only works on Tuesdays']],
  astronomer:['the observatory',['The sky was clear, and I saw everything I had hoped for.','A point of light was where I had said it would be.'],['The strange new signal was the microwave oven in the kitchen.','A moth flew into the telescope and was, for a moment, a planet.'],['Clouds, for the whole time I had at the telescope.','Another team published it before us.'],['a star that gets darker for no reason','a signal nobody can explain']],
  professor:['the university',['A student asked a question I had never thought of.','The hall was full, although it was not even for the exam.'],['I talked for ten minutes before somebody told me it was the wrong hall.','A student handed in a shopping list instead of an essay. It was well structured.'],['Half of the exam papers were very poor, and I ask myself why.','They cut the money for my research.'],['a student who wants to give up','a paper on which the authors do not agree']],
  pharmacist:['the pharmacy',['I noticed that two medicines do not go together, in time.','Somebody came back to say that they sleep again.'],['Somebody asked for something against Mondays.','A customer wanted cough sweets for a parrot.'],['People were angry with me because a medicine is not available.','I counted the whole stock again because of one box.'],['a prescription nobody can read','a medicine that can not be had anywhere']],
  psychologist:['the practice',['Somebody I have seen for months laughed today.','Somebody told me they don\'t need me any more, and we were both glad.'],['The clock in my room stopped, and we talked for two hours.','My plant is the best listener in the practice, a client said.'],['It was a heavy day, and some of it came home with me.','Somebody did not come back, and I don\'t know why.'],['somebody who can not say what is wrong','a family that does not talk to each other']],
  vet:['the practice',['A dog that could not walk last week ran to me today.','A whole litter of kittens, all of them well.'],['A hamster escaped, and four adults could not catch it.','The parrot told me what its owner thinks of my prices.'],['We could not save an old dog, and I sat with the owner for a while.','I was bitten, scratched and kicked before lunch.'],['a horse that is lame for no reason I can see','a cat that eats nothing at home']],
  dentist:['the practice',['Somebody who was terrified of me thanked me at the door.','A child asked if they may come again tomorrow.'],['A patient answered all my questions with my hands in their mouth. I understood everything.','Somebody brought me a bag of sweets, as a thank-you.'],['A crown broke, and I had to begin again.','Everybody was late, and then all of them were here at once.'],['a toothache without a cause','a patient who is too afraid to sit down']],
  doctor:['the hospital',['I found out what was wrong with somebody after weeks of guessing.','A patient I had worried about went home today.'],['A patient had looked it all up, and was sure of being pregnant and a man of eighty.','I listened to a heart for a minute with the thing not in my ears.'],['I had to tell somebody what nobody wants to hear.','I was on my feet for the whole shift, and it was not enough.'],['a fever that nobody can explain','a patient who does not want any help']],
  surgeon:['the hospital',['A long operation went exactly as planned.','A patient showed me how they can move their hand again.'],['The whole team hummed the same song without noticing.','A patient asked, half asleep, if I had washed my hands.'],['An operation took twice as long as it should have.','I had to stop, because it was not safe to go on.'],['an operation nobody here has done before','a wound that does not heal']],
  pilot:['the airport',['A landing so soft that they clapped.','The sun came up over the clouds, and I had the best seat.'],['A child asked me if I had done this before.','I welcomed everybody on board to the wrong town.'],['We waited three hours for a slot, and everybody was angry.','A storm made it a hard flight, and I was glad to be down.'],['a warning light that comes and goes','a flight plan that does not fit the weather']],
  lawyer:['the office',['We won a case nobody had believed in.','The other side gave in before the hearing.'],['The other lawyer and I brought the same speech.','My client greeted the judge with a hug.'],['We lost, although we were right.','My client had not told me the most important thing.'],['a contract with a sentence nobody understands','a client who does not tell me everything']],
  judge:['the court',['Two brothers shook hands in my court today.','I found words that both sides could live with.'],['A witness swore to tell the truth, and then asked which one.','Two neighbours went to court about a gnome.'],['Nobody left my court happy today, and I understand them.','I read files until my eyes hurt.'],['a case in which both sides are right','a witness who remembers everything differently']],
  civilservant:['the ministry',['A rule I worked on for two years starts today.','I helped somebody who had been sent from desk to desk.'],['We filled in a form to order more of that form.','The meeting about the lift was cancelled because of the lift.'],['A plan of mine disappeared in a drawer.','The minister changed everything one day before.'],['a file that three offices are looking for','a rule that contradicts another rule']],
  diplomat:['the embassy',['Two sides sat down at the same table today.','One friendly sentence of mine opened a door.'],['I praised the soup for a while. It was the finger bowl.','The two flags were hung up the wrong way round, and nobody dared to say it.'],['One wrong word cost us a week.','The talks were broken off.'],['a sentence in a treaty that nobody accepts','a guest list with two people who may not meet']],
  analyst:['the office',['I had warned them in time, and it turned out right.','My report was read to the last page.'],['I explained a chart for ten minutes. It was the canteen menu.','The market fell because somebody sneezed, or so they say.'],['My forecast was wrong, and everybody knows it.','I worked on a report until late, and nobody read it.'],['a company whose numbers look too good','a gap in a balance sheet']],
  student:['the university',['I passed an exam I was afraid of.','I understood something today that I had not understood for weeks.'],['I sat in the wrong lecture for an hour, and it was good.','The professor fell asleep during my talk. Or was thinking.'],['I failed a test I had learned for.','I handed in my essay five minutes too late.'],['an essay without a beginning','a group project in which nobody answers']]
};
const WORK_ICON={good:'🌟',funny:'😄',bad:'🌧️',open:'🧩',solved:'🧩',lost:'🧩',mate:'🤝'};
const MATES=['Anouk','Bram','Cleo','Dario','Elif','Femke','Goran','Hanne','Ivo','Jana','Kofi','Lotte','Matteo','Nadia','Olaf','Pilar'];
function workEvent(s) {       // what happened today, if anything worth telling did; how they work and how they are plays a part
  const b=biography(s),j=s.job,D=WORK_DAYS[j?.key];if(!D)return null;const {C,E}=big5(s),p=clamp(j.perf/100,0,1),had=b.workHad||=[];
  if(b.workCase&&b.workCase.job!==j.key)b.workCase=null;
  if(b.workCase&&!(Math.random()<.25)){const t=b.workCase.t,ok=Math.random()<.62+.14*C+(s.needs.energy<30?-.15:0)+(s.needs.stress>65?-.12:0);b.workCase=null;return {kind:ok?'solved':'lost',text:(ok?'It ended well after all: ':'It did not end well: ')+t+'.'};}
  if(b.workMate&&b.workMate.job!==j.key)b.workMate=null;
  if(Math.random()>.5)return null;
  const w={good:1+1.1*p+.6*C,funny:1.1+.3*E,bad:.85+.7*(1-p)+(s.needs.stress>60?.6:0)+(s.needs.energy<35?.5:0)-.35*C,open:b.workCase?0:.75,mate:.7};let r=Math.random()*Object.values(w).reduce((a,x)=>a+Math.max(.05,x),0),kind='good';for(const k in w){kind=k;if((r-=Math.max(.05,w[k]))<=0)break;}
  if(kind==='mate')return mateEvent(s,D[0]);
  const l=D[{good:1,funny:2,bad:3,open:4}[kind]],i=l.findIndex((_,i)=>!had.includes(kind+i)),n=i<0?Math.floor(Math.random()*l.length):Math.random()<.5&&!had.includes(kind+1)?1:i;had.push(kind+n);while(had.length>6)had.shift();
  if(kind==='open'){b.workCase={t:l[n],job:j.key,at:dayIndex()};return {kind,text:'I am stuck with something at '+D[0]+': '+l[n]+'.'};}
  return {kind,text:l[n]};
}
function mateEvent(s,place) {       // one colleague with a name, whom they get to know
  const b=biography(s),m=b.workMate;if(!m){const used=new Set([...everyone().map(o=>o.name),...b.contacts.map(c=>c.name)]),n=pick(MATES.filter(x=>!used.has(x)))||'Bo';b.workMate={n,job:s.job.key,f:Math.round(10*quirk(s,'mate:'+n))/10};return {kind:'mate',text:'There is a new colleague at '+place+': '+n+'.'};}
  const up=Math.random()<.6+.25*m.f+.12*big5(s).A;m.f=clamp(Math.round(10*(m.f+(up?.2:-.2)))/10,-1,1);
  return up?{kind:'mate',text:pick([m.n+' and I laughed a lot at '+place+'.',m.n+' helped me when it got busy at '+place+'.','I had lunch with '+m.n+'. We get along better and better.'])}:{kind:'mate',sad:true,text:pick([m.n+' left most of the work to me.',m.n+' and I did not agree about anything today.','I do not get along with '+m.n+' at '+place+'.'])};
}
function workStory(s) {
  const b=biography(s);if(b.workDay===dayIndex())return;b.workDay=dayIndex();b.shifts=(b.shifts||0)+1;if(world.away)return;
  const e=workEvent(s);if(!e){b.workNews=null;return;}const j=s.job,n=s.needs,add=v=>{j.perf=clamp(j.perf+v,0,99);};
  if(e.kind==='good'||e.kind==='solved'){add(e.kind==='good'?3:4);addMoodlet(s,'good_workday');if(e.kind==='solved'||Math.random()<.3)feel(s,'proud',null,e.kind==='solved'?'{I} sorted out something difficult at work':'things went well at work',.35,'work');}
  else if(e.kind==='funny'){n.fun=clamp(n.fun+5,0,100);addMoodlet(s,'funny_workday');}
  else if(e.kind==='bad'||e.kind==='lost'){add(e.kind==='bad'?-4:-3);n.stress=clamp(n.stress+7,0,100);addMoodlet(s,'bad_workday');}
  else if(e.kind==='open')n.stress=clamp(n.stress+4,0,100);
  else if(e.sad)n.stress=clamp(n.stress+3,0,100);else n.social=clamp(n.social+4,0,100);
  b.workNews={at:Math.floor(world.minutes),kind:e.kind,sad:!!e.sad,text:e.text,told:[]};remember(s,'At work: '+e.text,{type:'work'});addLog('event',WORK_ICON[e.kind]+' '+esc(s.name)+' · '+esc(e.text),s);
}
const workNews=s=>{const w=biography(s).workNews;return w&&world.minutes-w.at<20*60?w:null;};
const workFact=s=>{const w=workNews(s),c=biography(s).workCase;return w?'At work today: '+w.text:c?'Still open at work: '+c.t+'.':'';};
const workHeavy=w=>['bad','lost','open'].includes(w.kind)||w.sad;
function workChoices(s,once,targets) {       // telling it at home: who, and whether, depends on them
  const w=workNews(s);if(!w||s.guest||w.told.length>=2)return;const {E,N}=big5(s),o=targets.filter(o=>!o.guest&&!w.told.includes(o.id)&&relOf(s,o).f>-10).sort((a,c)=>(c.id===s.partnerId)-(a.id===s.partnerId)||relOf(s,c).f+15*quirk(s,'tell:'+c.name)-relOf(s,a).f-15*quirk(s,'tell:'+a.name))[0];if(!o)return;
  once('tellwork'+(w.told.length?'2':''),'Tell '+o.name+' about work: '+lowFirst(w.text).replace(/^i\b/,'I').slice(0,110),(w.told.length?34:58)+13*E+(workHeavy(w)?7*N+4:4),()=>goSpeak(s,o,w.text,workHeavy(w)?'vent':'chat',null,'work'),w.told.length?600:300);
}
function workTold(a,b,rec) {       // they really talked about it: what it does to both
  const w=workNews(a);if(!w||w.told.includes(b.id)||!rec.turns.length)return;w.told.push(b.id);biography(a).workTold=(biography(a).workTold||0)+1;const {A}=big5(b),f=relOf(b,a).f,heavy=workHeavy(w),cares=A+f/60>.1;
  remember(b,a.name+' told me about work: “'+w.text+'”',{type:'friends'});
  if(cares){a.needs.stress=clamp(a.needs.stress-(heavy?6:2),0,100);nudge(a,b,1);b.thought=heavy?{icon:'🤗',text:'I hope tomorrow is easier for '+a.name+'.'}:{icon:'😄',text:'Good for '+a.name+'.'};}
  else{nudge(a,b,-.5);b.thought={icon:'🥱',text:a.name+' and that job again.'};}
}
const WORK_SAYS={heavy:['Oh no, {n}. That sounds like a hard day.','I am sorry, {n}. Do you want to sit down for a moment?','That would have made me angry too, {n}. How are you now?'],light:['Ha! That is wonderful, {n}.','Really? Tell me everything, {n}.','Good for you, {n}!'],cold:['Hm. Work is work, {n}.','I see. And what is for dinner?','You talk about that job a lot, {n}.']};
const workReply=(sim,from)=>{const w=workNews(from);return !w?null:big5(sim).A+relOf(sim,from).f/60>.1?WORK_SAYS[workHeavy(w)?'heavy':'light']:WORK_SAYS.cold;};
/* ---------------- Phones: texts between people who are not together, and the group chat of the house ---------------- */
const GROUP='House group';
function sendGroup(from,body) {       // everybody in the house gets it
  if(world.away||from.guest||residents().length<2)return false;const h=householdLife(),d=dayIndex();if(h.groupDay!==d){h.groupDay=d;h.groupN=0;}if(h.groupN>=10)return false;h.groupN++;
  const entry={t:Math.floor(world.minutes),from:from.name,to:GROUP,body};for(const o of residents()){const l=biography(o).phone;l.push(entry);if(l.length>90)l.shift();}return true;
}
const asleepNow=s=>['sleep','passed_out','meltdown'].includes(s.activity);
const mayPhone=s=>!asleepNow(s)&&!s.conv&&!volleyHeld(s)&&!(s.state==='using'&&['shower','bath','swim','tennis','basketball','cook'].includes(s.activity));
const apart=(a,b)=>!!a.guest!==!!b.guest&&!(a.guest?a.visit&&sims.includes(a):b.visit&&sims.includes(b))||onShift(a)!==onShift(b)||!!a.biography?.outing!==!!b.biography?.outing;
const chatty=s=>{const {E,A}=big5(s);return clamp(.5+.3*E+.12*A+.2*quirk(s,'phone')+(has(s,'Loner')?-.2:0),.05,1);};
// what there is to write about: only things that are so
const P0=biography;
function textMatters(s,o) {
  const l=[],n=s.needs,w=workNews(s),b=broken(),love=s.partnerId===o.id,ev=householdLife().calendar.find(e=>!e.done&&e.at>world.minutes&&e.at-world.minutes<1440&&(e.host===s.id||e.guests.includes(s.id))&&(e.host===o.id||e.guests.includes(o.id)));
  if(love)l.push(['miss',pick(['Thinking of you.','I wish you were here right now.','Just wanted to say that I like you a lot.']),2.2]);
  if(w&&!w.told.includes(o.id))l.push(['work',w.text,2+(workHeavy(w)?.5:0)]);const t=P0(s).outStory;if(t&&world.minutes-t.at<600&&!t.text.includes(o.name))l.push(['out',t.text,1.5]);
  if(ev)l.push(['plan','Looking forward to '+ev.kind+' '+whenText(ev.at)+'.',1.6]);
  if(o.visit?.host===s.id&&o.visit.at>world.minutes)l.push(['plan','See you '+whenText(o.visit.at)+'!',2]);
  if(!o.guest&&!s.guest&&b&&!b.street&&!b.come)l.push(['house','Remember that '+faultText()+'. We should do something about it.',.9]);
  if(n.energy<38)l.push(['tired','I am so tired today.',1.2]);if(n.stress>55)l.push(['stress','It is all a bit much today.',1.5]);if(n.mood>78)l.push(['happy','I am in such a good mood today.',1]);
  if(climate().kind==='snow')l.push(['snow','Have you seen the snow?',1.1]);else if(climate().kind==='storm')l.push(['storm','What a storm. Are you somewhere dry?',1.2]);
  l.push(['hello',pick(['How is your day?','Everything all right with you?','What are you up to?']),.9]);return l;
}
const TEXT_BACK={out:['That sounds good. Next time I come along!','I have not been there for ages.','Nice!'],miss:['You just made me smile.','I think of you too.'],work:['Tell me more when we see each other.','Oh! How do you feel about it?'],heavy:['I am sorry. That sounds hard.','Oh no. Look after yourself a bit tonight.'],plan:['Me too!','I look forward to it.'],house:['You are right.','Yes, I noticed it too.'],tired:['Go to bed early tonight.','Me too, to be honest.'],stress:['One thing after the other. You can do it.','Do you want to talk later?'],happy:['That is good to read!','Keep some of it for me.'],snow:['Yes! It is lovely.','I saw it. Dress warmly.'],storm:['I am fine. Take care of yourself.','What weather. Stay inside.'],hello:['All good here. And you?','Not bad. Thanks for asking.','Quiet day so far.'],cold:['Ok.','Busy right now.','Fine.']};
function textTo(s,o) {       // the game knows what is so, the person chooses what to write and how
  const m=textMatters(s,o),P=biography(s),list=[];while(list.length<3&&m.length){let r=Math.random()*m.reduce((a,x)=>a+x[2],0),i=0;while(i<m.length-1&&(r-=m[i][2])>0)i++;list.push(m.splice(i,1)[0]);}
  P.textDay=dayIndex();P.textAt=world.minutes;const own=()=>[list[0][0],''],done=(k,why,by)=>{const x=list.find(x=>x[0]===k)||list[0];if(!simById(o.id)||!simById(s.id))return;const words=by.by==='llm'&&why&&why.length>3?why.slice(0,160):x[1];texted(s,o,x,words);};
  if((hostsInfo.api||0)<22||list.length<2||s.guest||P.textAsked===dayIndex()){const [k]=own();return done(k,'',{by:'brain'});}
  P.textAsked=dayIndex();ponder('text:'+s.id+':'+Math.floor(world.minutes),s,()=>({game:'phone',icon:'📱',title:'A text to '+o.name,about:'You write a short text message to '+o.name+(s.partnerId===o.id?', your partner':'')+'. '+(onShift(s)?'You are at work. ':'')+'What you can write about, and all you know about it: '+list.map(x=>x[1]).join(' / '),options:list.map(x=>[x[0],x[1]])}),own,done);
}
function texted(s,o,x,words) {
  sendText(s,o,words);const w=x[0]==='work'&&workNews(s);if(w){w.told.push(o.id);remember(o,s.name+' texted me about work: “'+w.text+'”',{type:'friends'});}
  s.needs.social=clamp(s.needs.social+2,0,100);const heavy=['stress','tired'].includes(x[0])||w&&workHeavy(w);
  (householdLife().textDue||=[]).push({at:Math.floor(world.minutes+rand(3,onShift(o)?90:25)),from:o.id,to:s.id,k:w&&heavy?'heavy':x[0]});
}
function answerTexts() {
  const h=householdLife(),L=h.textDue;if(!L?.length)return;for(const d of [...L]){if(world.minutes<d.at)continue;const s=simById(d.from),o=simById(d.to);if(!s||!o||world.minutes-d.at>900){L.splice(L.indexOf(d),1);if(s&&o&&relOf(o,s).f<60)nudge(o,s,-.5);continue;}
    if(!s.guest&&(!mayPhone(s)||onShift(s)&&big5(s).C>.5)){continue;}const f=relOf(s,o).f;L.splice(L.indexOf(d),1);if(f<-20||f<15&&Math.random()<.35){if(relOf(o,s).f<60)nudge(o,s,-.5);continue;}       // no answer is an answer too
    const cold=f<10||big5(s).A<-.5&&Math.random()<.5;sendText(s,o,pick(TEXT_BACK[cold?'cold':d.k]||TEXT_BACK.hello));if(!cold){o.needs.social=clamp(o.needs.social+2,0,100);if(d.k==='heavy'||d.k==='stress')o.needs.stress=clamp(o.needs.stress-3,0,100);}}
}
function phoneTick(dt) {       // now and then somebody takes the phone out: at work seldom, at night only the owls, never while together
  if(world.away||!(dt>0))return;answerTexts();const h=householdLife();if((h.phoneAt=(h.phoneAt||0)+dt)<20)return;h.phoneAt=0;
  for(const s of shuffle(everyone())){const b=biography(s),night=s.guest?minuteOfDay()<510||minuteOfDay()>1320:minuteOfDay()<480||sleepsOn(s);if(b.textN?.d!==dayIndex())b.textN={d:dayIndex(),n:0};
    if(night||b.textN.n>=(chatty(s)>.6?3:2)||world.minutes-(b.textAt??-1e9)<150||!s.guest&&!mayPhone(s))continue;const work=onShift(s);if(Math.random()>.045*chatty(s)*(work?.6-.35*big5(s).C:1)*(s.guest?.5:1))continue;
    const pals=(s.guest?residents():everyone()).filter(o=>o!==s&&!o.barred&&!s.barred&&relOf(s,o).f>(s.partnerId===o.id?0:18)&&apart(s,o)&&!(s.guest&&o.guest));if(!pals.length)continue;const o=pals.sort((p,q)=>(q.id===s.partnerId?60:0)+relOf(s,q).f+rand(0,50)-(p.id===s.partnerId?60:0)-relOf(s,p).f-rand(0,50))[0];
    b.textN.n++;textTo(s,o);if(!work&&!s.guest&&s.state==='idle')s.thought={icon:'📱',text:'A quick text to '+o.name+'.'};break;}
  if(Math.random()<.02)calledOff();
}
function calledOff() {       // a visit that can't take place: whoever is ill says so, and it really is off
  for(const g of everyone()){const v=g.visit;if(!g.guest||!v||sims.includes(g)||v.at-world.minutes<30||v.at-world.minutes>900)continue;const s=simById(v.host);if(!s||householdLife().calendar.some(e=>!e.done&&e.guests.includes(g.id)))continue;
    const ill=hasMoodlet(s,'sick')||biography(s).strain?.kind==='illness',spent=!ill&&s.needs.stress>78;if(!ill&&!spent)continue;g.visit=null;sendText(s,g,ill?'I am ill. Can we do it another day?':'I am worn out. Can we do it another day?');sendText(g,s,'Of course. Get some rest.');addLog('event','📱 '+s.name+' called off the visit of '+g.name+(ill?', because of being ill.':', because it is all too much today.'),s);remember(s,'I called off the visit of '+g.name+'.',{type:'friends'});return;}
}
// the group chat: what concerns everybody, and who says something to it
function groupNews(s,body,kind) {
  if(!s||s.guest||!sendGroup(s,body))return;const say={plan:['I will try to be there!','Sounds good.','👍'],shop:['Coffee, please, if we need it.','Thank you!','👍'],fault:['Oh no, again?','Who knows how to repair that?','I noticed it too.'],repair:['Good, thank you.','👍'],off:['Get well soon!','No problem.'],pension:['You have earned it.','Now you have time for a walk with me.','👍']}[kind]||['👍','All right.'];
  const used=[];for(const o of shuffle(residents()).filter(o=>o!==s&&mayPhone(o)&&!onShift(o)))if(used.length<2&&Math.random()<.45*chatty(o)){const l=pick(say.filter(x=>!used.includes(x)));used.push(l);(householdLife().groupDue||=[]).push({at:Math.floor(world.minutes+rand(2,15)),from:o.id,body:l});}
}
function groupTick(){const h=householdLife(),L=h.groupDue;if(!L?.length)return;for(const d of [...L])if(world.minutes>=d.at){L.splice(L.indexOf(d),1);const s=simById(d.from);if(s&&!s.guest&&world.minutes-d.at<120)sendGroup(s,d.body);}}
/* ---- the window: the player can read, nobody can be written to ---- */
let phoneOf=null,phoneWith=null;
function phoneThreads(s){const T=new Map();for(const e of biography(s).phone){const o=e.to===GROUP?GROUP:e.from===s.name?e.to:e.from;if(!T.has(o))T.set(o,[]);T.get(o).push(e);}return [...T].sort((a,b)=>(b[1].at(-1).t)-(a[1].at(-1).t));}
function openPhone(s,other=null){phoneOf=s.id;phoneWith=other;openModal('phoneModal');drawPhone();}
function drawPhone(){
  if($('phoneModal').hidden)return;const people=everyone().filter(o=>!o.guest||o.id===phoneOf),s=people.find(o=>o.id===phoneOf)||people[0];if(!s)return;phoneOf=s.id;const opts=people.map(o=>'<option value="'+o.id+'">'+esc(o.name)+'</option>').join(''),sel=$('phoneWho');if(sel.dataset.names!==opts){sel.innerHTML=opts;sel.dataset.names=opts;}sel.value=s.id;
  const T=phoneThreads(s),cur=T.find(x=>x[0]===phoneWith)||T[0];setHTML($('phoneList'),T.map(([o,l])=>'<button type="button" class="phone-thread'+(cur&&o===cur[0]?' on':'')+'" data-thread="'+esc(o)+'"><b>'+(o===GROUP?'🏠 ':'')+esc(o)+'</b><span>'+esc(l.at(-1).body.slice(0,46))+'</span></button>').join('')||'<p class="sim-sub">No messages yet.</p>');
  let day=null;setHTML($('phoneChat'),cur?cur[1].map(e=>{const d=Math.floor(e.t/1440),me=e.from===s.name,head=d!==day?'<div class="phone-day">'+esc(dateText(d))+'</div>':'';day=d;return head+'<div class="phone-msg'+(me?' me':'')+'">'+(cur[0]===GROUP&&!me?'<b>'+esc(e.from)+'</b>':'')+(e.body.startsWith('Between us:')?'🤫 ':'')+esc(e.body)+'<i>'+hhmm(e.t%1440)+'</i></div>';}).join(''):'');
  const c=$('phoneChat'),key=s.id+'|'+(cur?.[0]||'')+'|'+(cur?.[1].length||0);if(c.dataset.key!==key){c.dataset.key=key;c.scrollTop=c.scrollHeight;}
}
/* ---------------- Going out: café, restaurant, a walk in town, alone or together, with a time to be back ---------------- */
// open: hours in minutes, by weekday (6 = Sunday) · pay: for one person · mins: how long · eat: how much it fills
const TOWN={
  cafe:{n:'the café',i:'☕',open:d=>d===6?[540,1080]:[480,1140],pay:6,mins:[35,60],eat:10,fun:9},
  restaurant:{n:'the restaurant',i:'🍽️',open:d=>d===0?null:[1050,1350],pay:18,mins:[70,100],eat:45,fun:14},
  town:{n:'a walk in town',i:'🚶',open:()=>[480,1290],pay:0,mins:[35,60],eat:0,fun:7}
};
const placeOpen=(k,mins=30)=>{const o=TOWN[k].open(weekdayOf(dayIndex())),m=minuteOfDay();return !!o&&m>=o[0]&&m<=o[1]-mins;};
const outNow=s=>s.biography?.outing||null,outWith=s=>(outNow(s)?.with||[]).map(simById).filter(Boolean);
const TRIP_SAYS={
  alone:{cafe:['I sat at the window and watched the people go by.','The cake was as good as it looked.','I had the last free table, and all the time in the world.'],restaurant:['I treated myself to a proper dinner, with a book next to the plate.','The waiter remembered me.'],town:['I took a street I had never seen before.','A street musician played, and I stayed for three songs.','I looked at all the shop windows and bought nothing.']},
  good:{cafe:['We talked so long that the coffee went cold.','We shared the last piece of cake.','We laughed so much that people turned round.'],restaurant:['We tasted everything from each other\'s plate.','We were the last ones to leave.','We found our new favourite dish.'],town:['We got lost, and it was the best part.','We walked and talked and forgot the time.','We found a tiny square with a fountain.']},
  date:{cafe:['We held hands across the table.','We only had eyes for each other.'],restaurant:['There was a candle on the table, and nobody looked at a phone.','We made plans for the summer.'],town:['We walked arm in arm the whole way.','We stopped on the bridge and stayed for a while.']},
  poor:{cafe:['We did not have much to say to each other.','We disagreed about nearly everything.'],restaurant:['The food took an hour, and we got grumpy.','We argued about the bill.'],town:['We could not agree on where to go.','One wanted to go home, the other did not.']}
};
function wouldCome(o,s,k) {       // the other one decides too
  if(o===s||outNow(o)||relOf(o,s).f<15||freeMoney(o)<TOWN[k].pay+20||hasMoodlet(o,'sick')||shiftOpen(o,TOWN[k].mins[1]+40))return false;
  if(o.guest?(o.barred||o.visit||onShift(o)||!placeFree(o)):!readyForPlans(o)&&!(couldCome(o,null)&&!wornOut(o)))return false;
  const love=s.partnerId===o.id,{E,A,O}=big5(o);return .45+relOf(o,s).f/180+.18*E+.12*A+(k==='town'?.05*O:0)+(love?.3:0)+.25*quirk(o,'out:'+dayIndex()+s.name)>.62;
}
const placeFree=g=>{const w=shiftOn(g,dayIndex()),m=minuteOfDay();return !w||m>w.end+15||m+120<w.start;};
function goOutTogether(s,k,party,date=false) {
  const T=TOWN[k],mins=Math.round(rand(...T.mins)),until=world.minutes+mins+15,love=party.length===2&&(date||party[0].partnerId===party[1].id);
  for(const p of party){const paid=T.pay&&!p.guest?spend(p,T.pay,cap(T.n),'fun'):0;if(p.state==='using'&&p.activity)interrupt(p);releaseClaims(p);const b=biography(p);if(isWet(climate()))b.wetDay=dayIndex();b.outing={place:T.n,k,until,from:Math.floor(world.minutes),with:party.filter(o=>o!==p).map(o=>o.id),paid,date:love};if(sims.includes(p)){idleWith(p,T.i,T.n,mins+15);p.label='Out · '+T.n;}}
  const others=party.slice(1);addLog('event',T.i+' '+s.name+' went to '+(k==='town'?'town for a walk':T.n)+(others.length?' with '+joinNames(others.map(o=>o.name)):' alone')+(love?', a date':'')+'. Back at about '+hhmm(until%1440)+'.',s);
}
function tripOver(s) {       // back again: what it was like, the same story for everybody who was there
  const b=biography(s),o=b.outing;if(!o?.k)return;const T=TOWN[o.k],party=[s,...outWith(s).filter(p=>outNow(p)?.k===o.k&&outNow(p).from===o.from)],pairs=party.flatMap(p=>party.filter(q=>q!==p).map(q=>relOf(p,q).f)),avg=pairs.reduce((a,x)=>a+x,0)/(pairs.length||1);
  const kind=party.length<2?'alone':Math.random()<clamp(.12-avg/900+Math.max(0,-compat(party[0],party[1]))*.12,.02,.35)?'poor':o.date?'date':'good',text=pick(TRIP_SAYS[kind][o.k]);
  if(party.length===2)tie(party[0],party[1],kind==='poor'?'badtrip':o.date?'date':'trip',(kind==='poor'?'had a bad time at ':o.date?'had a date: ':'went out together: ')+T.n,kind==='poor'?20:10);
  for(const p of party){const q=biography(p),rest=party.filter(x=>x!==p),n=p.needs;q.outing=null;n.fun=clamp(n.fun+(kind==='poor'?2:T.fun),0,100);n.hunger=clamp(n.hunger+T.eat,0,100);n.stress=clamp(n.stress+(kind==='poor'?3:-6),0,100);if(rest.length)n.social=clamp(n.social+14,0,100);
    for(const x of rest){if(kind==='poor')nudge(p,x,-1.5);else nudge(p,x,1);if(kind==='date')relOf(p,x).r=clamp(relOf(p,x).r+1,-100,100);}
    if(kind==='date')addMoodlet(p,'lovely_date');else if(kind!=='poor'&&!p.guest)addMoodlet(p,'nice_outing');
    const where=(o.k==='town'?'I went for a walk in town':'I was at '+T.n)+(rest.length?' with '+joinNames(rest.map(x=>x.name)):' alone')+'. ';remember(p,where+text,{type:rest.length?'friends':'daily'});q.outStory={at:Math.floor(world.minutes),text:where+text};
    if(sims.includes(p)){p.label='Back from '+T.n;p.idleTimer=1;}}
  addLog('event',T.i+' '+joinNames(party.filter(p=>!p.guest).map(p=>p.name))+(party.filter(p=>!p.guest).length>1?' are':' is')+' back from '+(o.k==='town'?'the walk in town':T.n)+'. “'+text+'”',s.guest?undefined:s);
}
const storyOut=s=>{const o=biography(s).outStory;return o&&world.minutes-o.at<14*60?o.text:'';};
function townChoices(s,once) {       // where they would like to go now, if anywhere, and with whom
  if(s.guest||climate().kind==='storm')return;const m=freeMoney(s),{E,O}=big5(s),wet=['rain','snow'].includes(climate().kind),eve=minuteOfDay()>1040,love=simById(s.partnerId);
  const want={cafe:46+7*quirk(s,'go:cafe')+4*E+(hotDrink(s)?3:0),restaurant:44+7*quirk(s,'go:restaurant')+(has(s,'Foodie')?7:0)+(eve?7:0)+(s.needs.hunger<65?6:-8),town:46+6*quirk(s,'go:town')+5*O+(has(s,'Outdoorsy')?4:0)-(wet?12*(1-rainLove(s)):0)+(climate().temp<2?-5:0)};
  const k=Object.keys(TOWN).filter(k=>placeOpen(k,TOWN[k].mins[0]+15)&&m>=TOWN[k].pay+20&&!shiftOpen(s,TOWN[k].mins[1]+40)).sort((a,b)=>want[b]-want[a])[0];if(!k)return;
  const T=TOWN[k],day=weekdayOf(dayIndex())>4?4:0,date=love&&outsideDays(s)>=3&&wouldCome(love,s,k)?love:null;
  if(date)return once('towntrip','Go out with '+date.name+', just the two of you: '+T.n+(T.pay?' ('+cash$(T.pay)+')':''),want[k]+13+day,()=>{if(!wouldCome(date,s,k))return idleWith(s,'😕',date.name+' can not come now.',5);biography(s).lastDate=dayIndex();goOutTogether(s,k,[s,date]);},1440);
  const pals=everyone().filter(o=>o!==s&&relOf(s,o).f>=22&&wouldCome(o,s,k)).sort((a,b)=>relOf(s,b).f+20*quirk(s,'pal:'+b.name+dayIndex())-relOf(s,a).f-20*quirk(s,'pal:'+a.name+dayIndex())),n=E+.4*quirk(s,'party:'+dayIndex())>.55?3:E>-.45?1:0,go=pals.slice(0,n);
  once('towntrip',(k==='town'?'Go for a walk in town':'Go to '+T.n)+(go.length?' with '+joinNames(go.map(o=>o.name)):' on your own')+(T.pay?' ('+cash$(T.pay)+')':''),want[k]+(go.length?6:3)+day,()=>goOutTogether(s,k,[s,...go.filter(o=>wouldCome(o,s,k))]),1440);
}
const outsideDays=s=>dayIndex()-(biography(s).lastDate??-99);
/* ---- who is where ---- */
function whereIs(s) {
  if(!isHere(s))return s.guest?'at home in '+s.home:'';const o=outNow(s);if(o?.k==='two')return 'At home, behind a closed door · time for two';if(o){const w=outWith(s);return cap(o.place)+(w.length?' with '+joinNames(w.map(x=>x.name)):'')+(o.date?' (a date)':'')+' · back about '+hhmm(o.until%1440);}
  if(s.activity==='work'){const t=shiftToday(s);return 'At work, '+(WORK_DAYS[s.job?.key]?.[0]||'in town')+(t?' · until '+hhmm(t.end):'');}
  return 'At home · '+(ZONES[zoneOf(s)]?.name||'')+' · '+s.label;
}
function drawWhere() {
  if($('whereModal').hidden)return;const row=(s,extra='')=>'<div class="law"><b><span style="color:'+esc(s.color)+'">●</span> '+esc(s.name)+'</b><div class="sim-sub">'+esc(whereIs(s)+extra)+'</div></div>',out=residents().filter(s=>outNow(s)&&outNow(s).k!=='two'||s.activity==='work'),home=residents().filter(s=>!out.includes(s)),vis=sims.filter(s=>s.guest);
  const hours=k=>{const o=TOWN[k].open(weekdayOf(dayIndex()));return TOWN[k].i+' '+cap(TOWN[k].n)+': '+(o?hhmm(o[0])+' to '+hhmm(o[1]):'closed today');};
  setHTML($('whereInfo'),(out.length?'<h3>Out</h3>'+out.map(s=>row(s)).join(''):'')+(home.length?'<h3>At home</h3>'+home.map(s=>row(s)).join(''):'')+(vis.length?'<h3>Visiting</h3>'+vis.map(s=>row(s)).join(''):'')+'<h3>In town today</h3><div class="sim-sub">'+['cafe','restaurant'].map(hours).map(esc).join('<br>')+'<br>🛒 The supermarket: '+(weekdayOf(dayIndex())===6?'09:00 to 13:00':'08:00 to 20:00')+'</div>');
}
/* ---------------- Social life: people come together because somebody wants it ---------------- */
const wantsCompany=s=>.3+.35*big5(s).E+.12*big5(s).A+(70-s.needs.social)/120+(has(s,'Social Butterfly')?.3:0)-(has(s,'Loner')?.4:0)-(s.needs.stress>75?1:s.needs.stress>60?.35:0)-(biography(s).strain||hasMoodlet(s,'sick')?1:0)+.25*quirk(s,'company:'+Math.floor(dayIndex()/3));
const isParty=k=>/party/.test(k),lastOf=re=>Math.max(-99,...householdLife().calendar.filter(e=>re.test(e.kind)).map(e=>Math.floor(e.at/1440)),householdLife().lastParty??-99);
function planGathering() {       // every third day somebody may have an idea; nobody has to
  const h=householdLife(),L=residents().map(s=>({s,v:wantsCompany(s)-(h.lastHost===s.id?.3:0)})).sort((a,b)=>b.v-a.v),w=L[0];if(!w||w.v<.38)return null;
  const s=w.s,{E,A,O}=big5(s),rest=residents().length>4?9:6,v={'dinner together':.22+.4*A+(has(s,'Foodie')?.3:0),'an evening out':.35+.3*O+.2*E-(['storm','rain'].includes(climate().kind)?.4:0),'a games evening':.38+.25*quirk(s,'games')+(has(s,'Gamer')?.4:0),'a house party':dayIndex()-lastOf(/house party/)>=rest?.3+.7*E:-9};
  const kind=Object.keys(v).map(k=>[k,v[k]+.35*Math.random()]).sort((a,b)=>b[1]-a[1])[0][0];h.lastHost=s.id;if(kind==='a house party')h.lastParty=dayIndex();
  const q=laws().set.quiet,late=q?.on?q.from*60-150:20*60;makeCalendar(s,kind,Math.max(60,Math.min(18*60+30*randi(0,2),late)-minuteOfDay()));return kind;
}
function gathering(e,host,people) {       // what it is like: not the same for everybody
  const party=isParty(e.kind),loud=/house party/.test(e.kind);if(people.length<2)return;
  const cost=Math.min(party?4*people.length:2*people.length,Math.max(0,freeMoney(host)-30));if(cost>=2)spend(host,Math.round(cost),'Drinks and snacks for '+e.kind,'food');
  for(const p of people){const {E}=big5(p),n=p.needs;n.fun=clamp(n.fun+(party?9:7)*(1+.4*E),0,100);n.stress=clamp(n.stress+(loud?-3*E+(has(p,'Loner')?6:0):-3),0,100);p.thought={icon:party?'🎈':'🎲',text:loud&&E<-.4?'Nice, but so many people…':party?'What a lovely party!':'One more round!'};for(const q of people)if(q!==p&&!relOf(p,q).met)bumpRel(p,q,3);}
  if(party&&Math.random()<.7)spawnMess(pick(['crumbs','trash']),'living_room',null,host);
  if(loud)for(const o of residents())if(!people.includes(o)&&isHere(o)&&!atWork(o)&&(big5(o).E<-.35||o.needs.energy<30)){o.needs.stress=clamp(o.needs.stress+3,0,100);if(relOf(o,host).f<60)nudge(o,host,-.5);o.thought={icon:'🙉',text:'It is loud down there.'};}
}
function birthday(s) {       // somebody who likes them thinks of it
  const b=biography(s),fans=residents().filter(o=>o!==s&&relOf(o,s).f>=30).sort((a,c)=>(c.id===s.partnerId)-(a.id===s.partnerId)||relOf(c,s).f+20*big5(c).A-relOf(a,s).f-20*big5(a).A);
  for(const o of residents())if(o!==s&&relOf(o,s).f>10&&!asleepNow(o)&&Math.random()<.4+.2*big5(o).A)sendGroup(o,pick(['Happy birthday, ','All the best today, ','Hooray for '])+s.name+'!');
  for(const o of fans.slice(0,2))if(freeMoney(o)>40){spend(o,8,'A small birthday present for '+s.name,'fun');addMoodlet(s,'birthday_gift');nudge(s,o,2);remember(s,o.name+' gave me a small birthday present.',{type:'friends'});}
  const host=fans[0]||(big5(s).E>-.2?s:null);if(!host)return noteLife(s,'I spent my birthday quietly, the way I like it.','home');
  makeCalendar(host,host===s?'a birthday party':'a birthday party for '+s.name,Math.max(60,18*60-minuteOfDay()));
}
/* time with a visitor: the host and whoever likes to join */
const freeWith=(o)=>readyForPlans(o)||couldCome(o,null)&&!wornOut(o)&&!outNow(o);
function companyChoices(s,once) {
  if(s.guest)return;const g=sims.filter(o=>o.guest&&!o.leaving&&(o.visit?.until||0)>world.minutes+35&&(o.visit.host===s.id||relOf(s,o).f>=15)&&freeWith(o)).sort((a,b)=>(b.visit.host===s.id)-(a.visit.host===s.id)||relOf(s,b).f-relOf(s,a).f)[0];if(!g)return;
  const mine=g.visit.host===s.id;once('company'+g.id,(mine?'Sit down with '+g.name+', who came to see you':'Sit down with '+g.name+', who is visiting'),(mine?66:46)+8*big5(s).A+10*big5(s).E+(g.id===s.partnerId?6:0)-(s.needs.energy<25?25:0),()=>keepCompany(s,g),mine?110:240);
}
function keepCompany(s,g) {
  if(!freeWith(g)||g.leaving)return idleWith(s,'🙂',g.name+' is busy now.',4);const more=residents().find(o=>o!==s&&freeWith(o)&&(!relOf(o,g).met||relOf(o,g).f>10)&&big5(o).E+.5*quirk(o,'join:'+dayIndex()+g.name)>.1),L=[s,g,...(more?[more]:[])],mins=Math.round(rand(25,45)),what=pick([['☕','Coffee and stories'],['🍪','Tea and biscuits'],['🗨️','Catching up'],['📷','Looking at old photos']]);
  const base=pick(ZONE_TILES.living_room),near=[...ZONE_TILES.living_room].sort((a,b)=>Math.hypot(a.x-base.x,a.y-base.y)-Math.hypot(b.x-base.x,b.y-base.y)).filter(c=>!sims.some(o=>!L.includes(o)&&currentTile(o).x===c.x&&currentTile(o).y===c.y));
  for(const [i,p] of L.entries()){if(p.state==='using'&&p.activity)interrupt(p);releaseClaims(p);const wait=()=>{idleWith(p,what[0],what[1],mins);p.label=what[1]+' with '+joinNames(L.filter(o=>o!==p).map(o=>o.name));};p.label='Joining '+(p===s?g:s).name;const c=near[i];if(!c||!walkTo(p,c.x,c.y,wait))wait();}
  for(const p of L){biography(p).company={until:world.minutes+mins+5,with:L.filter(o=>o!==p).map(o=>o.id)};p.needs.social=clamp(p.needs.social+9,0,100);p.needs.fun=clamp(p.needs.fun+4,0,100);for(const q of L)if(q!==p){if(!relOf(p,q).met)bumpRel(p,q,4);else nudge(p,q,1.2);}if(!p.guest)remember(p,what[1]+' with '+joinNames(L.filter(o=>o!==p).map(o=>o.name))+'.',{type:'friends'});}
  addLog('event',what[0]+' '+joinNames(L.filter(p=>!p.guest).map(p=>p.name))+(more?' sit':' sits')+' down with '+g.name+': '+lowFirst(what[1])+'.',s);
}
function socialTick(dt) {       // time really spent with visitors, for the Daybook
  if(!(dt>0)||world.away)return;const G=sims.filter(o=>o.guest);if(!G.length)return;for(const s of residents()){const c=biography(s).company;if(c&&c.until>world.minutes&&c.with.some(id=>G.some(g=>g.id===id))||s.conv&&[s.conv.a,s.conv.b].some(o=>o?.guest))biography(s).visitMinutes+=dt;}
}
/* ---------------- Health and hard times: a real cause, real help, and a way back ---------------- */
// kind: illness (in bed, may be passed on), injury, burnout, grief, low (a heavy time)
const AILMENTS={
  cold:{n:'a cold',kind:'illness',days:3,passes:.09,say:'My nose runs and my head is full of wool.'},
  flu:{n:'the flu',kind:'illness',days:5,passes:.12,say:'I have a fever, and everything hurts.'},
  stomach:{n:'an upset stomach',kind:'illness',days:2,say:'I can only drink tea today.'},
  migraine:{n:'a bad headache',kind:'illness',days:1,say:'I need a dark and quiet room.'},
  ankle:{n:'a sprained ankle',kind:'injury',days:5,say:'I can walk, but slowly.'},
  back:{n:'a painful back',kind:'injury',days:4,say:'I can not lift anything at the moment.'}
};
const STRAIN_WORD={illness:'an illness',burnout:'being completely worn out',grief:'a loss',low:'a heavy time',injury:'an injury'};
const strainWord=x=>!x?'':x.what&&AILMENTS[x.what]?AILMENTS[x.what].n:STRAIN_WORD[x.kind]||x.kind;
const illNow=o=>['cold','flu'].includes(biography(o).strain?.what);
function fallIll(s,what,cause) {
  const b=biography(s),a=AILMENTS[what];if(b.strain)return false;b.strain={kind:a.kind,what,days:a.days,cause,from:dayIndex()};b.lastIll=dayIndex();if(a.kind==='illness')addMoodlet(s,'sick',a.days*1440-300);else addMoodlet(s,'sore',a.days*1440-300);
  noteLife(s,'I have '+a.n+', '+cause+'. '+a.say,'health');return true;
}
function heavyTime(s,cause) {const b=biography(s);if(b.strain)return false;b.strain={kind:'low',days:7,cause,from:dayIndex()};b.lastLow=dayIndex();noteLife(s,'It is a heavy time for me at the moment, '+cause+'.','health');return true;}
function healthDay(s) {
  const b=biography(s),x=b.strain,n=s.needs,day=dayIndex();
  if(x){x.days--;if(x.days<=0){const w=strainWord(x);b.strain=null;if(x.what)removeMoodlet(s,'sick');addMoodlet(s,'better_again');n.stress=clamp(n.stress-6,0,100);noteLife(s,(x.kind==='low'?'It feels lighter again':'I am feeling better after '+w)+(x.help?.length?'. It helped that '+joinNames([...new Set(x.help)].slice(0,3))+(new Set(x.help).size>1?' were':' was')+' there for me':'')+'.','health');for(const h of new Set(x.help||[])){const o=everyone().find(o=>o.name===h);if(o){nudge(s,o,2);tie(s,o,'cared','helped each other through a hard time',10);}}}}
  b.fatigueDays=n.stress>=65?b.fatigueDays+1:0;b.lowDays=(n.mood<40||n.social<18)?(b.lowDays||0)+1:Math.max(0,(b.lowDays||0)-1);
  if(b.strain){const k=b.strain.kind;n.energy=clamp(n.energy-(k==='injury'?2:5),0,100);n.stress=clamp(n.stress+(k==='injury'?2:4),0,100);return;}
  if(b.fatigueDays>=2){b.strain={kind:'burnout',days:4,cause:'after too many hard days',from:day};return noteLife(s,'I am completely worn out, after too many hard days. I have to slow down.','health');}
  if(hasMoodlet(s,'sick')){b.strain={kind:'illness',days:3,cause:'my body needed a break',from:day,...(hasMoodlet(s,'food_poisoning')?{what:'stomach',days:2,cause:'after a meal that was not good any more'}:{})};b.lastIll=day;return;}
  if(world.away||s.guest)return;
  if(day-(b.lastLow??-99)>=28&&day-(b.lastIll??-99)>=3){if(b.lowDays>=4)return void heavyTime(s,n.social<25?'because I feel alone':'because nothing went well for days');if(hasMoodlet(s,'heartbroken')&&Math.random()<.3+.25*big5(s).N)return void heavyTime(s,'after the break-up');}
  if(day-(b.lastIll??-99)<12||residents().filter(o=>biography(o).strain).length>=Math.max(1,Math.floor(residents().length/3)))return;
  const weak=clamp((90-n.health)/60,.3,1.4),c=climate(),src=residents().find(o=>o!==s&&illNow(o)&&isHere(o)),wet=day-(b.wetDay??-9)<=1,r=Math.random();
  if(src&&r<AILMENTS[biography(src).strain.what].passes*weak)return void fallIll(s,biography(src).strain.what,'caught from '+src.name);
  const q=Math.random();if(q<(wet?.05:c.season==='winter'?.012:.005)*weak)return void fallIll(s,'cold',wet?'after I was out in the wet':c.season==='winter'?'as so many people in winter':'I do not know from where');
  if(c.season==='winter'&&Math.random()<.004*weak)return void fallIll(s,'flu','it goes around at the moment');
  if(world.minutes-(s.lastExercise??-1e9)<1440&&Math.random()<(n.energy<40?.02:.006))return void fallIll(s,quirk(s,'hurt:'+day)>0?'ankle':'back','from the training yesterday');
  if(n.stress>50&&Math.random()<.03)return void fallIll(s,'migraine','after a lot of stress');
}
const helped=(s,o,d)=>{const x=biography(s).strain;if(!x)return;x.days-=d;if(o&&!(x.help||=[]).includes(o.name))x.help.push(o.name);};
function healthChoices(s,once,targets) {
  if(s.guest)return;const b=biography(s),x=b.strain,m=minuteOfDay(),open=weekdayOf(dayIndex())<5&&m>510&&m<1000;
  if(x&&open&&!x.seen&&dayIndex()-(x.from??dayIndex())>=1&&['illness','injury'].includes(x.kind))once('doctor','See the doctor about '+strainWord(x)+' ('+cash$(12)+')',64+8*big5(s).C+6*big5(s).N,()=>{x.seen=true;spend(s,Math.min(12,wealth(s)),'The doctor','home');helped(s,null,1);noteLife(s,'I saw the doctor about '+strainWord(x)+'. Rest, tea, and patience.','health');startOuting([s],'an appointment',45);},1440);
  if(x&&open&&['burnout','grief','low'].includes(x.kind)&&dayIndex()-(x.from??dayIndex())>=1)once('counsellor','Talk to a counsellor about '+strainWord(x)+(freeMoney(s)>30?' ('+cash$(18)+')':' (free this time)'),58+8*big5(s).O+4*big5(s).A,()=>{if(freeMoney(s)>30)spend(s,18,'The counsellor','home');b.counsel=(b.counsel||0)+1;helped(s,null,2);s.needs.stress=clamp(s.needs.stress-10,0,100);remember(s,'I talked to a counsellor. It is good to say things out loud.',{type:'health'});addLog('secret','🌿 '+s.name+' talked to a counsellor.',s);if(typeof keepSecret==='function')keepSecret(s,'counsel');startOuting([s],'an appointment',60);},2*1440);
  if(x?.kind==='low'&&!isWet(climate())&&m>540&&m<1140)once('lightwalk','Go outside for a while, for the light and the air',56,()=>{helped(s,null,.5);s.needs.stress=clamp(s.needs.stress-5,0,100);remember(s,'I went outside for a while. It helped a little.',{type:'health'});goToZone(s,'park');},1440);
  const o=residents().find(o=>o!==s&&biography(o).strain&&isHere(o)&&!atWork(o)&&biography(o).strain.care!==dayIndex()&&relOf(s,o).f>5&&!biography(s).strain&&!o.conv);
  if(o){const y=biography(o).strain,ill=y.kind==='illness';once('care',(ill?'Bring '+o.name+' some soup and tea':y.kind==='injury'?'Give '+o.name+' a hand, because of '+strainWord(y):'Sit with '+o.name+' for a while, without many words'),52+13*big5(s).A+relOf(s,o).f/8+(s.partnerId===o.id?12:0),()=>careFor(s,o),1440);}
}
function careFor(s,o) {
  const y=biography(o).strain;if(!y||y.care===dayIndex())return idleWith(s,'🙂',o.name+' is looked after already.',4);y.care=dayIndex();helped(o,s,.7);const ill=y.kind==='illness';
  addMoodlet(o,'cared_for');o.needs.stress=clamp(o.needs.stress-7,0,100);if(ill)o.needs.hunger=clamp(o.needs.hunger+12,0,100);nudge(o,s,2.5);nudge(s,o,1);remember(o,s.name+(ill?' brought me soup and tea.':y.kind==='injury'?' gave me a hand.':' sat with me for a while. That was good.'),{type:'health'});
  addLog('event','🍵 '+s.name+(ill?' brought '+o.name+' soup and tea.':y.kind==='injury'?' gave '+o.name+' a hand.':' sat with '+o.name+' for a while.'),s);const c=currentTile(o);const act=()=>{idleWith(s,'🍵','Looking after '+o.name,20);s.label='Looking after '+o.name;};if(!walkTo(s,c.x,c.y,act))act();
}
const healthFact=s=>{const x=biography(s).strain;return x?'You have '+strainWord(x)+(x.cause?', '+x.cause:'')+(x.kind==='low'?'. It gets lighter with time and with people':'')+'.':'';};
const healthLine=s=>{const x=biography(s).strain;return x?cap(strainWord(x))+(x.cause?' · '+x.cause:'')+' · about '+Math.max(1,Math.ceil(x.days))+(Math.ceil(x.days)>1?' days':' day')+' more'+(x.help?.length?' · helped by '+joinNames(x.help):''):hasMoodlet(s,'sick')?'ill':'well';};
/* ---------------- Getting older: slower, more rest, a pension if they want it, help from the others. Nobody dies ---------------- */
const RETIRE_AT=60,HELP_AT=70,ASK_AGAIN=14;       // years, years, days between two thoughts about work
const ageOf=s=>s?.biography?.age??30;
const oldness=s=>s.isPet||s.isKid?0:clamp((ageOf(s)-57)/25,0,1);       // 0 up to 57, a half at about 70, all of it at 82; it never gets heavier than that
const ageSlow=s=>1-.32*oldness(s);
const ageTire=s=>1+.3*oldness(s);
const ageFit=s=>100-42*oldness(s);       // how strong somebody can still get
const AGE_SPORT={sport:-.5,tennis:-.45,basketball:-.8,jog:-.4,garden:.25,reading:.2};
const agePull=(s,k)=>(AGE_SPORT[k]||0)*oldness(s);
const retired=s=>s.job?.key==='retired';
const usesStick=s=>ageOf(s)>=74+Math.round(4*quirk(s,'stick'));
// Hair turns grey bit by bit, for some sooner; fresh colour from the hairdresser covers it for a while.
const greyness=s=>s.isPet||s.isKid||!s.biography?0:clamp((ageOf(s)-52-6*quirk(s,'grey'))/20,0,1)*clamp((dayIndex()-(s.biography.dyed??-99)-10)/18,0,1);
const shownBody=s=>{const b=bodyOf(s),g=Math.round(greyness(s)*8)/8;return g?{...b,hair:mix(b.hair,'#d6d5da',g*.9)}:b;};
const ageWord=s=>{const a=ageOf(s);return a<RETIRE_AT?'':[retired(s)?'retired':'',oldness(s)>.45?'needs more rest and walks slowly':'a little slower than before',usesStick(s)?'walks with a stick':''].filter(Boolean).join(' · ');};
const ageFact=s=>{const a=ageOf(s);if(s.guest||a<RETIRE_AT)return '';return (oldness(s)>.45?'You get tired much sooner than before and walk slowly':'You get tired a little sooner than before')+(retired(s)?'. You are retired and live on a pension of '+cash$(JOBS.retired.grant)+' a day.':'.');};
const pensionTalk=new Set(['retire','stay','think']);
function wantsPension(s) {       // the built-in brain: their own nature, their body, their job and their money
  const B=big5(s),pay=s.job?JOBS[s.job.key].pay*JOBS[s.job.key].hrs*JOBS[s.job.key].days.length/7:0;
  return 1.7*oldness(s)+(s.needs.stress-35)/80+.35*quirk(s,'pension')-.3*B.C+(has(s,'Lazy')?.35:0)-(has(s,'Workaholic')?.6:0)+clamp((wealth(s)-700)/2500,-.35,.45)-(pay>JOBS.retired.grant*2?.2:0)+(s.job?0:.45);
}
function retire(s,why,by) {
  if(s.guest||retired(s)||ageOf(s)<RETIRE_AT)return;const was=s.job?JOBS[s.job.key].name.toLowerCase():'';
  if(s.job)s.lastJob=s.job.key;s.job=newJob('retired');const b=biography(s);b.workCase=null;b.retiredAt=dayIndex();s.needs.stress=clamp(s.needs.stress-10,0,100);
  addLog('event','🌅 '+s.name+(was?' has worked long enough as '+was+' and retires.':' takes a pension from now on.')+(why?' “'+why+'”':''),s);
  remember(s,was?'I retired from my work as '+was+'.':'I get a pension now.',{type:'work',big:true,...(by||{})});noteLife(s,(was?'I retired from my work as '+was+'. ':'I get a pension now. ')+(why||'It was my own decision.'),'work');
  groupNews(s,was?'I have retired. No more work as '+was+' for me.':'I get a pension now.','pension');renderChips();
}
function thinkOfRetiring(s) {
  const b=biography(s),day=dayIndex();if(s.guest||world.away||retired(s)||ageOf(s)<RETIRE_AT||s.job?.key==='student'||onShift(s)||day-(b.retireAsk??-99)<ASK_AGAIN)return;
  b.retireAsk=day;const j=s.job&&JOBS[s.job.key],money='The pension is '+cash$(JOBS.retired.grant)+' a day. You have '+cash$(wealth(s))+'.';
  ponder('retire:'+s.id,s,()=>({icon:'🌅',title:'Work, or a pension',about:'You are '+ageOf(s)+' years old and may stop working if you want to; nobody asks you to. '+(j?'You work as '+j.name.toLowerCase()+' for '+cash$(j.pay)+' an hour. ':'You have no job at the moment. ')+money+' '+ageFact(s)+' What do you want?',
    options:j?[['retire','Retire now and live on the pension'],['stay','Go on working, because you want to'],['think','Work a little longer and think about it again later']]:[['retire','Take the pension'],['stay','Look for a job again']]}),
    ()=>{const w=wantsPension(s)+signed(rand(-.25,.25));return w>.45?['retire','I have done my part.']:w>.2&&j?['think','Not yet. Maybe later this year.']:['stay',j?'I still like to work.':'I am not done yet.'];},
    (choice,why,by)=>{if(!pensionTalk.has(choice)||retired(s))return;if(choice==='retire')return retire(s,why,by);
      if(choice==='stay')b.retireAsk=day+ASK_AGAIN;remember(s,(j?'I thought about retiring and decided to go on working.':'I thought about a pension and would rather look for a job.')+(why?' '+why:''),{type:'work',...(by||{})});});
}
function ageBirthday(s) {
  const a=ageOf(s),b=biography(s);for(const c of b.contacts)if(c.age)c.age++;
  if(a===RETIRE_AT)noteLife(s,'Sixty. The stairs are the same, but I take my time now.','home');if(a===HELP_AT)noteLife(s,'Seventy. I let the others carry the heavy bags.','home');
}
function ageDay(s) {if(oldness(s)){s.fitness=Math.min(s.fitness,ageFit(s));}thinkOfRetiring(s);}
function ageChoices(s,once) {
  if(s.guest)return;const m=minuteOfDay(),old=oldness(s),B=big5(s);
  if(old>0&&m>=750&&m<1110&&s.needs.energy<82)once('agerest','Sit down and rest for half an hour',34+34*old+(80-s.needs.energy)/3,()=>{
    const done=()=>{idleWith(s,'🍃','Resting for a while',30);s.label='Resting for a while';s.needs.energy=clamp(s.needs.energy+5+5*old,0,100);s.needs.stress=clamp(s.needs.stress-3,0,100);};done();},1440);
  if(old>.45)return;       // from here on others help them
  const o=residents().filter(o=>o!==s&&ageOf(o)>=HELP_AT&&isHere(o)&&!asleepNow(o)&&!atWork(o)&&!o.conv&&biography(o).handAt!==dayIndex()&&relOf(s,o).f>-5).sort((a,c)=>relOf(s,c).f-relOf(s,a).f)[0];
  if(o&&m>=510&&m<1260)once('agehelp','Ask '+o.name+' if there is something to carry or to fetch',38+14*B.A+relOf(s,o).f/7+10*oldness(o)+(biography(s).kin.includes(o.id)?8:0),()=>helpOld(s,o),1440);
}
const HAND=['carried the washing for {o}','fetched the shopping bags for {o}','changed the high light bulb for {o}','brought {o} a cushion and a cup of tea','read the small print of a letter to {o}'];
function helpOld(s,o) {
  const act=()=>{const b=biography(o);if(b.handAt===dayIndex()||!isHere(o)||asleepNow(o))return idleWith(s,'🙂',o.name+' is fine for now.',4);b.handAt=dayIndex();
    const t=pick(HAND),say=t.replace('{o}',o.name),me=t.replace('{o}','me');o.needs.energy=clamp(o.needs.energy+6,0,100);o.needs.stress=clamp(o.needs.stress-5,0,100);nudge(o,s,2);nudge(s,o,1);
    remember(o,s.name+' '+me+'.',{type:'home'});remember(s,'I '+say+'.',{type:'home'});addLog('event','🤲 '+s.name+' '+say+'.',s);idleWith(s,'🤲','Giving '+o.name+' a hand',15);s.label='Giving '+o.name+' a hand';};
  const c=currentTile(o);if(!walkTo(s,c.x,c.y,act))act();
}
/* ---------------- Secrets: only things that truly happened, and only known by who was told or found out ---------------- */
// re: words by which somebody gives it away in a talk. find: how easily a housemate notices it, per day.
const SECRETS={
  crush:{i:'💘',own:x=>'I have feelings for '+x+'.',of:(n,x)=>n+' has feelings for '+x+'.',re:/feelings for|in love|crush|fallen for|falling for/i,name:true,find:.03,notice:'the way they look at each other says enough',shy:.8},
  broke:{i:'🫢',own:x=>'I was the one who broke '+x+', and I said nothing.',of:(n,x)=>n+' was the one who broke '+x+', and said nothing.',re:/\bI (was the one who )?broke\b|it was me|my fault/i,find:.05,notice:'there were traces',shy:.5,heavy:2},
  leaving:{i:'🧳',own:()=>'I think about moving out, and I have told nobody.',of:n=>n+' thinks about moving out.',re:/mov(e|ing) out|leav(e|ing) (the|this) house|new place/i,find:.04,notice:'there was a page with flats open on the computer',shy:.5,heavy:1},
  debt:{i:'💸',own:()=>'I owe more money than I can pay back now.',of:n=>n+' owes more money than '+n+' can pay back now.',re:/\bdebts?\b|I owe|can(no|')t pay/i,find:.03,notice:'there was a letter from the bank on the table',shy:.7,heavy:2},
  dislike:{i:'😶',own:x=>'I find it hard to live with '+x+'.',of:(n,x)=>n+' finds it hard to live with '+x+'.',re:/can(no|')t stand|hard to live with|don't like/i,name:true,find:.02,notice:'it shows, every time they are in one room',shy:.4},
  counsel:{i:'🌿',own:()=>'I talk to a counsellor.',of:n=>n+' talks to a counsellor.',re:/counsell?or|therap/i,find:0,shy:.6,safe:true}
};
const secrets=()=>householdLife().secrets||=[];
const secretsOf=s=>secrets().filter(x=>x.by===s.id);
const knowsSecret=(o,x)=>x.by===o.id||x.knows.includes(o.id);
const toldOf=s=>secrets().filter(x=>x.by!==s.id&&x.knows.includes(s.id));
const aboutName=x=>x.about==null?x.what||'':simById(x.about)?.name||x.what||'somebody';
const secretOwn=x=>SECRETS[x.k].own(aboutName(x)),secretOther=x=>SECRETS[x.k].of(simById(x.by)?.name||'somebody',aboutName(x));
const quietLog=(s,t)=>addLog('secret','🤫 '+t,s);       // for the one who watches; never among the events the residents hear about
function keepSecret(s,k,about=null,what='') {
  if(s.guest||secretsOf(s).some(x=>x.k===k&&x.about===(about?.id??null))||secretsOf(s).length>=3)return null;
  const x={id:(householdLife().secretNo=(householdLife().secretNo||0)+1),by:s.id,k,about:about?.id??null,what:about?.name||what,at:Math.floor(world.minutes),knows:[]};secrets().push(x);quietLog(s,s.name+' has a secret: '+secretOwn(x));return x;
}
// Is it still true? A secret that is over is no longer kept, and nobody is told about it.
function stillTrue(x) {
  const s=simById(x.by),o=x.about==null?null:simById(x.about);if(!s||s.guest||x.about!=null&&!o)return false;
  switch(x.k){case 'crush':return grown(s)&&grown(o)&&relOf(s,o).r>=25&&s.partnerId!==o.id;case 'leaving':return !!s.going;case 'debt':return s.money.debt>=60;case 'dislike':return relOf(s,o).f<=-15;case 'broke':return world.minutes-x.at<30*1440;case 'counsel':return world.minutes-x.at<56*1440;}return true;
}
function secretDay() {
  const h=householdLife();h.secrets=secrets().filter(x=>SECRETS[x.k]&&stillTrue(x)&&residents().some(o=>!knowsSecret(o,x)));for(const x of h.secrets)x.knows=x.knows.filter(id=>simById(id));
  for(const s of residents()) {
    const o=residents().filter(o=>o!==s&&o.id!==s.partnerId&&grown(o)&&grown(s)&&relOf(s,o).r>=35&&!biography(s).exes.includes(o.id)).sort((a,b)=>relOf(s,b).r-relOf(s,a).r)[0];if(o)keepSecret(s,'crush',o);
    if(s.going&&!Object.keys(s.going.said||{}).length)keepSecret(s,'leaving');if(s.money.debt>=150)keepSecret(s,'debt');
    const w=residents().filter(o=>o!==s&&relOf(s,o).f<=-30).sort((a,b)=>relOf(s,a).f-relOf(s,b).f)[0];if(w)keepSecret(s,'dislike',w);
  }
  if(world.away)return;
  for(const x of [...h.secrets]) {
    const s=simById(x.by),S=SECRETS[x.k];if(S.heavy&&!x.knows.length)s.needs.stress=clamp(s.needs.stress+S.heavy,0,100);
    const near=residents().filter(o=>!knowsSecret(o,x)&&isHere(o)).find(o=>Math.random()<S.find*(1+.5*big5(o).O+(s.partnerId===o.id?1:0)));if(near)findOut(near,x);
  }
}
function hearOf(o,x,how) {if(knowsSecret(o,x))return false;x.knows.push(o.id);(x.how||={})[o.id]=how;return true;}
function findOut(o,x) {
  if(!hearOf(o,x,'found out'))return;const s=simById(x.by);remember(o,'I found out: '+secretOther(x)+' '+cap(SECRETS[x.k].notice)+'.',{type:'feeling'});quietLog(o,o.name+' found out: '+secretOther(x));
  if(x.k==='broke')think(o,s,{trust:-5});if(x.k==='dislike'&&x.about===o.id){think(o,s,{trust:-6});feel(o,'hurt',s,'{o} finds it hard to live with me',.5,'secret');}
}
function confide(s,o,x) {
  if(!hearOf(o,x,'told'))return idleWith(s,'🙂',o.name+' knows it already.',4);sendText(s,o,'Between us: '+secretOwn(x));think(s,o,{trust:3});think(o,s,{trust:3});nudge(s,o,2);nudge(o,s,2);s.needs.stress=clamp(s.needs.stress-7,0,100);
  remember(s,'I told '+o.name+' in confidence: '+secretOwn(x),{type:'feeling'});remember(o,s.name+' told me in confidence: '+secretOther(x),{type:'feeling'});quietLog(s,s.name+' told '+o.name+' in confidence: '+secretOwn(x));idleWith(s,'🤫','Writing to '+o.name,5);
}
function ownUp(s,x) {
  for(const o of residents())if(o!==s)hearOf(o,x,'told');const w=secretOwn(x).replace(', and I said nothing','');s.needs.stress=clamp(s.needs.stress-12,0,100);for(const o of residents())if(o!==s){think(o,s,{trust:3});remember(o,s.name+' told us: '+w,{type:'home'});}
  noteLife(s,'I told the others: '+w,'home');sendGroup(s,w);idleWith(s,'😌','Said it at last',6);
}
function letSlip(s,o,x) {
  const own=simById(x.by);if(!own||!hearOf(o,x,'from '+s.name))return;remember(s,'I told '+o.name+' something that was not mine to tell.',{type:'feeling'});remember(o,s.name+' told me: '+secretOther(x),{type:'feeling'});quietLog(s,s.name+' let it slip to '+o.name+': '+secretOther(x));idleWith(s,'🤭','Talking to '+o.name,5);
  if(relOf(o,own).f>=30&&Math.random()<.5)betrayed(own,s,x);
}
function betrayed(own,s,x) {think(own,s,{trust:-15});feel(own,'hurt',s,'{o} told somebody what I said in confidence',.8,'secret');remember(own,'I heard that '+s.name+' told somebody what I had said in confidence.',{type:'feeling'});quietLog(own,own.name+' heard that '+s.name+' did not keep it private.');}
// What is said aloud is told: whoever hears it knows it from then on.
function heardSecret(s,o,text) {
  if(!s||!o||s.isPet||o.isPet||!householdLife().secrets?.length)return;const t=String(text||'');
  for(const x of secrets())if(knowsSecret(s,x)&&!knowsSecret(o,x)&&SECRETS[x.k].re.test(t)&&(!SECRETS[x.k].name||t.includes(aboutName(x))||x.about===o.id&&/\byou\b/i.test(t))) {
    const own=simById(x.by);if(own!==s&&!t.includes(own?.name))continue;hearOf(o,x,own===s?'told':'from '+s.name);quietLog(s,s.name+' told '+o.name+': '+(own===s?secretOwn(x):secretOther(x)));if(own&&own!==s&&relOf(o,own).f>=30&&Math.random()<.5)betrayed(own,s,x);
  }
}
function secretChoices(s,once,targets) {
  if(s.guest)return;const B=big5(s),mine=secretsOf(s);
  for(const x of mine){const o=targets.find(o=>!knowsSecret(o,x)&&o.id!==x.about&&relOf(s,o).f>=30&&opinionOf(s,o).trust>=5);if(o&&x.knows.length<2){once('confide','Tell '+o.name+' in confidence: '+lowFirst(secretOwn(x)).replace(/^i\b/,'I'),52+6*B.E+6*B.N+4*SECRETS[x.k].shy*quirk(s,'tell:'+x.id),()=>confide(s,o,x),3*1440);break;}}
  const x=mine.find(x=>['broke','debt'].includes(x.k)&&residents().some(o=>!knowsSecret(o,x)));if(x&&world.minutes-x.at>720)once('ownup','Tell the others honestly: '+lowFirst(secretOwn(x)).replace(/^i\b/,'I'),46+12*B.C+6*B.A,()=>ownUp(s,x),2*1440);
  for(const x of toldOf(s)){const own=simById(x.by),S=SECRETS[x.k];if(S.safe||!own||!own.name)continue;const cross=relOf(s,own).f<0||feelingsAbout(s,own,'angry','hurt').length;if(!(B.A<-.15||cross||B.E>.4&&B.C<0))continue;
    const o=targets.find(o=>!knowsSecret(o,x)&&o!==own);if(o){once('disclose','Tell '+o.name+' what you know about '+own.name+', although it is private',34+(cross?10:0)-12*B.A,()=>letSlip(s,o,x),4*1440);break;}}
}
const secretFact=s=>{const own=secretsOf(s)[0],t=toldOf(s).at(-1);return [own?'Private, '+(own.knows.length?'known only to '+joinNames(own.knows.map(id=>simById(id)?.name).filter(Boolean)):'nobody knows it')+': '+secretOwn(own):'',t?'Private, the others may not know it: '+secretOther(t):''].filter(Boolean).join(' ');};
const secretLines=s=>[...secretsOf(s).map(x=>SECRETS[x.k].i+' '+secretOwn(x).replace(/\.$/,'')+' · '+(x.knows.length?'known to '+joinNames(x.knows.map(id=>(simById(id)?.name||'somebody')+(x.how?.[id]==='found out'?' (found out)':x.how?.[id]?.startsWith('from')?' ('+x.how[id]+')':''))):'nobody knows')),...toldOf(s).map(x=>'👂 Knows: '+secretOther(x))];
/* ---------------- Two people: what they went through together, and what they want from each other ---------------- */
const tieKey=(a,b)=>Math.min(a.id,b.id)+'-'+Math.max(a.id,b.id),tiesOf=(a,b)=>householdLife().ties?.[tieKey(a,b)]||[];
function tie(a,b,k,text,every=0) {       // one line of their story; every: not again within so many days (0 = only once)
  if(!a||!b||a===b)return;const T=householdLife().ties||={},l=T[tieKey(a,b)]||=[],last=l.findLast(x=>x.k===k);if(last&&(!every||dayIndex()-last.d<every))return;
  l.push({d:dayIndex(),k,x:text});if(l.length>14)l.splice(l.findIndex(x=>!['couple','married','apart'].includes(x.k)),1);
}
const livesWith=(a,b)=>!a.guest&&!b.guest||!!a.guest&&!!b.guest&&a.home===b.home;
const sameRoom=(a,b)=>{const p=placeOf(a),q=placeOf(b);return !!p&&!!q&&p.o.zone===q.o.zone;};
function tieKind(a,b) {
  const r=relOf(a,b),A=biography(a);if(a.partnerId===b.id){const d=dayIndex()-(a.since??dayIndex());return (A.married===b.id?'married':d<4?'freshly in love':'a couple')+(livesWith(a,b)?sameRoom(a,b)?', sharing a room':', living together':', living apart')+(Math.min(r.r,relOf(b,a).r)<36?', and it is not easy at the moment':'');}
  if(relatives(a,b))return 'family';if(A.exes.includes(b.id))return r.f>=35?'once a couple, now good friends':r.f>=0?'once a couple':'once a couple, and it still hurts';
  const st=relStatus(a,b);if(st==='Best Friend')return 'best friends';const l=tiesOf(a,b);if(l.some(x=>x.k==='best')&&r.f<45)return 'once best friends, grown apart';return lowFirst(st);
}
const tieLines=(s,n=5)=>everyone().filter(o=>o!==s&&(relOf(s,o).met||relOf(s,o).talks||s.partnerId===o.id||tiesOf(s,o).length)).map(o=>({o,l:tiesOf(s,o),w:(s.partnerId===o.id?200:0)+Math.abs(relOf(s,o).f)+6*tiesOf(s,o).length})).sort((a,b)=>b.w-a.w).slice(0,n).map(({o,l})=>o.name+' · '+tieKind(s,o)+(l.length?' · '+l.slice(-3).map(x=>x.x+' (day '+(x.d+1)+')').join(', '):''));
const tieFact=s=>{const l=everyone().filter(o=>o!==s&&(s.partnerId===o.id||tiesOf(s,o).length)).sort((a,b)=>(b.id===s.partnerId)-(a.id===s.partnerId)||tiesOf(s,b).length-tiesOf(s,a).length).slice(0,2).map(o=>{const t=tiesOf(s,o).at(-1);return o.name+' and you: '+tieKind(s,o)+(t?', '+t.x+(dayIndex()-t.d<1?' today':' '+many(dayIndex()-t.d,'day')+' ago'):'');});return l.length?l.join('; ')+'.':'';};
/* questions between two adults: the other one is free to say no */
const newWords=()=>settings.mockAI||(hostsInfo.api||0)>=24;       // an older server does not know these questions yet
const askedLately=(a,b,k,days)=>dayIndex()-(biography(a).asked?.[k+b.id]??-99)<days;
const grown=s=>(biography(s).age||0)>=18;
function tieProposal(a,b,kind) {
  if(!newWords()||!grown(a)||!grown(b)||askedLately(a,b,kind,kind==='couple'?14:5))return false;const couple=a.partnerId===b.id&&b.partnerId===a.id,x=relOf(a,b),y=relOf(b,a);
  if(kind==='couple')return !a.partnerId&&!b.partnerId&&!isRecentEx(a,b)&&hasSpark(a,b)&&x.r>=32&&x.f>=35&&y.r>=15;
  if(kind==='shareroom')return couple&&!a.guest&&!b.guest&&dayIndex()-(a.since??dayIndex())>=3&&!!placeOf(a)&&!!placeOf(b)&&!sameRoom(a,b)&&!!roomSwap(a,b);
  if(kind==='rescue')return couple&&(Math.min(x.f,y.f)<30||Math.min(x.r,y.r)<34);
  return false;
}
function roomSwap(a,b) {       // who moves where, and who in the other room is willing to change
  for(const [stay,go] of [[a,b],[b,a]]){const p=placeOf(stay),q=placeOf(go),spots=beds().filter(o=>o.zone===p.o.zone).flatMap(o=>[...o.spots.keys()].map(i=>o.id+':'+i)).filter(k=>k!==stay.bunk);
    const free=spots.find(k=>!residents().some(o=>o.bunk===k));if(free)return {go,to:free};
    for(const k of spots){const m=residents().find(o=>o.bunk===k&&o!==a&&o!==b);if(!m)continue;const mate=residents().find(o=>o!==go&&o!==m&&placeOf(o)?.o.zone===q.o.zone);if(m.partnerId!=null&&sameRoom(m,simById(m.partnerId)||m)&&m.partnerId!==go.id)continue;if(big5(m).A*20+relOf(m,go).f/2+relOf(m,stay).f/2-(mate&&relOf(m,mate).f<-10?40:0)>5)return {go,to:k,other:m,back:go.bunk};}
  }return null;
}
function tieAnswer(a,b,kind,yes) {
  (biography(a).asked||={})[kind+b.id]=dayIndex();
  if(kind==='couple'){if(yes){a.partnerId=b.id;b.partnerId=a.id;a.since=b.since=dayIndex();for(const [p,q] of [[a,b],[b,a]]){relOf(p,q).r=Math.max(50,relOf(p,q).r);addMoodlet(p,'in_love');remember(p,q.name+' and I are a couple now.');}tie(a,b,'couple','became a couple',1);return {text:'💞 '+a.name+' and '+b.name+' are now a couple!'};}
    addMoodlet(a,'rejected');relOf(a,b).r=Math.max(0,relOf(a,b).r-14);tie(a,b,'no',a.name+' spoke about love, '+b.name+' wanted to stay friends');remember(a,'I told '+b.name+' how I feel. '+b.name+' would like to stay friends.',{type:'love'});remember(b,a.name+' told me about having feelings for me. I would like to stay friends.',{type:'love'});return {text:'💔 '+b.name+' would like to stay friends with '+a.name+'.'};}
  if(kind==='rescue'){if(yes){for(const [p,q] of [[a,b],[b,a]]){relOf(p,q).r=clamp(relOf(p,q).r+10,-100,100);relOf(p,q).f=clamp(relOf(p,q).f+6,-100,100);p.needs.stress=clamp(p.needs.stress-4,0,100);remember(p,q.name+' and I talked about us. We want to try again, with more time for each other.',{type:'love'});}tie(a,b,'rescue','talked about the two of them, and stayed',4);return {text:'🫶 '+a.name+' and '+b.name+' want to give each other more time.'};}
    if(Math.min(relOf(a,b).r,relOf(b,a).r)<30){breakUp(a,b,': they talked, and saw that it is over');return {text:'💔 '+a.name+' and '+b.name+' go separate ways.'};}return {text:'⏳ '+b.name+' needs time to think about the two of them.'};}
  if(!yes)return {text:b.name+' likes the own room as it is.'};const w=roomSwap(a,b);if(!w)return {text:'There is no way to change the rooms at the moment.'};
  if(w.other){w.other.bunk=w.back;remember(w.other,'I changed rooms, so that '+a.name+' and '+b.name+' can share one.',{type:'home'});}w.go.bunk=w.to;for(const s of [w.go,w.other])if(s)s.beds={[String(s.bunk).split(':')[0]]:3};tie(a,b,'room','moved into one room',1);
  for(const [p,q] of [[a,b],[b,a]]){addMoodlet(p,'in_love');remember(p,q.name+' and I share a room now.',{type:'home'});}return {text:'🛏️ '+a.name+' and '+b.name+' share '+ZONES[placeOf(w.go).o.zone].name+' now.'+(w.other?' '+w.other.name+' changed rooms for it.':'')};
}
/* time for two: behind a closed door, and nobody looks */
const quietRoomFor=(a,b)=>[a,b].map(s=>s.guest?null:placeOf(s)?.o.zone).find(z=>z&&!kidsIn(z)&&!sims.some(o=>o!==a&&o!==b&&(zoneOf(o)===z||sleeping(o)&&o.obj?.zone===z)));
function wantsTwo(o,s) {return grown(o)&&grown(s)&&o.partnerId===s.id&&s.partnerId===o.id&&relOf(o,s).r>=42&&relOf(o,s).f>=30&&o.needs.energy>28&&o.needs.stress<75&&!hasMoodlet(o,'sick')&&!biography(o).strain&&(readyForPlans(o)||couldCome(o,null)&&!outNow(o))&&(!o.guest||(o.visit?.until||0)>world.minutes+70);}
function timeForTwo(s,o) {
  const z=quietRoomFor(s,o);if(!z||!wantsTwo(o,s))return idleWith(s,'🙂','Not now.',4);const mins=Math.round(rand(40,60));
  for(const p of [s,o]){if(p.state==='using'&&p.activity)interrupt(p);releaseClaims(p);biography(p).outing={place:'time for two',k:'two',from:Math.floor(world.minutes),until:world.minutes+mins,with:[p===s?o.id:s.id],paid:0};biography(p).twoDay=dayIndex();idleWith(p,'💞','Time for two',mins);p.label='Time for two';}
}
function twoOver(s) {
  const o=simById(outNow(s).with[0]),L=o&&outNow(o)?.k==='two'?[s,o]:[s];for(const p of L){biography(p).outing=null;p.label='';p.idleTimer=1;p.needs.stress=clamp(p.needs.stress-9,0,100);p.needs.social=clamp(p.needs.social+10,0,100);}
  if(L.length>1)for(const [p,q] of [[s,o],[o,s]]){relOf(p,q).r=clamp(relOf(p,q).r+2,-100,100);nudge(p,q,.6);addMoodlet(p,'in_love');remember(p,q.name+' and I took some time just for the two of us.',{type:'love'});}
}
function tieChoices(s,once) {
  const o=simById(s.partnerId);if(!o||s.guest||!sims.includes(o)||dayIndex()-(biography(s).twoDay??-9)<2)return;const m=minuteOfDay();if(m<19*60&&!(weekdayOf(dayIndex())>4&&m>14*60)||m>23*60||!wantsTwo(s,o)&&!(s.partnerId===o.id&&relOf(s,o).r>=42)||!wantsTwo(o,s)||!quietRoomFor(s,o))return;
  once('fortwo','Take some time just for the two of you, with '+o.name,46+relOf(s,o).r/7+4*quirk(s,'two:'+dayIndex()),()=>timeForTwo(s,o),1440);
}
function tieDay() {       // once a day: friendships that grew or cooled off
  const h=householdLife(),L=everyone();for(const k in h.ties||{}){const [a,b]=k.split('-').map(Number);if(!simById(a)||!simById(b))delete h.ties[k];}
  if(world.away)return;for(const a of residents())for(const b of L){if(a===b||!b.guest&&a.id>b.id)continue;if(relStatus(a,b)==='Best Friend'&&relStatus(b,a)==='Best Friend')tie(a,b,'best','became best friends');else if(tiesOf(a,b).some(x=>x.k==='best')&&relOf(a,b).f<40)tie(a,b,'cool','lost sight of each other a little',20);}
}
const LIFE_PROPOSALS={
  couple:'I have feelings for you. Would you like us to be a couple?',
  shareroom:'Shall we share a bedroom?',
  rescue:'Things are not easy between us. Shall we give each other more time, and try again?',
  firstdate:'Would you like to go on a first date with me?',
  marriage:'Will you marry me?', reunion:'Would you like to try being together again?',
  parenthood:'Shall we adopt a child together?'
};
function eligibleProposal(a,b,kind){
  if(!a||!b||a===b||offLimits(a,b))return false;
  const x=biography(a), y=biography(b), couple=a.partnerId===b.id&&b.partnerId===a.id;
  switch(kind){
    case 'marriage':return couple&&!x.married&&!y.married&&dayIndex()-(a.since??dayIndex())>=12&&Math.min(relOf(a,b).r,relOf(b,a).r,relOf(a,b).f,relOf(b,a).f)>=55;
    case 'parenthood':return couple&&x.married===b.id&&!a.guest&&!b.guest&&mayAdopt(a,b);
    case 'reunion':return !a.partnerId&&!b.partnerId&&x.exes.includes(b.id)&&relOf(a,b).f>=25;
    case 'firstdate':return (couple||hasSpark(a,b))&&grown(a)&&grown(b)&&(!a.partnerId||couple)&&(!b.partnerId||couple)&&!x.dates.includes(b.id)&&relOf(a,b).f>=20;
    default:return tieProposal(a,b,kind);
  }
}
const TIE_ASKS=['couple','shareroom','rescue'];
function resolveProposal(a,b,kind,response){
  if(TIE_ASKS.includes(kind)&&eligibleProposal(a,b,kind))return tieAnswer(a,b,kind,response==='yeslife');
  if(kind==='parenthood'&&response!=='yeslife')biography(a).noChild=biography(b).noChild=dayIndex();
  if(response!=='yeslife'||!eligibleProposal(a,b,kind))return {text:b.name+' wants to leave things as they are.'};
  const x=biography(a),y=biography(b);
  let text;
  if(kind==='firstdate'){x.dates.push(b.id);y.dates.push(a.id);bumpRel(a,b,4,8);text=a.name+' and '+b.name+' agreed to a first date.';tie(a,b,'firstdate','had a first date');}
  if(kind==='marriage'){x.married=b.id;y.married=a.id;text=a.name+' and '+b.name+' got married.';tie(a,b,'married','got married',1);}
  if(kind==='reunion'){a.partnerId=b.id;b.partnerId=a.id;a.since=b.since=dayIndex();for(const [p,q] of [[a,b],[b,a]])relOf(p,q).r=Math.max(40,relOf(p,q).r);text=a.name+' and '+b.name+' decided to try again.';tie(a,b,'couple','became a couple again',1);}
  if(kind==='parenthood'){
    text=a.name+' and '+b.name+' welcomed their adopted child '+adoptChild(a,b).name+'.';
  }
  for(const s of [a,b])remember(s,text,{type:'home'});return {text};
}
function dayChoices(s,add){
  const b=biography(s),h=householdLife(),day=dayIndex(),now=world.minutes,hr=minuteOfDay()/60;
  const planned=dinnerSoon(s),once=(key,text,score,run,wait=1440)=>{
    if(planned&&['towntrip','weatherplan','groceries'].includes(key))return;       // they have a dinner to go to
    if(now-(b.used[key]??-1e9)<wait)return;
    add(key,text,score,text,()=>{b.used[key]=world.minutes;run();});
  };
  if(b.outing||world.away)return;
  const targets=sims.filter(o=>o!==s&&chatAvailable(o)).sort((a,c)=>relOf(s,c).f-relOf(s,a).f);
  const friend=targets[0], mate=simById(s.partnerId);
  for(const kind of Object.keys(LIFE_PROPOSALS)){
    const o=targets.find(t=>eligibleProposal(s,t,kind));
    if(o)once(kind,LIFE_PROPOSALS[kind]+' ('+o.name+')',kind==='parenthood'?56+26*kidWish(s):73,()=>goSpeak(s,o,LIFE_PROPOSALS[kind],'chat',null,kind),2880);
  }
  familyChoices(s,once,targets);
  dreamChoices(s,once,targets);
  mealChoices(s,once,add);
  faultChoices(s,once,targets);workChoices(s,once,targets);
  weatherChoices(s,once,targets);yuleChoices(s,once);
  townChoices(s,once);tieChoices(s,once);companyChoices(s,once);healthChoices(s,once,targets);
  if(!h.calendar.some(e=>!e.done&&e.host===s.id))once('hostdinner','Invite friends to dinner',51,()=>makeCalendar(s,'dinner together'),2880);
  if(friend){
    secretChoices(s,once,targets);
  }
  const struggling=targets.find(o=>biography(o).strain||hasMoodlet(o,'sick'));
  if(struggling)once('showsupport','Check on '+struggling.name,78,()=>goSpeak(s,struggling,'What can I do for you today?','comfort',null,'comfort'),360);
  if(b.strain)once('recover','Take time to recover from '+strainWord(b.strain),72,()=>{b.strain.days--;s.needs.stress=clamp(s.needs.stress-7,0,100);idleWith(s,'🌿','Taking recovery time',45);});
  kidChoices(s,once);ageChoices(s,once);
}
function lifeContext(s){
  const b=biography(s),h=householdLife(),d=DREAMS[b.dream];
  return ['Age '+b.age+'; grew up in '+b.town+'.',ageFact(s),secretFact(s),healthFact(s),familyFact(s),kidFact(s),knownFact(s),tieFact(s),
    dreamFact(s),habitFact(s),
    'It is '+climate().season+'; outside: '+skyWords()+', '+climate().temp+' °C.',yuleFact(s),h.snowman?'There is a snowman in the garden.':'',foodFact(s),faultFact(),workFact(s),storyOut(s),
    ...b.phone.slice(-2).filter(t=>!t.body.startsWith('Between us:')).map(t=>'Text from '+t.from+' to '+t.to+': '+t.body)].filter(Boolean).join(' ');
}
function drawDaybook(){
  if($('daybookModal').hidden)return;
  const people=everyone(),sel=$('daybookWho'),id=Number(sel.value)||selectedId;
  const s=people.find(p=>p.id===id)||people[0];if(!s)return;
  const opts=people.map(o=>'<option value="'+o.id+'">'+esc(o.name)+'</option>').join('');
  if(sel.dataset.names!==opts){sel.innerHTML=opts;sel.dataset.names=opts;}sel.value=s.id;
  const b=biography(s),h=householdLife(),d=DREAMS[b.dream],w=climate();
  $('liveWeather').checked=!!(h.live&&h.place);$('liveWeather').disabled=!h.place;if(document.activeElement!==$('weatherPlace')&&!$('weatherPlace').dataset.busy)$('weatherPlace').value=h.place?.name||'';
  const section=(title,body)=>'<section><h3>'+title+'</h3>'+body+'</section>';
  const list=a=>a.length?a.map(x=>'<div>'+esc(x)+'</div>').join(''):'—';
  const date=t=>dateText(Math.floor(t/1440))+' '+hhmm(t%1440);
  const history=b.phone.slice(-10).reverse().map(t=>date(t.t)+' · '+t.from+' → '+t.to+' · '+t.body);
  const plans=h.calendar.slice(-6).reverse().map(e=>date(e.at)+' · '+(simById(e.host)?.name||'Former resident')+' · '+e.kind+(e.done?' · '+(e.attended.length?e.attended.map(id=>simById(id)?.name||'former resident').join(', '):'missed'):' · planned'));
  const detail=[b.town+' · age '+b.age+(ageWord(s)?' · '+ageWord(s):''),bedText(s),
    ...(b.married?['Married to '+(simById(b.married)?.name||'former resident')]:[]),...kidLines(s),
    'Health: '+healthLine(s), 'Cooking '+Math.round(b.skill)+'/10 · loves '+dishBy(s)+(dietOf(s)?' · '+(dietOf(s)==='no fish'?'eats no fish':dietOf(s)):''), ...(workNews(s)?['💼 Work: '+workNews(s).text]:[]),...(b.workCase?['🧩 Still open at work: '+b.workCase.t]:[]),...(b.workMate?['🤝 Colleague: '+b.workMate.n+' · '+(b.workMate.f>.3?'gets along well':b.workMate.f<-.3?'does not get along':'getting to know')]:[]),(s.guest?'Time visiting: ':'Time with visitors: ')+(b.visitMinutes>=90?Math.round(b.visitMinutes/60)+' h':Math.round(b.visitMinutes)+' min')];
  setHTML($('daybookInfo'),section('Around the house',list([SKY[w.kind]+' '+cap(w.season)+' · '+skyWords(w)+' · '+w.temp+' °C'+(w.real?' · '+h.place.name+' now':' · simulated weather'),...(h.snowman?['⛄ Snowman by '+h.snowman.by.join(' and ')]:[]),...(yuleTree()?['🎄 Christmas tree in the living room']:[]),...wrapped().map(p=>'🎁 For '+p.name+' from '+p.from+' · still wrapped'),'🧊 Food for about '+mealsLeft()+' meals (click the fridge to look inside)',faultLine()||'House in working order',...(h.repairs||[]).slice(0,2).map(r=>'🔧 '+dateText(Math.floor(r.t/1440))+' · '+FAULTS[r.k].fixed+(r.how==='by itself'?' came back by itself':' repaired by '+r.how))]))+
    section('Routines',list(habitLines(s)))+section('Family and past',list(familyLines(s)))+section('With the others',list(tieLines(s)))+section('Life',list(detail))+section('Dream: '+lowFirst(d.name),list(dreamLines(s)))+
    section('🤫 Secrets (only you see all of them)',list(secretLines(s)))+
    section('House calendar',list(plans))+section('Phone','<button type="button" class="btn small" data-phone="'+s.id+'">📱 Read the messages</button>'+list(history.slice(0,5))));
}
