import {clamp} from '../core/random.js';
export function updateReputation(a){const signal=a.claimed/(a.claimed+10);a.reputation=clamp(a.reputation*.95+signal*.05);return a.reputation}
