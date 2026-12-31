// Reactions are indexed by kitten, independently of which wrapper it came in.
// Each feeding sequence describes head height, lean and duration. The chase
// settings control how soon a paw reaches out and how quickly it follows.
const traits=[
  {want:'小鱼干！一整条都给我吗？',eat:'啊呜！还有吗？',play:'扑到了！这也能吃吗？',fur:'#ffb845',bite:[-4,9,-5,8,0],lean:5,time:520,reach:93,speed:11,move:'pounce'},
  {want:'有什么东西在晃？',eat:'小尖牙，咔嚓咔嚓！',play:'我躲，我躲…偷袭！',fur:'#382f31',bite:[6,-6,3,-5,0],lean:-8,time:640,reach:69,speed:17,move:'ambush'},
  {want:'陪我玩会儿逗猫棒吧！',eat:'哈哈，鱼尾巴好痒！',play:'左边！右边！再来一次！',fur:'#fff8ee',bite:[1,-4,-8,-5,0],lean:11,time:710,reach:118,speed:16,move:'dance'},
  {want:'轻轻摸，别把我吵醒啦…',eat:'咬一小口…呼噜…',play:'伸个懒腰，够到了…',fur:'#745145',bite:[-2,2,5,6,0],lean:-6,time:1350,reach:47,speed:3,move:'sleep'},
  {want:'可以摸摸我的头吗？',eat:'舔一舔，再舔一舔～',play:'黏住羽毛就不松爪！',fur:'#fff7f1',bite:[-4,1,-4,1,-4,0],lean:3,time:870,reach:74,speed:7,move:'hug'},
  {want:'小鱼干？我就闻一下。',eat:'谁说我不爱吃了…',play:'才没想抓，手滑而已。',fur:'#9499ae',bite:[2,3,-3,6,0],lean:-11,time:990,reach:58,speed:6,move:'dodge'},
  {want:'来一场羽毛决斗吧！',eat:'优雅地，慢慢嚼。',play:'看我的单爪截击！',fur:'#fff6ea',bite:[-4,1,5,0],lean:9,time:760,reach:109,speed:14,move:'salute'},
  {want:'想尝尝咸味的小鱼干！',eat:'咸甜搭配，刚刚好！',play:'哎呀，布丁要掉啦！',fur:'#fff1da',bite:[-2,4,-6,3,-2,0],lean:7,time:900,reach:80,speed:9,move:'wobble'},
  {want:'摸摸我的小星星吧！',eat:'吃进了一口银河！',play:'把羽毛变成流星吧！',fur:'#d5b7e7',bite:[-4,-9,-7,-4,0],lean:-4,time:1100,reach:124,speed:8,move:'float'}
]
const drawings={
  stroke:'<path fill="#ffe1a9" d="M19 42Q6 26 11 22Q15 19 21 27L17 12Q17 5 23 9L28 21 27 7Q31 1 35 8L36 21 40 10Q45 7 47 13L45 25Q52 16 55 22Q58 27 48 43Z"/><rect x="18" y="40" width="32" height="10" rx="4" fill="#55b7e7"/><path d="M28 31Q31 25 35 30Q40 25 42 31Q42 34 35 37Z" fill="#ff8882" stroke="none"/>',
  feed:'<g transform="rotate(-15 32 26)"><path d="M4 27Q22 2 46 21L59 14 56 27 60 39 46 33Q23 51 4 27Z" fill="#ffbb55"/><path d="M21 17Q30 26 21 37M33 21l3 6m5-5 2 5"/><circle cx="15" cy="25" r="2.6" fill="#462923" stroke="none"/><path d="M29 33q6-1 10-3" stroke="#ffeaa3"/></g>',
  wand:'<path d="M54 48 33 11" stroke-width="7"/><path d="M54 48 33 11" stroke-width="3" stroke="#58b3d5"/><path d="M33 12Q13-6 16 23" stroke-width="2.4"/><g transform="translate(0 10) scale(.53 .78)" stroke-width="4"><path d="M31 14Q53 17 55 42Q32 42 31 14" fill="#79c9ef"/><path d="M32 14Q0 10 11 49Q36 40 32 14Z" fill="#ff7c83"/></g><circle cx="17" cy="21" r="5" fill="#ffde52"/>',
  plume:'<path fill="#5fbde6" d="M30 11Q48 5 59 39Q35 42 30 11Z"/><path fill="#ff838b" d="M31 11Q-1 11 7 48Q31 44 31 11Z"/><path fill="#ffcd44" d="M30 13Q52 27 31 51Q15 31 30 13Z"/><circle cx="30" cy="11" r="8" fill="#ffe58c"/><path d="m29 14 3-1"/>'
}
function picture(body,cls=''){
  return '<svg viewBox="0 0 64 54" class="'+cls+'" stroke="#482d27" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+body+'</svg>'
}
const toyKeys=['stroke','feed','wand']
toyKeys.forEach((type,i)=>$(type).innerHTML=picture(drawings[type])+['摸摸头','小鱼干','逗猫棒'][i])
const overlay=$('playLayer')
let playGesture=null,playFrame=0,cleanup=0,playingCat=null

