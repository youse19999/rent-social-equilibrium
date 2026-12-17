export const modes=['observer','participant','founder','designer','sandbox'];
export const actions=['gift','cooperate','defect','negotiate','accept','reject','limit','sanction','mediate','coalition','propose','vote','exit','migrate','found'];
export function playerView(s,id,mode){if(mode==='observer'||mode==='sandbox')return s.agents.map(a=>({...a}));return s.agents.filter(a=>a.status==='active').map(a=>a.id===id?{...a}:{id:a.id,name:a.name,community:a.community,status:a.status,reputation:a.reputation,position:a.position,estimated:true})}
export function playerEvaluation(a){
 const h=a.history??[],violations=h.filter(x=>
  (a.principles.includes('give')&&x.action!=='gift'&&x.action!=='wait')||
  (a.principles.includes('noRetaliation')&&x.action==='sanction')||
  (a.principles.includes('noExploit')&&x.action==='defect')).length;
 return {resources:a.wealth,trust:a.trust,status:a.position,autonomy:a.autonomy,
  gifts:a.totalContribution??0,received:a.totalReceived??0,
  reciprocity:(a.totalContribution??0)/Math.max(1,a.totalReceived??0),
  communityImpact:(a.totalContribution??0)-(a.totalReceived??0),
  principleConsistency:h.length?1-violations/h.length:null};
}
