// Each can keeps its occupant until a seal breaks. Looking inside a gap,
// switching screens or abandoning a pull costs no draw.
const clues=[
  ['咕噜噜…肚子在叫！','里面好像有个小橘子。'],
  ['咔哒，露出两颗小尖牙！','黑乎乎的，只看见两只眼。'],
  ['嘻嘻，有谁在偷笑！','好像有三种颜色…'],
  ['呼噜…呼噜…','怎么有股咖啡香？'],
  ['啪嗒！有个小舌头。','软乎乎的，像一团雪。'],
  ['哼，别敲啦！','一对小耳朵耷拉着…'],
  ['咚咚，它在和你对暗号！','谁穿着黑白小礼服？'],
  ['噗噜，什么在晃？','闻起来像一块小布丁。'],
  ['叮！罐头里有星光。','好像有颗紫色的小星星！']
]
const sealed=$('sealed'),ring=$('ring')
const batch=Array(flavors.length).fill(null)
let pending,drag=null,progress=0,recoil=0,rattle=null
let keyFrame=0,knockSound=0
const clamp=n=>Math.max(0,Math.min(1,n))
sealed.querySelector('h2').innerHTML=heading('拉开看看！')
deco($('unseal'),'glint',14,87,28,-10,'white')
deco($('unseal'),'star',219,68,32,15)
deco($('unseal'),'glint',272,113,18,0,'white')
deco($('unseal'),'star',-20,150,21,-14)
deco($('unseal'),'glint',306,291,21,8,'white')

// Keep the far end crimped to the rim. The free side curls upwards,
// with the tab riveted to the same point on the curved foil.
function bend(p){
  progress=p
  const point=(t,dy)=>{
    const loose=1-t
    return [4+212*t+32*p*p*loose*loose,27-133*p*loose*loose+dy*(1+.24*p*loose)]
  }
  function arc(rx,ry,start=0,end=2*Math.PI,offset=0){
    const n=Math.ceil((end-start)*7)
    let path=''
    for(let i=0;i<=n;i++){
      const a=start+(end-start)*i/n
      const [x,y]=point(.5+rx/212*Math.cos(a),ry*Math.sin(a)+offset)
      path+=(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)
    }
    return path
  }
  $('edge').setAttribute('d',arc(105,21,0,2*Math.PI,2.5)+'Z')
  $('gold').setAttribute('d',arc(105,21)+'Z')
  $('seam').setAttribute('d',arc(94,15)+'Z')
  $('ridge').setAttribute('d',arc(77,9,-1.48,1.5))
  $('shine').setAttribute('d',arc(90,12,1.08,2.73))
  const [x,y]=point(.288,4)
  const degrees=-13+21*p,angle=degrees*Math.PI/180,length=26+6*p
  $('metal').setAttribute('transform','translate('+x+' '+y+') rotate('+degrees+') scale(1 '+length/29+')')
  ring.style.left=(x+length*Math.sin(angle))/2.2+'%'
  ring.style.top=(y-length*Math.cos(angle))/1.36+'%'
  $('eyes').style.opacity=clamp((p-.29)*5)
}
function showClue(){
  const n=pending.knocks
  $('clue').innerHTML=icon('paw')+(n===0?'敲敲罐身，听听动静':n<3?clues[pending.id][n-1]:'叮！这罐藏着小礼物')
  $('beats').innerHTML=[0,1,2].map(i=>'<span class="'+(i<n?'lit':'')+'">'+icon('paw')+'</span>').join('')
}
function prepareCan(kind){
  if(busy||page!=='home')return
  lastKind=kind;fromAlbum=false
  pending=batch[kind]??={id:pick(),kind,knocks:0}
  const start=$('cans').children[kind].querySelector('.tin').getBoundingClientRect()
  $('knock').innerHTML=tin(kind,false)
  sealed.className=''
  $('pullTip').textContent='按住拉环，向上拉'
  showClue();bend(0);show('sealed')
  sound('tap')
  if(!reduced.matches){
    const rect=$('product').getBoundingClientRect()
    const dx=start.x+start.width/2-rect.x-rect.width/2
    const dy=start.y+start.height/2-rect.y-rect.height/2
    rattle=$('product').animate([
      {transform:'translate('+dx+'px,'+dy+'px) scale(.37)'},
      {transform:'translateY(-8rem) rotate(-3deg)',offset:.68},
      {transform:'none'}
    ],{duration:340,easing:'ease-out'})
  }
  ring.focus({preventScroll:true})
}
$('knock').onclick=()=>{
  if(page!=='sealed'||busy||drag)return
  pending.knocks=Math.min(3,pending.knocks+1)
  showClue()
  clearTimeout(knockSound)
  sound('knock',pending.kind)
  knockSound=setTimeout(()=>sound('cat',pending.id),170)
  if(!reduced.matches){
    rattle?.cancel()
    rattle=$('product').animate([0,-4,5,-3,2,0].map(a=>({transform:'rotate('+a+'deg)'})),{duration:410})
    $('clue').animate([{transform:'translateY(6rem)'},{transform:'none'}],{duration:170})
  }
  if(pending.knocks===3)burst($('product'),false,true)
}
function stopPull(){
  clearTimeout(knockSound)
  cancelAnimationFrame(recoil)
  cancelAnimationFrame(keyFrame)
  rattle?.cancel()
  const pointer=drag?.pointer
  drag=null
  if(typeof pointer==='number'&&ring.hasPointerCapture(pointer))ring.releasePointerCapture(pointer)
  sealed.classList.remove('pulling')
  bend(0)
}
function beginPull(pointer,y){
  cancelAnimationFrame(recoil)
  rattle?.cancel()
  clearTimeout(knockSound)
  const distance=$('product').getBoundingClientRect().width*.338
  drag={pointer,y,initial:progress,distance,start:performance.now(),step:0}
  sealed.classList.add('pulling')
  $('pullTip').textContent='继续向上拉…'
  sound('metal',0)
}
function advance(p){
  if(!drag)return
  bend(clamp(p))
  const step=Math.floor(progress*4)
  if(step>drag.step){
    drag.step=step
    if(step<4)sound('metal',step)
  }
  $('pullTip').textContent=progress<.42?'继续向上拉…':progress<.8?'嘘，里面有动静！':'就差一点点！'
  if(p>=1)releaseCat(performance.now()-drag.start)
}
function letGo(){
  if(!drag)return
  drag=null
  cancelAnimationFrame(keyFrame)
  sealed.classList.remove('pulling')
  $('pullTip').textContent='按住拉环，再往上拉一点'
  if(progress<.03||reduced.matches){bend(0);return}
  sound('spring')
  const from=progress,t0=performance.now()
  function fall(now){
    const t=clamp((now-t0)/330)
    bend(from*Math.pow(1-t,2)*Math.abs(Math.cos(5*t)))
    if(t<1)recoil=requestAnimationFrame(fall)
  }
  recoil=requestAnimationFrame(fall)
}
ring.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||busy||drag)return
  e.preventDefault()
  ring.setPointerCapture(e.pointerId)
  beginPull(e.pointerId,e.clientY)
}
ring.onpointermove=e=>{
  if(drag?.pointer===e.pointerId)advance(drag.initial+(drag.y-e.clientY)/drag.distance)
}
ring.onpointerup=e=>{
  if(drag?.pointer!==e.pointerId)return
  ring.onpointermove(e)
  letGo()
}
ring.onlostpointercapture=ring.onpointercancel=e=>{if(drag?.pointer===e.pointerId)letGo()}
ring.onkeydown=e=>{
  if(!['Space','Enter','ArrowUp'].includes(e.code))return
  e.preventDefault()
  if(e.repeat||drag||busy)return
  beginPull(e.code,0)
  function hold(now){
    if(!drag||drag.pointer!==e.code)return
    advance(drag.initial+(now-drag.start)/720)
    if(drag)keyFrame=requestAnimationFrame(hold)
  }
  keyFrame=requestAnimationFrame(hold)
}
ring.onkeyup=e=>{if(drag?.pointer===e.code)letGo()}
ring.onblur=()=>{if(typeof drag?.pointer==='string')letGo()}
addEventListener('blur',letGo)
addEventListener('resize',letGo)
ring.oncontextmenu=e=>e.preventDefault()

