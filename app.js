const root=document.getElementById('app');
const connection=document.getElementById('connectionState');
const sample=[
 {q:'日本で一番高い山は？',c:['北岳','富士山','槍ヶ岳','奥穂高岳'],a:1,hint:'日本の中央部にある、標高が最も高い山を思い出そう。'},
 {q:'水が氷になる温度は？（標準的な気圧）',c:['0℃','10℃','50℃','100℃'],a:0,hint:'水が凍り始める温度を思い出そう。'},
 {q:'地球が太陽のまわりを回ることを何という？',c:['自転','公転','回転','移動'],a:1,hint:'地球自身が回る動きと、太陽の周りを回る動きを区別しよう。'}
];
const messages=['一意専心 — 一つのことに集中して取り組もう！','初志貫徹 — 決めた目標を最後までやり抜こう！','七転八起 — 失敗しても、何度でも挑戦しよう！','日進月歩 — 少しずつでも、毎日成長していこう！','温故知新 — 復習から新しい発見を見つけよう！','切磋琢磨 — 努力を重ねて、さらに成長しよう！'];
let subject='理科',index=0,selected=null,answers=[],activeQuestions=[],hintOpen=false;
function updateConnection(){connection.textContent=navigator.onLine?'オンライン':'オフライン';}
window.addEventListener('online',updateConnection);window.addEventListener('offline',updateConnection);updateConnection();
function home(){
 const msg=messages[Math.floor(Math.random()*messages.length)];
 root.innerHTML=`<section class="home-screen">
 <div class="home-hero"><img src="assets/home-hero.png" alt="オバケーヌ Studyの学習風景"></div>
 <div class="home-heading"><span>LEARNING MENU</span><h1>学習する教科</h1></div>
 <div class="subjects">
 ${[['理科','⚗️','SCIENCE'],['社会','🏛️','SOCIAL STUDIES'],['算数','📐','MATHEMATICS'],['国語','📚','JAPANESE']].map(([n,i,e])=>`<button class="subject" data-s="${n}"><span class="subject-icon">${i}</span><b>${n}</b><small>${e}</small><i>›</i></button>`).join('')}
 </div>
 <div class="home-bottom"><div class="message"><img src="assets/message-icon.png" alt=""><div><b>TODAY'S MESSAGE</b><p>${msg}</p></div></div><div class="home-tools"><button class="tool-button" id="showHistory">▣　学習記録</button><button class="tool-button" id="showHistory2">▤　成績確認</button></div></div>
 </section>`;
 root.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{subject=b.dataset.s;modes();});
 document.getElementById('showHistory').onclick=history;
 document.getElementById('showHistory2').onclick=history;
}
function modes(){
 root.innerHTML=`<section class="panel mode-panel"><div class="screen-brand">オバケーヌ <em>Study</em></div><p class="eyebrow">${subject}</p><h1>学習モード</h1><p class="muted">取り組み方を選んでください。</p>
 <div class="mode-list"><button class="mode" id="start"><span>📖</span><div><b>最初から</b><small>単元の問題を順番にすべて解く</small></div><i>›</i></button><button class="mode" id="random"><span>🔀</span><div><b>ランダム</b><small>問題の順番を入れ替えて出題</small></div><i>›</i></button></div>
 <div class="actions"><button class="secondary" id="back">教科選択に戻る</button></div></section>`;
 document.getElementById('start').onclick=()=>begin(false);
 document.getElementById('random').onclick=()=>begin(true);
 document.getElementById('back').onclick=home;
}
function begin(random){answers=[];index=0;selected=null;hintOpen=false;activeQuestions=random?[...sample].sort(()=>Math.random()-.5):[...sample];quiz();}
function quiz(){
 const q=activeQuestions[index];
 root.innerHTML=`<section class="quiz-layout"><div class="quiz-main"><div class="q-meta"><span>${subject}　｜　問題 ${index+1} / ${activeQuestions.length}</span><span>正解 ${answers.filter((a,i)=>a===activeQuestions[i].a).length} 問</span></div><div class="progress"><span style="width:${(index/activeQuestions.length)*100}%"></span></div><h1 class="question">${q.q}</h1><div class="choices">${q.c.map((v,i)=>`<button class="choice ${selected===i?'selected':''} ${selected!==null&&i===q.a?'correct':''} ${selected===i&&selected!==q.a?'wrong':''}" data-choice="${i}"><b>${String.fromCharCode(65+i)}</b>${v}${selected!==null&&i===q.a?'<strong>✓</strong>':''}</button>`).join('')}</div><div id="feedback">${selected!==null?`<div class="feedback ${selected===q.a?'good':'bad'}"><b>${selected===q.a?'正解！':'おしい！'}</b>${selected===q.a?'':`　正解は「${q.c[q.a]}」です。`}</div>`:''}</div><div class="quiz-actions"><button class="secondary" id="exit">モード選択に戻る</button><button class="primary" id="next" ${selected===null?'disabled':''}>${index===activeQuestions.length-1?'結果を見る':'次の問題へ'}　›</button></div></div><aside class="hint-panel"><div><span class="eyebrow">HINT</span><h2>考えるヒント</h2><p>${hintOpen?q.hint:'ヒントを見ると、考える方向をつかめます。'}</p></div><button class="secondary" id="hint">${hintOpen?'ヒントを表示中':'ヒントを見る'}</button><button class="secondary home-return" id="home">ホームへ戻る</button></aside></section>`;
 root.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{if(selected!==null)return;selected=Number(b.dataset.choice);quiz();});
 document.getElementById('hint').onclick=()=>{hintOpen=true;quiz();};
 document.getElementById('next').onclick=()=>{if(selected===null)return;answers.push(selected);if(index<activeQuestions.length-1){index++;selected=null;hintOpen=false;quiz();}else finish();};
 document.getElementById('exit').onclick=modes;
 document.getElementById('home').onclick=home;
}
async function openDB(){return new Promise((resolve,reject)=>{const r=indexedDB.open('obakenu-pwa-test',1);r.onupgradeneeded=()=>r.result.createObjectStore('history',{keyPath:'id',autoIncrement:true});r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
async function saveRecord(record){const db=await openDB();return new Promise((resolve,reject)=>{const tx=db.transaction('history','readwrite');tx.objectStore('history').add(record);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);});}
async function readRecords(){const db=await openDB();return new Promise((resolve,reject)=>{const r=db.transaction('history').objectStore('history').getAll();r.onsuccess=()=>resolve(r.result.reverse());r.onerror=()=>reject(r.error);});}
async function finish(){
 const correct=answers.filter((a,i)=>a===activeQuestions[i].a).length;
 const record={subject,correct,total:activeQuestions.length,score:Math.round(correct/activeQuestions.length*100),date:new Date().toLocaleString('ja-JP')};
 await saveRecord(record);
 root.innerHTML=`<section class="panel result-panel"><span class="eyebrow">STUDY RESULT</span><h1>学習結果</h1><p class="muted">${subject}</p><div class="score-main"><strong>${record.score}</strong><span>点</span></div><div class="result-grid"><div class="stat"><strong>${correct}</strong>正解</div><div class="stat"><strong>${record.total-correct}</strong>不正解</div><div class="stat"><strong>${record.total}</strong>出題数</div></div><p class="saved">✓ 学習記録を保存しました</p><div class="actions"><button class="secondary" id="tohome">ホームへ戻る</button><button class="primary" id="again">もう一度挑戦</button></div></section>`;
 document.getElementById('tohome').onclick=home;document.getElementById('again').onclick=()=>begin(false);
}
async function history(){
 const rows=await readRecords();
 root.innerHTML=`<section class="panel history-panel"><span class="eyebrow">STUDY RECORD</span><h1>学習記録</h1><p class="muted">この端末に保存された学習履歴です。</p><div class="history-list">${rows.length?rows.map(r=>`<div class="history-item"><span>${r.date}　${r.subject}</span><b>${r.score}%（${r.correct}/${r.total}）</b></div>`).join(''):'<p class="muted">まだ記録がありません。</p>'}</div><div class="actions"><button class="primary" id="homeback">ホームへ戻る</button></div></section>`;
 document.getElementById('homeback').onclick=home;
}
if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(e=>console.error('SW registration failed',e)));}
home();
