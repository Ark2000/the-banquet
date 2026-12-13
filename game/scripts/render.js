import * as T from 'three'
import {maps,V,seed,clamp,damp,TAU} from './assets.js'

const vert=`
 varying vec2 vUv;
 void main(){vUv=uv; gl_Position=vec4(position.xy,0.,1.);}
`
const skyVert=`
 varying vec3 d;
 void main(){ d=position; vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=p.xyww; }
`
const skyFrag=`
 uniform sampler2D t;
 uniform float dusk;
 uniform vec3 sun;
 varying vec3 d;
 void main(){
  vec3 dir=normalize(d);
  float a=atan(dir.x,-dir.z)/6.283185;
  float b=asin(clamp(dir.y,-1.,1.));
  float u=abs(fract(a*1.5+.354)*2.-1.);
  float v=b/1.076+.033;
  vec3 col=texture2D(t,vec2(u,clamp(v,.005,.99))).rgb;
  col=mix(col,vec3(.26,.418,.55),smoothstep(.83,1.12,v));
  col*=vec3(1.55,1.41,1.26);
  float s=max(0.,dot(dir,sun));
  vec3 sunset=col*vec3(1.01,.44,.29)+vec3(.405,.084,.016)*pow(max(0.,1.-abs(v-.49)),4.);
  sunset=mix(sunset,vec3(.044,.06,.12),smoothstep(.42,1.3,v)*.88);
  col=mix(col,sunset,dusk);
  col+=vec3(1.,.80,.51)*(pow(s,14.)*.22+pow(s,196.)*.58+pow(s,2400.)*2.+smoothstep(.99982,.99995,s)*12.);
  gl_FragColor=vec4(col,1.);
 }
`
const postFrag=`
 varying vec2 vUv;
 uniform sampler2D image;
 uniform sampler2D depths;
 uniform vec2 pixel;
 uniform vec2 rangeNF;
 uniform float time, inside, dusk, exposure, distress, quality;
 float zAt(vec2 uv){float z=texture2D(depths,uv).x;return rangeNF.x*rangeNF.y/(rangeNF.y-z*(rangeNF.y-rangeNF.x));}
 float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
 vec3 rgb(vec2 p){return texture2D(image,p).rgb;}
 float lum(vec3 c){return dot(c,vec3(.243,.683,.074));}
 float occ(vec2 uv,float z,float scale){
   // Paired samples suppress halos on smooth slopes.
   float o=0.;
   float a=hash(gl_FragCoord.xy)*6.283;
   vec2 d=vec2(cos(a),sin(a));
   vec2 r=vec2(pixel.x/pixel.y,1.)*clamp(.082/z,.002,.103);
   for(int i=0;i<7;i++){
     float t=(float(i)+.7)*.143;
     vec2 offset=d*r*t*t;
     float A=z-zAt(uv+offset),B=z-zAt(uv-offset);
     float extent=scale*(.04+.38*t);
     float ao1=max(0.,A-.0015*z)/(abs(A)+.019*t+.001)*max(0.,1.-abs(A)/extent);
     float ao2=max(0.,B-.0015*z)/(abs(B)+.019*t+.001)*max(0.,1.-abs(B)/extent);
     o+=min(1.,(ao1+ao2)*smoothstep(.001,.018*t+.004,A+B));
     d=mat2(-.737,.676,-.676,-.737)*d;
   }
   return 1.-clamp(o*.118,0.,.49);
 }
 vec3 film(vec3 x){
   x=max(x,vec3(0.));
   return clamp(x*(2.27*x+.148)/(x*(2.11*x+.83)+.175),0.,1.);
 }
 void main(){
  vec2 uv=vUv, delta=uv-.5;
  float vig=dot(delta,delta);
  float s=distress*step(.917,hash(vec2(floor(uv.y*90.),floor(time*18.))));
  uv.x+=s*.003*sin(158.*time+uv.y);
  vec3 c=rgb(uv);
  float z=zAt(uv);
  vec3 n=rgb(uv+vec2(0,pixel.y)),b=rgb(uv-vec2(0,pixel.y)),w=rgb(uv-vec2(pixel.x,0)),e=rgb(uv+vec2(pixel.x,0));
  vec3 avg=.25*(n+b+w+e);
  float dif=abs(lum(c)-lum(avg));
  c=mix(c,avg,smoothstep(.025,.26,dif)*.26);
  if(quality>.4&&z<38.) c*=occ(uv,z,1.);
  vec3 halo=vec3(0.);
  if(quality>.4){
   for(int i=0;i<8;i++){
     float angle=float(i)*2.4;
     vec2 v=pixel*vec2(cos(angle),sin(angle))*float(i+1)*2.45;
     halo+=max(rgb(uv+v)-.68,vec3(0.));
   }
   c+=min(halo*.012,vec3(.085));
  }
  float haze=1.-exp(-max(0.,z-2.4)*.00218*(1.-.91*inside));
  if(z<90.)c=mix(c,mix(vec3(1.02,.86,.66),vec3(.59,.187,.112),dusk),haze*.69);
  c*=exposure*vec3(1.026,1.005,.947);
  c=film(c);
  c=mix(vec3(lum(c)),c,1.061-.071*inside-.078*dusk);
  c=mix(c,c*vec3(1.23,.69,.56),distress);
  c=pow(max(vec3(0.),c),vec3(.467));
  c=c*vec3(.99,.989,.954)+vec3(.012,.018,.016)*(1.-c);
  c*=max(.38,1.-vig*(.33+.17*inside+.55*distress)-vig*vig*.83);
  float grain=hash(gl_FragCoord.xy+vec2(fract(time*12.),floor(time*21.)*13.))-.5;
  c+=grain*(.024+.042*distress);
  gl_FragColor=vec4(c,1.);
 }
`
export function makeView(canvas){
 const gpu=new T.WebGLRenderer({canvas,antialias:false,alpha:false,stencil:false,preserveDrawingBuffer:false,powerPreference:'high-performance'})
 gpu.shadowMap.enabled=true
 gpu.shadowMap.type=T.PCFShadowMap
 gpu.shadowMap.autoUpdate=false;gpu.shadowMap.needsUpdate=true
 gpu.info.autoReset=false
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(65,1,.042,105)
 camera.rotation.order='YXZ'
 const target=new T.WebGLRenderTarget(1,1,{type:gpu.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)})
 const pp=new T.Scene(),flat=new T.OrthographicCamera(-1,1,1,-1,0,2)
 const u={image:{value:target.texture},depths:{value:target.depthTexture},pixel:{value:new T.Vector2()},rangeNF:{value:new T.Vector2(camera.near,camera.far)},
    time:{value:0},inside:{value:0},dusk:{value:0},exposure:{value:1},distress:{value:0},quality:{value:1}}
 pp.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:u,vertexShader:vert,fragmentShader:postFrag,depthTest:false,depthWrite:false})))
 const sun=new T.DirectionalLight(0xffe5be,3.4)
 sun.position.set(-15,24,-12)
 sun.castShadow=true
 sun.shadow.mapSize.set(3072,3072)
 Object.assign(sun.shadow.camera,{top:20,bottom:-20,left:-20,right:20,near:1,far:68})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.normalBias=.018;sun.shadow.bias=-.00016;sun.shadow.radius=2.25
 sun.shadow.intensity=.95
 const hemi=new T.HemisphereLight(0xe8f1ff,0xb6a085,1.32)
 scene.add(sun,sun.target,hemi)
 const sky=new T.Mesh(new T.SphereGeometry(79,72,36),new T.ShaderMaterial({
  uniforms:{t:{value:maps.karst},dusk:u.dusk,sun:{value:sun.position.clone().normalize()}},
  side:T.BackSide,depthWrite:false,vertexShader:skyVert,fragmentShader:skyFrag
 }))
 sky.renderOrder=-1;sky.frustumCulled=false;scene.add(sky)
 const daySun=new T.Color(0xffe4bb),duskSun=new T.Color(0xff7843),dayHemi=new T.Color(0xe3eeff),duskHemi=new T.Color(0xafa9c5)
 const dust=new T.BufferGeometry(),p=[],r=seed(137)
 for(let i=0;i<1150;i++)p.push(r(-15,15),r(0,5.6),r(-9,16))
 for(let i=0;i<900;i++)p.push(r(-7,7),r(0,5.2),r(-35,-7.5))
 dust.setAttribute('position',new T.Float32BufferAttribute(p,3))
 const motes=new T.Points(dust,new T.ShaderMaterial({
   uniforms:{time:u.time},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`uniform float time;varying float k;
   void main(){vec3 v=position;v.y+=sin(v.z*18.+time*.45)*.23;v.x+=cos(v.x*7.+time*.36)*.52;
   vec4 mv=modelViewMatrix*vec4(v,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(10./-mv.z,1.,4.);
   k=.28*smoothstep(0.,1.,-mv.z)*(1.-smoothstep(3.,10.,-mv.z))*(.55+.44*cos(time*1.1+v.z*20.));}`,
   fragmentShader:`varying float k;void main(){gl_FragColor=vec4(1.,.84,.51,k*(1.-smoothstep(.06,.5,length(gl_PointCoord-.5))));}`
 }))
 scene.add(motes)
 let quality=1,stage=0,exposure=1,time=0,autoscale=1,elapsed=0,samples=0,recovery=0,focusZ=0
 // Scale only the 3D target when a lean GPU is persistently slow. Letters,
 // dials and the field notebook are always rendered at native resolution.
 function pace(dt,settings){
   if(quality===2||dt<=0)return
   samples++;elapsed+=dt
   if(elapsed<1.75)return
   const fps=samples/elapsed
   const floor=quality===0?.41:.61
   let next=autoscale
   if(fps<27){next=Math.max(floor,autoscale*(fps<14?.72:.85));recovery=0}
   else if(fps>50&&autoscale<.99){
     if(++recovery>=5){next=Math.min(1,autoscale+.1);recovery=0}
   }else recovery=0
   if(Math.abs(next-autoscale)>.01){autoscale=next;size(settings)}
   samples=elapsed=0
 }
 function size(settings){
  quality=settings.quality
  u.quality.value=quality
  const w=innerWidth,h=innerHeight
  const ratio=Math.min(devicePixelRatio,[1,1.25,1.65][quality],Math.sqrt([950000,1940000,3200000][quality]/(w*h)))*autoscale
  const rw=Math.max(1,Math.round(w*ratio)),rh=Math.max(1,Math.round(h*ratio))
  camera.aspect=w/h;camera.updateProjectionMatrix()
  gpu.setSize(rw,rh,false)
  target.setSize(rw,rh)
  u.pixel.value.set(1/rw,1/rh)
  const map=Math.min(gpu.capabilities.maxTextureSize,[1536,3072,4096][quality])
  if(sun.shadow.mapSize.x!==map){
   sun.shadow.mapSize.set(map,map)
   if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}
   gpu.shadowMap.needsUpdate=true
  }
 }
 // The sun's shadow box follows the walker between the square and the north
 // forecourt. The phase can be fractional: dusk deepens within a chapter.
 function placeSun(){
  const n=stage,o=V(14.7,24-4.8*n,13.2-2*n)
  sun.position.copy(o);sun.position.z+=focusZ
  sun.target.position.set(0,0,focusZ);sun.target.updateMatrixWorld()
  const half=focusZ?24.5:20
  Object.assign(sun.shadow.camera,{top:half,bottom:-half,left:-half,right:half});sun.shadow.camera.updateProjectionMatrix()
  sky.material.uniforms.sun.value.copy(o).normalize()
  gpu.shadowMap.needsUpdate=true
 }
 function lightPhase(n){stage=n;placeSun()}
 function follow(z){
  const f=z< -7.7?-13.5:z> -6.3?0:focusZ
  if(f!==focusZ){focusZ=f;placeSun()}
 }
 function draw(dt,indoor,flash,settings,exact=false){
  time+=dt;u.time.value=time
  const f=exact?1:1-Math.exp(-dt*2.8)
  u.inside.value+=(indoor-u.inside.value)*f
  const k=Math.min(2.999,stage),i=Math.floor(k),goal=[0,.19,.54,1][i]+([0,.19,.54,1][i+1]-[0,.19,.54,1][i])*(stage-i)
  const dusk=u.dusk.value+=((stage>=3?1:goal)-u.dusk.value)*(exact?1:1-Math.exp(-dt*1.36))
  sun.color.copy(daySun).lerp(duskSun,dusk)
  sun.intensity=4.32-1.85*dusk
  hemi.color.copy(dayHemi).lerp(duskHemi,dusk)
  hemi.intensity=1.76-.84*dusk
  exposure=1.035+.39*u.inside.value+.095*dusk
  u.exposure.value=exposure*settings.brightness
  u.distress.value=settings.motion?flash:0
  sky.position.copy(camera.position)
  gpu.info.reset()
  gpu.setRenderTarget(target);gpu.render(scene,camera)
  gpu.setRenderTarget(null);gpu.render(pp,flat)
 }
 return {scene,camera,gpu,draw,size,pace,lightPhase,follow,u,sun,updateShadow:()=>gpu.shadowMap.needsUpdate=true,
  scale(s,settings){autoscale=s;size(settings)}}
}

