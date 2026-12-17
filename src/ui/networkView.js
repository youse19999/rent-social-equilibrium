export class NetworkView {
 constructor(canvas,onSelect){this.canvas=canvas;this.onSelect=onSelect;this.positions=[];canvas.addEventListener('click',e=>{const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let best=null,dist=20;for(const p of this.positions){const d=Math.hypot(x-p.x,y-p.y);if(d<dist){dist=d;best=p}}if(best)onSelect(best.id)})}
 draw(view,selected,layer='trust'){const c=this.canvas,ctx=c.getContext('2d'),w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;const d=devicePixelRatio||1;c.width=w*d;c.height=h*d;ctx.scale(d,d);const a=view.agents.filter(x=>x.status==='active');this.positions=[];const byId=new Map();for(let i=0;i<a.length;i++){const angle=i*2.399963,rad=Math.sqrt((i+.5)/a.length),x=w/2+Math.cos(angle)*rad*(w*.43),y=h/2+Math.sin(angle)*rad*(h*.42);const p={id:a[i].id,x,y,a:a[i]};this.positions.push(p);byId.set(p.id,p)}
 ctx.lineWidth=.7;for(const [u,v,t] of view.edges.slice(0,18000)){const p=byId.get(u),q=byId.get(v);if(!p||!q||u>v)continue;ctx.strokeStyle=layer==='power'?'rgba(186,145,255,.17)':'rgba(81,190,191,'+(0.05+t*.23)+')';ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke()}
 if(layer==='gifts'||layer==='coalitions'){
  const links=layer==='gifts'?(view.events??[]).filter(e=>e.type==='gift'&&!e.anonymous).map(e=>[e.from,e.to]):(view.coalitions??[]).flatMap(c=>c.members.slice(1).map(id=>[c.members[0],id]));
  ctx.strokeStyle=layer==='gifts'?'#f6bf68aa':'#b197fca0';ctx.lineWidth=1.7;
  for(const [u,v] of links){const p=byId.get(u),q=byId.get(v);if(!p||!q)continue;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke()}
 }
 for(const p of this.positions){const v=layer==='power'?p.a.position:layer==='wealth'?Math.min(1,(p.a.wealth??0)/100):(p.a.trust??p.a.reputation);ctx.fillStyle=layer==='power'?'#b197fc':layer==='wealth'?'#f6bf68':v>.65?'#70e4c1':v<.4?'#f49b83':'#49b6c4';ctx.beginPath();ctx.arc(p.x,p.y,p.id===selected?6:Math.max(2,Math.min(4,60/Math.sqrt(a.length))),0,Math.PI*2);ctx.fill();if(p.id===selected){ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.stroke()}}
 }} 
