import {chromium} from 'playwright-core'
import {launch} from './safe.mjs'
import {pathToFileURL} from 'node:url'
import path from 'node:path'
import assert from 'node:assert/strict'
const browser=await launch(chromium,{channel:'chrome',headless:true})
const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,offline:true})
const fail=[]
try{
 await page.goto(pathToFileURL(path.resolve('work/test.html')).href)
 await page.waitForFunction(()=>!!window.QA)
 await page.evaluate(()=>{QA.game.slot={};QA.game.menuLabels()})
 for(const en of [false,true]){
  if(en)await page.tap('#language')
  for(const [width,height]of [[667,375],[844,390],[915,412],[640,320],[932,430],[740,360],[1024,600],[320,568],[375,667],[390,844],[420,903],[412,768],[768,1024],[810,1080],[834,1194],[820,1180],[1280,720],[1366,768],[1080,924],[1440,1080],[1920,1080],[2560,1080]]){
    await page.setViewportSize({width,height})
    const r=await page.evaluate(()=>{
      const q=c=>document.querySelector(c).getBoundingClientRect()
      return {top:q('#primary').top,bottom:q('#primary').bottom,left:q('#primary').left,height:q('#start').height,footer:q('.menuFoot').top}
    })
    if(r.left<0||r.bottom+6>r.footer||r.height<21){fail.push({width,height,en,r})}
    if([844,768,320,1440].includes(width)){
      await page.screenshot({path:'captures/title'+width+(en?'en':'')+'.jpg',quality:92})
    }
  }
 }
 console.log('44 menu arrangements tested',JSON.stringify(fail))
 assert.deepEqual(fail,[])
}finally{await browser.close()}

