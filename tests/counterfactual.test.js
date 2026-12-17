import test from 'node:test';
import assert from 'node:assert/strict';
import {createState} from '../src/core/gameState.js';
import {counterfactual} from '../src/analytics/counterfactual.js';

test('counterfactual policy and strategy interventions preserve the original',()=>{
 const s=createState({population:5,learning:false});
 const [branch]=counterfactual(s,[{name:'conditional',config:{policyOverride:'supermajority',strategyOverride:'S03',sustainGifts:true}}],1);
 assert.equal(s.turn,0);
 assert.equal(s.communities[0].policy,'majority');
 assert.equal(branch.state.communities[0].policy,'supermajority');
 assert.ok(branch.state.agents.every(a=>a.strategy==='S03'));
});
