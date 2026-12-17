export function sanction(state,from,to,kind='warning'){
 if(!from||!to||from.community!==to.community||from.id===to.id||!['warning','restriction','mediation','reducePower','sever','stopGift'].includes(kind))return null;
 const cost=Math.min(from.wealth,kind==='restriction'?2:1);from.wealth-=cost;
 if(kind==='restriction')to.restrictedUntil=state.turn+3;
 if(kind==='mediation')state.network.change(to.id,from.id,{conflict:-.15,trust:.05});
 if(kind==='reducePower')to.position=Math.max(0,to.position-.1);
 if(kind==='sever')state.network.edges.delete(state.network.key(from.id,to.id));
 if(kind==='stopGift')from.blockedGifts={...from.blockedGifts,[to.id]:true};
 return {type:kind,from:from.id,to:to.id,cost}
}
