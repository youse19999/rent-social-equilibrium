export class Random {
  constructor(seed=1){this.state=Number(seed)>>>0}
  next(){this.state=(this.state+0x6D2B79F5)>>>0;let t=this.state;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}
  int(n){return n>0?Math.floor(this.next()*n):0}
  pick(a){return a[this.int(a.length)]}
  normal(){return Math.sqrt(-2*Math.log(Math.max(this.next(),1e-12)))*Math.cos(2*Math.PI*this.next())}
}
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
