export function produce(a,config,partners=0){const quantity=config.production*a.capacity*(1+Math.min(0.25,partners*0.025));a.wealth+=quantity;return quantity}
export function consume(a,config){const cost=(a.consumption+config.maintenance*a.maintenance);const paid=Math.min(a.wealth,cost);a.wealth-=paid;const decay=a.wealth*config.decay;a.wealth-=decay;return {paid,decay,shortfall:cost-paid}}
export function transactionCost(config,trust){return config.transactionCost*(1-clampTrust(trust))}
function clampTrust(t){return Math.max(0,Math.min(1,t))}

