import {writeFileSync} from 'node:fs';
import {createState,restore,snapshot} from '../src/core/gameState.js';
import {Engine} from '../src/core/engine.js';
import {interval} from '../src/analytics/experiment.js';
import {dynamics} from '../src/analytics/statistics.js';
const cases=[
 ['無償贈与・低精度',{giftRate:.8,precision:.1}],
 ['無償贈与・高精度',{giftRate:.8,precision:1}],
 ['追放なし',{expulsion:false}],
 ['追放あり',{expulsion:true}],
 ['移住なし',{migration:false}],
 ['移住あり',{migration:true}],
 ['維持費低',{maintenance:1}],
 ['維持費高',{maintenance:6}]
];
const rows=[];
for(const [name,config] of cases){
 const results=[];
 for(const seed of [11,22,33]){
  const e=new Engine(createState({population:60,turnLimit:40,seed,...config}));
  for(let i=0;i<40;i++)e.step();
  const m=e.state.stats.at(-1);results.push(m);
 }
 rows.push({name,...Object.fromEntries(['population','totalRent','trust','exitDifference','normalizedDiversity'].map(k=>[k,interval(results.map(m=>m[k]??0)).mean]))});
}
const e=new Engine(createState({population:60,seed:42}));for(let i=0;i<10;i++)e.step();const saved=snapshot(e.state),branches=[];
for(const [name,change] of [['baseline',{}],['no expulsion',{expulsion:false}],['accurate information',{precision:1}],['no learning',{learning:false}]]){
 const s=restore(saved);Object.assign(s.config,change);const b=new Engine(s);for(let i=0;i<20;i++)b.step();branches.push({name,...Object.fromEntries(['population','totalRent','trust','exitDifference'].map(k=>[k,s.stats.at(-1)[k]]))});
}
const h=new Engine(restore(saved));for(let i=0;i<10;i++){h.state.config.precision=1-i/10;h.step()}for(let i=0;i<10;i++){h.state.config.precision=i/10;h.step()}
const round=x=>typeof x==='number'?x.toFixed(3):x;
const table=(arr,keys)=>'| '+keys.join(' | ')+' |\n| '+keys.map(()=> '---').join(' | ')+' |\n'+arr.map(r=>'| '+keys.map(k=>round(r[k])).join(' | ')+' |').join('\n');
writeFileSync('VALIDATION_REPORT.md','# 検証記録\n\n## 実行\n\n`npm test` で単体・統合・境界・反証テストを実行します。\n`node scripts/validate-experiments.js` で以下の比較を再生成できます。\n\n## シード比較\n\n人口60、40ターン、シード11・22・33の平均です。小標本の探索結果で、一般的な因果関係を証明しません。\n\n'+table(rows,['name','population','totalRent','trust','exitDifference','normalizedDiversity'])+'\n\n## 同一状態からの分岐\n\n10ターン目を保存し、20ターン進めた結果です。\n\n'+table(branches,['name','population','totalRent','trust','exitDifference'])+'\n\n## 往復パラメータ実験\n\n精度を下降・上昇させた20ターンの信用変化点です。履歴依存性の検討には追加シードと長期実験が必要です。\n\n```json\n'+JSON.stringify(dynamics(h.state.stats),null,2)+'\n```\n\n## ブラウザ\n\n画面操作テストは `npm run test:browser` を使用します。Chrome と WebKit のローカル実行を確認しました。Windows の Playwright Firefox は mozglue の SideBySide エラーで起動できませんでした。Linux の CI で Firefox を検証します。Chrome ではサービスワーカーのオフライン再読込も検証します。\n');
console.log('Validation report written',rows.length,'conditions');

