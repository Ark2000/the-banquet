import {T,V,m,PI,HP,TAU,seed,group,mesh,box,cyl,ell,lathe,ring,rod,span,cable,card,sign,paint,letters,agePaper,prop,paperMat,handSign,batch,solid} from './craft.js'
import {shell,roof,boundary,windowFrame,doorLeaf,gableWall} from './houses.js'
import {table,bench,bowl,meal,mug,pages,folio,lamp} from './props.js'
import {side,bookShelf,paperNotice} from './interior.js'
import {horn,banner,flag} from './village.js'
import {makeTree,makeBanana,grove} from './green.js'

// The northern half of Baishi’ao: a second forecourt behind the slogan wall, the
// village school (west), the brigade kitchen (east) and the Wei ancestral hall.
export const PLAN={
 school:[-10.75,-15.6],kitchen:[10.75,-15.6],hall:[0,-30.6],
 rooms:[[-10.75,1,3.6,5.2],[10.75,-.7,3.6,5.4],[-10.75,-15.6,3.6,5.2],[10.75,-15.6,3.6,5.4],[0,-30.6,6.4,4.7]]
}
const r=seed(3307)
function glowSprite(q,x,y,z,s=.8,rgb='255,120,40'){
 const mat=new T.SpriteMaterial({map:paint(96,96,(c,w,h)=>{
  const t=c.createRadialGradient(48,48,0,48,48,48)
  t.addColorStop(0,'rgba('+rgb+',.85)');t.addColorStop(.2,'rgba('+rgb+',.24)');t.addColorStop(.55,'rgba('+rgb+',.07)');t.addColorStop(1,'rgba('+rgb+',0)')
  c.fillStyle=t;c.fillRect(0,0,w,h)
 }),transparent:true,blending:T.AdditiveBlending,depthWrite:false})
 const s1=new T.Sprite(mat);s1.scale.setScalar(s);s1.position.set(x,y,z);q.add(s1);return s1
}
export function chalkText(lines,seedValue=7){
 return paint(1024,420,(c,w,h)=>{
  const q=seed(seedValue)
  c.fillStyle='#22302a';c.fillRect(0,0,w,h)
  for(let i=0;i<70;i++){
   c.fillStyle='rgba(215,225,210,'+q(.012,.05)+')'
   c.beginPath();c.ellipse(q(0,w),q(0,h),q(30,170),q(8,46),q(0,3),0,TAU);c.fill()
  }
  for(const [text,size,y,x,width,font,color] of lines)letters(c,text,x??w/2,y,size,color||'#e6e8dd',font||'Ink',width||0)
  const img=c.getImageData(0,0,w,h),d=img.data
  for(let i=0;i<d.length;i+=4){if(d[i]>120&&q()<.16){d[i]*=.55;d[i+1]*=.55;d[i+2]*=.55}}
  c.putImageData(img,0,0)
 })
}
function tagBoard(){
 return paint(768,640,(c,w,h)=>{
  c.fillStyle='#5a3c24';c.fillRect(0,0,w,h)
  c.fillStyle='#3b2516';c.fillRect(0,0,w,70)
  letters(c,'伙 食 牌',w/2,38,38,'#e9d5a2','Song')
  for(let i=0;i<48;i++){
   const col=i%8,row=Math.floor(i/8),x=30+col*90,y=96+row*90
   c.fillStyle='#1b120b';c.beginPath();c.arc(x+38,y-8,5,0,TAU);c.fill()
   const last=i===47
   c.fillStyle=last?'#ece3c8':'#b3261a';c.fillRect(x+9,y,58,72)
   letters(c,String(i+1),x+38,y+20,22,last?'#2a1a10':'#f1d99f','Song')
   letters(c,last?'林秋生':'已领',x+38,y+52,last?15:18,last?'#2a1a10':'#f1d99f','Song',last?50:40)
  }
  agePaper(c,w,h,.9)
 })
}
function gate(root,space,nodes){
 // A plank gate in the gap between the slogan wall and the office garden wall.
 const g=group(root,6.07,0,-7.113)
 for(const e of [-1,1]){
  box(g,m.grey,e*.86,1.2,0,.26,2.4,.42)
  box(g,m.plinth,e*.86,.2,0,.3,.4,.46)
 }
 box(g,m.timber,0,2.32,0,2.04,.17,.34)
 roof(g,2.1,1.0,2.38,.32,true)
 sign(g,'闲人免进',-.86,1.5,.22,.2,.86,{bg:'#e6d9b8',ink:'#7a160c',font:'Song'})
 nodes.gateBlock=space.block(g,0,0,1.56,.2,2.3,0,0,0);nodes.gateBlock.skipRay=true
 for(const e of [-1,1]){
  const leaf=group(g,-e*.74,0,0,0,true)
  doorLeaf(leaf,.735,2.04,e)
  const hit=space.block(leaf,e*.37,0,.735,.11,2.05,0,0,0);hit.skipRay=true
  nodes.doors.push({mesh:leaf,dir:e,hit,when:s=>s.radio})
 }
 const chain=group(g,0,1.08,.12,0,true);nodes.chain=chain
 for(let i=0;i<9;i++){const k=ring(chain,m.darkIron,-.24+i*.06,Math.sin(i*.38)*.03-.03,0,.026,.006,i%2?0:HP);k.rotation.y=i%2?HP:0}
 box(chain,m.darkIron,.02,-.13,.02,.12,.15,.05);ring(chain,m.darkIron,.02,-.04,.02,.04,.009,0)
 nodes.gateHot=space.hot(g,'gate',0,1.1,.05,1.5,2,.3,2.7)
 batch(g)
}
function school(g,space,nodes){
 const {hot,block}=space
 // Chalkboard on the solid south end wall.
 const q=group(g,-5.03,0,-.25,HP)
 box(q,m.timber,0,1.58,0,3.1,1.34,.06)
 box(q,0x1f2b25,0,1.58,.034,2.96,1.2,.02)
 nodes.boardTexts=[
  chalkText([['七月十七日',46,78,780,0,'Song','#dfe3d6'],['作　文',92,150,390],['题目　我的家庭',70,262,470],['要求　揭发　批判　划清界限',46,356,500,0,'Song']],11),
  chalkText([['林 秋 生 老 师',96,140,512,640],['请　入　席',112,300,512,520,'Ink','#f1ece0']],23)
 ]
 const bm=paperMat(nodes.boardTexts[0]);bm.alphaTest=0
 nodes.chalkboard=card(q,bm,0,1.58,.047,2.9,1.14)
 box(q,m.timber,0,.955,.07,2.98,.045,.12)
 for(let i=0;i<4;i++)rod(q,i===2?0xc77762:0xece5d2,V(-1.1+i*.13,.985,.08),V(-1.03+i*.13,.985,.1),.009,.008,6)
 box(q,m.linen,.95,.99,.08,.17,.05,.09)
 hot(q,'blackboard',0,1.58,.08,2.96,1.25,.16,4.2)
 box(q,m.nut,0,2.6,.01,.44,.56,.03)
 card(q,m.print1,0,2.6,.03,.38,.5)
 sign(q,'好好学习',-.98,2.5,.03,1.05,.2,{bg:'#a92513',ink:'#f2d58d',font:'Song'})
 sign(q,'天天向上',.98,2.5,.03,1.05,.2,{bg:'#a92513',ink:'#f2d58d',font:'Song'})
 // Teacher’s desk with the compositions.
 const desk=table(g,-3.9,-.3,.8,1.5,space,0,.82,m.wood)
 pages(desk,.04,.82,.36,.12,6,m.oldPaper)
 folio(desk,.02,.82,-.32,.2,6)
 hot(desk,'doc6',.02,.92,-.32,.5,.25,.52,2.6)
 cyl(desk,0x7a1209,-.24,.86,.12,.025,.03,.075,10)
 cyl(desk,m.empty,-.24,.9,.12,.012,.012,.006,8)
 box(desk,m.nut,.27,.829,-.02,.03,.012,.44)
 prop(g,'stool2',-4.55,.01,-.32,.45,.3);block(g,-4.55,-.32,.4,.4,.45)
 // Nine double desks facing the board.
 const xs=[-2.55,-1.35,-.15],zs=[-2.35,-.6,1.15]
 let n=0
 for(const x of xs)for(const z of zs){
  const t=table(g,x,z,.44,1.06,space,0,.64,m.wood)
  bench(g,x+.47,z,1.0,space,HP+r(-.03,.03))
  if(n%3!==1)pages(t,r(-.05,.05),.64,r(-.28,.28),r(-.4,.4),1,[m.book,0x2d4a61,0x8a6b34][n%3])
  if(n===5){
   // Xiaoman’s seat: front row, by the windows.
   box(t,0x234a66,.02,.66,-.18,.075,.035,.24)
   box(t,0xd9c6a2,.02,.684,-.18,.068,.004,.23)
   rod(t,0x46883b,V(-.06,.648,.15),V(.04,.648,.31),.005,.004,6)
   hot(t,'desk',0,.75,0,.6,.4,1.1,2.4)
  }
  n++
 }
 // One bench has been knocked over.
 const fallen=group(g,.85,0,-2.0,.55);fallen.rotation.z=1.45;fallen.position.y=.14
 box(fallen,m.wood,0,.25,0,.95,.06,.24)
 // The tip-off box, stuffed full.
 const tip=group(g,-.95,0,-3.42)
 box(tip,m.board,0,1.32,.08,.52,.42,.24)
 box(tip,m.empty,0,1.48,.205,.3,.022,.02)
 for(let i=0;i<7;i++)box(tip,m.oldPaper,-.12+i*.04,1.5+r(0,.03),.2,.032,.05+r(0,.04),.004,r(-.3,.3),0,r(-.4,.4))
 sign(tip,'检举箱',0,1.25,.205,.4,.13,{bg:'#e5d8b5',ink:'#8a140b',font:'Song'})
 for(let i=0;i<5;i++)box(g,m.oldPaper,-.95+r(-.4,.5),.005,-3.0+r(-.2,.35),.06,.002,.09,r(0,3))
 hot(tip,'tipbox',0,1.32,.1,.62,.5,.36,2.3)
 card(g,m.print0,-2.9,1.78,-3.455,.78,1.12,0,0,.02)
 sign(g,'红小兵值日表',1.0,1.82,3.445,.82,.17,{bg:'#e1d3ae',ink:'#8d1a0e',font:'Song'},PI)
 const roster=paint(256,320,(c,w,h)=>{
  c.fillStyle='#e7dcbc';c.fillRect(0,0,w,h);c.fillStyle='#8a6a48'
  for(let i=0;i<8;i++){c.fillRect(14,20+i*36,w-28,1.5)}
  const names=['韦小红','秦　军','罗建国','方　明','林小满','罗卫东','秦小芳']
  names.forEach((n,i)=>{letters(c,n,80,38+i*36,20,'#2a2018','Song',80);letters(c,i===4?'空':'到',196,38+i*36,22,i===4?'#a0160c':'#2a2018','Song')})
  agePaper(c,w,h)
 })
 card(g,paperMat(roster),1.0,1.38,3.445,.5,.62,PI)
 // Teacher’s room behind the partition.
 const t2=table(g,3.6,2.62,1.6,.72,space,PI,.8)
 pages(t2,-.42,.8,-.06,.05,3,m.nut)
 lamp(t2,.5,.8,.12,.8)
 bookShelf(g,4.95,-2.25,-HP,1.6,space)
 for(let i=0;i<5;i++){
  const b=group(g,2.55,.03+i*.115,-2.75,r(-.1,.1))
  box(b,m.wood,0,.04,0,1.2,.07,.26)
 }
 block(g,2.55,-2.75,1.25,.3,.6)
 prop(g,'basket',4.35,.01,-3.05,.26)
 paperNotice(g,4.58,1.7,3.43,PI)
 for(const [x,z] of [[-1.9,0],[3.2,0]]){
  rod(g,m.ink,V(x,3.34,z),V(x,2.38,z),.011)
  cyl(g,m.iron,x,2.38,z,.063,.18,.122)
  ell(g,m.cream,x,2.29,z,.045,.065,.045)
 }
 // An iron bar on the porch served as the school bell.
 const bell=group(g,-2.65,0,4.32)
 rod(bell,m.ink,V(0,2.94,0),V(0,2.33,0),.006)
 box(bell,m.darkIron,0,2.05,0,.06,.55,.05)
 rod(bell,m.ink,V(.14,2.6,0),V(.14,2.2,0),.004)
 rod(bell,m.darkIron,V(.14,2.2,0),V(.14,1.78,0),.012)
 hot(bell,'bell',0,2.0,0,.4,.8,.3,2.8)
}
function kitchen(g,space,nodes){
 const {hot,block}=space
 // A brick range with two cauldrons along the back wall.
 const st=group(g,-2.25,0,-2.86)
 box(st,m.grey,0,.4,0,4.0,.8,1.22)
 box(st,m.chalk,0,.83,0,4.06,.07,1.27)
 box(st,m.plinth,0,.05,0,4.08,.1,1.3)
 block(st,0,0,4.08,1.3,.88)
 const ember=new T.MeshStandardMaterial({color:0x220600,emissive:0xff4b10,emissiveIntensity:1.6,roughness:1})
 for(const x of [-1.15,.65]){
  lathe(st,m.darkIron,x,.86,0,[[0,-.36],[.18,-.35],[.33,-.28],[.44,-.15],[.5,-.02],[.53,.04],[.5,.04],[.47,-.02],[.41,-.13],[.31,-.25],[.17,-.32],[0,-.33]],30)
  ring(st,m.iron,x,.875,0,.52,.02,HP,0,32)
  box(st,m.empty,x,.3,.615,.42,.3,.02)
  const e1=ell(st,ember,x,.2,.56,.17,.06,.07,8);e1.userData.noMerge=true
  glowSprite(st,x,.28,.7,.62)
 }
 // A wooden lid on one, steamer stack on the other.
 cyl(st,m.wood,-1.15,.9,0,.52,.53,.05,28)
 box(st,m.timber,-1.15,.96,0,.5,.06,.07)
 for(let i=0;i<4;i++){cyl(st,m.reed,.65,.95+i*.15,0,.42,.43,.14,24);ring(st,m.post,.65,1.02+i*.15,0,.425,.012,HP,0,24)}
 cyl(st,m.reed,.65,1.56,0,.44,.44,.03,24)
 nodes.steam=group(st,.65,1.6,0,0,true)
 glowSprite(nodes.steam,0,.35,0,1.1,'225,222,210').material.blending=T.NormalBlending
 glowSprite(nodes.steam,.1,.8,.05,1.5,'225,222,210').material.blending=T.NormalBlending
 hot(st,'wok',-.25,1.0,0,3.6,.5,1.2,2.6)
 hot(st,'stove',0,.3,.66,3.2,.5,.12,2.4)
 box(g,m.grey,-.1,2.6,-3.28,.56,3.8,.52)
 box(g,m.grey,-.1,4.3,-3.28,.5,1.4,.46)
 box(g,m.tile,-.1,5.04,-3.28,.62,.08,.58)
 block(g,-.1,-3.28,.6,.56,3.5)
 // Firewood.
 for(let i=0;i<14;i++){
  const row=Math.floor(i/5),k=i%5
  const l=cyl(g,m.bark,.75+k*.13-row*.06,.07+row*.12,-2.95+r(-.04,.04),.06,.065,.95,8);l.rotation.x=HP;l.rotation.z=r(-.06,.06)
 }
 block(g,1.0,-2.95,.75,1.0,.45)
 // Water jars.
 for(const z of [-2.95,2.55]){side(g,space,'pot',-4.85,z,.8,.8,.82,r(0,3))}
 // Butcher’s table, cleared. 48 bowls stacked in four piles.
 const t=table(g,-2.35,.75,2.6,.95,space,0,.84,m.light)
 cyl(t,m.nut,-.75,.95,0,.33,.35,.22,20)
 ring(t,m.timber,-.75,1.0,0,.34,.012,HP,0,20)
 for(let k=0;k<4;k++)for(let i=0;i<12;i++)bowl(t,.25+k*.24,.84+i*.031,-.18+(k%2)*.3,false,.95)
 rod(t,m.wood,V(-.2,.86,.3),V(.25,.86,.34),.018)
 ell(t,m.wood,-.24,.86,.3,.07,.025,.06)
 hot(t,'block',-.75,1.0,0,.8,.4,.8,2.4)
 // Meal tags hung on the north end wall.
 const tg=group(g,-5.24,0,-2.15,HP)
 box(tg,m.timber,0,1.66,0,1.18,1.0,.04)
 const tm=paperMat(tagBoard());tm.alphaTest=0
 card(tg,tm,0,1.66,.025,1.1,.92)
 hot(tg,'tags',0,1.66,.05,1.2,1.05,.15,2.9)
 // Storeroom: rice sacks, crates, the ledger.
 for(let i=0;i<6;i++){
  const x=3.6+(i%3)*.55,z=-2.95+Math.floor(i/3)*.62
  const s=ell(g,m.linen,x,.3,z,.3,.32,.27,12);s.rotation.y=r(0,2)
  ell(g,m.linen,x,.62,z,.12,.06,.12,8)
 }
 block(g,4.15,-2.65,1.7,1.3,.7)
 side(g,space,'crate',4.85,-.9,.94,.56,.42,.1)
 prop(g,'basket2',4.8,.43,-.95,.25,.4)
 const ledgerDesk=table(g,3.35,2.62,1.3,.66,space,PI,.8)
 folio(ledgerDesk,.12,.8,-.02,-.1,7)
 hot(ledgerDesk,'doc7',.12,.9,-.02,.5,.26,.5,2.6)
 lamp(ledgerDesk,-.42,.8,.12,.8)
 // Abacus.
 const ab=group(ledgerDesk,.5,.8,.15,.2)
 box(ab,m.nut,0,.012,0,.32,.024,.15)
 for(let i=0;i<9;i++){rod(ab,m.ink,V(-.13+i*.032,.03,-.06),V(-.13+i*.032,.03,.06),.002);for(let k=0;k<4;k++)ell(ab,m.ink,-.13+i*.032,.033,-.05+k*.018+(k?0.02:0),.011,.009,.008,6)}
 // A steelyard hangs by the door to the storeroom.
 rod(g,m.timber,V(1.22,1.85,-2.6),V(1.22,1.85,-1.65),.014)
 rod(g,m.darkIron,V(1.22,1.85,-2.4),V(1.22,1.55,-2.4),.003)
 ell(g,m.darkIron,1.22,1.51,-2.4,.04,.05,.04)
 rod(g,m.ink,V(1.22,1.85,-2.0),V(1.22,2.6,-2.0),.003)
 for(const [x,z] of [[-2.3,.6],[3.2,0]]){
  rod(g,m.ink,V(x,3.34,z),V(x,2.38,z),.011)
  cyl(g,m.iron,x,2.38,z,.063,.18,.122)
  ell(g,m.cream,x,2.29,z,.045,.065,.045)
 }
 // Peppers and garlic drying on the porch.
 for(let j=0;j<3;j++){
  const x=-3.9+j*.32
  rod(g,m.reed,V(x,2.9,4.25),V(x,2.0,4.25),.006)
  for(let i=0;i<12;i++)ell(g,j===1?0xe3d6c0:0xa5180c,x+r(-.04,.04),2.05+i*.07,4.25+r(-.04,.04),.03,.05,.03,6)
 }
 lampSpotFire(g)
}
function lampSpotFire(g){
 g.updateWorldMatrix(true,false)
 for(const x of [-3.4,-1.6]){
  const p=V(x,.35,-2.1).applyMatrix4(g.matrixWorld)
  fires.push([p.x,p.y,p.z,1.7])
 }
}
export const fires=[]
function hall(root,space,nodes){
 const {block,hot}=space
 const g=group(root,0,0,-30.6)
 const H=4.45
 box(g,m.floor,0,-.02,0,12.8,.08,9.4)
 box(g,m.stoneCap,0,.03,5.5,13.4,.1,1.75)
 box(g,m.grey,0,H/2,-4.7,13.06,H,.3);block(g,0,-4.7,13.06,.34,H)
 for(const e of [-1,1]){
  box(g,m.grey,e*6.4,H/2,0,.3,H,9.7);block(g,e*6.4,0,.34,9.7,H)
  gableWall(g,e*6.53,4.85,H-.05,1.62,m.grey)
  box(g,m.plinth,e*6.4,.2,0,.36,.4,9.76)
 }
 box(g,m.plinth,0,.2,-4.7,13.1,.4,.36)
 // Front wall, whitewashed above a brick dado.
 const sec=(x0,x1,y0,y1)=>{
  const w=x1-x0,x=(x0+x1)/2
  box(g,m.chalk,x,(y0+y1)/2,4.7,w,y1-y0,.26)
  if(y0===0){block(g,x,4.7,w,.3,y1);box(g,m.grey,x,.4,4.7,w,.8,.29);box(g,m.plinth,x,.12,4.7,w,.24,.32)}
 }
 for(const e of [-1,1]){
  const a=e<0?[-6.55,-4.55,-3.15,-1.3]:[1.3,3.15,4.55,6.55]
  sec(e<0?a[0]:a[2],e<0?a[1]:a[3],0,H)
  sec(e<0?a[2]:a[0],e<0?a[3]:a[1],0,H)
  sec(e*3.85-.7,e*3.85+.7,0,.88);sec(e*3.85-.7,e*3.85+.7,2.28,H)
  windowFrame(g,e*3.85,4.7,1.4,false)
  box(g,m.timber,e*1.38,1.66,4.7,.17,3.32,.44)
 }
 sec(-1.3,1.3,3.25,H)
 box(g,m.timber,0,3.33,4.7,2.92,.2,.44)
 box(g,m.stoneCap,0,.06,4.7,2.7,.12,.52)
 nodes.hallBlock=block(g,0,4.7,2.6,.24,3.2);nodes.hallBlock.skipRay=true
 for(const e of [-1,1]){
  const leaf=group(g,-e*1.29,0,4.62,0,true)
  doorLeaf(leaf,1.275,3.18,e,m.redwood)
  sign(leaf,'忠',e*.64,1.92,.1,.46,.46,{bg:'#c02a16',ink:'#1c110a'})
  const hit=block(leaf,e*.64,0,1.275,.12,3.2,0,0,0);hit.skipRay=true
  nodes.doors.push({mesh:leaf,dir:e,hit,when:s=>s.stage===3,angle:1.5})
 }
 nodes.hallHot=hot(g,'hallDoor',0,1.6,4.85,2.5,3,.3,3.3)
 // Plaque with a strip of paper pasted over the clan name.
 const pl=group(g,0,3.78,4.9)
 box(pl,m.ink,0,0,0,2.6,.62,.1)
 sign(pl,'韦氏宗祠',0,0,.056,2.32,.5,{ink:'#c7a04b',font:'Song'})
 card(pl,paperMat(handSign('破四旧',{w:900,h:250,bg:'#e8e0cb',ink:'#191410',font:'Ink'})),.38,-.03,.112,1.34,.37,0,0,.13)
 hot(pl,'plaque',0,0,.1,2.8,.8,.3,5.2)
 // Porch.
 for(const x of [-4.9,-1.75,1.75,4.9]){
  cyl(g,m.post,x,1.92,5.75,.16,.18,3.84,16)
  cyl(g,m.stoneCap,x,.13,5.75,.25,.27,.26,12)
  block(g,x,5.75,.38,.38,4.0)
 }
 sign(g,'破旧立新',-1.75,2.05,5.94,.25,1.5,{bg:'#b32914',ink:'#1d120b'})
 sign(g,'移风易俗',1.75,2.05,5.94,.25,1.5,{bg:'#b32914',ink:'#1d120b'})
 box(g,m.timber,0,3.76,5.75,13.2,.22,.24)
 for(const x of [-4.9,-1.75,1.75,4.9])box(g,m.timber,x,3.8,5.22,.16,.16,1.2)
 roof(g,13.8,13,3.83,2.25,true)
 // Inside: columns, beams, the shrouded altar, six square tables (culled behind opaque walls from south).
 const hi=group(g,0,0,0,0,true)
 nodes.interiors?.push({id:'hall',group:hi})
 for(const x of [-4.4,4.4])for(const z of [-1.9,1.9]){
  cyl(hi,m.post,x,2.25,z,.15,.17,4.5,14);cyl(hi,m.stoneCap,x,.1,z,.24,.26,.2,12);block(hi,x,z,.34,.34,4.5)
 }
 for(const z of [-3.3,-1.1,1.1,3.3])box(hi,m.timber,0,4.4,z,12.6,.26,.24)
 for(const x of [-4.4,0,4.4])box(hi,m.timber,x,4.55,0,.22,.3,9.4)
 const altar=table(hi,0,-4.05,4.4,.66,space,0,1.02,m.redwood)
 box(hi,m.redwood,0,1.55,-4.38,3.2,1.0,.4)
 for(let i=0;i<9;i++)box(hi,m.ink,-1.3+i*.325,1.2,-4.17,.18,.28+(i%2)*.05,.05)
 const cloth=new T.PlaneGeometry(3.4,.86,24,6),cp=cloth.attributes.position
 for(let i=0;i<cp.count;i++)cp.setZ(i,.025*Math.sin(cp.getX(i)*9)+.05*Math.max(0,-cp.getY(i)))
 cloth.computeVertexNormals()
 // A plain shroud: the banner cloth waves and frays, this one must stay still.
 mesh(hi,cloth,new T.MeshStandardMaterial({color:0x9c2214,map:m.redCloth.map,roughness:.97,side:T.DoubleSide}),0,1.78,-4.12)
 lamp(altar,-1.7,1.02,.08,.5);lamp(altar,1.7,1.02,.08,.5)
 lathe(altar,m.old,0,1.02,.05,[[0,0],[.09,0],[.11,.04],[.12,.12],[.1,.16],[0,.15]],16)
 for(let i=0;i<5;i++)rod(altar,0x6d2a17,V(-.04+i*.02,1.16,.05),V(-.04+i*.02+r(-.01,.01),1.36,.05),.0035)
 hot(hi,'altar',0,1.6,-4.0,3.6,1.3,.9,3.2)
 box(hi,m.nut,0,3.2,-4.53,1.28,1.74,.05)
 card(hi,m.print1,0,3.2,-4.5,1.15,1.6)
 sign(hi,'忠于毛主席',-1.3,2.95,-4.52,.34,1.82,{bg:'#ab1f10',ink:'#f1d48e',font:'Song'})
 sign(hi,'忠于毛泽东思想',1.3,2.95,-4.52,.34,1.82,{bg:'#ab1f10',ink:'#f1d48e',font:'Song'})
 sign(hi,'三忠于　四无限',0,4.22,-4.52,3.3,.38,{bg:'#a51e10',ink:'#f2d690',font:'Song'})
 // A wired box speaker on the back wall, as in every home.
 const spk=group(hi,4.9,2.9,-4.5)
 box(spk,m.nut,0,0,0,.42,.5,.16)
 cyl(spk,m.linen,0,.03,.085,.15,.15,.01,20).rotation.x=HP
 sign(spk,'广播',0,-.19,.083,.18,.06,{ink:'#2a1a10',font:'Song'})
 rod(hi,m.ink,V(4.9,3.15,-4.52),V(4.9,4.4,-4.52),.004)
 const spots=[[-2.35,2.45],[2.35,2.45],[-2.35,.15],[2.35,.15],[-2.35,-2.15],[2.35,-2.15]]
 spots.forEach(([x,z],k)=>{
  const t=table(hi,x,z,1.05,1.05,space,0,.8,m.light)
  for(let s=0;s<4;s++){
   const a=s*HP,dx=Math.sin(a),dz=Math.cos(a)
   bench(hi,x+dx*.78,z+dz*.78,1.02,space,a+r(-.04,.04))
   for(const o of [-.24,.24]){
    const mine=k===5&&s===2&&o>0
    const px=dx*.33+dz*o,pz=dz*.33-dx*o
    if(mine)continue
    meal(t,px,.8,pz,a+PI+r(-.15,.15),true)
   }
  }
  // Covered tureens. Nobody has lifted the lids.
  const tu=group(t,0,.8,0)
  lathe(tu,m.enamel,0,0,0,[[0,0],[.1,0],[.16,.06],[.17,.13],[.15,.15],[0,.15]],24)
  ring(tu,m.rim,0,.13,0,.168,.004)
  lathe(tu,m.enamel,0,.15,0,[[.16,0],[.12,.05],[.05,.08],[.03,.11],[0,.11]],24)
  if(k===2||k===3)lamp(t,.28,.8,-.3,.26)
 })
 // Seat forty-eight. The place card and the blue-rimmed mug.
 const t48=group(hi,2.35,0,-2.15)
 const mine=group(t48,-.24,.8,-.33,0)
 bowl(mine,0,0,0,false,1)
 for(const e of [-1,1])rod(mine,m.nut,V(-.13+e*.008,.008,.12),V(.13+e*.006,.008,.11),.005,.0035)
 const end=group(t48,0,0,0,0,true);nodes.end=end
 const pc=group(end,-.24,.8,-.12,PI)
 box(pc,m.redwood,0,.088,0,.24,.17,.02)
 sign(pc,'林秋生',0,.09,.012,.22,.11,{ink:'#f4d7a4'})
 sign(pc,'林秋生',0,.09,-.012,.22,.11,{ink:'#f4d7a4'},PI)
 nodes.hallMug=mug(end,-.43,.8,-.27,2,.4,1.26)
 nodes.seatHot=hot(t48,'seat',-.24,.92,-.3,.62,.32,.5,2.5)
 batch(g)
}
function yard(root,space,nodes){
 const g=group(root)
 // Yard walls between the buildings.
 boundary(g,space,-6.99,-8.83,3.0,2.25,HP,m.grey)
 boundary(g,space,6.99,-9.02,2.36,2.25,HP,m.grey)
 boundary(g,space,-6.99,-23.35,5.1,2.4,HP,m.grey)
 boundary(g,space,6.99,-23.45,4.9,2.4,HP,m.grey)
 for(const e of [-1,1])boundary(g,space,e*6.72,-25.92,.66,2.4,0,m.grey)
 // The back of the slogan wall carries an older slogan.
 const back=group(g,-.9,0,-7.3,PI)
 box(back,m.chalk,0,1.42,0,8.6,1.16,.04)
 card(back,paperMat(handSign('斗私批修',{w:2048,h:283,ink:'#9b2617'})),0,1.42,.03,6.2,.86)
 // Second loudspeaker pole by the hall.
 const p=group(g,-5.6,0,-23.0,.4)
 cyl(p,m.post,0,3.574,0,.1,.165,7.147,15)
 box(p,m.timber,0,6.707,0,1.4,.1,.13)
 for(const x of [-.55,.55]){cyl(p,m.darkIron,x,6.85,0,.023,.026,.26);cyl(p,m.enamel,x,6.9,0,.047,.064,.054)}
 for(const f of [-1,1])horn(p,f)
 nodes.northHorn=V(-5.5,5.9,-22.7)
 cable(g,m.ink,V(-5.6,6.94,-23.0),V(2.3,6.94,.98),2.2)
 cable(g,m.ink,V(-5.6,6.94,-23.0),V(-6.4,4.2,-15.6),.9)
 space.block(p,0,0,.4,.4,7.1)
 // Benches set out in rows, facing the hall doors.
 nodes.yardBenches=group(g,0,0,0,0,true)
 for(const z of [-21.8,-20.4,-19.0])for(const x of [-2.3,2.3])bench(nodes.yardBenches,x+r(-.1,.1),z,2.1,space,r(-.04,.04))
 // Stone mill, water vat, firewood under the kitchen eaves.
 const mill=group(g,-4.6,0,-11.4)
 cyl(mill,m.plinth,0,.35,0,.55,.6,.7,18);cyl(mill,m.stone,0,.82,0,.48,.48,.22,18);cyl(mill,m.stone,0,1.02,0,.46,.46,.18,18)
 rod(mill,m.timber,V(.3,1.1,0),V(.62,1.42,0),.03)
 space.block(mill,0,0,1.15,1.15,1)
 prop(g,'pot',-6.2,0,-8.2,.78,.4);space.block(g,-6.2,-8.2,.75,.75,.8)
 for(let i=0;i<10;i++){const l=cyl(g,m.bark,6.15,.08+Math.floor(i/5)*.13,-19.6+(i%5)*.15,.065,.07,1.1,8);l.rotation.x=HP;l.rotation.z=HP}
 space.block(g,6.15,-19.3,1.1,.8,.3)
 // The camphor tree that gives the forecourt its shade.
 makeTree(g,5.4,-22.6,9.2,.6)
 space.block(g,5.4,-22.6,.8,.8,9);space.shadow(g,5.4,-22.6,3.4,2.8,.45)
 for(const [x,z] of [[-6.2,-21.2],[6.3,-10.3],[-6.25,-10.5],[-3.8,-23.9]])prop(g,'fern',x,0,z,r(.4,.7),r(0,TAU))
 for(const [x,z,s] of [[-6.1,-8.2,1.1],[-5.7,-9.6,.8],[-3.2,-7.7,.7],[-6.2,-21.9,1.2],[-6.0,-23.2,.9],[6.3,-21.5,1.0],[6.2,-24.6,1.3],[-6.3,-25.2,.8],[1.6,-7.65,.6]]){
  for(let k=0;k<6;k++){const leaf=card(g,m.leaves,x+r(-.3,.3),s*.4,z+r(-.25,.25),s*r(1,1.4),s*r(.8,1.2),r(0,TAU),r(-.4,.4),r(-.3,.3));leaf.castShadow=true}
  space.shadow(g,x,z,s*1.5,s,.55)
 }
 // Groves and trees around the outside of the north block.
 for(const f of [-1,1]){
  makeBanana(g,f*6.4,-25.0,3.6)
  grove(g,f*9.6,-23.4,7,1.3)
  for(let j=0;j<4;j++)makeTree(g,f*r(15.5,22),-20-j*5.6,r(7,10.5),j)
  makeTree(g,f*r(8.5,11),-38.5,r(8,11),f)
 }
 batch(g)
}
function northRed(root,nodes){
 // Stage dressing: the red spreads north as the evening goes on.
 for(let j=1;j<=3;j++){
  const g=group(root,0,0,0,0,true);g.userData.stage=j-1;nodes.red.push(g)
  if(j===1){
   for(let k=0;k<4;k++)flag(g,-6.2+k*.12,2.6,-11.5-k*2.4,1.3+k*.4,1.1)
  }else if(j===2){
   banner(g,V(-6.1,3.7,-11.2),V(6.1,3.8,-11.4),.6,'千万不要忘记阶级斗争',.5)
   for(let k=0;k<6;k++)flag(g,(k%2?6.15:-6.15),2.5,-12-k*1.9,(k%2?PI:0)+.5,1.2)
  }else{
   banner(g,V(-5.0,3.75,-25.2),V(5.0,3.8,-25.2),.82,'全村赴宴　人人有份',.4)
   banner(g,V(-6.1,3.9,-17.6),V(6.1,3.6,-17.4),.55,'',.6)
   banner(g,V(-6.1,3.5,-13.6),V(6.1,3.9,-13.9),.5,'',.5)
   for(let k=0;k<10;k++)flag(g,(k%2?1:-1)*r(1.8,2.6),1.15,-9-k*1.6,(k%2?PI:0)+r(-.7,.7),r(1.3,2))
  }
  batch(g);g.visible=false
 }
}
export function buildNorth(root,space,nodes){
 gate(root,space,nodes)
 const a=group(root,PLAN.school[0],0,PLAN.school[1],HP),b=group(root,PLAN.kitchen[0],0,PLAN.kitchen[1],-HP)
 const af=group(a,0,0,0,0,true),bf=group(b,0,0,0,0,true)
 nodes.interiors?.push({id:'school',group:af},{id:'kitchen',group:bf})
 shell(a,'school',space,nodes);school(af,space,nodes)
 shell(b,'kitchen',space,nodes);kitchen(bf,space,nodes)
 batch(a);batch(b)
 hall(root,space,nodes)
 yard(root,space,nodes)
 northRed(root,nodes)
}
