import {clamp} from '../core/random.js';
export function power(a){return clamp(.35*a.position+.25*a.reputation+.2*a.traits.power+.2*a.traits.status)}
export function updatePower(a,delta){a.position=clamp(a.position+delta)}
