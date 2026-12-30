const root=document.getElementById('app');
const connection=document.getElementById('connectionState');
let catalog={subjects:[]};
let sample=[];
function subjectQuestions(){const s=catalog.subjects.find(x=>x.name===subject);return (s?.units||[]).filter(u=>!selectedUnitId||u.id===selectedUnitId).flatMap(u=>u.questions.map(q=>({...q,unitId:u.id,unitName:u.name,lessonNumber:u.lessonNumber})));}
let selectedUnitId=null;

function mathSourceTitle(q){
 if(subject!=='算数'||!q?.sourceLabel)return '';
 const raw=String(q.sourceLabel).replace(/^P\d+\s*/,'').trim();
 const m=raw.match(/^(例題|類題)(\d+)(?:\s*\((\d+)\))?$/);
 if(m){
  const type=m[1],num=m[2];
  const topics={
   '例題1':'比の性質','類題1':'比の性質',
   '例題2':'差が一定の問題','類題2':'差が一定の問題',
   '例題3':'単価と比','類題3':'単価と比',
   '例題4':'比と割合','類題4':'比と割合',
   '例題5':'代金の比','類題5':'代金の比',
   '例題6':'倍数算','類題6':'倍数算',
   '例題7':'比の変化','類題7':'比の変化'
  };
  return `${type}${num} ${topics[type+num]||''}`.trim();
 }
 let b=raw.match(/^基本問題\s*(\d+)(?:\s*\((\d+)\))?$/);
 if(b)return `基本問題 □${b[1]}${b[2]?`（${b[2]}）`:''}`;
 let p=raw.match(/^練習(\d+)(?:\s*\((\d+)\))?$/);
 if(p)return `練習問題 ${p[1]}${p[2]?`（${p[2]}）`:''}`;
 let prob=raw.match(/^問題(\d+)(?:\s*\((\d+)\))?$/);
 if(prob)return `問題 ${prob[1]}${prob[2]?`（${prob[2]}）`:''}`;
 return raw;
}


