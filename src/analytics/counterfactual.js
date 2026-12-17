import {run} from './experiment.js';
import {snapshot} from '../core/gameState.js';
export function counterfactual(state,variants,turns){const json=snapshot(state);return variants.map(({name,config})=>{const s=run(json,0);Object.assign(s.config,config);run(s,turns);return {name,stats:s.stats.at(-1),state:s}})}
