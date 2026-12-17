import {readdirSync,readFileSync,writeFileSync,mkdirSync,cpSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {deflateSync} from 'node:zlib';
import path from 'node:path';
function crc(b){let c=0xffffffff;for(const x of b){c^=x;for(let j=0;j<8;j++)c=(c>>>1)^((c&1)?0xedb88320:0)}return (c^0xffffffff)>>>0}
function chunk(type,data){const t=Buffer.from(type),len=Buffer.alloc(4),sum=Buffer.alloc(4);len.writeUInt32BE(data.length);sum.writeUInt32BE(crc(Buffer.concat([t,data])));return Buffer.concat([len,t,data,sum])}
function icon(n){const raw=Buffer.alloc((n*4+1)*n);const pts=[[43,132],[96,47],[150,132],[96,99]];const lines=[[0,1],[1,2],[2,0],[0,3],[3,1],[3,2]];for(let y=0;y<n;y++)for(let x=0;x<n;x++){
 const X=x*192/n,Y=y*192/n;let lit=pts.some(([a,b])=>Math.hypot(X-a,Y-b)<12);
 for(const [i,j] of lines){const [a,b]=pts[i],[c,d]=pts[j],t=Math.max(0,Math.min(1,((X-a)*(c-a)+(Y-b)*(d-b))/((c-a)**2+(d-b)**2)));if(Math.hypot(X-a-t*(c-a),Y-b-t*(d-b))<4)lit=true}
 const o=y*(n*4+1)+1+x*4;raw.set(lit?[105,223,193,255]:[20,33,49,255],o)
 }const ih=Buffer.alloc(13);ih.writeUInt32BE(n,0);ih.writeUInt32BE(n,4);ih[8]=8;ih[9]=6;return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',ih),chunk('IDAT',deflateSync(raw)),chunk('IEND',Buffer.alloc(0))])}
mkdirSync('assets',{recursive:true});for(const n of [192,512])writeFileSync('assets/icon-'+n+'.png',icon(n));
const manifest=JSON.parse(readFileSync('manifest.webmanifest','utf8'));manifest.icons=[192,512].map(n=>({src:'./assets/icon-'+n+'.png',sizes:n+'x'+n,type:'image/png',purpose:'any'}));writeFileSync('manifest.webmanifest',JSON.stringify(manifest,null,2));
function walk(dir){return readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name).replaceAll('\\','/')])}
const files=['index.html','manifest.webmanifest',...walk('src').filter(f=>!f.startsWith('src/multiplayer/')),...walk('config'),...walk('css'),...walk('assets')];
const hash=createHash('sha256');for(const f of files)hash.update(readFileSync(f));const version=hash.digest('hex').slice(0,12);
const sw=`const CACHE='rent-${version}';const FILES=${JSON.stringify(files.map(f=>'./'+f))};
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('rent-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;e.respondWith(caches.match(e.request).then(hit=>hit??fetch(e.request).catch(()=>e.request.mode==='navigate'?caches.match('./index.html'):Response.error())))});
`;
writeFileSync('sw.js',sw);mkdirSync('dist',{recursive:true});for(const f of [...files,'sw.js']){mkdirSync(path.dirname('dist/'+f),{recursive:true});cpSync(f,'dist/'+f)}console.log('Static build:',files.length+1,'files',version);