function releaseCat(duration){
  if(busy||!drag)return
  const {id,kind,knocks}=pending,isNew=owned[id]===null
  busy=true
  drag=null
  clearTimeout(knockSound)
  batch.fill(null)
  sealed.className='popped'
  $('book').hidden=$('back').hidden=true
  sound('can')
  if(isNew)owned[id]=kind
  if(knocks===3)gifts[id]=true
  streak=isNew?0:streak+1
  save();sync()
  const fast=duration<390
  setTimeout(()=>{
    const rect=$('product').getBoundingClientRect()
    setup(id,kind,isNew)
    $('pet').disabled=$('again').disabled=true
    const model=$('pet').querySelector('.model')
    const pos=model.getBoundingClientRect()
    model.style.setProperty('--size',rect.width/pos.width)
    model.style.setProperty('--drop',rect.y+rect.height/2-pos.y-pos.height/2+'px')
    model.style.setProperty('--jump',fast?'-24%':'-9%')
    model.style.setProperty('--tilt',(id%2?1:-1)*(fast?11:5)+'deg')
    $('result').className='jumping'
    petting()
    sound('tap')
    setTimeout(()=>{
      burst($('pet'),true,id===8)
      sound('cat',id)
    },reduced.matches?0:170)
    setTimeout(()=>{
      busy=false
      $('result').className=''
      $('book').hidden=$('back').hidden=$('pet').disabled=$('again').disabled=false
      $('pet').focus({preventScroll:true})
    },reduced.matches?10:690)
  },reduced.matches?10:fast?210:385)
}
