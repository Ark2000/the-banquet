import {bytes,clamp} from './assets.js'
export class VillageSound {
 constructor(settings,caption){
  this.cfg=settings;this.caption=caption;this.ctx=null;this.buffers={};this.active=new Set()
  this.loops={};this.scene={};this.paused=false;this.failed=[];this.time=0;this.lastStep=-1
 }
 get clock(){return this.ctx?.state==='running'?this.ctx.currentTime:this.time}
 start(){
  if(this.ctx){this.pause(false);return this.ready}
  try{
   const ctx=this.ctx=new AudioContext({latencyHint:'interactive'})
   ctx.resume().catch(()=>{})
   this.master=ctx.createGain();this.master.gain.value=this.cfg.volume
   const limit=ctx.createDynamicsCompressor()
   limit.threshold.value=-7;limit.ratio.value=7;limit.attack.value=.004;limit.release.value=.18
   this.master.connect(limit).connect(ctx.destination)
   this.filter=ctx.createBiquadFilter();this.filter.type='lowpass';this.filter.frequency.value=10000
   this.filter.Q.value=.15;this.filter.connect(this.master)
   this.ready=Promise.all(PAYLOAD.sounds.map(async id=>{
    try{this.buffers[id]=await ctx.decodeAudioData(bytes('sfx-'+id))}
    catch(e){this.failed.push(id)}
   })).then(()=>{this.decoded=true})
   return this.ready
  }catch(e){this.failed=PAYLOAD.sounds.slice();return Promise.resolve()}
 }
 pause(value){
  this.paused=value
  if(!this.ctx)return
  if(value)this.ctx.suspend().catch(()=>{})
  else this.ctx.resume().catch(()=>{})
 }
 volume(){
  if(this.master)this.master.gain.setTargetAtTime(this.cfg.volume,this.ctx.currentTime,.022)
 }
 // Each sound can be attached to a physical source. The low-pass bus is heard
 // through the plaster when the listener is inside one of the two houses.
 play(id,level=.6,o={}){
  if(!this.buffers[id]||!this.ctx)return
  const c=this.ctx,source=c.createBufferSource(),gain=c.createGain()
  source.buffer=this.buffers[id];source.loop=Boolean(o.loop)
  source.playbackRate.value=o.rate||1
  gain.gain.value=level
  let tail=source,p
  if(o.at){
   p=c.createPanner();p.panningModel='equalpower';p.distanceModel='inverse'
   p.refDistance=o.ref||2;p.rolloffFactor=o.roll??.59;p.maxDistance=33
   p.positionX.value=o.at[0];p.positionY.value=o.at[1];p.positionZ.value=o.at[2]
   tail=tail.connect(p)
  }
  tail.connect(gain).connect(o.wall?this.filter:this.master)
  const track={source,gain,p,id,tag:o.tag||id}
  this.active.add(track)
  source.onended=()=>{this.active.delete(track);source.disconnect();gain.disconnect();p?.disconnect()}
  source.start(c.currentTime+(o.delay||0),o.offset||0)
  return track
 }
 stop(tag,ramp=.04){
  if(!this.ctx)return
  for(const a of this.active){
   if(tag&&a.tag!==tag)continue
   if(a.stopped)continue
   const t=this.ctx.currentTime
   a.stopped=true;a.gain.gain.cancelScheduledValues(t)
   a.gain.gain.setValueAtTime(a.gain.gain.value,t)
   a.gain.gain.linearRampToValueAtTime(0,t+ramp)
   try{a.source.stop(t+ramp+.012)}catch{}
  }
 }
 reset(){
  this.stop(null,.08);this.loops={};this.scene={};this.time=0;this.hush=0;this.march=0;this.speakUntil=0;this.playing=false
 }
 begin(s){
  this.reset();this.playing=true
  if(!this.ctx)return
  const loop=(key,id,o={})=>this.loops[key]=this.play(id,0,{...o,loop:true,tag:'ambience'})
  loop('air','cicadas',{at:[-5,3.5,5],ref:6,roll:.46,wall:true})
  loop('tree','cicadas',{at:[5,4,-3],offset:6,rate:.931,ref:4,roll:.55,wall:true})
  loop('night','night',{wall:true})
  loop('wire','hum',{at:[2.43,5.91,.98],ref:4.6,wall:true})
  loop('north','cicadas',{at:[1,4.2,-21],offset:3.3,rate:.962,ref:5,roll:.5,wall:true})
  this.march=s.stage>0?9999:.64
  this.nextCall=s.stage>0?39:23
 }
 step(wood,crouch){
  const count=wood?3:5
  const n=(this.lastStep+1+Math.floor(Math.random()*(count-1)))%count
  this.lastStep=n
  this.play((wood?'floor':'step')+n,(crouch?.1:.264)*(wood?1.35:.86),{rate:.84+Math.random()*.21,tag:'player'})
 }
 hushFor(d){
  this.hush=this.time+d
  this.stop('song',.055);this.stop('routine',.03)
 }
 broadcast(id,tag='story',opt={}){
  if(tag!=='routine'){this.stop('routine');this.stop('song',.16)}
  const duration=this.buffers[id]?.duration||({call:12.65,order:10.57,roll:13.64,frame:10.03,last:12.88,outside:5.87,empty:4.15,meeting:11.12}[id]||5)
  this.speakUntil=this.time+duration
  this.play(id,opt.level||1.02,{at:[2.435,5.88,.98],ref:8,roll:.29,wall:true,tag,...opt})
  // The second horn stands in the north yard and carries the same line.
  if(!opt.at)this.play(id,(opt.level||1.02)*.92,{ref:8,roll:.29,wall:true,tag,...opt,at:[-5.5,5.9,-22.7]})
  this.caption(id,duration)
  return duration
 }
 meeting(){
  this.stop('story');this.stop('routine');this.stop('song',.063)
  this.play('applause',.61,{at:[9.4,1,-3.7],ref:3.3,tag:'hall',loop:true})
  this.play('applause',.33,{at:[10.85,1,.17],ref:3,tag:'hall',offset:3.22,rate:1.057,loop:true})
  this.play('chant',.78,{at:[10.153,1.53,-2.1],ref:4,delay:3.87,tag:'hall',loop:true})
  this.broadcast('meeting','hall',{at:[13,1.59,-2.1],ref:4,wall:false,level:.97})
 }
 // Rooms that are busy until you walk in. Each loop follows the story state,
 // so a resumed game hears the same village as the one that was saved.
 story(s,mode){
  const done=mode==='ending'||!!s.ending,live=s.stage===2
  const want={
   recite:live&&s.schoolHeard&&!s.school,
   chop:live&&s.essay&&!s.kitchen,
   simmer:s.radio&&!done,
   murmur:(s.called||s.stage===3)&&!s.inHall&&!done
  }
  const spec={
   recite:['recite',.5,{at:[-10.75,1.4,-14.4],ref:2.4,roll:.62,wall:true}],
   chop:['chop',.58,{at:[10,1,-17.95],ref:2,roll:.6,wall:true}],
   simmer:['simmer',.34,{at:[13.6,1,-17.85],ref:1.3,roll:.8,wall:true}],
   murmur:['murmur',.66,{at:[0,1.5,-30.4],ref:3.2,roll:.5}]
  }
  for(const [key,on] of Object.entries(want)){
   if(on&&!this.scene[key]){
    const [id,level,o]=spec[key]
    this.scene[key]=this.play(id,level,{...o,loop:true,tag:'scene-'+key,offset:Math.random()*3})
    if(this.scene[key]&&key!=='simmer'&&this.time>=this.speakUntil)this.caption(key,3.8)
   }else if(!on&&this.scene[key]){this.stop('scene-'+key,key==='murmur'?.02:.09);delete this.scene[key]}
  }
 }
 tick(dt,camera,s,inside,mode){
  if(!this.playing||this.paused)return
  this.time+=dt
  if(!this.ctx)return
  const {x,y,z}=camera.position,c=this.ctx,l=c.listener,mat=camera.matrixWorld.elements
  if(l.positionX){
   l.positionX.value=x;l.positionY.value=y;l.positionZ.value=z
   l.forwardX.value=-mat[8];l.forwardY.value=-mat[9];l.forwardZ.value=-mat[10]
   l.upX.value=mat[4];l.upY.value=mat[5];l.upZ.value=mat[6]
  }else{
   l.setPosition(x,y,z);l.setOrientation(-mat[8],-mat[9],-mat[10],mat[4],mat[5],mat[6])
  }
  const silence=this.time<this.hush||s.stage===3, fade=silence?.014:.44
  const field=inside?.31:1,late=s.stage===2
  this.filter.frequency.setTargetAtTime(inside?1850:9630,c.currentTime,.272)
  this.story(s,mode)
  for(const [id,level] of Object.entries({air:late?.029:.187,tree:late?.024:.141,north:late?.022:.15,night:late?.12:.048,wire:.088})){
    const channel=this.loops[id]
    if(channel)channel.gain.gain.setTargetAtTime(silence?0:level*field,c.currentTime,fade)
  }
  if(mode!=='walk'||silence||s.hallActive||s.stage>=2||this.time<this.speakUntil)return
  if(!s.stage&&this.time>=this.march){
   this.play('march',.352,{at:[2.43,6.08,.98],wall:true,ref:5.4,roll:.42,tag:'song'})
   this.march=this.time+87
  }
  if(this.time>this.nextCall){
   this.nextCall=this.time+76
   this.stop('song',1.33)
   this.broadcast(s.stage?'order':'call','routine',{level:.845})
  }
 }
}

