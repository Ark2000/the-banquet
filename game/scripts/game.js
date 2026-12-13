import {debug} from './debug.js'
import {SaveStore} from 'web-fps-engine'
import {assets,titleArt,aged,store,V,paint,seed,clamp,picture} from './assets.js'
import {makeView} from './render.js'
import {buildVillage} from './village.js'
import {initial,defaultSettings,t,english,lang,goal,hint,speech,cupNums,sequence} from './story.js'
import {objectStudio} from './objects.js'
import {Controls} from './input.js'
import {VillageSound} from './audio.js'
import {StoryEvents,count} from './events.js'
import {docView,photoView,cupView,lockView,boardView,journal} from './papers.js'
import {settingsMenu,pauseMenu,about,credits,guide,newConfirm,seatView,endingText} from './panels.js'

const $=id=>document.getElementById(id)
const SAVE='baishiao.episode1.v4',PREF='baishiao.prefs.v3'
// Saves keep their pre-engine on-disk form (the bare JSON value under the same keys), so existing
// progress and outside tools read them unchanged: SaveStore's envelope is unwrapped on write, and a
// bare value reads back as a version-0 save that migrates as-is. When storage is blocked or full,
// SaveStore falls back to memory and save() reports false.
const bare={
 getItem:k=>localStorage.getItem(k),
 setItem:(k,v)=>localStorage.setItem(k,JSON.stringify(JSON.parse(v).d)),
 removeItem:k=>localStorage.removeItem(k)
}
const stores={}
const saves=k=>stores[k]||(stores[k]=new SaveStore(k,1,{0:x=>x},{storage:bare}))
function read(k){return saves(k).load()}
function keep(k,v){return saves(k).save(v)}
// The third-party notices travel as a comment at the end of the file (wfe build).
function licenseText(){
 for(const n of document.body.childNodes)if(n.nodeType===8&&n.data.includes('THIRD-PARTY NOTICES'))return n.data.trim()
 return ''
}
function loadSettings(){
 const d=defaultSettings(),raw=read(PREF)
 if(!raw)return d
 for(const key of Object.keys(d))if(typeof d[key]===typeof raw[key])d[key]=raw[key]
 d.quality=clamp(Math.round(d.quality),0,2);d.volume=clamp(d.volume);d.sensitivity=clamp(d.sensitivity,.25,2.5);d.brightness=clamp(d.brightness,.66,1.5)
 return d
}
function validate(saved){
 if(!saved||saved.version!==4||![0,1,2,3].includes(saved.stage)||!Array.isArray(saved.at)||!saved.at.every(Number.isFinite)||saved.at.length!==4)return null
 if(!Array.isArray(saved.dials)||!Array.isArray(saved.plugs)||!Array.isArray(saved.side))return null
 return {...initial(),...saved}
}
function paperNoise(){
 const rand=seed(91)
 const tex=paint(384,384,(c,w,h)=>{
  const data=c.createImageData(w,h),d=data.data
  for(let i=0;i<d.length;i+=4){
    const k=rand(157,255)+rand(-7,48)
    d[i]=k;d[i+1]=k-4;d[i+2]=k-9;d[i+3]=255
  }
  c.putImageData(data,0,0)
  for(let i=0;i<1610;i++){
    c.strokeStyle='rgba(60,30,10,'+rand(.026,.16)+')'
    const x=rand(0,w),y=rand(0,h)
    c.lineWidth=rand(.21,1.16);c.beginPath();c.moveTo(x,y)
    c.lineTo(x+rand(-5,7),y+rand(-5,5));c.stroke()
  }
  for(let j=0;j<33;j++){
    const x=rand(0,w),y=rand(0,h),grad=c.createRadialGradient(x,y,0,x,y,rand(4,54))
    grad.addColorStop(0,'#59290839');grad.addColorStop(1,'#72452500')
    c.fillStyle=grad;c.fillRect(0,0,w,h)
  }
 })
 const fiber='url('+tex.image.toDataURL('image/webp',.85)+')'
 document.documentElement.style.setProperty('--fiber',fiber)
 $('grain').style.backgroundImage=fiber
 tex.dispose()
}
export class Game{
 constructor(){
  this.cfg=loadSettings();lang(this.cfg.en);this.labelsEN=this.cfg.en
  this.slot=validate(read(SAVE));this.s=initial()
  this.mode='title';this.stack=[];this.ready=false;this.started=false;this.elapsed=0;this.last=0
  this.controls=new Controls(this,$('world'));this.events=new StoryEvents(this)
  this.sound=new VillageSound(this.cfg,(...a)=>this.events.caption(...a))
  this.focus=null;this.selection=0;this.hintOpen=false
  this.wire();this.menuLabels()
  // The title art sits before this script in the file: show it as soon as it decodes, and paint
  // the paper grain after that first frame.
  this.title=titleArt().catch(e=>console.warn(e))
  setTimeout(paperNoise,0)
 }
 async boot(){
  const line=$('progress').firstElementChild
  await assets(n=>{line.style.width=(n*70+2)+'%'})
  document.documentElement.style.setProperty('--wood','url('+picture('plank')+')')
  this.view=await makeView($('world'),this.cfg)
  this.world=buildVillage(this.view)
  this.studio=objectStudio(this.view.gpu)
  line.style.width='78%'
  // Paper ageing and the fbm bake run on workers; shaders compile in parallel while they finish.
  await Promise.all([aged(),this.view.baking,this.view.engine.compile(this.view.scene,this.view.camera)])
  store.bakes.dispose()
  this.guard()
  line.style.width='89%'
  this.controls.load(this.s.at)
  this.controls.tick(.001);this.sync(true)
  this.view.draw(.0001,0,0,this.cfg,true)
  this.ready=true;line.style.width='100%';$('progress').style.opacity=0
  this.menuLabels()
  if(this.pendingBegin){this.pendingBegin=false;this.enter()}
  if(__TEST__)debug(this)
  this.last=performance.now()
  requestAnimationFrame(this.frame)
 }
 wire(){
   document.addEventListener('click',e=>{
     const btn=e.target.closest('button[data-cmd]')
     if(!btn||btn.disabled)return
     this.cmd(btn.dataset.cmd)
   })
   document.addEventListener('input',e=>{
    const key=e.target.dataset.opt
    if(!key)return
    this.cfg[key]=+e.target.value;e.target.nextElementSibling.textContent=Math.round(this.cfg[key]*100)+'%'
    this.sound.volume();keep(PREF,this.cfg)
    if(this.started)this.preview()
   })
   $('primary').onpointermove=e=>{
     const b=e.target.closest('button')
     if(b&&!b.classList.contains('current'))this.selectMenu(b)
   }
   window.addEventListener('resize',()=>{if(!this.view)return;this.view.size(this.cfg);this.preview()})
   document.addEventListener('fullscreenchange',()=>{
    if(this.mode==='settings')this.renderPanel()
   })
   window.addEventListener('pagehide',()=>this.save(false))

 }
 // GPU resets (driver updates, tab restore, mobile memory pressure): the engine's ContextGuard
 // reports the loss; the game saves, stops drawing, then re-decodes textures from their Blobs,
 // redraws the static shadow map and re-uploads painted canvases and baked noise. No reload.
 guard(){
   this.view.engine.onContext({
     lost:()=>{
       this.gpuLost=true;this.save(false)
       this.events.show('saved',t('画面暂时中断，正在恢复……','Graphics interrupted. Restoring…'),8)
     },
     restored:async()=>{
       await store.restoreGPU()
       this.view.restore()
       this.gpuLost=false;this.last=performance.now()
       this.events.hide('saved')
       if(this.mode==='cup')this.studio(this.cup,this.side,.017,this.cfg)
       else this.preview()
     }
   })
 }
 menuLabels(){
   $('resume').hidden=!this.slot||!!this.slot.ending
   $('menuLocation').textContent=t('广 西　·　一 九 六 八','GUANGXI　·　1968')
   $('tagline').textContent=t('全村赴宴，人人有份。','Everyone has been invited. Attendance is compulsory.')
   $('start').textContent=$('resume').hidden?t('进村','Enter village'):t('重新进村','New game')
   $('resume').textContent=t('继续','Continue');$('settings').textContent=t('设置','Settings')
   $('notes').textContent=t('创作手记','About');$('language').textContent=t('简中　/　EN','EN　/　简中')
   $('phones').textContent=t('建议佩戴耳机','Headphones recommended')
   this.selectMenu($('resume').hidden?$('start'):$('resume'))
   for(const b of document.querySelectorAll('[data-touch]'))b.textContent=({book:t('册','J'),crouch:t('蹲','C'),use:t('查','E'),pause:'Ⅱ'})[b.dataset.touch]
 }
 selectMenu(b){document.querySelectorAll('#primary button').forEach(btn=>btn.classList.toggle('current',btn===b))}
 save(show=true){
   if(!this.started||!this.ready)return
   this.s.at=this.controls.snapshot()
   this.slot=JSON.parse(JSON.stringify(this.s))
   const ok=keep(SAVE,this.slot)
   if(!ok&&!this.noStorage){
     this.noStorage=true;this.events.show('saved',t('浏览器禁用了本地存档，本次进度暂存于内存。','Storage unavailable. Progress held in this tab.'),6)
   }else if(show&&ok)this.events.show('saved',t('已记录','Saved'),1.9)
 }
 sync(now=false){if(this.world)this.world.apply(this.s,now)}
 begin(resume=false){
   this.bootSound=this.sound.start()
   this.s=resume&&this.slot?structuredClone(this.slot):initial()
   this.events.reset();this.lastSave=0;this.stack=[];this.first=!resume;this.resuming=resume
   this.started=false;this.helpShown=false;this.labelsEN=this.cfg.en
   $('title').hidden=true
   if(resume)this.enter()
   else{this.doc=0;this.side=0;this.open('doc')}
 }
 async enter(){
   if(!this.ready){
     this.pendingBegin=true;this.open('loading','<div class="eyebrow">'+t('正在进村……','Entering the village…')+'</div>');return
   }
   if(this.entering)return
   this.entering=true
   this.mode='loading';this.first=false;this.stack=[];this.started=true
   this.controls.load(this.s.at)
   this.controls.tick(.001);this.sync(true)
   this.hintOpen=false
   $('fade').style.transition='none';$('fade').style.opacity=1
   this.view.draw(.016,this.indoor(),0,this.cfg,true)
   this.controls.capture()
   await this.bootSound
   this.sound.begin(this.s)
   this.walk(true)
   this.events.startWalk(this.resuming);this.resuming=false
   if(this.sound.failed.length)this.events.show('saved',t('部分声音不可用，已开启字幕。','Some audio unavailable. Subtitles enabled.'),6)
   if(this.sound.failed.length)this.cfg.subs=true
   this.save(false)
   requestAnimationFrame(()=>{$('fade').style.transition='opacity 1.03s';$('fade').style.opacity=0;setTimeout(()=>{$('fade').style.transition=''},1100)})
   this.entering=false
 }
 menu(){
   this.save(false);this.started=false;this.mode='title';this.stack=[]
   this.controls.release();this.sound.reset();this.sound.pause(true);this.events.reset()
   $('modal').hidden=true;$('hud').hidden=true;$('title').hidden=false;$('fade').style.opacity=0
   this.menuLabels()
 }
 walk(lock=true){
   this.mode='walk';this.focus=null;this.stack=[];this.first=false;this.sound.pause(false)
   this.controls.reset();$('modal').hidden=true;$('modal').innerHTML=''
   $('hud').hidden=false;$('title').hidden=true;$('focus').innerHTML='';$('reticle').classList.remove('active')
   this.events.markerTime=0
   if(this.labelsEN!==this.cfg.en){
     this.labelsEN=this.cfg.en;this.events.hide('bar');this.events.hide('thought');this.events.hide('saved');this.events.chapter()
   }
   if(lock)this.controls.capture()
   this.last=performance.now()
 }
 pause(){
   if(this.mode!=='walk')return
   this.save(false);this.sound.pause(true);this.open('pause')
 }
 book(help=false){
   if(this.mode!=='walk'&&this.mode!=='pause')return
   this.hintOpen=help;this.sound.play('paper',.339)
   this.open('journal')
 }
 open(kind,html){
   if(this.mode!=='walk'&&kind!=='end'&&this.mode!==kind&&this.mode!=='loading')this.stack.push(this.mode)
   this.mode=kind
   this.controls.release();$('hud').hidden=true
   $('modal').hidden=false;$('modal').classList.remove('open');void $('modal').offsetWidth
   if(this.cfg.motion)$('modal').classList.add('open')
   this.renderPanel(html)
 }
 renderPanel(html){
   const s=this.s,m=this.mode,p=$('modal'),parent=this.stack.at(-1)
   if(html==null)switch(m){
    case 'doc':html=docView(this.doc,this.side,this.first,['journal','board','lock'].includes(parent));break
    case 'photo':html=photoView(s,this.side);break
    case 'cup':html=cupView(s,this.cup,this.side);break
    case 'lock':html=lockView(s,this.selection);break
    case 'board':html=boardView(s);break
    case 'journal':html=journal(s,this.hintOpen);break
    case 'settings':html=settingsMenu(this.cfg);break
    case 'pause':html=pauseMenu(s);break
    case 'about':html=about();break
    case 'guide':html=guide();break
    case 'credits':html=credits();break
    case 'confirm':html=newConfirm();break
    case 'seat':html=seatView();break
    case 'end':html=endingText(s.ending,count(s.docs),s.sceneTime);break
    default:return
   }
   p.dataset.kind=m;p.innerHTML=html;p.scrollTop=0
   if(m==='credits')p.querySelector('.licenseText').textContent=licenseText()
   if(m==='cup'&&this.studio)this.studio(this.cup,this.side,.017,this.cfg)
 }
 back(){
   const mode=this.mode
   if(this.first&&mode==='doc'){this.enter();return}
   const prev=this.stack.pop()
   if(prev==='title'){this.menu();return}
   if(prev&&prev!=='walk'){
    this.mode=prev
    if(prev==='pause')this.sound.pause(true)
    this.renderPanel();return
   }
   if(mode==='doc'&&this.doc===5&&!this.side){
    this.cmd('flip');return
   }
   if(mode==='doc'&&this.doc===5&&!this.s.taken)this.events.register()
   if(mode==='doc'&&this.doc===2&&this.newKey){this.newKey=false;this.events.chest()}
   const essay=mode==='doc'&&this.doc===6&&!this.s.essay,called=mode==='doc'&&this.doc===7&&!this.s.called
   if(['doc','photo','journal'].includes(mode))this.sound.play('paper',.248,{rate:1.19})
   if(mode==='cup')this.sound.play('chink',.167)
   this.walk()
   if(['cup','doc','photo','board'].includes(mode)&&this.s.stage<3)this.events.objective(4.26)
   if(essay)this.events.essay()
   if(called)this.events.called()
   this.save(false)
 }
 readDoc(id,fromWorld=false){
   if(fromWorld)this.s.docs|=1<<id
   this.doc=id;this.side=0;this.sound.play('paper',.42)
   this.open('doc');this.save(false)
 }
 use(){
   if(this.mode!=='walk')return
   const g=this,{s,events:e,sound:a}=this
   const id=this.world.pick(this.view.camera)
   if(!id)return
   if(id.startsWith('cup')){
      this.cup=+id[3];this.side=0;a.play('chink',.215)
      this.open('cup');return
   }
   if(id.startsWith('doc')){this.readDoc(+id[3],true);return}
   switch(id){
    case 'photo':
      this.side=0;s.sawPhoto=true;a.play('paper',.261)
      this.open('photo');this.save(false);break
    case 'chest':
      if(s.chest){this.readDoc(2);break}
      this.selection=0;a.play('latch',.331);this.open('lock');break
    case 'door':
      if(!s.chest){a.play('latch',.598);e.say('door',4.9);break}
      s.door=true;a.play('keys',.39);a.play('door',.45,{at:[7.046,1.1,-1.72],delay:.203})
      g.sync();this.save();e.objective(3.8);break
    case 'radio':
      if(s.stage===3){a.play('static',.47);e.say('horn');break}
      if(s.radio){e.rollcall(true);break}
      if(s.hallActive)e.hallStop()
      a.play('switch',.39);this.open('board');break
    case 'meal':
      a.play('bowl',.127,{at:[-1.85,1,5]});e.say(id);break
    case 'seat':
      if(s.stage===3){this.open('seat');break}
      e.say('meal');break
    case 'gate':
      a.play('latch',.52,{at:[6.07,1.1,-7.1]});e.say(id,4.6);break
    case 'hallDoor':
      if(s.stage<3)a.play('latch',.4,{at:[0,1.3,-25.8]})
      e.say(id,4.4);break
    case 'bell':e.bell();break
    case 'wok':a.play('chink',.14,{rate:.62});e.say(id,4.3);break
    case 'blackboard':e.say(s.chalk?'board2':'blackboard',4.3);break
    case 'leave':e.exit();break
    case 'mic':
      if(!s.hallActive&&!s.radio&&a.time>=a.speakUntil)a.broadcast('count','story',{at:[13.12,1.24,-1.1],wall:false,ref:3.41})
      else{a.play('static',.148);e.say('mic')}
      break
    case 'speaker':case 'horn':
      a.play('static',.257,{at:[2.4,3,1]});e.say(id);break
    default:e.say(id,4.3)
   }
   if(!s.side.includes(id))s.side.push(id)
 }
 puzzleMsg(text,bad=true){
   const el=$('puzzlemsg')
   if(!el)return
   el.textContent=text;el.classList.remove('bad');void el.offsetWidth
   if(bad){el.classList.add('bad');this.sound.play('clack',.35)}
 }
 turn(i,v){
   this.selection=i;this.s.dials[i]=(v+10)%10;this.sound.play('dial',.306,{rate:.987+Math.random()*.19})
   this.renderPanel()
 }
 unlock(){
   const s=this.s
   if(!(s.docs&2)||s.cups!==7||!s.sawPhoto){
     this.puzzleMsg(!(s.docs&2)?t('先看看饭桌上的算术簿。','Check the exercise book on the dining table first.'):!s.sawPhoto?t('还得看看墙上那张全家福。','Check the family photograph on the wall.'):t('还有搪瓷缸没翻过来。','Some mug bases remain unchecked.'))
     return
   }
   if(!s.dials.every((v,i)=>v===cupNums[i])){
    s.lockErrors++;this.puzzleMsg(t('锁舌没动。再想想合影的次序。','It will not turn. Check the order in the portrait.'));return
   }
   s.chest=true;this.newKey=true;this.sync();this.sound.play('keys',.354);this.sound.play('door',.25,{rate:1.53})
   this.stack=[];this.mode='walk';this.readDoc(2,true)
 }
 toggleLine(i){
   const p=this.s.plugs
   if(p.includes(i))p.splice(p.indexOf(i),1)
   else if(p.length<3)p.push(i)
   else{this.puzzleMsg(t('三路已接通。先复位或断开一路。','Three lines connected. Reset or disconnect one.'));return}
   this.sound.play('switch',.37,{rate:1+i*.089});this.renderPanel()
 }
 transmit(){
   const {s}=this
   if((s.docs&24)!==24){
     this.puzzleMsg(!(s.docs&8)?t('喇叭里在催交复查底册。先去讲桌看看。','Find the review ledger on the meeting table.'):t('播音间窗下还压着一本交班簿。','Find the broadcast log by the window.'))
     return
   }
   if(s.plugs.length<3){this.puzzleMsg(t('还没有接足三路。','Connect all three required lines.'));return}
   if(!sequence.every((v,i)=>v===s.plugs[i])){
     s.boardErrors++;s.plugs=[];this.sound.play('static',.31);this.renderPanel()
     this.puzzleMsg(t('接线次序有误。已复位。','Incorrect order. The lines have reset.'));return
   }
   this.sound.play('switch',.49);this.walk();this.events.rollcall()
 }
 flip(){
   this.side=1-this.side
   if(this.mode==='cup'){
    this.s.cups|=1<<this.cup;this.sound.play('chink',.114,{rate:1.43})
   }else{
    if(this.mode==='photo')this.s.sawBack=true
    this.sound.play('paper',.376,{rate:.96})
   }
   this.renderPanel();this.save(false)
 }
 cmd(c){
  if(c==='start'){if(this.slot&&!this.slot.ending)this.open('confirm');else this.begin();return}
  if(c==='new'){this.begin();return}
  if(c==='resume'){this.begin(true);return}
  if(c==='menu'){this.menu();return}
  if(c==='back'){this.back();return}
  if(c==='language'){this.cfg.en=!this.cfg.en;lang(this.cfg.en);keep(PREF,this.cfg);this.menuLabels();return}
  if(c==='full'){
    if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
    else document.documentElement.requestFullscreen?.().catch(()=>{});return
  }
  if(['guide','about','credits','settings'].includes(c)){this.open(c);return}
  if(c.startsWith('set-')){
   const [,key,value]=c.split('-');this.cfg[key]=key==='quality'?+value:!!(+value)
   lang(this.cfg.en);keep(PREF,this.cfg);this.menuLabels()
   if(this.view&&key==='quality'){this.view.scale(1,this.cfg);this.preview()}
   this.renderPanel();return
  }
  if(c==='book'){this.book();return}
  if(c==='hint'){this.hintOpen=!this.hintOpen;this.renderPanel();return}
  if(c.startsWith('read')){this.readDoc(+c[4]);return}
  if(c==='flip'){this.flip();return}
  if(c==='take'){
    this.s.recovered=true;this.s.photo=Math.max(this.s.photo,2)
    this.sound.play('paper',.45);this.sound.play('clack',.23,{delay:.13})
    this.side=0;this.sync();this.save(false);this.renderPanel();return
  }
  if(c==='inspectRoll'){
    this.stack=[];this.mode='walk';this.readDoc(5,true);return
  }
  if(c==='clue'||c==='chart'||c==='log'){
    const i={clue:1,chart:3,log:4}[c]
    if(this.s.docs&(1<<i))this.readDoc(i)
    else this.puzzleMsg([null,t('还没找到。看看堂屋的饭桌。','Check the dining table.'),null,t('底册还在讲桌上。','Check the meeting table.'),t('交班簿还在窗下。','Check the desk by the window.')][i])
    return
  }
  if(c.startsWith('inc')||c.startsWith('dec')){
    const i=+c[3];this.turn(i,this.s.dials[i]+(c.startsWith('inc')?1:-1));return
  }
  if(c==='unlock'){this.unlock();return}
  if(c.startsWith('sw')){this.toggleLine(+c[2]);return}
  if(c==='reset'){this.s.plugs=[];this.sound.play('switch',.327);this.renderPanel();return}
  if(c==='transmit'){this.transmit();return}
  if(c==='sit'){this.stack=[];$('modal').hidden=true;$('hud').hidden=false;this.events.end('seat');return}
  if(c==='after'){
    this.s.loop=false;this.s.ending='';this.s.inHall=false;this.s.at=[-12.251,2.384,-Math.PI/2,0]
    this.slot=structuredClone(this.s);this.begin(true);return
  }
 }
 key(e){
   const key=e.code,m=this.mode
   if(e.repeat||['loading','cut','ending'].includes(m))return false
   if(m==='title'){
      if(['ArrowDown','ArrowUp','KeyW','KeyS'].includes(key)){
         const bs=Array.from(document.querySelectorAll('#primary button:not([hidden])'))
         const j=bs.findIndex(b=>b.classList.contains('current'))
         this.selectMenu(bs[(j+(['ArrowDown','KeyS'].includes(key)?1:-1)+bs.length)%bs.length])
         return true
      }
      if((key==='Enter'||key==='Space')&&e.target.tagName!=='BUTTON'){document.querySelector('#primary .current').click();return true}
      return false
   }
   if(m==='end'){if(key==='Escape'){this.menu();return true}return false}
   if(key==='Escape'){this.back();return true}
   if(m==='journal'&&['Tab','KeyJ','KeyI'].includes(key)){this.back();return true}
   if(m==='journal'&&key==='KeyH'){this.cmd('hint');return true}
   if(m==='pause'&&key==='KeyP'){this.back();return true}
   if(m==='photo'&&this.s.recovered&&!this.s.taken&&['KeyF','Enter','KeyE','Space'].includes(key)){this.cmd('inspectRoll');return true}
   if(key==='KeyF'&&(['photo','cup'].includes(m)||m==='doc'&&[0,5].includes(this.doc))){this.flip();return true}
   if(m==='lock'){
     const i=this.selection
     if(/^(Digit|Numpad)\d$/.test(key)){
       this.turn(i,+key.at(-1));this.selection=(i+1)%3;this.renderPanel();return true
     }
     if(['ArrowLeft','ArrowRight'].includes(key)){this.selection=(i+(key==='ArrowRight'?1:2))%3;this.renderPanel();return true}
     if(['ArrowUp','ArrowDown'].includes(key)){this.turn(i,this.s.dials[i]+(key==='ArrowUp'?1:-1));return true}
     if(key==='Enter'||key==='KeyE'){this.unlock();return true}
   }
   if(m==='board'){
     if(/^(Digit|Numpad)[1234]$/.test(key)){this.toggleLine(+key.at(-1)-1);return true}
     if(key==='KeyE'||key==='Enter'){this.transmit();return true}
     if(key==='Backspace'){this.cmd('reset');return true}
   }
   if((key==='KeyE'||(e.target.tagName!=='BUTTON'&&['Enter','Space'].includes(key)))&&['doc','photo','cup'].includes(m)){
     if((m==='cup'||m==='photo')&&!this.side)this.flip()
     else if(m==='photo'&&this.side&&this.s.called&&!this.s.taken)this.cmd('take')
     else if(m==='doc'&&this.doc===5&&!this.side)this.flip()
     else this.back()
     return true
   }
   return false
 }
 objective(){this.events.objective()}
 indoor(){return this.world?this.world.indoor(this.controls.p):0}
 preview(){
   if(!this.started||!this.ready)return
   this.view.draw(.016,this.indoor(),0,this.cfg,true)
 }
 frame=(now)=>{
   const step=Math.max(0,Math.min(.33,(now-this.last)/1000)),dt=Math.max(.0001,Math.min(.147,step))
   this.last=now
   const playing=this.mode==='walk',live=playing||['cut','ending'].includes(this.mode)
   if(this.started&&!document.hidden&&!this.gpuLost){
     if(playing){this.view.pace(step,this.cfg);this.controls.tick(dt)}
     if(live||['doc','photo','cup','lock','board','journal'].includes(this.mode))this.s.sceneTime+=Math.max(0,step)
     if(playing&&(this.s.sceneTime-this.lastSave>7)){this.save(false);this.lastSave=this.s.sceneTime}
     if(live)this.events.tick(step,true)
     if(this.mode==='cup')this.studio(this.cup,this.side,dt,this.cfg)
     if(live){
       this.world.animate(dt,this.s)
       this.view.draw(dt,this.indoor(),this.events.flash,this.cfg)
     }
     this.sound.tick(step,this.view.camera,this.s,this.indoor(),this.mode)
     if(!this.sound.paused)this.events.syncCaption()
   }
   requestAnimationFrame(this.frame)
 }
}

