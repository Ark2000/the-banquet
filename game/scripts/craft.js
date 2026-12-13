import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {V,maps,models,paint,letters,star,agePaper,handSign,rng,seed,PI,TAU,HP,clamp} from './assets.js'
export {T,V,maps,models,paint,letters,star,agePaper,handSign,rng,seed,PI,TAU,HP,clamp}
export const group=(parent,x=0,y=0,z=0,rot=0,live=false)=>{
 const g=new T.Group()
 g.position.set(x,y,z);g.rotation.y=rot;g.userData.live=live;parent.add(g);return g
}
const materialMap=new Map()
export function solid(color,rough=.84,metal=.0){
 const k=[color,rough,metal].join(':')
 if(!materialMap.has(k))materialMap.set(k,new T.MeshStandardMaterial({color,roughness:rough,metalness:metal}))
 return materialMap.get(k)
}
export const m={}
export function surf(map,col=0xffffff,scale=1,rough=.87,str=.4){
 const mat=new T.MeshStandardMaterial({map:maps[map],color:col,roughness:rough})
 if(maps[map+'N']){mat.normalMap=maps[map+'N'];mat.normalScale.setScalar(str)}
 mat.userData.uvScale=scale
 return mat
}
export function paperMat(tex,col=0xffffff,alphaTest=.24){
 return new T.MeshStandardMaterial({color:col,map:tex,side:T.DoubleSide,alphaTest,roughness:.96})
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
 const inv=g.matrixWorld.clone().invert(),sets=new Map(),remove=[]
 function scan(o){
  if(o.userData.live)return
  if(o.isMesh&&!o.userData.prop&&o.geometry&&!o.isInstancedMesh&&!o.userData.noMerge&&!Array.isArray(o.material)){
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
 function sweep(o){
  for(const c of [...o.children]){
   if(c.userData.live)continue
   if(c.isGroup)sweep(c)
   if(c.isGroup&&!c.children.length)c.removeFromParent()
  }
 }
 sweep(g)
}
export function instancedProps(scene){
 const sets=new Map(),groups=[]
 const clip=new T.Frustum(),projection=new T.Matrix4()
 scene.updateMatrixWorld(true)
 scene.traverse(a=>{
  if(!a.isMesh||!a.userData.prop||a.material.transparent)return
  if(!sets.has(a.geometry))sets.set(a.geometry,[])
  sets.get(a.geometry).push(a)
 })
 for(const [geo,arr] of sets){
  if(arr.length<2)continue
  const obj=new T.InstancedMesh(geo,arr[0].material,arr.length)
  if(!geo.boundingSphere)geo.computeBoundingSphere()
   const proxies=arr.map((a,i)=>{
      const mat=a.matrixWorld.clone(),sphere=geo.boundingSphere.clone().applyMatrix4(mat)
      obj.setMatrixAt(i,mat);a.removeFromParent()
      return {mat,sphere}
   })
   groups.push({obj,proxies,mask:-1})
  obj.castShadow=obj.receiveShadow=true;obj.computeBoundingSphere();scene.add(obj)
 }
 // Cull individual baskets, furniture and plants. Preserve off-camera shadows
 // in the few frames where the stationary sun's depth map is redrawn.
 return (camera,shadowPass)=>{
   projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
   clip.setFromProjectionMatrix(projection)
   for(const group of groups){
     const {obj,proxies}=group
     let mask=0
     for(let i=0;i<proxies.length;i++){
       if(shadowPass||clip.intersectsSphere(proxies[i].sphere))mask|=1<<i
     }
     if(group.mask===mask)continue
     group.mask=mask
     let n=0
     for(let i=0;i<proxies.length;i++)if(mask&(1<<i))obj.setMatrixAt(n++,proxies[i].mat)
     obj.count=n;obj.visible=n>0;obj.instanceMatrix.needsUpdate=true
   }
 }
}
export function spatial(){
 const solids=[],hits=[],byId={},ray=new T.Raycaster(),origin=V(),point=V(),v=V()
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
 function block(g,x,z,w,d,h=3.5,angle=0,base=0,shade=.48){
   g.updateWorldMatrix(true,false)
   const p=V(x,base,z).applyMatrix4(g.matrixWorld)
   const rot=new T.Euler().setFromRotationMatrix(g.matrixWorld,'YXZ').y+angle
   const s={x:p.x,z:p.z,w:w/2,d:d/2,c:Math.cos(rot),s:Math.sin(rot),h:p.y+h,min:p.y,enabled:true}
   solids.push(s)
   if(shade>0&&base<.08)shadow(g,x,z,w+.38,d+.38,shade,angle)
   return s
 }
 function hot(g,id,x,y,z,w,h,d,range=2.52,angle=0){
   g.updateWorldMatrix(true,false)
   const o=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({side:T.DoubleSide}))
   o.position.set(x,y,z);o.rotation.y=angle;o.updateMatrix()
   o.applyMatrix4(g.matrixWorld);o.updateMatrixWorld(true)
   o.userData={id,range,active:true}
   hits.push(o);byId[id]=o;return o
 }
 function separate(p,r,height){
  for(const a of solids){
   if(!a.enabled||a.min>height||a.h<.05)continue
   const dx=p.x-a.x,dz=p.z-a.z
   if(Math.abs(dx)>a.w+a.d+r||Math.abs(dz)>a.w+a.d+r)continue
   const x=dx*a.c-dz*a.s,z=dx*a.s+dz*a.c
   if(Math.abs(x)>a.w+r||Math.abs(z)>a.d+r)continue
   let mx=x-clamp(x,-a.w,a.w),mz=z-clamp(z,-a.d,a.d)
   let l2=mx*mx+mz*mz
   if(l2>=r*r)continue
   if(l2<1e-9){
    if(a.w-Math.abs(x)<a.d-Math.abs(z)){mx=(x<0?-1:1)*(a.w+r-Math.abs(x));mz=0}
    else{mz=(z<0?-1:1)*(a.d+r-Math.abs(z));mx=0}
   }else{
    const k=(r-Math.sqrt(l2))/Math.sqrt(l2);mx*=k;mz*=k
   }
   p.x+=mx*a.c+mz*a.s;p.z+=-mx*a.s+mz*a.c
  }
 }
 function visible(a,b){
   const dx=b.x-a.x,dz=b.z-a.z,dy=b.y-a.y
   for(const box of solids){
    if(!box.enabled||box.h<1.6||box.skipRay)continue
    const x=(a.x-box.x)*box.c-(a.z-box.z)*box.s,z=(a.x-box.x)*box.s+(a.z-box.z)*box.c
    const vx=dx*box.c-dz*box.s||.000001,vz=dx*box.s+dz*box.c||.000001
    const x0=(-box.w-x)/vx,x1=(box.w-x)/vx,z0=(-box.d-z)/vz,z1=(box.d-z)/vz
    const t=Math.max(0,Math.min(x0,x1),Math.min(z0,z1))
    if(t<.965&&t<=Math.min(Math.max(x0,x1),Math.max(z0,z1))&&a.y+dy*t<box.h&&a.y+dy*t>box.min)return false
   }
   return true
 }
 function pick(cam){
  cam.getWorldPosition(origin);cam.getWorldDirection(v);ray.set(origin,v);ray.far=6
  let best=null,ds=99
  for(const h of ray.intersectObjects(hits,false)){
   if(!h.object.userData.active||h.distance>h.object.userData.range)continue
   if(h.distance>ds||!visible(origin,h.point))continue
   ds=h.distance;best=h.object.userData.id
  }
  return best
 }
 return {block,hot,solids,hits,byId,separate,pick,visible,shadow,occlusion}
}

