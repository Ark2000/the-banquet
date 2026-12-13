// Every test browser is headless, silent and never takes the pointer, so a
// run cannot touch the mouse, speakers or windows of the person at the desk.
const noLock=()=>{
 const refuse=function(){return Promise.reject(new DOMException('Pointer lock is disabled in tests','NotSupportedError'))}
 Element.prototype.requestPointerLock=refuse
 Element.prototype.requestFullscreen=refuse
}
export async function launch(chromium,opts={}){
 const browser=await chromium.launch({...opts,headless:true,args:[...(opts.args||[]),'--enable-unsafe-webgpu','--mute-audio']})
 const context=browser.newContext.bind(browser)
 browser.newContext=async(o)=>{const c=await context(o);await c.addInitScript(noLock);return c}
 browser.newPage=async(o)=>(await browser.newContext(o)).newPage()
 return browser
}
