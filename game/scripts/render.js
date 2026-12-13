import * as T from 'three'
import {Engine,RenderPipeline} from 'web-fps-engine'
import {maps,V,seed,clamp,damp,TAU} from './assets.js'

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
// Banquet's grade, ported to the wfe GradePass contract: same film curve, dusk haze, distress
// tearing, vignette and grain. The engine supplies the HDR scene (R11G11B10F / RGBA16F), depth,
// half-resolution AO and a bloom chain. FXAA (standard) and MSAA (high) replace the old
// texture-blurring 4-neighbour filter; the bloom chain replaces the dotted 8-tap halo.
const GRADE=`
 #include <wfe_common>
 varying vec2 vUv;
 uniform float inside, dusk, exposure, distress, uHalo;
 float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
 float lum(vec3 c){return dot(c,vec3(.243,.683,.074));}
 vec3 film(vec3 x){
   x=max(x,vec3(0.));
   return clamp(x*(2.27*x+.148)/(x*(2.11*x+.83)+.175),0.,1.);
 }
 void main(){
  vec2 uv=vUv, delta=uv-.5;
  float vig=dot(delta,delta);
  float s=distress*step(.917,hash(vec2(floor(uv.y*90.),floor(uTime*18.))));
  uv.x+=s*.003*sin(158.*uTime+uv.y);
  vec3 c=wfe_fxaa(tScene,uv);
  float z=wfe_linearDepth(uv);
  if(z<38.) c*=mix(1.,texture2D(tAO,uv).r,uAOStrength);
  c+=min(texture2D(tBloom,uv).rgb*uHalo,vec3(.085));
  float haze=1.-exp(-max(0.,z-2.4)*.00218*(1.-.91*inside));
  if(z<90.)c=mix(c,mix(vec3(1.02,.86,.66),vec3(.59,.187,.112),dusk),haze*.69);
  c*=exposure*vec3(1.026,1.005,.947);
  c=film(c);
  c=mix(vec3(lum(c)),c,1.061-.071*inside-.078*dusk);
  c=mix(c,c*vec3(1.23,.69,.56),distress);
  c=pow(max(vec3(0.),c),vec3(.467));
  c=c*vec3(.99,.989,.954)+vec3(.012,.018,.016)*(1.-c);
  c*=max(.38,1.-vig*(.33+.17*inside+.55*distress)-vig*vig*.83);
  float grain=hash(gl_FragCoord.xy+vec2(fract(uTime*12.),floor(uTime*21.)*13.))-.5;
  c+=grain*(.024+.042*distress);
  gl_FragColor=vec4(c,1.);
 }
`
// Quality presets (settings 0/1/2). Pixel caps and shadow sizes are the old ones.
export const TIERS={
 low:{name:'low',dpr:1,maxPixels:950000,msaa:0,aa:'none',bloomLevels:1,ao:'off',shadowSize:1536,halo:0},
 standard:{name:'standard',dpr:1.25,maxPixels:1940000,msaa:0,aa:'fxaa',bloomLevels:1,ao:'half',shadowSize:2048,halo:.042},
 high:{name:'high',dpr:1.65,maxPixels:3200000,msaa:4,aa:'none',bloomLevels:2,ao:'half',shadowSize:4096,halo:.034}
}
const TIER_NAMES=['low','standard','high']
// Cutout foliage (leaf cards, bamboo, grass, banana) lives on this layer: the pipeline draws it with
// a depth prepass so its lit fragment shader runs about once per pixel.
export const FOLIAGE_LAYER=4
export async function makeView(canvas,settings){
 const engine=await Engine.create({canvas,tiers:TIERS,tier:TIER_NAMES[settings.quality],pauseOnHidden:false,powerPreference:'high-performance'})
 // The game keeps its own requestAnimationFrame loop (timing unchanged); the engine's loop stays off.
 engine.pause('banquet')
 const gpu=engine.renderer
 gpu.outputColorSpace=T.SRGBColorSpace // the cup close-ups render straight to the canvas
 gpu.shadowMap.enabled=true
 gpu.shadowMap.type=T.PCFShadowMap
 gpu.shadowMap.autoUpdate=false;gpu.shadowMap.needsUpdate=true
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(65,1,.042,105)
 camera.rotation.order='YXZ'
 const u={time:{value:0},inside:{value:0},dusk:{value:0},exposure:{value:1},distress:{value:0},uHalo:{value:engine.tier.halo}}
 const pipe=new RenderPipeline(engine,{scene,camera,gradeFragment:GRADE,
  gradeUniforms:{inside:u.inside,dusk:u.dusk,exposure:u.exposure,distress:u.distress,uHalo:u.uHalo},
  bloom:{threshold:.68,knee:.08,start:2},
  ao:{radius:.082,strength:1,maxDist:38,blur:'single'},
  alphaPrepassLayer:FOLIAGE_LAYER,
  // One quantised, p95-driven controller replaces the old fps-average autoscale.
  dynamicResolution:{targetMs:20,steps:[.5,.625,.75,.875,1],window:120,hysteresisSec:1.75}
 })
 pipe.alphaPrepassEnabled=engine.tier.msaa>0
 engine.add(pipe)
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
 // The foliage layer is not in the main camera pass, so let the sun's shadow camera see it.
 sun.shadow.camera.layers.enable(FOLIAGE_LAYER)
 const sky=new T.Mesh(new T.SphereGeometry(79,72,36),new T.ShaderMaterial({
  uniforms:{t:{value:maps.karst},dusk:u.dusk,sun:{value:sun.position.clone().normalize()}},
  side:T.BackSide,depthWrite:false,depthTest:true,depthFunc:T.LessEqualDepth,vertexShader:skyVert,fragmentShader:skyFrag
 }))
 // Drawn after every opaque object at depth = far (gl_Position = p.xyww, LEQUAL): early-Z skips
 // every sky pixel already covered by the village instead of shading the whole screen first.
 sky.renderOrder=999;sky.frustumCulled=false;scene.add(sky)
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
 let quality=-1,stage=0,exposure=1,time=0,focusZ=0,lastStep=0,foliage=[]
 // Frame timing for the dynamic-resolution controller (only frames where the player walks).
 function pace(dt){lastStep=dt}
 // Quality preset → engine tier: HDR target samples, FXAA/MSAA, AO resolution, bloom, pixel cap.
 // Dynamic resolution scales only the 3D targets, never the DOM letters, dials or notebook.
 function size(settings){
  if(quality!==settings.quality){
   quality=settings.quality
   engine.setTier(TIER_NAMES[quality])
   pipe.alphaPrepassEnabled=engine.tier.msaa>0
   u.uHalo.value=engine.tier.halo
   if(pipe.dynRes)pipe.dynRes.enabled=quality<2
   setFoliageAA()
  }
  pipe.resize(innerWidth,innerHeight)
  const map=Math.min(gpu.capabilities.maxTextureSize,engine.tier.shadowSize)
  if(sun.shadow.mapSize.x!==map){
   sun.shadow.mapSize.set(map,map)
   if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}
   gpu.shadowMap.needsUpdate=true
  }
 }
 // Alpha-to-coverage smooths cutout edges when the HDR target is multisampled (high).
 function setFoliageAA(){
  const a2c=engine.tier.msaa>0&&!engine.caps.software
  for(const mat of foliage)if(mat.alphaToCoverage!==a2c){mat.alphaToCoverage=a2c;mat.needsUpdate=true}
 }
 // Called once the village is built: move every mesh that uses a cutout foliage material onto the
 // prepass layer and register those materials with the pipeline's AlphaPrepass.
 function foliageLayer(materials){
  foliage=[...materials]
  const set=new Set(foliage)
  scene.traverse(o=>{if(o.isMesh&&set.has(o.material))o.layers.set(FOLIAGE_LAYER)})
  pipe.alphaPrepass.collectFromScene(scene)
  setFoliageAA()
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
  camera.updateMatrixWorld()
  view.cullProps?.(camera,gpu.shadowMap.needsUpdate)
  const t0=performance.now()
  gpu.info.reset()
  pipe.render(exact?0:dt,time)
  if(!exact&&lastStep>0){
   const {calls,triangles}=gpu.info.render
   engine.stats.record(lastStep*1000,performance.now()-t0,calls,triangles)
   lastStep=0
  }
 }
 // Context restored: three re-creates programs, buffers and targets lazily; the static sun shadow
 // map must be redrawn and every canvas / data texture re-uploaded from its retained source.
 function restore(){
  scene.traverse(o=>{
   const mats=Array.isArray(o.material)?o.material:o.material?[o.material]:[]
   for(const mat of mats)for(const k in mat){const t=mat[k];if(t&&t.isTexture&&(t.isCanvasTexture||t.isDataTexture))t.needsUpdate=true}
  })
  if(view.noise)view.noise.needsUpdate=true
  gpu.shadowMap.needsUpdate=true
 }
 const view={scene,camera,gpu,engine,pipe,draw,size,pace,lightPhase,follow,u,sun,sky,foliageLayer,restore,
  updateShadow:()=>gpu.shadowMap.needsUpdate=true,
  scale(s,settings){pipe.setUserScale(s);size(settings)}}
 size(settings)
 return view
}

