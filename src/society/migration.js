import {eligible} from './governance.js';
export function migrate(s,a,c){if(!c||c.status!=='active'||a.community===c.id||!eligible(c,a)||a.wealth<3)return null;const old=a.community;a.wealth-=3;a.community=c.id;a.status='active';a.exitHistory.push({turn:s.turn,reason:'migration',community:old});return {type:'migration',agent:a.id,from:old,to:c.id,cost:3}}
export function exit(s,a){if(a.status!=='active')return null;a.status='exited';a.exitHistory.push({turn:s.turn,reason:'voluntary',community:a.community});return {type:'exit',agent:a.id,community:a.community}}
