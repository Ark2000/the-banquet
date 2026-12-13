import {chromium} from 'playwright-core'
import {launch} from './safe.mjs'
import {pathToFileURL} from 'node:url'
import path from 'node:path'
const [pos,look,s,code,out]=JSON.parse(process.argv[2])
const browser=await launch(chromium,{channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']})
try{
 const page=await browser.newPage({viewport:{width:1280,height:720},offline:true})
 page.on('pageerror',e=>console.log('PAGE_ERROR',e.stack||e))
 await page.goto(pathToFileURL(path.resolve('work/test.html')).href)
 await page.waitForFunction(()=>!!window.QA,null,{timeout:120000})
 await page.click('#start');await page.keyboard.press('KeyF');await page.keyboard.press('e');await page.waitForTimeout(1200)
 const shot=async(name)=>{await page.evaluate(([pos,look,s])=>{const g=QA.game;Object.assign(g.s,s);g.sync(true)
   const dx=look[0]-pos[0],dz=look[2]-pos[2];g.controls.load([pos[0],pos[2],Math.atan2(-dx,-dz),Math.atan2(look[1]-1.598,Math.hypot(dx,dz))]);g.controls.tick(.001)},[pos,look,s])
  await page.waitForTimeout(700);await page.screenshot({path:'captures/'+name+'.jpg',quality:88})}
 await shot(out+'_a')
 console.log(await page.evaluate(code))
 await shot(out+'_b')
}finally{await browser.close()}
