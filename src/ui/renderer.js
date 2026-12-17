import {setupMultiplayer} from './multiplayer.js';
import {scatter,histogram} from './distributions.js';
import {turnDelay} from '../core/clock.js';
import {parallelExperiments} from '../analytics/parallel.js';
import {threshold} from '../analytics/threshold.js';
import {dashboard,format} from './dashboard.js';
import {chart,bars} from './charts.js';
import {NetworkView} from './networkView.js';
import {inspect} from './inspector.js';
import {scenarios} from '../scenario.js';
import {actions} from '../player.js';
import {csv,download} from '../storage/export.js';
import {localSave,localLoad,indexedSave,indexedLoad} from '../storage/storage.js';
const $=id=>document.getElementById(id);
const worker=new Worker(new URL('../core/worker.js',import.meta.url),{type:'module'});
let seq=0,view=null,selected=0,running=false,timer=null,busy=false,lastDraw=0;
let frame=null;const visible=new Set(['network','chart']);
const observer=new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting)visible.add(e.target.id);else visible.delete(e.target.id)}if(visible.size)draw()});
observer.observe($('network'));observer.observe($('chart'));
const pending=new Map();
function status(t){$('status').textContent=t}
function request(type,extra={}){return new Promise((resolve,reject)=>{const id=++seq;pending.set(id,{resolve,reject});worker.postMessage({id,type,selected,...extra})})}
worker.onmessage=({data:d})=>{const p=pending.get(d.id);if(!p)return;pending.delete(d.id);if(d.error){p.reject(Error(d.error));return}if(d.view){view=d.view;render()}p.resolve(d.result)};
worker.onerror=e=>{status('実行エラー');for(const p of pending.values())p.reject(Error(e.message));pending.clear();pause()};
const guard=fn=>async()=>{try{await fn()}catch(e){status('エラー');$('result').textContent=e.message;console.error(e)}};
const map=new NetworkView($('network'),id=>{selected=id;$('selected').textContent='#'+String(id).padStart(3,'0');guard(()=>request('inspect'))()});
const colors={totalRent:'#69dfc1',trust:'#55b6c8',population:'#b197fc',meanWealth:'#f6bf68',cooperation:'#69dfc1'};
function draw(){if(!view||frame!==null)return;frame=requestAnimationFrame(()=>{
 frame=null;if(document.hidden)return;
 if(visible.has('network'))map.draw(view,selected,$('layer').value);
 if(!visible.has('chart'))return;
 const key=$('series').value;
 if(key==='scatter')scatter($('chart'),view.scatter??[]);
 else if(key==='wealthBins')histogram($('chart'),view.stats.at(-1)?.wealthBins??[]);
 else chart($('chart'),view.stats,[{key,color:colors[key]??'#69dfc1'}]);
})}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)draw()});
function render(){if(!view)return;const m=view.stats.at(-1);$('turn').textContent=String(view.turn).padStart(4,'0');dashboard($('metrics'),view);bars($('bars'),m?.strategies);const mode=$('mode').value;let agent=view.inspector;if(mode!=='observer'&&mode!=='sandbox'&&selected!==Number($('playerId').value)){const a=view.agents.find(a=>a.id===selected);agent=a?{...a,wealth:undefined,contribution:undefined,lastAction:undefined,strategy:'非公開',trust:undefined}:null}inspect($('inspector'),agent);
 $('observedThreshold').textContent=m?'実測入力による推定 T* '+(m.criticalTrust==null?'定義不可':format(m.criticalTrust,3))+' · 協力者の平均信用 '+format(m.cooperatorTrust,2)+' / 非協力者 '+format(m.freeRiderTrust,2):'ターン進行後に実測値を表示します。';
 const events=$('events');events.replaceChildren();for(const e of [...view.events].reverse().slice(0,45)){const row=document.createElement('div');row.className='event';const t=document.createElement('time');t.textContent=String(e.turn).padStart(4,'0');const text=document.createElement('span');text.textContent=e.type+' · '+[e.from!==undefined?'#'+e.from:'',e.to!==undefined?'#'+e.to:'',e.target!==undefined?'#'+e.target:'',e.agent!==undefined?'#'+e.agent:'',e.amount!==undefined?format(e.amount):''].filter(Boolean).join(' → ');row.append(t,text);events.append(row)}
 const frames=$('frames'),old=frames.value;frames.replaceChildren(...view.frames.map(t=>new Option(String(t),String(t))));if(view.frames.map(String).includes(old))frames.value=old;
 const ballots=$('ballots');ballots.replaceChildren();for(const p of view.proposals??[]){const line=document.createElement('p');line.textContent='投票中 · 提案 #'+p.id+' / 対象 #'+p.target;ballots.append(line)}
 for(const o of view.offers??[]){const line=document.createElement('p');line.textContent='交換提案 · #'+o.from+' → #'+o.to+' / '+format(o.amount)+' 対価 '+format(o.price);ballots.append(line)}
 const now=performance.now();if(now-lastDraw>40||!running){draw();lastDraw=now}if(view.ended){pause();status('終了')}else status(running?'実行中 · '+(m?.classification??'観測中'):'準備完了')}
