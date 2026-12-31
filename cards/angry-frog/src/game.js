// Each album entry is also a discoverable move. Hints never depend on randomness.
const stickers = {
  smug:['佛系本蛙','初次见面'], wink:['独眼蛙','点一下眼睛'], squish:['压扁了','轻拍两眼中间'],
  pout:['气鼓鼓','戳戳脸颊'], tongue:['略略略','点一下嘴巴'], dizzy:['晕头转向','左右来回晃三次'],
  stretch:['橡皮脸','往旁边扯脸颊'], long:['大舌头','拽着嘴巴往外拉'], lift:['起飞了','拎着脑袋往上提'],
  belly:['打嗝啦','戳戳肚子'], balloon:['一肚子气','按住它不松手'], slap:['脸都歪了','从肚皮横着划过去'],
  laugh:['笑到飙泪','用羽毛挠它'], catch:['一口吞','放一只苍蝇'], ring:['吵醒了','让闹钟响起来'],
  sour:['酸掉牙','喂一片柠檬'], sleep:['装睡中','同一招连用三次'], wake:['起床气','趁装睡敲闹钟'],
  sneeze:['阿嚏！','把羽毛拖到眼睛'], shock:['酸到灵魂','趁吐舌头喂柠檬'], chase:['拍蚊子','趁它大笑放苍蝇'],
  shrug:['就这？','在它旁边点空白'], glare:['忍住了','把怒气攒到七成'], fire:['气炸了','惹到怒气值满格'],
  suck:['拔不下来','试试皮搋子'], sock:['生化危机','送上一只臭袜子'], horn:['耳朵呢','试试大喇叭'], pepper:['喷火蛙','喂它一根辣椒'],
  shave:['光可鉴蛙','给它推个头'], bomb:['爆炸头','点燃炸弹'], freeze:['冰封蛙','送一块冰'], work:['打工蛙','通知它加班'],
  ufo:['外星来客','召唤飞碟'], bolt:['外焦里嫩','召唤雷云'], hole:['时空扭曲','打开黑洞'], rock:['安全第一','扔一颗陨石'],
  phones:['主动降噪','连续敲两次闹钟'], tea:['喝口茶','静静等十秒'], dodge:['我闪！','连续戳两次脸'],
  steam:['冰火两重天','喂完辣椒立刻加冰'], duet:['演唱会','闹钟响时再吹喇叭'], stink:['无法呼吸','先用皮搋子，再上臭袜子'],
  orbit:['宇宙中心','往黑洞里扔陨石'], alien:['信号丢失','飞碟来时召唤雷云'], snow:['冰沙蛙','用电推剪刨冰块'],
  bald:['一毛不剩','把爆炸头推掉'], quit:['不干了！','用炸弹炸掉加班通知'], chef:['酸辣蛙','柠檬配辣椒']
}
const actions = {
  wink:[3,'另一只还能看。','单眼也很帅。'], squish:[3,'矮一点也挺好。','再拍就要发芽了。'],
  pout:[4,'你手好凉。','我脸又不是面团。'], tongue:[3,'略略略～','抓不到，嘿嘿。'],
  dizzy:[7,'谁把地球转了？','你怎么变成仨了…'], stretch:[6,'松手会弹到你哦。','这边脸够长了！'],
  long:[6,'唔唔唔唔！','还给窝！'], lift:[5,'这就是飞的感觉？','我想下班，不是上天。'],
  belly:[3,'嗝。','午饭差点出来了。'], balloon:[6,'我是一只河豚。','别按啦，要漏气了！'],
  slap:[6,'好大的风。','发型乱了。'], laugh:[4,'哈哈哈别停！','左边也挠挠！'],
  catch:[3,'谢谢款待。','还有饭后甜点吗？'], ring:[5,'我今天休假！','闹钟也得休息吧。'],
  sour:[5,'嘶——好酸！','谁把太阳切片了？'], wake:[13,'我才刚睡着！！','我的美梦啊！'],
  sneeze:[8,'阿——嚏！','鼻子也跟着痒！'], shock:[12,'舌头！麻！了！','酸到脚趾头了！'],
  chase:[11,'笑着吃会呛到！','给我站住！'], shrug:[1,'点歪了吧？','那边有什么吗？']
}
const tools = ['羽毛','苍蝇','闹钟','柠檬','皮搋子','臭袜子','大喇叭','辣椒','电推剪','炸弹','冰块','加班单','飞碟','雷云','黑洞','陨石']
const shelves = ['日常','怪招','离谱','宇宙']
const toolMoves = ['laugh','catch','ring','sour','suck','sock','horn','pepper','shave','bomb','freeze','work','ufo','bolt','hole','rock']
Object.assign(actions,{
  suck:[4,'给我的脸通风？','我又没堵！'], sock:[5,'你几百年没洗了？','鼻子先下班了。'],
  horn:[4,'听见啦，隔壁也听见啦。','大声点，我没戴耳朵。'], pepper:[5,'微辣？你管这叫微辣？','给我冰！快！'],
  shave:[2,'本来也没几根。','这发型，省洗发水。'], bomb:[4,'谢谢，正想烫头。','这发量我很满意。'],
  freeze:[3,'冰箱里还挺凉快。','我…牙…没…抖…'],work:[6,'我一只蛙也要加班？','这班非加不可吗？'],
  ufo:[3,'包接送？待遇不错。','去火星也是上班吗？'],bolt:[4,'满电，能再躺三天。','内心毫无波澜。'],
  hole:[4,'转得我有点饿。','谁把世界拧歪了？'],rock:[4,'小场面，戴好安全帽。','这石头有点重。'],
  steam:[12,'我熟了吗？','一冷一热，锅都裂了！'],duet:[10,'谁点的双重奏？！','我的耳朵在辞职。'],
  stink:[12,'这下躲都躲不掉！','快拔下来啊！'],orbit:[12,'别拿我当太阳！','我有自己的引力了。'],
  alien:[11,'怎么还换了只蛙？！','信号不好，送错了。'],snow:[10,'我不是刨冰机！','别加糖！'],
  bald:[12,'刚烫的头！还给我！','一根都不留啊！'],quit:[12,'这班，谁爱上谁上！','我现在就辞职！'],
  chef:[11,'别往锅里加我！','这锅汤好眼熟。']
})
// The first move opens a brief window for one particular follow-up.
const chains={
  sleep:['ring','wake','睡着了？快敲闹钟！'],tongue:['sour','shock','趁它吐舌头，喂片柠檬！'],
  long:['sour','shock','趁它吐舌头，喂片柠檬！'],laugh:['catch','chase','笑得正开心，放只苍蝇！'],
  pepper:['freeze','steam','快去「离谱」里找冰块！'],ring:['horn','duet','「怪招」里的喇叭也来凑个热闹'],
  suck:['sock','stink','用臭袜子给它加点料！'],hole:['rock','orbit','把陨石也扔进去！'],
  ufo:['bolt','alien','飞碟怕打雷吗？'],freeze:['shave','snow','用电推剪刨点冰？'],
  bomb:['shave','bald','新发型？快拿电推剪！'],work:['bomb','quit','炸掉那张加班单！'],
  sour:['pepper','chef','再来点「怪招」里的辣椒！']
}
const clamp = (n,lo,hi)=>Math.max(lo,Math.min(hi,n))
const dist = (a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
function layout(h){
  const k=clamp((h-610)/210,0,1), bottom=h-68-8*k
  const scale=Math.min(1.065,(h-343)/404)
  const floor=bottom-159-28*k
  const top=floor-228*scale
  const meter=105+23*k
  return {h,tabs:h-30,logo:44+17*k,meter,tools:bottom-52,hint:bottom-130-8*k,
    floor,scale,bubble:(meter+top)/2-4,bookY:h/2-228}
}
class FrogGame {
  constructor(data={},save=()=>{},sound=()=>{}){
    this.seen=new Set(['smug',...(data.seen||[]).filter(key=>key in stickers)])
    this.muted=!!data.muted
    this.save=()=>save({seen:[...this.seen],muted:this.muted})
    this.sound=name=>{if(!this.muted)sound(name)}
    this.t=0; this.resize(844); this.reset()
  }
  resize(h){this.l=layout(h);this.cancel()}
  reset(master=false){
    this.master=master;this.combos=new Set();this.teaTime=false
    this.cancel()
    this.page=null;this.preview=null;this.shelf=0;this.rage=0;this.bar=0;this.count=0
    this.pose='smug';this.since=0;this.quiet=0;this.last=[];this.times={}
    this.msg=master?'八种连招，才算你赢！':'有本事让我生气呀！';this.fx=[];this.win=false;this.newItem=false
    this.look={x:0,y:0};this.flash=0;this.streak=0
  }
  collect(id){
    if(this.seen.has(id))return
    this.seen.add(id);this.newItem=true;this.save()
  }
  react(id,side=1){
    if(this.win)return
    const chain=chains[this.pose]
    if(chain&&chain[0]===id)id=chain[1]
    const [base,a,b]=actions[id]
    this.streak=this.last[0]===id?this.streak+1:1
    this.release=null;this.count++
    // Repeating a move becomes ineffective. Variety and timed combos break through.
    const repeats=this.last.filter(k=>k===id).length
    const combo=chain&&chain[1]===id
    const fresh=combo&&!this.combos.has(id)
    if(combo)this.combos.add(id)
    const gain=this.master?(fresh?12.5:0):(repeats>=2?0:repeats?Math.ceil(base*.35):base)
    this.times[id]=(this.times[id]||0)+1
    this.last.unshift(id);this.last.length=Math.min(this.last.length,5)
    this.msg=this.times[id]%2?a:b
    this.pose=id;this.side=side;this.quiet=this.since=0;this.teaTime=false
    if(this.streak>=3){
      this.pose='sleep';this.msg=this.streak===3?'这招…看困了…':'呼噜…呼噜…'
    }else if(this.streak===2&&id==='ring'){
      this.pose='phones';this.msg='降噪，启动。'
    }else if(this.streak===2&&id==='pout'){
      this.pose='dodge';this.msg='嘿！我躲！'
    }else if(this.master&&combo&&!fresh)this.msg='这组连招用过啦！'
    else if(!gain&&!this.master)this.msg='这招我已经免疫了。'
    this.rage=Math.min(100,this.master?this.rage+gain:Math.round(this.rage)+gain)
    this.collect(this.pose)
    if(this.rage>=70)this.collect('glare')
    const special=base>=8
    if(this.rage===100){
      this.pose='fire';this.msg=this.master?'我！不！修！了！':'我！生！气！了！！';this.win=true;this.fx=[]
      this.collect('fire');this.sound('fire')
    }else{
      const text=this.master?(fresh?'连招 +1':combo?'用过了':''):(gain?(special?'妙招 +':'+')+gain:'免疫')
      this.fx=text?[{x:329,y:this.l.meter+31,age:0,text,gain}]:[]
      this.sound(this.pose==='sleep'?'sleep':id)
    }
    this.flash=1
  }
  tick(dt){
    this.t+=dt
    if(this.page!==null)return
    this.since+=dt;this.quiet+=dt
    this.flash=Math.max(0,this.flash-3*dt)
    this.bar+=(this.rage-this.bar)*(1-Math.exp(-12*dt))
    this.fx=this.fx.filter(f=>(f.age+=dt)<1.2)
    if(this.win)return
    if(this.grab){
      const g=this.grab
      g.age+=dt
      if(g.kind==='body'&&g.zone&&!g.move&&g.age>.56)g.move='balloon'
      return
    }
    if(this.pose!=='smug'&&this.pose!=='glare'&&this.since>(this.pose==='sleep'?5:chains[this.pose]?4:2.65)){
      this.pose=this.rage>=70?'glare':'smug'
      this.msg=this.master?'八种连招，才算你赢！':this.rage>=70?'我…一点…都没气。':this.rage>=40?'冷静，我是一只蛙。':this.count?'就这？再试试。':'有本事让我生气呀！'
      this.since=0
    }
    if(!this.teaTime&&this.quiet>=10&&['smug','glare'].includes(this.pose)){
      this.teaTime=true;this.pose='tea';this.since=0;this.msg='不着急，喝口茶。';this.collect('tea')
    }
    if(!this.master&&this.quiet>7&&this.rage>0)this.rage=Math.max(25*Math.floor(this.rage/25),this.rage-dt*.48)
  }
  hint(){
    if(this.win)return this.master?'八招全中，禅师也破防了！':'惹了 '+this.count+' 次，终于破防！'
    if(this.grab?.kind==='tool')return '拖到蛙蛙身上，松手试试'
    if(this.grab?.move==='balloon')return '松开手，看它漏气'
    if(this.pose!=='sleep'&&this.streak===2)return '它快看困了，再来一次？'
    const chain=chains[this.pose]
    if(chain&&(!this.master||!this.combos.has(chain[1])))return chain[2]
    if(this.master){
      const tips={laugh:'用羽毛挠痒，再放苍蝇',tongue:'点一下嘴，马上喂柠檬',suck:'试试用皮搋子吸住它',ring:'敲一次闹钟，再吹喇叭',
        ufo:'先用飞碟带走蛙蛙',hole:'先打开一个黑洞',work:'试试给它一张加班单',bomb:'炸个新发型，再用电推剪',
        pepper:'先喂一根辣椒',sour:'先吃柠檬再来根辣椒',freeze:'冰块加电推剪',sleep:'同一招用三次，再敲闹钟'}
      const next=Object.keys(tips).find(key=>!this.combos.has(chains[key][1]))
      return tips[next]
    }
    if(this.msg.includes('免疫'))return '换个道具，它已经习惯了'
    if(!this.count)return '戳戳它，或拖个道具试试'
    const hints=['试试扯长它的脸颊','把羽毛拖到眼睛上','按住蛙蛙，等它鼓起来','拽住脑袋往上提','点它的嘴，再喂柠檬','左右来回晃晃它','从肚皮上横着划过去','同一招连用三次会怎样？']
    return hints[Math.floor((this.count+this.quiet/5)%hints.length)]
  }
  local(p){return {x:(p.x-195)/this.l.scale,y:(p.y-this.l.floor)/this.l.scale}}
  zone(p){
    const {x,y}=this.local(p),a=Math.abs(x)
    if(Math.hypot(a-48,y+197)<44)return 'wink'
    if(a>124||y< -225||y>8)return null
    if(y< -158)return 'squish'
    if(y> -93)return 'belly'
    if(a>53)return 'pout'
    return 'tongue'
  }
  album(p){
    const y=p.y-this.l.bookY
    if(y<0||y>456||p.x<22||p.x>368||y<57&&p.x>305){
      this.page=null;this.preview=null;return
    }
    if(y>413){this.page=(this.page+(p.x<195?3:1))%4;this.preview=null;this.sound('pop');return}
    const i=Math.floor((p.x-32)/109),j=Math.floor((y-61)/81)
    if(i>=0&&i<3&&j>=0&&j<4){
      const key=Object.keys(stickers)[12*this.page+j*3+i]
      this.preview=key;this.sound('pop')
    }
  }
  down(p){
    if(this.page!==null){this.album(p);return}
    const l=this.l
    if(Math.abs(p.y-l.logo)<29&&p.x>257){
      if(p.x>317){this.muted=!this.muted;this.save()}
      else{this.page=0;this.newItem=false}
      this.sound('pop');return
    }
    if(this.master&&!this.win&&Math.abs(p.y-l.meter)<21&&p.x<109){
      this.reset();this.sound('pop');return
    }
    if(this.win){
      if(this.since>.55&&Math.abs(p.y-l.tools-13)<43&&Math.abs(p.x-195)<175){this.reset(p.x>195);this.sound('pop')}
      return
    }
    if(p.y>l.tabs-21){
      this.shelf=clamp(Math.floor((p.x-15)/90),0,3);this.sound('pop');return
    }
    const tool=Math.floor((p.x-15)/90)
    const isTool=Math.abs(p.y-l.tools)<54&&tool>=0&&tool<4
    this.grab={kind:isTool?'tool':'body',tool:tool+4*this.shelf,zone:this.zone(p),start:p,pos:p,age:0,dir:0,turns:0,pivot:p.x}
    this.look=p
  }
  move(p){
    this.look=p
    const g=this.grab
    if(!g)return
    g.pos=p
    if(g.kind==='tool'||!g.zone)return
    const dx=p.x-g.start.x,dy=p.y-g.start.y
    if(Math.abs(p.x-g.pivot)>27){
      const dir=Math.sign(p.x-g.pivot)
      if(g.dir===-dir)g.turns++
      g.dir=dir;g.pivot=p.x
    }
    if(g.turns>=2)g.move='dizzy'
    else if(Math.hypot(dx,dy)>16){
      g.move=g.zone==='tongue'?'long':dy< -28&&Math.abs(dy)>Math.abs(dx)*.75?'lift':
        g.zone==='belly'?'slap':'stretch'
    }
  }
  up(p){
    if(!this.grab)return
    this.move(p)
    const g=this.grab
    this.grab=null
    if(g.kind==='tool'){
      const zone=this.zone(p)
      if(Math.abs(p.x-g.start.x)>48&&Math.abs(p.y-this.l.tools)<47){
        this.shelf=(this.shelf+(p.x<g.start.x?1:3))%4;this.sound('pop');return
      }
      if(dist(p,g.start)>25&&!zone)return
      this.react(g.tool===0&&zone==='wink'?'sneeze':toolMoves[g.tool],p.x<195?-1:1)
    }else if(g.zone||dist(p,g.start)<16){
      this.react(g.move||g.zone||'shrug',g.start.x<195?-1:1)
      if(g.move==='stretch'||g.move==='long'){
        this.release={dx:(p.x-g.start.x)/this.l.scale,dy:(p.y-g.start.y)/this.l.scale}
      }
    }
  }
  cancel(){this.grab=null}
}
