export class EventBus {constructor(){this.listeners=new Set()} subscribe(fn){this.listeners.add(fn);return ()=>this.listeners.delete(fn)} emit(event){for(const fn of this.listeners)fn(event)}}