function pause(){running=false;clearTimeout(timer);$('play').textContent='▶ 開始'}
async function tick(){if(!running||busy)return;busy=true;try{const speed=$('speed').value;await request('step',{count:speed==='fast'?20:1});if(view?.turn%50===0){const json=await request('save');try{await indexedSave('auto',json)}catch{}}}catch(e){pause();status(e.message)}finally{busy=false;if(running)timer=setTimeout(tick,turnDelay($('speed').value))}}
$('play').onclick=guard(async()=>{if(running){pause();status('一時停止');return}if(view?.ended)return;running=true;$('play').textContent='Ⅱ 一時停止';await tick()});
$('step').onclick=guard(async()=>{pause();await request('step')});
$('reset').onclick=guard(async()=>{pause();await request('init',{scenario:$('scenario').value,config:settings()})});
function settings(){return {seed:Number($('seed').value),population:Number($('population').value),precision:Number($('precision').value),giftRate:Number($('giftRate').value),maintenance:Number($('maintenance').value),network:$('networkType').value,traitDistribution:$('traitDistribution').value,traitCorrelation:Number($('traitCorrelation').value),outlierRate:Number($('outlierRate').value),turnLimit:Number($('turnLimit').value),learning:$('learning').checked,expulsion:$('expulsion').checked,migration:$('migration').checked}}
$('apply').onclick=$('reset').onclick;
for(const name of Object.keys(scenarios))$('scenario').add(new Option(name,name));$('scenario').value='Sandbox';
function describe(){$('description').textContent=scenarios[$('scenario').value].description}
for(const [range,number] of [['precisionRange','precision'],['giftRange','giftRate']]){$(range).oninput=()=>$(number).value=$(range).value;$(number).oninput=()=>$(range).value=$(number).value}
$('scenario').onchange=()=>{describe();const preset=scenarios[$('scenario').value];for(const [key,fallback] of Object.entries({precision:.8,giftRate:.25,maintenance:2}))$(key).value=preset[key]??fallback;$('precisionRange').value=$('precision').value;$('giftRange').value=$('giftRate').value;$('expulsion').checked=preset.expulsion??true;$('migration').checked=preset.migration??true};describe();
$('speed').onchange=()=>{if(running){clearTimeout(timer);timer=setTimeout(tick,0)}};
$('layer').onchange=draw;$('series').onchange=draw;window.addEventListener('resize',draw);
$('networkAnalysis').onclick=guard(async()=>{$('networkResult').textContent=JSON.stringify(await request('network'),null,2)});
async function changeMode(){const mode=$('mode').value;$('playerPanel').hidden=['observer','sandbox'].includes(mode);$('designer').hidden=mode!=='designer';await request('mode',{mode,player:Number($('playerId').value)});render()}
$('mode').onchange=guard(changeMode);$('playerId').onchange=guard(changeMode);
for(const a of actions)$('action').add(new Option(({gift:'贈与',cooperate:'協力',defect:'非協力',negotiate:'交換を提案',accept:'交換を承諾',reject:'交換を拒否',limit:'提供制限',sanction:'制裁・警告',mediate:'調停',coalition:'連合形成',propose:'追放提案',vote:'投票',exit:'退出',migrate:'移住',found:'共同体設立'})[a],a));
$('send').onclick=guard(async()=>{await request('action',{player:Number($('playerId').value),action:$('action').value,options:{target:Number($('targetId').value),amount:Number($('amount').value),community:Number($('community').value),choice:$('choice').value,anonymous:$('giftVisibility').value==='anonymous',public:$('giftVisibility').value==='group',kind:$('sanctionKind').value,price:Number($('price').value)}});status('行動を予約しました')});
$('appeal').onclick=guard(async()=>{await request('appeal',{agent:Number($('playerId').value)});status('異議を審査しました')});
$('amend').onclick=guard(async()=>{await request('policy',{community:Number($('community').value),proposal:{policy:$('policy').value,distribution:$('distribution').value,ballotVisibility:$('visibility').value,minTrust:Number($('minTrust').value)}});status('制度変更を採決しました')});
let saved=null;
$('save').onclick=guard(async()=>{saved=await request('save');await indexedSave('manual',saved);try{localSave('manual',saved)}catch{}status('保存しました')});
$('load').onclick=guard(async()=>{pause();const json=await indexedLoad('manual')??localLoad('manual')??saved;if(!json)throw Error('保存データがありません');await request('load',{json});status('復元しました')});
$('json').onclick=guard(async()=>download('rent-state.json',await request('save'),'application/json'));
$('import').onclick=()=>$('file').click();
$('file').onchange=guard(async()=>{const f=$('file').files[0];if(f){pause();await request('load',{json:await f.text()});$('file').value=''}});
$('csv').onclick=guard(async()=>download('rent-statistics.csv',csv(view.stats),'text/csv;charset=utf-8'));
$('rewind').onclick=guard(async()=>{pause();await request('replay',{turn:Number($('frames').value)});status('過去の状態から分岐しました')});
async function compare(jobs,label){status('実験中');const results=await parallelExperiments(jobs);$('result').textContent=JSON.stringify({説明:label,結果:results.map((m,i)=>({条件:jobs[i].label??jobs[i].config,ターン:m.turn,レント:m.totalRent,信用:m.trust,人口:m.population,選択圧:m.exitDifference,多様性:m.normalizedDiversity}))},null,2);status('実験完了')}
$('batch').onclick=guard(()=>compare(Array.from({length:5},(_,i)=>({config:{...settings(),seed:settings().seed+i},turns:50})),'50ターン・5シード'));
$('sweep').onclick=guard(()=>{const key=$('sweepKey').value,values=key==='maintenance'?[0,2,4,6,8]:[0,.25,.5,.75,1];return compare(values.map(v=>({config:{...settings(),[key]:v},turns:50,label:{[key]:v}})),'50ターン・同一シード')});
$('counter').onclick=guard(async()=>{const json=await request('save');return compare([{label:'現行',config:{},json,turns:30},{label:'追放なし',config:{expulsion:false},json,turns:30},{label:'情報精度100%',config:{precision:1},json,turns:30},{label:'贈与を継続',config:{sustainGifts:true},json,turns:30},{label:'特別多数決',config:{policyOverride:'supermajority'},json,turns:30},{label:'条件付き協力戦略',config:{strategyOverride:'S03'},json,turns:30}],'現在状態から30ターン分岐')});
for(const [key,val] of Object.entries({k:4,d:1,m:1,eA:0,eF:0,beta:1,gamma:1})){const label=document.createElement('label');label.textContent=key;const input=document.createElement('input');input.type='number';input.step='any';input.value=val;input.id='th-'+key;label.append(input);$('thresholdInputs').append(label);input.oninput=thresholdDisplay}
function thresholdDisplay(){const values=Object.fromEntries(['k','d','m','eA','eF','beta','gamma'].map(k=>[k,Number($('th-'+k).value)]));const t=threshold(values);$('thresholdResult').textContent='信用の臨界点 T* = '+(t===null?'定義不可':t.toFixed(3))}thresholdDisplay();
let guideStep=0;
const guidePages=[...$('guide').querySelectorAll('p')];
function showGuide(){guideStep=0;paintGuide();$('guide').showModal()}
function paintGuide(){guidePages.forEach((p,i)=>p.hidden=i!==guideStep);$('guideProgress').textContent=(guideStep+1)+' / '+guidePages.length;$('guideNext').textContent=guideStep===guidePages.length-1?'完了':'次へ'}
$('help').onclick=showGuide;$('close').onclick=()=>$('guide').close();
$('guideNext').onclick=()=>{if(guideStep===guidePages.length-1)$('guide').close();else{guideStep++;paintGuide()}};
$('guidePrev').onclick=()=>{guideStep=Math.max(0,guideStep-1);paintGuide()};
$('titleOpen').onclick=()=>$('titleScreen').showModal();
$('titleStart').onclick=()=>$('titleScreen').close();
$('titleGuide').onclick=()=>{$('titleScreen').close();showGuide()};
$('titleScreen').addEventListener('close',()=>{try{localStorage.setItem('rent:titleSeen','1')}catch{}});
try{if(!localStorage.getItem('rent:titleSeen'))$('titleScreen').showModal()}catch{}
guard(()=>request('init',{scenario:'Sandbox',config:settings()}))();
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(console.warn);


setupMultiplayer(request);
