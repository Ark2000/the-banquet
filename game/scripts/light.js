import {T,m,maps,V,paint,seed,clamp} from './craft.js'
export function wireLight(view,space,spots=[]){
 const ao=space.occlusion
 const lamps=Array.from({length:12},(_,i)=>spots[i]?new T.Vector4(...spots[i]):new T.Vector4(0,-200,0,0))
 ao.needsUpdate=true
 const noise=paint(512,512,(c,w,h)=>{
   const data=c.createImageData(w,h),d=data.data,r=seed(1693)
   for(let k=2;k<257;k*=2){
    const p=Array.from({length:k*k},()=>r()),weight=140/Math.pow(k,.44)
    const at=(i,j)=>p[(i%k)+k*(j%k)],mix=(a,b,t)=>a+(b-a)*t
    for(let x=0;x<w;x++)for(let y=0;y<h;y++){
     let s=x/w*k,t=y/h*k,i=Math.floor(s),j=Math.floor(t),u=s-i,v=t-j
     u=u*u*(3-2*u);v=v*v*(3-2*v)
     const a=mix(mix(at(i,j),at(i+1,j),u),mix(at(i,j+1),at(i+1,j+1),u),v)
     const ix=(y*w+x)*4;d[ix]+=a*weight;d[ix+1]=r(0,256);d[ix+2]=d[ix];d[ix+3]=255
    }
   }
   c.putImageData(data,0,0)
 },true)
 const already=new Set()
 function wire(mat){
  if(!mat?.isMeshStandardMaterial||already.has(mat))return
  already.add(mat)
  const terrain=mat===m.ground,wind=!!mat.userData.wind
  const plaster=[m.chalk,m.white,m.adobe,m.grey,m.grey2,m.plinth].includes(mat)
  const fabric=!!mat.userData.fabric
  const plant=wind&&!fabric
  mat.customProgramCacheKey=()=>[terrain,wind,plaster,fabric].join('_')
  mat.onBeforeCompile=shader=>{
    const uni=shader.uniforms
    uni.clockTime=view.u.time;uni.dusk=view.u.dusk;uni.cavity={value:ao};uni.fbm={value:noise}
    uni.stones={value:maps.stone};uni.lamps={value:lamps};uni.stoneNormal={value:maps.stoneN};uni.green={value:maps.moss}
    shader.vertexShader='varying vec3 wPos;uniform float clockTime;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      vec4 pt = vec4(transformed,1.);
      #ifdef USE_INSTANCING
       pt=instanceMatrix*pt;
      #endif
      wPos=(modelMatrix*pt).xyz;
      ${wind?`
         float waveA=sin(wPos.x*1.73+clockTime*1.22+wPos.z*.43)+.37*sin(wPos.x*4.09+clockTime*2.55+wPos.y*1.48);
         transformed.z+=waveA*${fabric?'.083*(1.-uv.y)':'.052*uv.y'};
         transformed.x+=waveA*${fabric?'.019':'.027'}*uv.y;
      `:''}
      #include <project_vertex>
    `)
    shader.fragmentShader=`
     varying vec3 wPos;
     uniform float dusk;
     uniform sampler2D fbm,cavity,stones,stoneNormal,green;
     uniform vec4 lamps[12];
     float sdR(vec2 pt,vec2 b){ vec2 r=abs(pt)-b;return max(r.x,r.y);}
     float floorPlan(vec2 p){
       float a=sdR(p-vec2(-10.75,1.),vec2(3.6,5.2));
       float b=sdR(p-vec2(10.75,-.7),vec2(3.6,5.4));
       float c=sdR(p-vec2(-10.75,-15.6),vec2(3.6,5.2));
       float d=sdR(p-vec2(10.75,-15.6),vec2(3.6,5.4));
       return min(min(a,b),min(c,d));
     }
     float hallPlan(vec2 p){return sdR(p-vec2(0.,-30.6),vec2(6.4,4.7));}
    `+shader.fragmentShader
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     vec2 pos2=wPos.xz;
     ${fabric?`if(!gl_FrontFacing)diffuseColor=vec4(diffuse,opacity)*texture2D(map,vec2(1.-vMapUv.x,vMapUv.y));`:''}
     float nv=texture2D(fbm,(pos2+wPos.y*vec2(.36,.55))*.129).r;
     float grd=texture2D(cavity,vec2((pos2.x+24.)/48.,(24.-pos2.y)/72.)).r;
     float inHome=max((1.-smoothstep(-1.3,.37,floorPlan(pos2)))*(1.-smoothstep(2.94,3.4,wPos.y)),(1.-smoothstep(-1.6,.3,hallPlan(pos2)))*(1.-smoothstep(4.2,4.7,wPos.y)));
     ${terrain?`
      vec2 uvp=vec2(pos2.x,-pos2.y);
      float small=texture2D(fbm,uvp*.65).r;
      float wear=nv*1.6+small*.38-.94;
      float square=sdR(pos2-vec2(0.,.2),vec2(6.27,6.23));
      float lane=abs(pos2.x+.48*sin(.7*pos2.y))-(1.5+.36*sin(.85*pos2.y));
      float walk=min(square,min(lane,abs(pos2.y)-1.5));
      float yard=sdR(pos2-vec2(0.,-16.5),vec2(6.25,8.85));
      float gap=sdR(pos2-vec2(6.07,-7.1),vec2(.8,1.1));
      float doors=max(abs(pos2.y+15.6)-1.3,abs(pos2.x)-8.);
      walk=min(walk,min(min(yard,gap),doors));
      float stoneAmount=1.-smoothstep(-.27,.46,walk+wear*4.6);
      stoneAmount*=.37+.63*smoothstep(-.36,-.07,wear);
      vec3 rock=texture2D(stones,uvp*.326).rgb;
      float shade=clamp(.72+wear*.65+.39*small,.46,1.21);
      vec3 earth=mix(diffuseColor.rgb*1.08,texture2D(green,uvp*.23).rgb,smoothstep(.16,1.4,walk-wear*2.4));
      diffuseColor.rgb=mix(earth,rock*vec3(1.24,1.18,1.08),stoneAmount)*shade;
      float wet=smoothstep(.685,.739,nv+.28*small-.07)*stoneAmount;
      diffuseColor.rgb*=1.-wet*.42;
     `:''}
     ${plaster?`
      float chip=texture2D(fbm,vec2((wPos.x+wPos.z)*.38,wPos.y*.32)).r;
      float damp=1.-smoothstep(.12,.92,wPos.y+chip*1.57-.69);
      diffuseColor.rgb*=mix(vec3(1.),vec3(.47,.44,.34),damp)*(.65+.61*nv);
      diffuseColor.rgb*=1.-.28*smoothstep(2.12,3.29,wPos.y);
     `:''}
     ${plant?`if((floorPlan(pos2)<.18&&wPos.y<3.71)||(hallPlan(pos2)<.25&&wPos.y<6.2)||(abs(wPos.x)<5.4&&wPos.z< -5.42&&wPos.z> -7.75&&wPos.y<2.536))discard;diffuseColor.rgb*=(.62+.61*nv)*(.7+vMapUv.y*.44);`:''}
    `)
    if(terrain){
     shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(.82,.16,wet);')
     shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`
       vec3 groundMap=mix(texture2D(normalMap,vNormalMapUv).xyz,texture2D(stoneNormal,uvp*.326).xyz,stoneAmount)*2.0-1.0;
       groundMap.xy*=.78*(1.-wet*.91);
       normal=normalize(tbn*groundMap);
     `)
    }
    shader.fragmentShader=shader.fragmentShader.replace('#include <aomap_fragment>',`
     #include <aomap_fragment>
     float contact=mix(grd,1.,smoothstep(.01,.83,wPos.y));
     float cover=mix(1.,.214,inHome)*(.61+.39*contact);
     reflectedLight.indirectDiffuse*=cover;
     reflectedLight.indirectSpecular*=cover;
     reflectedLight.directDiffuse*=mix(.60,1.,contact);
     ${plant?`reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.24,.225,.14)*(1.-dusk*.65);`:''}
     ${fabric?`reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.31,.16,.12);`:''}
     float l1=distance(wPos,vec3(-13.28,1.14,2.89));
     float l2=distance(wPos,vec3(12.72,1.23,-2.83));
     float lamp=1./(.38+1.41*l1*l1)+1./(.32+1.34*l2*l2);
     for(int i=0;i<12;i++){float li=distance(wPos,lamps[i].xyz);lamp+=lamps[i].w/(.36+1.38*li*li);}
     reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.,.41,.092)*lamp*(.32+.59*dusk);
     float facade=abs(wPos.x);
     float paneZ=wPos.z< -7.?(wPos.x<0.? -15.6: -16.62):(wPos.x<0.?1.: -1.72);
     float bands=exp(-.18*pow(abs(pos2.y-paneZ),2.))+exp(-.38*pow(abs(pos2.y-paneZ-3.11),2.))+exp(-.38*pow(abs(pos2.y-paneZ+2.86),2.));
     float bounce=exp(-.25*pow(abs(facade-7.79),1.62))*bands*inHome*(1.-dusk*.76)*.468;
     reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.,.806,.56)*bounce;
     reflectedLight.indirectDiffuse*=.83+.29*nv;
    `)
  }
  mat.needsUpdate=true
 }
 view.scene.traverse(obj=>{if(obj.material)wire(obj.material)})
 return wire
}


