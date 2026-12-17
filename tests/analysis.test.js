import test from 'node:test';
import assert from 'node:assert/strict';
import {createState} from '../src/core/gameState.js';
import {Engine} from '../src/core/engine.js';
import {traits,traitNames} from '../src/agents/traits.js';
import {Random} from '../src/core/random.js';
import {networkStructure} from '../src/society/networkMetrics.js';
import {monteCarlo} from '../src/analytics/monteCarlo.js';
import {decide} from '../src/strategies/decisionEngine.js';
import {classify} from '../src/analytics/societyClassifier.js';

test('all network topologies and trait distributions create valid populations',()=>{
 for(const network of ['random','small-world','hub','distributed','faction']){
  const s=createState({population:100,network,traitDistribution:'uniform',outlierRate:1});
  assert.equal(s.agents.length,100);assert.ok(s.network.edges.size>0);
  const m=networkStructure(s.network,s.agents.map(a=>a.id),8);
  assert.ok(m.clustering>=0&&m.clustering<=1);assert.ok(m.meanPath===null||m.meanPath>=1);
  for(const a of s.agents)for(const k of traitNames)assert.ok(a.traits[k]>=0&&a.traits[k]<=1);
 }
 const t=traits(new Random(9),'normal',{generosity:.99});assert.equal(t.generosity,.99);
});
test('decision modes respect moral constraints and combinations',()=>{
 const s=createState({population:2}),a=s.agents[0];
 a.principles=['give','noRetaliation'];a.decisionMode='max';a.components=['S14'];
 const d=decide(a,{target:s.agents[1],trust:.2,perceived:0,communityTrust:.5},s.r);
 assert.equal(d.action.type,'gift');assert.equal(d.action.amount,.25);
});
test('uniform boundary scenarios run without invalid resources',()=>{
 for(const strategy of ['S01','S02','S04']){
  const s=createState({population:10,precision:0,production:0,decay:1,learning:false,expulsion:false});
  for(const a of s.agents){a.strategy=strategy;a.decisionMode='habit';a.principles=[]}
  const e=new Engine(s);for(let i=0;i<5;i++)e.step();
  assert.ok(s.agents.every(a=>Number.isFinite(a.wealth)&&a.wealth>=0));
 }
});
test('Monte Carlo uses actual independent seeded simulations',()=>{
 const r=monteCarlo({population:8,turnLimit:4},3,[1,2,3]);
 assert.equal(r.results.length,3);assert.equal(r.totalRent.n,3);
 assert.deepEqual(r,monteCarlo({population:8,turnLimit:4},3,[1,2,3]));
});
test('cooperation without gifts is not classified as collapse',()=>{
 assert.equal(classify({population:10,totalRent:0,meanWealth:20,trust:.8,cooperation:1,exitDifference:0,qualityCorrelation:null,expulsionRate:0,giftShare:0}),'協力型');
});

