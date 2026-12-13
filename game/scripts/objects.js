import {T,m,group,cyl,ring,card,paint,letters,agePaper,seed,paperMat,solid} from './craft.js'
import {cupNums} from './story.js'
import {mug} from './props.js'
export function objectStudio(gpu){
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,6000)
 cam.position.z=2600
 const light=new T.DirectionalLight(0xffdeb0,2.42)
 light.position.set(-3.67,4.8,3.21)
 const rim=new T.DirectionalLight(0xffd194,1.77);rim.position.set(2.29,3.27,-2.2)
 scene.background=new T.Color(0x17150f)
 scene.add(new T.HemisphereLight(0xfff7dc,0xc7af87,1.61),light,rim)
 const qs=cupNums.map((num,i)=>{
  const g=group(scene)
  const p=mug(g,-.012,-.069,0,i,0,1)
  cyl(p,m.cream,0,.135,0,.0567,.0567,.002,39)
  cyl(p,solid(0x625448),0,.1369,0,.055,.055,.001,39)
  const t=paint(512,512,(c,w,h)=>{
   const r=seed(i+152)
   c.fillStyle='#d3c9b2';c.fillRect(0,0,w,h)
   for(let i=0;i<5000;i++){
    c.fillStyle='rgba(72,45,16,'+Math.pow(r(),4)*.55+')'
    const a=r(0,Math.PI*2),d=r(172,275)
    c.fillRect(256+Math.cos(a)*d,256+Math.sin(a)*d,r(1,9),r(1,5))
   }
   c.strokeStyle='#765d43';c.lineWidth=2;c.beginPath();c.arc(256,256,208,0,Math.PI*2);c.stroke()
   c.save();c.translate(256,256);c.rotate(-.13)
   c.textAlign='center';c.fillStyle='#443428';c.font='266px Ink';c.fillText(num,0,87)
   c.restore()
   letters(c,'白石坳',256,413,33,'#756850','Song',134)
   // Ageing runs off-thread; the round mask is cut after it, as before.
   agePaper(c,w,h,1.38).then(()=>{
    c.globalCompositeOperation='destination-in';c.beginPath();c.arc(256,256,252,0,Math.PI*2);c.fillStyle='white';c.fill()
    t.needsUpdate=true
   })
  })
  card(p,paperMat(t),0,.003,0,.109,.109,0,Math.PI*.5)
  ring(p,m.enamel,0,.003,0,.056,.0033)
  return g
 })
 let angle=.152,shown=-1
 return function(i,flipped,dt,settings){
  if(i!==shown){angle=.152;shown=i}
  qs.forEach((a,j)=>a.visible=i===j)
  const g=qs[i],el=document.getElementById('objectStage')
  if(!el)return
  const rect=el.getBoundingClientRect()
  const zoom=Math.min(rect.width,rect.height)*4.32
  g.scale.setScalar(zoom)
  g.position.set(rect.x+rect.width/2-innerWidth/2,innerHeight/2-rect.top-rect.height*.5,0)
  Object.assign(cam,{left:-innerWidth/2,right:innerWidth/2,top:innerHeight/2,bottom:-innerHeight/2})
  cam.updateProjectionMatrix()
  const dest=flipped?-Math.PI*.5:.164
  angle=settings.motion?T.MathUtils.damp(angle,dest,12,dt):dest
  g.rotation.set(angle,flipped?0:-.18,flipped?0:-.087,'XYZ')
  gpu.setRenderTarget(null);gpu.render(scene,cam)
 }
}

