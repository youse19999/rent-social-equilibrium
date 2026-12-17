import {clamp} from '../core/random.js';
export const traitNames=['generosity','reciprocity','selfInterest','tolerance','autonomy','status','power','loyalty','risk','foresight','perception','learning'];
export const principles=['give','noExploit','noRetaliation','opposeUnfair','autonomy'];
export function traits(r,distribution='normal',override={},options={}){
 const out={},correlation=clamp(options.correlation??.4),latent=r.normal();
 for(const k of traitNames)out[k]=clamp(distribution==='uniform'?r.next():.5+r.normal()*.19);
 if(distribution!=='uniform'){
  for(const k of ['generosity','reciprocity','loyalty'])out[k]=clamp(.5+.19*(Math.sqrt(correlation)*latent+Math.sqrt(1-correlation)*r.normal()));
  out.status=clamp(out.status*(1-correlation)+out.power*correlation);
 }
 if(r.next()<(options.outlierRate??0)){const key=r.pick(traitNames);out[key]=r.next()<.5?0:1}
 return {...out,...override};
}

