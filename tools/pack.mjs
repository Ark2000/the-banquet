import fs from 'node:fs'
import sharp from 'sharp'
import {NodeIO,Logger} from '@gltf-transform/core'
import {ALL_EXTENSIONS} from '@gltf-transform/extensions'
import {meshopt,textureCompress,prune,dedup} from '@gltf-transform/functions'
import {MeshoptEncoder} from 'meshoptimizer'
const dir='game/packed/'
fs.mkdirSync(dir,{recursive:true})
const surfaces={
  lime:'worn_mossy_plasterwall', ochre:'rough_plaster_broken', brick:'worn_brick_wall', brick2:'brick_wall_07',
  roof:'grey_roof_01', stone:'grey_stone_path', pavers:'stone_floor', soil:'brown_mud_dry', moss:'brown_mud_leaves_01',
  door:'old_planks_02', elm:'wood_table_worn', beam:'rough_wood', plank:'weathered_brown_planks',boards:'dark_wooden_planks',
  fieldstone:'mossy_stone_wall',cloth:'rough_linen',rust:'rusty_metal_02', bark:'japanese_camphor_bark'
}
const props={
  chair:'chinese_armchair',console:'chinese_console_table',cabinet:'chinese_cabinet',stool:'chinese_stool',lamp:'vintage_oil_lamp',
  case:'vintage_suitcase',fern:'fern_02',bucket:'wooden_bucket_01',broom:'wooden_broom',basket:'wicker_basket_01',
  basket2:'wicker_basket_02',kettle:'pot_enamel_01',pot:'ceramic_pot',stool2:'wooden_stool_01',crate:'wooden_crate_01',table:'wooden_table_02',drawer:'vintage_wooden_drawer_01'
}
const skip=(f)=>fs.existsSync(f)&&!process.argv.includes('--force')
if(!process.argv.includes('--art')){
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder})
await MeshoptEncoder.ready
for(const [name,id] of Object.entries(props)){
 const out=dir+name+'.glb'
 if(skip(out))continue
 const doc=await io.read('work/props/'+id+'/'+id+'.gltf')
 doc.setLogger(new Logger(Logger.Verbosity.ERROR))
 for(const mat of doc.getRoot().listMaterials()){
   mat.setMetallicRoughnessTexture(null).setMetallicFactor(0).setRoughnessFactor(.8)
   if(!['cabinet','console','case','lamp','chair','drawer','bucket','basket2','crate'].includes(name))mat.setNormalTexture(null)
 }
 const s=['cabinet','case','chair','drawer','fern'].includes(name)?768:512
 await doc.transform(prune(),dedup(),textureCompress({encoder:sharp,targetFormat:'webp',resize:[s,s],quality:78,effort:5}),meshopt({encoder:MeshoptEncoder,level:'high'}))
 await io.write(out,doc)
 console.log('packed',name,Math.round(fs.statSync(out).size/1024))
}
for(const [name,id] of Object.entries(surfaces)){
 for (const type of ['diff','nor']){
   const out=dir+name+(type==='nor'?'N':'')+'.webp'
   if(skip(out))continue
   if(type==='nor'&&['rust','cloth','boards','bark','beam','elm','moss'].includes(name))continue
   const size=['cloth','rust','moss','bark','elm'].includes(name)?512:1024
   const src='work/tex/'+id+'_'+type+'.jpg'
   let op=sharp(src).resize({width:size,height:size,fit:'fill'})
   if(type==='diff'&&['brick','brick2','cloth'].includes(name))op=op.modulate({saturation:.16})
   await op.webp({quality:type==='diff'?81:72,effort:5}).toFile(out)
 }
}
let credits=''
for (const [items,db] of [[props,'models'],[surfaces,'textures']]){
 const dict=JSON.parse(fs.readFileSync('work/'+db+'.json','utf8'))
 for(const id of Object.values(items)){
  const a=dict[id]
  credits+=a.name+' — '+Object.keys(a.authors).join(', ')+' — https://polyhaven.com/a/'+id+'\n'
 }
}
fs.writeFileSync('docs/CC0.txt','Poly Haven  /  CC0 1.0\nhttps://polyhaven.com/license\n\n'+credits)
}
for(const file of fs.readdirSync('game/art').filter(f=>f.endsWith('.png'))){
 const id=file.split('.')[0],out=dir+id+'.webp'
 if(skip(out))continue
 const s=id.startsWith('family')?1080:id==='title'?1200:id==='leaves'?768:id==='bamboo'?640:2400
 await sharp('game/art/'+file).resize({width:s,withoutEnlargement:true}).webp({quality:id==='gate'?93:86,effort:5,alphaQuality:90}).toFile(out)
}
const files=fs.readdirSync(dir);console.log('total KB',Math.round(files.reduce((t,f)=>t+fs.statSync(dir+f).size,0)/1024))

