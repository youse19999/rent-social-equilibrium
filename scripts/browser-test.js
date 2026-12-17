import {chromium,firefox,webkit,devices} from 'playwright';
import {existsSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const engine=process.env.BROWSER_ENGINE??'chromium';
const chrome='C:/Program Files/Google/Chrome/Application/chrome.exe';
const edge='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const executablePath=process.env.BROWSER_PATH??(engine==='chromium'?(existsSync(chrome)?chrome:existsSync(edge)?edge:undefined):undefined);
const browser=await ({chromium,firefox,webkit,edge:chromium})[engine].launch({headless:true,...(engine==='edge'?{channel:'msedge'}:executablePath?{executablePath}:{})});
const device=process.env.TEST_DEVICE?devices[process.env.TEST_DEVICE]:null;
const page=await browser.newPage(device??{viewport:{width:1440,height:1000}});
const errors=[];page.on('pageerror',e=>errors.push(e.message));
try{
 await page.goto(process.env.TEST_URL??'http://127.0.0.1:8080/');
 if(await page.locator('#titleScreen').isVisible())await page.locator('#titleStart').click();
 await page.waitForFunction(()=>document.querySelector('#status').textContent==='準備完了');
 await page.locator('#step').click();
 await page.waitForFunction(()=>document.querySelector('#turn').textContent==='0001');
 assert.equal(await page.locator('.metric').count(),6);
 await page.locator('#mode').selectOption('participant');
 await page.locator('#action').selectOption('gift');
 await page.locator('#send').click();
 await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('予約'));
 await page.locator('#step').click();
 await page.waitForFunction(()=>document.querySelector('#turn').textContent==='0002');
 await page.locator('#save').click();
 await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('保存しました'));
 await page.locator('#step').click();
 await page.waitForFunction(()=>document.querySelector('#turn').textContent==='0003');
 await page.locator('#load').click();
 await page.waitForFunction(()=>document.querySelector('#turn').textContent==='0002');
 await page.locator('#mode').selectOption('observer');
 await page.locator('#help').click();assert.equal(await page.locator('#guide').isVisible(),true);await page.locator('#close').click();
 await page.locator('#speed').selectOption('fast');await page.locator('#play').click();
 await page.waitForFunction(()=>Number(document.querySelector('#turn').textContent)>=20,{},{timeout:60000});
 await page.locator('#play').click();
 if(!process.env.TEST_STATIC){
  await page.getByText('オンライン共同体',{exact:true}).click();
  await page.locator('#roomCreate').click();
  await page.waitForFunction(()=>document.querySelector('#remoteState').textContent.includes('TURN'),{},{timeout:15000});
  await page.locator('#remoteSend').click();
  await page.waitForFunction(()=>document.querySelector('#remoteStatus').textContent.includes('予約'));
  await page.locator('#roomLeave').click();
 }
 await page.locator('#sweep').click();
 await page.waitForFunction(()=>document.querySelector('#result').textContent.includes('結果'),{},{timeout:120000});
 await page.locator('#counter').click();
 await page.waitForFunction(()=>document.querySelector('#result').textContent.includes('現在状態から'),{},{timeout:120000});
 if(engine==='chromium'){
  await page.evaluate(async()=>{await navigator.serviceWorker.ready;if(!navigator.serviceWorker.controller)await new Promise(r=>navigator.serviceWorker.addEventListener('controllerchange',r,{once:true}))});
  await page.context().setOffline(true);await page.reload();
  await page.waitForFunction(()=>document.querySelector('#status').textContent==='準備完了');
  await page.locator('#step').click();await page.waitForFunction(()=>document.querySelector('#turn').textContent==='0001');
  await page.context().setOffline(false);
 }
 mkdirSync('test-results',{recursive:true});await page.screenshot({path:'test-results/dashboard.png',fullPage:true});
 await page.setViewportSize({width:390,height:844});await page.screenshot({path:'test-results/mobile.png',fullPage:true});
 assert.deepEqual(errors,[]);console.log('Browser smoke passed:',engine);
}finally{await browser.close()}