function say(message){
  $('speech').textContent=message
  $('live').textContent=kitties[current][0]+'，'+message
}
function hearts(){
  $('affection').innerHTML=toyKeys.map((name,i)=>{
    const lit=bonds[current]&(1<<i)
    $(name).setAttribute('aria-label',['摸摸头','喂小鱼干','挥动逗猫棒'][i]+(lit?'，已点亮':''))
    return '<span class="'+(lit?'lit':'')+'">'+icon('heart')+'</span>'
  }).join('')
}
function petting(){
  hearts()
  say(love?kitties[current][love]:traits[current].want)
}
function friendTag(id){return (id===8?'★ 隐藏款 · ':'♥ ')+'好朋友'}
function reward(i){
  const before=bonds[current]
  bonds[current]|=1<<i
  if(before!==bonds[current]){
    hearts();save()
    if(!reduced.matches)$('affection').children[i].animate([{scale:1},{scale:1.8},{scale:1}],{duration:420})
  }
  const best=before!==7&&bonds[current]===7
  burst($('pet').querySelector('.cat'),best,current===8)
  if(best)$('tag').textContent=friendTag(current)
}
function stopPlay(keepExpression=false){
  idle.interrupt()
  if(!keepExpression)expressions.reset()
  cancelAnimationFrame(playFrame)
  clearTimeout(cleanup)
  if(playGesture){
    const {button,pointer}=playGesture
    playGesture=null
    if(button.hasPointerCapture(pointer))button.releasePointerCapture(pointer)
  }
  for(const key of toyKeys)$(key).classList.remove('held')
  if(playingCat){
    playingCat.getAnimations().forEach(a=>a.cancel())
    playingCat.style.transform=''
  }
  playingCat=null
  overlay.replaceChildren()
}
function at(el,x,y,angle=0,scale=1){
  el.style.transform='translate('+x+'px,'+y+'px) rotate('+angle+'deg) scale('+scale+')'
}
function part(body,cls){
  overlay.insertAdjacentHTML('beforeend',picture(body,cls))
  return overlay.lastElementChild
}
function frameOfCat(){
  const box=overlay.getBoundingClientRect(),r=$('pet').querySelector('.cat').getBoundingClientRect()
  return {box,x:r.left-box.left+r.width/2,y:r.top-box.top+r.height*.57,w:r.width,h:r.height}
}
function pose(y,angle,x=0){
  return 'translate('+x+'%,'+y+'%) rotate('+angle+'deg)'
}
function animateCat(poses,options){
  playingCat.animate(poses.map(transform=>({transform})),options)
}
function cuddle(){
  if(page!=='result'||busy||playGesture?.pointer!=null)return
  stopPlay(true)
  const t=traits[current],f=frameOfCat()
  playingCat=$('pet').querySelector('.pet')
  love=love%3+1
  petting();reward(0)
  expressions.relax(!!stroke?.t)
  sound('cat',current)
  if(!reduced.matches){
    const glove=part(drawings.stroke,'glove')
    at(glove,f.x,f.y-f.h*.4)
    glove.animate([{opacity:0,translate:'-80% -50%'},{opacity:1,translate:'-30% -40%'},{opacity:1,translate:'-72% -46%'},{opacity:0,translate:'-24% -65%'}],{duration:630,fill:'forwards'})
    animateCat([pose(0,0),pose(1,t.lean*.25),pose(-1,-t.lean*.26),pose(1,t.lean*.1),pose(0,0)],{duration:t.time*.8,easing:'ease-in-out'})
  }
  if(!stroke?.t)cleanup=setTimeout(stopPlay,1510)
}
function endStroke(){
  expressions.relax()
  clearTimeout(cleanup)
  cleanup=setTimeout(stopPlay,1510)
}
$('stroke').onclick=cuddle

