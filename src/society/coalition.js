export function formCoalition(state,ids,reason='mutual'){ids=[...new Set(ids)].filter(id=>state.agents[id]?.status==='active');if(ids.length<2)return null;const existing=state.coalitions.find(c=>ids.every(i=>c.members.includes(i)));if(existing)return existing;const c={id:state.nextCoalition++,members:ids,reason,formed:state.turn};state.coalitions.push(c);return c}
export function pruneCoalitions(s){for(const c of s.coalitions)c.members=c.members.filter(id=>s.agents[id]?.status==='active');s.coalitions=s.coalitions.filter(c=>c.members.length>=2)}
export function updateCoalitions(s){
 if(s.turn%10!==0)return [];
 const events=[];
 for(const c of s.coalitions){
  let trust=0,n=0;
  for(const u of c.members)for(const v of c.members)if(u!==v){trust+=s.network.get(u,v).trust;n++}
  c.stability=n?trust/n:0;
  if(c.stability<.35){c.dissolved=true;events.push({type:'coalitionDissolved',coalition:c.id})}
 }
 s.coalitions=s.coalitions.filter(c=>!c.dissolved);return events;
}
