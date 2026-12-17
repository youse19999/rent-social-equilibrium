import {tally} from './voting.js';
export function appeal(s,a,c,votes){if(a.status!=='expelled'||a.expelledFrom!==c.id||!tally(votes,c.policy,c.threshold).passed)return null;a.status='active';a.community=c.id;a.exitHistory.push({turn:s.turn,reason:'appeal upheld',community:c.id});return {type:'reinstatement',target:a.id,community:c.id}}
