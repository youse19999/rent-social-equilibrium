import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {WebSocket} from 'ws';
import {attachRooms} from '../src/multiplayer/server.js';
import {validateRules,customDecision} from '../src/strategies/custom.js';
import {createState} from '../src/core/gameState.js';
import {Engine} from '../src/core/engine.js';

test('custom rules are validated and executed in the simulation',()=>{
 const s=createState({population:2,learning:false,expulsion:false}),a=s.agents[0];
 const rules=validateRules([{field:'trust',op:'gte',value:0,action:'gift',amount:.5}]);
 a.customStrategy=rules;const e=new Engine(s);e.step();
 assert.ok(s.events.some(x=>x.type==='gift'&&x.from===0));
 assert.throws(()=>validateRules([{field:'__proto__',op:'gt',value:1,action:'gift'}]));
 assert.equal(customDecision(rules,a,{trust:.5,perceived:0,communityTrust:.5}).type,'gift');
});
test('WebSocket rooms join, queue actions, isolate identity and reconnect',async()=>{
 const server=http.createServer(),rooms=attachRooms(server);
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url='ws://127.0.0.1:'+server.address().port+'/socket',clients=[];
 const connect=async()=>{const ws=new WebSocket(url);clients.push(ws);await new Promise((r,j)=>{ws.once('open',r);ws.once('error',j)});return ws};
 const message=(ws,type)=>new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(Error('Timeout '+type)),5000);const cb=raw=>{const d=JSON.parse(raw);if(d.type===type){clearTimeout(timeout);ws.off('message',cb);resolve(d)}};ws.on('message',cb)});
 try{
  const a=await connect(),joined=message(a,'joined');a.send(JSON.stringify({type:'create',population:5,seed:9}));const first=await joined;
  const b=await connect(),joinedB=message(b,'joined');b.send(JSON.stringify({type:'join',code:first.code}));const second=await joinedB;
  assert.notEqual(first.player,second.player);
  const queued=message(a,'queued');a.send(JSON.stringify({type:'action',action:'gift',options:{target:second.player,amount:1}}));await queued;
  const state=await message(a,'state');assert.equal(state.view.player,first.player);assert.ok(state.view.agents.every(x=>x.id===first.player||x.wealth===undefined));
  a.close();await new Promise(r=>a.once('close',r));
  const c=await connect(),rejoined=message(c,'joined');c.send(JSON.stringify({type:'join',code:first.code,token:first.token}));assert.equal((await rejoined).player,first.player);
 }finally{clients.forEach(c=>c.terminate());rooms.close();await new Promise(r=>server.close(r))}
});

