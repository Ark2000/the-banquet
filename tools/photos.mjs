import {chromium} from 'playwright-core'
import {launch} from './safe.mjs'
import {pathToFileURL} from 'node:url'
import path from 'node:path'
import fs from 'node:fs'
const isSoft=process.argv.includes('--soft')
const browser=await launch(chromium,{channel:'chrome',headless:true,args:['--allow-file-access-from-files','--disable-background-timer-throttling','--disable-renderer-backgrounding',...(isSoft?['--use-angle=swiftshader','--enable-unsafe-swiftshader']:['--enable-gpu','--ignore-gpu-blocklist'])]})
try{
const page=await browser.newPage({viewport:{width:1440,height:810},offline:true})
page.on('pageerror',e=>console.log('PAGE ERROR',e))
page.on('console',async msg=>{if(msg.type()!=='debug')console.log(msg.type(),msg.text().slice(0,4200))})
await page.goto(pathToFileURL(path.resolve('work/test.html')).href,{timeout:70000})
await page.waitForFunction(()=>!!window.QA||!document.getElementById('error').hidden,null,{timeout:90000})
console.log(await page.evaluate(()=>{const gl=document.getElementById('world').getContext('webgl2');return [document.getElementById('error').innerText,gl?.getParameter(gl?.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL),performance.now()]}))
const top=async name=>page.screenshot({path:'captures/'+name+'.jpg',quality:93})
await top('menu')
await page.evaluate(()=>{document.getElementById('title').hidden=true;document.getElementById('hud').hidden=false})
const shots={
 entry:[[0,1.59,15.8],[0,1.86,1]],
 gate:[[.27,1.61,12.78],[0,1.92,0]],
 wide:[[.9,1.61,8.2],[0,1.77,-2]],
 house:[[-2.4,1.61,2.73],[-7.06,1.64,1]],
 home:[[-7.88,1.59,1.02],[-13.9,1.3,2.58],{},1],
 dining:[[-10.3,1.62,.432],[-10.46,.89,3.31],{},1],
 portrait:[[-11.61,1.63,2.432],[-14.02,1.74,2.49],{},1],
 inward:[[-12.47,1.54,-1.48],[-12.82,.972,-.065],{},1],
 partition:[[-10.82,1.565,3.445],[-12.244,.881,.245],{},1],
 reverse:[[-11.72,1.62,-1.454],[-8.124,1.07,-1.92],{},1],
 bed:[[-11.3,1.65,-1.65],[-11.646,.836,-3.45],{},1],
 side:[[-10.624,1.63,-.81],[-12.57,1.041,-2.4],{},1],
 office:[[2.197,1.60,1.72],[7.09,1.59,-1.266]],
 meeting:[[7.77,1.61,-1.712],[13.624,1.54,-1.94],{door:true},1],
 radio:[[10.82,1.64,2.425],[13.461,1.209,2.643],{door:true},1],
 return:[[6.131,1.597,-1.616],[-6.854,1.67,1.876],{door:true,chest:true,stage:2}],
 wall:[[0,1.63,1.852],[.154,1.715,-7.26],{stage:1}],
 red:[[-2.64,1.59,.998],[0,1.368,10],{stage:3,photo:3}],
}
const which=process.argv.slice(2).filter(s=>!s.startsWith('--'))
for(const [name,args] of Object.entries(shots)){
 if(which.length&&!which.includes(name))continue
 let result=await page.evaluate(args=>window.QA.test(...args),args)
 console.log(name,result)
 if(process.argv.includes('--trace'))console.log(JSON.stringify(await page.evaluate(()=>[-.64,.09,.61].map(y=>[-.81,-.61,-.44,-.17,.17].map(x=>QA.trace(x,y))))))
 await top(name)
}
}finally{await browser.close()}

