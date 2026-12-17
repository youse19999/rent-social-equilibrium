export function remember(a,event,limit=100){a.memory.push(event);if(a.memory.length>limit)a.memory.splice(0,a.memory.length-limit)}
export function recall(a,id,turn){return a.memory.filter(e=>e.other===id).reduce((s,e)=>s+(e.reward??0)*Math.exp(-(turn-e.turn)/30),0)}
