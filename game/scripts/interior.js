import {T,V,m,PI,HP,TAU,rng,group,mesh,box,cyl,ell,ring,rod,card,sign,paint,letters,agePaper,star,prop,paperMat,batch,solid} from './craft.js'
import {bedding} from './bedding.js'
import {table,bench,mug,meal,bowl,pages,folio,lamp,caseBox,framedPhoto,wireStation} from './props.js'
export function side(g,space,id,x,z,w,d,h,r=0){
 const obj=prop(g,id,x,.013,z,h,r)
 space.block(g,x,z,w,d,h,r)
 return obj
}
export function bookShelf(g,x,z,a,width,space){
 const p=group(g,x,0,z,a)
 const covers=[0x942717,0x754326,0x543e27,0x473a2c,0xb8a476,0x65311b,0x415353]
 box(p,m.board,0,1.11,-.204,width,2.22,.061)
 for(let e of [-1,1])box(p,m.nut,e*width*.49,1.11,0,.055,2.23,.446)
 for(let j=0;j<6;j++){
   const y=.085+j*.41
   box(p,m.wood,0,y,0,width,.045,.442)
   if(j===5)break
   let left=-width*.46
   while(left<width*.44){
    const h=rng(.234,.34),w=rng(.041,.093),c=covers[Math.floor(rng(0,covers.length))]
    if(rng()>.18){
     const d=rng(.21,.347)
     box(p,c,left+w/2,y+.022+h/2,.18-d/2,w-.004,h,d)
     box(p,m.oldPaper,left+w/2,y+h*.77,.183,w*.73,.072,.008)
     box(p,m.oldPaper,left+w/2,y+.026+h,.18-d/2,w*.8,.009,d*.9)
    }
    left+=w
   }
 }
 space.block(g,x,z,width,.448,2.23,a)
}
export function paperNotice(g,x,y,z,a=0){
 const q=group(g,x,y,z,a)
 const tex=paint(384,556,(c,w,h)=>{
  c.fillStyle='#d4bd8e';c.fillRect(0,0,w,h)
  c.fillStyle='#a31e12';c.fillRect(5,5,374,96);star(c,53,52,30,'#efd399')
  letters(c,'一九六八年',214,55,40,'#edd8ac','Song',229)
  letters(c,'七 月',192,157,45,'#302118','Song')
  letters(c,'18',192,327,232,'#9a1b0c','Song',302)
  c.fillStyle='#ad3021';c.fillRect(23,466,338,3)
  letters(c,'星 期 四',192,505,28,'#482513','Song',193)
  agePaper(c,w,h)
 })
 box(q,m.nut,0,0,0,.453,.61,.018)
 card(q,paperMat(tex),0,0,.013,.418,.594,0,0,-.017)
}
export function home(g,space,nodes){
 const {hot,block,shadow}=space
 const t=table(g,-1.88,.494,2.23,1.093,space,-.079,.836,m.light)
 bench(t,-.06,.96,1.87,space,.064)
 bench(t,.012,-.927,1.52,space,-.129)
 meal(t,-.726,.844,.188,.23)
 meal(t,.709,.844,-.197,PI-.11)
 bowl(t,-.057,.843,-.168,true,1.51)
 prop(t,'basket',-.641,.839,-.246,.105)
 mug(t,.762,.846,.22,1,0,1.2)
 hot(t,'cup1',.768,.985,.223,.365,.301,.378)
 folio(t,-.07,.844,.225,.069,1)
 hot(t,'doc1',-.07,.934,.224,.558,.25,.512,2.58)
 framedPhoto(g,-1.304,1.935,-3.42,nodes,space)
 const c=side(g,space,'console',-1.363,-3.05,2.25,.425,.827,0)
 lamp(g,-2.13,.832,-2.96)
 pages(g,-.777,.84,-3.068,.149,3)
 prop(g,'pot',-.452,.832,-3.047,.178)
 side(g,space,'cabinet',-4.25,-2.847,1.26,.689,2.48,.103)
 side(g,space,'drawer',-4.47,-.42,1.812,.779,.87,HP)
 prop(g,'basket2',-4.411,.87,-.89,.245,.1)
 nodes.myMug=mug(g,-4.22,.877,.001,2,1.12,1.26);nodes.myMug.userData.live=true;hot(g,'cup2',-4.191,1.053,.016,.387,.334,.373)
 side(g,space,'bucket',-4.53,2.427,.425,.391,.543)
 prop(g,'broom',-4.562,.031,2.971,1.496,2.96).rotation.z=.098
 // Spring festival paper and a tear-off calendar, kept next to the window.
 paperNotice(g,-1.744,1.687,3.412,PI)
 hot(g,'calendar',-1.744,1.687,3.403,.485,.654,.084,2.59)
 card(g,m.print2,-5.051,1.863,1.074,.72,1.08,HP,0,.057)
 const bench2=prop(g,'stool2',.362,.011,-2.007,.469,-.13)
 block(g,.362,-2.017,.42,.408,.45)
 prop(g,'case',.58,.018,-2.994,.74,.04,'x');block(g,.58,-3.04,.77,.358,.68)
 sign(g,'勤俭持家',1.282,1.77,-2.02,.343,1.624,{bg:'#b5361c',ink:'#25130b'},-HP)
 caseBox(g,3.037,-2.91,space,nodes)
 const desk=table(g,3.088,2.764,2.16,.771,space,PI,.811)
 pages(desk,-.593,.82,-.089,-.11,5,m.nut)
 mug(desk,.581,.821,.113,0,.138,1.27)
 hot(desk,'cup0',.586,1,.116,.374,.348,.398)
 prop(desk,'basket',.016,.817,-.023,.111)
 side(g,space,'stool',3.33,1.785,.445,.41,.51,.075)
 const bed=group(g,4.36,.019,-1)
 box(bed,m.wood,0,.341,0,1.175,.155,2.123)
 bedding(bed)
 hot(bed,'bed',0,.552,0,1.211,.578,2.11,2.51)
 for(const s of [-1,1])for(const f of [-1,1]){
  box(bed,m.timber,s*.548,.927,f*1.018,.068,1.862,.072)
  box(bed,m.post,s*.554,1.874,0,.057,.058,2.1)
  box(bed,m.post,0,1.858,1.023*f,1.162,.057,.055)
 }
 block(bed,0,0,1.21,2.188,.634)
 sign(g,'好好学习  天天向上',3.073,1.921,-3.461,2.64,.386,{bg:'#d0b282',ink:'#8e1b14'})
 prop(g,'broom',1.832,.013,-2.698,1.587,-.5)
 pages(g,4.621,.011,2.611,.121,5)
 // Ceiling pendants with porcelain fittings.
 for(const [x,z] of [[-1.88,.494],[3.075,.227]]){
   rod(g,m.ink,V(x,3.34,z),V(x,2.314,z),.011)
   cyl(g,m.iron,x,2.314,z,.063,.18,.122)
   ell(g,m.cream,x,2.221,z,.045,.065,.045)
 }
}
export function office(g,space,nodes){
 const {block,hot}=space
 const podium=table(g,-1.37,-2.292,4.087,.945,space,0,.896,m.board)
 box(podium,m.flag,0,.544,.497,4.054,.691,.025)
 sign(podium,'革命委员会',0,.58,.516,2.077,.356,{ink:'#f7d084',font:'Song'})
 pages(podium,-1.61,.913,-.069,.163,4)
 folio(podium,-.376,.903,.131,.05,3)
 hot(podium,'doc3',-.348,1.026,.103,.767,.343,.63,2.736)
 mug(podium,.40,.914,.038,2,.4)
 prop(podium,'kettle',1.492,.912,-.132,.265,-.41)
 const mic=group(podium,.962,.91,.034)
 cyl(mic,m.iron,0,.027,0,.097,.113,.051)
 rod(mic,m.darkIron,V(0,0,0),V(0,.31,-.083),.014)
 ell(mic,m.old,0,.314,-.109,.058,.095,.053)
 for(let i=0;i<6;i++)ring(mic,m.ink,0,.287+.013*i,-.109,.055,.002)
 hot(mic,'mic',0,.251,-.082,.339,.513,.432,2.95)
 for(let j=0;j<3;j++)for(const f of [-1,1]){
  const x=f===1?.321:-3.332
  bench(g,x+rng(-.14,.06),-.595+j*1.139,f===1?1.44:2.31,space,rng(-.055,.054))
 }
 const hall=group(g,-1.314,1.949,-3.4)
 box(hall,m.nut,0,.012,0,1.149,1.585,.082)
 card(hall,m.print1,0,0,.046,1.031,1.453)
 for(const e of [-1,1]){
   for(let j=0;j<3;j++){
     const pole=group(hall,e*.5,-.71,0)
     pole.rotation.z=-e*(.34+j*.315)
     rod(pole,m.post,V(0,-.084,0),V(0,1.81,0),.022)
     const geo=new T.PlaneGeometry(.57,1.34,10,7),a=geo.attributes.position
     for(let i=0;i<a.count;i++)a.setZ(i,.036*Math.sin(a.getX(i)*38))
     mesh(pole,geo,m.flag,e*.29,1.073,-.018-j*.01)
     ell(pole,m.brass,0,1.79,0,.037,.079,.035)
   }
 }
 sign(g,'毛主席万岁',-1.366,2.991,-3.241,3.076,.386,{bg:'#a32111',ink:'#eed28b',font:'Song'})
 card(g,m.print0,-5.251,1.827,2.11,.915,1.379,HP,0,.014)
 paperNotice(g,-4.61,1.72,3.428,PI)
 sign(g,'提高警惕',-5.234,1.771,-2.05,.418,1.714,{bg:'#b72b13',ink:'#271512'},HP)
 side(g,space,'chair',-3.458,-3.029,.584,.617,1.338,.225)
 const box1=side(g,space,'crate',-4.613,-2.381,.939,.561,.425,.09)
 prop(g,'crate',-4.593,.421,-2.356,.377,-.09)
 side(g,space,'bucket',-4.885,2.851,.474,.456,.601)
 wireStation(g,3.338,-2.624,space,nodes)
 lamp(g,4.153,.879,-2.656)
 bookShelf(g,4.943,-1.802,-HP,1.904,space)
 side(g,space,'cabinet',2.029,-2.934,.942,.469,2.09,-.152)
 const station=table(g,3.163,2.729,2.179,.883,space,PI,.885)
 folio(station,.387,.896,.08,.094,4);hot(station,'doc4',.377,1.009,.067,.65,.354,.615,2.67)
 pages(station,-.685,.897,-.153,.163,5,m.nut)
 pages(station,-.297,.896,.105,-.23,3)
 mug(station,.826,.903,-.138,1)
 side(g,space,'chair',3.81,1.71,.635,.63,1.249,PI+.35)
 box(g,m.timber,3.286,1.958,-3.431,2.354,1.08,.074)
 box(g,0x26352c,3.286,1.958,-3.38,2.205,.949,.039)
 sign(g,'有 线 广 播',3.286,2.123,-3.352,1.855,.33,{ink:'#c2b98e'})
 sign(g,'早六时  午十二时  晚六时',3.286,1.782,-3.352,1.919,.187,{ink:'#b8b198'})
 card(g,m.print2,1.481,1.731,2.263,.811,1.233,HP,0,.028)
 for(let i=0;i<2;i++){
   const x=i?3.063:-1.593
   rod(g,m.ink,V(x,3.24,0),V(x,2.586,0),.011)
   cyl(g,m.darkIron,x,2.537,0,.044,.229,.135)
   ell(g,m.cream,x,2.422,0,.052,.081,.052)
 }
}

