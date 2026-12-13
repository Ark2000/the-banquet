import sharp from 'sharp'
import fs from 'node:fs'
const files=process.argv.slice(2), xs=2, w=684,h=385,ys=Math.ceil(files.length/xs),composite=[]
for (const [i,n] of files.entries()){
 const left=(i%xs)*w,top=Math.floor(i/xs)*h
 composite.push({left,top,input:await sharp('captures/'+n+'.jpg').resize(w-2,h-2).toBuffer()})
}
await sharp({create:{width:w*xs,height:h*ys,channels:3,background:'#151719'}}).composite(composite).jpeg({quality:89}).toFile('work/contact.jpg')

