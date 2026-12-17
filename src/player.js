export const modes=['observer','participant','founder','designer','sandbox'];
export const actions=['gift','cooperate','defect','negotiate','accept','reject','limit','sanction','mediate','coalition','propose','vote','exit','migrate','found'];
export function playerView(s,id,mode){if(mode==='observer'||mode==='sandbox')return s.agents.map(a=>({...a}));return s.agents.filter(a=>a.status==='active').map(a=>a.id===id?{...a}:{id:a.id,name:a.name,community:a.community,status:a.status,reputation:a.reputation,position:a.position,estimated:true})}
