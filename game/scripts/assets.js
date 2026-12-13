import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'

export const files=PAYLOAD.files, maps={}, models={}
export const bytes=id=>{
 const s=files[id]
 if(!s)throw Error('Resource not present: '+id)
 const a=Uint8Array.fromBase64?Uint8Array.fromBase64(s):Uint8Array.from(atob(s),c=>c.charCodeAt(0))
 return a.buffer
}
export const picture=n=>'data:image/webp;base64,'+files[n]
export async function assets(progress) {
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
 const tex=new T.TextureLoader()
 let done=0
 function step(){progress(++done/(PAYLOAD.imgs.length+PAYLOAD.glbs.length))}
 const faces=['Ink','Song','Grotesk'].map(s=>document.fonts.load('18px '+s,'赴宴'))
 await Promise.all([...faces,...PAYLOAD.imgs.map(async id=>{
   const t=await tex.loadAsync(picture(id))
   t.colorSpace=id.endsWith('N')?T.NoColorSpace:T.SRGBColorSpace
   t.wrapS=t.wrapT=T.RepeatWrapping
   t.anisotropy=4
   maps[id]=t
   step()
 }),...PAYLOAD.glbs.map(async id=>{
   const {scene}=await loader.parseAsync(bytes(id),'')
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
 return m
}
export function agePaper(c,w,h,strength=1,holes=false) {
 const f=seed(w*41+h*5),data=c.getImageData(0,0,w,h),d=data.data
 for(let i=0;i<d.length;i+=4){
   if(!d[i+3])continue
   let x=(i/4)%w, y=Math.floor(i/4/w)
   const v=(f(-19,19)+f(-9,7))*strength
   const u=Math.min(x,w-x,y,h-y)
   if(holes&&(v<-20||u<f(0,6)))d[i+3]*=f(.1,.8)
   d[i]+=v;d[i+1]+=v;d[i+2]+=v
 }
 c.putImageData(data,0,0)
}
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

