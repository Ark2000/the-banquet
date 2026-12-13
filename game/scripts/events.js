import {t,thoughts,chapter,goal,speech,cues,actionName,effects} from './story.js'
import {V,clamp} from './assets.js'
import {endingText} from './panels.js'
const $=id=>document.getElementById(id)
export const count=docs=>docs.toString(2).replace(/0/g,'').length
export class StoryEvents {
 constructor(game){
   this.g=game;this.timers={};this.queue=[];this.lastRoom='';this.flash=0;this.track=null;this.cycle=0
 }
 reset(){
   this.queue.length=0;this.cycle=0;this.lastRoom='';this.track=null;this.flash=0
   for(const id of Object.keys(this.timers))$(id).classList.remove('show')
   this.timers={};$('hud').classList.remove('finishing');this.markerTime=0
   this.g.focus='';$('focus').innerHTML='';$('markers').innerHTML=''
 }
 show(where,text,seconds=3.8){
   $(where).innerHTML=text;$(where).classList.add('show')
   this.timers[where]=seconds
 }
 hide(id){if(id==='speech')this.track=null;$(id).classList.remove('show');delete this.timers[id]}
 say(id,seconds){this.show('thought',thoughts(id,this.g.s),seconds)}
 pulse(n=.58){this.flash=Math.max(this.flash,n)}
 after(delay,fn,tag=''){
   this.queue.push({due:this.cycle+delay,fn,tag})
 }
 cancel(tag){this.queue=this.queue.filter(q=>q.tag!==tag)}
 chapter(){
   const [n,name]=chapter(this.g.s)
   this.show('chapter','<small>'+t('广西　·　白石坳','GUANGXI　·　BAISHI’AO')+'</small>'+n+'　'+name,5.3)
   this.objective(6.5)
 }
 objective(time=5){
   this.show('task',goal(this.g.s),time)
   this.show('pocket','<kbd>J</kbd> '+t('笔记','Notebook'),time)
 }
 caption(id,duration){
   const g=this.g
   this.track={id,at:g.sound.clock,duration,line:-1}
   this.syncCaption()
 }
 syncCaption(){
   const q=this.track
   if(!q)return
   const {s,cfg,sound}=this.g,id=q.id,lines=cues[id],elapsed=sound.clock-q.at
   let n=0
   while(n+1<lines.length&&lines[n+1][0]<=elapsed)n++
   if(id==='frame'&&!s.frameHeard&&elapsed>=7.12){
     s.frameHeard=true;this.objective(7);this.g.save(false)
   }
   if(id==='school'&&!s.schoolHeard&&elapsed>=6.6){
     s.schoolHeard=true;this.objective(7);this.g.save(false)
   }
   const was=q.line
   if(was!==n||q.show!==cfg.subs||q.lang!==document.documentElement.lang){
     q.line=n;q.show=cfg.subs;q.lang=document.documentElement.lang
     if(!effects.includes(id)){s.lastInfo=id;s.lastLine=n}
     if(cfg.subs){
       const icon=effects.includes(id)?'':'<b>'+t('广播','PA')+'　</b>'
       this.show('speech',icon+t(lines[n][1],lines[n][2]),Infinity)
     }else $('speech').classList.remove('show')
   }
   if(elapsed>=q.duration-.15)this.hide('speech')
 }
 startWalk(resume){
   const g=this.g,s=g.s
   const room=this.room()
   this.lastRoom=resume?room:''
   this.chapter()
   if(!resume){
    this.show('bar','<kbd>W A S D</kbd> '+t('行走','Walk')+'　 '+t('鼠标环顾','Mouse to look')+'　 <kbd>E</kbd> '+t('查看','Examine')+'　 <kbd>C</kbd> '+t('蹲下','Crouch')+'　 <kbd>Esc</kbd> '+t('暂停','Pause'),10)
    this.hide('pocket')
   }else if(s.stage===3){
     this.after(.42,()=>g.sound.broadcast(s.loop?'outside':'last'),'final')
   }else if(s.hallActive){g.sound.meeting()}
   else if(s.called&&!s.frameHeard)this.after(.48,()=>g.sound.broadcast('frame'),'roll')
   else if(s.radio&&!s.schoolHeard)this.after(.48,()=>g.sound.broadcast('school'),'roll')
 }
 room(){return this.g.world.room(this.g.controls.p)}
 // The loudspeaker always has the next errand ready.
 next(){const s=this.g.s;return s.called?'frame':s.essay?'kitchen':'school'}
 essay(){
   const g=this.g,{s,sound}=g
   s.essay=true;g.sync();this.pulse(.2);this.chapter();g.save()
   this.after(1.6,()=>sound.broadcast('kitchen'),'roll')
 }
 called(){
   const g=this.g,{s,sound}=g
   const fresh=!s.essay
   s.called=true;g.sync();this.pulse(.3);if(fresh)this.chapter();g.save()
   sound.play('static',.5,{at:[2.43,5.9,.98]})
   this.after(1.2,()=>{sound.broadcast('frame');this.objective(5)},'roll')
 }
 bell(){
   const g=this.g,{s,sound}=g,at=g.world.byId.bell.position.toArray()
   sound.play('bell',.62,{at,ref:3})
   if(s.rang||!s.school){this.after(1.3,()=>this.say('bell',3.4));return}
   s.rang=true;sound.hushFor(9);g.save(false)
   this.after(2.1,()=>{sound.play('greet',.92,{at:[-10.2,1.1,-13.8],ref:3.4,roll:.4});this.caption('greet',4.2);this.pulse(.34)})
   this.after(7.4,()=>this.say('bell',3.2))
 }
 chest(){
   const g=this.g
   this.say('key',4.2)
   this.after(.85,()=>{
    g.sound.hushFor(4.4);this.caption('step',3.4)
    for(let i=0;i<5;i++)g.sound.play('floor'+(i%3),.52,{at:[-9.91,1,3.84-i*.7],delay:i*.56,rate:.87+i*.02})
    g.sound.play('bowl',.26,{at:[-10.27,.9,3.488],delay:2.41})
   })
   this.after(4.8,()=>this.objective())
 }
 hallStop(){
   const {s,sound}=this.g
   s.hallActive=false
   sound.stop('hall',.012);sound.hushFor(3.67);this.hide('speech')
   this.cancel('hall');this.pulse(.18)
   this.after(.93,()=>this.say('meeting',3.02),'hall')
   this.g.save(false)
 }
 rollcall(replay=false){
   const g=this.g,{s,sound}=g
   if(s.hallActive)this.hallStop()
   sound.stop('story');sound.stop('routine');sound.stop('song',.13)
   this.cancel('roll');this.cancel('hall');this.hide('speech')
   if(!replay){
    s.radio=true;s.stage=2
    this.pulse(.69);this.chapter();g.sync();g.save()
   }
   sound.play('static',.54,{at:[13.33,1.4,2.62]})
   this.after(.97,()=>{
    const secs=sound.broadcast('roll','story',{at:[13.33,1.38,2.61],wall:false,ref:6.03,roll:.28})
    if(!replay)sound.play('door',.7,{at:[6.07,1.2,-7.1],ref:3,delay:secs*.55})
    this.after(secs-.1,()=>{
      sound.broadcast(this.next())
      if(s.frameHeard||s.schoolHeard)this.objective(7)
    },'roll')
   },'roll')
 }
 register(){
   const g=this.g,{s,sound}=g
   s.taken=true;s.photo=3;s.stage=3
   this.hide('task');this.hide('pocket');this.hide('chapter');this.hide('thought')
   sound.stop('story');this.cancel('roll');this.hide('speech')
   sound.hushFor(5);this.pulse(.68);g.sync();g.save()
   sound.play('toll',.415)
   this.after(1.29,()=>{this.chapter();sound.broadcast('last')},'final')
 }
 exit(){
   const g=this.g,{s,sound}=g
   if(s.stage!==3){this.say('leave',3);this.objective();return}
   if(s.loop){this.end('absent');return}
   s.loop=true;g.mode='cut';g.controls.reset();this.hide('speech');this.hide('task');this.hide('thought')
   this.cancel('final');sound.stop('story');sound.hushFor(5)
   sound.play('static',.51);this.pulse(.99)
   $('markers').innerHTML='';$('focus').textContent='';$('fade').style.opacity='1'
   this.after(.75,()=>{
    g.controls.load([0,13.009,-.031,.036]);g.controls.tick(.001)
    g.save(false);$('fade').style.opacity='0'
    sound.broadcast('outside')
   })
   this.after(1.4,()=>{g.mode='walk';this.say('loop',4.2);this.chapter()})
 }
 end(kind){
   const g=this.g,{s,sound}=g
   this.queue.length=0;$('hud').classList.add('finishing');g.mode='ending';g.controls.release();s.ending=kind
   g.save(false);this.hide('speech');this.hide('thought');this.hide('task');$('markers').innerHTML='';$('focus').innerHTML=''
   sound.stop('story',.12);sound.hushFor(14.4)
   this.pulse(.52)
   sound.play('clack',.46)
   this.after(.58,()=>{sound.broadcast('name');$('fade').style.opacity='1'})
   this.after(2.97,()=>{
     if(kind==='seat'){sound.play('here',.92);this.caption('here',2.31)}
     else sound.play('paper',.4)
   })
   this.after(5.04,()=>{
    if(kind==='seat')sound.broadcast('empty')
    else sound.play('cicadas',.12,{offset:2.7})
   })
   this.after(8.96,()=>{
    $('fade').style.opacity='0';sound.play('stamp',.86)
    $('hud').classList.remove('finishing');g.open('end',endingText(kind,count(s.docs),s.sceneTime))
   })
 }
 triggers(){
  const g=this.g,{s,sound}=g,room=this.room(),p=g.controls.p
  if(!s.entry&&p.z<10.92){
   s.entry=true;this.say('square',3.7)
   g.save(false)
  }
  if(room!==this.lastRoom){
   if(room==='home'){
    if(!s.home){
      s.home=true;this.chapter();this.say('first',3.6)
    }else if(s.sawPhoto&&s.photo<(s.recovered?2:3)){
      s.photo++;this.pulse(.115)
      sound.play('clack',.135,{at:[-14.1,1.7,2.37]})
    }
    s.visits++;g.sync();g.save(false)
   }
   if(room==='square'&&s.chest&&!s.stage){
     s.stage=1;g.sync();g.save()
     this.chapter();this.pulse(.09)
     sound.broadcast('order')
     sound.nextCall=sound.time+58
     this.after(1.9,()=>{if(!s.office)this.say('changed',3.9)})
   }
   if(room==='office'&&!s.office){
     s.office=true;this.objective()
     g.save(false)
   }
   if(room==='school'&&!s.school){
     s.school=true;sound.hushFor(6.2);this.hide('speech');this.pulse(.16)
     this.after(.9,()=>this.say('schoolIn',3.6))
     this.after(4.8,()=>this.objective())
     g.save(false)
   }
   if(room==='kitchen'&&!s.kitchen&&s.stage>=2){
     s.kitchen=true;sound.hushFor(5.4);this.pulse(.16)
     this.after(.7,()=>this.say('kitchenIn',3.6))
     this.after(4.6,()=>this.objective())
     g.save(false)
   }
   if(room==='hall'&&s.stage===3&&!s.inHall){
     s.inHall=true;sound.hushFor(8);this.hide('speech');this.pulse(.42)
     this.after(1.1,()=>this.say('hallIn',4.2))
     g.save(false)
   }
   this.lastRoom=room
  }
  // The blackboard is rewritten whenever nobody is looking at it.
  if(s.essay&&(!s.chalk||!s.sawChalk)){
   const cam=g.view.camera,b=g.world.byId.blackboard.position
   const ndc=b.clone().project(cam),seen=ndc.z<1&&Math.abs(ndc.x)<1.05&&Math.abs(ndc.y)<1.05&&g.world.visible(cam.position,b)
   if(!s.chalk&&!seen){
     s.chalk=true;g.sync();g.save(false)
     if(room==='school'){sound.play('chalk',.55,{at:b.toArray(),ref:2.6});this.after(1.2,()=>this.say('chalk',2.8))}
   }else if(s.chalk&&seen&&room==='school'&&cam.position.distanceTo(b)<7.5){
     s.sawChalk=true;this.pulse(.3);this.after(.35,()=>this.say('board2',4));g.save(false)
   }
  }
  if(!s.still&&s.home&&p.x< -8.575){
   s.still=true;sound.hushFor(6.7);this.hide('speech')
   this.after(.87,()=>{this.say('still',3.2);sound.play('chink',.349,{at:[-13.66,.88,2.22]})})
   g.save(false)
  }
  if(room==='office'&&p.x>7.88&&!s.hall){
   s.hall=true;s.hallActive=true;this.pulse(.24)
   sound.meeting()
   this.after(1.1,()=>{if(s.hallActive)this.show('thought',speech('clap'),1.86)},'hall')
   g.save(false)
  }
  if(s.hallActive){
    const facing=g.view.camera.getWorldDirection(V())
    const dir=V(7.02-p.x,0,-1.72-p.z).normalize()
    if(room!=='office'||(facing.x<-.29&&dir.dot(facing)>.55))this.hallStop()
  }
 }
 hud(){
  const g=this.g,s=g.s,cam=g.view.camera
  const id=g.world.pick(cam)
  const can=['leave','meal','photo','chest','radio','seat','hallDoor','bell'].includes(id)
  if(g.focus!==id||can&&g.focusStage!==s.stage){
    g.focus=id;g.focusStage=s.stage
    $('focus').innerHTML=id?(g.controls.touch?'':'<kbd>E</kbd>')+actionName(id,s):''
    $('reticle').classList.toggle('active',!!id)
  }
  if(!g.cfg.tips){if($('markers').childElementCount)$('markers').innerHTML='';return}
  if(this.cycle<(this.markerTime||0))return
  this.markerTime=this.cycle+.033
  const where=this.room()
  let names=({home:['photo','cup1','cup2','cup0','doc1','chest'],office:['doc3','doc4','radio'],
    school:['doc6','blackboard','desk','bell'],kitchen:['doc7','tags','wok'],hall:['seat','altar'],north:['hallDoor']})[where]||['door','gate',...(s.stage>=2?['meal']:[]),...(s.stage===3?['leave']:[])]
  let html=''
  for(const name of names){
   if(name===id)continue
   const h=g.world.byId[name],p=h.position
   if(!h.userData.active||cam.position.distanceTo(p)>(['meal','door','leave','gate','hallDoor','seat','blackboard'].includes(name)?4.17:3.69))continue
   const ndc=p.clone().project(cam)
   if(ndc.z>1||ndc.z<0||Math.abs(ndc.x)>.976||Math.abs(ndc.y)>.957||!g.world.visible(cam.position,p))continue
   const seen=(name.startsWith('doc')&&(s.docs&(1<<Number(name[3]))))||(name.startsWith('cup')&&(s.cups&(1<<Number(name[3]))))||(name==='chest'&&s.chest)||(name==='photo'&&s.sawPhoto&&!s.radio)||(name==='radio'&&s.radio)||(name==='bell'&&s.rang)||(name==='blackboard'&&s.sawChalk)
   html+='<i class="'+(seen?'known':'lead')+'" style="left:'+((ndc.x+1)*50).toFixed(2)+'%;top:'+((1-ndc.y)*50).toFixed(2)+'%"></i>'
  }
  $('markers').innerHTML=html
 }
 tick(dt,live){
  this.flash=Math.max(0,this.flash-dt*.7)
  if(live){
    this.cycle+=dt
    const fire=this.queue.filter(x=>x.due<=this.cycle)
    this.queue=this.queue.filter(x=>x.due>this.cycle)
    for(const q of fire)q.fn()
    for(const [n,v] of Object.entries(this.timers)){
      this.timers[n]=v-dt;if(this.timers[n]<=0)this.hide(n)
    }
  }
  if(this.g.mode==='walk'){this.triggers();this.hud()}
 }
}

