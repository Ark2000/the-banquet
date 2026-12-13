import * as T from 'three'
import {AssetManager} from 'web-fps-engine'

// All bytes live in inert <script type="application/wfe-asset"> blocks. The AssetManager decodes
// Base64 off-thread into Blobs and drops the DOM text; textures decode with createImageBitmap and
// their CPU copies are closed after upload (restoreGPU() re-decodes after a context loss).
export const store=new AssetManager({
 pcmBudgetMB:64, // VillageSound runs its own 32 MB LRU and evicts through store.evictAudio
 bake:{fallback:()=>import('./bakes.js')}
})
export const maps={}, models={}, urls={}
const ids=mime=>Object.entries(store.payload.manifest.assets).filter(([,a])=>a.mime===mime).map(([id])=>id)
export const sounds=()=>ids('audio/ogg').map(id=>id.slice(4))
// Blob URLs for the few images shown in the DOM (title art, the family portrait, the wood grain).
const DOM_IMAGES=['family0','family1','family2','family3','plank']
export const picture=id=>urls[id]||''
async function url(id){
 if(!urls[id])urls[id]=URL.createObjectURL(await store.bytes(id))
 return urls[id]
}
// Title art is placed before the bundle in the file: show it as soon as it has decoded.
export function titleArt(){
 return Promise.all([...document.querySelectorAll('img[data-asset]')].map(async img=>{
  img.src=await url(img.dataset.asset)
  await img.decode().catch(()=>{})
 }))
}
// The prints sheet is cloned into three materials (offsets); keep its bitmap for those clones.
const KEEP=new Set(['prints'])
export async function assets(progress) {
 const imgs=ids('image/webp').filter(id=>id!=='gate'&&id!=='title')
 const glbs=ids('model/gltf-binary')
 let done=0
 const total=imgs.length+glbs.length
 const step=()=>progress(++done/total)
 const faces=Promise.all([store.font('Ink','font-ink',{display:'swap'}),...['Song','Grotesk'].map(s=>document.fonts.load('18px '+s,'赴宴'))])
 const NO_ANISO=new Set(['leaves','bamboo','karst'])
 await Promise.all([faces,...DOM_IMAGES.map(url),...imgs.map(async id=>{
   const t=await store.texture(id,{srgb:!id.endsWith('N'),repeat:true,aniso:NO_ANISO.has(id)?1:4,keepCPU:KEEP.has(id)})
   maps[id]=t
   step()
 }),...glbs.map(async id=>{
   const scene=await store.gltf(id)
   models[id]=scene
   scene.traverse(m=>{
     if(!m.isMesh)return
     m.castShadow=m.receiveShadow=true
     if(m.material.map)m.material.map.anisotropy=4
     if(id==='lamp'&&m.material.name.endsWith('glass')){
       m.material.transparent=true;m.material.opacity=.19;m.material.depthWrite=false
       m.castShadow=false
     }
   })
   step()
 })])
}
export function seed(s=15773){
 return (l=0,h=1)=>{
  s=(Math.imul(1664525,s)+1013904223)>>>0
  return l+(s/4294967296)*(h-l)
 }
}
export const rng=seed(196807)
export const TAU=Math.PI*2, HP=Math.PI*.5, PI=Math.PI
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
export const damp=(a,b,s,dt)=>T.MathUtils.damp(a,b,s,dt)

export function paint(w,h,fn,linear=false){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 const ctx=canvas.getContext('2d',{willReadFrequently:true})
 fn(ctx,w,h)
 const m=new T.CanvasTexture(canvas)
 m.anisotropy=4;m.wrapS=m.wrapT=T.RepeatWrapping
 m.colorSpace=linear?T.NoColorSpace:T.SRGBColorSpace
 textures.set(canvas,m)
 return m
}
const textures=new WeakMap()
// Painted canvases are kept: after a WebGL context loss three re-uploads them from the canvas.
// Paper ageing is a per-pixel loop over every sign and document. It runs on the bake workers;
// the canvas is repainted (and its texture re-uploaded) when the result returns. boot() awaits
// all of them before the first frame, so nothing is ever seen un-aged.
const ageing=new Set()
export function agePaper(c,w,h,strength=1,holes=false) {
 const data=c.getImageData(0,0,w,h)
 const job=store.bakes.run(null,'agePaper',{data:data.data,w,h,strength,holes},[data.data.buffer]).then(r=>{
  c.putImageData(new ImageData(r.data,w,h),0,0)
  const tex=textures.get(c.canvas)
  if(tex)tex.needsUpdate=true
 })
 ageing.add(job);job.finally(()=>ageing.delete(job))
 return job
}
export const aged=()=>Promise.all([...ageing])
export function letters(c,str,x,y,size,color,font='Ink',width=0,vertical=false){
 c.save()
 c.textAlign='center';c.textBaseline='middle';c.font=size+'px '+font+',serif';c.fillStyle=color
 const chars=Array.from(str)
 const space=width?width/chars.length:size*1.04
 chars.forEach((letter,i)=>{
   const d=(i-(chars.length-1)/2)*space
   c.fillText(letter,x+(vertical?0:d),y+(vertical?d:0),size*1.08)
 })
 c.restore()
}
export function star(ctx,x,y,r,color){
 ctx.save();ctx.translate(x,y);ctx.fillStyle=color;ctx.beginPath()
 for(let i=0;i<10;i++){
   const phase=i*PI/5-HP,rd=i%2?r*.39:r
   ctx.lineTo(Math.cos(phase)*rd,Math.sin(phase)*rd)
 }
 ctx.closePath();ctx.fill();ctx.restore()
}
export function handSign(text,opts={}){
 const {w=1024,h=192,bg='',ink='#8d170f',vertical=false,font='Ink',line=false}=opts
 return paint(w,h,(c)=>{
   const r=seed(h+text.length)
   if(bg){c.fillStyle=bg;c.fillRect(0,0,w,h)}
   if(bg)for(let i=0;i<260;i++){
     c.fillStyle='rgba(65,28,5,'+r(.01,.09)+')'
     c.fillRect(r(0,w),r(0,h),r(3,w/5),r(.1,2.2))
   }
   if(line){c.lineWidth=4;c.strokeStyle=ink;c.strokeRect(10,10,w-20,h-20)}
   let size=Math.min((vertical?w:h)*.84,(vertical?h:w)/(text.length+.36))
   letters(c,text,w*.5,h*.515,size,ink,font,(vertical?h:w)*.91,vertical)
   agePaper(c,w,h,1.18,true)
 })
}
