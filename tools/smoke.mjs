// Quick boot smoke test of a build: errors, timings, a menu and an in-game screenshot.
import {chromium} from 'playwright-core'
import {launch} from './safe.mjs'
import {pathToFileURL} from 'node:url'
import path from 'node:path'
const file=process.argv[2]||'work/test.html'
const browser=await launch(chromium,{channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist','--enable-precise-memory-info']})
const page=await browser.newPage({viewport:{width:1280,height:720},offline:true})
const errors=[]
page.on('pageerror',e=>{errors.push(e.message);console.log('PAGEERROR',e.stack||e.message)})
page.on('console',m=>{if(['error','warning'].includes(m.type()))console.log(m.type(),m.text().slice(0,300))})
const t0=Date.now()
await page.goto(pathToFileURL(path.resolve(file)).href,{waitUntil:'commit'})
await page.waitForFunction(()=>document.querySelector('img.backdrop')?.complete&&document.querySelector('img.backdrop').naturalWidth>0,null,{timeout:30000})
console.log('title art',Date.now()-t0,'ms')
await page.waitForFunction(()=>document.getElementById('progress').style.opacity==='0'||!document.getElementById('error').hidden,null,{timeout:90000})
console.log('ready',Date.now()-t0,'ms', await page.evaluate(()=>document.getElementById('error').hidden?'':document.getElementById('error').textContent))
await page.screenshot({path:'captures/smoke_menu.jpg',quality:85})
await page.click('#start');await page.waitForSelector('#modal:not([hidden])');await page.keyboard.press('e')
await page.waitForSelector('#hud:not([hidden])',{timeout:45000})
await page.waitForTimeout(1500)
await page.screenshot({path:'captures/smoke_walk.jpg',quality:85})
console.log(await page.evaluate(()=>({heap:performance.memory&&(performance.memory.usedJSHeapSize/1048576).toFixed(1),mem:window.QA&&QA.game&&null})))
console.log('errors',errors.length)
await browser.close()
