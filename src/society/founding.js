import {community} from './community.js';
export function found(s,a){if(a.status==='expelled'||a.wealth<5)return null;const c=community(s.nextCommunity++,s.turn,s.config);a.wealth-=5;c.treasury=5;s.communities.push(c);const old=a.community;a.community=c.id;a.status='active';a.exitHistory.push({turn:s.turn,reason:'founding',community:old});return {type:'founding',agent:a.id,community:c.id}}
