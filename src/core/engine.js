import {snapshot,restore,validate} from './gameState.js';
import {EventBus} from './eventBus.js';
import {clamp} from './random.js';
import {produce,consume,transactionCost} from '../economy/economy.js';
import {transferGift} from '../economy/gift.js';
import {distribute,distributionWeight} from '../economy/distribution.js';
import {decide} from '../strategies/decisionEngine.js';
import {customDecision} from '../strategies/custom.js';
import {learn} from '../strategies/learning.js';
import {remember,recall} from '../strategies/memory.js';
import {updateBelief} from '../society/belief.js';
import {observe,deliver,report} from '../society/information.js';
import {interact} from '../society/relationship.js';
import {updateTrust} from '../society/trust.js';
import {updateReputation} from '../society/reputation.js';
import {updatePower} from '../society/power.js';
import {formCoalition,pruneCoalitions,updateCoalitions} from '../society/coalition.js';
import {voteChoice,makeVote,tally} from '../society/voting.js';
import {expel} from '../society/expulsion.js';
import {sanction} from '../society/sanction.js';
import {migrate,exit} from '../society/migration.js';
import {found} from '../society/founding.js';
import {updateWorld,mergeCommunities,cooperateCommunities} from '../society/world.js';
import {offer,respond} from '../society/negotiation.js';
import {amend,policies,distributions,policyPreference} from '../society/governance.js';
import {statistics} from '../analytics/statistics.js';
import {classify} from '../analytics/societyClassifier.js';
export const isHuman=(s,id)=>s.player===id||(s.humans??[]).includes(id);

