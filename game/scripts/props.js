import {T,V,m,maps,PI,HP,TAU,rng,seed,group,mesh,box,cyl,ell,lathe,ring,rod,span,card,sign,paint,letters,agePaper,star,prop,paperMat,batch,solid} from './craft.js'

export function table(g,x,z,w,d,space,theta=0,h=.83,top=m.wood){
 const p=group(g,x,0,z,theta)
 const n=Math.max(2,Math.round(d/.223))
 for(let i=0;i<n;i++)
  box(p,top,0,h-.041,((i+.5)/n-.5)*d,w,.082,d/n-.004)
 for(const s of [-1,1]){
  for(const k of [-1,1])box(p,m.timber,s*(w/2-.12),(h-.076)/2,k*(d/2-.102),.098,h-.076,.094)
  box(p,m.nut,0,h-.143,s*(d/2-.098),w-.143,.122,.064)
  box(p,m.post,s*(w/2-.12),.237,0,.068,.075,d-.075)
 }
 box(p,m.timber,0,.215,0,w-.17,.079,.072)
 space.block(p,0,0,w-.048,d-.041,h,0,0,.59)
 return p
}
export function bench(g,x,z,l,space,theta=0,stain=m.wood){
 const p=group(g,x,0,z,theta)
 box(p,stain,0,.442,0,l,.076,.257)
 box(p,m.timber,0,.357,0,l-.17,.095,.08)
 for(const e of [-1,1]){
  for(const f of [-1,1])box(p,m.post,e*(l/2-.146),.215,.104*f,.068,.427,.065,0,-f*.19,e*.07)
  box(p,m.timber,e*(l/2-.154),.156,0,.066,.06,.272)
 }
 space.block(p,0,0,l-.04,.25,.46)
 return p
}
export function bowl(g,x,y,z,fill=false,s=1){
 const p=group(g,x,y,z)
 p.scale.setScalar(s)
 lathe(p,m.enamel,0,0,0,[[0,.009],[.035,0],[.044,0],[.045,.014],[.07,.035],[.088,.072],[.093,.099],[.089,.1],[.082,.076],[.055,.037],[0,.024]],24)
 ring(p,m.rim,0,.098,0,.092,.0037)
 ring(p,m.rim,0,.083,0,.089,.0016)
 if(fill){
  ell(p,m.cream,0,.087,0,.084,.028,.084)
  for(let j=0;j<13;j++)ell(p,0xe6d8b0,rng(-.061,.061),rng(.099,.11),rng(-.047,.047),.008,.005,.005,5)
 }
 return p
}
export function meal(g,x,y,z,theta,full=true){
 const p=group(g,x,y,z,theta)
 bowl(p,0,0,0,full,rng(.9,1.08))
 for(const e of [-1,1])rod(p,m.nut,V(-.146+e*.008,.008,-.143),V(.144+e*.006,.008,-.122),.005,.0035)
 return p
}
export function mug(g,x,y,z,type=0,theta=0,scale=1){
 const p=group(g,x,y,z,theta)
 p.scale.setScalar(scale)
 cyl(p,m.enamel,0,.071,0,.063,.06,.132,28)
 cyl(p,m.ink,0,.137,0,.059,.057,.001,28)
 ring(p,type===1?m.red:m.rim,0,.14,0,.0635,.0045)
 ring(p,m.enamel,.065,.076,0,.037,.008,0)
 if(type===1){
   // Thin cotton thread wrapped around Mother's old, heat-conducting handle.
   for(let j=0;j<13;j++){
     const a=(j-6)*.105
     const loop=ring(p,j%3===0?0xad9066:0xd1b48b,.065+.037*Math.cos(a),.076+.037*Math.sin(a),0,.0086,.00197)
     loop.rotation.z=a
   }
   rod(p,0xb19a70,V(.096,.056,.004),V(.101,.043,.001),.0017,.0012,5)
 }
 if(type===2){
   ell(p,0x674127,-.015,.139,.062,.0074,.0064,.0053,8)
   ell(p,0xd4be98,-.020,.141,.061,.0067,.0051,.005,9)
   ell(p,0x553925,-.011,.136,.063,.0031,.0036,.0028,8)
 }
 ring(p,m.rim,0,.009,0,.059,.002)
 if(type!==2){
   const tex=paint(256,220,(c,w,h)=>{
    if(type===0){
     c.fillStyle='#13364c'
     for(let i=0;i<2;i++){
      c.save();c.translate(86+i*94,72+i*67);c.rotate(-.55)
      c.beginPath();c.moveTo(-60,15);c.quadraticCurveTo(-26,-16,5,-5);c.quadraticCurveTo(52,-60,61,-51);c.quadraticCurveTo(27,-24,22,7);c.lineTo(4,19);c.lineTo(-14,50);c.lineTo(-5,18);c.closePath();c.fill();c.restore()
     }
    }else{
     c.strokeStyle='#412013';c.lineWidth=7;c.beginPath();c.moveTo(11,209);c.lineTo(123,89);c.lineTo(227,67);c.stroke()
     for(let i=0;i<6;i++){
      c.fillStyle='#bc1914'
      const x=40+i*30,y=155-i*23+rng(-42,32)
      for(let k=0;k<5;k++){c.beginPath();c.arc(x+Math.cos(k*1.257)*14,y+Math.sin(k*1.257)*14,10,0,TAU);c.fill()}
     }
    }
   })
   card(p,paperMat(tex),0,.079,.0631,.077,.067)
 }else{
   ring(p,m.rim,0,.027,0,.061,.003)
 }
 return p
}
export function banquet(g,x,z,l,space,angle=0,main=false){
 const p=table(g,x,z,l,.974,space,angle,.84,m.light)
 for(const f of [-1,1]){
  for(let i=0;i<4;i++){
   if(f===1&&i===1)continue
   meal(p,l*((i+.5)/4-.5)+rng(-.065,.065),.841,f*.31+rng(-.04,.04),rng(-.23,.23)+(f<0?PI:0),i%2===0)
  }
  bench(p,0,.844*f,l*.94,space,rng(-.075,.06))
 }
 for(let k=-1;k<2;k++){
  const u=group(p,k*l*.271,.841,0,rng(0,PI))
  bowl(u,0,0,0,false,1.45)
  const colors=[0x67502b,0xaaa25a,0x55552a,0xb9a774,0x947143]
  for(let i=0;i<18;i++){
    const a=rng(0,TAU),r=rng(.01,.091)
    ell(u,colors[(i+2*k+5)%5],Math.sin(a)*r,.121+rng(-.01,.028),Math.cos(a)*r,rng(.014,.038),.019,.032,6).rotation.y=a
  }
 }
 mug(p,-l*.411,.844,.015,1,.57)
 if(main){
   prop(p,'kettle',.49,.842,-.03,.235,.37)
   space.hot(p,'meal',0,.925,0,l,.3,.93,2.35)
 }
 return p
}
export function pages(g,x,y,z,turn=0,n=3,cover=m.book){
 const q=group(g,x,y,z,turn)
 for(let i=0;i<n;i++){
   const b=group(q,rng(-.023,.023),i*.045,rng(-.014,.014),rng(-.07,.07))
   box(b,m.oldPaper,0,.021,0,.173,.036,.234)
   box(b,cover,0,.042,0,.182,.006,.24)
   box(b,cover,-.086,.024,0,.011,.041,.239)
   box(b,m.cream,.016,.046,-.047,.112,.001,.039)
 }
 return q
}
export function folio(g,x,y,z,turn=0,id=0){
 const p=group(g,x,y,z,turn)
 const tex=paint(400,544,(c,w,h)=>{
  c.fillStyle=['#c8ac7c','#ead4a7','#d6c094','#d7c5a0','#e0c589','#bd9e68','#e9dfc4','#c9a874'][id]
  c.fillRect(0,0,w,h)
  c.fillStyle='#891c17'
  c.fillRect(27,79,w-54,3)
  letters(c,['家书','算术簿','收条','成分复查底册','播音交班簿','赴宴花名册','作文','伙房领料账'][id],200,49,40,'#66221a','Song')
  const row=[0,1,3,6,4,2,9,5]
  const r=seed(125)
  for(let i=0;i<12;i++){
   const y=118+i*28
   c.fillStyle='#92694f';c.fillRect(26,y+16,348,1)
   for(let j=0;j<row[id];j++){c.fillRect(26+j*348/row[id],y-12,1,28)}
   c.fillStyle='#523821'
   for(let j=0;j<17;j++)if(r()>.35)c.fillRect(34+j*19,y+r(-6,6),r(6,17),r(3,9))
  }
  c.strokeStyle='#9d1b13';c.lineWidth=5;c.beginPath();c.arc(287,421,53,0,TAU);c.stroke();star(c,287,421,29,'#9a291b')
  agePaper(c,w,h)
 })
 box(p,m.book,0,.017,0,.306,.038,.399)
 box(p,m.oldPaper,.008,.037,.006,.299,.026,.382)
 card(p,paperMat(tex),.009,.051,.005,.296,.38,0,-HP)
 return p
}
export const lampSpots=[]
export function lamp(g,x,y,z,spot=0){
 const q=prop(g,'lamp',x,y,z,.45,.4)
 if(spot){q.updateWorldMatrix(true,false);lampSpots.push([...V(0,.3,0).applyMatrix4(q.matrixWorld).toArray(),spot])}
 const light=new T.SpriteMaterial({map:paint(96,96,(c,w,h)=>{
  const t=c.createRadialGradient(48,48,0,48,48,48)
  t.addColorStop(0,'rgba(255,166,67,.88)');t.addColorStop(.16,'rgba(255,142,41,.22)');t.addColorStop(.49,'rgba(255,76,11,.091)');t.addColorStop(1,'rgba(255,98,13,0)');c.fillStyle=t;c.fillRect(0,0,w,h)
 }),transparent:true,blending:T.AdditiveBlending,depthWrite:false})
 const glow=new T.Sprite(light);glow.scale.setScalar(.78);glow.position.y=.227;q.add(glow)
 return q
}
export function caseBox(g,x,z,space,nodes){
 const u=group(g,x,0,z)
 box(u,m.door,0,.33,0,1.29,.563,.679)
 for(const s of [-1,1]){
  box(u,m.timber,0,.338,.341*s,1.31,.53,.037)
  for(const e of [-1,1])box(u,m.brass,s*.553,.353,e*.374,.045,.544,.022)
  box(u,m.nut,0,s*.24+.33,.371,1.28,.067,.064)
  box(u,m.post,s*.602,.092,0,.08,.16,.642)
 }
 const lid=group(u,0,.628,-.338,0,true)
 box(lid,m.door,0,.062,.341,1.366,.136,.739)
 for(const e of [-1,1]){
  box(lid,m.brass,e*.553,.135,.348,.047,.018,.717)
  box(lid,m.brass,e*.553,.062,.713,.047,.129,.016)
 }
 box(lid,m.old,0,.003,.718,.203,.197,.031)
 box(lid,m.brass,0,-.079,.745,.18,.092,.055)
 for(let i=0;i<3;i++){
  cyl(lid,m.darkIron,-.05+.05*i,-.079,.778,.017,.017,.038).rotation.z=HP
 }
 box(u,m.empty,0,.613,0,1.17,.011,.583)
 folio(u,0,.614,0,.056,2)
 const key=nodes.key=group(u,0,0,0,0,true)
 ring(key,m.brass,.285,.648,.049,.048,.009)
 box(key,m.brass,.385,.65,.05,.16,.016,.017)
 box(key,m.brass,.458,.65,.075,.03,.016,.048)
 const chalk=group(u,-.376,.621,-.088,.091)
 box(chalk,m.oldPaper,0,0,0,.183,.012,.136)
 for(let i=0;i<9;i++)rod(chalk,i===6?0xc97765:0xeee3cc,V(-.06+i*.014,.013,-.048),V(-.06+i*.014,.013,.042-(i%3)*.007),.006,.005,7)
 for(let i=0;i<3;i++)rod(chalk,0xe8dcc1,V(.02+i*.054,.001,.136+i*.017),V(.063+i*.063,.001,.118+i*.005),.006,.005,7)
 nodes.lid=lid;space.block(u,0,0,1.37,.8,.77)
 space.hot(u,'chest',0,.49,.021,1.43,.79,.862)
}
export function framedPhoto(g,x,y,z,nodes,space){
 const q=group(g,x,y,z)
 const w=1.24,h=.857
 box(q,m.ink,0,0,0,w,h,.045)
 box(q,m.oldPaper,0,0,.025,w-.064,h-.067,.012)
 const mat=paperMat(maps.family0);mat.alphaTest=0
 mat.emissive.set(0x100c08)
 nodes.family=card(q,mat,0,0,.036,w-.19,(w-.19)/1.5)
 for(const f of [-1,1]){
   box(q,m.nut,0,f*(h/2-.031),.039,w,.062,.087)
   box(q,m.nut,f*(w/2-.031),0,.039,.062,h,.087)
   box(q,m.brass,0,f*(h/2-.064),.043,w-.11,.008,.059)
   box(q,m.brass,f*(w/2-.064),0,.043,.008,h-.11,.059)
   rod(q,m.iron,V(0,h*.5+.142,-.014),V(f*w*.436,h*.453,-.014),.004)
 }
 cyl(q,m.black,0,h*.5+.14,0,.014,.014,.041).rotation.x=HP
 space.hot(q,'photo',0,0,.065,1.35,1.02,.17,2.95)
}
export function wireStation(g,x,z,space,nodes){
 const u=group(g,x,0,z)
 table(u,0,0,1.92,.89,space,0,.87,m.board)
 const p=group(u,0,.875,-.036)
 box(p,m.nut,0,.279,0,1.19,.566,.498)
 box(p,m.darkIron,0,.295,.257,1.103,.473,.021)
 box(p,m.iron,.256,.359,.268,.43,.198,.02)
 box(p,m.oldPaper,.256,.359,.279,.372,.167,.019)
 for(let i=0;i<19;i++)box(p,m.ink,.106+i*.017,.389,.293,.003,i%3===0?.043:.023,.011)
 box(p,m.red,.254,.357,.294,.008,.113,.012,0,0,-.25)
 for(let i=0;i<6;i++)box(p,m.empty,-.24,.292+i*.034,.273,.441,.016,.022)
 nodes.bulbs=[]
 for(let i=0;i<4;i++){
   const xx=-.412+i*.275
   const b=ell(p,new T.MeshStandardMaterial({color:0x892910,emissive:0x150500}),xx,.534,.26,.026,.025,.021)
   b.userData.noMerge=true;nodes.bulbs.push(b)
   cyl(p,m.black,xx,.133,.302,.054,.055,.075).rotation.x=HP
   box(p,m.brass,xx,.147,.345,.01,.034,.014,0,0,.4+i*.71)
 }
 const arm=group(u,-.73,.885,.19)
 cyl(arm,m.iron,0,.036,0,.106,.122,.072)
 rod(arm,m.darkIron,V(0,.06,0),V(.02,.386,.1),.019)
 box(arm,m.iron,.02,.486,.096,.126,.214,.098)
 for(let i=0;i<9;i++)box(arm,m.old,.02,.409+i*.019,.147,.124,.008,.011)
 sign(p,'广播站',0,.293,.287,.162,.064,{bg:'#90301a',ink:'#f5ddae',font:'Song'})
 space.hot(u,'radio',-.05,1.238,0,1.71,.86,.904,2.78)
}

