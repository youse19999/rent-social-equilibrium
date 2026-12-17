export const dimensions=['resources','trust','status','autonomy','relationship','fulfillment'];
export function utility(values,weights,cost=0){return dimensions.reduce((s,k)=>s+(values[k]??0)*(weights[k]??0),-cost)}
export function weights(a){const t=a.traits;return {resources:.3+t.selfInterest,trust:t.reciprocity,status:t.status,autonomy:t.autonomy,relationship:t.loyalty,fulfillment:t.generosity}}
