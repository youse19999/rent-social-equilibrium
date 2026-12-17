export function rent(value,cost,price=0,opportunity=0){return {value,cost,price,opportunity,recipientSurplus:value-price,providerNet:price-cost-opportunity,externality:value-cost-opportunity}}
