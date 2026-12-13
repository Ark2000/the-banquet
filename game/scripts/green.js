import {T,V,PI,HP,TAU,m,seed,rng,group,mesh,solid,box,cyl,rod,ell,card,batch,paint,prop,paperMat} from './craft.js'
function blades(){
 const rand=seed(478)
 const tex=paint(512,512,(c,w,h)=>{
  for(let i=0;i<127;i++){
   const x=rand(2,510),y=512,l=rand(150,501)*(1-.52*Math.abs(x-256)/256),dy=rand(-115,115),z=rand(5,16)
   let grad=c.createLinearGradient(0,y,0,y-l)
   grad.addColorStop(0,'#282414');grad.addColorStop(.68,rand()>.32?'#63722d':'#999449');grad.addColorStop(1,rand()>.24?'#adbb4d':'#bda465')
   c.fillStyle=grad;c.beginPath();c.moveTo(x-z*.5,y);c.quadraticCurveTo(x+dy*.15,y-l*.64,x+dy,y-l);c.quadraticCurveTo(x+dy*.15+z*.68,y-l*.6,x+z*.5,y);c.fill()
  }
 })
 const mat=paperMat(tex,0xccc8a3,.46);mat.userData.wind=true
 return mat
}
function bananaTexture(){
 const r=seed(367)
 const t=paint(384,1024,(c,w,h)=>{
   c.fillStyle='#598227';c.fillRect(0,0,w,h)
   for(const e of [-1,1]){
     for(let i=-60;i<h;i+=1){
      const light=r(0,1)
      c.strokeStyle='rgba('+[50+light*130,72+light*153,18+light*72,.48].join(',')+')'
      c.lineWidth=r(1,3)
      c.beginPath();c.moveTo(192,i);c.lineTo(192+e*200,i-76+r(-3,3));c.stroke()
     }
     for(let i=0;i<12;i++){
        let y=r(75,1010),x=r(20,156)*e
        c.globalCompositeOperation='destination-out'
        c.beginPath();c.moveTo(192+x,y);c.lineTo(192+e*201,y-r(22,63));c.lineTo(192+e*201,y-r(20,48));c.fill()
        c.globalCompositeOperation='source-over'
     }
   }
   c.fillStyle='#a3b742';c.fillRect(188,0,8,h)
   for(let i=0;i<190;i++){c.fillStyle='rgba(47,32,12,.13)';c.beginPath();c.ellipse(r(0,w),r(0,h),r(.5,6),r(.7,11),r(),0,TAU);c.fill()}
 })
 const mat=paperMat(t,0xdfe0a6,.5);mat.userData.wind=true;return mat
}
export function makeBanana(g,x,z,height){
 const p=group(g,x,0,z,rng(0,TAU)),h=height*.62
 cyl(p,m.stem,0,h/2,0,.106,.171,h)
 for(let j=0;j<8;j++){
  const a=j*2.4
  rod(p,j%2?m.stem:m.post,V(Math.sin(a)*.145,0,Math.cos(a)*.145),V(Math.sin(a+.54)*.106,h*rng(.61,1.03),Math.cos(a+.54)*.106),.045,.026,5)
 }
 for(let i=0;i<12;i++){
  const dir=i*2.4,tilt=(i/12)*1.29+.21,l=rng(.41,.65)*height,w=rng(.105,.188)*height
  const q=group(p,0,h*rng(.72,1),0,dir),geo=new T.PlaneGeometry(1,1,2,8),a=geo.attributes.position
  const arc=rng(.23,.52)+.29*(1-tilt)
  for(let j=0;j<a.count;j++){
    const u=a.getX(j),v=a.getY(j)+.5
    const f=Math.pow(Math.max(.001,Math.sin(v*PI)),.48)*Math.min(1,v*6)
    const y=l*(v*Math.sin(tilt)-v*v*arc)+.13*w*f*Math.abs(u)+.04*w*Math.cos(v*35)*u*2
    a.setXYZ(j,u*w*f,y,l*(v*Math.cos(tilt)+.12*v*v)+.04*u)
  }
  geo.computeVertexNormals()
  const leaf=mesh(q,geo,m.banana);leaf.castShadow=true
  rod(q,m.stem,V(0,0,0),V(0,.21*l*(Math.sin(tilt)-.21*arc),.21*l*Math.cos(tilt)),.024,.012)
 }
}
export function makeTree(g,x,z,h,slant=0,cast=true){
 const q=group(g,x,0,z,slant)
 const r=h*.041,b=V(.35,h*.31,-.05)
 rod(q,m.bark,V(0,-.31,0),b,r*1.17,r*.69,11)
 for(let i=0;i<7;i++){
   const t=i*2.399
   rod(q,m.bark,V(r*2.8*Math.cos(t),-.033,r*2.8*Math.sin(t)),V(.011,.96,0),r*.33,r*.68,7)
 }
 for(let j=0;j<7;j++){
  const a=j*2.36+.11,u=rng(.079,.199)*h,h1=h*rng(.49,.685)
  const start=V(.35+u*Math.sin(a),h1,u*Math.cos(a))
  rod(q,m.bark,b,start,r*.59,r*.35,8)
  for(let k=0;k<4;k++){
   const az=a+(k-1)*.79,end=start.clone().add(V(Math.sin(az)*h*.148,h*rng(.065,.261),Math.cos(az)*h*.148))
   rod(q,m.bark,start,end,r*.26,r*.074,6)
   for(let l=0;l<9;l++){
    const o=group(q,end.x+rng(-.7,.7),end.y+rng(-.6,.6),end.z+rng(-.7,.7),rng(0,TAU))
    const s=h*rng(.185,.306)
    o.rotation.order='YXZ';o.rotation.x=rng(-.97,1.29)
    const a=card(o,m.leaves,0,s*.22,0,s*1.22,s,0,0,rng(-.8,.8));a.castShadow=cast
   }
  }
 }
}
export function grove(g,x,z,count,rad){
 const b=group(g,x,0,z)
 for(let i=0;i<count;i++){
   const theta=rng(0,TAU),a=rng(0,rad)
   const q=group(b,Math.cos(theta)*a,0,Math.sin(theta)*a,theta)
   q.rotation.order='YXZ';q.rotation.z=rng(-.13,.16);q.rotation.x=rng(-.096,.098)
   const h=rng(4.7,9.3),r=rng(.041,.084)
   cyl(q,m.stem,0,h/2,0,r*.35,r,h,7)
   for(let k=0;k<12;k++){
    const s=k/12
    cyl(q,m.brown,0,h*s,0,r*(1.093-.67*s),r*(1.16-.67*s),.026,7)
   }
   for(let k=0;k<11;k++){
    const p=group(q,0,h*rng(.42,1.02),0,k*2.39)
    p.rotation.order='YXZ';p.rotation.z=rng(-.9,.36);p.rotation.x=rng(-.63,.63)
    let size=rng(1.4,2.89)
    const a=card(p,m.bamboo,size*.42,size*.304,0,size,size*.667);a.castShadow=true
   }
 }
}
export function foliage(root,space){
 m.grass=blades();m.banana=bananaTexture()
 const r=seed(5239)
 // Split static foliage into spatial zones along Z so camera frustum culling skips off-camera groves,
 // bushes and grass behind the player instead of drawing the whole 64 m valley every frame.
 for(const f of [-1,1]){
   const qNorth=group(root),qMid=group(root),qSouth=group(root)
   const pick=z=>z<-12?qNorth:z<6?qMid:qSouth
   for(let j=0;j<5;j++){const z=-13+j*6.15;makeTree(pick(z),f*r(16.61,24.4),z,r(6.2,10.7),j,true)}
   for(let j=0;j<6;j++)makeTree(qNorth,f*(1+j*3.12),-38-r(0,4),r(4,6.1),j,false)
   for(let j=0;j<5;j++){const z=r(14.9,20.4);makeTree(qSouth,f*(4+j*3.8),z,r(6.8,11.4),j,true)}
   for(const [x,z,n,rad] of [[8.35,10.7,9,1.7],[4.6,15.5,10,1.68],[9.3,-7.35,8,.9],[15.6,-8.6,8,1.3],[19,3,6,1.3],[2.83,21.8,7,1.44]])grove(pick(z),f*x,z,n,rad)
   for(const [x,z,h] of [[4.82,11.17,3.45],[3.2,16.45,3.61],[7.62,-7.12,4.16],[5.62,6.74,2.66],[2.6,19.6,3.21],[18.35,2.9,3.58],[13.71,7.56,4.26]]){
     const dst=pick(z)
     makeBanana(dst,x*f,z,h);makeBanana(dst,x*f+.48,z+.2,h*.65)
     if(z>13||z<10)space.block(dst,x*f,z,.39,.44,1.8)
   }
   batch(qNorth);batch(qMid);batch(qSouth)
 }
 const gNorth=group(root),gSouth=group(root)
 for(const [x,z,h] of [[-5.23,-5.14,8.2],[5.45,5.66,8.56],[-3.81,11.3,8.71]]){
  const dst=z>=5?gSouth:gNorth
  makeTree(dst,x,z,h,r(0,TAU))
  space.block(dst,x,z,.72,.72,h);space.shadow(dst,x,z,3.2,2.5,.43)
 }
 for(const [x,z] of [[-4.98,-5.6],[-5.92,6.13],[5.66,5.74],[3.28,-6.26],[-4.38,8.36],[5.1,8.99],[-3.06,15.24],[3,17.53],[-2.36,-6.72],[5.9,-5.93]]){
   prop(z>=5?gSouth:gNorth,'fern',x,0,z,r(.33,.65),r(0,TAU))
 }
 const bush=(x,z,s)=>{
   const dst=z>=5?gSouth:gNorth
   for(let j=0;j<8;j++){
    const leaf=card(dst,m.leaves,x+r(-.4,.4),s*.42,z+r(-.34,.34),s*r(1,1.47),s*r(.8,1.24),r(0,TAU),r(-.45,.48),r(-.36,.35))
    leaf.castShadow=false
   }
   space.shadow(dst,x,z,s*1.5,s,.65)
 }
 for(let j=0;j<134;j++){
  const f=j%2?1:-1
  if(j<54)bush(f*r(3.78,5.66),r(8.4,22.5),r(.54,2.31))
  else if(j<96)bush(r(-7.4,4.4),-r(7.62,7.95),r(.5,1.15))
  else bush(f*r(5.95,8.39),r(7.7,10.8),r(.5,1.48))
 }
 batch(gNorth);batch(gSouth)
 const grNorth=group(root),grMid=group(root),grSouth=group(root)
 const pickG=z=>z<-3?grNorth:z<7?grMid:grSouth
 for(let j=0;j<1490;j++){
  const f=j%2?1:-1
  let x,z,h=r(.068,.31)
  if(j<500){x=f*r(1.43,5.26);z=r(8.29,22.31);h*=1.64}
  else if(j<820){x=r(-7,7);z=-r(5.18,7.13)}
  else if(j<1240){x=f*r(4.9,6.83);z=r(-6.71,7.47);if(Math.abs(z-f*(-.86))<1.73)continue}
  else {x=r(-5.41,5);z=r(-6.25,8.87);h*=.33}
  const dst=pickG(z)
  const a=r(0,TAU),w=h*r(.88,1.69)
  for(let i=0;i<3;i++)card(dst,m.grass,x,h*.42,z,w,h,a+i*1.046,r(-.28,.28))
  if(h>.112)space.shadow(dst,x,z,w,w*.83,.43)
 }
 const dry=[0x886437,0x775729,0x887736,0x553f22,0x665e22].map(c=>solid(c))
 for(let j=0;j<680;j++){
  const a=r(0,TAU),r0=r(2.5,7.9),x=Math.sin(a)*r0,z=Math.cos(a)*r0+1
  if(Math.abs(x)>6.6)continue
  const l=r(.026,.087)
  ell(pickG(z),dry[j%5],x,.006,z,l*.36,.008,l,5).rotation.y=r(0,TAU)
 }
 batch(grNorth);batch(grMid);batch(grSouth)
}

