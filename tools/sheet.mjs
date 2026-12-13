import sharp from 'sharp'
import fs from 'node:fs'
const files=fs.readdirSync('work/tex').filter(n=>n.includes('_diff.'))
const xs=7, w=190,h=134,ys=Math.ceil(files.length/xs),composite=[]
for (const [i,n] of files.entries()){
 const left=(i%xs)*w,top=Math.floor(i/xs)*h
 composite.push({left,top,input:await sharp('work/tex/'+n).resize(w-2,h-20).toBuffer()})
 composite.push({left,top:top+h-19,input:Buffer.from('<svg width="190" height="18"><text x="5" y="14" font-size="13" font-family="Arial" fill="white">'+n.split('_diff.')[0]+'</text></svg>')})
}
await sharp({create:{width:w*xs,height:h*ys,channels:3,background:'#151719'}}).composite(composite).jpeg().toFile('work/sheet.jpg')

