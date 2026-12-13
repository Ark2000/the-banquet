import {chromium} from 'playwright-core'
import {launch} from './safe.mjs'
import {pathToFileURL} from 'node:url'
import path from 'node:path'
import fs from 'node:fs'
const browser=await launch(chromium,{channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-renderer-backgrounding']})
try{
 const page=await browser.newPage({viewport:{width:1440,height:810},offline:true})
 page.on('pageerror',e=>console.log('PAGE_ERROR',e))
 page.on('console',m=>console.log(m.type(),m.text().slice(0,820)))
 page.on('request',r=>{if(/^https?:/.test(r.url()))console.log('EXTERNAL',r.url())})
 await page.goto(pathToFileURL(path.resolve('work/test.html')).href)
 await page.waitForFunction(()=>!!window.QA||!document.getElementById('error').hidden)
 const snap=async id=>{await page.waitForTimeout(360);await page.screenshot({path:'captures/'+id+'.jpg',quality:93})}
 const state=async()=>page.evaluate(()=>{let {game:g}=QA;return {s:g.s,cont:g.controls.snapshot(),lock:g.controls.locked,mode:g.mode,focus:g.focus,stack:g.stack,ctx:g.sound.ctx?.state,fail:g.sound.failed}})
 await snap('menu')
 await page.click('#start')
 await snap('letter')
 await page.keyboard.press('KeyF');await snap('envelope')
 await page.keyboard.press('e')
 await page.waitForTimeout(1560)
 console.log('began',await state())
 await snap('hud')
 await page.keyboard.down('w')
 await page.waitForTimeout(3440)
 await page.keyboard.up('w')
 await snap('walk')
 console.log('after walk',await state())
 const targets=await page.evaluate(()=>Object.entries(QA.world.byId).map(([k,h])=>[k,h.position.toArray().map(n=>+n.toFixed(2))]))
 console.log(targets)
 const samples=await page.evaluate(async()=>{
    const times=[];let old=performance.now()
    for(let i=0;i<90;i++){await new Promise(r=>requestAnimationFrame(r));times.push(performance.now()-old);old=performance.now()}
    return {times:times.sort((a,b)=>a-b).filter((_,i)=>i%10===0).map(t=>+t.toFixed(1)),average:Math.round(90000/times.reduce((a,b)=>a+b)),stats:{...QA.view.gpu.info.render}}
 })
 console.log('performance',samples)
 await page.keyboard.press('j');await snap('field')
 await page.keyboard.press('j')
 await page.keyboard.press('p');await snap('pause')
 console.log('paused',await state())
 await page.click('#modal [data-cmd="settings"]');await snap('prefs')
 await page.keyboard.press('Escape')
 await page.keyboard.press('Escape')
 console.log('resume',await state())
 await page.evaluate(()=>QA.point('doc1',-8.52,2.04));await snap('readhint')
 await page.keyboard.press('e');await snap('diary')
 console.log('diary',await state())
}finally{await browser.close()}

