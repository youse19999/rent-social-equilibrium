import {power} from './power.js';
export function rank(agents){return [...agents].sort((a,b)=>power(b)-power(a)).map((a,i)=>({id:a.id,rank:i+1,power:power(a)}))}
