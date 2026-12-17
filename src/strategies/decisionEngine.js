import {strategyAction,registry} from './strategies.js';
import {evaluate} from './actionEvaluator.js';
export function decide(a,context,r,manual){
 const ids=[a.strategy,...registry.map(s=>s.id).filter(id=>id!==a.strategy)];
 const candidates=ids.map(id=>({id,action:strategyAction(id,{...context,agent:a,random:r.next()})}))
  .filter(({id,action:x})=>!(x.type==='sanction'&&a.principles.includes('noRetaliation'))
   &&!(['S04','S08'].includes(id)&&a.principles.includes('noExploit'))
   &&!(x.type==='gift'&&a.wealth<1)
   &&!(!context.target&&['gift','cooperate','sanction','mediate','coalition'].includes(x.type)))
  .map(c=>{const evaluation=evaluate(a,c.action,context),key=(context.trust>.5?'high':'low')+'|'+c.id;
   if(a.learningMode==='q')evaluation.score+=a.q[key]??0;
   return {...c,...evaluation}});
 let chosen=candidates[0],mode=a.decisionMode??'habit';
 if(mode==='max'&&candidates.length)chosen=candidates.reduce((x,y)=>x.score>=y.score?x:y);
 if(mode==='threshold')chosen=candidates.find(c=>c.score>=1)??chosen;
 if(mode==='random')chosen=r.pick(candidates);
 if(mode==='softmax'){const max=Math.max(...candidates.map(c=>c.score)),w=candidates.map(c=>Math.exp(c.score-max));let x=r.next()*w.reduce((a,b)=>a+b,0);chosen=candidates.find((c,i)=>(x-=w[i])<=0)??chosen}
 if(mode==='majority')chosen=candidates.find(c=>c.action.type===context.majority)??chosen;
 if(a.principles.includes('give'))chosen=candidates.find(c=>c.id==='S01')??chosen;
 if(!chosen)chosen={id:'fallback',action:{type:'wait'},score:0};
 if(a.components?.includes('S14')&&chosen.action.type==='gift'&&context.trust<.5)chosen={...chosen,action:{...chosen.action,amount:.25}};
 if(a.components?.includes('S13')&&chosen.action.type==='cooperate'&&context.trust<.3&&!a.principles.includes('noRetaliation'))chosen={...chosen,action:{type:'sanction'}};
 if(manual)return {action:manual,id:'human',candidates};
 return {...chosen,candidates,principles:[...a.principles],observation:{trust:context.trust,perceived:context.perceived,target:context.target?.id}};
}
