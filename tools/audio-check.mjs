import {chromium} from 'playwright-core'
import {launch} from './safe.mjs'
import {pathToFileURL} from 'node:url'
import path from 'node:path'
import assert from 'node:assert/strict'
const browser=await launch(chromium,{channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']})
const page=await browser.newPage({viewport:{width:1280,height:720},offline:true})
const errors=[]
page.on('pageerror',e=>errors.push(e.message))
page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,512))})
const wait=async fn=>page.waitForFunction(fn,null,{timeout:23000})
const cap=async()=>page.evaluate(()=>document.querySelector('#speech.show')?.textContent)
const hit=k=>page.keyboard.press(k)
const snap=async n=>page.screenshot({path:'captures/'+n+'.jpg',quality:87})
try{
 await page.goto(pathToFileURL(path.resolve('work/test.html')).href)
 await wait(()=>!!window.QA)
 await page.click('#start');await hit('e');await wait(()=>QA.game.mode==='walk')
 const status=await page.evaluate(()=>{
   const sound=QA.game.sound
   let max=0
   for(const buffer of Object.values(sound.buffers))for(const s of buffer.getChannelData(0))max=Math.max(max,Math.abs(s))
   return [sound.ctx.state,sound.failed,Object.keys(sound.buffers).length,+max.toFixed(3)]
 })
 console.log('decoded audio',status)
 assert.equal(status[0],'running');assert.deepEqual(status[1],[]);assert(status[2]>=37);assert(status[3]<1.05)
 await page.evaluate(()=>{const g=QA.game;g.s.home=g.s.chest=g.s.door=true;g.events.rollcall()})
 await wait(()=>QA.game.s.lastInfo==='roll')
 assert.match(await cap(),/下面点名/)
 await hit('j')
 const heard=await page.locator('.heard').innerText()
 assert(!heard.includes('韦秀兰'))
 await hit('j')
 await wait(()=>QA.game.s.lastLine===1)
 assert.match(await cap(),/秦玉珍/)
 await hit('p')
 const timing=await page.evaluate(()=>QA.game.sound.ctx.currentTime)
 await page.waitForTimeout(550)
 assert(Math.abs(timing-await page.evaluate(()=>QA.game.sound.ctx.currentTime))<.071)
 await hit('p')
 await wait(()=>QA.game.s.lastLine===2)
 assert.match(await cap(),/韦秀兰/)
 assert(!(await cap()).includes('方守义'))
 await wait(()=>QA.game.s.lastInfo==='frame')
 assert.match(await cap(),/九号户/)
 assert.equal(await page.evaluate(()=>QA.game.s.frameHeard),false)
 await wait(()=>QA.game.s.frameHeard)
 assert.match(await cap(),/花名册/)
 await snap('listened')
 console.log('Synchronized captions, delayed journal and objective OK')
 await page.evaluate(()=>QA.game.events.register())
 await wait(()=>QA.game.s.lastInfo==='last')
 assert(!(await cap()).includes('林'))
 await wait(()=>QA.game.s.lastLine===1)
 assert.equal((await cap()).includes('生'),false)
 await wait(()=>QA.game.s.lastLine===4)
 assert.match(await cap(),/林秋生老师/)
 await page.evaluate(()=>QA.game.events.end('seat'))
 await wait(()=>QA.game.events.track?.id==='here')
 assert.match(await cap(),/到/)
 assert(await page.evaluate(()=>+getComputedStyle(document.getElementById('hud')).zIndex>+getComputedStyle(document.getElementById('fade')).zIndex))
 await page.waitForTimeout(650);await snap('here')
 await wait(()=>QA.game.events.track?.id==='empty')
 assert.match(await cap(),/全员到齐/)
 await wait(()=>QA.game.mode==='end')
 console.log('Final reply visible and ending complete')
 assert.deepEqual(errors,[])
}finally{await browser.close()}

