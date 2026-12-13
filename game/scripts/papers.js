import {english,t,archiveTitles,docOrder,locationNames,cupNames,cupNums,circuitNames,goal,hint,chapter,actionName,speech} from './story.js'
import {picture} from './assets.js'
export const cmd=(c,x,klass='',extra='')=>'<button type="button" class="'+klass+'" data-cmd="'+c+'" '+extra+'>'+x+'</button>'
const k=n=>'<kbd>'+n+'</kbd>'
export const back=(label=t('收起','Close'),c='back')=>cmd(c,'<i>×</i><span>'+label+'</span>','back')
const smallNum=i=>String(i).padStart(2,'0')
export const starIcon='<svg viewBox="0 0 40 40" class="star"><path d="m20 1 4.75 13.1 14 .6-11.1 8.7 3.8 13.6L20 29 8.4 37l3.95-13.6L1.2 14.7l14-.6Z"/></svg>'
const seal=(txt='白石坳大队')=>'<div class="seal"><b>'+txt+'</b>'+starIcon+'<small>一九六八</small></div>'
export function ledger(){
 const header=[t('户号','No.'),t('姓名','Name'),t('家庭成分','Class origin'),t('线路','Line'),t('复查','Review')]
 const rows=[
  ['17',t('方守义','Fang Shouyi'),t('地主','Landlord'),t('石桥','Bridge'),1],
  ['02',t('罗满仓','Luo Mancang'),t('贫农','Poor peasant'),t('粮房','Granary'),0],
  ['09',t('韦秀兰','Wei Xiulan'),t('富农','Rich peasant'),t('林家','Lin home'),1],
  ['04',t('秦玉珍','Qin Yuzhen'),t('富农','Rich peasant'),t('井台','Well'),1]
 ]
 return '<table class="review"><thead><tr>'+header.map(a=>'<th>'+a+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.slice(0,4).map(a=>'<td>'+a+'</td>').join('')+'<td>'+(row[4]?'<b class="circle"></b>':'—')+'</td></tr>').join('')+'</tbody></table>'
}
function register(last){
 const header=[t('席号','Seat'),t('姓名','Name'),t('家庭成分','Class origin'),t('到席','Present')]
 const rows=last?
 [['46',t('林小满','Lin Xiaoman'),t('富农','Rich peasant'),1],['47',t('韦秀兰','Wei Xiulan'),t('富农','Rich peasant'),1],['48',t('林秋生','Lin Qiusheng'),t('富农','Rich peasant'),0]]:
 [['43',t('秦玉珍','Qin Yuzhen'),t('富农','Rich peasant'),1],['44',t('方守义','Fang Shouyi'),t('地主','Landlord'),1],['45',t('罗满仓','Luo Mancang'),t('贫农','Poor peasant'),1]]
 return '<table class="register"><thead><tr>'+header.map(a=>'<th>'+a+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.slice(0,3).map(a=>'<td>'+a+'</td>').join('')+'<td>'+(row[3]?'<b class="tick">到</b>':'<span class="blank"></span>')+'</td></tr>').join('')+'</tbody></table>'
}
function requisitions(){
 const header=[t('日期','Date'),t('品名','Item'),t('数量','Amount'),t('来源','Source')]
 const rows=[
  [t('七·一六','16 Jul'),t('大米','Rice'),t('四十八份','48 portions'),t('公社粮站','Grain station')],
  [t('七·一七','17 Jul'),t('盐','Salt'),t('二斤','1 kg'),t('供销社','Supply co-op')],
  [t('七·一七','17 Jul'),'<s>'+t('猪肉','Pork')+'</s> '+t('肉','Meat'),t('十六份','16 portions'),t('十七号户','No. 17')],
  [t('七·一八','18 Jul'),t('肉','Meat'),t('十六份','16 portions'),t('四号户','No. 04')],
  [t('七·一八','18 Jul'),t('肉','Meat'),t('十六份','16 portions'),t('九号户','No. 09')]
 ]
 return '<table class="review requisition"><thead><tr>'+header.map(a=>'<th>'+a+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(a=>'<td>'+a+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
}
export function documentText(id,side=0){
 const head='<div class="paperhead"><span>'+t('白石坳大队','BAISHI’AO BRIGADE')+'</span><span>一九六八年　七月</span></div>'
 return [
  side?'<div class="envelope"><div class="postage">中国人民邮政<span>8 分</span></div><div class="postmark">广西<br>68.7.16</div><h3>'+t('石桥公社　中心小学','Central Primary School · Shiqiao Commune')+'</h3><p>'+t('林秋生　老师　亲启','For the attention of Mr Lin Qiusheng')+'</p><small>'+t('白石坳　九号　韦秀兰 寄','Wei Xiulan · No. 9, Baishi’ao')+'</small></div>':
  '<div class="letter"><div class="letterDate">一九六八年　七月十六日</div><div class="ruled"><p>村里要办大宴，人人都得参加。</p></div>'+(english?'<p class="translation">The village is holding a banquet. Everyone must attend.</p>':'')+'</div>',
  '<div class="exercise"><div class="pencilTop">'+t('白石坳小学　算术练习簿','Baishi’ao School　·　Arithmetic')+'<b>'+t('林小满','Lin Xiaoman')+'</b></div><p>'+t('哥，','Brother,')+'</p><p>'+t('你上回说，教我认数比教全班都难。箱子的暗号我可一次就记住了。','You said I was harder to teach than your whole class. But I remembered the lock on the first try.')+'</p><p>'+t('娘用红梅的缸子，你用蓝边的那只，双燕归我。三个缸底都有数，照咱们合影里从左到右的次序排。','Mother has the plum blossoms. Yours has a blue rim. The two swallows are mine. Look underneath all three mugs. Put the numbers in the order we stand in the photograph, from left to right.')+'</p><p>'+t('我把你的粉笔锁在里屋樟木箱里了。','I locked your chalk in the bedroom chest.')+'</p><small>'+t('小满　七月十四','Xiaoman, 14 July')+'</small></div>',
  head+'<h2>'+t('收　条','Receipt')+'</h2><p>'+t('今收到韦秀兰代交的林秋生同志家庭成分申诉书壹份。原定成分暂予保留。','Received from Wei Xiulan, one appeal concerning the family classification of Comrade Lin Qiusheng. The original designation stands pending review.')+'</p><p>'+t('大队部铜钥匙壹把，仍交韦秀兰保管。散会后收齐凳子，切断广播。','One brass key to the brigade office remains in Wei Xiulan’s care. Stack the benches and switch off the loudspeakers after the meeting.')+'</p><div class="sig">'+t('保管员　罗满仓　七月十五日','Custodian Luo Mancang, 15 July')+'</div>'+seal()+'<p class="hand">'+t('娘的字　“凳子收了三回，回回开门，又摆好了。”','In Mother’s hand — “I stacked the benches three times. Each time I opened the door they were back in rows.”')+'</p>',
  head+'<h2>'+t('家庭成分复查底册','Household class review')+'</h2>'+ledger()+'<p class="annotation">'+t('九号户补记　长子林秋生，在外教书。已去信，限十八日回队。本人到后再议。','No. 09 — Eldest son Lin Qiusheng teaches elsewhere. Letter sent. Return required by 18 July. Review in person.')+'</p><div class="sig">'+t('登记人　罗满仓　七月十三日','Recorded by Luo Mancang, 13 July')+'</div>',
  head+'<h2>'+t('广播交班簿','Broadcast handover')+'</h2><div class="logrow"><strong>06:00</strong>'+t('转公社广播。早班喇叭试音正常。','Commune relay. Morning sound check clear.')+'</div><div class="logrow"><strong>12:00</strong>'+t('停播。九号户来人，问名字能否划掉。','Off air. Someone from No. 9 asked if a name could be crossed out.')+'</div><div class="logrow"><strong>16:00</strong>'+t('点名。照讲桌上的复查底册，只接红圈三户的线路。按户号从小到大，一路一路合上，再按送话。','Roll call. Use the review ledger on the meeting table. Connect only the three circled lines, lowest house number first. Then transmit.')+'</div><p class="hand">'+t('接错就复位。拔了电，照样响。','Reset if you make a mistake. It keeps going with the power off.')+'</p>',
  head+'<h2>'+t('赴宴花名册','Banquet register')+'</h2>'+register(side)+
   (side?'<div class="lastNote">'+t('第四十八席，留给归队的教师。','Seat forty-eight is reserved for the returning teacher.')+'</div><div class="sig">'+t('共四十八人　实到四十七人','48 expected　·　47 present')+'</div>':
   '<p class="annotation">'+t('夹页　小满的字','Loose page · Xiaoman’s handwriting')+'</p><p class="hand">'+t('方老师昨天就被打死了。我问娘，他今天怎么也到席了。娘把我的碗扣了过来。她说，灶上分的肉，就是方老师。','They beat Teacher Fang to death yesterday. I asked Mother how he could be at the banquet today. She turned my bowl upside down. She said the meat from the kitchen was Teacher Fang.')+'</p>'),
  '<div class="composition"><div class="pencilTop">'+t('白石坳小学　四年级　作文','Baishi’ao School　·　Year Four　·　Composition')+'<b>'+t('林小满','Lin Xiaoman')+'</b></div><div class="grade">'+t('甲','A')+'</div><h2>'+t('我的家庭','My Family')+'</h2><div class="lined">'+
   '<p>'+t('我家是富农成分。我娘叫韦秀兰，我哥叫林秋生，在公社小学教书。','Our family is classed as rich peasants. My mother is Wei Xiulan. My brother Lin Qiusheng teaches at the commune school.')+'</p>'+
   '<p>'+t('老师说，好孩子要和坏思想划清界限。我要揭发我娘。','Teacher says good children must draw a clear line against bad thinking. I must expose my mother.')+'</p>'+
   '<p>'+t('我娘晚上不睡觉，在油灯底下缝一本蓝布的小册子。她把册子藏在堂屋相框的后面，不许我说。','At night my mother does not sleep. She sews a little book bound in blue cloth under the oil lamp. She hides it behind the photograph in the main room and says I must not tell.')+'</p>'+
   '<p>'+t('我娘说，哥哥的名字不能写上去。我问她写上去会怎么样。她不说话，把灯吹了。','Mother says my brother’s name must not be written in it. I asked her what happens if it is. She didn’t answer. She blew out the lamp.')+'</p>'+
   '<p>'+t('我哥是好人，他教我认字。','My brother is a good person. He taught me to read. ')+'<span class="struck">'+t('我希望他不要回来。','I hope he never comes back.')+'</span></p></div>'+
   '<p class="redink">'+t('立场坚定。末句删去。','A firm standpoint. Strike the last sentence.')+'</p></div>',
  head+'<h2>'+t('伙房领料账','Kitchen requisitions')+'</h2>'+requisitions()+'<p class="annotation">'+t('生猪存栏　零。','Live pigs in stock: none.')+'</p><div class="sig">'+t('经手人　（空）','Received by — (blank)')+'</div><p class="hand">'+t('四十八份，按成分分。贫下中农先吃。','Forty-eight portions, served by class. Poor and lower-middle peasants eat first.')+'</p>'
 ][id]
}
export function docView(id,side,first,fromJournal){
 const notes=[
  t('三年前，我离开白石坳去公社小学教书。今天早上，娘的信送到了学校。纸上只有一行字。','I left Baishi’ao three years ago to teach at the commune school. Mother’s letter reached me this morning. Just one line.'),
  t('这本簿子，还是我当年带回来的。里屋那把锁也还在。','I brought this book home years ago. The lock on the chest is still there.'),
  t('铜钥匙夹在纸里，齿缝里都是粉笔灰。','There’s a key folded into the paper. Chalk dust between the teeth.'),
  t('十三日。娘写信给我的前三天，大队就把我回来的日子定好了。','The thirteenth. They decided the day I would come back three days before Mother wrote.'),
  t('播音间里有两张桌子。贴着黑板的那张桌上，灯还亮着。','There are two desks in the broadcast room. The lamp under the chalkboard is still burning.'),
  side?t('我的名字，写得比别人的都重。纸快破了。','They pressed hard enough writing my name to tear the paper.'):t('这张纸叠得很小，缝在书脊里。','This scrap of paper was folded small, sewn into the spine.'),
  t('批语的红墨水往右上挑。和我改作业的笔迹，一模一样。','The red ink slants up to the right at the end of each stroke. Exactly like my hand when I mark homework.'),
  t('九号户。我家。','Household No. 09. My family.')
 ]
 const mandatory=id===5&&!side&&!fromJournal
 return '<div class="inspection"><div class="sheetWrap"><article class="sheet d'+id+' '+(side?'verso':'')+'">'+documentText(id,side)+'</article></div><aside class="margin"><div class="eyebrow">'+smallNum(docOrder.indexOf(id)+1)+'　/　08　　'+locationNames()[id]+'</div><h2>'+archiveTitles()[id]+'</h2><p>'+notes[id]+'</p>'+ (id===2&&!fromJournal?'<div class="picked">'+t('已收好　·　大队部钥匙','Acquired · Office key')+'</div>':'')+
 '<div class="actions">'+(id===0?cmd('flip',side?t('看信纸','Read letter'):t('翻看信封','See envelope'),'ghost'):id===5?cmd('flip',side?t('翻回前页','Previous page'):t('翻到末页','Turn to final page'),mandatory?'primary':'ghost'):'')+
 (!mandatory?cmd('back',first?t('收信进村','Enter the village'):fromJournal?t('回到笔记','Back to notebook'):t('收起','Put away'),'primary'):'')+'</div><div class="keyboardHint">'+(mandatory?k('E')+' '+t('翻页','Turn page'):k('E')+' '+t('收起','Close'))+'</div></aside></div>'+(first||mandatory?'':back())
}
export function photoView(s,side){
 const num=s.photo
 const loose=s.recovered&&!s.taken
 const text=[t('从左往右，小满、娘，还有我。那年照相花了娘半个月的工分。','From the left, Xiaoman, Mother, then me. The picture cost Mother two weeks of work points.'),t('小满呢？露出来的墙上，连个影子也没有。','Where is Xiaoman? No shadow on the wall where she stood.'),t('这回，娘也走了。','Now Mother is gone too.'),t('那天，我们三个都来了。','All three of us were there that day.')][num]
 if(loose)return '<div class="inspection"><div class="photoWrap"><div class="photo"><img src="'+picture('family'+num)+'" alt="Family portrait"></div></div><aside class="margin"><div class="eyebrow">'+t('林家　·　堂屋','LIN HOME　/　MAIN ROOM')+'</div><h2>'+t('全家福','Family portrait')+'</h2><p>'+text+'</p><p class="picked">'+t('已抽出　·　赴宴花名册','Recovered · Banquet register')+'</p><div class="actions">'+cmd('inspectRoll',t('翻开名册','Open register'),'primary')+'</div><div class="keyboardHint">'+k('E')+' '+t('翻开名册','Open register')+'</div></aside></div>'+back()
 return '<div class="inspection"><div class="photoWrap">'+(side?'<div class="photoBack"><p>'+t('一九六四年　冬','Winter, 1964')+'</p><p>'+t('左起　小满　娘　秋生','From left — Xiaoman, Mother, Qiusheng')+'</p>'+(s.called&&!s.taken?'<div class="lip">'+t('赴宴花名册','Banquet register')+'</div>':'')+'</div>':'<div class="photo"><img src="'+picture('family'+num)+'" alt="Family portrait"></div>')+'</div><aside class="margin"><div class="eyebrow">'+t('林家　·　堂屋','LIN HOME　/　MAIN ROOM')+'</div><h2>'+t('全家福','Family portrait')+'</h2><p>'+(side?(s.called&&!s.taken?t('相框的衬纸松了。后面压着一本薄薄的蓝布册子。','The backing is loose. There’s a thin blue book wedged beneath it.'):t('铅笔写的名字，还一个都没少。','The names are still there in pencil.')):text)+'</p><div class="actions">'+cmd('flip',side?t('看正面','View front'):t('翻到背面','Turn over'),side&&s.called&&!s.taken?'ghost':'primary')+(side&&s.called&&!s.taken?cmd('take',t('抽出名册','Take register'),'primary'):cmd('back',t('放回','Put back'),'ghost'))+'</div></aside></div>'+back()
}
export function cupView(s,i,bottom){
 const desc=[t('小满总嫌燕子飞反了。有一年，她想把这两只燕子画到我的教案上。','Xiaoman thought the swallows were flying the wrong way. She once tried to draw them on my lesson plans.'),t('娘用了十几年的红梅缸。杯把上缠过一圈棉线，怕烫着手。','Mother wrapped the handle in cotton so she wouldn’t burn her fingers.'),t('我离家时没带走它。杯口磕掉的那点蓝，还是老样子。','I left mine here when I went away. The same chip in the blue rim.')][i]
 return '<div class="inspection"><div class="objectStage" id="objectStage"></div><aside class="margin"><div class="eyebrow">'+t('林家　·　搪瓷缸','LIN HOME　/　ENAMELWARE')+'</div><h2>'+cupNames()[i]+'</h2><p>'+desc+'</p>'+(bottom?'<p class="picked">'+t('缸底刻着　','Number scratched into the base　')+cupNums[i]+'</p>':'')+'<div class="actions">'+cmd('flip',bottom?t('翻回正面','View front'):t('翻看缸底','Check the base'),bottom?'ghost':'primary')+cmd('back',t('放下','Put down'),bottom?'primary':'ghost')+'</div></aside></div>'+back()
}
function evidence(s){
 return '<div class="evidence">'+(s.sawPhoto?'<div>'+t('合影左起　小满　娘　秋生','From left　Xiaoman · Mother · Qiusheng')+'</div>':'')+'<div>'+[2,0,1].map(i=>cupNames()[i]+' '+(s.cups&(1<<i)?cupNums[i]:'?')).join('　 ')+'</div></div>'
}
export function lockView(s,selected=0){
 return back()+'<div class="puzzle"><div class="eyebrow">'+t('林家　/　里屋','LIN HOME　/　BEDROOM')+'</div><h2>'+t('樟木箱','Camphor chest')+'</h2><div class="lock"><div class="hasp"></div><div class="brass"><i></i>'+s.dials.map((v,i)=>'<div class="wheel '+(i===selected?'selected':'')+'">'+cmd('inc'+i,(v+1)%10,'prev','aria-label="+"')+cmd('inc'+i,v,'digit')+cmd('dec'+i,(v+9)%10,'next','aria-label="−"')+'</div>').join('')+'<i></i></div></div><div class="puzzlemsg" id="puzzlemsg"></div>'+evidence(s)+'<div class="actions">'+cmd('clue',t('看算术簿','Read exercise book'),'ghost')+cmd('unlock',t('试着开锁','Try the lock'),'primary')+'</div><div class="keyboardHint">'+t('点击转轮或用方向键调节　·　数字键输入　·　回车试锁','Click or use arrow keys to turn · Type digits · Enter to try')+'</div></div>'
}
export function boardView(s){
 return back()+'<div class="puzzle station"><div class="eyebrow">'+t('白石坳大队　/　播音间','BRIGADE OFFICE　/　CONTROL ROOM')+'</div><h2>'+t('有线广播机','Wired broadcast console')+'</h2><div class="apparatus"><div class="panel"><div class="stripes"></div><div class="dialmeter"></div><div class="stripes"></div><div class="toggles">'+circuitNames().map((n,i)=>{
  const index=s.plugs.indexOf(i)
  return cmd('sw'+i,'<b>'+(index<0?'':index+1)+'</b><i></i><span>'+n+'</span>','toggle '+(index>=0?'on':''),'aria-pressed="'+(index>=0)+'"')
 }).join('')+'</div></div></div><div id="puzzlemsg" class="puzzlemsg">'+t('依次合上三路，再按送话。','Connect three lines in order, then transmit.')+'</div><div class="actions">'+cmd('chart',t('查底册','Ledger'),'ghost')+cmd('log',t('查交班簿','Log'),'ghost')+cmd('reset',t('复位','Reset'),'ghost')+cmd('transmit',t('送话','Transmit'),'primary')+'</div><div class="keyboardHint">'+t('数字键 1 – 4 合闸　·　退格键复位　·　回车送话','1 – 4 switch lines · Backspace to reset · Enter to transmit')+'</div></div>'
}
export function journal(s,help){
 const [n,ch]=chapter(s)
 return back()+'<div class="journal"><section><div class="eyebrow">'+t('一九六八　/　七月十八日','18 JULY　/　1968')+'</div><h2>'+t('随身笔记','Field notebook')+'</h2><p class="jc">'+n+'　'+ch+'</p><p>'+goal(s)+'</p>'+(s.chest?'<p class="keyline">'+t('随身物件　·　大队部铜钥匙','Key item · Brass office key')+'</p>':'')+(s.sawPhoto||s.cups?evidence(s):'')+(s.lastInfo?'<div class="heard">'+t('上次广播　','Last broadcast　')+speech(s.lastInfo,s.lastLine)+'</div>':'')+cmd('hint',help?t('合上提示','Hide hint'):t('给我一点提示','Show a hint'),'textlink')+(help?'<p class="help">'+hint(s)+'</p>':'')+'</section><section><p class="fileTitle">'+t('收存的纸页','Collected documents')+'　 <small>'+smallNum(s.docs.toString(2).replace(/0/g,'').length)+' / 08</small></p>'+docOrder.map((i,n)=>cmd('read'+i,'<i>'+smallNum(n+1)+'</i><b>'+(s.docs&(1<<i)?archiveTitles()[i]:'······')+'</b><small>'+locationNames()[i]+'</small>','file',s.docs&(1<<i)?'':'disabled')).join('')+'<div class="keyboardHint">'+k('J')+' '+t('合上笔记','Close notebook')+'</div></section></div>'
}

