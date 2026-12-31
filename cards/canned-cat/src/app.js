const $ = id=>document.getElementById(id)
const {icon,kitten,tin,cat,logo}=art
const kitties=[
  ['橘子','再摸摸我的脸嘛～','呼噜呼噜…','分你一半小鱼干！'],
  ['煤球','咦，谁在摸我？','小尖牙不咬人哦','我来给你当小夜灯！'],
  ['花卷','喵哈哈，好痒！','肚皮也给你摸～','最喜欢你啦！'],
  ['拿铁','唔…再睡五分钟','你的手好暖呀','一起打个盹吧～'],
  ['糯米','略略略！','想要一个抱抱','贴贴，黏住你啦！'],
  ['灰灰','才没有在撒娇…','再来一下也行','好吧，有点喜欢你。'],
  ['燕尾服','收到你的暗号啦！','给你一个眨眼～','今天也做你的骑士！'],
  ['焦糖','头顶的布丁晃啦！','偷偷尝一口？','最甜的一勺给你！'],
  ['星屑','你找到我啦！','星星在发光…','送你一颗许愿星！']
]
const flavors=['沙丁鱼','番茄','猫爪','草莓','星星','柠檬','牛奶','鲜虾','布丁']
const key='canned-kittens-v1'
let bonds=Array(9).fill(0)
let gifts=Array(9).fill(false)
let muted=false,owned=Array(9).fill(null),streak=0
try{
  const data=JSON.parse(localStorage.getItem(key))
  if(data&&Array.isArray(data.owned)){
    owned=owned.map((_,i)=>flavors[data.owned[i]]?data.owned[i]:null)
    gifts=gifts.map((_,i)=>owned[i]!==null&&data.gifts?.[i]===true)
    bonds=bonds.map((_,i)=>owned[i]===null?0:data.bonds?.[i]&7)
    muted=!!data.muted
    streak=Number(data.streak)||0
  }
}catch{}
function save(){
  try{localStorage.setItem(key,JSON.stringify({owned,muted,streak,gifts,bonds}))}catch{}
}
function resize(){
  const h=innerHeight-(innerWidth>=600?44:0)
  const u=Math.min(innerWidth/390,h/690,1.34)
  document.documentElement.style.fontSize=u+'px'
  document.documentElement.style.setProperty('--height',Math.min(h/u,905)+'rem')
}
addEventListener('resize',resize)
resize()
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let audio
// Short non-musical effects for the pull tab, the pop, and a kitten's chirrup.
function sound(type,id=0){
  if(muted)return
  try{
    audio??=new AudioContext()
    if(audio.state==='suspended')audio.resume()
    const now=audio.currentTime
    function sweep(a,b,len,volume,delay=0,wave='sine'){
      const o=audio.createOscillator(),gain=audio.createGain(),t=now+delay
      o.type=wave;o.frequency.setValueAtTime(a,t)
      o.frequency.exponentialRampToValueAtTime(b,t+len)
      gain.gain.setValueAtTime(.0001,t)
      gain.gain.exponentialRampToValueAtTime(volume,t+.01)
      gain.gain.exponentialRampToValueAtTime(.0001,t+len)
      o.connect(gain).connect(audio.destination)
      o.start(t);o.stop(t+len)
    }
    if(type==='bite'){
      sweep(650,158,.086,.09,0,'triangle')
      sweep(890,220,.112,.075,.14,'triangle')
    }else if(type==='swish'){
      sweep(330,1550,.17,.03,0,'triangle')
    }else if(type==='knock'){
      sweep(370+id*27,105,.136,.16,0,'triangle')
      sweep(1500,320,.047,.06)
    }else if(type==='metal'){
      sweep(1270+id*100,450+id*70,.08,.05,0,'triangle')
    }else if(type==='spring'){
      sweep(810,215,.18,.08)
    }else if(type==='can'){
      sweep(1360,437,.15,.06,0,'triangle')
      sweep(1900,1260,.12,.05,.13)
      sweep(722,233,.24,.07,.23,'triangle')
    }else if(type==='cat'){
      const f=520+id*34
      sweep(f*.73,f*1.27,.16,.06,0,'triangle')
      sweep(f*1.23,f*.64,.33,.072,.077,'triangle')
    }else sweep(260,740,.15,.087)
  }catch{}
}
function sync(){
  $('sound').innerHTML=icon(muted?'muted':'audio')
  $('sound').setAttribute('aria-pressed',String(!muted))
  const count=owned.filter(n=>n!==null).length
  $('book').innerHTML=icon('book')+'图鉴 <span>'+count+'/9</span>'
  $('progress').textContent=count===9?'全员到齐啦！ 9 / 9':'已遇见 '+count+' / 9 只猫咪'
}
$('sound').onclick=()=>{muted=!muted;sync();save();sound('tap')}
$('back').innerHTML=icon('back')
$('random').innerHTML=icon('die')+'随机挑一罐'
$('hint').innerHTML=icon('lines')+$('hint').textContent+icon('lines')
document.querySelector('h1').innerHTML=logo()
function deco(el,type,x,y,w,r,color){
  el.insertAdjacentHTML('beforeend',`<i class="deco" style="left:${x}rem;top:${y}rem;width:${w}rem;rotate:${r}deg;color:${color};--delay:-${x%7/2}s">${icon(type)}</i>`)
}
deco($('brand'),'star',-28,60,26,-18)
deco($('brand'),'glint',-5,30,15,0,'white')
deco($('brand'),'star',272,35,21,20)
deco($('brand'),'glint',281,63,14,0,'white')
deco($('stage'),'star',30,62,30,-16)
deco($('stage'),'glint',328,150,23,0,'white')
deco($('stage'),'glint',43,189,21,0,'white')
deco($('stage'),'star',304,16,28,15)
function burst(el,large=false,rare=false){
  const rect=el.getBoundingClientRect(),box=$('effects').getBoundingClientRect()
  const x=rect.x+rect.width/2-box.x,y=rect.y+rect.height*.38-box.y
  const u=box.width/390
  for(let i=0,n=reduced.matches?1:large?22:6;i<n;i++){
    const p=document.createElement('i')
    const angle=(i+Math.random()*.6)/n*Math.PI*(large?2:1)
    const distance=(large?135:52)+Math.random()*(large?84:42)
    const dx=Math.cos(angle)*distance*u,dy=-Math.sin(angle)*distance*u
    p.style.cssText=`left:${x-12*u}px;top:${y-12*u}px;color:${rare?'#ac80ea':'#ff6979'}`
    p.innerHTML=icon(i%3?'heart':'star')
    $('effects').append(p)
    const end=reduced.matches?'translateY(-30rem)':`translate(${dx}px,${dy+12*u}px) scale(.45) rotate(${dx/3}deg)`
    const anim=p.animate([{transform:'scale(.1)'},{transform:reduced.matches?end:`translate(${dx*.84}px,${dy*.85-16*u}px) rotate(${dx/5}deg)`,offset:.55,opacity:1},{transform:end,opacity:0}],{duration:660+Math.random()*410,easing:'ease-out'})
    anim.onfinish=()=>p.remove()
  }
}
let page='home',current=-1,love=0,fromAlbum=false,busy=false,returnPage='home'
function show(next){
  if(page==='result'){stopPlay();idle.leave()}
  if(page==='sealed')stopPull()
  if(page==='album')gallery.pause()
  stroke=null;page=next
  for(const id of ['home','album','result','sealed'])$(id).hidden=next!==id
  $('effects').replaceChildren()
  $('back').hidden=next==='home'||busy
  $('book').hidden=next==='album'||busy
}
function pick(){
  const available=owned.flatMap((v,i)=>v===null?[i]:[])
  // Guarantee progress after two repeat encounters.
  let pool=available.length&&streak>=2?available:kitties.map((_,i)=>i)
  if(pool.length>1)pool=pool.filter(id=>id!==current)
  const weights=pool.map(i=>(i===8 ? .25 : 1)*(owned[i]===null?2.4:1))
  let pick=Math.random()*weights.reduce((a,b)=>a+b,0)
  for(const [index,w] of weights.entries())if((pick-=w)<0)return pool[index]
  return pool[0]
}
function heading(name){
  return '<svg viewBox="0 0 270 56"><text x="137" y="43" text-anchor="middle">'+name+'</text></svg>'
}
document.querySelector('#album h2').innerHTML=heading('猫咪图鉴')
function setup(id,kind,isNew){
  current=id;love=0
  $('identity').classList.toggle('rare',id===8)
  $('tag').textContent=bonds[id]===7?friendTag(id):(id===8?'★ 隐藏款 ★':fromAlbum?'图鉴 · 0'+(id+1):isNew?'初次见面！':'又见面啦！')
  document.querySelector('#identity h2').innerHTML=heading(kitties[id][0])
  $('pet').innerHTML=kitten(id,kind)
  expressions.mount($('pet').querySelector('.cat'),id,art.cuts[id])
  if(gifts[id])$('pet').querySelector('.cat').insertAdjacentHTML('beforeend',pin(id))
  $('pet').setAttribute('aria-label','摸摸'+kitties[id][0])
  $('again').innerHTML=fromAlbum?icon('book')+'回到图鉴':icon('redo')+'再开一罐'
  $('result').className=''
  show('result')
  idle.mount(id)
}
function album(){
  if(busy)return
  show('album')
  gallery.open()
}
function home(){fromAlbum=false;show('home');sound('tap')}
function back(){
  if(busy)return
  if(page==='album'&&returnPage==='sealed'){show('sealed');return}
  if(page==='album'&&returnPage==='result'){
    setup(lastOpened.id,lastOpened.kind,false)
    love=lastOpened.love;petting()
    if(bonds[current]!==7)$('tag').textContent=lastOpened.tag
    return
  }
  if(page==='result'&&fromAlbum){fromAlbum=false;album();return}
  home()
}
let lastOpened
$('book').onclick=()=>{
  if(busy)return
  if(!fromAlbum){
    returnPage=page
    if(page==='result')lastOpened={id:current,kind:lastKind,love,tag:$('tag').textContent}
  }
  fromAlbum=false;album();sound('tap')
}
$('back').onclick=back
$('more').onclick=home
$('again').onclick=()=>{if(!busy){if(fromAlbum)back();else home()}}
let lastKind=0
function select(kind){prepareCan(kind)}
$('random').onclick=()=>select(Math.floor(Math.random()*flavors.length))
for(let i=0;i<flavors.length;i++){
  const can=document.createElement('button')
  can.className='choice'
  can.style.setProperty('--delay',-i*.67+'s')
  can.setAttribute('aria-label','打开'+flavors[i]+'盲罐')
  can.innerHTML=tin(i,true)+'<span class="psst" aria-hidden="true">'+['咚咚','喵？','咕噜…'][i%3]+'</span>'
  can.onclick=()=>select(i)
  $('cans').append(can)
}
let stroke=null
$('pet').onpointerdown=e=>{
  if(!e.isPrimary||busy||e.button!==0||playGesture?.pointer!=null)return
  stopPlay()
  expressions.relax(true)
  $('pet').setPointerCapture(e.pointerId)
  stroke={x:e.clientX,y:e.clientY,t:0,d:0}
}
$('pet').onpointermove=e=>{
  if(!stroke||!e.isPrimary)return
  stroke.d+=Math.hypot(e.clientX-stroke.x,e.clientY-stroke.y)
  stroke.x=e.clientX;stroke.y=e.clientY
  if(stroke.d>42&&e.timeStamp-stroke.t>380){
    stroke.d=0;stroke.t=e.timeStamp;cuddle()
  }
}
$('pet').onpointerup=e=>{
  if(!stroke||!e.isPrimary)return
  if(!stroke.t)cuddle()
  else endStroke()
  stroke=null
}
$('pet').onpointercancel=()=>{stroke=null;stopPlay()}
$('pet').onclick=e=>{if(e.detail===0)cuddle()}
addEventListener('keydown',e=>{
  if(e.repeat||busy)return
  if(e.key==='Escape'&&page!=='home')back()
  if(page==='home'&&/^[1-9]$/.test(e.key))select(+e.key-1)
})
sync()
