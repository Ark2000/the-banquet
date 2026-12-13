import {Raycaster} from 'three'
export function debug(game){
window.QA={
     game:game,view:game.view,world:game.world,camera:game.view.camera,settings:game.cfg,
     trace:(x,y)=>{
      const ray=new Raycaster()
      ray.setFromCamera({x,y},game.view.camera)
      const m=ray.intersectObject(game.world.root,true).find(hit=>{
       for(let o=hit.object;o;o=o.parent)if(!o.visible)return false
       return true
      })
      if(!m)return null
      const info=m.object.material
      return [info.name||info.color?.getHexString(),m.point.toArray().map(x=>+x.toFixed(2)),m.object.id]
     },
     test:(pos,look,s={},indoor=0)=>{
       Object.assign(game.s,s);game.sync(true)
       const c=game.view.camera;c.position.set(...pos);c.lookAt(...look)
       game.view.draw(.01,indoor,0,game.cfg,true)
       const {calls,triangles}=game.view.gpu.info.render
       return {calls,triangles,id:game.world.pick(c)}
     },
     point:(id,x,z)=>{
       const cam=game.view.camera,target=game.world.byId[id].position
       const dx=target.x-x,dz=target.z-z
       game.controls.load([x,z,Math.atan2(-dx,-dz),Math.atan2(target.y-1.598,Math.hypot(dx,dz))]);game.controls.tick(.001)
       game.events.tick(.01,true)
       return [game.focus,game.controls.snapshot()]
     }
   }
 }

