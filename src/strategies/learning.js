import {updateQ} from './qLearning.js';
import {imitate} from './imitation.js';
import {registry} from './strategyRegistry.js';
export function learn(a,{selected,state,next,reward,peers,r,turn}){const prev=a.strategy;a.lastReward=reward;if(a.learningMode==='fixed')return false;updateQ(a,state,registry.some(s=>s.id===selected)?selected:prev,reward,next,.05+a.traits.learning*.4,.9);const eps=Math.max(.02,.2/Math.sqrt(1+turn/20));if(a.learningMode==='q'){if(r.next()<eps)a.strategy=r.pick(registry).id;else{const vals=registry.map(s=>[s.id,a.q[state+'|'+s.id]??0]);vals.sort((x,y)=>y[1]-x[1]);if(vals[0][1]>0)a.strategy=vals[0][0]}}
 if(a.learningMode==='evolution'&&r.next()<eps){a.strategy=r.next()<.5?(imitate(peers)??prev):r.pick(registry).id}
 if(a.learningMode==='imitation'&&r.next()<.15)a.strategy=imitate(peers)??prev;
 if(a.learningMode==='bayes'){const b=a.belief.strategy??{good:1,bad:1};reward>=0?b.good++:b.bad++;a.belief.strategy=b;if(b.good/(b.good+b.bad)<.35&&r.next()<eps)a.strategy=r.pick(registry).id}
 if(a.learningMode==='rule'&&reward<0&&r.next()<.2)a.strategy='S14';return prev!==a.strategy}
