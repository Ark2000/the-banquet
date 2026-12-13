import {Game} from './game.js'
function fail(error){
  console.error(error)
  const block=document.getElementById('error')
  block.hidden=false
  block.textContent='载入失败，请用启用了 WebGPU / WebGL 2 的浏览器打开。 / Unable to load. Use a WebGPU or WebGL 2 browser.  '+error.message
}
try{
 const game=new Game()
 game.boot().catch(fail)
}catch(error){fail(error)}
