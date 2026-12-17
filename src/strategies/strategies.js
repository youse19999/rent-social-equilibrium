import {registry} from './strategyRegistry.js';
export function strategyAction(id,{agent:a,target:b,trust=.5,last='cooperate',majority='cooperate',random=.5,communityTrust=.5,perceived=10}){
 const confidence=Math.max(0,Math.min(1,trust*.7+Math.min(1,perceived/10)*.3));
 const base={type:'cooperate',amount:0,reason:id};
 switch(id){
 case 'S01':return {...base,type:'gift',amount:1};
 case 'S02':return base;
 case 'S03':return {...base,type:confidence>=.5?'cooperate':'defect'};
 case 'S04':return {...base,type:'defect'};
 case 'S05':return {...base,type:last==='defect'?'defect':'cooperate'};
 case 'S06':return {...base,type:confidence>=.3?'cooperate':'defect'};
 case 'S07':return {...base,type:confidence>.6?'gift':'defect',amount:.6};
 case 'S08':return {...base,type:'defect',claim:15};
 case 'S09':return {...base,type:'coalition'};
 case 'S10':return {...base,type:majority};
 case 'S11':return {...base,type:a.lastAction??'cooperate'};
 case 'S12':return {...base,type:'mediate'};
 case 'S13':return {...base,type:trust<.4?'sanction':'cooperate'};
 case 'S14':return {...base,type:confidence>.75?'cooperate':'defect'};
 case 'S15':return {...base,type:communityTrust<.65?'exit':'cooperate'};
 case 'S16':return {...base,type:communityTrust<.45?'found':'cooperate'};
 case 'S17':return {...base,type:['gift','cooperate','defect','mediate'][Math.min(3,Math.floor(random*4))],amount:.5};
 case 'S18':return {...base,type:a.principles.includes('give')?'gift':a.principles.includes('noRetaliation')?'cooperate':trust<.4?'defect':'cooperate',amount:.5};
 default:throw Error('Unknown strategy '+id);
 }}
export function composite(ids,context){if(!ids.length)throw Error('Empty strategy');return ids.map(id=>strategyAction(id,context))}
export function strategyProfile(id,context){
 const entry=registry.find(s=>s.id===id);if(!entry)throw Error('Unknown strategy');
 const action=strategyAction(id,context);
 return {...entry,trigger:action.type,feasible:!['gift','cooperate','sanction','mediate'].includes(action.type)||!!context.target,
  cost:action.type==='gift'?(action.amount??1):action.type==='sanction'?1:0,
  expectedBenefit:context.trust??.5,outcome:action};
}
export {registry};
