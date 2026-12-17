import {createState} from './core/gameState.js';
import {community} from './society/community.js';
export const scenarios={
 'The Gift':{description:'継続的な贈与と負担を観測します。',giftRate:.6},
 'The Lemon Market':{description:'低い情報精度が評価に与える影響を観測します。',precision:.1,noise:1},
 'The Expulsion':{description:'追放の投票と権力の関係を観測します。',expulsion:true,policy:'weighted'},
 'The Free Rider':{description:'受益と貢献の非対称性を観測します。',giftRate:.5},
 'The Collapse':{description:'高い維持費と低い初期信用からの変化を観測します。',maintenance:6},
 'The Exodus':{description:'移住先のある世界で退出を観測します。',migration:true},
 'The Reconstruction':{description:'小規模な共同体から再建を観測します。',maintenance:3},
 'The Power Game':{description:'権力と貢献の分布を観測します。',policy:'weighted',distribution:'power'},
 'The Sanctuary':{description:'贈与と自律性を重視する社会を観測します。',expulsion:false,distribution:'need'},
 'Sandbox':{description:'自由な条件で実験します。'}
};
export function scenarioState(name='Sandbox',options={}){if(!(name in scenarios))throw Error('Unknown scenario');const {description,...preset}=scenarios[name];const s=createState({...preset,...options,scenario:name});const n=s.agents.length;
 for(const a of s.agents){if(name==='The Gift'&&a.id<Math.max(1,n*.1)){a.capacity*=2;a.traits.generosity=1;a.strategy='S01'}if(name==='The Free Rider'&&a.id<n*.6)a.strategy='S04';if(name==='The Collapse')a.trust=.25;if(name==='The Reconstruction'&&a.id>=Math.max(1,n*.2)){a.status='exited';a.exitHistory.push({turn:0,reason:'voluntary',community:0})}if(name==='The Power Game'){a.position=a.id<n*.2?.9:.2}if(name==='The Sanctuary'){a.traits.generosity=.9;a.principles=['noExploit','autonomy']}}
 if(name==='The Exodus'||name==='The Reconstruction'){s.communities.push(community(1,0,s.config));s.nextCommunity=2;if(name==='The Exodus')for(const a of s.agents.slice(Math.floor(n*.7)))a.community=1}
 return s
}
