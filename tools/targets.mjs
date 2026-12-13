import {chromium} from 'playwright-core'
import {launch} from './safe.mjs'
import {pathToFileURL} from 'node:url'
import path from 'node:path'
import fs from 'node:fs'
const browser=await launch(chromium,{channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
try{
 const page=await browser.newPage({viewport:{width:960,height:540},offline:true})
 page.on('pageerror',e=>console.log('PAGE_ERROR',e.stack||e))
 await page.goto(pathToFileURL(path.resolve('work/test.html')).href)
 await page.waitForFunction(()=>!!window.QA,null,{timeout:120000})
 const t=await page.evaluate(()=>Object.fromEntries(Object.entries(QA.world.byId).map(([k,h])=>[k,h.position.toArray().map(n=>+n.toFixed(3))])))
 fs.writeFileSync('work/targets.json',JSON.stringify(t))
 console.log(JSON.stringify(t))
}finally{await browser.close()}
