export class Agent {
 constructor(data){Object.assign(this,data)}
 get active(){return this.status==='active'}
}
export function isActive(a){return a.status==='active'}
