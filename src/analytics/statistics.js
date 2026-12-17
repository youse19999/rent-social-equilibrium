import {selection} from './adverseSelection.js';
import {networkMetrics} from '../society/networkMetrics.js';
import {threshold} from './threshold.js';
export function mean(xs){return xs.reduce((a,b)=>a+b,0)/(xs.length||1)}
export function gini(xs){if(!xs.length)return 0;const a=[...xs].sort((x,y)=>x-y),sum=a.reduce((x,y)=>x+y,0);return sum?a.reduce((s,v,i)=>s+(2*(i+1)-a.length-1)*v,0)/(a.length*sum):0}
export function entropy(counts){const n=counts.reduce((a,b)=>a+b,0);return n?-counts.filter(Boolean).reduce((s,c)=>s+c/n*Math.log(c/n),0):0}
export function statistics(s,events=[]){
 const active=s.agents.filter(a=>a.status==='active'),strategies={},rewards={};
 for(const a of active){strategies[a.strategy]=(strategies[a.strategy]??0)+1;const r=rewards[a.strategy]??[0,0];r[0]+=a.lastReward??0;r[1]++;rewards[a.strategy]=r}
 const gifts=events.filter(e=>e.type==='gift').reduce((n,e)=>n+e.amount,0);
 const net=networkMetrics(s.network,active.map(a=>a.id)),diversity=entropy(Object.values(strategies)),prev=s.stats.at(-1);
 const cooperation=active.filter(a=>['gift','cooperate','mediate'].includes(a.lastAction)).length/(active.length||1);
 const trust=mean(active.map(a=>a.trust));
 const expulsionRate=events.filter(e=>e.type==='expulsion').length/(active.length||1);
 const strategyRewards=Object.fromEntries(Object.entries(rewards).map(([k,[sum,n]])=>[k,sum/n]));
 const cooperators=active.filter(a=>['gift','cooperate','mediate'].includes(a.lastAction)),free=active.filter(a=>a.lastAction==='defect');
 const thresholdInputs={k:s.config.transactionCost,d:events.reduce((n,e)=>n+(['warning','restriction','mediation'].includes(e.type)?e.cost??0:0),0)/(active.length||1),
  m:mean(active.map(a=>a.traits.generosity))*.05, eA:mean(cooperators.map(a=>a.lastReward??0)),eF:mean(free.map(a=>a.lastReward??0)),beta:1,gamma:s.config.transactionCost};
 const criticalTrust=threshold(thresholdInputs);
 const sorted=active.map(a=>a.wealth).sort((a,b)=>a-b),bins=Array(8).fill(0),max=Math.max(1,sorted.at(-1)??1);
 for(const w of sorted)bins[Math.min(7,Math.floor(w/max*8))]++;
 const m={turn:s.turn,population:active.length,totalRent:gifts,meanWealth:mean(sorted),trust,contribution:mean(active.map(a=>a.contribution)),cooperation,diversity,normalizedDiversity:diversity/Math.log(18),strategies,strategyRewards,wealthGini:gini(sorted),wealthBins:bins,powerGini:gini(active.map(a=>a.position)),expulsions:events.filter(e=>e.type==='expulsion').length,expulsionRate,exits:events.filter(e=>e.type==='exit').length,communities:s.communities.filter(c=>c.status==='active').length,giftShare:gifts/(s.config.production*(active.length||1)+gifts||1),...selection(s.agents),network:net.centrality,events:events.length,
 criticalTrust,thresholdInputs,cooperatorTrust:mean(cooperators.map(a=>a.trust)),freeRiderTrust:mean(free.map(a=>a.trust)),
 trustVelocity:prev?trust-prev.trust:0,rentVelocity:prev?gifts-prev.totalRent:0,
 strategyTurnover:events.filter(e=>e.type==='strategy').length/(active.length||1),
 newStrategies:prev?Object.keys(strategies).filter(k=>!prev.strategies[k]).length:0,
 lostStrategies:prev?Object.keys(prev.strategies).filter(k=>!strategies[k]).length:0,
 rentConcentration:gini(active.map(a=>a.received)),dependency:active.length?Math.max(...active.map(a=>a.contribution))/(active.reduce((n,a)=>n+a.contribution,0)||1):0};
 return m;
}
export function dynamics(series){if(series.length<2)return {criticalTurns:[],recoveryTurns:[]};const criticalTurns=[],recoveryTurns=[];for(let i=1;i<series.length;i++){const d=series[i].trust-series[i-1].trust;if(d<-.05)criticalTurns.push(series[i].turn);if(d>.05)recoveryTurns.push(series[i].turn)}return {criticalTurns,recoveryTurns}}

