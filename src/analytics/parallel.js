export async function parallelExperiments(jobs,limit=4){
 if(!jobs.length)return [];
 const workers=Array.from({length:Math.min(limit,jobs.length)},()=>new Worker(new URL('../core/worker.js',import.meta.url),{type:'module'}));
 const results=Array(jobs.length);let next=0,done=0;
 return new Promise((resolve,reject)=>{
  const close=()=>workers.forEach(w=>w.terminate());
  const assign=w=>{if(next>=jobs.length)return;const id=next++;w.postMessage({type:'experiment',id,...jobs[id]})};
  for(const w of workers){w.onmessage=({data})=>{if(data.error){close();reject(Error(data.error));return}results[data.id]=data.result;if(++done===jobs.length){close();resolve(results)}else assign(w)};w.onerror=e=>{close();reject(e)};assign(w)}
 });
}
