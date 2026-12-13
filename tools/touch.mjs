import {chromium} from 'playwright-core'
import {launch} from './safe.mjs'
import {pathToFileURL} from 'node:url'
import path from 'node:path'
import assert from 'node:assert/strict'
const browser=await launch(chromium,{channel:'chrome',headless:true})
const page=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:844,height:390},offline:true})
const errors=[]
const cdp=await page.context().newCDPSession(page)
const touch=(type,x=0,y=0)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:1,force:1}]})
page.on('pageerror',e=>errors.push(e.message))
page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))})
page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url().slice(0,220))})
const btn=id=>page.tap('[data-cmd="'+id+'"]:visible')
const snap=async n=>{await page.waitForTimeout(360);await page.screenshot({path:'captures/touch_'+n+'.jpg',quality:92})}
const mode=name=>page.waitForSelector('#modal[data-kind="'+name+'"]:visible')
const begin=()=>page.waitForSelector('#hud:visible')
const walk=async ms=>{
 const a=await page.locator('#stick').boundingBox()
 await touch('touchStart',a.x+a.width/2,a.y+6)
 await page.waitForTimeout(ms)
 await touch('touchEnd')
 await page.waitForTimeout(240)
}
const drag=async(dx,dy=0)=>{
 await touch('touchStart',188,175)
 for(let j=1;j<=14;j++){await touch('touchMove',188+dx*j/14,175+dy*j/14)}
 await touch('touchEnd');await page.waitForTimeout(240)
}
try{
 await page.addInitScript(()=>{
  for(const k of ['getItem','setItem'])Storage.prototype[k]=function(){throw new DOMException('Disabled for this test','SecurityError')}
 })
 await page.goto(pathToFileURL(path.resolve('赴宴.html')).href)
 await page.waitForFunction(()=>document.querySelector('#progress')?.style.opacity==='0',null,{timeout:60000})
 await page.tap('#start')
 await mode('doc');await btn('back');await begin()
 await page.waitForTimeout(1150)
 const error=await page.locator('#saved').textContent()
 assert.match(error,/存档/);assert.equal(await page.locator('#stick').isVisible(),true)
 await snap('walk')
 await walk(2400)
 await snap('square')
 await page.waitForFunction(()=>document.querySelector('#thought').textContent.includes('狗叫'),null,{timeout:3000})
 await drag(-125,12)
 await snap('drag')
 await page.tap('[data-touch=crouch]')
 await page.tap('[data-touch=book]');await mode('journal');await btn('hint')
 await snap('journal');await btn('read0');await mode('doc');await btn('back');await mode('journal');await btn('back')
 await page.tap('[data-touch=pause]');await mode('pause')
 await btn('settings');await btn('set-en-1');await btn('set-motion-0');await btn('set-quality-0');await btn('back');await mode('pause')
 await btn('menu')
 assert.equal(await page.locator('#resume').textContent(),'Continue');assert(await page.locator('#resume').isVisible())
 await page.setViewportSize({width:390,height:844})
 await snap('tall')
 await btn('start');await mode('confirm');await btn('back');await btn('resume');await begin()
 await page.waitForTimeout(1300)
 assert(await page.locator('#stick').isVisible())
 await snap('after')
 await page.tap('[data-touch=pause]');await btn('guide')
 await snap('guide')
 await btn('back');await btn('menu')
 assert.deepEqual(errors,[])
 console.log('Touch and disabled storage passed: real joystick and drag, chapter entry, hint, read, language, low quality, cancel overwrite, in-memory continue and rotate.')
} catch(e){console.log(e,errors);await snap('error');process.exitCode=1}
finally{await browser.close()}

