import {performance} from 'node:perf_hooks';
import {writeFileSync} from 'node:fs';
import {createState} from '../src/core/gameState.js';
import {Engine} from '../src/core/engine.js';
const sizes=process.argv.slice(2).map(Number);if(!sizes.length)sizes.push(100,500,1000,5000,10000);
const rows=[];
for(const population of sizes){
 if(global.gc)global.gc();
 const start=performance.now(),s=createState({population,seed:42,historyLimit:10}),init=performance.now()-start;
 const e=new Engine(s),t=performance.now();e.step();const step=performance.now()-t;
 rows.push({population,initMs:Math.round(init),stepMs:Math.round(step),heapMiB:Math.round(process.memoryUsage().heapUsed/1048576),active:s.stats.at(-1)?.population});
 console.log(rows.at(-1));
}
writeFileSync('BENCHMARK.md','# ベンチマーク\n\n実行環境: '+process.platform+' / '+process.arch+' / Node '+process.version+'\n\n各人口で初期化と 1 ターンを計測。単一実行の値です。ブラウザ描画時間は含みません。\n\n| 人口 | 初期化 ms | 1ターン ms | 使用ヒープ MiB | 活動人数 |\n|---:|---:|---:|---:|---:|\n'+rows.map(r=>Object.values(r).join(' | ')).map(r=>'| '+r+' |').join('\n')+'\n');

