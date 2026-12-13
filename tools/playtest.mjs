/**
 * Offline integration test. No teleportation, no puzzle-state injection.
 * Drive yaw toward waypoints, send keyboard input and resolve real raycasts.
 */
import {chromium} from 'playwright-core'
import {launch} from './safe.mjs'
import {pathToFileURL} from 'node:url'
import path from 'node:path'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const en=process.argv.includes('--en'),tag=en?'en_':'cn_'
const browser=await launch(chromium,{channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-renderer-backgrounding']})
const page=await browser.newPage({viewport:{width:1440,height:810},offline:true})
let errors=[]
const log=(...x)=>console.log(...x)
page.setDefaultTimeout(7500)
page.on('pageerror',e=>{errors.push(e.message);log('PAGEERROR',e)})
page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());log('console error',m.text().slice(0,360))}})
page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
const key=k=>page.keyboard.press(k),click=c=>page.locator('[data-cmd="'+c+'"]:visible').first().click()
const snap=async name=>{await page.waitForTimeout(360);await page.screenshot({path:'captures/'+tag+name+'.jpg',quality:91})}
const mode=id=>page.waitForFunction(id=>QA.game.mode===id,id)
const state=()=>page.evaluate(()=>{const g=QA.game;return {m:g.mode,p:g.controls.snapshot().map(n=>+n.toFixed(2)),s:g.s,focus:g.focus,st:g.stack}})
async function go(x,z,speed=true){
 await mode('walk')
 const yaw=await page.evaluate(([x,z])=>{
   const c=QA.game.controls;const dx=x-c.p.x,dz=z-c.p.z;c.yaw=Math.atan2(-dx,-dz);c.pitch=0
   return c.yaw
 },[x,z])
 if(speed)await page.keyboard.down('Shift')
 await page.keyboard.down('w')
 try{
   await page.waitForFunction(([x,z,yaw])=>{
    const p=QA.game.controls.p
    const dx=x-p.x,dz=z-p.z
    return (-dx*Math.sin(yaw)-dz*Math.cos(yaw))<.192
   },[x,z,yaw],{timeout:6600})
 }finally{
   await page.keyboard.up('w')
   if(speed)await page.keyboard.up('Shift')
 }
 await page.waitForTimeout(185)
 const d=await page.evaluate(([x,z])=>{const p=QA.game.controls.p;return [Math.hypot(p.x-x,p.z-z),[p.x,p.z].map(n=>+n.toFixed(2)),QA.game.s.stage]},[x,z])
 log('walk',d[1],'stage',d[2])
 if(d[0]>.52)throw Error('Waypoint missed '+[x,z]+' by '+d[0])
}
async function face(id){
 const a=await page.evaluate(id=>{
  const g=QA.game,c=g.controls,v=g.world.byId[id].position,dx=v.x-c.p.x,dz=v.z-c.p.z
  c.yaw=Math.atan2(-dx,-dz);c.pitch=Math.atan2(v.y-c.eye,Math.hypot(dx,dz))
  return [c.p.x,c.p.z,v.x,v.z]
 },id)
 await page.waitForTimeout(119)
 const result=await state()
 if(result.focus!==id)throw Error('Expected '+id+' got '+result.focus+' at '+a)
}
async function use(id,next,photo=''){
 await face(id);await key('e')
 if(next)await mode(next)
 if(photo)await snap(photo)
 log(id,'->',(await state()).m)
}
const close=async()=>{await key('e');await mode('walk');await page.waitForTimeout(106)}
try{
 await page.goto(pathToFileURL(path.resolve('work/test.html')).href,{timeout:60000})
 await page.waitForFunction(()=>!!window.QA,null,{timeout:40000})
 if(en)await click('language')
 await snap('menu')
 await click('start');await mode('doc');await snap('letter');await close()
 await page.waitForTimeout(1270)
 assert.equal(await page.evaluate(()=>QA.game.sound.failed.length),0)
 await key('c');await page.waitForTimeout(350);assert(await page.evaluate(()=>QA.game.controls.eye<1.15));await key('c')
 await go(0,1)
 await go(-8.6,1)
 await go(-8.61,2.268)
 await use('doc1','doc','exercise');await close()
 await use('cup1','cup','mug');await key('f');await snap('seven');await close()
 await go(-8.63,4.531)
 await use('cup2','cup');await key('e');await close()
 await go(-12.11,4.375);await go(-12.14,2.92)
 await use('photo','photo','portrait');await key('f');await snap('back');await close()
 await go(-12.15,1.016);await go(-10.731,.966);await go(-10.73,-1.309)
 await use('cup0','cup','swallow');await key('f');await snap('four');await close()
 await go(-11.919,-1.962)
 await use('chest','lock','chest')
 await key('Enter');assert.equal((await state()).s.lockErrors,1)
 await click('clue');await mode('doc');await closeTo('lock')
 for(const k of '472')await key(k)
 await snap('answer');await key('Enter');await mode('doc');await snap('receipt');await close()
 assert.equal((await state()).s.chest,true)
 await go(-10.75,-1);await go(-10.731,.998);await go(-5.734,1.023)
 await face('slogan').catch(()=>{})
 await snap('change')
 await key('j');await mode('journal');await snap('journal');await click('read0');await mode('doc');await closeTo('journal');await key('j');await mode('walk')
 await go(-.23,1.06);await go(.05,-1.69);await go(5.682,-1.717)
 await use('door','walk','door')
 assert.equal((await state()).s.door,true)
 await page.waitForTimeout(950)
 await go(8.66,-1.726)
 assert.equal((await state()).s.hallActive,true)
 await snap('hall')
 await page.evaluate(()=>{QA.game.controls.yaw=Math.PI/2})
 await page.waitForTimeout(222)
 assert.equal((await state()).s.hallActive,false)
 await go(11.52,-1.945)
 await use('doc3','doc','ledger');await close()
 await go(10.72,-1.714);await go(10.72,1.88)
 await use('doc4','doc','log');await close()
 await go(11.33,2.425)
 await use('radio','board','radio')
 for(const k of '123')await key(k)
 await key('Enter');assert.equal((await state()).s.boardErrors,1)
 await click('chart');await mode('doc');await closeTo('board')
 for(const k of '241')await key(k)
 await snap('connected')
 await key('Enter');await mode('walk');await page.waitForTimeout(1820)
 assert.equal((await state()).s.stage,2);await snap('call')
 await key('p');await mode('pause')
 const prior=await state()
 await page.reload({timeout:60000});await page.waitForFunction(()=>!!window.QA,null,{timeout:40000})
 await snap('resume');await click('resume');await mode('walk');const resumed=await state()
 assert.equal(resumed.s.docs,prior.s.docs);assert.equal(resumed.s.radio,true)
 assert(Math.hypot(resumed.p[0]-prior.p[0],resumed.p[1]-prior.p[1])<.15)
 log('restore passed')
 await page.waitForTimeout(700)
 const route=async(...p)=>{for(let i=0;i<p.length;i+=2)await go(p[i],p[i+1])}
 await route(10.74,1.36,10.76,-1.673,5.173,-1.704,5.95,-4.6,6.07,-9.2,-5.9,-15.6,-8.1,-15.6)
 assert.equal((await state()).s.school,true);await snap('school')
 await route(-8.1,-12.4,-9.4,-12.05)
 await use('doc6','doc','essay');await close()
 assert.equal((await state()).s.essay,true)
 await route(-8.1,-12.6,-8.1,-15.6,-6.0,-15.6,-5.45,-13.5)
 assert.equal((await state()).s.chalk,true)
 await use('bell','walk','bell');await page.waitForTimeout(2600);assert.equal((await state()).s.rang,true)
 await route(5.8,-16.62,8.3,-16.62);assert.equal((await state()).s.kitchen,true);await snap('kitchen')
 await route(10.75,-15.3,10.75,-13.2,9.7,-12.55)
 await use('doc7','doc','ledger');await close();assert.equal((await state()).s.called,true)
 await route(10.75,-13.2,10.75,-15.3,8.3,-16.62,5.9,-16.4,6.07,-9.2,6.0,-5.3,5.173,-1.704,-.41,-1.616,-.467,.983,-9.416,1,-12.061,1.014,-12.153,2.793)
 await use('photo','photo','missing')
 assert.equal((await state()).s.photo,1)
 await key('f');await snap('found')
 await click('take');await mode('photo');await snap('alone');assert.equal((await state()).s.photo,2)
 await key('e');await mode('doc');await snap('name1')
 await key('f');await snap('name2');await close()
 let stage=await state();assert.equal(stage.s.taken,true);assert.equal(stage.s.docs,255);assert.equal(stage.s.photo,3)
 await snap('empty')
 await go(-12.096,.991);await go(-5.249,1);await go(-.11,1.079)
 await go(.09,7.133);await snap('last');await go(.06,17.136)
 await use('leave','cut');await mode('walk');assert((await state()).s.loop)
 await snap('loop')
 await go(0,17.078)
 await use('leave','ending');await page.waitForFunction(()=>QA.game.mode==='end',null,{timeout:17000})
 await snap('absent');assert.equal((await state()).s.ending,'absent')
 await click('after');await mode('walk')
 await route(-12.1,1.079,-5.249,1,5.173,-1.704,6.0,-5.3,6.07,-9.2,.4,-20,.4,-24.6,.4,-27.6)
 assert.equal((await state()).s.inHall,true);await snap('hall')
 await go(.55,-32.9)
 await use('seat','seat','seat');await click('sit')
 await page.waitForFunction(()=>QA.game.mode==='end',null,{timeout:17000})
 await snap('present');assert.equal((await state()).s.ending,'seat')
 await click('menu');await mode('title')
 assert.equal(errors.length,0)
 log('All gameplay tests passed',tag)
} catch(e) {
 log('FAIL',e,await state().catch(()=>null))
 await snap('error');process.exitCode=1
}finally{await browser.close()}
async function closeTo(m){await key('Escape');await mode(m)}

