import {clamp} from '../core/random.js';
export function updateTrust(a,positive,negative){a.trust=clamp(a.trust+.025*positive-.06*negative);return a.trust}
