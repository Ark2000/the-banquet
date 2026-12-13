import {chromium} from 'playwright-core'
import {launch} from './safe.mjs'
import {pathToFileURL} from 'node:url'
import path from 'node:path'
const [pos,look,pts]=JSON.parse(process.argv[2])
const browser=await launch(chromium,{channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']})
try{
 const page=await browser.newPage({viewport:{width:1280,height:720},offline:true})
 page.on('pageerror',e=>console.log('PAGE_ERROR',e.stack||e))
 await page.goto(pathToFileURL(path.resolve('work/test.html')).href)
 await page.waitForFunction(()=>!!window.QA,null,{timeout:120000})
 await page.click('#start');await page.keyboard.press('KeyF');await page.keyboard.press('e');await page.waitForTimeout(1200)
 const r=await page.evaluate(([pos,look,pts])=>{const g=QA.game
   const dx=look[0]-pos[0],dz=look[2]-pos[2];g.controls.load([pos[0],pos[2],Math.atan2(-dx,-dz),Math.atan2(look[1]-1.598,Math.hypot(dx,dz))]);g.controls.tick(.001)
   g.view.camera.position.set(pos[0],1.598,pos[2]);g.view.camera.lookAt(...look);g.view.camera.updateMatrixWorld()
   return pts.map(([x,y])=>{const t=QA.trace(x/640-1,1-y/360);if(!t)return null;let o=g.world.root.getObjectById(t[2]),names=[];for(;o&&names.length<5;o=o.parent)names.push(o.name||o.type);return [...t,names.join('<')]})},[pos,look,pts])
 for(const x of r)console.log(JSON.stringify(x))
}finally{await browser.close()}
