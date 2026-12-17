const DB='rent-equilibrium',STORE='saves';
export function localSave(key,json){localStorage.setItem('rent:'+key,json)}
export function localLoad(key){return localStorage.getItem('rent:'+key)}
function database(){return new Promise((resolve,reject)=>{const q=indexedDB.open(DB,1);q.onupgradeneeded=()=>q.result.createObjectStore(STORE);q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)})}
export async function indexedSave(key,value){const db=await database();return new Promise((resolve,reject)=>{const tx=db.transaction(STORE,'readwrite');tx.objectStore(STORE).put(value,key);tx.oncomplete=()=>{db.close();resolve()};tx.onerror=()=>{db.close();reject(tx.error)}})}
export async function indexedLoad(key){const db=await database();return new Promise((resolve,reject)=>{const tx=db.transaction(STORE);const q=tx.objectStore(STORE).get(key);q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);tx.oncomplete=()=>db.close()})}
