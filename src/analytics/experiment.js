import {Engine} from '../core/engine.js';
import {createState,restore} from '../core/gameState.js';
export function run(state,turns){const e=new Engine(typeof state==='string'?restore(state):state);for(let i=0;i<turns;i++)if(!e.step())break;return e.state}
export function experiment(config,turns){return run(createState(config),turns)}
export function interval(xs){const n=xs.length;if(!n)return {mean:0,low:0,high:0,n};const mean=xs.reduce((a,b)=>a+b,0)/n;const sd=n>1?Math.sqrt(xs.reduce((s,x)=>s+(x-mean)**2,0)/(n-1)):0;const half=1.96*sd/Math.sqrt(n);return {mean,low:mean-half,high:mean+half,n}}
export function sweep(base,key,values,turns,seeds=[1]){return values.map(value=>({value,...interval(seeds.map(seed=>experiment({...base,[key]:value,seed},turns).stats.at(-1)?.totalRent??0))}))}
