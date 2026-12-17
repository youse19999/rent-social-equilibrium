import {WebSocketServer,WebSocket} from 'ws';
import {randomBytes} from 'node:crypto';
import {Engine} from '../core/engine.js';
import {scenarioState,scenarios} from '../scenario.js';
import {submit} from '../playerActions.js';
import {validateRules} from '../strategies/custom.js';

export function attachRooms(server){
 const wss=new WebSocketServer({noServer:true,maxPayload:8192}),rooms=new Map();
 server.on('upgrade',(req,socket,head)=>{
  if(new URL(req.url,'http://localhost').pathname!=='/socket'){socket.destroy();return}
  wss.handleUpgrade(req,socket,head,ws=>wss.emit('connection',ws,req));
 });
 const send=(ws,data)=>{if(ws.readyState===WebSocket.OPEN)ws.send(JSON.stringify(data))};
 function publicView(room,id){
  const s=room.engine.state,a=s.agents[id];
  return {turn:s.turn,ended:s.ended,player:id,agents:s.agents.map(x=>x.id===id?x:{id:x.id,name:x.name,status:x.status,community:x.community,reputation:x.reputation,position:x.position}),
   communities:s.communities,proposals:(s.proposals??[]).filter(p=>p.status==='open'&&p.community===a.community).map(({votes,...p})=>p),
   offers:(s.offers??[]).filter(o=>o.status==='open'&&(o.from===id||o.to===id)),
   events:s.events.slice(-30).map(e=>e.anonymous&&e.from!==id&&e.to!==id?{type:'gift',turn:e.turn,amount:e.amount}:e),self:a};
 }
 function broadcast(room){for(const [ws,id] of room.clients)send(ws,{type:'state',view:publicView(room,id)})}
 function create(d){
  if(rooms.size>=20)throw Error('Room limit reached');
  const population=Math.max(2,Math.min(500,Math.floor(Number(d.population)||100)));
  const scenario=d.scenario in scenarios?d.scenario:'Sandbox';
  const state=scenarioState(scenario,{population,seed:Number(d.seed)||42});state.humans=[];
  let code;do{code=randomBytes(4).toString('hex')}while(rooms.has(code));
  const room={code,engine:new Engine(state),clients:new Map(),tokens:new Map(),lastActive:Date.now()};
  rooms.set(code,room);return room;
 }
 function join(ws,room,token){
  if(!room)throw Error('Room not found');
  let id=token?room.tokens.get(token):undefined;
  if(token&&id===undefined)throw Error('Invalid reconnect token');
  if(id===undefined){
   const reserved=new Set(room.tokens.values()),a=room.engine.state.agents.find(a=>a.status==='active'&&!reserved.has(a.id));
   if(!a)throw Error('Room full');id=a.id;token=randomBytes(32).toString('hex');room.tokens.set(token,id);
  }
  for(const [other,otherId] of room.clients)if(otherId===id){room.clients.delete(other);other.close()}
  room.clients.set(ws,id);ws.room=room;ws.agent=id;room.lastActive=Date.now();
  room.engine.state.humans=[...new Set(room.clients.values())];
  send(ws,{type:'joined',code:room.code,token,player:id});broadcast(room);
 }
 wss.on('connection',ws=>{
  let windowStart=Date.now(),count=0;
  ws.on('message',raw=>{try{
   if(Date.now()-windowStart>1000){windowStart=Date.now();count=0}if(++count>20)throw Error('Rate limit');
   const d=JSON.parse(raw.toString());
   if(d.type==='create'||d.type==='join'){
    if(ws.room)throw Error('Already joined');join(ws,d.type==='create'?create(d):rooms.get(d.code),d.token);return;
   }
   const room=ws.room;if(!room)throw Error('Join a room first');
   if(d.type==='action'){submit(room.engine,ws.agent,d.action,d.options??{});send(ws,{type:'queued'})}
   else if(d.type==='custom'){const a=room.engine.state.agents[ws.agent];if(d.enabled)a.customStrategy=validateRules(d.rules);else delete a.customStrategy;send(ws,{type:'customSaved'})}
   else throw Error('Unknown command');
  }catch(e){send(ws,{type:'error',message:e.message})}});
  ws.on('close',()=>{const room=ws.room;if(!room)return;room.clients.delete(ws);room.engine.state.humans=[...new Set(room.clients.values())];room.lastActive=Date.now()});
 });
 const timer=setInterval(()=>{for(const [code,room] of rooms){
  if(!room.clients.size){if(Date.now()-room.lastActive>300000)rooms.delete(code);continue}
  try{room.engine.step();broadcast(room)}catch(e){for(const ws of room.clients.keys())send(ws,{type:'error',message:'Simulation stopped: '+e.message});rooms.delete(code)}
 }},1000);timer.unref();
 server.on('close',()=>{clearInterval(timer);wss.close()});
 return {rooms,close:()=>{clearInterval(timer);for(const ws of wss.clients)ws.close();wss.close()}};
}
