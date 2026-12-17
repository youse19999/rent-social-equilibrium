import {traits,principles} from './traits.js';
import {Agent} from './agent.js';
export function createAgent(id,r,opts={}){
 const data={
  id,name:'Agent '+String(id).padStart(3,'0'),community:0,joined:0,status:'active',exitHistory:[],
  wealth:30,capacity:.6+r.next()*.8,consumption:1,maintenance:1,burden:0,contribution:0,claimed:0,received:0,
  trust:.5,reputation:.5,autonomy:.8,position:.5,
  traits:traits(r,opts.distribution,opts.traits,{correlation:opts.correlation,outlierRate:opts.outlierRate}),
  principles:principles.filter(()=>r.next()<.08),strategy:'S'+String(1+r.int(18)).padStart(2,'0'),
  learningMode:r.pick(['q','evolution','imitation','bayes','rule','fixed']),
  decisionMode:r.pick(['habit','max','softmax','threshold','principle','majority']),
  memory:[],q:{},belief:{},lastAction:null,history:[]
 };
 const {traits:ignored,...overrides}=opts;
 return new Agent({...data,...overrides});
}
export function createAgents(n,r,options={}){return Array.from({length:n},(_,i)=>createAgent(i,r,options))}

