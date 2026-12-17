import {actions} from './player.js';
export function submit(engine,id,type,options={}){
 if(!actions.includes(type))throw Error('Unknown action');
 const a=engine.state.agents[id];if(!a||a.status!=='active'&&!(a.status==='exited'&&['found','migrate'].includes(type)))throw Error('Player inactive');
 if(options.target!==undefined&&(!Number.isInteger(options.target)||!engine.state.agents[options.target]))throw Error('Invalid target');
 const safe={};for(const k of ['target','community','proposal'])if(Number.isInteger(options[k]))safe[k]=options[k];
 if(Number.isFinite(options.amount))safe.amount=Math.max(0,Math.min(1,options.amount));
 if(Number.isFinite(options.price))safe.price=Math.max(0,Math.min(100000,options.price));
 if(['yes','no','abstain','veto'].includes(options.choice))safe.choice=options.choice;
 if(['warning','restriction','mediation','reducePower','sever','stopGift'].includes(options.kind))safe.kind=options.kind;
 safe.anonymous=options.anonymous===true;safe.public=options.public===true;
 engine.queue(id,{...safe,type});
}
