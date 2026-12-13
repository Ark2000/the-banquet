import {t,english,chapter,goal} from './story.js'
import {cmd,back} from './papers.js'
export const escKey='<kbd>Esc</kbd>'
export function actions(...buttons){return '<div class="actions">'+buttons.join('')+'</div>'}
const panel=(tag,title,content,btn=back())=>btn+'<div class="simple"><div class="eyebrow">'+tag+'</div><h2>'+title+'</h2>'+content+'</div>'
export function about(){
 return panel(t('创作手记','NOTES'),'赴宴　<small>THE BANQUET</small>',
 '<p>'+t('广西，一九六八年。你是到公社小学教书的林秋生。娘的一封信，把你叫回白石坳。','Guangxi, 1968. You are Lin Qiusheng, a young teacher at the commune school. A letter from your mother calls you back to Baishi’ao.')+'</p>'+
 '<p>'+t('本篇为约二十分钟的独立试玩。故事涉及政治迫害、死亡及食人行为的文字描述。没有追逐或战斗，可随时暂停。','An approximately twenty-minute standalone episode. Includes written references to political persecution, death and cannibalism. No combat or chases. You may pause at any time.')+'</p>'+
 '<p>'+t('白石坳、人物、文书和广播均为虚构。故事取材于文化大革命期间广西部分地区的历史。屋里空着，广播照常进行。','The village, people, papers and broadcasts are fictional. The story draws on events in parts of Guangxi during the Cultural Revolution. The rooms are empty. The broadcast goes on.')+'</p>'+
 '<p class="smallcopy">'+t('背景阅读　Andrew G. Walder《Anatomy of a Regional Civil War》、Donald S. Sutton《Consuming Counterrevolution》、李洁《Revolutionary Echoes》。','Further reading · Andrew G. Walder, Anatomy of a Regional Civil War · Donald S. Sutton, Consuming Counterrevolution · Jie Li, Revolutionary Echoes.')+'</p>'+
 actions(cmd('guide',t('操作说明','Controls'),'primary'),cmd('credits',t('史料与制作','Sources & credits'),'ghost')))
}
export function credits(){
 return panel(t('制作手记','CREDITS'),t('史料与制作','Sources & credits'),
 '<p>'+t('使用 Three.js 构建。主视觉、书法标题、远山、旧照、树叶贴图及墙画由图像生成工具绘制。中文播音由系统语音合成。进行曲、虫鸣、脚步和环境声为本作合成制作。','Built with Three.js. The menu art, title, mountains, photographs, leaf textures and wall prints were generated for this episode. Broadcasts use synthesized Mandarin. The march, insects and foley were composed and synthesized for the village.')+'</p>'+
 '<p class="smallcopy">Three.js · meshoptimizer　/　MIT<br>Poly Haven　/　CC0 1.0<br>Ma Shan Zheng · Noto Serif SC · Noto Sans SC　/　SIL OFL 1.1</p><pre class="licenseText" tabindex="0"></pre>'+actions(cmd('back',t('返回','Back'),'primary')))
}
export function pauseMenu(s){
 const [index,label]=chapter(s)
 return panel(t('暂停　/　白石坳','PAUSED　/　BAISHI’AO'),index+'　'+label,'<p>'+goal(s)+'</p><nav class="pauseList">'+cmd('back',t('继续','Resume'))+cmd('book',t('随身笔记','Notebook'))+cmd('guide',t('操作说明','Controls'))+cmd('settings',t('设置','Settings'))+cmd('menu',t('回到标题','Return to title'))+'</nav>',back(t('继续','Resume')))
}
export function settingsMenu(cfg){
 const range=(k,label,min,max,step)=>'<label class="set"><span>'+label+'</span><input type="range" aria-label="'+label+'" data-opt="'+k+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+cfg[k]+'"><output>'+Math.round(cfg[k]*100)+'%</output></label>'
 const choose=(k,label,options,n)=>'<div class="set"><span>'+label+'</span><div>'+options.map((text,i)=>cmd('set-'+k+'-'+i,text,i===n?'chosen':'','aria-pressed="'+(i===n)+'"')).join('')+'</div></div>'
 const bool=(k,label)=>choose(k,label,[t('关','Off'),t('开','On')],Number(cfg[k]))
 return panel('THE BANQUET',t('设置','Settings'),'<div class="options">'+
  range('volume',t('总音量','Volume'),0,1,.01)+range('sensitivity',t('视角灵敏度','Sensitivity'),.25,2.5,.05)+range('brightness',t('亮度','Brightness'),.66,1.5,.02)+
  choose('quality',t('画面质量','Graphics'),[t('流畅','Low'),t('标准','Standard'),t('精细','High')],cfg.quality)+
  bool('subs',t('广播字幕','Subtitles'))+bool('tips',t('线索标记','Clue markers'))+bool('motion',t('镜头晃动','Camera motion'))+bool('invert',t('反转纵轴','Invert Y'))+
  choose('en',t('语言','Language'),['简体中文','English'],Number(cfg.en))+'</div>'+
  actions(cmd('back',t('完成','Done'),'primary'),document.fullscreenEnabled?cmd('full',document.fullscreenElement?t('退出全屏','Exit fullscreen'):t('全屏显示','Fullscreen'),'ghost'):'')
 )
}
export function guide(){
 const lines=[
  ['W A S D',t('行走，按住 Shift 加快脚步','Walk · Hold Shift for a quicker pace')],
  [t('鼠标','Mouse'),t('环顾，按住右键看近处。也可用方向键。','Look around · Hold right button to zoom. Arrow keys also turn.')],
  ['E',t('准星对准物件，按 E 或左键查看','Aim at an object and press E or click to examine')],
  ['C',t('切换蹲下和站立','Toggle crouch')],['J',t('随身笔记、当前目标与可选提示','Notebook, current lead and optional hints')],
  ['F',t('翻面或翻页','Turn an item or a page')],['Esc',t('放下物件或暂停','Put down an object or pause')]]
 return panel('THE BANQUET',t('操作说明','Controls'),lines.map(([k,a])=>'<div class="guideRow"><b>'+k+'</b><span>'+a+'</span></div>').join('')+
  '<p class="smallcopy">'+t('鼠标未锁定时，按住画面拖动视角。触屏设备用左下方摇杆移动，右侧滑动转向。进度自动保存在当前浏览器。','If the cursor is free, drag the scene to look. On touch screens, use the left stick and drag on the right to look around. Progress is saved locally when your browser permits it.')+'</p>'+actions(cmd('back',t('返回','Back'),'primary')))
}
export function newConfirm(){
 return panel('THE BANQUET',t('重新进村？','Start again?'),'<p>'+t('重新开始会覆盖当前的调查记录。','A new visit will replace your current progress.')+'</p>'+actions(cmd('back',t('取消','Cancel'),'ghost'),cmd('new',t('重新开始','New game'),'primary')))
}
export function seatView(){
 return panel(t('韦氏宗祠　/　第四十八席','ANCESTRAL HALL　/　SEAT 48'),t('林秋生','Lin Qiusheng'),'<p>'+t('我留在家里的蓝边缸就摆在座牌边上，豁口朝着我。空凳上铺着小满的习字纸，四十八个格子里，都写着“到”。','The mug I left at home is beside my place card, the chip in its blue rim turned toward me. Xiaoman’s handwriting sheet lies on the bench. One word in all forty-eight squares. “Present.”')+'</p>'+actions(cmd('sit',t('坐下','Sit down'),'primary'),cmd('back',t('走开','Step away'),'ghost')))
}
export function endingText(kind,count,seconds){
 const sit=kind==='seat'
 return '<div class="finish"><div class="eyebrow">'+t('白石坳大队　/　赴宴花名册','BAISHI’AO　/　BANQUET ROLL')+'</div><h2>'+t('林秋生','Lin Qiusheng')+(sit?'<i>到</i>':'<i class="absent"></i>')+'</h2><p>'+ (sit?
 t('我没有开口。<br>四十八只碗里，传出了我的声音。','I never opened my mouth.<br>My voice came out of forty-eight bowls.'):
 t('第二天，学校又收到一封信。<br>“村里要办大宴，人人都得参加。”','The next day, another letter reached the school.<br>“The village is holding a banquet. Everyone must attend.”'))+'</p>'+
 '<div class="endlabel">'+(sit?t('入席','PRESENT'):t('缺席','ABSENT'))+'　 ·　'+t('本篇完','END OF EPISODE')+'</div>'+
 '<div class="enddata">'+t('文书 ','Papers ')+count+' / 8　　 '+Math.floor(seconds/60)+'′ '+Math.floor(seconds%60).toString().padStart(2,'0')+'″</div>'+
 actions(cmd('menu',t('回到标题','Title screen'),'primary'),cmd('after',t('回到点名前','Before the last call'),'ghost'))+'</div>'
}