export class Engine {
 constructor(state){this.state=state;this.bus=new EventBus();this.previous=null;this.manual=new Map()}
 queue(id,action){if(!this.state.agents[id]||!action?.type)throw Error('Invalid action');this.manual.set(id,action)}
 propose(a,target){
  const s=this.state;
  if(!s.config.expulsion||!a||!target||a.id===target.id||a.status!=='active'||target.status!=='active'||a.community!==target.community||a.wealth<1)return null;
  s.proposals??=[];if(s.proposals.some(p=>p.target===target.id&&p.status==='open'))return null;
  a.wealth--;s.ledger.fees++;
  const p={id:s.nextProposal??0,proposer:a.id,target:target.id,community:a.community,turn:s.turn,status:'open',votes:{},reason:'participation review'};
  const c=s.communities.find(c=>c.id===a.community);let yes=0,no=0;
  for(const v of s.agents.filter(v=>v.status==='active'&&v.community===c.id&&v.id!==target.id&&!isHuman(s,v.id))){
   const choice=voteChoice(v,target,{trust:s.network.get(v.id,target.id).trust,majority:yes>no,policy:c.policy});
   p.votes[v.id]=choice;if(choice==='yes')yes++;if(choice==='no')no++;
  }
  s.nextProposal=p.id+1;s.proposals.push(p);return {type:'proposal',...p};
 }
 cast(voter,proposal,choice){
  const s=this.state,p=(s.proposals??[]).find(p=>p.status==='open'&&(p.id===proposal||p.target===proposal));
  if(!p||voter.status!=='active'||voter.community!==p.community||voter.id===p.target||!['yes','no','abstain','veto'].includes(choice))return null;
  p.votes[voter.id]=choice;return {type:'ballot',agent:voter.id,proposal:p.id,choice};
 }
 step(){
  const s=this.state;if(s.ended)return false;
  this.previous={turn:s.turn,agents:s.agents.map(a=>({id:a.id,wealth:a.wealth,status:a.status,community:a.community,trust:a.trust}))};
  s.turn++;deliver(s);const events=[],emit=e=>{if(e)events.push({...e,turn:s.turn})};
  const active=s.agents.filter(a=>a.status==='active'),groups=new Map(),communities=new Map(s.communities.map(c=>[c.id,c]));
  for(const [id,action] of this.manual){
   const a=s.agents[id];if(a?.status!=='exited')continue;
   if(action.type==='found')emit(found(s,a));
   if(action.type==='migrate'&&s.config.migration)emit(migrate(s,a,communities.get(action.community)));
  }
  for(const a of active){if(!groups.has(a.community))groups.set(a.community,[]);groups.get(a.community).push(a)}
  const counts={};for(const a of active)counts[a.lastAction??'cooperate']=(counts[a.lastAction??'cooperate']??0)+1;
  const majority=Object.entries(counts).sort((a,b)=>b[1]-a[1])[0]?.[0]??'cooperate';
  const contacts=new Map();
  for(const key of s.network.edges.keys()){
   const [u,v]=key.split(':').map(Number),a=s.agents[u],b=s.agents[v];
   if(a?.status!=='active'||b?.status!=='active'||a.community!==b.community)continue;
   if(!contacts.has(u))contacts.set(u,[]);contacts.get(u).push(b);
  }
  const plans=[],baseline=new Map(active.map(a=>[a.id,{wealth:a.wealth,trust:a.trust,position:a.position}]));
  for(const a of active){
   const group=groups.get(a.community);let b=group.length>1?group[s.r.int(group.length)]:null;
   if(contacts.get(a.id)?.length&&s.r.next()<.7)b=s.r.pick(contacts.get(a.id));
   if(b===a)b=group[(group.indexOf(a)+1)%group.length];if(b===a)b=null;
   const manual=this.manual.get(a.id);
   if(manual?.target!==undefined)b=s.agents[manual.target]?.status==='active'&&s.agents[manual.target].community===a.community&&manual.target!==a.id?s.agents[manual.target]:null;
   const direct=b?s.network.get(a.id,b.id).trust:.5;
   const trust=b?Math.max(0,Math.min(1,direct+Math.tanh(recall(a,b.id,s.turn))*.05)):direct;
   const ctx={target:b,trust,last:b?.lastAction??'cooperate',majority,communityTrust:a.trust,perceived:b?observe(a,b,s.config,s.r):0,policy:communities.get(a.community)?.policy};
   let d=decide(a,ctx,s.r,manual);
   if(s.config.forcedGift&&!manual&&b)d.action={type:'gift',amount:1};
   if(s.config.sustainGifts&&!manual&&b&&a.lastAction==='gift')d.action={type:'gift',amount:1};
   if(a.customStrategy&&!manual){d={id:'custom',action:customDecision(a.customStrategy,a,ctx),candidates:[]}}
   else if(isHuman(s,a.id)&&!manual)d={id:'human',action:{type:'wait'},candidates:[]};
   plans.push({a,b,d,ctx});
  }
  this.manual.clear();
  const cooperation=new Map([...groups].map(([id,members])=>[id,members.filter(a=>['gift','cooperate','mediate'].includes(a.lastAction)).length/Math.max(1,members.length)]));
  for(const a of active){
   s.ledger.produced+=produce(a,s.config,10*(cooperation.get(a.community)??0));
   a.contribution=0;a.claimed=0;a.received=0;
  }
  for(const {a,b,d,ctx} of plans){
   let type=d.action.type,e=null;
   if(a.restrictedUntil>s.turn)type='defect';
   if(!b&&['gift','cooperate','mediate','sanction','coalition'].includes(type))type='defect';
   if(type==='gift'&&b){
    const amount=s.config.production*s.config.giftRate*(d.action.amount??1)*(a.giftLimit??1);
    if(d.action.public){
     const recipients=groups.get(a.community).filter(x=>x.id!==a.id&&x.status==='active');
     const portions=distribute(Math.min(amount,a.wealth),recipients,communities.get(a.community).distribution,(x,m)=>distributionWeight(x,m,a.id,s.network));
     for(const p of portions){const gift=transferGift(s,a,s.agents[p.id],p.amount,{anonymous:!!d.action.anonymous});if(gift){emit(gift);if(!gift.anonymous)interact(s.network,a.id,p.id,'gift')}}
     e={type:'publicGift',from:a.id,amount:portions.reduce((n,p)=>n+p.amount,0)};
    }else e=transferGift(s,a,b,amount,{anonymous:!!d.action.anonymous});
    if(e&&e.type==='gift'&&!e.anonymous){
     interact(s.network,a.id,b.id,'gift');report(s,a.id,b.id,e.amount);
     remember(b,{turn:s.turn,other:a.id,type:'received',reward:1});updateBelief(b,a.id,true);
     const group=groups.get(a.community),witness=group[s.r.int(group.length)];
     if(witness!==a&&witness!==b)report(s,a.id,witness.id,e.amount);
    }
   }else if(type==='cooperate'&&b){
    const cost=Math.min(a.wealth,transactionCost(s.config,ctx.trust));
    a.wealth-=cost;s.ledger.fees+=cost;a.contribution+=cost;interact(s.network,a.id,b.id,'cooperate');e={type,from:a.id,to:b.id,cost};
   }else if(type==='defect'&&b){interact(s.network,a.id,b.id,'defect');updateBelief(b,a.id,false);e={type,from:a.id,to:b.id}}
   else if(type==='mediate'&&b){interact(s.network,a.id,b.id,'mediate');e=sanction(s,a,b,'mediation')}
   else if(type==='sanction'&&b){e=sanction(s,a,b,d.action.kind??'warning');if(e)interact(s.network,a.id,b.id,'sanction')}
   else if(type==='coalition'&&b){const c=formCoalition(s,[a.id,b.id],d.action.reason??'mutual');if(c){updatePower(a,.01);e={type,coalition:c.id,from:a.id,to:b.id}}}
   else if(type==='exit'){
    const alternatives=s.communities.filter(c=>c.id!==a.community&&c.status==='active'&&c.minTrust<=a.trust);
    if(!isHuman(s,a.id)&&s.config.migration&&alternatives.length&&s.r.next()<a.traits.foresight){
     const destination=alternatives.reduce((x,y)=>(x.lastTrust??.5)>(y.lastTrust??.5)?x:y);
     e=migrate(s,a,destination);
    }
    if(!e)e=exit(s,a);
   }
   else if(type==='found')e=found(s,a);
   else if(type==='migrate'&&s.config.migration)e=migrate(s,a,communities.get(d.action.community));
   else if(type==='propose')e=this.propose(a,b);
   else if(type==='vote')e=this.cast(a,d.action.proposal??d.action.target,d.action.choice);
   else if(type==='negotiate'&&b)e=offer(s,a,b,s.config.production*(d.action.amount??1),d.action.price??s.config.production*.5);
   else if((type==='accept'||type==='reject')&&b)e=respond(s,a,b.id,type==='accept');
   else if(type==='limit'){a.giftLimit=clamp(d.action.amount??.5);e={type:'limit',agent:a.id}}
   if(e&&['warning','restriction','mediation','reducePower','sever','stopGift'].includes(e.type))s.ledger.fees+=e.cost;
   a.lastAction=type;a.claimed=d.action.claim??a.contribution;
   a.lastDecision={selected:d.id,action:type,principles:d.principles??a.principles,observation:d.observation??{trust:ctx.trust,perceived:ctx.perceived,target:b?.id},candidates:d.candidates.map(c=>({id:c.id,action:c.action.type,score:c.score}))};
   if(e){emit(e);remember(a,{turn:s.turn,other:b?.id,type,reward:type==='defect'?-1:1})}
  }
  if(s.config.expulsion&&s.turn%10===0)for(const members of groups.values()){
   if(members.length<3)continue;const a=members[s.r.int(members.length)],b=members[s.r.int(members.length)];
   if(a!==b&&s.r.next()<a.traits.power*.5)emit(this.propose(a,b));
  }
  if(s.turn%25===0)for(const [id,members] of groups){
   if(members.length<3)continue;
   const proposer=members[s.r.int(members.length)];
   if(s.r.next()>proposer.traits.power*.5)continue;
   const c=communities.get(id),proposal=s.r.next()<.5?{policy:s.r.pick(policies)}:{distribution:s.r.pick(distributions)};
   const votes=members.map(a=>makeVote(a,policyPreference(a,c,proposal)));
   const result=tally(votes,c.policy,c.threshold);amend(c,proposal,result.passed);
   emit({type:'governance',community:id,proposer:proposer.id,proposal,result});
  }
  if(s.turn%50===0){
   const worlds=s.communities.filter(c=>c.status==='active');
   if(worlds.length>1){
    const from=s.r.pick(worlds),to=s.r.pick(worlds.filter(c=>c!==from));
    const members=s.agents.filter(a=>a.status==='active'&&a.community===from.id);
    if(members.length&&s.r.next()<.25){
     const votes=members.map(a=>makeVote(a,a.traits.loyalty> s.r.next()?'no':'yes'));
     emit(mergeCommunities(s,from,to,votes));
    }else if(from.treasury>0)emit(cooperateCommunities(s,from,to,Math.min(1,from.treasury)));
   }
  }
  for(const p of s.proposals??[]){
   if(p.status!=='open'||p.turn>=s.turn)continue;
   const c=communities.get(p.community),target=s.agents[p.target];
   if(!c||target?.status!=='active'||target.community!==p.community){p.status='cancelled';continue}
   const voters=s.agents.filter(v=>v.status==='active'&&v.community===c.id&&v.id!==target.id);
   const votes=voters.map(v=>makeVote(v,p.votes[v.id]??(isHuman(s,v.id)?'abstain':voteChoice(v,target,{trust:s.network.get(v.id,target.id).trust,policy:c.policy}))));
   const result=tally(votes,c.policy,c.threshold);p.status='closed';p.result=result;
   emit(expel(s,c,target,votes)??{type:'vote',proposal:p.id,result});
  }
  for(const o of s.offers??[]){
   if(o.status!=='open'||o.turn>=s.turn)continue;
   const recipient=s.agents[o.to],source=s.agents[o.from];
   if(recipient.status!=='active'||source.status!=='active'||recipient.community!==source.community){o.status='expired';continue}
   if(isHuman(s,recipient.id)){if(s.turn-o.turn>5)o.status='expired';continue}
   const trust=s.network.get(recipient.id,source.id).trust;
   const accepted=recipient.wealth>=o.price&&o.amount-o.price+trust*recipient.traits.reciprocity*2>=0;
   emit(respond(s,recipient,source.id,accepted));
  }
  for(const c of s.communities){
   const members=s.agents.filter(a=>a.status==='active'&&a.community===c.id),pool=Math.min(c.treasury,s.config.production*.1);
   if(pool>0&&members.length){for(const p of distribute(pool,members,c.distribution,(a,m)=>distributionWeight(a,m,members[0].id,s.network))){s.agents[p.id].wealth+=p.amount;c.treasury-=p.amount}}
  }
  for(const a of s.agents.filter(x=>x.status==='active')){
   const cost=consume(a,s.config);s.ledger.consumed+=cost.paid;s.ledger.decayed+=cost.decay;
   updateTrust(a,['gift','cooperate','mediate'].includes(a.lastAction)?1:0,a.lastAction==='defect'?1:0);
   a.autonomy=Math.max(0,Math.min(1,a.autonomy+(a.restrictedUntil>s.turn?-.05:a.wealth<1?-.02:.005)));
   updateReputation(a);updatePower(a,a.lastAction==='coalition'?.01:-.001);
  }
  for(const {a,b,d} of plans){
   const old=baseline.get(a.id),scale=Math.max(1,s.config.production);
   a.lastReward=(a.wealth-old.wealth-scale*a.capacity)/scale*(.3+a.traits.selfInterest)
    +(a.trust-old.trust)*a.traits.reciprocity+(a.position-old.position)*a.traits.status
    +(a.lastAction==='gift'?.05*a.traits.generosity:0);
   a.history.push({turn:s.turn,wealth:a.wealth,trust:a.trust,strategy:a.strategy,action:a.lastAction,target:b?.id??null,reward:a.lastReward});
   if(a.history.length>Math.min(s.config.historyLimit,s.agents.length>1000?20:100))a.history.shift();
  }
  if(s.config.learning)for(const {a,ctx} of plans){
   if(a.status!=='active'||isHuman(s,a.id)||a.customStrategy)continue;
   const prev=a.strategy,changed=learn(a,{selected:a.lastDecision?.selected,state:ctx.trust>.5?'high':'low',next:a.trust>.5?'high':'low',reward:a.lastReward??0,peers:groups.get(a.community)??[],r:s.r,turn:s.turn});
   if(changed)emit({type:'strategy',agent:a.id,from:prev,to:a.strategy});
  }
  if(s.config.migration&&s.turn%5===0)for(const a of s.agents.filter(a=>a.status==='exited'&&!isHuman(s,a.id))){
   const options=s.communities.filter(c=>c.status==='active'&&c.id!==a.community&&c.minTrust<=a.trust);
   if(options.length&&s.r.next()<a.traits.foresight*.1)emit(migrate(s,a,s.r.pick(options)));
  }
  s.network.decay();if(s.turn%5===0)s.network.prune();pruneCoalitions(s);for(const e of updateCoalitions(s))emit(e);updateWorld(s);
  s.events.push(...events);if(s.events.length>s.config.historyLimit*20)s.events.splice(0,s.events.length-s.config.historyLimit*20);
  if(s.turn%s.config.statsEvery===0){const m=statistics(s,events);m.classification=classify(m);s.stats.push(m);if(s.stats.length>s.config.historyLimit)s.stats.shift()}
  s.ended=s.turn>=s.config.turnLimit;validate(s);this.bus.emit({turn:s.turn,events,stats:s.stats.at(-1)});return true;
 }
 save(){return snapshot(this.state)}
 load(json){this.state=restore(json);this.manual.clear();this.bus.emit({turn:this.state.turn,events:[],stats:this.state.stats.at(-1)})}
}
