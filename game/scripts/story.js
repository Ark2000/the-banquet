export let english=false
export const lang=b=>{english=!!b;document.documentElement.lang=english?'en':'zh-CN'}
export const t=(cn,en)=>english?en:cn
export const initial=()=>({
 version:4,stage:0,photo:0,cups:0,sawPhoto:false,sawBack:false,docs:1,
 home:false,entry:false,still:false,chest:false,door:false,office:false,hall:false,
 hallActive:false,radio:false,frameHeard:false,taken:false,loop:false,ending:'',visits:0,
 sceneTime:0,side:[],dials:[0,0,0],plugs:[],at:[0,15.12,0,.04],lastInfo:'',
 boardErrors:0,lockErrors:0,
 school:false,kitchen:false,schoolHeard:false,essay:false,called:false,chalk:false,sawChalk:false,rang:false,inHall:false
})
export const defaultSettings=()=>({en:false,quality:1,brightness:1,volume:.78,sensitivity:1,motion:true,subs:true,tips:true,invert:false})
export const archiveTitles=()=>[
 t('娘寄来的信','Mother’s letter'), t('小满的算术簿','Xiaoman’s exercise book'),
 t('大队部的收条','The receipt'),t('成分复查底册','Class review ledger'),
  t('广播交班簿','Broadcast log'),t('赴宴花名册','Banquet register'),
 t('小满的作文','Xiaoman’s composition'),t('伙房领料账','Kitchen requisitions')
]
// Papers are numbered in the order the walk usually finds them.
export const docOrder=[0,1,2,3,4,6,7,5]
export const locationNames=()=>[t('村口','Village gate'),t('林家堂屋','Family home'),t('樟木箱','Camphor chest'),t('大队部','Brigade office'),t('播音间','Broadcast room'),t('相框背后','Behind the photograph'),t('小学讲台','Schoolroom desk'),t('伙房库房','Kitchen storeroom')]
export const cupNames=()=>[t('双燕缸','Swallows'),t('红梅缸','Plum blossom'),t('蓝边缸','Blue rim')]
export const cupNums=[4,7,2]
export const circuitNames=()=>[t('石桥','Bridge'),t('井台','Well'),t('粮房','Granary'),t('林家','Lin home')]
export const sequence=[1,3,0]
export function chapter(s){
 if(s.loop)return ['Ⅶ',t('离乡','Leaving Home')]
 if(s.stage===3)return ['Ⅵ',t('赴宴','The Banquet')]
 if(s.stage===2)return s.essay||s.called?['Ⅴ',t('筹备','Preparations')]:['Ⅳ',t('教育','Education')]
 if(s.stage===1)return ['Ⅲ',t('成分','Classification')]
 if(s.home)return ['Ⅱ',t('家书','A Letter Home')]
 return ['Ⅰ',t('归乡','Homecoming')]
}
export function goal(s){
 if(s.loop)return t('再从村口走一次，或去祠堂入席。','Try leaving again, or take your seat in the ancestral hall.')
 if(s.stage===3)return t('趁广播停下来，往村口走。','Go back to the village gate while the line is quiet.')
 if(s.recovered&&!s.taken)return t('相框里抽出的名册还没读完。','Finish reading the register from the picture frame.')
 if(s.called&&!s.frameHeard)return t('听广播。','Listen to the loudspeaker.')
 if(s.called)return t('回林家，查看全家福背后。','Go home and look behind the family portrait.')
 if(s.essay)return s.kitchen?t('在伙房的库房里找领料账。','Find the requisition book in the kitchen storeroom.'):t('去北院东边的大队伙房。','Go to the brigade kitchen on the east side of the north yard.')
 if(s.radio&&!s.schoolHeard)return t('听广播点名，留意九号户。','Listen to the roll call for household No. 9.')
 if(s.radio)return s.school?t('在讲台上找小满的作文。','Find Xiaoman’s composition on the teacher’s desk.'):t('穿过晒谷坪北墙的小门，去小学。','Go through the small gate in the north wall to the school.')
 if(s.office){
   if(!(s.docs&8))return t('查看大队部讲桌上的底册。','Check the ledger on the meeting table.')
   if(!(s.docs&16))return t('在播音间找交班簿。','Find the shift log in the broadcast room.')
   return t('按交班簿的要求，接通三路广播。','Use the log and ledger to connect three lines.')
 }
 if(s.door)return t('进大队部，找出名单。','Enter the brigade office. Find the list.')
 if(s.chest)return t('带着钥匙，去晒谷坪对面的大队部。','Use the key at the brigade office across the square.')
 if(!s.home)return t('沿村路进晒谷坪，回左手边的林家。','Cross the square to your family home on the left.')
 if(!(s.docs&2))return t('看看堂屋饭桌上小满留下的本子。','Read the exercise book on the dining table.')
 if(!s.sawPhoto)return t('看墙上的全家福，记下三人的次序。','Check the family portrait for the order of the three names.')
 if(s.cups!==7)return t('找齐三只搪瓷缸，翻看缸底的号码。','Check the numbers under all three enamel mugs.')
 return t('到里屋去，按合影的次序开樟木箱。','Open the bedroom chest using the portrait order.')
}
export function hint(s){
 if(s.stage===3)return t('沿村路往南，穿过村口的瓦门楼。祠堂的门也开了，第四十八席上摆着写你名字的座牌。','Head south down the lane through the tiled gateway. The ancestral hall doors are open too. Your place card is at seat forty-eight.')
 if(s.called)return t('回家后对准墙上相框，查看相片并翻到背面。','At home, examine the framed picture on the back wall and turn it over.')
 if(s.essay)return s.kitchen?t('面朝灶台时，右手隔墙后是库房。账本在油灯旁的小桌上。','Facing the stove, the storeroom is behind the partition on your right. The ledger is on the small desk by the lamp.'):t('北院里挂“白石坳大队伙房”木牌的那间，就在小学对面。','The kitchen is opposite the school, under the sign reading 白石坳大队伙房.')
 if(s.radio)return s.school?t('作文本在黑板前的讲桌上，压在一摞本子最上面。','The composition is on top of the pile on the teacher’s desk in front of the blackboard.'):t('晒谷坪北墙右端有扇挂“闲人免进”的小门，现在开了。小学在北院左手边。','The small gate at the right end of the square’s north wall is open now. The school is on the left of the north yard.')
 if(s.office){
  if(!(s.docs&8))return t('讲桌正中偏左有张红线表格。','The ledger is just left of the microphone at the front of the meeting room.')
  if(!(s.docs&16))return t('面向讲桌时，右手隔间的窗下有张桌子。','Facing the meeting table, go right through the partition and turn toward the window.')
  return s.boardErrors>=2?t('红圈圈了四号、九号、十七号。依次接井台、林家、石桥，再送话。','The marked households are 04, 09 and 17. Connect Well, Lin home, then Bridge, and transmit.'):t('只读底册上画了红圈的行。按户号从小到大，依次按下对应地点的开关。','Read the circled rows only. Switch on those locations in ascending order of house number.')
 }
 if(s.chest)return t('过了广播杆，推开挂有白石坳大队部木牌的双扇门。','Walk past the loudspeaker pole to the double doors beneath the long white sign.')
 if(!s.home)return t('走过瓦门楼向左。林家门边挂着蓝底白字的九号牌。','Through the village gate, turn left. Look for the blue plate marked 九号 by the open door.')
 if(!(s.docs&2))return t('进门后看左边的饭桌，靠近带红封皮的算术簿。','Look left after you enter. The red exercise book is among the bowls.')
 if(!s.sawPhoto)return t('正对老屋大门，油灯上方有张三人合影。','The portrait hangs above the oil lamp, opposite the door.')
 if(s.cups!==7){
  const missing=[t('里屋窗下的书桌','the bedroom window desk'),t('堂屋的饭桌','the dining table'),t('堂屋靠砖墙的矮柜','the low cabinet against the brick wall')].filter((_,i)=>!(s.cups&(1<<i)))
  return t('再去找找','Check ')+missing.join(t('、',', '))+t('。拿起搪瓷缸后记得翻到底面。','. Turn each mug over.')
 }
 return s.lockErrors>=2?t('从左到右，小满四号，娘七号，我二号。','Left to right, Xiaoman 4, Mother 7, me 2.'):t('合影从左至右是小满、娘、我。小满用双燕缸，娘用红梅缸。','The photo shows Xiaoman, Mother, then you. Xiaoman used the swallow mug, Mother the plum blossom one.')
}
export function actionName(id,s){
 const names={
  calendar:t('日历','Wall calendar'),bed:t('小满的床','Xiaoman’s bed'),mic:t('话筒','Microphone'),
  home:t('九号门牌','House No. 9'),meal:s.stage===3?t('我的座牌','My place card'):s.stage===2?t('蓝边缸','My blue-rimmed mug'):t('没动过的饭菜','Untouched food'),
  well:t('井口','The well'),speaker:t('广播接线盒','Relay box'),horn:t('高音喇叭','Loudspeaker'),
  posters:t('大字报','Big-character posters'),slogan:t('墙上的标语','Painted slogan'),
  leave:t('离开白石坳','Leave Baishi’ao'),photo:t('全家福','Family portrait'),
  chest:s.chest?t('打开的樟木箱','Open chest'):t('樟木箱的铜锁','Brass lock'),
  door:s.chest?t('用钥匙开门','Use the office key'):t('大队部的门锁','Office padlock'),
  radio:s.radio?t('重听点名','Replay roll call'):t('有线广播机','Wired broadcast console'),
  gate:t('上锁的小门','Chained gate'),blackboard:t('黑板','Blackboard'),desk:t('小满的课桌','Xiaoman’s desk'),
  tipbox:t('检举箱','Denunciation box'),bell:t('上课铃','School bell'),wok:t('盖着的大锅','Covered wok'),
  stove:t('灶膛','Firebox'),block:t('砧板','Chopping block'),tags:t('饭牌','Meal tags'),
  hallDoor:t('祠堂大门','Hall doors'),plaque:t('祠堂牌匾','Hall plaque'),altar:t('蒙着红布的神台','Shrouded altar'),
  seat:t('我的座牌','My place card')
 }
 if(id==='meal'&&s.stage===3)return t('空着的长桌','Empty table')
 if(id?.startsWith('doc'))return archiveTitles()[+id[3]]
 if(id?.startsWith('cup'))return cupNames()[+id[3]]
 return names[id]||''
}
export function thoughts(id,s){
 return ({
  calendar:t('七月十八。下面的纸全撕光了。','July eighteenth. Someone tore out every page after today.'),
  bed:t('她睡前把鞋尖朝外放，早上就能第一个跑到学校。','She points her shoes toward the door so she can be first to school.'),
  mic:s.hallActive?t('话筒是凉的。','The microphone is cold.'):t('话筒底下有一行小字。代人答到，按同案处理。','Scratched into the base. Answer in someone’s place and you share their case.'),
  home:t('九号。去年我走的时候，这块牌还是木头的。','No. 9. It was a wooden plate when I left last year.'),
  well:t('绳子是湿的。桶却放在井外。','The rope is wet. The bucket is on the ground.'),
  meal:s.stage===3?t('这桌上没有我的座牌。广播说了，我的席在祠堂。','My place card isn’t here. The loudspeaker said my seat is in the ancestral hall.'):s.stage===2?t('蓝边上这个豁口……我刚才把它放回家里的矮柜了。','That chip in the blue rim… I put this back on the cabinet at home.'):t('每桌少了一双筷子。','One pair of chopsticks is missing from each table.'),
  posters:t('一张压着一张。最底下那张，露出了我娘的姓。','Layer upon layer. Underneath them all I can just make out Mother’s surname.'),
  speaker:t('封条盖着昨天的日期。接线盒里有东西在响。','The seal is dated yesterday. Something is clicking behind it.'),
  horn:s.stage<2?t('隔着两道山，在学校也能听见这对喇叭。','We could hear these horns at school, two hills away.'):t('电线断了一截。声音是从哪儿来的？','The wire has snapped. Where is that voice coming from?'),
  slogan:[t('抓革命，促生产。红漆已经晒白了。','“Grasp revolution, promote production.” The paint is sun-bleached.'),t('革命群众必须提高警惕。谁刷的？','“Revolutionary masses, stay vigilant.” Who painted this?'),t('外来人员必须接受审查。我在这儿住了二十年。','“All outsiders must be investigated.” I lived here for twenty years.'),t('林秋生，请入席。最后一笔还在往下淌。','“Lin Qiusheng, take your seat.” The last stroke is still wet.')][s.stage],
  door:t('挂着一把铜锁。娘以前替大队保管过钥匙。','A brass padlock. Mother used to look after the office keys.'),
  leave:t('还没见着娘。','I haven’t found Mother yet.'),
  chest:t('箱子底下只剩几根白头发。','A few strands of white hair are all that remain.'),
  first:t('娘？小满？','Ma? Xiaoman?'),
  square:t('今天怎么连一声狗叫都没有。','Not even a dog barking.'),
  key:t('钥匙上刻着三个字。大队部。','Three characters are cut into the key. Brigade Office.'),
  changed:t('进村时，墙上写的是这句话吗？','Were those the words on the wall when I arrived?'),
  meeting:t('凳子还在响。','I can still hear the benches scraping.'),
  back:t('照片背面，压着一角蓝布。','A corner of blue cloth sticks out behind the print.'),
  loop:t('我明明已经走出去了。','I was already outside.'),
  clues:t('还差一页记录。先翻翻身上的笔记。','There’s a record missing. Check the field notebook.'),
  still:t('蝉声停了。','The cicadas have stopped.'),
  gate:t('门上缠着铁链。后面是小学和伙房，平常不让社员进。','A chain across the gate. The school and kitchen are back there. Commune members aren’t allowed through.'),
  schoolIn:t('一个人也没有。粉笔灰还飘在半空。','Nobody here. Chalk dust is still hanging in the air.'),
  blackboard:t('七月十七日。我的家庭。这题目我也出过。','The seventeenth of July. “My Family.” I have set that title myself.'),
  board2:t('我一直背对着它。谁写的？','I had my back to it the whole time. Who wrote that?'),
  desk:t('桌面上刻着“林小满”，又被人用小刀刮掉了。抽屉里只有半截铅笔。','“Lin Xiaoman” is carved into the lid and scratched out with a knife. Half a pencil in the drawer.'),
  tipbox:t('投信口塞得满满的。最上面一张，是小孩子的字。','The slot is stuffed full. The paper on top is in a child’s handwriting.'),
  bell:s.rang?t('这回，没有人站起来。','This time nobody stands.'):t('铃舌上缠着红布。','A strip of red cloth is wound around the clapper.'),
  kitchenIn:t('刀声停了。砧板上的刀还在晃。','The chopping has stopped. The cleaver is still rocking on the block.'),
  wok:t('锅盖烫手，底下在翻滚。我没有揭开。','The lid is too hot to touch. Something is boiling underneath. I leave it closed.'),
  stove:t('柴是刚添的。火烧得正旺，屋里却闻不到一点饭菜味。','The wood was just added. The fire is roaring, yet the room smells of nothing at all.'),
  block:t('砧板刷得发白，一点血丝也没有。太干净了。','The block has been scrubbed white. Not a trace of blood. Too clean.'),
  tags:t('四十七块红牌写着已领。第四十八块是白的，上面是我的名字。','Forty-seven red tags read “Collected”. The forty-eighth is white. It has my name on it.'),
  hallDoor:s.stage===3?t('门开着。','The doors are open.'):t('门从里面闩上了。门缝里全是人声，像在等谁。','Barred from inside. Through the crack, a full room of voices, as if waiting for someone.'),
  plaque:t('“韦氏宗祠”。破四旧的纸条只糊住了一半。娘也姓韦。','“Wei Clan Ancestral Hall.” The Smash the Four Olds notice only covers half of it. Mother is a Wei.'),
  altar:t('祖宗牌位都蒙上了红布。布底下一共四十八块。','The ancestral tablets are shrouded in red. Forty-eight of them under the cloth.'),
  hallIn:t('一个人也没有。满桌的菜还冒着热气。','Nobody. Every dish on every table is still steaming.'),
  chalk:t('身后有粉笔的声音。','Chalk, scratching somewhere behind me.')
 })[id]||''
}
// Times are measured against the embedded, processed PA recordings.
export const cues={
 call:[
  [0,'白石坳大队广播站。','Baishi’ao brigade station.'],
  [2.72,'各生产队请注意。','Attention, all production teams.'],
  [5.2,'今天下午四点，在晒谷坪集合。','Assemble at the threshing ground at four this afternoon.'],
  [9.47,'各户自带碗筷。','Bring your own bowls and chopsticks.']
 ],
 order:[
  [0,'通知。','Notice.'],
  [1.72,'外出人员一律到大队部登记。','Anyone returning must register at the brigade office.'],
  [6.14,'各家各户，不许代人答到。','No one may answer for another person.']
 ],
 meeting:[
  [0,'同志们！现在开会。','Comrades! The meeting is called to order.'],
  [3.9,'革命群众，必须提高警惕！','Revolutionary masses, stay vigilant!'],
  [7.6,'一个也不能漏掉！','Do not miss a single person!']
 ],
 roll:[
  [0,'下面点名。','Roll call.'],
  [3.37,'四号，秦玉珍。','Four, Qin Yuzhen.'],
  [6.58,'九号，韦秀兰。','Nine, Wei Xiulan.'],
  [9.88,'十七号，方守义。','Seventeen, Fang Shouyi.']
 ],
 frame:[
  [0,'九号户的家属听着。','Family of No. 9, listen.'],
  [3.03,'请把老屋相框背后的赴宴花名册交出来。','Hand over the banquet register hidden behind the photograph at home.']
 ],
 last:[
  [0,'最后一位。','Our final guest.'],
  [2.47,'林……','Lin…'],
  [3.5,'林、秋……','Lin, Qiu…'],
  [4.45,'林、秋、生。','Lin, Qiu, Sheng.'],
  [6.02,'林秋生老师。','Teacher Lin Qiusheng.'],
  [8.71,'请到祠堂，入席。','Come to the ancestral hall and take your seat.']
 ],
 school:[
  [0,'林小满的作文，还没有交。','Lin Xiaoman has not handed in her composition.'],
  [4.3,'林秋生老师，请到学校来。','Teacher Lin Qiusheng, come to the school.']
 ],
 kitchen:[
  [0,'伙房注意。','Kitchen, attention.'],
  [2.31,'今晚四十八份，一份也不能少。','Forty-eight portions tonight. Not one short.']
 ],
 recite:[[0,'〔 隔墙传来孩子们齐声背诵：下定决心，不怕牺牲…… 〕','[ Children reciting in unison: “Be resolute, fear no sacrifice…” ]']],
 greet:[[0,'〔 凳子齐刷刷往后一推 〕','[ Rows of benches scrape back at once ]'],[.62,'老——师——好——','Good——after——noon——teacher——']],
 chop:[[0,'〔 伙房里有人在剁东西 〕','[ Someone is chopping in the kitchen ]']],
 murmur:[[0,'〔 祠堂里人声嘈杂，碗筷相碰 〕','[ Voices and clinking bowls inside the hall ]']],
 name:[[0,'林秋生。','Lin Qiusheng.']],
 count:[[0,'报到的同志，','Comrades reporting in,'],[2.44,'请把自己的名字，念一遍。','read your own name aloud.']],
 here:[[0,'到！','Present!']],
 outside:[[0,'林秋生同志。','Comrade Lin Qiusheng.'],[2.85,'你走错方向了。','You are going the wrong way.']],
 empty:[[0,'今天，全员到齐。','Everyone is present today.']],
 step:[[0,'〔 隔墙传来脚步声 〕','[ Footsteps in the next room ]']],
 clap:[[0,'〔 满屋掌声 〕','[ Applause fills the hall ]']]
}
// Captions for sound effects rather than the loudspeaker.
export const effects=['step','clap','here','recite','greet','chop','murmur']
export function speech(id,limit=Infinity){
 const parts=(cues[id]||[]).slice(0,limit+1)
 return parts.filter((line,i)=>id!=='last'||i===0||i>2||i===parts.length-1)
    .map(line=>t(line[1],line[2])).join(t('',' '))
}
