import {run} from './experiment.js';
import {snapshot,restore} from '../core/gameState.js';
import {configOf} from '../../config/defaults.js';
import {policies,distributions} from '../society/governance.js';
import {registry} from '../strategies/strategyRegistry.js';

// Each intervention starts from the same serialized state and random stream.
export function intervene(s,changes={}){
 const {strategyOverride,policyOverride,distributionOverride,...config}=changes;
 s.config=configOf({...s.config,...config});
 if(strategyOverride!==undefined){
  if(!registry.some(x=>x.id===strategyOverride))throw Error('Unknown strategy');
  for(const a of s.agents){a.strategy=strategyOverride;a.decisionMode='habit';delete a.customStrategy}
 }
 if(policyOverride!==undefined){if(!policies.includes(policyOverride))throw Error('Unknown policy');for(const c of s.communities)c.policy=policyOverride}
 if(distributionOverride!==undefined){if(!distributions.includes(distributionOverride))throw Error('Unknown distribution');for(const c of s.communities)c.distribution=distributionOverride}
 return s;
}
export function counterfactual(state,variants,turns){
 const json=snapshot(state);
 return variants.map(({name,config})=>{const s=intervene(restore(json),config);run(s,turns);return {name,stats:s.stats.at(-1),state:s}});
}
