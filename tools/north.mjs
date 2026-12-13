import {chromium} from 'playwright-core'
import {launch} from './safe.mjs'
import {pathToFileURL} from 'node:url'
import path from 'node:path'
const only=process.argv[2]
const browser=await launch(chromium,{channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']})
try{
 const page=await browser.newPage({viewport:{width:1280,height:720},offline:true})
 page.on('pageerror',e=>console.log('PAGE_ERROR',e.stack||e))
 page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log(m.type(),m.text().slice(0,400))})
 await page.goto(pathToFileURL(path.resolve('work/test.html')).href)
 await page.waitForFunction(()=>!!window.QA||!document.getElementById('error').hidden,null,{timeout:120000})
 await page.click('#start');await page.keyboard.press('KeyF');await page.keyboard.press('e');await page.waitForTimeout(1500)
 const shots={
  gate0:[[1.5,1.6,2.5],[6.1,1.4,-7.1],{stage:0}],
  gate2:[[4.2,1.6,-3.2],[4.5,1.4,-20],{stage:2,radio:true}],
  yard:[[5.2,1.6,-9.2],[0,2.6,-30],{stage:2,radio:true}],
  back:[[0,1.6,-24.5],[1,2.2,-8],{stage:2,radio:true}],
  schoolX:[[-2.5,1.6,-11],[-10.75,1.8,-15.6],{stage:2,radio:true}],
  schoolI:[[-8.6,1.6,-16.4],[-10.75,1.5,-10.6],{stage:2,radio:true}],
  schoolT:[[-10.2,1.6,-12.2],[-10.75,1.2,-19.5],{stage:2,radio:true}],
  kitchenX:[[3,1.6,-11.5],[10.75,1.8,-15.6],{stage:2,radio:true}],
  kitchenI:[[8.9,1.6,-14.6],[13.6,1.0,-17.8],{stage:2,radio:true}],
  kitchenS:[[11.5,1.6,-17],[12,1.0,-12],{stage:2,radio:true}],
  hallX:[[0,1.6,-20.5],[0,2.7,-30],{stage:2,radio:true}],
  hallI:[[0,1.6,-26.9],[0,1.1,-35],{stage:3,radio:true}],
  seat:[[2.0,1.6,-31.3],[2.1,.82,-33.05],{stage:3,radio:true}],
  sky:[[0,1.6,-12],[0,6,-40],{stage:1}]
 }
 for(const [id,[pos,look,s]] of Object.entries(shots)){
  if(only&&!id.startsWith(only))continue
  const r=await page.evaluate(([pos,look,s])=>{const g=QA.game;Object.assign(g.s,s);g.sync(true)
   const dx=look[0]-pos[0],dz=look[2]-pos[2];g.controls.load([pos[0],pos[2],Math.atan2(-dx,-dz),Math.atan2(look[1]-1.598,Math.hypot(dx,dz))]);g.controls.tick(.001)
   const p=g.controls.p;return {at:[+p.x.toFixed(2),+p.z.toFixed(2)],ind:+QA.world.indoor(p).toFixed(2),room:QA.world.room(p)}},[pos,look,s])
  await page.waitForTimeout(700)
  r.id=await page.evaluate(()=>QA.world.pick(QA.camera))
  await page.screenshot({path:'captures/n_'+id+'.jpg',quality:88})
  console.log(id,JSON.stringify(r))
 }
}finally{await browser.close()}
