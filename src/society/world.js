import {tally} from './voting.js';
export function updateWorld(s){
 const counts=new Map(),trust=new Map();
 for(const a of s.agents)if(a.status==='active'){counts.set(a.community,(counts.get(a.community)??0)+1);trust.set(a.community,(trust.get(a.community)??0)+a.trust)}
 for(const c of s.communities){
  const n=counts.get(c.id)??0,old=c.population??n,previous=c.stage;
  c.status=n?'active':'dissolved';c.population=n;c.lastTrust=n?(trust.get(c.id)??0)/n:0;
  c.stage=!n?'崩壊':previous==='崩壊'?'再建':n<old*.7?'分裂':n>old?'成長':n<3?'成立':s.turn-c.formed>=50?'成熟':'停滞';
 }
}
export function mergeCommunities(s,from,to,votes){
 if(from===to||from.status!=='active'||to.status!=='active'||!tally(votes,from.policy,from.threshold).passed)return null;
 for(const a of s.agents)if(a.community===from.id){a.community=to.id;a.exitHistory.push({turn:s.turn,reason:'integration',community:from.id})}
 to.treasury+=from.treasury;from.treasury=0;from.status='dissolved';from.stage='統合';
 return {type:'integration',from:from.id,to:to.id};
}
export function cooperateCommunities(s,a,b,amount){
 if(a===b||a.status!=='active'||b.status!=='active'||amount<=0||a.treasury<amount)return null;
 a.treasury-=amount;b.treasury+=amount;return {type:'communityCooperation',from:a.id,to:b.id,amount};
}

