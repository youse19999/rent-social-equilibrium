import {clamp} from '../core/random.js';
// Each observer receives a noisy estimate. Precision 1 exposes the measured contribution.
export function observe(observer,target,config,r){
 if(observer.id===target.id)return target.contribution;
 const noise=(r.next()*2-1)*config.noise*(1-config.precision)*(1-observer.traits.perception)*20;
 return Math.max(0,config.precision*target.contribution+(1-config.precision)*target.claimed+noise);
}
export function report(state,source,target,value){state.messages.push({source,target,value,deliver:state.turn+1})}
export function deliver(state){
 for(const m of state.messages.filter(m=>m.deliver<=state.turn)){
  const observer=state.agents[m.target],source=state.agents[m.source];if(!observer||!source)continue;
  const b=observer.belief['report:'+source.id]??{value:m.value,confidence:0};
  const weight=state.network.get(observer.id,source.id).trust;
  b.value=b.value*(1-weight)+m.value*weight;b.confidence=clamp(b.confidence+.1*weight);
  observer.belief['report:'+source.id]=b;
 }
 state.messages=state.messages.filter(m=>m.deliver>state.turn);
}
