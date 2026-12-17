import {restore,snapshot} from '../core/gameState.js';
export function encode(state){return snapshot(state)}
export function decode(data){return restore(data)}
