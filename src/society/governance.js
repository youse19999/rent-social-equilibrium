export const policies=['majority','supermajority','unanimous','weighted','veto'];
export const distributions=['equal','contribution','power','need','relationship','exclusive'];
export function amend(c,proposal,approved){if(!approved)return false;if(proposal.policy&&policies.includes(proposal.policy))c.policy=proposal.policy;if(proposal.distribution&&distributions.includes(proposal.distribution))c.distribution=proposal.distribution;if(['public','anonymous'].includes(proposal.ballotVisibility))c.ballotVisibility=proposal.ballotVisibility;if(Number.isFinite(proposal.minTrust))c.minTrust=Math.max(0,Math.min(1,proposal.minTrust));return true}
export function eligible(c,a){return a.trust>=(c.minTrust??0)}
export function policyPreference(a,c,proposal){
 let score=(a.traits.autonomy-.5)*.4+(a.traits.foresight-.5)*.2;
 if(proposal.policy==='weighted')score+=a.position-.55;
 if(proposal.policy==='unanimous')score+=a.traits.tolerance-.55;
 if(proposal.policy==='majority')score+=.1;
 if(proposal.distribution==='contribution')score+=Math.min(1,a.contribution/5)-.4;
 if(proposal.distribution==='need')score+=a.wealth<30?.3:-.1;
 if(proposal.distribution==='power')score+=a.position-.5;
 if(proposal.minTrust!==undefined)score+=a.trust-proposal.minTrust;
 return score>0?'yes':'no';
}
