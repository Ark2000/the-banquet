import {T,V,m,maps,PI,HP,TAU,rng,seed,group,mesh,box,cyl,ell,lathe,ring,rod,span,cable,card,sign,paint,letters,agePaper,star,prop,paperMat,handSign,batch,solid,palette,spatial,instancedProps,clamp} from './craft.js'
import {shell,facade,boundary,arch,roof} from './houses.js'
import {banquet,meal,bowl,table,bench,mug,pages} from './props.js'
import {home,office} from './interior.js'
import {foliage} from './green.js'
import {wireLight} from './light.js'
import {buildNorth,PLAN,fires} from './north.js'
import {lampSpots} from './props.js'

export function horn(g,s){
 const q=group(g,s*.176,6.068,.014,s>0?-.44:2.593)
 q.rotation.order='YXZ';q.rotation.z=-.167
 function cone(x,r1,r2,l,mat){
   const obj=cyl(q,mat,x,0,0,r1,r2,l,28);obj.rotation.z=-HP;return obj
 }
 cone(.021,.105,.108,.232,m.darkIron);cone(.18,.091,.109,.102,m.old)
 const bell=lathe(q,m.old,0,0,0,[[.076,.21],[.083,.384],[.096,.49],[.128,.601],[.18,.707],[.272,.828],[.379,.923],[.428,.948],[.427,.967],[.364,.94],[.263,.85],[.172,.736],[.115,.615],[.086,.506],[.051,.29]],38)
 bell.rotation.z=-HP
 ring(q,m.darkIron,.956,0,0,.431,.016,0,HP,36)
 cone(.621,.091,.064,.418,m.darkIron);cone(.838,.081,.104,.095,m.old)
 cone(.892,.061,.062,.022,m.empty)
 rod(q,m.darkIron,V(.456,-.086,0),V(.11,-.421,0),.022)
}
function pole(g,space){
 const p=group(g,2.432,0,.978,-.13)
 cyl(p,m.post,0,3.574,0,.102,.17,7.147,15)
 const h=6.707
 for(const x of [-.68,-.372,.372,.68]){
   cyl(p,m.darkIron,x,h+.139,0,.023,.026,.264)
   for(let j=0;j<3;j++)cyl(p,m.enamel,x,h+.134+j*.057,0,.047,.064,.054)
 }
 box(p,m.timber,0,h,0,1.63,.101,.128)
 box(p,m.darkIron,0,5.676,0,.782,.117,.137)
 for(const y of [.457,1.336,3.261,5.55,5.72,6.034,6.603])cyl(p,m.darkIron,0,y,0,.185-.009*y,.184-.009*y,.081)
 for(const f of [-1,1])horn(p,f)
 let cable1=new T.CatmullRomCurve3([V(-.26,6.01,.04),V(-.41,5.35,.076),V(-.23,5.026,.164),V(.038,5.392,.229),V(.046,6.313,.146)])
 mesh(p,new T.TubeGeometry(cable1,22,.013,6,false),m.iron)
 for(let i=0;i<3;i++){
   const x=2.432+(i-1)*.58
   cable(g,m.ink,V(x,h+.231,.978),V(-10+i*.55,4.416,-7.842),.974)
   cable(g,m.ink,V(x,h+.231,.978),V(5.31+i*.44,5.962,14.48),1.02)
   cable(g,m.ink,V(x,h+.231,.978),V(9.883+i*.351,4.03,-6.684),.8)
 }
 cable(g,m.ink,V(2.32,5.65,1.025),V(-6.59,3.118,2.171),.687)
 cyl(g,m.post,5.742,3.111,14.48,.066,.121,6.274)
 box(g,m.timber,5.742,5.912,14.48,1.422,.101,.113)
 box(p,m.wood,0,1.905,.141,.52,.76,.205)
 box(p,m.darkIron,0,1.896,.258,.473,.68,.035)
 sign(p,'广播',0,2.022,.281,.32,.146,{bg:'#aa2716',ink:'#e9d39d',font:'Song'})
 for(let j=0;j<4;j++)box(p,m.empty,0,1.708+j*.047,.283,.287,.017,.021)
 space.block(p,0,0,.407,.433,7.182)
 space.hot(p,'speaker',0,1.821,.132,.63,1.117,.55,3.04)
 space.hot(p,'horn',0,5.99,.172,2.38,1.27,1.15,8.75)
}
export function banner(q,a,b,size,text='',sag=.535){
 const w=a.distanceTo(b),geo=new T.PlaneGeometry(w,size,56,7),pts=geo.attributes.position
 const nx=-(b.z-a.z)/w,nz=(b.x-a.x)/w
 for(let i=0;i<pts.count;i++){
   const x=pts.getX(i)/w+.5,y=pts.getY(i)/size
   const pos=a.clone().lerp(b,x),s=Math.sin(x*PI)
   const fold=Math.sin(x*107+y*.82)*.022+Math.cos(37*x+y*1.28)*.049+Math.sin(8*x)*.146
   pts.setXYZ(i,pos.x+fold*nx,pos.y+(y-.5)*size-s*sag-.035*Math.cos(x*22)*(.5-y),pos.z+nz*fold)
 }
 geo.computeVertexNormals()
 let mat=m.redCloth
 if(text){
  const h=Math.max(78,Math.ceil(size/w*2048))
  let tex=paint(2048,h,(c,w,h)=>{
    c.fillStyle='#b62010';c.fillRect(0,0,w,h)
    for(let i=0;i<w;i+=2){c.fillStyle='rgba(54,0,0,'+rng(.01,.115)+')';c.fillRect(i,0,1,h)}
    letters(c,text,w/2,h*.542,Math.min(h*.814,w/(text.length+1)),'#ead59f','Ink',w*(text.startsWith('全村')?.773:.91))
    agePaper(c,w,h,.93)
  })
  mat=paperMat(tex);mat.userData.wind=true;mat.userData.fabric=true
 }
 const o=mesh(q,geo,mat)
 o.castShadow=true
 cable(q,m.post,a,b,sag+.006,.015)
}
export function flag(q,x,y,z,ang,size=1){
 const p=group(q,x,y,z,ang)
 rod(p,m.post,V(0,0,0),V(.19,1.92*size,0),.023,.019)
 const geo=new T.PlaneGeometry(1.069*size,.726*size,12,5),a=geo.attributes.position
 for(let i=0;i<a.count;i++){
  const u=geo.attributes.uv.getX(i),v=geo.attributes.uv.getY(i)
  a.setXYZ(i,a.getX(i)+.11*v,a.getY(i)-u*size*.36+Math.sin(u*6)*.047,u*.28*size*Math.sin(u*7.3+v*.81))
 }
 geo.computeVertexNormals();mesh(p,geo,m.redCloth,.617*size,1.472*size,0)
}
function posters(q,x,y,z,ang,space){
 const u=group(q,x,y,z,ang)
 box(u,m.board,0,0,0,2.49,1.452,.117)
 for(const f of [-1,1]){
  box(u,m.timber,f*1.10,-.254,0,.105,2.646,.148)
  box(u,m.post,0,f*.731,.059,2.58,.073,.114)
 }
 space.block(u,0,0,2.42,.166,1.15)
 card(u,m.print0,-.813,.009,.065,.805,1.218,0,0,-.031)
 for(let j=0;j<6;j++){
  const txt=['揭发','批判','站稳立场','划清界限','大字报','清理阶级队伍'][j]
  const q=group(u,-.239+j*.241+.027*rng(),rng(-.039,.052),.072+j*.004)
  q.rotation.z=rng(-.042,.044)
  sign(q,txt,0,0,0,.258,1.15,{bg:['#cc8662','#dec88e','#cf4e2b'][j%3],ink:'#2f2018'})
 }
 space.hot(u,'posters',0,0,.096,2.501,1.49,.16,2.991)
}
function well(q,space){
 const g=group(q,-4.64,0,5.813)
 cyl(g,m.plinth,0,.342,0,.715,.79,.671,20)
 cyl(g,m.empty,0,.691,0,.651,.651,.09,24)
 for(let j=0;j<14;j++){
  const p=group(g,0,.769,0,j/14*TAU)
  box(p,m.stoneCap,0,0,.677,.298,.188,.229)
 }
 for(const f of [-1,1]){
  box(g,m.timber,f*.81,1.02,0,.102,2.041,.143)
  span(g,m.post,V(f*.82,1.04,-.49),V(f*.81,1.709,0),.087,.073)
 }
 cyl(g,m.wood,0,1.718,0,.082,.093,2.216).rotation.z=HP
 for(let i=0;i<12;i++)ring(g,m.reed,-.131+.024*i,1.717,0,.096,.016,0,HP,16)
 rod(g,m.reed,V(0,1.72,.104),V(0,.68,.104),.013)
 rod(g,m.nut,V(1.047,1.722,0),V(1.05,1.393,.123),.041)
 rod(g,m.post,V(1.05,1.391,.12),V(1.311,1.391,.12),.023)
 prop(g,'bucket',.479,.012,.866,.485,-.66)
 space.block(g,0,0,1.71,1.49,1.195)
 space.hot(g,'well',0,.846,0,1.64,1.403,1.54,2.58)
}
function outside(q,space,nodes){
 const p=group(q)
 const ground=box(p,m.ground,0,-.102,0,115,.2,115)
 ground.castShadow=false
 for(const f of [-1,1]){
   boundary(p,space,f*4.92,7.96,4.65,1.276,0,m.plinth)
   boundary(p,space,f*2.795,10.71,5.72,1.191,HP,m.plinth)
   boundary(p,space,f*3.112,17.51,8.39,.57,HP,m.plinth)
   boundary(p,space,f*6.981,6.42,3.22,1.652,HP,m.grey)
   boundary(p,space,f*6.99,-6.344,2.99,1.755,HP,m.grey)
   const a=group(p,f*8.951,0,10.994,-f*HP)
   facade(a,6.47,2.881,4.51,f===1?0:2)
 }
 const lane=group(p,0,0,13.187)
 arch(lane,space)
 space.block(p,0,19.773,6.854,.28,2.44,0,0,0).skipRay=true
 space.hot(p,'leave',0,1.316,18.607,5.618,2.951,.446,2.59)
 for(const f of [-1,1]){
   const L=group(p,2.692*f,0,18.774,.36*f)
   for(let k=0;k<4;k++){
    const a=group(L,0,0,k*.734)
    cyl(a,m.post,0,.58,0,.053,.064,1.186)
   }
   for(const y of [.33,.84])box(L,m.timber,0,y,1.081,.091,.072,2.79)
 }
 // The houses that used to close the square now frame the northern forecourt.
 const backRow=[[-20.9,-9.4],[-17.4,-25.6],[-10.6,-37.4],[0,-41.5],[10.6,-37.4],[17.4,-25.6],[20.9,-9.4]]
 for(let j=-3;j<=3;j++){
  const zr=rng(0,2.11),tilt=rng(-.116,.116),[bx,bz]=backRow[j+3]
  const v=group(p,bx,0,bz-zr*.35,tilt)
  facade(v,6.9,rng(2.87,4.25),rng(4.7,6.41),Math.abs(j%4),Math.abs(j)<2)
  if(j!==0){
    const b=group(p,j*7.1,0,19.76+rng(0,4),PI+rng(-.2,.2))
    facade(b,6.941,rng(2.55,3.86),5.03,Math.abs((j+1)%4))
  }
 }
 // A narrow sightline back to the hills is left at the village entrance.
 for(let j=0;j<3;j++)for(const f of [-1,1]){
  const side=group(p,17.712*f,0,j*6.071-4.312,-f*HP)
  facade(side,6.507,rng(2.87,4),4.17,j+1)
 }
 // The slogan wall stops short of the east garden wall, leaving the gate to the north.
 const wall=boundary(p,space,-.895,-7.113,12.39,2.378,0,m.grey)
 box(wall,m.chalk,1.158,1.4,.18,8.967,1.243,.091)
 nodes.slogans=['抓革命　促生产','革命群众必须提高警惕','外来人员必须接受审查','林秋生　请入席'].map((t,i)=>handSign(t,{w:2048,h:283,ink:i===3?'#961008':'#a12817'}))
 const backing=paperMat(nodes.slogans[0]);backing.alphaTest=.38
 nodes.slogan=card(wall,backing,1.151,1.421,.235,8.654,1.119)
 space.hot(wall,'slogan',1.135,1.381,.296,8.606,1.235,.25,5.76)
 for(const e of [-1,1]){
  box(wall,m.grey,e*4.973+.895,1.31,0,.461,2.626,.54)
  box(wall,m.tile,e*4.973+.895,2.632,0,.596,.157,.667)
  flag(wall,e*4.991+.895,2.567,0,e*.653,1.204)
 }
 posters(p,4.566,1.38,7.54,PI-.1,space)
 well(p,space);pole(p,space)
 const mainTable=banquet(p,-1.862,5.009,3.65,space,-1.311,true)
 nodes.moved=mug(mainTable,-.46,.847,.309,2,-.18,1.26)
 nodes.moved.userData.live=true
 banquet(p,4.531,-3.378,3.366,space,1.443)
 banner(p,V(-6.41,4.367,-3.741),V(6.196,4.266,-4.594),.766,'伟大的无产阶级文化大革命万岁',.671)
 banner(p,V(-6.296,3.76,5.926),V(2.424,5.628,.946),.502,'',.63)
 for(const [x,z] of [[6.196,-4.594],[-6.41,-3.741],[-6.296,5.926]]){
   cyl(p,m.post,x,2.233,z,.047,.067,4.455);space.block(p,x,z,.12,.12,4.46)
 }
 for(const f of [-1,1]){
   for(let i=0;i<3;i++)flag(p,f*6.26,2.761,(i-1)*3.79,1.26+.39*i,1)
   for(const z of [-5.947,6.211]){
    const x=f>0&&z<0?4.86:5.569*f
    prop(p,'crate',x,.014,z,.395,rng(-.71,.77))
    if(z<0)prop(p,'basket2',x,.41,z,.238,.36)
    space.block(p,x,z,.96,.626,.6)
   }
 }
 for(const [x,y,z,ang,w,text] of [[-2.644,1.521,8.562,.197,1.44,'林 家'],[2.764,1.541,9.185,-.193,1.588,'大 队 部']]){
  const t=group(p,x,y,z,ang)
  box(t,m.timber,0,-.824,-.106,.082,1.692,.092);box(t,m.wood,0,0,0,w,.391,.092)
  sign(t,text,0,0,.052,w*.79,.29,{ink:'#ecd8a5'})
  for(const d of [-1,1])box(t,m.oldPaper,x>0?w*.43:-w*.43,.045*d,.057,.157,.029,.012,0,0,x>0?-d*.61:d*.61)
  space.block(p,x,z,.117,.112,1.74)
 }
 // Two weathered bamboo drying racks and bowls at the edge of the square.
 for(let i=0;i<3;i++){
  const q=group(p,-5.42+i*.637,0,-4.218-i*.33,i*.37)
  prop(q,i===1?'basket2':'basket',0,.021,0,.193)
 }
 batch(p)
}
function infestation(root,nodes){
 for(let j=1;j<=3;j++){
  const g=group(root,0,0,0,0,true);nodes.red.push(g)
  for(let k=0;k<4+j*2;k++){
    const x=rng(-6.33,6.37),z=-6.9
    if(Math.abs(x)>.96&&x<4.57)flag(g,x,2.296,z,rng(-.62,.72),rng(.89,1.42))
    else flag(g,k%2?6.095:-6.1,2.77,rng(-5,5),rng(.57,2.81),1.3)
  }
  for(const f of [-1,1]){
   for(let k=0;k<3;k++){
     let t=group(g,2.625*f,rng(.855,1.266),9.19+k*1.371,f<0?HP:-HP)
     sign(t,['表态','检举','揭发','审查','归队','到会'][(k+j)%6],0,0,0,rng(.291,.435),rng(.81,1.306),{bg:'#bc2110',ink:'#2a1a11'})
   }
  }
  if(j===1){
    banner(g,V(2.431,5.582,1.017),V(5.748,4.71,14.495),.572,'',.94)
  }else if(j===2){
    banner(g,V(-6.46,4.114,-3.742),V(5.726,5.459,14.426),.726,'千万不要忘记阶级斗争',.57)
    banner(g,V(-6.34,4.162,5.908),V(6.16,4.012,-4.564),.487,'',.415)
  }else{
    banner(g,V(-6.33,4.335,5.925),V(6.201,4.161,5.748),.873,'全村赴宴　人人有份',.81)
    for(let i=0;i<8;i++)banner(g,V(-3.551,4.331+i*.235,8.736+i*.661),V(3.622,4.284+i*.204,8.688+i*.62),.55,'',rng(.35,1.26))
    for(let j=0;j<18;j++){
      const f=j%2?1:-1
      flag(g,(Math.max(0,1.46-j*.209)+rng(2.63,2.95))*f,1.108,7.62+j*.609,(f<0?PI:0)+rng(-.79,.79),rng(1.36,2.18))
    }
  }
  batch(g);g.visible=false
 }
 // The old place card on the square. Seat 48 is now laid in the ancestral hall.
 const end=group(root,0,0,0,0,true)
 end.visible=false
 const q=group(end,-1.975,.84,4.556,PI-.21)
 for(const x of [-.007,.008])rod(q,m.nut,V(x,.006,.064),V(x+.053,.006,.327),.005,.0035)
 box(q,m.redwood,0,.176,0,.444,.337,.039)
 sign(q,'林秋生',0,.186,.024,.424,.222,{ink:'#f4d7a4'})
 sign(q,'林秋生',0,.186,-.024,.424,.222,{ink:'#f4d7a4'},PI)
 end.visible=false
}
const open=(d,s)=>d.when?d.when(s):s.door
let steamT=0
export function buildVillage(view){
 palette()
 const root=group(view.scene),space=spatial()
 const nodes={doors:[],red:[],bulbs:[],interiors:[]}
 m.redCloth=new T.MeshStandardMaterial({color:0xe12b18,map:maps.cloth,roughness:.94,side:T.DoubleSide})
 m.redCloth.userData={wind:true,fabric:true}
 const a=group(root,-10.75,0,1,HP),b=group(root,10.75,0,-.7,-HP)
 const af=group(a,0,0,0,0,true),bf=group(b,0,0,0,0,true)
 nodes.interiors.push({id:'home',group:af},{id:'office',group:bf})
 shell(a,true,space,nodes);home(af,space,nodes)
 shell(b,false,space,nodes);office(bf,space,nodes)
 batch(a);batch(b)
 outside(root,space,nodes)
 foliage(root,space);infestation(root,nodes)
 buildNorth(root,space,nodes)
 // Culled once per frame in view.draw (the pipeline renders the scene more than once).
 view.cullProps=instancedProps(root,nodes.interiors)
 wireLight(view,space,[...lampSpots,...fires])
 // Leaf cards, bamboo, grass and banana leaves: depth prepass layer (no overdraw from discard).
 view.foliageLayer([m.leaves,m.bamboo,m.grass,m.banana])
 let stage=-1,done=0,lastPhase=-1
 function moveDoor(d,angle){
   d.mesh.rotation.y=d.dir*angle
   d.mesh.updateWorldMatrix(true,false)
   const h=d.hit,mat=d.mesh.matrixWorld.elements,c=mat[0],s=-mat[2]
   h.place(mat[12]+c*d.dir*h.w,mat[14]-s*d.dir*h.w,c,s)
 }
 function apply(s,instant=false){
  if(stage!==s.stage){
    stage=s.stage
    nodes.red.forEach((o,i)=>o.visible=(o.userData.stage??i)<stage)
    nodes.slogan.material.map=nodes.slogans[stage]
    nodes.end.visible=stage===3
    nodes.myMug.visible=space.byId.cup2.userData.active=stage<2
    nodes.moved.visible=stage===2
    nodes.yardBenches.visible=stage>=2
  }
  const phase=Math.min(3,stage+(stage===2?(s.essay?.3:0)+(s.called?.35:0):0))
  if(phase!==lastPhase){lastPhase=phase;view.lightPhase(phase)}
  nodes.chalkboard.material.map=nodes.boardTexts[s.chalk?1:0]
  nodes.gateBlock.enabled=!s.radio;nodes.chain.visible=!s.radio;nodes.gateHot.userData.active=!s.radio
  nodes.hallBlock.enabled=stage!==3;nodes.hallHot.userData.active=stage!==3;nodes.seatHot.userData.active=stage===3
  nodes.family.material.map=maps['family'+s.photo]
  nodes.key.visible=!s.chest
  nodes.doorBlock.enabled=!s.door;nodes.lock.visible=!s.door;space.byId.door.userData.active=!s.door
  nodes.bulbs.forEach((b,i)=>{b.material.emissive.set(s.radio?0xc33708:0x140300)})
  if(instant){
    for(const d of nodes.doors)moveDoor(d,open(d,s)?d.angle||1.62:0)
    nodes.lid.rotation.x=s.chest?-1.49:0
    view.updateShadow()
  }
 }
 function animate(dt,s){
  let change=false
  for(const d of nodes.doors){
    const a=d.angle||1.62
    if(open(d,s)&&Math.abs(d.mesh.rotation.y)<a){moveDoor(d,Math.min(a,Math.abs(d.mesh.rotation.y)+dt*(d.when?.9:1.581)));change=true}
  }
  if(nodes.steam.visible){
    steamT+=dt;nodes.steam.children.forEach((c,i)=>{const k=(steamT*.21+i*.5)%1;c.position.y=.3+k*1.1+i*.2;c.material.opacity=.55*Math.sin(k*Math.PI);c.scale.setScalar(.9+k*1.3)})
  }
  if(s.chest&&nodes.lid.rotation.x>-1.49){
    nodes.lid.rotation.x=Math.max(-1.49,nodes.lid.rotation.x-dt*2.69);change=true
  }
  if(!change&&done)view.updateShadow()
  done=change
 }
 // Narrow strips between the dwellings are unplayable; keep the walker on the paths.
 function confine(p){
  p.x=clamp(p.x,-13.97,13.97);p.z=clamp(p.z,-34.95,19.321)
  if(p.z>7.97){p.x=clamp(p.x,-2.368,2.368);return}
  if(p.z>-6.98){
   if(p.x< -6.76)p.z=clamp(p.z,-3.857,5.864)
   if(p.x> 6.76)p.z=clamp(p.z,-5.733,4.35)
   return
  }
  if(p.x< -7)p.z=clamp(p.z,PLAN.school[1]-4.857,PLAN.school[1]+4.864)
  else if(p.x>7)p.z=clamp(p.z,PLAN.kitchen[1]-5.033,PLAN.kitchen[1]+5.05)
  else if(p.z< -25.7)p.x=clamp(p.x,-5.98,5.98)
  else{
   // The yard edge is closed except in front of the school and kitchen doors.
   const west=Math.abs(p.z-PLAN.school[1])<.56,east=Math.abs(p.z-PLAN.kitchen[1]+1.02)<.56
   p.x=clamp(p.x,west?-7.6:-6.62,east?7.6:6.62)
  }
 }
 function room(p){
  if(p.z>8.16)return 'lane'
  if(p.z>-7.0)return p.x< -7.18?'home':p.x>7.18?'office':'square'
  if(p.x< -7.18)return 'school'
  if(p.x>7.18)return 'kitchen'
  if(p.z< -26.1)return 'hall'
  return 'north'
 }
 function indoor(p){
  let v=0
  for(const [x,z,hx,hz] of PLAN.rooms){
   const dx=Math.abs(p.x-x)-hx,dz=Math.abs(p.z-z)-hz
   const d=dx>0||dz>0?Math.hypot(Math.max(dx,0),Math.max(dz,0)):Math.max(dx,dz)
   v=Math.max(v,clamp((.49-d)*.87))
  }
  return v
 }
 return {...space,nodes,root,apply,animate,confine,room,indoor}
}

