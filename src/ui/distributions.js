export function scatter(canvas,points){
 const ctx=canvas.getContext('2d'),w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
 const d=devicePixelRatio||1;canvas.width=w*d;canvas.height=h*d;ctx.scale(d,d);
 const max=Math.max(1,...points.map(p=>p[0]));ctx.strokeStyle='#344a60';ctx.beginPath();ctx.moveTo(24,8);ctx.lineTo(24,h-22);ctx.lineTo(w-8,h-22);ctx.stroke();
 ctx.fillStyle='#91a5b9';ctx.font='10px system-ui';ctx.fillText('評判',2,10);ctx.fillText('貢献',w-35,h-5);
 for(const [x,y] of points){ctx.fillStyle='#69dfc1aa';ctx.beginPath();ctx.arc(24+x/max*(w-34),h-22-y*(h-34),3,0,Math.PI*2);ctx.fill()}
}
export function histogram(canvas,counts){
 const ctx=canvas.getContext('2d'),w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
 const d=devicePixelRatio||1;canvas.width=w*d;canvas.height=h*d;ctx.scale(d,d);const max=Math.max(1,...counts);
 const bw=(w-32)/Math.max(1,counts.length);ctx.fillStyle='#55b6c8';
 counts.forEach((n,i)=>{const height=n/max*(h-28);ctx.fillRect(24+i*bw,h-16-height,bw-4,height)});
 ctx.fillStyle='#91a5b9';ctx.font='10px system-ui';ctx.fillText('資産 →',w-45,h-3);
}
