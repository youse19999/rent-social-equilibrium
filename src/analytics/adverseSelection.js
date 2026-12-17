export function correlation(xs,ys){if(xs.length<2||xs.length!==ys.length)return null;const x=xs.reduce((a,b)=>a+b,0)/xs.length,y=ys.reduce((a,b)=>a+b,0)/ys.length;let n=0,u=0,v=0;for(let i=0;i<xs.length;i++){n+=(xs[i]-x)*(ys[i]-y);u+=(xs[i]-x)**2;v+=(ys[i]-y)**2}return u*v>0?n/Math.sqrt(u*v):null}
export function selection(agents){
 if(!agents.length)return {exitDifference:0,qualityCorrelation:null,highShare:0};
 const ranked=[...agents].sort((a,b)=>(b.totalContribution??b.contribution)-(a.totalContribution??a.contribution));
 const cut=Math.max(1,Math.floor(ranked.length*.25)),high=ranked.slice(0,cut),low=ranked.slice(-cut);
 const rate=g=>g.filter(a=>a.status!=='active').length/(g.length||1);
 return {exitDifference:rate(high)-rate(low),qualityCorrelation:correlation(agents.map(a=>a.totalContribution??a.contribution),agents.map(a=>a.reputation)),highShare:high.filter(a=>a.status==='active').length/(agents.filter(a=>a.status==='active').length||1)};
}
