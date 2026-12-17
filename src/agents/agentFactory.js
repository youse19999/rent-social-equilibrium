import {traits,principles} from './traits.js';
import {Agent} from './agent.js';
export function createAgent(id,r,opts={}){return new Agent({id,name:opts.name??'Agent '+String(id).padStart(3,'0'),community:opts.community??0,joined:0,status:'active',exitHistory:[],wealth:30,capacity:0.6+r.next()*0.8,consumption:1,maintenance:1,burden:0,contribution:0,claimed:0,received:0,trust:0.5,reputation:0.5,autonomy:0.8,position:0.5,traits:traits(r,opts.distribution,opts.traits),principles:opts.principles??principles.filter(()=>r.next()<0.08),strategy:opts.strategy??('S'+String(1+r.int(18)).padStart(2,'0')),learningMode:opts.learningMode??['q','evolution','imitation','bayes','rule','fixed'][r.int(6)],decisionMode:opts.decisionMode??['habit','max','softmax','threshold','principle','majority'][r.int(6)],memory:[],q:{},belief:{},lastAction:null,history:[],...opts})}
export function createAgents(n,r){return Array.from({length:n},(_,i)=>createAgent(i,r))}

