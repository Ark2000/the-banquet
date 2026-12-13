// Pure typed-array bakes. `wfe build` bundles this module into a Blob worker (BakeHost); the same
// functions run on the main thread in 8 ms slices when workers are unavailable. Generators yield
// between rows so the fallback never blocks for long. No DOM, no three.js.

// The game's LCG (assets.js seed()) — duplicated here so the worker needs no imports from the game.
function lcg(s){
 return (l=0,h=1)=>{
  s=(Math.imul(1664525,s)+1013904223)>>>0
  return l+(s/4294967296)*(h-l)
 }
}

// 512² eight-octave value noise for the lit surfaces (light.js). Byte-identical to the canvas
// version it replaces: same LCG sequence, same Uint8Clamped rounding. Rows are stored bottom-up so
// a plain DataTexture (flipY=false) samples exactly like the old flipped CanvasTexture.
export function* fbm({w=512,h=512,seed=1693}){
 const d=new Uint8ClampedArray(w*h*4),r=lcg(seed)
 for(let k=2;k<257;k*=2){
  const p=new Float64Array(k*k)
  for(let i=0;i<p.length;i++)p[i]=r()
  const weight=140/Math.pow(k,.44)
  for(let x=0;x<w;x++){
   const s=x/w*k,i=Math.floor(s)
   let u=s-i;u=u*u*(3-2*u)
   const i0=i%k,i1=(i+1)%k
   for(let y=0;y<h;y++){
    const t=y/h*k,j=Math.floor(t)
    let v=t-j;v=v*v*(3-2*v)
    const j0=(j%k)*k,j1=((j+1)%k)*k
    const a0=p[i0+j0],b0=p[i1+j0],a1=p[i0+j1],b1=p[i1+j1]
    const top=a0+(b0-a0)*u,bottom=a1+(b1-a1)*u
    const a=top+(bottom-top)*v
    const ix=((h-1-y)*w+x)*4 // canvas row y ↔ texture row h-1-y (no flipY on data textures)
    d[ix]+=a*weight;d[ix+1]=r(0,256);d[ix+2]=d[ix];d[ix+3]=255
   }
   if((x&63)===63)yield
  }
 }
 return {data:d,w,h}
}

// Paper ageing for painted signs and documents (assets.js agePaper). Same per-pixel sequence as the
// original canvas loop; the canvas is read back and repainted on the main thread.
export function* agePaper({data,w,h,strength=1,holes=false}){
 const f=lcg(w*41+h*5),d=data
 for(let i=0;i<d.length;i+=4){
  if(!d[i+3])continue
  const x=(i/4)%w,y=Math.floor(i/4/w)
  const v=(f(-19,19)+f(-9,7))*strength
  const u=Math.min(x,w-x,y,h-y)
  if(holes&&(v<-20||u<f(0,6)))d[i+3]*=f(.1,.8)
  d[i]+=v;d[i+1]+=v;d[i+2]+=v
  if((i&0x3ffff)===0)yield
 }
 return {data:d}
}
