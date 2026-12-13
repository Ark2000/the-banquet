import {V,clamp,damp} from './assets.js'
import {t} from './story.js'
export class Controls{
 constructor(game,canvas){
  this.game=game;this.canvas=canvas;this.keys=new Set()
  this.p=V();this.yaw=0;this.pitch=.031;this.velocity=V();this.stick=[0,0];this.touch=false
  this.distance=0;this.stride=0;this.eye=1.598;this.bob=0;this.zoom=false;this.crouch=false;this.drag=null;this.autoLock=true
  this.bind()
 }
 load(at){
  const [x,z,yaw,pitch]=at
  this.p.set(x,0,z);this.yaw=yaw;this.pitch=pitch;this.reset()
  this.eye=1.598;this.crouch=false;this.distance=0;this.bob=0
 }
 snapshot(){return [this.p.x,this.p.z,this.yaw,this.pitch]}
 reset(){
  this.keys.clear();this.velocity.set(0,0,0);this.stick=[0,0];this.drag=null;this.zoom=false
  document.querySelector('#stick i').style.transform=''
 }
 get locked(){return document.pointerLockElement===this.canvas}
 capture(){
  if(this.game.mode!=='walk'||this.touch||this.locked)return
  if(!this.canvas.requestPointerLock){this.freeMouse();return}
  this.canvas.focus({preventScroll:true})
  try{
   const promise=this.canvas.requestPointerLock()
   if(promise)promise.catch(()=>this.freeMouse())
  }catch{this.freeMouse()}
 }
 freeMouse(){
  this.autoLock=false
  const g=this.game
  if(g.mode!=='walk'||this.touch||this.locked||g.helpShown)return
  g.helpShown=true
  g.events.show('bar',t('按住鼠标拖动视角，轻点画面锁定。也可用方向键环顾。','Drag to look or click to capture the mouse. The arrow keys also turn.'),6)
 }
 release(){
  if(this.locked)document.exitPointerLock?.()
  this.reset()
 }
 look(dx,dy,touch=false){
  if(!Number.isFinite(dx)||!Number.isFinite(dy))return
  const k=this.game.cfg.sensitivity*(touch?.004:.00217)*(this.zoom?.55:1)
  this.yaw-=dx*k
  this.pitch=clamp(this.pitch-dy*k*(this.game.cfg.invert?-1:1),-1.483,1.435)
 }
 bind(){
  const g=this.game,canvas=this.canvas
  document.addEventListener('pointerlockchange',()=>{
   if(this.locked){
    this.autoLock=true
    if(g.mode!=='walk'&&g.mode!=='cut')document.exitPointerLock?.()
    return
   }
   if(g.mode==='walk'&&this.wasLocked)g.pause()
   else if(g.mode==='cut')this.freeMouse()
   this.wasLocked=false
  })
  document.addEventListener('pointerlockchange',()=>{this.wasLocked=this.locked})
  document.addEventListener('pointerlockerror',()=>this.freeMouse())
  document.addEventListener('mousemove',e=>{
    if(g.mode==='walk'&&this.locked)this.look(e.movementX,e.movementY)
  })
  document.addEventListener('keydown',e=>{
    if((e.ctrlKey&&e.code!=='ControlLeft')||e.metaKey||e.altKey)return
    if(g.mode!=='walk'){if(g.key(e))e.preventDefault();return}
    if(e.code==='Tab'||e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault()
    if(e.repeat)return
    this.keys.add(e.code)
    switch(e.code){
      case 'KeyC':this.crouch=!this.crouch;break
      case 'KeyJ':case 'Tab':case 'KeyI':g.book();break
      case 'KeyH':g.book(true);break
      case 'KeyE':case 'Enter':case 'Space':g.use();break
      case 'Escape':case 'KeyP':g.pause();break
      case 'KeyF':g.objective();break
    }
  })
  document.addEventListener('keyup',e=>this.keys.delete(e.code))
  canvas.addEventListener('contextmenu',e=>e.preventDefault())
  document.addEventListener('pointerdown',e=>{
    if(e.pointerType==='touch'&&!this.touch){
      this.touch=true;document.getElementById('game').classList.add('tactile')
    }
  },true)
  canvas.addEventListener('pointerdown',e=>{
   if(g.mode!=='walk')return
   if(e.button===2){this.zoom=true;return}
   if(e.button!==0)return
   if(this.locked)return
   this.drag=[e.clientX,e.clientY,e.pointerId,0]
   try{canvas.setPointerCapture(e.pointerId)}catch{}
  })
  canvas.addEventListener('pointermove',e=>{
   if(this.locked||!this.drag||this.drag[2]!==e.pointerId||g.mode!=='walk')return
   const dx=e.clientX-this.drag[0],dy=e.clientY-this.drag[1]
   this.look(dx,dy,true);this.drag[0]=e.clientX;this.drag[1]=e.clientY;this.drag[3]+=Math.abs(dx)+Math.abs(dy)
  })
  canvas.addEventListener('pointerup',e=>{
   if(e.button===2)this.zoom=false
   if(g.mode!=='walk'||e.button!==0)return
   if(this.locked){g.use();return}
   if(this.drag?.[2]!==e.pointerId)return
   if(this.drag[3]<7){
    if(g.focus)g.use()
    else this.capture()
   }
   this.drag=null
  })
  canvas.addEventListener('pointercancel',()=>{this.drag=null;this.zoom=false})
  const stick=document.getElementById('stick')
  const move=e=>{
    const b=stick.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2
    const r=Math.max(b.width*.32,Math.hypot(x,y))
    this.stick=[x/r,y/r]
    stick.firstElementChild.style.transform='translate('+x/r*b.width*.32+'px,'+y/r*b.height*.32+'px)'
  }
  stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);this.movingTouch=e.pointerId;move(e)}
  stick.onpointermove=e=>{if(this.movingTouch===e.pointerId)move(e)}
  stick.onlostpointercapture=()=>{this.stick=[0,0];this.movingTouch=null;stick.firstElementChild.style.transform=''}
  document.querySelectorAll('[data-touch]').forEach(b=>b.onclick=()=>{
    if(g.mode!=='walk')return
    switch(b.dataset.touch){
      case 'pause':g.pause();break
      case 'crouch':this.crouch=!this.crouch;break
      case 'book':g.book();break
      case 'use':g.use()
    }
  })
  window.addEventListener('blur',()=>{
   this.reset()
   if(g.mode==='walk'&&!__TEST__)g.pause()
  })
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){
      if(g.mode==='walk')g.pause()
      g.sound.pause(true)
    }else if(g.started&&!g.stack.includes('pause')&&!['pause','settings','title'].includes(g.mode)){g.last=performance.now();g.sound.pause(false)}
  })
 }
 tick(dt){
  const {cfg,world,view,sound}=this.game,cam=view.camera
  const held=k=>this.keys.has(k)?1:0
  const turn=(held('ArrowLeft')-held('ArrowRight')),tilt=held('ArrowUp')-held('ArrowDown')
  this.yaw+=turn*dt*1.693*cfg.sensitivity
  this.pitch=clamp(this.pitch+tilt*dt*1.198*(cfg.invert?-1:1),-1.483,1.435)
  const x=held('KeyD')-held('KeyA')+this.stick[0],z=held('KeyS')-held('KeyW')+this.stick[1]
  const jp=this.crouch||held('ControlLeft')
  const targetSpeed=(jp?1.08:this.zoom?1.32:held('ShiftLeft')||held('ShiftRight')?3.65:2.31)/Math.max(1,Math.hypot(x,z))
  const vx=(x*Math.cos(this.yaw)+z*Math.sin(this.yaw))*targetSpeed
  const vz=(z*Math.cos(this.yaw)-x*Math.sin(this.yaw))*targetSpeed
  const v=this.velocity
  v.x=damp(v.x,vx,16,dt);v.z=damp(v.z,vz,16,dt)
  this.eye=damp(this.eye,jp?1.035:1.598,13.29,dt)
  const p=this.p,oldX=p.x,oldZ=p.z
  const iters=Math.max(1,Math.ceil(v.length()*dt/.067))
  for(let i=0;i<iters;i++){
   p.x+=v.x*dt/iters;p.z+=v.z*dt/iters
   world.separate(p,.225,this.eye+.11)
   world.separate(p,.225,this.eye+.11)
   world.confine(p)
  }
  const d=Math.hypot(p.x-oldX,p.z-oldZ)
  this.stride+=d*(jp?5.59:4.12);this.distance+=d
  this.bob=damp(this.bob,cfg.motion?clamp(d/(dt+.000001)*.46):0,8,dt)
  if(this.distance>(jp?.569:.802)){
   sound.step(world.indoor(p)>.4&&world.room(p)!=='kitchen',jp);this.distance%=jp?.569:.802
  }
  this.game.view.follow(p.z)
  cam.position.set(p.x,this.eye+this.bob*.0165*Math.cos(this.stride*2),p.z)
  cam.rotation.set(this.pitch+this.bob*.00189*Math.sin(this.stride*2),this.yaw,.00291*this.bob*Math.sin(this.stride),'YXZ')
  const targetFov=(innerWidth<innerHeight?75:64)*(this.zoom?.62:1)
  const prev=cam.fov
  cam.fov=damp(cam.fov,targetFov,14.2,dt)
  if(Math.abs(cam.fov-prev)>.0002)cam.updateProjectionMatrix()
  cam.updateMatrixWorld()
  return d
 }
}

