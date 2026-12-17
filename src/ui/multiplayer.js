import {validateRules} from '../strategies/custom.js';
const $=id=>document.getElementById(id);
export function setupMultiplayer(localRequest){
 let socket=null,identity=null,view=null;
 const status=t=>$('remoteStatus').textContent=t;
 const send=d=>{if(socket?.readyState!==WebSocket.OPEN)throw Error('未接続です');socket.send(JSON.stringify(d))};
 const guard=fn=>async()=>{try{await fn()}catch(e){status(e.message)}};
 function rules(){return validateRules(JSON.parse($('customRules').value))}
 $('customApply').onclick=guard(()=>localRequest('custom',{player:Number($('playerId').value),enabled:true,rules:rules()}));
 $('customOff').onclick=guard(()=>localRequest('custom',{player:Number($('playerId').value),enabled:false}));
 const url=$('socketUrl');url.value=location.protocol==='https:'?'wss://':'ws://'+location.host+'/socket';
 async function connect(command){
  if(socket)socket.close();
  const address=url.value;if(!/^wss?:\/\//.test(address))throw Error('WebSocket URL を入力してください');
  socket=new WebSocket(address);const current=socket;
  current.onopen=()=>{status('接続中');send(command)};
  current.onerror=()=>status('接続エラー');
  current.onclose=()=>{if(socket===current){identity=null;status('切断')}}; 
  current.onmessage=({data})=>{
   const d=JSON.parse(data);
   if(d.type==='error'){status(d.message);return}
   if(d.type==='joined'){identity=d;$('roomCode').value=d.code;localStorage.setItem('rent:remote',JSON.stringify({url:address,code:d.code,token:d.token}));status('参加 ID '+d.player+' · 部屋 '+d.code)}
   if(d.type==='queued')status('行動を予約しました');
   if(d.type==='customSaved')status('戦略を更新しました');
   if(d.type==='state'){view=d.view;const a=view.self;$('remoteState').textContent='TURN '+view.turn+' · ID '+view.player+' · 資産 '+a.wealth.toFixed(1)+' · 信用 '+a.trust.toFixed(2)+' · '+a.status+'\n'+view.agents.map(x=>x.id+': '+x.name+' ('+x.status+')').join(' / ')+'\n'+(view.offers??[]).map(o=>'Offer '+o.from+' → '+o.to+' / '+o.amount+' for '+o.price).join('\n')}
  }
 }
 $('roomCreate').onclick=guard(()=>connect({type:'create',scenario:$('scenario').value,seed:Number($('seed').value),population:Number($('population').value)}));
 $('roomJoin').onclick=guard(()=>connect({type:'join',code:$('roomCode').value.trim()}));
 $('roomReconnect').onclick=guard(()=>{const saved=JSON.parse(localStorage.getItem('rent:remote')??'null');if(!saved)throw Error('再接続情報がありません');url.value=saved.url;return connect({type:'join',code:saved.code,token:saved.token})});
 $('roomLeave').onclick=()=>{socket?.close();socket=null;identity=null;view=null;status('切断')};
 $('remoteSend').onclick=guard(()=>{if(!identity||!view)throw Error('部屋に参加してください');send({type:'action',action:$('remoteAction').value,options:{target:Number($('remoteTarget').value),community:Number($('remoteCommunity').value),choice:$('remoteChoice').value,amount:.5,price:5}})});
 $('remoteCustom').onclick=guard(()=>send({type:'custom',enabled:true,rules:rules()}));
 $('remoteCustomOff').onclick=guard(()=>send({type:'custom',enabled:false}));
}
