export function updateBelief(a,id,success){const b=a.belief[id]??{alpha:1,beta:1};if(success)b.alpha++;else b.beta++;a.belief[id]=b;return b.alpha/(b.alpha+b.beta)}
