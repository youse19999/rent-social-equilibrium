export function networkMetrics(network,ids){const degree=new Map(ids.map(i=>[i,0]));let links=0,trust=0;for(const [k,v] of network.edges){const [a,b]=k.split(':').map(Number);if(degree.has(a)&&degree.has(b)){degree.set(a,degree.get(a)+1);links++;trust+=v.trust}}let isolated=0,max=0;for(const d of degree.values()){if(!d)isolated++;max=Math.max(max,d)}return {links,isolated:isolated/(ids.length||1),centrality:max/Math.max(1,ids.length-1),meanTrust:trust/(links||1),degree:Object.fromEntries(degree)}}
export function networkStructure(network,ids,sample=32){
 const adj=new Map(ids.map(id=>[id,new Set()]));
 for(const key of network.edges.keys()){const [a,b]=key.split(':').map(Number);if(adj.has(a)&&adj.has(b)){adj.get(a).add(b);adj.get(b).add(a)}}
 let triangles=0,triples=0,distance=0,reachable=0;
 for(const id of ids.slice(0,sample)){
  const ns=[...adj.get(id)];
  for(let i=0;i<ns.length;i++)for(let j=i+1;j<ns.length;j++){triples++;if(adj.get(ns[i]).has(ns[j]))triangles++}
  const seen=new Map([[id,0]]),q=[id];
  for(let i=0;i<q.length;i++){const u=q[i];for(const v of adj.get(u))if(!seen.has(v)){seen.set(v,seen.get(u)+1);q.push(v)}}
  for(const [v,d] of seen)if(v!==id){distance+=d;reachable++}
 }
 return {clustering:triples?triangles/triples:0,meanPath:reachable?distance/reachable:null,reachablePairs:reachable,sampled:Math.min(ids.length,sample)}
}
