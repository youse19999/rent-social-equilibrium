import test from 'node:test';
import assert from 'node:assert/strict';
import {createState,snapshot,restore} from '../src/core/gameState.js';
import {Engine} from '../src/core/engine.js';
import {submit} from '../src/playerActions.js';
import {amend,policyPreference} from '../src/society/governance.js';
import {mergeCommunities,cooperateCommunities} from '../src/society/world.js';
import {community} from '../src/society/community.js';

test('negotiated exchanges require recipient consent and conserve resources',()=>{
 const s=createState({population:3,learning:false,expulsion:false});s.humans=[0,1];
 const e=new Engine(s);submit(e,0,'negotiate',{target:1,amount:1,price:5});e.step();
 assert.equal(s.offers[0].status,'open');submit(e,1,'accept',{target:0});e.step();
 assert.equal(s.offers[0].status,'accepted');assert.ok(s.events.some(x=>x.type==='exchange'&&x.price===5));
 const l=s.ledger,actual=s.agents.reduce((n,a)=>n+a.wealth,0)+s.communities.reduce((n,c)=>n+c.treasury,0);
 assert.ok(Math.abs(actual-(90+l.produced-l.consumed-l.decayed-l.fees))<1e-6);
});
test('human ballot and anonymous gift execute',()=>{
 const s=createState({population:4,learning:false});s.humans=[0,1];const e=new Engine(s);
 submit(e,0,'gift',{target:1,anonymous:true});e.step();assert.ok(s.events.some(x=>x.type==='gift'&&x.anonymous));
 submit(e,0,'propose',{target:2});e.step();const p=s.proposals.find(p=>p.status==='open');assert.ok(p);
 submit(e,1,'vote',{target:2,choice:'yes'});e.step();assert.equal(p.votes[1],'yes');assert.equal(p.status,'closed');
});
test('migration and founding from voluntary exit',()=>{
 const s=createState({population:3,learning:false,expulsion:false});s.humans=[0];const e=new Engine(s);
 submit(e,0,'exit');e.step();assert.equal(s.agents[0].status,'exited');
 submit(e,0,'found');e.step();assert.equal(s.agents[0].status,'active');assert.notEqual(s.agents[0].community,0);
 submit(e,0,'migrate',{community:0});e.step();assert.equal(s.agents[0].community,0);
 assert.deepEqual(JSON.parse(snapshot(restore(e.save()))),JSON.parse(e.save()));
});
test('governance and intercommunity treasury transfers',()=>{
 const s=createState({population:3});const c=s.communities[0],d=community(1,0);s.communities.push(d);
 assert.ok(['yes','no'].includes(policyPreference(s.agents[0],c,{policy:'weighted'})));
 assert.equal(amend(c,{policy:'weighted',ballotVisibility:'public'},false),false);
 assert.ok(amend(c,{policy:'weighted',ballotVisibility:'public'},true));assert.equal(c.ballotVisibility,'public');
 c.treasury=4;assert.ok(cooperateCommunities(s,c,d,2));assert.equal(d.treasury,2);
 assert.ok(mergeCommunities(s,c,d,[{choice:'yes',weight:1}]));assert.equal(s.agents[0].community,1);assert.equal(d.treasury,4);
});