// 「きょうのことば」: 四字熟語を停止し、日付に応じた豆知識を表示する。
const dailyFacts=[
 'タコの心臓は3つあります。2つはえらへ血液を送り、もう1つが全身へ送ります。',
 'ミツバチは、花の場所を仲間に伝えるとき、ダンスの向きや動きで道しるべを示します。',
 '月は自分で光っているのではなく、太陽の光を反射して明るく見えています。',
 'キリンの首の骨の数は、人間と同じ7個です。1つ1つの骨が長いのです。',
 '日本で最初の郵便制度は、1871年に東京・京都・大阪の間で始まりました。',
 '地球の大気の約78％は窒素、約21％は酸素です。',
 'シロナガスクジラは、地球上で知られている最大の動物です。',
 '植物は光合成で二酸化炭素と水を使い、光のエネルギーで養分をつくります。',
 '雷の光が見えてから音が聞こえるまでの時間で、雷までのおよその距離がわかります。',
 '日本の国立公園制度は、1931年に国立公園法が制定されたことから始まりました。',
 '人間の体で最も大きな臓器は皮膚です。体を外から守る役割があります。',
 '地球が太陽のまわりを1周するには、約365日と6時間かかります。'
];
const datedFacts={
 '01-01':'1月1日は元日。日本では新しい年の始まりを祝い、年賀状や初詣などの習慣があります。',
 '02-11':'2月11日は「建国記念の日」。日本の建国をしのび、国を愛する心を養う日とされています。',
 '03-03':'3月3日はひな祭り。女の子の健やかな成長と幸せを願う行事です。',
 '04-22':'4月22日はアースデイ。地球環境について考え、行動する日として世界各地で取り組みが行われます。',
 '05-05':'5月5日はこどもの日。子どもの人格を重んじ、幸福を願う国民の祝日です。',
 '06-05':'6月5日は世界環境デー。環境を守るために何ができるか考える国際的な記念日です。',
 '07-07':'7月7日は七夕。短冊に願いを書き、笹に飾る日本の伝統行事です。',
 '08-11':'8月11日は山の日。山に親しむ機会を得て、山の恩恵に感謝する祝日です。',
 '09-23':'秋分の日ごろは、昼と夜の長さがほぼ等しくなります。',
 '10-31':'10月31日はハロウィーン。秋の収穫や古いヨーロッパの風習に由来する行事です。',
 '11-03':'11月3日は文化の日。自由と平和を愛し、文化をすすめる国民の祝日です。',
 '12-28':'1895年12月28日、パリでリュミエール兄弟による映画の有料公開上映が行われました。映画の歴史を語るうえで重要な日です。'
};
function todayMessage(){const now=new Date(),key=String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');return datedFacts[key]||dailyFacts[Math.floor((Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())-Date.UTC(now.getFullYear(),0,1))/86400000)%dailyFacts.length];}
let subject='理科',mode='all',index=0,selected=null,answerConfirmed=false,answers=[],processedAnswers=new Set(),activeQuestions=[],hintLevel=0,startedAt=0,elapsed=0,reviewQueue=[],currentRecord=null,settings={opening:true,bgm:true},sessionBoneStart=0;
let db;let sessionBonusLabels=[];let sessionHintsUsed=false;
let choiceOrderCache=new Map();
function shuffledChoices(q){
 const key=String(q.id||q.sourceLabel||q.question||'');
 if(!choiceOrderCache.has(key)){
  const a=[...getChoices(q)];
  for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
  choiceOrderCache.set(key,a);
 }
 return choiceOrderCache.get(key);
}

function updateConnection(){connection.textContent=navigator.onLine?'オンライン':'オフライン';}
window.addEventListener('online',updateConnection);window.addEventListener('offline',updateConnection);updateConnection();
function openDB(){return new Promise((resolve,reject)=>{const req=indexedDB.open('obakenu-pwa-test',3);req.onupgradeneeded=()=>{const d=req.result;if(!d.objectStoreNames.contains('history'))d.createObjectStore('history',{keyPath:'id',autoIncrement:true});if(!d.objectStoreNames.contains('questionStats'))d.createObjectStore('questionStats',{keyPath:'id'});if(!d.objectStoreNames.contains('settings'))d.createObjectStore('settings',{keyPath:'key'});if(!d.objectStoreNames.contains('contentMeta'))d.createObjectStore('contentMeta',{keyPath:'key'});};req.onsuccess=()=>{db=req.result;resolve(db)};req.onerror=()=>reject(req.error)});}
function tx(store,mode='readonly'){return db.transaction(store,mode).objectStore(store)}
function getAll(store){return new Promise((res,rej)=>{const r=tx(store).getAll();r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
function getOne(store,key){return new Promise((res,rej)=>{const r=tx(store).get(key);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
function put(store,value){return new Promise((res,rej)=>{const t=db.transaction(store,'readwrite');t.objectStore(store).put(value);t.oncomplete=()=>res();t.onerror=()=>rej(t.error)})}
function add(store,value){return new Promise((res,rej)=>{const t=db.transaction(store,'readwrite');t.objectStore(store).add(value);t.oncomplete=()=>res();t.onerror=()=>rej(t.error)})}
function esc(s){return String(s??'').replace(/[&<>\"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}

// V1.1: every menu/content panel uses #app as its single scroll container.
// This avoids relying on legacy per-screen .scroll-page classes or CSS :has() support.
const pageScrollObserver = new MutationObserver(() => {
 // Use firstElementChild/classList rather than :scope selectors for older iPad Safari.
 const page = root.firstElementChild;
 const isHome = !!page?.classList.contains('home-screen');
 const isQuiz = !!page?.classList.contains('quiz-layout');
 const isPanel = !!page?.classList.contains('panel');
 const isScrollable = isPanel && !isHome && !isQuiz;
 const wasScrollable = root.classList.contains('is-scroll-page');
 root.classList.toggle('is-scroll-page', isScrollable);
 if (isScrollable && !wasScrollable) root.scrollTop = 0;
});
pageScrollObserver.observe(root, {childList:true, subtree:false});

function home(){
 document.querySelector('.app-shell')?.classList.add('on-home');
 root.classList.remove('is-scroll-page');
 ensureDailyLoginBone().then(refreshBoneBalance);
 const msg=todayMessage();
 root.innerHTML=`<section class="home-screen">
  <div class="home-hero" aria-label="オバケーヌ Study"></div>
  <div class="subjects">${[['理科','⚗️','SCIENCE'],['社会','🏛️','SOCIAL STUDIES'],['算数','📐','MATHEMATICS'],['国語','📚','JAPANESE']].map(([n,i,e])=>`<button class="subject" data-s="${n}"><span class="subject-icon">${i}</span><b>${n}</b><small>${e}</small><i>›</i></button>`).join('')}</div>
  <div class="message home-quote"><span class="message-flourish left" aria-hidden="true">❧</span><img src="assets/message-icon.png" alt=""><div><b>今日のことば</b><p>${msg}</p></div><span class="message-flourish right" aria-hidden="true">❧</span></div>
  <div class="home-tools">
   <button class="tool-button" id="resumeSession" hidden>▶　続きから再開</button>
   <button class="tool-button" id="showBones"><img class="bone-icon bone-icon-button" src="assets/bone-original.png" alt=""> 骨の記録</button>
   <button class="tool-button" id="showHistory">▣　学習記録</button>
   <button class="tool-button" id="showReport">▤　成績・分析</button>
   <button class="tool-button" id="showProgress">✓　習得度・復習</button>
   <button class="tool-button" id="settings">⚙　設定</button>
  </div>
  <div class="app-version" aria-label="アプリバージョン">v7.7</div>
 </section>`;
 root.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{subject=b.dataset.s;selectedUnitId=null;unitsPage()});
 document.getElementById('showBones').onclick=bonePage;refreshBoneBalance();updateResumeButton();
 document.getElementById('showHistory').onclick=history;document.getElementById('showReport').onclick=reportPage;
 document.getElementById('showProgress').onclick=()=>progressPage();document.getElementById('settings').onclick=settingsPage;
}
let unitBadgeRefreshTimer=null;
const STUDY_MODES=['all','random','wrong','check'];
const STUDY_MODE_LABELS={all:'最初から',random:'ランダム',wrong:'間違えた問題',check:'理解度確認'};
const BONE_COOLDOWN_MS=3*60*60*1000;
function modeCooldownKey(subjectName,unitId,modeKey){return `${subjectName}:${String(unitId||'default')}:${modeKey}`;}
function modeCanEarn(ledger,subjectName,unitId,modeKey,now=Date.now()){
 const map=ledger.modeCooldowns||{};const last=Number(map[modeCooldownKey(subjectName,unitId,modeKey)]||0);
 if(last)return now-last>=BONE_COOLDOWN_MS;
 // V9以前の単元単位クールダウンを引き継ぎ、既存ユーザーに重複付与しない。
 const legacy=Number((ledger.unitCooldowns||{})[`${subjectName}:${String(unitId||'default')}`]||0);
 return !legacy||now-legacy>=BONE_COOLDOWN_MS;
}
async function unitsPage(){
 document.querySelector('.app-shell')?.classList.remove('on-home');
 root.classList.add('is-scroll-page');
 if(unitBadgeRefreshTimer){clearTimeout(unitBadgeRefreshTimer);unitBadgeRefreshTimer=null;}
 const s=catalog.subjects.find(x=>x.name===subject),units=[...(s?.units||[])].sort((a,b)=>{const an=Number.isFinite(Number(a.lessonNumber))?Number(a.lessonNumber):(Number((String(a.name||'').match(/第\s*(\d+)\s*回/)||[])[1])||0);const bn=Number.isFinite(Number(b.lessonNumber))?Number(b.lessonNumber):(Number((String(b.name||'').match(/第\s*(\d+)\s*回/)||[])[1])||0);return an-bn;});
 const ledger=await getBoneLedger(),now=Date.now();
 const states=units.map(u=>({unit:u,available:STUDY_MODES.some(m=>modeCanEarn(ledger,subject,u.id,m,now))}));
 root.innerHTML=`<section class="panel mode-panel"><div class="bilingual-heading mode-title"><h1>${esc(subject)}の単元選択</h1><span>SELECT UNIT</span></div><p class="muted">学習する単元を選んでください。</p><div class="mode-list">${states.map(({unit:u,available})=>`<button class="mode unit-choice${available?' has-bone-available':''}" data-unit="${esc(u.id)}">${available?'<img class="unit-bone-badge" src="assets/bone-original.png" alt="骨を獲得できます">':''}<span>📘</span><div><b>${esc(u.name)}</b><small>${u.questions.length}問</small></div><i>›</i></button>`).join('')}</div><div class="actions"><button class="secondary" id="unitBack">教科選択に戻る</button></div></section>`;
 root.querySelectorAll('[data-unit]').forEach(b=>b.onclick=()=>{selectedUnitId=b.dataset.unit;modes()});document.getElementById('unitBack').onclick=home;
 const deadlines=[];for(const {unit:u} of states)for(const m of STUDY_MODES){const key=modeCooldownKey(subject,u.id,m);const last=Number((ledger.modeCooldowns||{})[key]||0);if(last&&now-last<BONE_COOLDOWN_MS)deadlines.push(last+BONE_COOLDOWN_MS);else if(!last){const legacy=Number((ledger.unitCooldowns||{})[`${subject}:${String(u.id||'default')}`]||0);if(legacy&&now-legacy<BONE_COOLDOWN_MS)deadlines.push(legacy+BONE_COOLDOWN_MS);}}
 if(deadlines.length){const nextAt=Math.min(...deadlines);unitBadgeRefreshTimer=setTimeout(()=>{if(root.querySelector('.unit-choice'))unitsPage();},Math.max(1000,nextAt-now+100));}
}
async function modes(){
 document.querySelector('.app-shell')?.classList.remove('on-home');
 root.classList.add('is-scroll-page');
 const ledger=await getBoneLedger(),unitId=selectedUnitId||'default',now=Date.now();
 const selectedUnit=(catalog.subjects.find(x=>x.name===subject)?.units||[]).find(u=>u.id===unitId);
 const mathReward=subject==='算数'?(2*totalRoundMultiplier({lessonNumber:selectedUnit?.lessonNumber,unitName:selectedUnit?.name})):null;
 const modeCards=[['all','📖','最初から','単元の問題を順番にすべて解く',subject==='算数'?`+${mathReward}`:'+1'],['random','🔀','ランダム','最大10問。順番を入れ替えて出題',subject==='算数'?`+${mathReward}`:'+1'],['wrong','🎯','間違えた問題だけ','これまでに間違えた問題を復習',subject==='算数'?`+${mathReward}`:'+1'],['check','🧭','理解度確認','最大5問で理解度をチェック',subject==='算数'?`+${mathReward}`:'+2']];
 const available=modeCards.filter(([key])=>modeCanEarn(ledger,subject,unitId,key,now));
 root.innerHTML=`<section class="panel mode-panel"><div class="bilingual-heading mode-title"><h1>${esc(subject)}の学習モード</h1><span>STUDY MODE</span></div><p class="muted">取り組み方を選んでください。</p><div class="mode-list">${modeCards.map(([key,icon,title,desc,reward])=>{const canEarn=modeCanEarn(ledger,subject,unitId,key,now);return `<button class="mode mode-choice${canEarn?' has-bone-available':''}" id="${key}">${canEarn?'<img class="mode-bone-badge" src="assets/bone-original.png" alt="骨を獲得できます">':''}<span>${icon}</span><div><b>${title}</b><small>${desc}</small><em class="mode-bone-reward">🦴 ${reward}</em></div><i>›</i></button>`}).join('')}</div><div class="actions"><button class="secondary" id="back">単元選択に戻る</button></div></section>`;
 document.getElementById('all').onclick=()=>begin('all');document.getElementById('random').onclick=()=>begin('random');document.getElementById('wrong').onclick=()=>begin('wrong');document.getElementById('check').onclick=()=>begin('check');document.getElementById('back').onclick=unitsPage;
 const deadlines=modeCards.map(([key])=>Number((ledger.modeCooldowns||{})[modeCooldownKey(subject,unitId,key)]||0)).filter(t=>t&&now-t<BONE_COOLDOWN_MS).map(t=>t+BONE_COOLDOWN_MS);
 const legacy=Number((ledger.unitCooldowns||{})[`${subject}:${String(unitId)}`]||0);if(legacy&&now-legacy<BONE_COOLDOWN_MS)deadlines.push(legacy+BONE_COOLDOWN_MS);
 if(deadlines.length)setTimeout(()=>{if(root.querySelector('.mode-choice'))modes();},Math.max(1000,Math.min(...deadlines)-now+100));
}
async function begin(which){mode=which;sessionBonusLabels=[];sessionHintsUsed=false;sample=subjectQuestions();if(!sample.length){alert('この教科には、まだ教材が登録されていません。教材データの移植後に利用できます。');return;}let stats=await getAll('questionStats');let wrongIds=new Set(stats.filter(s=>s.status==='wrong').map(s=>s.id));let qs=[...sample];if(which==='random')qs.sort((a,b)=>{const sa=stats.find(s=>s.id===statKey(a)),sb=stats.find(s=>s.id===statKey(b));return reviewRank(sa)-reviewRank(sb)||Math.random()-.5}).splice(0,10);else if(which==='wrong')qs=qs.filter(q=>wrongIds.has(statKey(q)));else if(which==='check')qs.sort(()=>Math.random()-.5).splice(5);if(!qs.length){alert('復習対象の問題はありません。');return}activeQuestions=qs;choiceOrderCache=new Map();index=0;selected=null;answerConfirmed=false;answers=[];processedAnswers=new Set();hintLevel=0;reviewQueue=[];startedAt=Date.now();elapsed=0;sessionBoneStart=(await getBoneLedger()).balance||0;await saveSession();quiz();}
function normalizeText(v){
 return String(v??'').normalize('NFKC').toLowerCase()
 .replace(/[　\s、。，．・「」『』（）()［］\[\]{}:：;；!！?？]/g,'')
 .replace(/[‐‑‒–—―ー]/g,'-')
 .replace(/①|1[).、]/g,'').replace(/②|2[).、]/g,'')
 .trim();
}
function getChoices(q){
 return q.choices?.length?q.choices:(q.c||[]).map((text,i)=>({id:String(i),text}));
}
function correctIds(q){
 if(q.correctChoiceIds?.length)return q.correctChoiceIds.map(String);
 if(Number.isInteger(q.a))return [String(q.a)];
 return [];
}
function parseMathValues(value){
 let s=String(value??'').replace(/⁄/g,'/');
 const vulgar={'⅛':' 1/8','⅜':' 3/8','⅝':' 5/8','⅞':' 7/8','⅓':' 1/3','⅔':' 2/3','⅕':' 1/5','⅖':' 2/5','⅗':' 3/5','⅘':' 4/5','⅙':' 1/6','⅚':' 5/6','½':' 1/2','¼':' 1/4','¾':' 3/4'};
 s=s.replace(/[①②③④⑤⑥⑦⑧⑨⑩]/g,'').replace(/\([1-9]\)/g,' ');
 s=s.replace(/[⅛⅜⅝⅞⅓⅔⅕⅖⅗⅘⅙⅚½¼¾]/g,ch=>vulgar[ch]||ch).normalize('NFKC').replace(/⁄/g,'/');
 const out=[],re=/(\d+)\s+(\d+)\s*\/\s*(\d+)|(\d+)\s*\/\s*(\d+)|(\d+(?:\.\d+)?)/g;let m;
 while((m=re.exec(s))){let n;if(m[1])n=Number(m[1])+Number(m[2])/Number(m[3]);else if(m[4])n=Number(m[4])/Number(m[5]);else n=Number(m[6]);if(Number.isFinite(n))out.push(Math.round(n*1e9)/1e9);}
 return out;
}
function isCorrect(q,answer){
 if(q.type==='text'){
  if(Array.isArray(q.answerParts)&&q.answerParts.length>1){
   const actual=Array.isArray(answer)?answer:[];
   return actual.length===q.answerParts.length&&q.answerParts.every((part,i)=>{
    const got=parseMathValues(actual[i]),expected=parseMathValues(part);
    return got.length>0&&got.length===expected.length&&expected.every((v,j)=>Math.abs(v-got[j])<1e-8);
   });
  }
  const accepted=q.acceptedAnswers||q.correctAnswers||[q.answer??''];
  if(q.answerFormat==='math'){
   const actual=parseMathValues(answer);
   return actual.length>0&&accepted.some(x=>{const expected=parseMathValues(x);return expected.length===actual.length&&expected.every((v,i)=>Math.abs(v-actual[i])<1e-8)});
  }
  const actual=normalizeText(answer);
  return accepted.some(x=>normalizeText(x)===actual);
 }
 const expected=correctIds(q).sort();
 const actual=(Array.isArray(answer)?answer:[answer]).map(String).sort();
 return expected.length===actual.length&&expected.every((v,i)=>v===actual[i]);
}
function answerLabel(q,answer){
 if(q.type==='text')return String(answer??'');
 const choices=getChoices(q);
 return (Array.isArray(answer)?answer:[answer]).map(id=>choices.find(c=>String(c.id)===String(id))?.text||'').join('、');
}

function playAnswerSound(correct){
 try{
  const AudioCtx=window.AudioContext||window.webkitAudioContext;
  if(!AudioCtx)return;
  const ctx=new AudioCtx();
  const now=ctx.currentTime;
  const tone=(frequency,start,duration,type='sine',gainValue=0.12)=>{
   const osc=ctx.createOscillator(),gain=ctx.createGain();
   osc.type=type;osc.frequency.setValueAtTime(frequency,now+start);
   gain.gain.setValueAtTime(0.0001,now+start);
   gain.gain.exponentialRampToValueAtTime(gainValue,now+start+0.015);
   gain.gain.exponentialRampToValueAtTime(0.0001,now+start+duration);
   osc.connect(gain);gain.connect(ctx.destination);
   osc.start(now+start);osc.stop(now+start+duration+0.02);
  };
  if(correct){tone(880,0,0.13,'sine',0.10);tone(1175,0.15,0.22,'sine',0.11);}
  else{tone(220,0,0.22,'sawtooth',0.08);tone(165,0.24,0.28,'sawtooth',0.08);}
  setTimeout(()=>ctx.close().catch(()=>{}),800);
 }catch(e){console.warn('効果音を再生できませんでした',e);}
}

function renderChoice(q,c,i){
 const id=String(c.id??i), picked=Array.isArray(selected)?selected.includes(id):String(selected)===id;
 const correct=answerConfirmed&&correctIds(q).includes(id);
 const wrong=answerConfirmed&&picked&&!correctIds(q).includes(id);
 return `<button class="choice ${picked?'selected':''} ${correct?'correct':''} ${wrong?'wrong':''}" data-choice="${esc(id)}" ${answerConfirmed?'disabled':''}><b>${String.fromCharCode(65+i)}</b>${esc(c.text)}${correct?'<strong>✓</strong>':''}</button>`;
}
function quiz(){
 document.querySelector('.app-shell')?.classList.remove('on-home');
 root.classList.remove('is-scroll-page');
 const q=activeQuestions[index], choices=q.type==='text'?getChoices(q):shuffledChoices(q), isText=q.type==='text';
 const explanation=q.explanation||{correctReason:q.explain||'',keyPoint:q.point||'',wrongReason:''};
 const answered=answerConfirmed;
 const correct=answered&&isCorrect(q,selected);
 const isMultiple=q.type==='multiple'||q.type==='true_false_combo';
 const mathInput=isText&&q.answerFormat==='math';
 const mathKeys=['1','2','3','4','5','6','7','8','9',':','0','/','.','clear','back'];
 const answerParts=Array.isArray(q.answerParts)&&q.answerParts.length>1?q.answerParts:null;
 const answerValues=answerParts?(Array.isArray(selected)?selected:Array(answerParts.length).fill('')):[String(selected??'')];
 let answerUI=isText
  ? `${answerParts?`<div class="multi-answer-fields">${answerParts.map((part,i)=>`<label class="single-answer-label"><span>${i+1}つ目</span><input class="text-answer math-answer-field" data-answer-field="${i}" type="text" inputmode="none" readonly autocomplete="off" placeholder="数字を入力" value="${esc(answerValues[i]||'')}" ${answered?'disabled':''}></label>`).join('')}</div>`:`<label class="single-answer-label">答え<input id="textAnswer" class="text-answer" type="text" ${mathInput?'inputmode=\"none\" readonly':''} autocomplete="off" placeholder="数字キーで答えを入力" value="${esc(selected??'')}" ${answered?'disabled':''}></label>`}${mathInput&&!answered?`<div class="numeric-keypad" role="group" aria-label="数字キー"><div class="numeric-keys">${mathKeys.map(k=>`<button type="button" class="numeric-key ${k==='clear'||k==='back'?'numeric-key-function':''}" data-key="${k}">${k==='clear'?'C':k==='back'?'⌫':k}</button>`).join('')}</div><p class="numeric-key-help">数字キーで入力してください。比は「：」、分数は「/」、小数は「.」を使います。</p></div>`:''}`
  : `<div class="${isMultiple?'multiple-choice-wrap':''}">${isMultiple?`<p class="selection-instruction">${esc(q.selectionInstruction||'正しい選択肢をすべて選んでください。')}</p>`:''}<div class="choices">${choices.map(renderChoice.bind(null,q)).join('')}</div></div>`;
 root.innerHTML=`<section class="quiz-layout"><div class="quiz-main"><div class="bilingual-heading question-title"><h1>問題に挑戦</h1><span>QUESTION</span></div><div class="q-meta"><span>${subject}${mathSourceTitle(q)?`　｜　${esc(mathSourceTitle(q))}`:'' }　｜　問題 ${index+1} / ${activeQuestions.length}</span><span>正解 ${answers.filter((a,i)=>isCorrect(activeQuestions[i],a)).length} 問</span></div><div class="progress"><span style="width:${((index+(answered?1:0))/activeQuestions.length)*100}%"></span></div><h1 class="question ${Number(q.sourceQuestionNumber)>=44&&Number(q.sourceQuestionNumber)<=50?"rika05-experiment-question":""}" style="white-space:pre-line;max-height:none;overflow:visible;">${esc(q.question||q.q).replace(/\r\n?/g,"\n")}</h1>${q.mathExpression?`<div class="math-expression">${esc(q.mathExpression)}</div>`:''}${q.diagramHtml?`<div class="question-diagram">${q.diagramHtml}</div>`:''}${answerUI}
 ${!answered&&isText?'<div class="quiz-actions"><span></span><button class="primary" id="submitText">回答を確定</button></div>':''}
 <div id="feedback">${answered?`<div class="feedback ${correct?'good':'bad'}"><b>${correct?'正解！':'不正解'}</b><p><b>正解の理由：</b>${esc(explanation.correctReason||'解答を確認しましょう。')}</p><p><b>重要ポイント：</b>${esc(explanation.keyPoint||'')}</p><p><b>間違いの理由：</b>${esc(explanation.wrongReason||'自分の回答と正解を比べ、どの考え方が違ったか確認しましょう。')}</p>${!correct?`<p><b>正解：</b>${esc(q.type==='text'?(q.answer||''):answerLabel(q,correctIds(q)))}</p>`:''}</div>`:''}</div>
 </div>
 <aside class="hint-panel"><div><span class="eyebrow">HINT</span><h2>オバケーヌからのヒント</h2><p>${hintLevel?(q.hints||[])[0]||'この問題のヒントはありません。':'ヒントを使って考える方向をつかもう。'}</p></div><button class="secondary" id="hint1" ${hintLevel>=1||answered?'disabled':''}>ヒントを見る</button><div class="question-icon-nav"><button class="secondary icon-nav" id="prev" aria-label="前の問題へ" title="前の問題へ" ${index===0?'disabled':''}><span aria-hidden="true">←</span><small>前の問題</small></button><button class="primary icon-nav" id="next" aria-label="次の問題へ" title="次の問題へ"><span aria-hidden="true">→</span><small>${index===activeQuestions.length-1?'結果を見る':'次の問題'}</small></button></div><button class="secondary mode-return" id="exit"><span aria-hidden="true">☷</span> モード選択に戻る</button><button class="secondary home-return" id="home">ホームへ戻る</button></aside></section>`;
 if(!answered&&!isText){
  root.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{
   const id=b.dataset.choice;
   if(isMultiple){
    selected=Array.isArray(selected)?selected:[];
    selected=selected.includes(id)?selected.filter(x=>x!==id):[...selected,id];
    quiz();
   }else{selected=id;answerConfirmed=true;answers[index]=id;playAnswerSound(isCorrect(q,id));quiz();}
  });
  if(q.type==='multiple'||q.type==='true_false_combo'){
   const old=document.getElementById('next');old.disabled=false;
  }
 }
 if(!answered&&isText){
  const fields=answerParts?Array.from(root.querySelectorAll('[data-answer-field]')):[document.getElementById('textAnswer')];
  let activeField=0;
  fields.forEach((el,i)=>{if(el)el.addEventListener('focus',()=>{activeField=i;});});
  if(q.answerFormat==='math'){
   root.querySelectorAll('[data-key]').forEach(btn=>btn.onclick=()=>{
    const key=btn.dataset.key,el=fields[activeField]||fields[0];if(!el)return;
    let v=el.value;if(key==='clear')v='';else if(key==='back')v=v.slice(0,-1);else v+=key;el.value=v;
   });
  }
  document.getElementById('submitText').onclick=()=>{
   const vals=fields.map(el=>(el?.value||'').trim());if(vals.some(v=>!v))return;
   selected=answerParts?vals:vals[0];answerConfirmed=true;playAnswerSound(isCorrect(activeQuestions[index],selected));quiz();
  };
 }
 document.getElementById('hint1').onclick=()=>{sessionHintsUsed=true;hintLevel=Math.max(hintLevel,1);quiz()};
 document.getElementById('next').onclick=async()=>{
  if(!answerConfirmed&&(q.type==='multiple'||q.type==='true_false_combo')){
   if(!Array.isArray(selected)||!selected.length)return;
   answers[index]=selected.slice();answerConfirmed=true;playAnswerSound(isCorrect(q,selected));quizConfirm();return;
  }
  if(answerConfirmed){await advanceAnswer();}
  else if(index<activeQuestions.length-1){index++;selected=answers[index]??null;answerConfirmed=selected!==null;hintLevel=0;await saveSession();quiz();}
  else{await clearSession();await finish();}
 };
 const prev=document.getElementById('prev');if(prev)prev.onclick=async()=>{if(index>0){index--;selected=answers[index]??null;answerConfirmed=selected!==null;hintLevel=0;await saveSession();quiz();}};
 document.getElementById('exit').onclick=modes;document.getElementById('home').onclick=home;
}
function quizConfirm(){answerConfirmed=true;const q=activeQuestions[index];const explanation=q.explanation||{};const correct=isCorrect(q,selected);root.querySelector('#feedback').innerHTML=`<div class="feedback ${correct?'good':'bad'}"><b>${correct?'正解！':'不正解'}</b><p><b>正解の理由：</b>${esc(explanation.correctReason||q.explain||'解答を確認しましょう。')}</p><p><b>重要ポイント：</b>${esc(explanation.keyPoint||q.point||'')}</p><p><b>間違いの理由：</b>${esc(explanation.wrongReason||'自分の回答と正解を比べ、どの考え方が違ったか確認しましょう。')}</p>${!correct?`<p><b>正解：</b>${esc(q.type==='text'?(q.answer||''):answerLabel(q,correctIds(q)))}</p>`:''}</div>`;root.querySelectorAll('[data-choice]').forEach(b=>{b.disabled=true;if(correctIds(q).includes(b.dataset.choice))b.classList.add('correct');if((selected||[]).includes(b.dataset.choice)&&!correctIds(q).includes(b.dataset.choice))b.classList.add('wrong')});root.querySelector('#next').innerHTML=`<span aria-hidden="true">→</span><small>${index===activeQuestions.length-1?'結果を見る':'次の問題'}</small>`;root.querySelector('#next').onclick=async()=>{await advanceAnswer();};root.querySelector('#hint1').disabled=true;}

// V18 bone ledger: learning rewards and weekly login stamps share one balance.
function localDateKey(d=new Date()){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function mondayKey(d=new Date()){
 const x=new Date(d.getFullYear(),d.getMonth(),d.getDate());x.setDate(x.getDate()-((x.getDay()+6)%7));return localDateKey(x);
}
async function getBoneLedger(){return await getOne('settings','boneLedger')||{key:'boneLedger',balance:0,entries:[],daily:{},loginWeeks:{}}}
async function refreshBoneBalance(){
 const el=document.getElementById('topBoneBalance');if(!el)return;
 const ledger=await getBoneLedger();el.textContent=String(ledger.balance||0);
}
async function ensureDailyLoginBone(date=new Date()){
 const ledger=await getBoneLedger(),day=localDateKey(date),week=mondayKey(date);
 ledger.entries=ledger.entries||[];ledger.loginWeeks=ledger.loginWeeks||{};
 const stamps=ledger.loginWeeks[week]||{};
 if(stamps[day])return false;
 stamps[day]=true;ledger.loginWeeks[week]=stamps;
 ledger.balance=(ledger.balance||0)+1;
 ledger.entries.push({type:'login-daily',amount:1,date:new Date(date).toISOString(),dateKey:day,weekKey:week,reason:'週間ログインボーナス'});
 const days=Array.from({length:7},(_,i)=>{const d=new Date(`${week}T00:00:00`);d.setDate(d.getDate()+i);return localDateKey(d)});
 if(days.every(k=>stamps[k])&&!ledger.entries.some(e=>e.type==='login-streak'&&e.weekKey===week)){
  ledger.balance+=3;ledger.entries.push({type:'login-streak',amount:3,date:new Date(date).toISOString(),dateKey:day,weekKey:week,reason:'7日間連続スタンプ達成ボーナス'});
 }
 await put('settings',ledger);return true;
}
function totalRoundMultiplier(q){
 const n=Number(q.lessonNumber||0),name=String(q.unitName||'');
 return (([5,10,15,19].includes(n)||/第\s*(5|10|15|19)\s*回/.test(name))&&/総合/.test(name))?2:1;
}
async function awardBoneIfEligible(q,correct,whichMode){ return false; }
async function awardMilestoneBone(type,id,label,amount){
 const ledger=await getBoneLedger();ledger.entries=ledger.entries||[];
 const rewardKey=`${type}:${id}`;if(ledger.entries.some(e=>e.rewardKey===rewardKey))return false;
 ledger.balance=(ledger.balance||0)+amount;ledger.entries.push({type,amount,rewardKey,label,date:new Date().toISOString(),dateKey:localDateKey(),reason:label});await put('settings',ledger);return true;
}
// 同じ単元の完了ボーナスは3時間に1回まで。単元ごとに独立して判定する。
async function awardUnitCompletionBone(unitId,label,amount,subjectName=subject,modeKey=mode){
 const ledger=await getBoneLedger();
 ledger.entries=ledger.entries||[];
 ledger.unitCooldowns=ledger.unitCooldowns||{};ledger.modeCooldowns=ledger.modeCooldowns||{};
 const unitKey=String(unitId||'default');
 const key=modeCooldownKey(subjectName,unitKey,modeKey);
 const now=Date.now(),last=Number(ledger.modeCooldowns[key]||0);
 if(last&&now-last<BONE_COOLDOWN_MS)return false;
 const legacyKey=`${subjectName}:${unitKey}`,legacyLast=Number(ledger.unitCooldowns[legacyKey]||0);
 if(!last&&legacyLast&&now-legacyLast<BONE_COOLDOWN_MS)return false;
 ledger.modeCooldowns[key]=now;
 // 旧画面との互換性のため単元最終獲得時刻も更新。
 ledger.balance=(ledger.balance||0)+amount;
 ledger.entries.push({
  type:'unit-completion',amount,unitId:unitKey,subject:subjectName,label,
  date:new Date(now).toISOString(),dateKey:localDateKey(),
  reason:`${label}（3時間ごとに獲得可能）`
 });
 await put('settings',ledger);
 return true;
}
function gaussComment(score,tease80=false){
 const lines=score===100?[
  '全問正解！すばらしい集中力だね。ガウスもとても誇らしいよ！',
  'パーフェクト！ここまで身につけた力を自信にしてね。',
  'すごい！どの問題もしっかり理解できているね。'
 ]:score>=80?[
  'とてもいい調子！間違えた問題を確認すれば、さらに力がつくよ。',
  'あと少しで満点だね。まちがえたところを見直してみよう！',
  'よくできたね！この調子で苦手なところを減らしていこう。'
 ]:score>=50?[
  '着実に前進しているよ。間違えた問題を復習して、もう一度挑戦しよう！',
  'できた問題が増えているね。まちがえた理由を一つずつ確認しよう。',
  'あせらなくて大丈夫。復習すれば、きっと次はもっと解けるよ！'
 ]:[
  '大丈夫。失敗は学びのチャンス。少しずつ一緒に身につけていこう！',
  'まずは解説を読んで、基本から確認しよう。ガウスも応援しているよ。',
  '一度でできなくても大丈夫。もう一度挑戦することが大切だよ！'
 ];
 const comment=lines[Math.floor(Math.random()*lines.length)];
 return tease80 ? comment+' もうすぐ骨が80個だね！100個達成で、いいことがあるかも……？' : comment;
}
async function bonePage(){
 await ensureDailyLoginBone();
 const ledger=await getBoneLedger(),entries=[...(ledger.entries||[])].sort((x,y)=>new Date(y.date)-new Date(x.date)).slice(0,20);
 const week=mondayKey(),stamps=(ledger.loginWeeks||{})[week]||{};
 const days=['月','火','水','木','金','土','日'].map((name,i)=>{const d=new Date(`${week}T00:00:00`);d.setDate(d.getDate()+i);const key=localDateKey(d);return {name,key,done:Boolean(stamps[key])}});
 root.innerHTML=`<section class="panel history-panel scroll-page bone-record-page"><div class="bilingual-heading"><h1>骨の記録</h1><span>BONE COLLECTION</span></div><div class="bone-total"><img class="bone-icon bone-icon-total" src="assets/bone-original.png" alt=""><span class="bone-multiply">×</span><strong>${ledger.balance||0}</strong></div><p class="muted">累計骨本数は、学習による獲得分とログインボーナスを合算しています。</p><div class="bone-conditions"><h3>骨の獲得条件</h3><ul>
<li>学習モード「最初から」を最後まで完了：🦴 1個</li>
<li>学習モード「ランダム」を最後まで完了：🦴 1個</li>
<li>学習モード「間違えた問題」を最後まで完了：🦴 1個</li>
<li>学習モード「理解度確認」を最後まで完了：🦴 2個</li>
<li>各単元の学習完了ボーナスは、同じ単元につき1回獲得できます。獲得後3時間で再び獲得可能になります。</li>
<li>月曜日から日曜日まで、ログインした日に骨1個を獲得（1日1回）。</li>
<li>7日間連続でスタンプを獲得すると、追加で骨3個を獲得。</li>
<li>週間スタンプは毎週リセットされます。累計骨本数と獲得履歴は残ります。</li>
</ul></div><h2 class="bone-section-title">週間ログインボーナス</h2><p class="muted">月曜日から日曜日まで、ログインした日に骨1個。7日間連続達成で追加3個！</p><div class="weekly-stamps">${days.map(d=>`<div class="stamp-day ${d.done?'stamped':''}"><span>${d.name}</span><b class="stamp-mark"><img class="bone-icon bone-icon-stamp" src="assets/bone-original.png" alt="骨"></b><small>×1個</small></div>`).join('')}</div><h2 class="bone-section-title">獲得履歴</h2><div class="history-list">${entries.length?entries.map(e=>`<div class="history-item"><span>${new Date(e.date).toLocaleString('ja-JP',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})}<small>${esc(e.subject||'')}　${esc(e.reason||'')}</small></span><b>+${e.amount||1}本</b></div>`).join(''):'<p class="muted">まだ骨の獲得記録はありません。</p>'}</div><div class="actions"><button class="primary" id="boneBack">ホームへ戻る</button></div></section>`;
 document.getElementById('boneBack').onclick=home;
}
async function advanceAnswer(){
 const q=activeQuestions[index];
 if(selected!==null&&!processedAnswers.has(index)){
  answers[index]=selected;
  await updateQuestionStat(q,isCorrect(q,selected),hintLevel);
  processedAnswers.add(index);
 }
 if(index<activeQuestions.length-1){
  index++;selected=answers[index]??null;answerConfirmed=selected!==null;hintLevel=0;
  await saveSession();quiz();
 }else{await clearSession();await finish();}
}

async function saveSession(){
 if(!activeQuestions.length)return;
 const payload={key:'activeSession',active:true,subject,mode,activeQuestions,index,selectedUnitId,answers,processedAnswers:[...processedAnswers],startedAt,elapsed,hintLevel,sessionHintsUsed,updatedAt:new Date().toISOString()};
 await put('settings',payload);
}
async function clearSession(){await put('settings',{key:'activeSession',active:false,updatedAt:new Date().toISOString()});}
async function updateResumeButton(){
 const b=document.getElementById('resumeSession');if(!b)return;
 const s=await getOne('settings','activeSession');
 if(s&&s.active!==false&&Array.isArray(s.activeQuestions)&&s.index<s.activeQuestions.length){
  b.hidden=false;b.onclick=resumeSession;
 }else b.hidden=true;
}
async function resumeSession(){
 const s=await getOne('settings','activeSession');
 if(!s||!Array.isArray(s.activeQuestions)||s.index>=s.activeQuestions.length){alert('再開できる学習はありません。');return}
 subject=s.subject;selectedUnitId=s.selectedUnitId||s.activeQuestions[s.index]?.unitId||null;mode=s.mode;activeQuestions=s.activeQuestions;index=s.index;answers=s.answers||[];processedAnswers=new Set(s.processedAnswers||[]);
 startedAt=Date.now()-(s.elapsed||0)*1000;elapsed=s.elapsed||0;sessionHintsUsed=Boolean(s.sessionHintsUsed);hintLevel=0;selected=answers[index]??null;answerConfirmed=selected!==null;reviewQueue=[];quiz();
}
function statKey(q){return `${subject}::${q.unitId||'default'}::${q.id}`;}
async function updateQuestionStat(q,correct,hints){
 const key=statKey(q),old=await getOne('questionStats',key)||{id:key,questionId:q.id,subject,unitId:q.unitId||'default',attempts:0,correctStreak:0,mastered:false,status:'new',wrongCount:0,correctVariantIds:[]};
 old.attempts++;
 old.lastCorrect=correct;
 old.lastHintLevel=hints;
 old.updatedAt=new Date().toISOString();
 if(!correct){
  old.status='wrong';old.wrongCount++;old.mastered=false;old.correctStreak=0;
 }else{
  old.correctStreak=(old.correctStreak||0)+1;
  // 同じ問題に連続して2回正解したら習得済みとする。
  old.mastered=old.correctStreak>=2;
  old.status=old.mastered?'mastered':'learning';
  if(old.mastered)old.masteredAt=new Date().toISOString();
 }
 old.firstAttemptCorrect=old.firstAttemptCorrect===undefined?Boolean(correct):old.firstAttemptCorrect;
 old.hintUsed=Boolean(old.hintUsed||hints>0);
 await put('questionStats',old);
}
async function finish(){
 const completedUnitForReward=activeQuestions[0]||{};
 const sessionReward = subject==='算数' ? 2*totalRoundMultiplier(completedUnitForReward) : (mode==='check' ? 2 : 1);
 const sessionLabel = mode==='all' ? '最初から' : mode==='random' ? 'ランダム' : mode==='wrong' ? '間違えた問題' : '理解度確認';
 const completedUnit=activeQuestions[0]||{};
 const completedUnitId=completedUnit.unitId||`${completedUnit.subject||subject}:${completedUnit.unitName||'default'}`;
 const completedUnitName=completedUnit.unitName||'選択単元';
 const unitRewarded=await awardUnitCompletionBone(completedUnitId,`${completedUnitName}／${sessionLabel} 完了`,sessionReward,subject,mode);
 if(unitRewarded)sessionBonusLabels.push(`単元学習完了 +${sessionReward}本`);

 const correct=answers.filter((a,i)=>isCorrect(activeQuestions[i],a)).length,score=Math.round(correct/activeQuestions.length*100),duration=Math.max(1,Math.round((Date.now()-startedAt)/1000));
 const details=activeQuestions.map((q,i)=>({id:q.id,question:q.question||q.q,selected:answerLabel(q,answers[i]),correct:q.type==='text'?(q.answer||''):answerLabel(q,correctIds(q)),isCorrect:isCorrect(q,answers[i])}));
 const now=new Date();const record={boneEarned:sessionReward,subject,unitId:activeQuestions[0]?.unitId||'default',unitName:activeQuestions[0]?.unitName||'教材未設定',mode,correct,total:activeQuestions.length,score,duration,hintUsedCount:sessionHintsUsed?1:0,details,date:now.toISOString(),dateKey:[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-')};
 await add('history',record);const stats=await getAll('questionStats'),mastered=stats.filter(s=>s.mastered).length,wrong=stats.filter(s=>s.status==='wrong').length;
 const finalLedgerForAdvice=await getBoneLedger();
 const tease80=(Number(sessionBoneStart||0)<80 && Number(finalLedgerForAdvice.balance||0)>=80 && Number(finalLedgerForAdvice.balance||0)<100);
 const showResult=()=>{
 root.innerHTML=`<section class="panel result-panel scroll-page"><span class="eyebrow">STUDY RESULT</span><div class="bilingual-heading"><h1>学習結果</h1><span>STUDY RESULT</span></div><p class="muted">${subject}　${modeLabel(mode)}</p><div class="score-main"><strong>${score}</strong><span>点</span></div><div class="result-grid"><div class="stat"><strong>${correct}</strong>正解</div><div class="stat"><strong>${activeQuestions.length-correct}</strong>不正解</div><div class="stat"><strong>${activeQuestions.length}</strong>出題数</div></div><div class="result-grid"><div class="stat"><strong>${mastered}</strong>習得済み</div><div class="stat"><strong>${wrong}</strong>復習必要</div><div class="stat"><strong>${Math.floor(duration/60)}:${String(duration%60).padStart(2,'0')}</strong>学習時間</div></div><div class="gauss-advice"><div class="gauss-avatar" aria-hidden="true">🐾</div><div><b>ガウスからのアドバイス</b><p>${gaussComment(score,tease80)}</p></div></div>${sessionBonusLabels.length?`<div class="milestone-notice">🎉 ${sessionBonusLabels.map(esc).join("／")}</div>`:""}<p class="saved">✓ 学習記録を保存しました</p><div class="actions"><button class="secondary" id="tohome">ホームへ戻る</button><button class="secondary" id="wrongAgain">間違えた問題を復習</button><button class="primary" id="again">もう一度挑戦</button></div></section>`;
 document.getElementById('tohome').onclick=home;document.getElementById('again').onclick=()=>begin('all');document.getElementById('wrongAgain').onclick=()=>begin('wrong');
};
const finalLedger=await getBoneLedger();
const milestone=Math.floor((finalLedger.balance||0)/100)*100;
if(milestone>0 && milestone>Math.floor((sessionBoneStart||0)/100)*100){
 root.innerHTML=`<section class="panel achievement-panel scroll-page"><div class="achievement-art"><img src="assets/bone-100-achievement.png" alt="骨の累計達成"><div class="achievement-headline">骨の数が ${milestone} 個に到達！</div><div class="achievement-medal">${milestone}<small>達成</small></div></div><p class="achievement-message">お父さん、お母さんにご褒美をもらおう！</p><div class="actions"><button class="primary" id="showLearningResult">学習結果</button></div></section>`;
 document.getElementById('showLearningResult').onclick=showResult;
}else{showResult();}
}
function modeLabel(m){return ({all:'最初から',random:'ランダム',wrong:'間違えた問題だけ',check:'理解度確認'})[m]||m}

function reviewRank(stat){
 if(!stat)return 2;                 // 未挑戦
 if(stat.status==='wrong')return 0; // 繰り返し間違い・誤答あり
 if(!stat.mastered)return 1;        // 学習中
 return 3;                          // 習得済み
}
async function learningProgress(){
 const stats=await getAll('questionStats');
 const total=subjectQuestions().length;
 const mastered=stats.filter(x=>x.subject===subject&&x.mastered).length;
 const wrong=stats.filter(x=>x.subject===subject&&x.status==='wrong').length;
 const learning=stats.filter(x=>x.subject===subject&&x.status==='learning').length;
 return {total,mastered,wrong,learning,untouched:Math.max(0,total-new Set(stats.filter(x=>x.subject===subject).map(x=>x.questionId)).size)};
}
async function progressPage(){
 const stats=(await getAll('questionStats')).filter(x=>x.subject===subject);
 const qs=subjectQuestions();
 const rows=qs.map((q,i)=>{const st=stats.find(x=>x.id===statKey(q));const label=!st?'未挑戦':st.mastered?'習得済み':st.status==='wrong'?'間違いあり':'学習中';const cls=!st?'new':st.mastered?'mastered':st.status==='wrong'?'wrong':'learning';return `<div class="progress-row"><span>${i+1}. ${esc(q.question||q.q)}</span><b class="${cls}">${label}</b><small>解答 ${st?.attempts||0}回／誤答 ${st?.wrongCount||0}回</small></div>`}).join('');
 root.innerHTML=`<section class="panel history-panel"><span class="eyebrow">MASTERY & REVIEW</span><div class="bilingual-heading"><h1>習得度・復習状況</h1><span>MASTERY &amp; REVIEW</span></div><p class="muted">${subject}の問題別状態です。習得済みは同じ問題に連続して2回正解した問題です。</p><div class="progress-list">${rows||'<p class="muted">この教科には教材がありません。</p>'}</div><div class="actions"><button class="primary" id="progressBack">ホームへ戻る</button></div></section>`;
 document.getElementById('progressBack').onclick=home;
}
async function history(){
 const rows=(await getAll('history')).sort((a,b)=>new Date(b.date)-new Date(a.date)).slice(0,20);
 root.innerHTML=`<section class="panel history-panel scroll-page"><span class="eyebrow">STUDY RECORD</span><div class="bilingual-heading"><h1>学習記録</h1><span>STUDY RECORD</span></div><p class="muted">学習した日時・教科・単元・正答率・学習時間・獲得した骨を確認できます。</p><div class="history-list">${rows.length?rows.map(r=>`<div class="history-item"><span>${new Date(r.date).toLocaleString('ja-JP',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})}<small>${esc(r.subject)}／${esc(r.unitName||'教材未設定')}・${modeLabel(r.mode||'all')}・学習時間 ${Math.floor((r.duration||0)/60)}分${String((r.duration||0)%60).padStart(2,'0')}秒${r.boneEarned?`　🦴 +${r.boneEarned}`:''}</small></span><b>${r.score}%<small>${r.correct}/${r.total}問</small></b></div>`).join(''):'<p class="muted">まだ記録がありません。</p>'}</div><div class="actions"><button class="primary" id="homeback">ホームへ戻る</button></div></section>`;
 document.getElementById('homeback').onclick=home;
}
async function reportPage(parentPdfMode=false){
 const rows=(await getAll('history')).sort((a,b)=>new Date(a.date)-new Date(b.date));
 const stats=await getAll('questionStats');
 const totalSessions=rows.length,totalQuestions=rows.reduce((n,r)=>n+(r.total||0),0);
 const totalCorrect=rows.reduce((n,r)=>n+(r.correct||0),0);
 const totalSeconds=rows.reduce((n,r)=>n+(r.duration||0),0);
 const avg=totalQuestions?Math.round(totalCorrect/totalQuestions*100):0;
 const subjects=['理科','社会','算数','国語'];
 const subjectRows=subjects.map(s=>{
  const rs=rows.filter(r=>r.subject===s),q=rs.reduce((n,r)=>n+(r.total||0),0),c=rs.reduce((n,r)=>n+(r.correct||0),0);
  const mastery=stats.filter(x=>x.subject===s&&x.mastered).length;
  return {s,q,c,rate:q?Math.round(c/q*100):0,mastery,seconds:rs.reduce((n,r)=>n+(r.duration||0),0)};
 });
 const maxTime=Math.max(1,...subjectRows.map(x=>x.seconds));
 const subjectHtml=subjectRows.map(x=>`<div class="report-row"><div class="report-row-head"><b>${x.s}</b><span>正答率 ${x.rate}%　・　習得 ${x.mastery}問　・　累計 ${Math.floor(x.seconds/60)}分</span></div><div class="report-bar"><i style="width:${x.rate}%"></i></div></div>`).join('');
 const recent=rows.slice(-20).reverse();
 const recentHtml=recent.length?recent.map(r=>`<div class="history-item"><span>${new Date(r.date).toLocaleDateString('ja-JP')}　${esc(r.subject)}<small>${esc(r.unitName||'教材未設定')}・${r.correct}/${r.total}問</small></span><b>${r.score}%</b></div>`).join(''):'<p class="muted">学習記録がまだありません。</p>';
 root.innerHTML=`<section class="panel report-panel scroll-page"><div class="bilingual-heading"><h1>成績・学習分析</h1><span>LEARNING REPORT</span></div><p class="muted">この端末に保存された学習記録から集計しています。</p><div class="report-summary"><div class="report-card"><strong>${totalSessions}</strong><span>学習回数</span></div><div class="report-card"><strong>${totalQuestions}</strong><span>解答数</span></div><div class="report-card"><strong>${avg}%</strong><span>総合正答率</span></div><div class="report-card"><strong>${Math.floor(totalSeconds/3600)}時間${Math.floor((totalSeconds%3600)/60)}分</strong><span>累計学習時間</span></div></div><h2>教科別の成績</h2><div class="report-subjects">${subjectHtml}</div><h2>最近の学習（最大20回）</h2><div class="history-list report-recent">${recentHtml}</div><div class="actions">${parentPdfMode?'<button class="secondary" id="printReport">印刷／PDF保存</button>':''}<button class="primary" id="reportBack">ホームへ戻る</button></div></section>`;
 document.getElementById('reportBack').onclick=home;if(parentPdfMode)document.getElementById('printReport').onclick=()=>window.print();
}

const GOAL_PERIODS=[{id:'1-5',label:'第5回 総合'},{id:'6-10',label:'第10回 総合'},{id:'11-15',label:'第15回 総合'}];
function lessonPeriod(n){if(n>=1&&n<=5)return '1-5';if(n>=6&&n<=10)return '6-10';if(n>=11&&n<=15)return '11-15';return null}
async function goalsPage(){
 const saved=await getOne('settings','learningGoals')||{items:{}};
 const period=window.goalPeriod||'1-5';
 const g=saved.items[period]||{};
 const historyRows=await getAll('history');
 const units=catalog.subjects.flatMap(s=>(s.units||[]).map(u=>({...u,subject:s.name}))).filter(u=>lessonPeriod(Number(u.lessonNumber))===period);
 const unitIds=new Set(units.map(u=>u.id));
 const periodRows=historyRows.filter(r=>unitIds.has(r.unitId));
 const periodStats=(await getAll('questionStats')).filter(s=>units.some(u=>u.id===s.unitId&&u.subject===s.subject));
 const allQuestions=units.reduce((n,u)=>n+(u.questions?.length||0),0);
 const mastered=periodStats.filter(s=>s.mastered).length;
 const achievedRate=allQuestions?Math.round(mastered/allQuestions*100):0;
 const sessions=periodRows.length;
 const seconds=periodRows.reduce((n,r)=>n+(r.duration||0),0);
 root.innerHTML=`<section class="panel history-panel"><div class="bilingual-heading"><h1>総合回ごとの学習目標</h1><span>LEARNING GOALS</span></div><label class="goal-select-label">対象期間<select id="goalPeriod">${GOAL_PERIODS.map(p=>`<option value="${p.id}" ${p.id===period?'selected':''}>${p.label}</option>`).join('')}</select></label><div class="goal-progress"><div><b>達成率</b><strong>${achievedRate}%</strong></div><div><b>学習回数</b><strong>${sessions}回</strong></div><div><b>学習時間</b><strong>${Math.floor(seconds/3600)}時間${Math.floor(seconds%3600/60)}分</strong></div></div><h2>目標を設定</h2><div class="goal-form"><label>達成率（%）<input type="number" min="1" max="100" id="goalRate" value="${g.rate??''}" placeholder="例：80"></label><label>学習回数（回）<input type="number" min="1" id="goalSessions" value="${g.sessions??''}" placeholder="例：10"></label><label>学習時間（分）<input type="number" min="1" id="goalMinutes" value="${g.minutes??''}" placeholder="例：300"></label></div><p class="muted">目標は期間ごとに保存されます。次の期間へ自動では引き継がれません。</p><div class="actions"><button class="secondary" id="goalBack">ホームへ戻る</button><button class="primary" id="saveGoals">目標を保存</button></div></section>`;
 document.getElementById('goalPeriod').onchange=e=>{window.goalPeriod=e.target.value;goalsPage()};
 document.getElementById('goalBack').onclick=home;
 document.getElementById('saveGoals').onclick=async()=>{
  const rate=document.getElementById('goalRate').value,sess=document.getElementById('goalSessions').value,mins=document.getElementById('goalMinutes').value;
  const valid=(v,min,max)=>v===''||(!isNaN(Number(v))&&Number(v)>=min&&(max===null||Number(v)<=max));
  if(!valid(rate,1,100)||!valid(sess,1,null)||!valid(mins,1,null)){alert('目標値を正しく入力してください。');return}
  saved.items[period]={rate:rate===''?null:Number(rate),sessions:sess===''?null:Number(sess),minutes:mins===''?null:Number(mins),updatedAt:new Date().toISOString()};
  await put('settings',{key:'learningGoals',items:saved.items});alert('学習目標を保存しました。');goalsPage();
 };
}

function japanDateParts(){
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tokyo',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
 return {month:parts.find(x=>x.type==='month').value,day:parts.find(x=>x.type==='day').value};
}
function currentParentPin(){const p=japanDateParts();return `${p.month}${p.day}`;}
async function parentPinPrompt(){
 // Use an in-app PIN screen instead of the browser's native prompt().
 // Some browsers suppress repeated prompt() dialogs after the first use.
 root.innerHTML=`<section class="panel history-panel" style="max-width:460px;margin:8vh auto;text-align:center"><span class="eyebrow">PARENT AUTHENTICATION</span><div class="bilingual-heading"><h1>保護者PIN入力</h1><span>PARENT AUTHENTICATION</span></div><form id="parentPinForm"><input id="parentPinInput" class="text-answer" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="off" placeholder="4桁のPIN" aria-label="保護者PIN" style="text-align:center;letter-spacing:.35em;max-width:220px;margin:12px auto"/><p id="parentPinError" role="alert" style="color:#b42318;min-height:1.5em"></p><div class="actions" style="justify-content:center"><button class="primary" type="submit">認証する</button><button class="secondary" type="button" id="cancelParentPin">キャンセル</button></div></form></section>`;
 const input=document.getElementById('parentPinInput');
 input.focus();
 document.getElementById('parentPinForm').onsubmit=async e=>{
  e.preventDefault();
  const entered=input.value.trim();
  if(!/^\d{4}$/.test(entered)){document.getElementById('parentPinError').textContent='4桁の数字を入力してください。';input.focus();return;}
  if(entered!==currentParentPin()){document.getElementById('parentPinError').textContent='PINが一致しません。もう一度確認してください。';input.value='';input.focus();return;}
  await parentPage();
 };
 document.getElementById('cancelParentPin').onclick=settingsPage;
}
async function parentPage(){
 root.innerHTML=`<section class="panel history-panel"><span class="eyebrow">PARENT CONTROL</span><div class="bilingual-heading"><h1>保護者メニュー</h1><span>PARENT MENU</span></div><div class="parent-menu"><button class="mode" id="parentGoals">🎯　学習目標設定</button><button class="mode" id="parentBoneCount">🦴　骨本数の手動設定</button><button class="mode" id="parentRecords">▤　成績・学習記録</button><button class="mode" id="parentPdf">▧　成績表PDF出力</button><button class="mode" id="parentBackup">💾　学習データのバックアップ</button><button class="mode" id="parentData">📚　教材データ確認</button></div><div class="actions"><button class="primary" id="parentBack">ホームへ戻る</button></div></section>`;
 document.getElementById('parentGoals').onclick=goalsPage;
 document.getElementById('parentBoneCount').onclick=parentBoneCountPage;
 document.getElementById('parentRecords').onclick=reportPage;
 document.getElementById('parentPdf').onclick=()=>reportPage(true);
 document.getElementById('parentBackup').onclick=backupPage;
 document.getElementById('parentData').onclick=()=>alert('現在の教材はcontent/catalog.jsonに登録されています。教材管理画面は後続バージョンで追加します。');
 document.getElementById('parentBack').onclick=home;
}

async function parentBoneCountPage(){
 const ledger=await getBoneLedger();
 root.innerHTML=`<section class="panel history-panel scroll-page"><span class="eyebrow">BONE BALANCE</span><div class="bilingual-heading"><h1>骨本数の手動設定</h1><span>MANUAL BONE COUNT</span></div><p class="muted">過去の骨データが失われた場合などに、現在の累計骨本数を手動で設定できます。</p><div class="bone-total"><img class="bone-icon bone-icon-total" src="assets/bone-original.png" alt=""><span class="bone-multiply">×</span><strong id="manualBoneCurrent">${Number(ledger.balance)||0}</strong></div><label class="setting-row" for="manualBoneInput"><span><b>設定する累計骨本数</b><small class="muted" style="display:block">0以上の整数を入力してください。</small></span><input id="manualBoneInput" type="number" min="0" step="1" inputmode="numeric" value="${Number(ledger.balance)||0}" style="width:120px"></label><p class="muted">保存すると累計骨本数が入力値に置き換わります。週間ログインスタンプや過去の獲得履歴は変更しません。</p><div class="actions"><button class="primary" id="saveManualBone">この本数に設定</button><button class="secondary" id="manualBoneBack">保護者メニューへ戻る</button></div></section>`;
 document.getElementById('manualBoneBack').onclick=parentPage;
 document.getElementById('saveManualBone').onclick=async()=>{
  const input=document.getElementById('manualBoneInput'),value=Number(input.value);
  if(!Number.isSafeInteger(value)||value<0){alert('0以上の整数を入力してください。');return;}
  const current=await getBoneLedger(),previous=Number(current.balance)||0;current.balance=value;current.entries=current.entries||[];
  current.entries.push({type:'manual-adjustment',amount:value-previous,date:new Date().toISOString(),dateKey:localDateKey(),reason:`累計骨本数を${value}本に手動設定`});
  await put('settings',current);await refreshBoneBalance();
  alert(`累計骨本数を${value}本に設定しました。`);parentBoneCountPage();
 };
}

async function backupPage(){
 root.innerHTML=`<section class="panel history-panel"><span class="eyebrow">BACKUP & RESTORE</span><h1>学習データのバックアップ</h1><p class="muted">学習履歴・習得度・骨・設定・目標をJSONファイルに保存します。教材データは含みません。</p><div class="actions"><button class="primary" id="exportBackup">バックアップを書き出す</button><label class="secondary file-label">バックアップから復元<input type="file" id="importBackup" accept=".json,application/json" hidden></label><button class="secondary" id="backupBack">保護者メニューへ戻る</button></div><p class="muted">復元すると、この端末の学習記録・設定は選択したバックアップの内容に置き換わります。実行前に現在のデータもバックアップしてください。</p></section>`;
 document.getElementById('backupBack').onclick=parentPage;
 document.getElementById('exportBackup').onclick=async()=>{
  const data={app:'ObakenuStudy',schemaVersion:1,exportedAt:new Date().toISOString(),stores:{}};
  for(const name of ['history','questionStats','settings','contentMeta'])data.stores[name]=await getAll(name);
  const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob),link=document.createElement('a');
  link.href=url;link.download=`ObakenuStudy_Backup_${localDateKey()}.json`;link.click();URL.revokeObjectURL(url);
 };
 document.getElementById('importBackup').onchange=async e=>{
  const file=e.target.files?.[0];if(!file)return;
  try{
   const data=JSON.parse(await file.text());
   if(data.app!=='ObakenuStudy'||![1,2].includes(data.schemaVersion)||!data.stores||!Array.isArray(data.stores.history)||!Array.isArray(data.stores.questionStats)||!Array.isArray(data.stores.settings)||(data.stores.contentMeta!==undefined&&!Array.isArray(data.stores.contentMeta)))throw new Error('バックアップ形式が正しくありません。');
   if(!confirm('現在の学習記録・設定をバックアップ内容で置き換えます。復元前のバックアップはありますか？'))return;
   for(const name of ['history','questionStats','settings','contentMeta']){
    const store=tx(name,'readwrite');await new Promise((resolve,reject)=>{const req=store.clear();req.onsuccess=resolve;req.onerror=()=>reject(req.error)});
    for(const row of data.stores[name]||[])await put(name,row);
   }
   alert('バックアップを復元しました。アプリを再読み込みします。');location.reload();
  }catch(err){alert(`復元できませんでした：${err.message}`)}
 };
}
async function settingsPage(){const saved=await getOne('settings','appSettings');if(saved?.value)settings={...settings,...saved.value};root.innerHTML=`<section class="panel"><span class="eyebrow">PARENT / APP SETTINGS</span><div class="bilingual-heading"><h1>設定</h1><span>SETTINGS</span></div><div class="actions"><button class="secondary" id="parentAccess">🔒　保護者メニュー</button></div><label class="setting-row" for="bgmEnabled"><span><b>オープニングBGM</b><small class="muted" style="display:block">アプリ起動時のBGM再生（初期設定：ON）</small></span><input type="checkbox" id="bgmEnabled" ${settings.bgm!==false?'checked':''}></label><p class="muted">オープニングアニメーションはアプリ起動時に毎回再生されます。BGMをOFFにすると動画のみ再生します。</p><div class="actions"><button class="primary" id="settingsBack">ホームへ戻る</button></div></section>`;document.getElementById('parentAccess').onclick=parentPinPrompt;document.getElementById('bgmEnabled').onchange=async e=>{settings.bgm=e.target.checked;await put('settings',{key:'appSettings',value:{...settings}})};document.getElementById('settingsBack').onclick=home;}
async function opening(){
 const bgmOn=settings.bgm!==false;
 // 最初の画面タップを再生許可として利用し、動画とBGMを同時に開始する。
 // 自動再生は行わず、案内表示や追加ボタンも設けない。
 root.innerHTML=`<section class="opening-screen" aria-label="オープニング"><video id="openingVideo" poster="assets/opening-poster.webp" playsinline webkit-playsinline preload="metadata" disablepictureinpicture><source src="assets/opening.mp4" type="video/mp4"></video></section>`;
 const v=document.getElementById('openingVideo');
 v.controls=false;
 v.autoplay=false;
 v.muted=!bgmOn;
 v.volume=1;
 let done=false, started=false, openingTimer=0;
 const removeStartListeners=()=>{
   document.removeEventListener('pointerdown',startOpening,true);
   document.removeEventListener('touchstart',startOpening,true);
   document.removeEventListener('keydown',startOpening,true);
 };
 const finish=()=>{
   if(done)return;
   done=true;
   removeStartListeners();
   home();
 };
 function startOpening(){
   if(done||started)return;
   started=true;
   removeStartListeners();
   // BGM設定がOFFなら動画のみ、ONなら音声付きで再生する。
   v.muted=!bgmOn;
   const p=v.play();
   if(p&&typeof p.catch==='function'){
     p.catch(()=>{
       // 再生拒否・読み込み失敗時に固まらないようホームへ戻す。
       finish();
     });
   }
 }
 v.addEventListener('ended',finish,{once:true});
 v.addEventListener('stalled',()=>{openingTimer=setTimeout(finish,12000);},{once:true});
 v.addEventListener('playing',()=>clearTimeout(openingTimer));
 openingTimer=setTimeout(()=>{if(!started)finish();},45000);
 v.addEventListener('error',finish,{once:true});
 document.addEventListener('pointerdown',startOpening,true);
 document.addEventListener('touchstart',startOpening,true);
 document.addEventListener('keydown',startOpening,true);
}
async function init(){try{await openDB();const saved=await getOne('settings','appSettings');if(saved?.value)settings={...settings,...saved.value};const response=await fetch('./content/catalog.json?v=obakenu-v4.8-rika02-audit');if(!response.ok)throw new Error('教材カタログを読み込めません');catalog=await response.json();await opening()}catch(e){root.innerHTML=`<section class="panel"><h1>起動できませんでした</h1><p>${esc(e.message)}</p><button class="primary" onclick="location.reload()">再読み込み</button></section>`}}
if('serviceWorker'in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(e=>console.error('SW registration failed',e)))}
init();
