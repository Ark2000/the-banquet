import {chromium} from 'playwright-core'
import {launch} from './safe.mjs'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
const browser=await launch(chromium,{channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']})
const en=process.argv.includes('--en')
const page=await browser.newPage({viewport:{width:844,height:390},offline:true,hasTouch:true})
page.on('pageerror',e=>console.log('ERROR',e))
try{
 await page.goto(pathToFileURL(path.resolve('work/test.html')).href)
 await page.waitForFunction(()=>!!window.QA)
 const snap=async id=>{await page.waitForTimeout(250);await page.screenshot({path:'captures/'+(en?'EN':'')+id+'.jpg',quality:85})}
 if(en)await page.tap('#language');await snap('smallMenu')
 await page.tap('#start');await snap('smallLetter')
 await page.tap('#modal button.primary');await page.waitForTimeout(1623);await snap('smallWorld')
 await page.tap('[data-touch=book]');await snap('smallJournal');await page.tap('button.back')
 await page.tap('[data-touch=pause]');await snap('smallPause')
 await page.tap('button[data-cmd=settings]:visible');await snap('smallSettings')
 const viewports=[[844,390],[390,844],[1280,720],[1280,900],[960,640],[1600,680],[720,420]]
 for(const [i,[width,height]] of viewports.entries()){
   await page.setViewportSize({width,height})
   const rows=await page.evaluate(async()=>{
     const g=QA.game,modal=document.getElementById('modal')
     g.s.docs=63;g.s.cups=7;g.s.sawPhoto=true;g.s.lastInfo='roll';g.hintOpen=true
     const rows=[]
     for(const [m,i,side] of [['doc',0],['doc',1],['doc',2],['doc',3],['doc',4],['doc',5],['doc',5,1],['lock'],['board'],['journal'],['photo'],['cup'],['end'],['settings'],['guide'],['credits']]){
      g.mode=m;g.side=side||0;g.doc=i||0;g.cup=0;g.renderPanel()
      const nodes=[...modal.querySelectorAll('button, .sheet,.journal, .margin,.puzzle,.simple,.finish')]
      const bb=nodes.map(n=>n.getBoundingClientRect())
      const out=[Math.min(...bb.map(b=>b.left)),Math.max(...bb.map(b=>b.right))-innerWidth,Math.min(...bb.map(b=>b.top)),modal.scrollHeight-innerHeight]
      if(out[0]<-1||out[1]>1||out[2]<-1||out[3]>1)rows.push([m,i,side,...out.map(Math.round)])
     }
     return rows
   })
   console.log(width,height,JSON.stringify(rows))
   if(i<=1){
    for(const [m,n] of [['doc',3],['lock',0],['board',0],['cup',0]]){
     await page.evaluate(([m,n])=>{const g=QA.game;g.mode=m;g.doc=n;g.cup=1;g.renderPanel()},[m,n])
     await snap((i?'tall':'small')+m)
    }
   }
 }
}finally{await browser.close()}

