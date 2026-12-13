import {T,V,m,maps,PI,HP,group,mesh,box,cyl,rod,ell,paint,paperMat,seed,solid,clamp} from './craft.js'

// Stuffed cotton has a raised centre, a pinched hem, wrinkles and modest sag.
// The same pattern follows the surface around the folded end of the quilt.
function cushion(parent,material,w,d,height,x,y,z,angle,fullness=1){
 const geo=new T.BoxGeometry(w,height,d,32,8,24),p=geo.attributes.position,uv=geo.attributes.uv
 for(let i=0;i<p.count;i++){
   const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i)
   const u=X*2/w,v=Y*2/height,l=Z*2/d
   const edge=1-Math.max(Math.abs(u),Math.abs(l))
   const crown=Math.max(0,1-u*u)*Math.max(0,1-l*l)
   const crease=.0038*Math.sin(Z*66+Math.sin(15*X))+.003*Math.cos(X*44-Z*7)+.004*Math.sin(17*X+Z*19)
   const h=(.53+.44*Math.pow(crown,.36)+.105*Math.sin(PI*clamp(edge*3)))*fullness+(1-fullness)
   const xRound=.021*Math.pow(Math.abs(l),6)+.017*v*v
   const zRound=.016*Math.pow(Math.abs(u),6)+.014*v*v
   p.setXYZ(i,X-u*xRound+crease*.69,Y*h+crease*(v>.2?.96:.55),Z-l*zRound+crease*.53)
   uv.setXY(i,(X+w/2)/.49,(Z+d/2+Y*.49)/.49)
 }
 geo.computeVertexNormals()
 const o=mesh(parent,geo,material,x,y,z);o.rotation.y=angle
 return o
}
function indigo(){
 const r=seed(469)
 const map=paint(384,384,(c,w,h)=>{
   c.fillStyle='#365665';c.fillRect(0,0,w,h)
   for(let i=0;i<16;i++){
     const x=(i%4+.5)*96,y=(Math.floor(i/4)+.5)*96
     c.save();c.translate(x,y);c.rotate(r(-.13,.13))
     c.fillStyle='#a9ad98'
     for(let j=0;j<6;j++){
       c.rotate(PI/3);c.beginPath();c.ellipse(0,-14,4,9,0,0,PI*2);c.fill()
       for(let k=-1;k<=1;k++){c.beginPath();c.arc(k*6,-30+Math.abs(k)*4,2.5,0,PI*2);c.fill()}
     }
     c.fillStyle='#ded1a7';c.beginPath();c.arc(0,0,5,0,PI*2);c.fill()
     c.restore()
   }
   for(let i=0;i<384;i+=2){c.fillStyle='rgba(30,31,29,.22)';c.fillRect(i,0,1,384);c.fillRect(0,i,384,1)}
   for(let i=0;i<7500;i++){c.fillStyle=r()>.55?'#bbb18d36':'#27312c42';c.fillRect(r(0,w),r(0,h),r(.4,3.8),1.1)}
 })
 map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4
 return new T.MeshStandardMaterial({map,roughness:.94})
}
function net(bed){
 const gauze=new T.MeshStandardMaterial({map:maps.cloth,color:0xf3ead8,roughness:1,side:T.DoubleSide,transparent:true,opacity:.39,depthWrite:false})
 for(const end of [-1,1]){
  const cloth=new T.PlaneGeometry(1,1,30,32),a=cloth.attributes.position,uv=cloth.attributes.uv
  for(let i=0;i<a.count;i++){
   const s=uv.getX(i),v=uv.getY(i),pull=Math.pow(Math.abs(v-.34),1.32)
   const fall=.08+pull*1.57,fold=(.015+.026*pull)*Math.sin(s*PI*16+v*2)
   const x=-.569-.085*Math.sin(v*PI)+fold
   a.setXYZ(i,x,.481+1.374*v+.021*Math.cos(s*PI*14)*(1-v),end*(1.018-s*fall))
  }
  cloth.computeVertexNormals()
  const o=mesh(bed,cloth,gauze,0,0,0,false)
  o.userData.noMerge=true
  rod(bed,0x995643,V(-.535,.937,end*1.014),V(-.682,.942,end*.917),.013)
  rod(bed,0x813a2c,V(-.682,.942,end*.917),V(-.695,.773,end*.891),.009,.005)
 }
 const top=new T.PlaneGeometry(1.14,2.029,15,21),a=top.attributes.position
 for(let i=0;i<a.count;i++){
   const x=a.getX(i),z=a.getY(i)
   a.setXYZ(i,x,1.864-.078*(1-z*z)*(1-x*x*3)+.014*Math.cos(z*40),z)
 }
 top.computeVertexNormals();mesh(bed,top,gauze,0,0,0,false).userData.noMerge=true
}
export function bedding(bed){
 const blue=indigo(),shoe=solid(0x283135)
 cushion(bed,m.linen,1.112,2.055,.137,0,.47,0,0,.53)
 cushion(bed,blue,1.062,1.057,.119,0,.576,-.312,-.013,.39)
 cushion(bed,blue,1.048,.978,.105,-.018,.658,-.305,.034,.49)
 cushion(bed,m.linen,.821,.378,.171,-.007,.599,.732,.032)
 for(const f of [-1,1]){
   rod(bed,0xbba989,V(-.44,.618,.736+f*.14),V(.388,.618,.736+f*.14),.003)
   const q=group(bed,-.634,0,.5+.088*f,HP+f*.082)
   ell(q,m.linen,0,.012,0,.057,.012,.132,13)
   ell(q,shoe,0,.045,.032,.057,.043,.104,14)
   ell(q,m.ink,0,.066,-.018,.043,.025,.062)
   ell(q,shoe,0,.048,-.081,.054,.038,.047)
   ell(q,m.empty,0,.075,-.061,.041,.017,.051)
   for(let j=-2;j<=2;j++)box(q,m.cream,j*.015,.028,.117,.004,.005,.012)
 }
 for(let j=0;j<11;j++)box(bed,m.nut,(j-5)*.097,.336,-1.021,.021,.611,.042)
 box(bed,m.wood,0,.657,-1.021,1.135,.052,.061)
 net(bed)
}

