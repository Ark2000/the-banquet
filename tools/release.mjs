/**
 * Black-box release test. The staged directory contains ONLY the shipped HTML.
 * Read the same serialized slot as a visit would restore. No debug functions,
 * accelerators, memory edits, mocks, origins or game-state initialization.
 */
import {chromium} from 'playwright-core'
import {launch} from './safe.mjs'
import path from 'node:path'
import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const en=process.argv.includes('--en')
const src=path.resolve('赴宴.html')
const root=path.resolve('work',en?'Release copy EN':'离线测试 空目录')
fs.mkdirSync(root,{recursive:true})
const file=path.join(root,'赴宴.html')
fs.copyFileSync(src,file)
assert.deepEqual(fs.readdirSync(root),['赴宴.html'])
const data=fs.readFileSync(file)
const html=data.toString('utf8')
assert(!html.includes('window.QA'))
assert(!html.includes('@asset('))
assert(!html.includes('/*BUNDLE*/'))
assert(!html.includes('/*STYLES*/'))
console.log('Size, SHA-256',data.length,createHash('sha256').update(data).digest('hex'))
const pos=JSON.parse(fs.readFileSync('work/targets.json','utf8'))
const browser=await launch(chromium,{channel:'chrome',headless:true})
const ctx=await browser.newContext({viewport:{width:1366,height:768},offline:true})
const page=await ctx.newPage()
page.setDefaultTimeout(8000)
const errors=[],external=[]
page.on('pageerror',e=>{console.log(e);errors.push(e.message)})
page.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(0,300));errors.push(m.text().slice(0,50))}})
page.on('request',r=>{if(!/^(blob:|data:|about:)/.test(r.url())&&r.url()!==pathToFileURL(file).href)external.push(r.url().slice(0,135))})
const key=k=>page.keyboard.press(k)
const click=c=>page.locator('[data-cmd="'+c+'"]:visible').first().click()
const snap=async n=>{await page.waitForTimeout(360);await page.screenshot({path:'captures/ship_'+(en?'en_':'')+n+'.jpg',quality:90})}
const wait=(f,arg,timeout=10000)=>page.waitForFunction(f,arg,{timeout})
const mode=async m=>{
 if(m==='walk')return wait(()=>!document.getElementById('hud').hidden)
 if(m==='title')return wait(()=>!document.getElementById('title').hidden)
 return wait(n=>{const p=document.getElementById('modal');return !p.hidden&&p.dataset.kind===n},m)
}
const slot=()=>page.evaluate(()=>{
 window.dispatchEvent(new Event('pagehide'))
 return JSON.parse(localStorage.getItem('baishiao.episode1.v4'))
})
const turn=async(yaw,pitch=0)=>{
 const moved=await page.evaluate(([yaw,pitch])=>{
    const canvas=document.getElementById('world')
    const [, ,a,b]=JSON.parse(localStorage.getItem('baishiao.episode1.v4')).at
    const d=Math.atan2(Math.sin(yaw-a),Math.cos(yaw-a))
    if(document.pointerLockElement===canvas){
      document.dispatchEvent(new MouseEvent('mousemove',{bubbles:true,movementX:Math.round(-d/.00217),movementY:Math.round((b-pitch)/.00217)}))
    }else{
      let dx=Math.round(-d/.004),dy=Math.round((b-pitch)/.004)
      const poke=(type,x,y,button=0)=>canvas.dispatchEvent(new PointerEvent(type,{bubbles:true,pointerType:'mouse',pointerId:19,button,clientX:x,clientY:y}))
      if(Math.abs(dx)+Math.abs(dy)>0){
        poke('pointerdown',150,150);poke('pointermove',150+dx,150+dy);poke('pointercancel',150+dx,150+dy)
      }
    }
    return Boolean(document.pointerLockElement)
 },[yaw,pitch])
 await page.waitForTimeout(70)
 const [, ,az,el]=(await slot()).at
 if(Math.abs(Math.sin(yaw-az))>.011||Math.abs(el-pitch)>.011)throw Error('look failed '+JSON.stringify([yaw,pitch,az,el,moved]))
}
async function go(x,z){
 await mode('walk')
 const a=(await slot()).at,dx=x-a[0],dz=z-a[1]
 if(Math.hypot(dx,dz)<.152)return
 const yaw=Math.atan2(-dx,-dz)
 await turn(yaw)
 await page.keyboard.down('Shift')
 await page.keyboard.down('w')
 try{
   await wait(([x,z,yaw])=>{
     window.dispatchEvent(new Event('pagehide'))
     const [px,pz]=JSON.parse(localStorage.getItem('baishiao.episode1.v4')).at
     return (px-x)*Math.sin(yaw)+(pz-z)*Math.cos(yaw)<.20
   },[x,z,yaw],8500)
 }finally{await page.keyboard.up('w');await page.keyboard.up('Shift')}
 await page.waitForTimeout(221)
 const p=(await slot()).at
 if(Math.hypot(x-p[0],z-p[1])>.54)throw Error('walk missed '+JSON.stringify({x,z,p}))
}
async function walk(...points){for(let i=0;i<points.length;i+=2)await go(points[i],points[i+1])}
async function use(id,m,mouse=false){
 const c=(await slot()).at,[x,y,z]=pos[id]
 await turn(Math.atan2(c[0]-x,c[1]-z),Math.atan2(y-1.598,Math.hypot(c[0]-x,c[1]-z)))
 const label=await page.locator('#focus').textContent()
 assert(label.length>1,'empty focus on '+id)
 if(mouse)await page.mouse.click(680,381)
 else await key('e')
 if(m)await mode(m)
 console.log(id,label)
}
const close=async()=>{await key('e');await mode('walk');await page.waitForTimeout(127)}
async function boot(){
 await wait(()=>!!document.getElementById('error')&&(!document.getElementById('error').hidden||document.getElementById('progress').style.opacity==='0'),null,65000)
 assert.equal(await page.locator('#error').isVisible(),false)
 assert.equal(await page.evaluate(()=>typeof window.QA),'undefined')
 assert.equal(await page.evaluate(()=>navigator.onLine),false)
 await mode('title')
}
try{
 await page.goto(pathToFileURL(file).href,{timeout:65000})
 await boot()
 if(en)await click('language')
 await snap('menu')
 await click('about');await click('credits');assert.match(await page.locator('.licenseText').textContent(),/Walder/)
 await click('back');await click('back')
 await click('settings');await mode('settings')
 await click('set-quality-0');await click('set-quality-1');await click('back')
 await click('start');await mode('doc');await key('f');await key('f');await close()
 await page.waitForTimeout(1420)
 await snap('intro')
 await go(0,1)
 await walk(-8.6,1,-8.61,2.268)
 await use('doc1','doc',true);await close()
 await use('cup1','cup');await key('f');await close()
 await go(-8.63,4.531)
 await use('cup2','cup');await key('f');await close()
 await walk(-12.11,4.375,-12.14,2.92)
 await use('photo','photo');await key('f');await close()
 await walk(-12.15,1.016,-10.731,.966,-10.73,-1.309)
 await use('cup0','cup');await key('f');await close()
 await go(-11.919,-1.962)
 await use('chest','lock')
 assert.equal((await slot()).cups,7)
 await key('Enter')
 assert.equal((await slot()).lockErrors,1)
 for(const k of '472')await key(k)
 await key('Enter');await mode('doc');await close()
 assert((await slot()).chest)
 await walk(-10.75,-1,-10.731,.998,-5.734,1.023)
 await key('j');await mode('journal');await click('read0');await mode('doc');await key('Escape');await mode('journal');await key('j')
 await walk(-.23,1.06,.05,-1.69,5.682,-1.717)
 await use('door','walk')
 await go(8.66,-1.726)
 assert.equal((await slot()).hallActive,true)
 await turn(Math.PI/2);assert.equal((await slot()).hallActive,false)
 await go(11.52,-1.945)
 await use('doc3','doc');await close()
 await walk(10.72,-1.714,10.72,1.88)
 await use('doc4','doc');await close()
 await go(11.33,2.425)
 await use('radio','board')
 for(const k of '123')await key(k)
 await key('Enter')
 assert.equal((await slot()).boardErrors,1)
 for(const k of '241')await key(k)
 await snap('radio');await key('Enter');await mode('walk')
 await page.waitForTimeout(1525)
 assert.equal((await slot()).radio,true)
 await key('p');await mode('pause')
 const saved=await slot()
 await page.reload({timeout:65000});await boot()
 await click('resume');await mode('walk')
 const now=await slot()
 assert.deepEqual(now.at,saved.at);assert.equal(now.docs,saved.docs)
 await page.waitForTimeout(700)
 // North district: the gate in the square's north wall is open after the roll call.
 await walk(10.74,1.36,10.76,-1.673,5.173,-1.704,5.95,-4.6,6.07,-9.2,-5.9,-15.6,-8.1,-15.6)
 assert.equal((await slot()).school,true)
 await snap('school')
 await walk(-8.1,-12.4,-9.4,-12.05)
 await use('doc6','doc');await snap('essay');await close()
 assert.equal((await slot()).essay,true)
 await use('desk');await page.waitForTimeout(150)
 await walk(-8.1,-12.6,-8.1,-15.6,-6.0,-15.6,-5.45,-13.5)
 assert.equal((await slot()).chalk,true)
 await use('bell');await page.waitForTimeout(2600)
 assert.equal((await slot()).rang,true)
 await walk(5.8,-16.62,8.3,-16.62)
 assert.equal((await slot()).kitchen,true)
 await walk(10.75,-15.3,10.75,-13.2,9.7,-12.55)
 await use('doc7','doc');await snap('ledger');await close()
 assert.equal((await slot()).called,true)
 await walk(10.75,-13.2,10.75,-15.3,8.3,-16.62,5.9,-16.4,6.07,-9.2,6.0,-5.3,5.173,-1.704,-.41,-1.616,-.467,.983,-9.416,1,-12.061,1.014,-12.153,2.793)
 await use('photo','photo');assert.equal((await slot()).photo,1)
 await key('f');await click('take');assert.equal((await slot()).photo,2)
 await key('e');await mode('doc');await key('f');await close()
 assert.equal((await slot()).photo,3);assert.equal((await slot()).docs,255);assert.equal((await slot()).stage,3)
 await walk(-12.096,.991,-5.249,1,-.11,1.079,.09,7.133,.06,17.136)
 await use('leave');await page.waitForTimeout(1586)
 assert((await slot()).loop)
 await snap('renewed')
 await go(0,17.078);await use('leave')
 await wait(()=>document.querySelector('#modal[data-kind="end"]:not([hidden])'),null,18000)
 assert.equal((await slot()).ending,'absent')
 await snap('absent')
 await click('after');await mode('walk');await page.waitForTimeout(371)
 await walk(-12.1,1.079,-5.249,1,5.173,-1.704,6.0,-5.3,6.07,-9.2,.4,-20,.4,-24.6,.4,-27.6)
 assert.equal((await slot()).inHall,true)
 await snap('hall')
 await walk(.55,-32.9)
 await use('seat','seat');await snap('seat');await click('sit')
 await wait(()=>document.querySelector('#modal[data-kind="end"]:not([hidden])'),null,18000)
 assert.equal((await slot()).ending,'seat')
 await snap('present')
 await click('menu');await mode('title')
 assert.deepEqual(errors,[]);assert.deepEqual(external,[])
 console.log('OFFLINE BLACK BOX PASSED. Eight documents, school, kitchen and hall, both mistakes, load, both endings. No external dependencies.')
}catch(e){
 console.error(e.message,await slot().catch(()=>null))
 await snap('error');process.exitCode=1
}finally{await browser.close()}

