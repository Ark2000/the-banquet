import {chromium} from 'playwright-core'
import {launch} from './safe.mjs'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
const soft=process.argv.includes('--soft')
const browser=await launch(chromium,{channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist',...(soft?['--use-angle=swiftshader','--enable-unsafe-swiftshader']:[])]})
try{
 const page=await browser.newPage({viewport:{width:1440,height:810},offline:true})
 page.on('pageerror',e=>console.log('PAGE ERROR',e))
 await page.goto(pathToFileURL(path.resolve('work/test.html')).href)
 await page.waitForFunction(()=>!!window.QA)
 const results=await page.evaluate(async(soft)=>{
  const {game,view,world,settings,camera}=QA
  if(soft){settings.quality=0;view.size(settings)}
  const parts=world.root.children
  const counts={}
  const data={}
  const vec=a=>a.slice(0,3).map(x=>+x.toFixed(1))
  const seen=new Set()
  let vBytes=0
  view.scene.traverseVisible(o=>{
    if(!o.isMesh)return
    let root=o
    while(root.parent!==world.root&&root.parent&&root!==world.root)root=root.parent
    const g=o.geometry
    if(!seen.has(g)){
      seen.add(g)
      for(const a of Object.values(g.attributes))vBytes+=a.array.byteLength
      if(g.index)vBytes+=g.index.array.byteLength
    }
    const mat=o.material,tag=root.isInstancedMesh?'prop':(parts.indexOf(root)+'')
    const p=data[tag]??={tri:0,calls:0}
    const n=(g.index?.count??g.attributes.position.count)/3*(o.count??1)
    p.tri+=Math.round(n);p.calls++
    if(n<15000)return
    counts[o.id]={n:Math.round(n),group:tag,mat:mat.name||mat.map?.name||mat.color?.getHexString(),copies:o.count||1}
  })
  const perf={}
  game.events.reset();document.getElementById('title').hidden=true
  for(const [key,p,aim] of [['gate',[0,1.59,13],[0,1.5,1]],['home',[-10,1.6,1.014],[-14,1.3,2.61]],['office',[10.42,1.61,-1.79],[13.3,1.5,-2.21]],['yard',[5,1.6,-9.5],[0,2.4,-30]],['school',[-8.6,1.6,-16.4],[-10.75,1.5,-10.6]],['hall',[0,1.6,-27],[0,1.1,-35]],['north',[0,1.6,-6],[0,2,-30]]]){
   let v=QA.test(p,aim,{door:true,stage:1},Number(['home','office','school','hall'].includes(key)))
   const t=performance.now(),times=[]
   for(let i=0;i<(soft?7:55);i++){let now=performance.now();view.draw(.016,Number(['home','office','school','hall'].includes(key)),0,settings);await new Promise(resolve=>requestAnimationFrame(resolve));times.push(performance.now()-now)}
   perf[key]=[[view.gpu.info.render.calls,view.gpu.info.render.triangles],Math.round(times.length*1000/(performance.now()-t)),times.sort((a,b)=>a-b).filter((n,i)=>i%10===4).map(Math.round)]
  }
  return {count:Object.values(counts).sort((a,b)=>b.n-a.n).slice(0,20),groups:data,vM:Math.round(vBytes/1048576),perf}
 },soft)
 console.log(JSON.stringify(results.perf))
}finally{await browser.close()}

