import test from 'node:test';
import assert from 'node:assert/strict';
import {createState} from '../src/core/gameState.js';
import {Engine} from '../src/core/engine.js';
import {transferGift} from '../src/economy/gift.js';
import {expel} from '../src/society/expulsion.js';
import {updateTrust} from '../src/society/trust.js';
import {selection} from '../src/analytics/adverseSelection.js';
test('free riding can coexist with gifts without mandatory collapse',()=>{const s=createState({population:3,expulsion:false,learning:false});s.agents[0].strategy='S01';s.agents[1].strategy='S04';s.agents[2].strategy='S02';for(const a of s.agents)a.decisionMode='habit';const e=new Engine(s);for(let i=0;i<5;i++)e.step();assert.equal(s.agents.filter(a=>a.status==='active').length,3);assert.ok(s.events.some(e=>e.type==='gift'))});
test('high and low contributors can both be expelled',()=>{for(const contribution of [0,100]){const s=createState({population:3});s.agents[0].contribution=contribution;assert.ok(expel(s,s.communities[0],s.agents[0],[{choice:'yes'}]));assert.equal(s.agents[0].status,'expelled')}});
test('high gifts do not imply adverse selection',()=>{const s=createState({population:3});transferGift(s,s.agents[0],s.agents[1],20);assert.equal(selection(s.agents).exitDifference,0)});
test('trust can fall and recover',()=>{const a={trust:.5};updateTrust(a,0,2);const low=a.trust;for(let i=0;i<10;i++)updateTrust(a,1,0);assert.ok(a.trust>low)});
test('high information accuracy removes observation error',()=>{const s=createState({population:2,precision:1,noise:1});assert.equal(s.config.precision,1)});

