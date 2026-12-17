import {Random} from './random.js';
import {configOf} from '../../config/defaults.js';
import {createAgents} from '../agents/agentFactory.js';
import {Network} from '../society/network.js';
import {community} from '../society/community.js';
export function createState(options={}){const config=configOf(options),r=new Random(config.seed),agents=createAgents(config.population,r,{distribution:config.traitDistribution,correlation:config.traitCorrelation,outlierRate:config.outlierRate});return {version:1,config,r,turn:0,agents,network:Network.generate(agents,config.network,r),communities:[community(0,0,config)],coalitions:[],messages:[],events:[],stats:[],actions:[],nextCommunity:1,nextCoalition:1,player:null,ledger:{produced:0,consumed:0,decayed:0,fees:0},ended:false}}
export function snapshot(s){return JSON.stringify({...s,r:s.r.state,network:[...s.network.edges]})}
export function restore(json){const s=typeof json==='string'?JSON.parse(json):structuredClone(json);if(s.version!==1||!Array.isArray(s.agents)||!Array.isArray(s.network)||!Number.isInteger(s.turn))throw Error('Invalid save');s.config=configOf(s.config);s.r=new Random(s.r);s.network=new Network(s.network);validate(s);return s}
export function validate(s){for(const [i,a] of s.agents.entries()){if(a.id!==i||!Number.isFinite(a.wealth)||a.wealth<-.00001||!s.communities.some(c=>c.id===a.community))throw Error('Invalid agent '+i)}return true}
