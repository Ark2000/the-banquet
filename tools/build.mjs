import {build} from 'esbuild'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import path from 'node:path'
const debug=process.argv.includes('--test')
const source=p=>fs.readFileSync(p,'utf8')
const write=(p,x)=>fs.writeFileSync(p,x)
if(!process.argv.includes('--fast'))execFileSync('python',['-X','utf8','tools/fonts.py'],{stdio:'inherit'})
const bundle=(await build({
 entryPoints:['game/scripts/main.js'],bundle:true,minify:true,write:false,
 format:'iife',platform:'browser',target:['chrome104','safari16','firefox112'],
 define:{__TEST__:String(debug)},charset:'utf8',legalComments:'none'
})).outputFiles[0].text
const sources={}
for(const name of ['packed','audio','fonts']){
 for (const file of fs.readdirSync('game/'+name)){
   if(!/\.(glb|webp|woff2|ogg)$/.test(file))continue
   const id=(name==='audio'?'sfx-':'')+path.parse(file).name
   if(id in sources)throw Error(id+' collision')
   sources[id]=fs.readFileSync('game/'+name+'/'+file).toString('base64')
 }
}
const glbs=fs.readdirSync('game/packed').filter(x=>x.endsWith('.glb')).map(x=>path.parse(x).name)
const sounds=fs.readdirSync('game/audio').filter(x=>x.endsWith('.ogg')).map(x=>path.parse(x).name)
const imgs=fs.readdirSync('game/packed').filter(x=>x.endsWith('.webp')&&x!='gate.webp'&&x!='title.webp').map(x=>path.parse(x).name)
const licenses=['docs/Research.md','node_modules/three/LICENSE','node_modules/meshoptimizer/LICENSE.md','docs/CC0.txt',...fs.readdirSync('docs').filter(n=>n.endsWith('OFL.txt')).map(n=>'docs/'+n),'docs/Art.md'].map(source).join('\n\n')
const html=source('game/index.html')
.replace('/*STYLES*/',()=>source('game/style.css'))
.replaceAll(/@asset\(([^)]+)\)/g,(_,key)=>{let s=sources[key];delete sources[key];if(!s)throw Error('Missing '+key);return s})
.replace('/*BUNDLE*/',()=> 'const PAYLOAD='+JSON.stringify({imgs,glbs,sounds,files:sources})+';\n'+bundle.replaceAll(/<\/script/gi,'<\\/script'))
.replace('<!--LICENSES-->',()=>'<script type="text/plain" id="licenses">'+licenses.replaceAll(/<\/script/gi,'<\\/script')+'</script>')
const target=debug?'work/test.html':'赴宴.html'
write(target,html)
console.log(target, (Buffer.byteLength(html)/1048576).toFixed(2)+' MiB · '+[imgs.length+' textures',glbs.length+' models',sounds.length+' sounds'].join(' / '))

