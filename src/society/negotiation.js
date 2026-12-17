import {transferGift} from '../economy/gift.js';
export function offer(s,from,to,amount,price){
 if(!from||!to||from.id===to.id||from.community!==to.community||from.status!=='active'||to.status!=='active'||amount<=0||price<0||from.wealth<amount)return null;
 s.offers??=[];const o={id:s.nextOffer??0,from:from.id,to:to.id,amount,price,turn:s.turn,status:'open'};
 s.nextOffer=o.id+1;s.offers.push(o);return {type:'offer',...o};
}
export function respond(s,recipient,source,accept){
 const o=(s.offers??[]).find(o=>o.status==='open'&&o.to===recipient.id&&o.from===source);
 if(!o)return null;const from=s.agents[o.from];
 if(!accept){o.status='rejected';return {type:'offerRejected',from:o.from,to:o.to}}
 const result=from.wealth>=o.amount?transferGift(s,from,recipient,o.amount,{price:o.price}):null;
 o.status=result?'accepted':'failed';return result;
}