// Pointer coordinates are local to the responsive card, including on desktop.
function begin(type,button,pointer,x,y){
  stopPlay()
  const f=frameOfCat()
  playingCat=$('pet').querySelector('.pet')
  const g=playGesture={type,button,pointer,f,x:x-f.box.left,y:y-f.box.top,startX:x,startY:y,moved:false,lean:0,last:performance.now(),swings:0}
  button.classList.add('held')
  if(type==='feed'){
    g.item=part(drawings.feed,'morsel')
    say('把小鱼干送到嘴边吧')
  }else{
    overlay.innerHTML='<svg class="line"><path stroke="#543733" fill="none" stroke-width="2.4"/><path stroke="#4a302a" stroke-linecap="round"/><path stroke="#58bade" stroke-linecap="round"/></svg>'
    g.lines=overlay.querySelectorAll('path')
    g.item=part(drawings.plume,'feather')
    g.paw=part('<path fill="'+traits[current].fur+'" d="M12 43Q-5 8 18 6Q26 1 34 6Q48 3 53 18Q67 48 46 50Q22 58 12 43Z"/><path d="m22 8 1 6m12-7 1 6"/>','reach')
    g.paw.style.display='none'
    say('左右晃一晃，来抓羽毛！')
  }
  drawToy(g,16)
  return g
}
function inBiteRange({x,y,f}){return Math.abs(x-f.x)<=f.w*.5&&Math.abs(y-f.y)<=f.h*.53}
function drawToy(g,dt){
  const {f,x,y}=g,t=traits[current]
  const dx=x-f.x,dy=y-f.y,side=dx<0?-1:1
  const dist=Math.hypot(dx,dy)
  let target=Math.max(-1,Math.min(1,dx/(f.w*.55)))
  if(t.move==='dodge'&&dist<f.w*.35)target*=-1
  g.lean+=(target-g.lean)*(1-Math.exp(-t.speed*dt*.001))
  const close=g.type==='feed'?inBiteRange(g):dist<f.w*.68
  const factor=close ? .95 : .4
  if(!reduced.matches)playingCat.style.transform=pose(Math.min(3,Math.max(-6,dy/f.h*7))*factor,4*g.lean*factor,1.8*g.lean*factor)
  expressions.follow(g,close)
  if(g.type==='feed'){
    if(g.moved&&close!==g.near){
      g.near=close
      say(close?'松手，啊呜～':'把小鱼干送到嘴边吧')
    }
    // Keep the open mouth visible as the finger passes over it.
    const approach=close?Math.max(0,1-dist/(f.w*.39)):0
    if(!g.biteSide||Math.abs(dx)>.14*f.w)g.biteSide=side
    at(g.item,x+approach*g.biteSide*f.w*.21,y+approach*f.h*.17,10*g.lean+approach*22*g.biteSide,1-approach*.25)
    return
  }
  const u=f.box.width/390
  const tipX=Math.min(f.box.width-38*u,Math.max(f.x+f.w*.46,x+54*u)),tipY=y-70*u
  const stick='M'+tipX+' '+tipY+'l'+Math.min(29*u,f.box.width-tipX-8*u)+' '+123*u
  g.lines[0].setAttribute('d','M'+tipX+' '+tipY+' Q'+x+' '+(tipY-39*u)+' '+x+' '+(y-12*u))
  for(let i=1;i<3;i++){
    g.lines[i].setAttribute('d',stick)
    g.lines[i].setAttribute('stroke-width',(i===1?12:6)*u)
  }
  at(g.item,x,y,10+g.lean*27)
  const reach=t.reach*f.w/226
  const d=Math.min(1,reach/(dist||1))
  const px=f.x+side*f.w*(.40+.06*d),py=f.y+f.h*.30+Math.min(0,dy)*d
  g.paw.style.display=close?'':'none'
  at(g.paw,px,py,side*22)
  if(close){
    g.visited=true
    if(g.side&&g.side!==side&&Math.abs(dx)>.09*f.w){
      g.swings++
      if(g.pointer!==null&&g.swings%2===0){
        say(t.play)
        if(!reduced.matches){
          g.paw.animate([{translate:'-50% -50%'},{translate:'-50% -134%'},{translate:'-50% -50%'}],{duration:330})
          if(g.swings%4===2)burst(g.item,false,current===8)
        }
      }
      sound('swish')
    }
    if(Math.abs(dx)>.09*f.w)g.side=side
  }
}
function crumbs(f,delay){
  for(let i=0;i<6;i++){
    const bit=part('<path fill="#ffd064" d="M2 26 36 3 60 32 30 50Z" stroke-width="8"/>','crumb')
    at(bit,f.x,f.y)
    const x=(i%2?1:-1)*(24+Math.random()*48)
    bit.animate([{opacity:0},{opacity:1,translate:x*.55+'rem -21rem'},{opacity:0,translate:x+'rem 42rem'}],{duration:450,delay:delay+i*27,fill:'both'})
  }
}
function finish(g){
  if(g!==playGesture)return
  cancelAnimationFrame(playFrame)
  const {f,type,x,y}=g,t=traits[current],food=type==='feed'
  playGesture=null
  g.button.classList.remove('held')
  playingCat.style.transform=''
  if(g.moved&&(food?!inBiteRange(g):!g.visited)){
    stopPlay()
    say(food?'再靠近小嘴一点～':'把羽毛晃到我眼前吧！')
    return
  }
  say(food?t.eat:t.play)
  reward(food?1:2)
  if(food){
    const duration=1440+t.time*.49
    expressions.eat(duration)
    const bite=expressions.mouth(f)
    const size=f.w*.17,side=g.biteSide||1
    if(!reduced.matches){
      g.item.animate([
        {transform:g.item.style.transform},
        {transform:'translate('+(bite.x+size*side)+'px,'+(bite.y+size*.75)+'px) rotate('+(side*27)+'deg) scale(.73)',offset:.51},
        {transform:'translate('+(bite.x+size*.46)+'px,'+(bite.y+size*.4)+'px) rotate('+(side*28)+'deg) scale(.6)',offset:.76},
        {transform:'translate('+bite.x+'px,'+bite.y+'px) scale(0)'}
      ],{duration:duration*.34,fill:'forwards'})
      animateCat(t.bite.map((height,i)=>pose(height*.19,i===0||i===t.bite.length-1?0:t.lean*(i%2 ? .22 : -.14))),{duration:duration*.66,delay:duration*.22})
      crumbs(bite,duration*.30)
    }else g.item.remove()
    cleanup=setTimeout(()=>{
      sound('bite')
      cleanup=setTimeout(stopPlay,duration*.74)
    },duration*.29)
    return
  }
  sound('cat',current)
  if(reduced.matches){cleanup=setTimeout(stopPlay,680);return}
  const side=x<f.x?-1:1
  const moves={
    pounce:[[3,0],[-13,9,6],[2,-3]],
    ambush:[[7,-8,-3],[6,0],[-12,15,8]],
    dance:[[-6,12,5],[-3,-13,-5],[-9,10,6],[-2,-6]],
    sleep:[[5,-6],[4,-8],[-3,3]],
    hug:[[-3,5,3],[-5,8,5],[-5,8,5]],
    dodge:[[1,-12,-6],[1,-11,-6],[-5,14,6]],
    salute:[[-4,2,2],[-9,15,6],[-3,-3]],
    wobble:[[-5,14],[-3,-12],[-2,10],[-1,-6]],
    float:[[-9,-4],[-15,3],[-11,8],[-5,4]]
  }
  const duration=650+t.time*.36
  animateCat([pose(0,0),...moves[t.move].map(([y,a,x=0])=>pose(y,a*side,x*side)),pose(0,0)],{duration,easing:'ease-in-out'})
  const px=f.x+side*f.w*.4,py=f.y-f.h*.12
  drawToy({...g,x:px,y:py},16)
  playingCat.style.transform=''
  g.item.animate([{rotate:'-22deg'},{rotate:'30deg'},{rotate:'-20deg'},{rotate:'8deg'}],{duration:duration*.8})
  g.paw.animate([{translate:'-50% 40%'},{translate:'-50% -156%'},{translate:'-50% -108%'},{translate:'-50% 24%',opacity:0}],{duration,fill:'forwards'})
  if(t.move==='hug'){
    const other=g.paw.cloneNode(true)
    overlay.append(other);at(other,px-side*35,py+24,-side*30)
  }
  if(t.move==='sleep'){
    overlay.insertAdjacentHTML('beforeend','<b>z Z</b>')
    at(overlay.lastElementChild,f.x-f.w*.43,f.y-f.h*.46,-20)
  }
  if(t.move==='float'||g.swings>=3)burst(g.item,true,true)
  cleanup=setTimeout(stopPlay,duration)
}
function automatic(type,button){
  if(busy||page!=='result')return
  const r=button.getBoundingClientRect()
  const g=begin(type,button,null,r.x+r.width/2,r.y+r.height/2)
  if(reduced.matches||type==='feed'){finish(g);return}
  const start=performance.now()
  sound('swish')
  function swing(now){
    if(playGesture!==g)return
    const phase=Math.min(1,(now-start)/1470)
    g.x=g.f.x+Math.cos(phase*Math.PI*3)*g.f.w*.46
    g.y=g.f.y-g.f.h*(.25+.31*Math.sin(phase*Math.PI*4))
    drawToy(g,now-g.last);g.last=now
    if(phase<1)playFrame=requestAnimationFrame(swing)
    else finish(g)
  }
  playFrame=requestAnimationFrame(swing)
}
for(const type of ['feed','wand']){
  const button=$(type)
  button.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0||busy||stroke)return
    e.preventDefault()
    begin(type,button,e.pointerId,e.clientX,e.clientY)
    button.setPointerCapture(e.pointerId)
  }
  button.onpointermove=e=>{
    const g=playGesture
    if(!g||e.pointerId!==g.pointer)return
    if(Math.hypot(e.clientX-g.startX,e.clientY-g.startY)>9)g.moved=true
    g.x=e.clientX-g.f.box.x;g.y=e.clientY-g.f.box.y
    const now=performance.now()
    drawToy(g,Math.max(8,now-g.last))
    g.last=now
  }
  button.onpointerup=e=>{
    const g=playGesture
    if(g?.pointer!==e.pointerId)return
    button.onpointermove(e)
    if(!g.moved)automatic(type,button)
    else finish(g)
  }
  button.onpointercancel=button.onlostpointercapture=e=>{
    if(e.pointerId===playGesture?.pointer){stopPlay();petting()}
  }
  button.onclick=e=>{if(e.detail===0)automatic(type,button)}
  button.oncontextmenu=e=>e.preventDefault()
}
for(const event of ['resize','blur'])addEventListener(event,()=>{
  if(stroke||playingCat){stroke=null;stopPlay();petting()}
})
