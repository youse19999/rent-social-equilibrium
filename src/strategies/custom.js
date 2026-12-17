export const customActions=['gift','cooperate','defect','mediate','sanction','coalition','exit','limit'];
const fields=['trust','wealth','perceived','communityTrust','risk'];
const ops=['lt','lte','gt','gte'];
export function validateRules(rules){
 if(!Array.isArray(rules)||rules.length>12)throw Error('Rules must be an array of at most 12 entries');
 return rules.map(r=>{
  if(!r||!fields.includes(r.field)||!ops.includes(r.op)||!customActions.includes(r.action)||!Number.isFinite(r.value)||r.value<0||r.value>1000000)throw Error('Invalid strategy rule');
  return {field:r.field,op:r.op,value:r.value,action:r.action,amount:Math.max(0,Math.min(1,Number(r.amount??1)||0))}
 });
}
export function customDecision(rules,a,ctx){
 const values={trust:ctx.trust,wealth:a.wealth,perceived:ctx.perceived,communityTrust:ctx.communityTrust,risk:a.traits.risk};
 for(const r of validateRules(rules)){
  const v=values[r.field],match=r.op==='lt'?v<r.value:r.op==='lte'?v<=r.value:r.op==='gt'?v>r.value:v>=r.value;
  if(match){
   if(r.action==='sanction'&&a.principles.includes('noRetaliation'))continue;
   if(r.action==='defect'&&a.principles.includes('noExploit'))continue;
   return {type:r.action,amount:r.amount};
  }
 }
 return {type:'cooperate'};
}
