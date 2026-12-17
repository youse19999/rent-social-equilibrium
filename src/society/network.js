import {clamp} from '../core/random.js';
export class Network {
 constructor(edges=[]){this.edges=new Map(edges.map(([k,v])=>[k,{...v}]))}
 key(a,b){return a+':'+b}
 get(a,b){return this.edges.get(this.key(a,b))??{trust:0.5,affinity:0.5,conflict:0}}
 change(a,b,{trust=0,affinity=0,conflict=0}={}){if(a===b)return;const v=this.get(a,b);this.edges.set(this.key(a,b),{trust:clamp(v.trust+trust),affinity:clamp(v.affinity+affinity),conflict:clamp(v.conflict+conflict)})}
 remove(id){for(const k of this.edges.keys()){const [a,b]=k.split(':').map(Number);if(a===id||b===id)this.edges.delete(k)}}
 decay(){for(const [k,v] of this.edges){v.trust+=(0.5-v.trust)*0.002;v.affinity+=(0.5-v.affinity)*0.002;v.conflict*=0.995;if(Math.abs(v.trust-.5)+Math.abs(v.affinity-.5)+v.conflict<.002)this.edges.delete(k)}}
 prune(limit=32){
  const bySource=new Map();
  for(const [key,v] of this.edges){const source=key.split(':')[0];if(!bySource.has(source))bySource.set(source,[]);bySource.get(source).push([key,Math.abs(v.trust-.5)+Math.abs(v.affinity-.5)+v.conflict])}
  for(const edges of bySource.values())if(edges.length>limit){edges.sort((a,b)=>b[1]-a[1]);for(const [key] of edges.slice(limit))this.edges.delete(key)}
 }
 static generate(agents,type,r){const n=new Network(),len=agents.length;for(let i=0;i<len;i++){for(let j=1;j<=Math.min(4,len-1);j++){let b=(i+j)%len;if(type==='random')b=r.int(len);if(type==='small-world'&&r.next()<.15)b=r.int(len);if(type==='hub')b=j===1?0:r.int(len);if(type==='faction')b=(Math.floor(i/10)*10+(i+j)%10)%len;if(type==='distributed')b=(i+j*Math.max(1,Math.floor(len/5)))%len;const a=agents[i].id,c=agents[b]?.id;if(c!==undefined){n.change(a,c,{trust:.08,affinity:.05});n.change(c,a,{trust:.08,affinity:.05})}}}return n}
}
export function neighbors(network,id){const out=[];for(const [k,v] of network.edges){const [a,b]=k.split(':').map(Number);if(a===id)out.push({id:b,...v})}return out}

