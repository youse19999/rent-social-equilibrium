import {clamp} from '../core/random.js';
// Each observer receives a noisy estimate. Precision 1 exposes the measured contribution.
export function observe(observer,target,config,r){
 if(observer.id===target.id)return target.contribution;
 const noise=(r.next()*2-1)*config.noise*(1-config.precision)*(1-observer.traits.perception)*20;
 const report=observer.belief['report:'+target.id];
 const claim=report?target.claimed*(1-report.confidence*.25)+report.value*report.confidence*.25:target.claimed;
 return Math.max(0,config.precision*target.contribution+(1-config.precision)*claim+noise);
}
export function report(state,source,target,value){state.messages.push({source,target,value,deliver:state.turn+1})}
export function deliver(state){
 for(const m of state.messages.filter(m=>m.deliver<=state.turn)){
  const observer=state.agents[m.target],source=state.agents[m.source];if(!observer||!source)continue;
  const b=observer.belief['report:'+source.id]??{value:m.value,confidence:0};
  const weight=state.network.get(observer.id,source.id).trust;
  b.value=b.value*(1-weight)+m.value*weight;b.confidence=clamp(b.confidence+.1*weight);
  observer.belief['report:'+source.id]=b;
  const keys=Object.keys(observer.belief);if(keys.length>128)delete observer.belief[keys[0]];
 }
 state.messages=state.messages.filter(m=>m.deliver>state.turn);
}
