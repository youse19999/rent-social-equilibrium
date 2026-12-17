import {Engine} from './engine.js';
import {scenarioState} from '../scenario.js';
import {Replay} from '../storage/replay.js';
import {monteCarlo} from '../analytics/monteCarlo.js';
import {submit} from '../playerActions.js';
import {amend,policyPreference} from '../society/governance.js';
import {appeal} from '../society/appeal.js';
import {makeVote,voteChoice} from '../society/voting.js';
import {run} from '../analytics/experiment.js';
import {restore} from './gameState.js';
import {configOf} from '../../config/defaults.js';
import {validateRules} from '../strategies/custom.js';
import {networkMetrics,networkStructure} from '../society/networkMetrics.js';
import {rank} from '../society/status.js';
let engine=new Engine(scenarioState()),replay=new Replay(30),mode='observer',player=0;
replay.record(engine.state);
function view(selected){
 const s=engine.state,omniscient=mode==='observer'||mode==='sandbox';
 const agents=s.agents.map(a=>({id:a.id,name:a.name,community:a.community,status:a.status,reputation:a.reputation,position:a.position,...(omniscient||a.id===s.player?{wealth:a.wealth,trust:a.trust,strategy:a.strategy,lastAction:a.lastAction,contribution:a.contribution}:{})}));
 const inspected=s.agents[selected];
 const inspector=omniscient||selected===s.player?inspected:agents[selected];
 const edges=[...s.network.edges].filter(([k])=>omniscient||k.split(':').map(Number).includes(s.player)).map(([k,v])=>[...k.split(':').map(Number),v.trust]);
 const events=s.events.slice(-100).filter(e=>omniscient||e.type!=='strategy'||e.agent===s.player).map(e=>!omniscient&&e.anonymous&&e.from!==s.player&&e.to!==s.player?{type:'gift',turn:e.turn,amount:e.amount,anonymous:true}:e);
 const proposals=(s.proposals??[]).filter(p=>p.status==='open').map(p=>omniscient||s.communities.find(c=>c.id===p.community)?.ballotVisibility==='public'?p:{...p,votes:{[s.player]:p.votes[s.player]}});
 const offers=(s.offers??[]).filter(o=>o.status==='open'&&(omniscient||o.from===s.player||o.to===s.player));
 const scatter=omniscient?s.agents.filter(a=>a.status==='active').slice(0,300).map(a=>[a.contribution,a.reputation]):[];
 return {turn:s.turn,ended:s.ended,config:s.config,stats:s.stats.slice(-300),events,communities:s.communities,coalitions:s.coalitions,proposals,offers,agents,edges,inspector,scatter,frames:[...replay.frames.keys()],ledger:s.ledger}
}
self.onmessage=({data:d})=>{try{let result;switch(d.type){
 case 'init':engine=new Engine(scenarioState(d.scenario,d.config));engine.state.player=['participant','founder','designer'].includes(mode)?player:null;replay=new Replay(engine.state.agents.length>5000?3:engine.state.agents.length>1000?10:30);replay.record(engine.state);break;
 case 'mode':mode=d.mode;player=d.player;engine.state.player=['participant','founder','designer'].includes(mode)?player:null;break;
 case 'custom':{const a=engine.state.agents[d.player];if(!a)throw Error('Unknown agent');if(d.enabled)a.customStrategy=validateRules(d.rules);else delete a.customStrategy;break}
 case 'step':for(let i=0;i<Math.min(10000,d.count??1);i++){if(!engine.step())break;const large=engine.state.agents.length>1000;if(large?engine.state.turn%5===0:i===(d.count??1)-1||engine.state.turn%10===0)replay.record(engine.state)}break;
 case 'action':submit(engine,d.player,d.action,d.options);break;
 case 'save':result=engine.save();break;
 case 'load':engine.load(d.json);replay=new Replay(engine.state.agents.length>5000?3:engine.state.agents.length>1000?10:30);replay.record(engine.state);break;
 case 'replay':engine=new Engine(replay.branch(d.turn));break;
 case 'inspect':break;
 case 'network':{const s=engine.state;if(mode!=='observer'&&mode!=='sandbox')throw Error('観測者モードで利用できます');const active=s.agents.filter(a=>a.status==='active'),ids=active.map(a=>a.id);result={...networkMetrics(s.network,ids),...networkStructure(s.network,ids),ranking:rank(active).slice(0,10)};delete result.degree;break}
 case 'policy':{const s=engine.state,c=s.communities.find(c=>c.id===d.community);if(!c)throw Error('Unknown community');const votes=s.agents.filter(a=>a.status==='active'&&a.community===c.id).map(a=>makeVote(a,policyPreference(a,c,d.proposal)));const {passed}=tallyPolicy(votes,c.policy,c.threshold);amend(c,d.proposal,passed);s.events.push({turn:s.turn,type:'制度変更',passed});break}
 case 'appeal':{const s=engine.state,a=s.agents[d.agent],c=s.communities.find(c=>c.id===a?.expelledFrom);if(!c)throw Error('No appeal');const votes=s.agents.filter(v=>v.status==='active'&&v.community===c.id).map(v=>makeVote(v,voteChoice(v,a,{trust:s.network.get(v.id,a.id).trust})));const e=appeal(s,a,c,votes);if(e)s.events.push({...e,turn:s.turn});break}
 case 'batch':result=monteCarlo(d.config,d.turns,d.seeds);self.postMessage({id:d.id,result});return;
 case 'experiment':{const initial=d.json?restore(d.json):scenarioState(d.scenario??'Sandbox',d.config);if(d.json&&d.config)initial.config=configOf({...initial.config,...d.config});const s=run(initial,d.turns);result=s.stats.at(-1)??{};self.postMessage({id:d.id,result});return}
 default:throw Error('Unknown command')
 }self.postMessage({id:d.id,result,view:view(d.selected)})
 }catch(e){self.postMessage({id:d.id,error:String(e.stack??e)})}};
import {tally as tallyPolicy} from '../society/voting.js';

