import {experiment,interval} from './experiment.js';
export function monteCarlo(config,turns,seeds){const results=seeds.map(seed=>{const s=experiment({...config,seed},turns);return {seed,stats:s.stats.at(-1)??{}}});return {results,totalRent:interval(results.map(r=>r.stats.totalRent??0)),trust:interval(results.map(r=>r.stats.trust??0))}}
