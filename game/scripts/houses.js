import {T,V,PI,HP,m,rng,group,mesh,solid,box,cyl,rod,span,ring,ell,card,sign,batch,prop,paperMat,paint,letters,star,agePaper} from './craft.js'

export function roof(g,w,d,h=3.12,rise=1.43,details=true){
 const len=Math.hypot(d*.5,rise),a=Math.atan2(rise,d*.5)
 for(const f of [-1,1]){
  const wing=group(g,0,h+rise/2,f*d*.25)
  wing.rotation.x=f*a
  box(wing,m.board,0,-.08,0,w,.135,len)
  box(wing,m.roof,0,.002,0,w+.06,.073,len+.04)
  box(wing,m.timber,0,-.16,f*(len/2-.22),w,.145,.19)
  if(details){
   const count=Math.round(w/.236)
   for(let j=0;j<=count;j++){
    const x=w*(j/count-.5)
    let a=cyl(wing,m.roof,x,.043,0,.058,.058,len+.09,9)
    a.rotation.x=HP
    const edge=group(wing,x,.03,f*(len/2+.045))
    edge.rotation.x=HP
    cyl(edge,m.tile,0,0,0,.066,.064,.105,9)
    cyl(edge,m.ink,0,f*.055,0,.041,.046,.014,9)
    if(j%2===0)box(wing,m.post,x,-.128,f*(len/2-.485),.103,.14,1.1)
   }
  }
  for(const e of [-1,1]){
   box(wing,m.tile,e*(w/2-.1),.035,0,.15,.19,len+.16)
   box(wing,m.stoneCap,e*(w/2-.1),.128,0,.16,.049,len+.14)
  }
 }
 box(g,m.tile,0,h+rise+.045,0,w+.16,.18,.22)
 cyl(g,m.roof,0,h+rise+.145,0,.096,.096,w+.28,12).rotation.z=HP
 for(const e of [-1,1]){
   box(g,m.tile,e*w*.497,h+rise+.19,0,.255,.16,.24,0,0,e*.14)
   cyl(g,m.stoneCap,e*w*.499,h+rise+.245,0,.05,.086,.18,8)
 }
}
function gable(g,x,half,height,rise,mat){
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute([x,height,-half,x,height,half,x,height+rise,0],3))
 geo.setAttribute('uv',new T.Float32BufferAttribute([0,0,half/1.65,0,half/3.3,rise/3.3],2))
 geo.setIndex([0,1,2,2,1,0])
 geo.setAttribute('normal',new T.Float32BufferAttribute([Math.sign(x),0,0,Math.sign(x),0,0,Math.sign(x),0,0],3))
 return mesh(g,geo,mat)
}
export function shutter(g,x,y,z,w,h,open,r){
 const q=group(g,x,y,z,r)
 const side=open?Math.sign(open):1
 if(open)q.rotation.y+=open
 const u=group(q,w/2*side,0,0)
 box(u,m.door,0,0,0,w,.99*h,.055)
 for(const s of [-1,1]){
  box(u,m.timber,0,s*h*.36,.043,w,.069,.042)
  box(u,m.post,s*w*.45,0,.041,.048,h,.035)
 }
 span(u,m.timber,V(-w*.4,-h*.34,.045),V(w*.4,h*.34,.045),.064,.034)
}
export function windowFrame(g,x,z,w,blocked=false,openShutters=false){
 const q=group(g,x,1.575,z)
 box(q,m.post,0,-.66,0,w+.18,.11,.42)
 box(q,m.timber,0,.675,0,w+.14,.126,.32)
 for(const e of [-1,1])box(q,m.timber,e*w/2,0,0,.12,1.43,.283)
 if(blocked)box(q,m.empty,0,0,-.03,w,1.27,.06)
 for(const k of [-1,1]){
  const u=group(q,k*w/4,0,.055)
  for(const s of [-1,1]){
    box(u,m.post,w*.234*s,0,0,.078,1.29,.09)
    box(u,m.post,0,s*.56,0,w*.45,.085,.087)
    box(u,m.timber,0,.33*s,0,w*.45,.042,.05)
    box(u,m.timber,s*.118*w,0,0,.036,1.2,.059)
  }
  box(u,m.post,0,0,.01,.04,1.23,.068)
  if(openShutters)shutter(q,k*w*.51,0,.17,w*.48,1.28,k*.22,0)
 }
}
export function doorLeaf(g,w,h,hinge,material=m.door){
 const p=group(g,w/2*hinge,h/2,0)
 box(p,material,0,0,0,w,h,.082)
 for(let i=0;i<6;i++)box(p,m.timber,(i/5-.5)*w*.96,0,.044,.01,h,.008)
 for(const s of [-1,1]){
  box(p,m.timber,s*(w/2-.047),0,.058,.078,h,.068)
  for(const y of [-.4,0,.4]){
    box(p,m.post,0,h*y,s*.061,w-.05,.12,.058)
    for(const k of [-1,1])ell(p,m.iron,k*w*.31,h*y,s*.092,.018,.018,.011,6)
  }
 }
 box(p,m.darkIron,hinge*(w/2-.16),.018,.092,.105,.23,.024)
 ring(p,m.iron,hinge*(w/2-.16),-.042,.126,.060,.013,0)
 ell(p,m.brass,hinge*(w/2-.16),.015,.124,.025,.024,.032)
 return p
}
// Four village buildings share one plan. The family home and the school keep the
// door centred. The brigade office and the brigade kitchen put it off-centre.
const KINDS={
 home:{like:'home',mat:'adobe',wall:'grey',back:'chalk',couplet:['自力更生','艰苦奋斗'],bg:'#b63119',ink:'#20140f',open:true,floor:'board',inner:'board'},
 office:{like:'office',mat:'chalk',wall:'grey2',back:'grey',couplet:['为人民服务','一切为了群众'],bg:'#b63119',ink:'#e4cd89',open:false,floor:'floor',inner:'chalk'},
 school:{like:'home',mat:'white',wall:'grey',back:'chalk',couplet:['复课闹革命','读书不忘革命'],bg:'#b83a1c',ink:'#211309',open:true,floor:'board',inner:'white'},
 kitchen:{like:'office',mat:'adobe',wall:'grey2',back:'grey',couplet:['忆苦思甜','不忘阶级苦'],bg:'#a92a16',ink:'#e8cf8d',open:true,floor:'debris',inner:'adobe'}
}
export function gableWall(g,x,half,height,rise,mat){return gable(g,x,half,height,rise,mat)}
export function shell(g,kind,space,nodes){
 if(kind===true)kind='home';if(kind===false)kind='office'
 const K=KINDS[kind],isHome=K.like==='home'
 const {block,hot}=space,half=isHome?5.2:5.4,d=3.6,top=3.29
 const mat=m[K.mat],wall=m[K.wall]
 const center=isHome?0:-1.02,dw=isHome?1.69:1.93
 function section(x0,x1,z,y0,y1,finish=mat){
  const w=x1-x0
  if(w<.001)return
  const x=(x1+x0)/2
  box(g,finish,x,(y0+y1)*.5,z,w,y1-y0,.255)
  if(y0===0){
    block(g,x,z,w,.28,y1)
    box(g,wall,x,.286,z,w,.566,.285)
    box(g,m.plinth,x,.113,z,w,.223,.31)
  }
 }
 let left=-half
 for(const [x,w,door] of [[(center-dw*.5-half)/2,1.76,false],[center,dw,true],[(center+dw*.5+half)/2,2.06,false]]){
   section(left,x-w*.5,d,0,top)
   section(x-w*.5,x+w*.5,d,door?2.33:2.223,top)
   if(!door){
     section(x-w*.5,x+w*.5,d,0,.93)
     windowFrame(g,x,d,w,false,(kind==='home'||kind==='school')&&x>0)
   }
   left=x+w*.5
 }
 section(left,half,d,0,top)
 section(-half,half,-d,0,top,m[K.back])
 for(const e of [-1,1]){
   const x=e*half
   if(e==1||!isHome){
    const edge=group(g,x,0,0,e*HP)
    for(const f of [-1,1]){
     box(edge,mat,f*(d+.84)/2,top/2,0,d-.84,top,.26)
     box(edge,wall,f*(d+.84)/2,.26,0,d-.84,.52,.32)
    }
    box(edge,mat,0,.465,0,1.68,.93,.255);box(edge,mat,0,(top+2.23)*.5,0,1.68,top-2.23,.26)
    windowFrame(edge,0,0,1.68)
   }else box(g,m.grey,x,top*.5,0,.26,top,d*2+.16)
   block(g,x,0,.28,d*2+.22,top)
   gable(g,x,d+.065,top-.01,1.26,m.grey)
   for(const f of [-1,1]){
    box(g,wall,x,1.59,f*(d-.13),.37,3.18,.63)
    box(g,m.timber,x*.963,2.93,f*(d-.15),.14,.2,.3)
   }
   box(g,m.timber,center+e*(dw/2+.026),1.27,d,.19,2.54,.41)
   box(g,m.post,center+e*(dw/2+.069),2.15,d+.185,.25,.46,.065)
   sign(g,K.couplet[e<0?0:1],center+e*(dw/2+.15),1.471,d+.89,.182,1.794,{bg:K.bg,ink:K.ink})
   const leaf=group(g,center-e*(dw/2-.042),0,d-.057,0,true)
   leaf.rotation.y=K.open?(isHome?(e>0?1.34:-1.83):(e>0?1.5:-1.71)):0
   doorLeaf(leaf,dw/2-.052,2.3,e)
   const width=dw/2-.052
   const hit=block(leaf,e*width/2,0,width,.116,2.31,0,0,0)
   hit.skipRay=true
   if(kind==='office')nodes.doors.push({mesh:leaf,dir:e,hit})
 }
 box(g,m.timber,center,2.38,d,dw+.42,.19,.42)
 box(g,m.post,center,.045,d,dw+.11,.09,.28)
 box(g,m.stoneCap,center,.007,d+.41,dw+.41,.051,.62)
 if(kind==='school'||kind==='kitchen'){
  const school=kind==='school'
  box(g,m.timber,center,2.643,d+.979,3.4,.58,.116)
  sign(g,school?'白石坳小学':'白石坳大队伙房',center,2.643,d+1.041,3.28,.486,{bg:school?'#e3d7b6':'#d2bf93',ink:school?'#1d1a14':'#7d1208',font:'Song',line:true})
  if(!school){
   // The 1958 canteen lettering is still legible beneath the newer whitewash.
   sign(g,'公共食堂　吃饭不要钱',center+2.95,2.52,d+.153,1.9,.31,{ink:'#a1453266',font:'Song'})
  }
 }else if(!isHome){
  nodes.doorBlock=block(g,center,d,dw,.2,2.31)
  nodes.doorBlock.skipRay=true
  hot(g,'door',center,1.12,d+.07,dw,2.28,.35,2.98)
  const lock=group(g,center,.978,d+.156,0,true);nodes.lock=lock
  box(lock,m.darkIron,0,0,0,.28,.081,.036)
  box(lock,m.brass,0,-.067,.05,.154,.129,.068)
  ring(lock,m.brass,0,.019,.05,.043,.011,0)
  box(g,m.timber,center,2.643,d+.979,3.85,.58,.116)
  sign(g,'白石坳大队部',center,2.643,d+1.041,3.731,.486,{bg:'#d9c9a1',ink:'#8e1109',font:'Song',line:true})
  box(g,m.timber,center-1.42,1.48,d+.153,.337,1.88,.075)
  sign(g,'白石坳大队革命委员会',center-1.42,1.48,d+.197,.304,1.84,{bg:'#e1cf9e',ink:'#231809',font:'Song'})
 }else{
  box(g,m.timber,0,2.698,d+.979,1.91,.466,.15)
  sign(g,'林 家',0,2.695,d+1.058,1.73,.375,{ink:'#ddbf7e'})
  box(g,m.rim,-1.57,1.78,d+.16,.46,.34,.045)
  sign(g,'九号',-1.57,1.78,d+.19,.425,.283,{bg:'#234952',ink:'#ece3c7',font:'Song',line:true})
  hot(g,'home',-1.57,1.78,d+.23,.54,.41,.15,3.2)
 }
 const edge=1.38
 for(const [z,l] of [[-2.19,2.82],[2.14,2.92]]){
   box(g,m[K.inner],edge,1.59,z,.17,3.18,l)
   box(g,m.timber,edge,.12,z,.198,.24,l)
   block(g,edge,z,.2,l,3.37)
 }
 box(g,m.timber,edge,2.63,0,.195,.96,1.65)
 for(const f of [-1,1])box(g,m.post,edge,1.22,f*.744,.22,2.44,.122)
 box(g,m[K.floor],0,-.029,0,half*2,.082,d*2)
 for(let j=-3;j<=3;j++){
  box(g,m.timber,j*1.58,3.035,0,.16,.19,d*2+.7)
 }
 for(const z of [-d-.06,0,d-.1,d+.79])box(g,m.timber,0,2.98,z,2*half+.5,.22,.24)
 for(const x of [-half+.14,half-.14,center-dw*.5-.15,center+dw*.5+.15]){
  box(g,m.post,x,1.51,d+.795,.176,3.025,.175)
  box(g,m.stoneCap,x,.174,d+.795,.32,.34,.32)
  block(g,x,d+.795,.21,.21,2.98)
  for(const f of [-1,1])span(g,m.timber,V(x,2.44,d+.795),V(x+f*.54,2.92,d+.795),.111,.115)
 }
 roof(g,half*2+1.05,9.48,2.998,1.681,true)
}
export function facade(g,w=7,h=2.95,d=5,style=0,detail=false){
 const wall=[m.grey,m.chalk,m.adobe,m.grey2][style%4]
 box(g,wall,0,h*.5,-d*.5,w,h,d)
 box(g,m.plinth,0,.261,-d*.5,w+.061,.52,d+.075)
 for(const s of [-1,1]){
  gable(g,s*w*.5,d*.5,h,1.18,wall)
 }
 const mid=-w*.105
 box(g,m.timber,mid,1.135,.047,1.79,2.27,.17)
 for(const e of [-1,1]){
  const leaf=group(g,mid-e*.8,0,.136)
  doorLeaf(leaf,.789,2.132,e)
  windowFrame(g,e*w*.311+.17,0,1.21,true,style%2===0)
 }
 box(g,m.timber,0,h-.15,.21,w+.28,.22,.24)
 for(const e of [-1,1])box(g,m.post,e*w*.46,(h-.15)/2,.26,.11,h-.15,.13)
 const r=group(g,0,0,-d*.5)
 roof(r,w+.67,d+1.42,h-.11,1.21,detail)
}
export function arch(g,space){
 const {block}=space
 for(const e of [-1,1]){
  box(g,m.grey,e*2.42,1.61,0,.606,3.22,1.08)
  box(g,m.plinth,e*2.42,.306,0,.72,.611,1.21)
  box(g,m.timber,e*2.06,1.63,.478,.157,3.26,.175)
  box(g,m.timber,e*2.06,1.63,-.478,.157,3.26,.175)
  block(g,e*2.40,0,.75,1.18,3.28)
  sign(g,e<0?'抓革命':'促生产',e*2.418,1.88,.55,.42,1.99,{bg:'#ad2d1b',ink:'#201813'})
  box(g,m.timber,e*1.996,1.38,-1.013,.106,2.76,1.86)
  box(g,m.door,e*1.98,1.38,-1.013,.118,2.675,1.73)
  for(let k=0;k<3;k++)box(g,m.post,1.90*e,.26+k*1.11,-1.008,.086,.144,1.794)
  block(g,1.973*e,-1.012,.16,1.86,2.76)
 }
 for(const f of [-1,1]){
  box(g,m.timber,0,3.155,f*.532,5.65,.38,.252)
  box(g,m.timber,0,3.25,f*.676,2.87,.65,.095)
  sign(g,'白石坳',0,3.25,f*.736,2.62,.59,{ink:'#d8bf82',line:true},f===1?0:PI)
 }
 roof(g,6.6,2.63,3.41,.82,true)
}
export function boundary(g,space,x,z,w,h,ang=0,mat=m.grey){
 const p=group(g,x,0,z,ang)
 box(p,mat,0,h/2,0,w,h,.3)
 box(p,m.plinth,0,.19,0,w+.025,.39,.35)
 box(p,m.tile,0,h,0,w+.1,.098,.439)
 box(p,m.roof,0,h+.081,0,w+.12,.081,.47)
 space.block(p,0,0,w,.36,h)
 return p
}

