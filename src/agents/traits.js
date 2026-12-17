import {clamp} from '../core/random.js';
export const traitNames=['generosity','reciprocity','selfInterest','tolerance','autonomy','status','power','loyalty','risk','foresight','perception','learning'];
export const principles=['give','noExploit','noRetaliation','opposeUnfair','autonomy'];
export function traits(r,distribution='normal',override={}){let base=r.next(), out={};for(const k of traitNames)out[k]=clamp(distribution==='uniform'?r.next():0.5+r.normal()*0.19);out.generosity=clamp(out.generosity*0.8+base*0.2);return {...out,...override}}

