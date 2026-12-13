import * as T from 'three/webgpu'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {InstancePool,SpatialWorld,MASK_SOLID,MASK_SIGHT} from 'web-fps-engine'
import {V,maps,models,paint,letters,star,agePaper,handSign,rng,seed,PI,TAU,HP,clamp} from './assets.js'
export {T,V,maps,models,paint,letters,star,agePaper,handSign,rng,seed,PI,TAU,HP,clamp}
export const group=(parent,x=0,y=0,z=0,rot=0,live=false)=>{
 const g=new T.Group()
 g.position.set(x,y,z);g.rotation.y=rot;g.userData.live=live;parent.add(g);return g
}
const materialMap=new Map()
export function solid(color,rough=.84,metal=.0){
 const k=[color,rough,metal].join(':')
 if(!materialMap.has(k))materialMap.set(k,new T.MeshStandardNodeMaterial({color,roughness:rough,metalness:metal}))
 return materialMap.get(k)
}
export const m={}
export function surf(map,col=0xffffff,scale=1,rough=.87,str=.4){
 const mat=new T.MeshStandardNodeMaterial({map:maps[map],color:col,roughness:rough})
 if(maps[map+'N']){mat.normalMap=maps[map+'N'];mat.normalScale.setScalar(str)}
 mat.userData.uvScale=scale
 return mat
}
export function paperMat(tex,col=0xffffff,alphaTest=.24){
 return new T.MeshStandardNodeMaterial({color:col,map:tex,side:T.DoubleSide,alphaTest,roughness:.96})
}
export function palette(){
 Object.assign(m,{
  grey:surf('brick',0xadaeac,2.95,.94,.74),grey2:surf('brick2',0x999c9e,2.48,.93,.71),
  chalk:surf('lime',0xfff3da,3.35,.9,.63),white:surf('lime',0xf6ecdc,4.3,.89,.36),
  adobe:surf('ochre',0xf2e8d5,4.6,.92,.5),stone:surf('stone',0xffffff,2.7,.81,.75),
  plinth:surf('fieldstone',0xc8c5b5,2.1,.93,.62),roof:surf('roof',0x9da0a0,4.8,.83,.81),
  board:surf('boards',0xbca797,1.8),door:surf('door',0xae8063,1.56,.8,.62),reed:surf('beam',0xe9b77b,1.55),
  nut:surf('elm',0xba9a82,1.44,.67),wood:surf('plank',0xe3c5ae,1.55,.79,.71),light:surf('plank',0xffe7c5,1.82,.81,.5),
  timber:surf('beam',0x765240,1.85),post:surf('beam',0xb38a66,1.75),debris:surf('soil',0xe6d6ae,1.05),
  ground:surf('soil',0xffefdc,3.25,.86,.71),floor:surf('pavers',0xafa18e,2.66,.88,.61),
  old:surf('rust',0x938982,.78,.59),darkIron:surf('rust',0x554b3f,.65,.66),
  bark:surf('bark',0x887860,2.6),linen:surf('cloth',0xcebea2,.56),flag:surf('cloth',0xce1b11,.6),
  redwood:surf('beam',0xad2817,1.18),leaves:paperMat(maps.leaves,0x8a9d6a,.42),bamboo:paperMat(maps.bamboo,0xb0b378,.54),
  iron:solid(0x29251f,.68,.29),black:solid(0x161514),empty:solid(0x080706),
  brass:solid(0xb18642,.39,.51),brown:solid(0x472710),red:solid(0xa4190c),tile:solid(0x4e4d49),cream:solid(0xf1e4c5,.45),
  enamel:solid(0xeee4ce,.32),rim:solid(0x19364e,.34),ink:solid(0x262120),
  oldPaper:solid(0xdac48d),book:solid(0x772516),stoneCap:surf('lime',0x9e9784,1.63),stem:surf('beam',0x8a9b40,1.57)
 })
 m.leaves.userData.wind=true;m.bamboo.userData.wind=true
 for(let i=0;i<3;i++){
  const t=maps.prints.clone();t.repeat.x=.331;t.offset.x=i/3+.001;t.needsUpdate=true
  m['print'+i]=paperMat(t);m['print'+i].alphaTest=0
 }
}
// Dimensions are in metres. UVs follow the grain of each face, including board edges.
export function mesh(g,geo,mat,x=0,y=0,z=0,cast=true){
 const a=new T.Mesh(geo,typeof mat==='number'?solid(mat):mat)
 a.position.set(x,y,z);a.castShadow=cast;a.receiveShadow=true;g.add(a);return a
}
export function repeatUV(geo,w,h,d,scale,dx=0,dy=0){
 const uv=geo.attributes.uv
 for(let i=0;i<uv.count;i++){
  const side=Math.floor(i/4),uw=side<2?d:w,uh=side===2||side===3?d:h
  uv.setXY(i,uv.getX(i)*uw/scale+dx,uv.getY(i)*uh/scale+dy)
 }
 return geo
}
export function box(g,mat,x,y,z,w,h,d,ry=0,rx=0,rz=0){
 const b=new T.BoxGeometry(w,h,d)
 if(mat?.userData?.uvScale)repeatUV(b,w,h,d,mat.userData.uvScale,rng(),rng())
 const a=mesh(g,b,mat,x,y,z)
 if(ry||rx||rz)a.rotation.set(rx,ry,rz,'YXZ')
 return a
}
export function cyl(g,mat,x,y,z,top,bottom,h,segs=14){
 const geom=new T.CylinderGeometry(top,bottom,h,segs)
 if(mat?.userData?.uvScale){
   const a=geom.attributes.uv,scale=mat.userData.uvScale,s=rng()
   for(let i=0;i<a.count;i++)a.setXY(i,a.getX(i)*Math.max(.19,PI*(top+bottom))/scale+s,a.getY(i)*h/scale)
 }
 return mesh(g,geom,mat,x,y,z)
}
export function ell(g,mat,x,y,z,rx,ry,rz,segs=12){
 const geo=new T.SphereGeometry(1,segs,Math.max(4,Math.floor(segs*.58)))
 geo.scale(rx,ry,rz)
 return mesh(g,geo,mat,x,y,z)
}
export function ring(g,mat,x,y,z,radius,tube,rx=HP,ry=0,n=22){
 const obj=mesh(g,new T.TorusGeometry(radius,tube,6,n),mat,x,y,z)
 obj.rotation.set(rx,ry,0);return obj
}
export function lathe(g,mat,x,y,z,points,n=24){
 const geo=new T.LatheGeometry(points.map(([r,h])=>new T.Vector2(r,h)),n)
 return mesh(g,geo,mat,x,y,z)
}
const Y=V(0,1,0)
export function rod(g,mat,p,q,rad,rt=rad,n=9){
 const v=q.clone().sub(p),mid=p.clone().lerp(q,.5)
 const a=cyl(g,mat,mid.x,mid.y,mid.z,rt,rad,v.length(),n)
 a.quaternion.setFromUnitVectors(Y,v.normalize());return a
}
export function span(g,mat,p,q,w,d){
 const v=q.clone().sub(p),mid=p.clone().lerp(q,.5)
 const a=box(g,mat,mid.x,mid.y,mid.z,w,v.length(),d)
 a.quaternion.setFromUnitVectors(Y,v.normalize());return a
}
export function cable(g,mat,a,b,sag=.65,r=.011){
 const path=new T.QuadraticBezierCurve3(a,a.clone().lerp(b,.5).add(V(0,-sag*2,0)),b)
 return mesh(g,new T.TubeGeometry(path,18,r,5,false),mat)
}
export function card(g,mat,x,y,z,w,h,rot=0,rx=0,rz=0){
 const a=mesh(g,new T.PlaneGeometry(w,h),mat,x,y,z,false)
 a.rotation.set(rx,rot,rz,'YXZ')
 return a
}
export function sign(g,t,x,y,z,w,h,o={},rot=0){
 const vert=h>w,aspect=w/h
 const tex=handSign(t,{w:vert?Math.ceil(1024*aspect):1024,h:vert?1024:Math.ceil(1024/aspect),vertical:vert,...o})
 return card(g,paperMat(tex),x,y,z,w,h,rot)
}
export function prop(g,name,x,y,z,h,theta=0,fit='y'){
 const obj=models[name].clone(true)
 const b=new T.Box3().setFromObject(obj),sz=b.getSize(V()),cen=b.getCenter(V()),s=h/sz[fit]
 const gp=group(g,x,y,z,theta)
 obj.position.set(-cen.x*s,-b.min.y*s,-cen.z*s);obj.scale.setScalar(s)
 obj.traverse(c=>{if(c.isMesh)c.userData.prop=true})
 gp.add(obj)
 return gp
}
// Most architecture, terrain dressing and rafter details are immutable. One draw per
// material per block keeps a dense village affordable. Animated doors stay separate.
export function batch(g){
 g.updateWorldMatrix(true,true)
 const inv=g.matrixWorld.clone().invert(),sets=new Map(),remove=[],liveGroups=[]
 function scan(o){
  if(o.userData.live){liveGroups.push(o);return}
  if(o.isMesh&&!o.userData.prop&&o.geometry&&!o.isInstancedMesh&&!o.userData.noMerge&&!Array.isArray(o.material)&&!o.material.transparent){
    const mat=o.material
    if(!sets.has(mat))sets.set(mat,[])
    sets.get(mat).push(o)
  }
  for(const c of o.children)scan(c)
 }
 for(const c of g.children)scan(c)
 for(const [mat,objects] of sets){
  if(objects.length<2)continue
  const geos=objects.map(a=>{
    const t=inv.clone().multiply(a.matrixWorld),geo=a.geometry.clone()
    geo.applyMatrix4(t)
    if(!geo.index){
     const idx=[];for(let i=0;i<geo.attributes.position.count;i++)idx.push(i)
     geo.setIndex(idx)
    }
    geo.clearGroups()
    remove.push(a)
    return geo
  })
  const merged=mergeGeometries(geos,false)
  const one=mesh(g,merged,mat,0,0,0,objects.some(a=>a.castShadow))
  one.userData.noMerge=true
  for(const b of geos)b.dispose()
 }
 for(const a of remove){a.removeFromParent();a.geometry.dispose()}
 // Batch static sub-parts *within* each live group (doors, chains, chest lid, benches) so a door
 // stays one movable rigid body instead of 30 separate plank/nail draw calls.
 for(let i=0;i<liveGroups.length;i++)batch(liveGroups[i])
 function sweep(o){
  for(const c of [...o.children]){
   if(c.userData.live)continue
   if(c.isGroup)sweep(c)
   if(c.isGroup&&!c.children.length)c.removeFromParent()
  }
 }
 sweep(g)
}
// Props that share a geometry (baskets, stools, mugs…) become one InstancePool each. The pool
// culls per instance against the camera frustum with no instance-count limit (the old 32-bit
// visibility mask wrapped past 31 instances), and uploads only when the visible set changes.
// Frames that redraw the stationary sun's shadow map keep every instance so off-camera props
// still cast.
// Identify which opaque-walled interior room a world point sits inside (0 = outdoor).
function propRoom(x,z){
 if(z>-4.4&&z<6.4&&x<-7.0&&x>-14.5)return 1 // home
 if(z>-6.3&&z<4.9&&x>7.0&&x<14.5)return 2   // office
 if(z>-21.0&&z<-10.2&&x<-7.0&&x>-14.5)return 3 // school
 if(z>-21.2&&z<-10.0&&x>7.0&&x<14.5)return 4   // kitchen
 if(z>-35.5&&z<-25.7&&x>-6.6&&x<6.6)return 5   // hall
 return 0
}
const ROOM_ID={home:1,office:2,school:3,kitchen:4,hall:5}
export function instancedProps(scene,interiors=[]){
 const sets=new Map(),pools=[],roomEntries=[]
 scene.updateMatrixWorld(true)
 scene.traverse(a=>{
  if(!a.isMesh||!a.userData.prop||a.material.transparent)return
  if(!sets.has(a.geometry))sets.set(a.geometry,[])
  sets.get(a.geometry).push(a)
 })
 for(const [geo,arr] of sets){
  if(arr.length<2)continue
  const pool=new InstancePool(geo,arr[0].material,{capacity:arr.length,castShadow:true,receiveShadow:true})
  for(const a of arr){
   const handle=pool.add(a.matrixWorld)
   const rm=propRoom(a.matrixWorld.elements[12],a.matrixWorld.elements[14])
   if(rm)roomEntries.push({pool,handle,rm})
   a.removeFromParent()
  }
  scene.add(pool.mesh);pools.push(pool)
 }
 const clip=new T.Frustum(),projection=new T.Matrix4(),frustums=[clip],vis=[true,true,true,true,true,true]
 const cull=(camera,shadowPass)=>{
   if(shadowPass){
     vis[1]=vis[2]=vis[3]=vis[4]=vis[5]=true
   }else{
     const cx=camera.position.x,cz=camera.position.z
     // Conservative opaque-wall visibility: interiors stay on whenever the player can see through any door/window.
     vis[1]=cz>-9&&cz<12&&cx<7.5    // home
     vis[2]=cz>-9&&cz<11&&cx>-7.5   // office
     vis[3]=cz<-6.5&&cx<7.5         // school
     vis[4]=cz<-6.5&&cx>-7.5        // kitchen
     vis[5]=cz<-12                  // hall
   }
   for(let i=0;i<interiors.length;i++){const it=interiors[i];it.group.visible=vis[ROOM_ID[it.id]]}
   for(let i=0;i<roomEntries.length;i++){const e=roomEntries[i];e.pool.setVisible(e.handle,vis[e.rm])}
   projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
   clip.setFromProjectionMatrix(projection)
   for(let i=0;i<pools.length;i++)pools[i].cull(frustums,shadowPass)
 }
 cull.pools=pools
 return cull
}
const SOLID=MASK_SOLID,SIGHT=MASK_SIGHT
// Collision, sight lines and interaction targets on a SpatialWorld (uniform 2 m grid, rotated
// boxes). The handles returned by block() and hot() keep the old field names that the world
// code toggles (enabled, skipRay, userData.active, position).
export function spatial(){
 const world=new SpatialWorld({cell:2}),cols=world.colliders
 const solids=[],hits=[],byId={},origin=V(),dir=V(),point=V(),local=V(),ldir=V(),scratch=new Int32Array(512)
 // 48 m wide, 72 m deep: x −24…24, z −48…24, 32 texels per metre.
 const occlusion=paint(1536,2304,(c,w,h)=>{c.fillStyle='#fff';c.fillRect(0,0,w,h)},true)
 const pen=occlusion.image.getContext('2d')
 function shadow(g,x,z,w,d,strength=.6,turn=0){
  g.updateWorldMatrix(true,false)
  const v=V(x,0,z).applyMatrix4(g.matrixWorld),a=new T.Euler().setFromRotationMatrix(g.matrixWorld,'YXZ').y+turn
  pen.save();pen.translate((v.x+24)*32,(v.z+48)*32);pen.rotate(-a)
  pen.scale(Math.max(.04,w)*27,Math.max(.04,d)*27)
  const grad=pen.createRadialGradient(0,0,0,0,0,1)
  grad.addColorStop(0,'rgba(0,0,0,'+strength+')');grad.addColorStop(.48,'rgba(0,0,0,'+strength*.76+')');grad.addColorStop(1,'rgba(0,0,0,0)')
  pen.fillStyle=grad;pen.fillRect(-1,-1,2,2);pen.restore()
 }
 // A solid: [min, top] vertically, rotated by the group's yaw. Only tall solids (top ≥ 1.6 m)
 // block sight, as before; doors and gates opt out with skipRay.
 class Solid{
  constructor(id,min,top){this.id=id;this.min=min;this.h=top;this._skip=false}
  get c(){return cols[this.id]}
  get enabled(){return this.c.enabled}
  set enabled(v){this.c.enabled=!!v}
  get skipRay(){return this._skip}
  set skipRay(v){this._skip=!!v;this.sight()}
  get w(){return this.c.hw}
  get d(){return this.c.hd}
  get x(){return this.c.x}
  get z(){return this.c.z}
  sight(){const c=this.c;c.mask=this.h>=1.6&&!this._skip?(c.mask|SIGHT):(c.mask&~SIGHT)}
  // Swinging doors: move the box (cos/sin of its yaw) and refresh its broadphase bounds.
  place(x,z,cos,sin){
   const c=this.c,ex=Math.abs(cos)*c.hw+Math.abs(sin)*c.hd,ez=Math.abs(sin)*c.hw+Math.abs(cos)*c.hd
   c.x=x;c.z=z;c.cos=cos;c.sin=sin;c.rotated=true
   c.minX=x-ex;c.maxX=x+ex;c.minZ=z-ez;c.maxZ=z+ez
  }
 }
 function block(g,x,z,w,d,h=3.5,angle=0,base=0,shade=.48){
   g.updateWorldMatrix(true,false)
   const p=V(x,base,z).applyMatrix4(g.matrixWorld)
   const rot=new T.Euler().setFromRotationMatrix(g.matrixWorld,'YXZ').y+angle
   let id
   if(g.userData.live){
    // Door leaves swing about their group's origin: register the box over the whole swing circle
    // so every grid cell it can reach lists it, then shrink it to the leaf.
    const o=V().applyMatrix4(g.matrixWorld),reach=Math.hypot(p.x-o.x,p.z-o.z)+Math.hypot(w,d)/2+.05
    id=world.addBox({x:o.x,y:p.y+h/2,z:o.z,w:reach*2,h,d:reach*2,mask:SOLID})
    const c=cols[id];c.hw=w/2;c.hd=d/2
    new Solid(id,p.y,p.y+h).place(p.x,p.z,Math.cos(rot),Math.sin(rot))
   }else id=world.addBox({x:p.x,y:p.y+h/2,z:p.z,w,h,d,yaw:rot,mask:SOLID})
   const s=new Solid(id,p.y,p.y+h)
   s.sight();solids.push(s)
   if(shade>0&&base<.08)shadow(g,x,z,w+.38,d+.38,shade,angle)
   return s
 }
 function hot(g,id,x,y,z,w,h,d,range=2.52,angle=0){
   g.updateWorldMatrix(true,false)
   const m=new T.Matrix4().makeRotationY(angle).setPosition(x,y,z).premultiply(g.matrixWorld)
   const o={id,position:V().setFromMatrixPosition(m),userData:{id,range,active:true},
     hw:w/2,hh:h/2,hd:d/2,inverse:m.clone().invert(),matrixWorld:m}
   // Also listed as a SpatialWorld interactable (bounding radius) for tools and QA.
   o.use=world.addUse({id,x:o.position.x,y:o.position.y,z:o.position.z,r:Math.hypot(w,h,d)/2,range,hw:w/2,hh:h/2,hd:d/2,yaw:angle,meta:o})
   hits.push(o);byId[id]=o;return o
 }
 // The original single-pass push-out, visiting candidates in registration order (corner
 // resolution depends on it); the grid only narrows the candidate set. The query is padded
 // so boxes reached after an earlier push in the same pass are still visited.
 const near=new Int32Array(256)
 function separate(p,r,height){
  const n=world.query(p.x,p.z,r+.6,SOLID,near)
  for(let i=1;i<n;i++){const v=near[i];let j=i-1;while(j>=0&&near[j]>v){near[j+1]=near[j];j--}near[j+1]=v}
  for(let i=0;i<n;i++){
   const a=cols[near[i]],s=solids[a.id]
   if(s.min>height||s.h<.05)continue
   const c=a.cos,sn=a.sin,w=a.hw,d=a.hd,dx=p.x-a.x,dz=p.z-a.z
   const x=dx*c-dz*sn,z=dx*sn+dz*c
   if(Math.abs(x)>w+r||Math.abs(z)>d+r)continue
   let mx=x-clamp(x,-w,w),mz=z-clamp(z,-d,d)
   const l2=mx*mx+mz*mz
   if(l2>=r*r)continue
   if(l2<1e-9){
    if(w-Math.abs(x)<d-Math.abs(z)){mx=(x<0?-1:1)*(w+r-Math.abs(x));mz=0}
    else{mz=(z<0?-1:1)*(d+r-Math.abs(z));mx=0}
   }else{
    const k=(r-Math.sqrt(l2))/Math.sqrt(l2);mx*=k;mz*=k
   }
   p.x+=mx*c+mz*sn;p.z+=-mx*sn+mz*c
  }
 }
 // Sight test with the original rule: a tall solid blocks if the segment enters it before the
 // last 3.5 % of its length. Grid broadphase instead of a scan over every solid.
 function visible(a,b){
   const dx=b.x-a.x,dz=b.z-a.z,dy=b.y-a.y
   const n=world.query((a.x+b.x)/2,(a.z+b.z)/2,Math.hypot(dx,dz)/2+.05,SIGHT,scratch)
   for(let i=0;i<n;i++){
    const box=cols[scratch[i]],s=solids[box.id]
    if(s.h<1.6||s._skip)continue
    const x=(a.x-box.x)*box.cos-(a.z-box.z)*box.sin,z=(a.x-box.x)*box.sin+(a.z-box.z)*box.cos
    const vx=dx*box.cos-dz*box.sin||.000001,vz=dx*box.sin+dz*box.cos||.000001
    const x0=(-box.hw-x)/vx,x1=(box.hw-x)/vx,z0=(-box.hd-z)/vz,z1=(box.hd-z)/vz
    const t=Math.max(0,Math.min(x0,x1),Math.min(z0,z1))
    if(t<.965&&t<=Math.min(Math.max(x0,x1),Math.max(z0,z1))&&a.y+dy*t<s.h&&a.y+dy*t>s.min)return false
   }
   return true
 }
 // Analytic ray / oriented-box pick (replaces Raycaster against hidden box meshes). Entry face
 // first, exit face when the eye is inside the box; nearest target in range and in sight wins.
 // Slab test on one local axis; narrows [t0,t1]. The local direction is not normalised, so t stays
 // a world-space distance along the unit view ray.
 let t0=0,t1=0
 function slab(o,v,e){
  if(Math.abs(v)<1e-12){if(o<-e||o>e)t0=Infinity;return}
  let a=(-e-o)/v,b=(e-o)/v
  if(a>b){const k=a;a=b;b=k}
  if(a>t0)t0=a
  if(b<t1)t1=b
 }
 function accept(h,t,ds){
  if(t>6||t>h.userData.range||t>ds)return false
  point.copy(dir).multiplyScalar(t).add(origin)
  return visible(origin,point)
 }
 const m3=new T.Matrix3()
 function pick(cam){
  cam.getWorldPosition(origin);cam.getWorldDirection(dir)
  let best=null,ds=99
  for(let i=0;i<hits.length;i++){
   const h=hits[i]
   if(!h.userData.active)continue
   local.copy(origin).applyMatrix4(h.inverse);ldir.copy(dir).applyMatrix3(m3.setFromMatrix4(h.inverse))
   t0=-Infinity;t1=Infinity
   slab(local.x,ldir.x,h.hw);slab(local.y,ldir.y,h.hh);slab(local.z,ldir.z,h.hd)
   if(!(t0<=t1)||t1<0)continue
   if(t0>0&&accept(h,t0,ds)){ds=t0;best=h.userData.id}
   else if(accept(h,t1,ds)){ds=t1;best=h.userData.id}
  }
  return best
 }
 return {block,hot,solids,hits,byId,separate,pick,visible,shadow,occlusion,world}
}
