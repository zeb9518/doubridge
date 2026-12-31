const canvas=document.querySelector('canvas')
const ctx=canvas.getContext('2d')
const storageKey='angry-frog-v1'
let ac,settings={}
try{settings=JSON.parse(localStorage.getItem(storageKey))||{}}catch{}
function unlock(){
  try{
    if(!ac&&window.AudioContext)ac=new AudioContext()
    if(ac?.state==='suspended')ac.resume().catch(()=>{})
  }catch{}
}
// Short pitch bends and pops, triggered by a player gesture.
function sound(name){
  if(!ac)return
  function squeak(start,end,len,offset=0,type='sine',vol=.105){
    const time=ac.currentTime+offset
    const o=ac.createOscillator(),amp=ac.createGain()
    o.type=type;o.frequency.setValueAtTime(start,time)
    o.frequency.exponentialRampToValueAtTime(end,time+len)
    amp.gain.setValueAtTime(.0001,time)
    amp.gain.exponentialRampToValueAtTime(vol,time+.011)
    amp.gain.exponentialRampToValueAtTime(.0001,time+len)
    o.connect(amp).connect(ac.destination);o.start(time);o.stop(time+len+.01)
  }
  switch(name){
    case 'fire':
      for(let i=0;i<6;i++)squeak(105+40*i,42,.38,i*.085,'triangle',.2)
      break
    case 'hole':case 'orbit':case 'ufo':case 'alien':
      squeak(170,990,.27);squeak(930,65,.43,.21,'triangle');break
    case 'bomb':case 'rock':case 'quit':case 'bolt':
      for(let i=0;i<4;i++)squeak(350/(i+1),35,.38,i*.05,'triangle',.15)
      break
    case 'horn':case 'duet':
      squeak(244,232,.34,0,'sawtooth',.039);squeak(325,312,.38,.05,'triangle',.07);break
    case 'shave':case 'snow':case 'bald':
      squeak(96,170,.24,0,'sawtooth',.042);squeak(164,86,.21,.15,'sawtooth',.035);break
    case 'suck':case 'stink':case 'sock':
      squeak(340,62,.22);squeak(110,650,.11,.12);break
    case 'ring':case 'wake':
      for(let i=0;i<4;i++)squeak(1230,1060,.115,i*.079,'triangle',.07)
      break
    case 'laugh':case 'sneeze':case 'chase':
      for(let i=0;i<3;i++)squeak(380+i*70,765,.105,i*.104)
      break
    case 'sleep':squeak(169,82,.55,0,'triangle');break
    case 'long':case 'stretch':case 'lift':squeak(180,1010,.27);squeak(700,117,.16,.16);break
    case 'pop':case 'wink':squeak(480,790,.115);break
    case 'sour':case 'shock':squeak(1220,180,.39,0,'triangle');break
    case 'catch':squeak(240,380,.16,0,'triangle');squeak(620,90,.095,.12);break
    default:squeak(370,86,.23,0,'triangle',.17);squeak(600,215,.11,.02)
  }
}
const game=new FrogGame(settings,data=>{
  try{localStorage.setItem(storageKey,JSON.stringify(data))}catch{}
},sound)
let active=null
function cancel(){game.cancel();active=null}
function resize(){
  cancel()
  const css=getComputedStyle(document.body),mobile=innerWidth<=560&&innerHeight>=innerWidth
  const h=innerHeight-parseFloat(css.paddingTop)-parseFloat(css.paddingBottom)-(mobile?0:42)
  const w=Math.min(480,innerWidth,h*390/610)
  const height=Math.min(w*940/390,h)
  canvas.style.width=w+'px';canvas.style.height=height+'px'
  const ratio=Math.min(3,devicePixelRatio||1)
  canvas.width=Math.round(w*ratio);canvas.height=Math.round(height*ratio)
  const k=canvas.width/390
  ctx.setTransform(k,0,0,k,0,0)
  game.resize(canvas.height/k);draw(ctx,game)
}
function point(e){
  const r=canvas.getBoundingClientRect()
  return {x:390*(e.clientX-r.left)/r.width,y:game.l.h*(e.clientY-r.top)/r.height}
}
canvas.addEventListener('pointerdown',e=>{
  if(active!==null||e.button!==0||!e.isPrimary)return
  unlock();active=e.pointerId;canvas.setPointerCapture(active);game.down(point(e))
})
canvas.addEventListener('pointermove',e=>{
  if(active===e.pointerId||active===null&&e.pointerType==='mouse')game.move(point(e))
})
canvas.addEventListener('pointerup',e=>{
  if(active===e.pointerId){game.up(point(e));active=null}
})
for(const event of ['lostpointercapture','pointercancel']){
  canvas.addEventListener(event,e=>{if(e.pointerId===active)cancel()})
}
window.addEventListener('keydown',e=>{
  if(e.repeat||e.metaKey||e.ctrlKey||e.altKey||active!==null)return
  unlock()
  if(e.code==='KeyM'){game.muted=!game.muted;game.save();game.sound('pop');return}
  if(e.code==='KeyB'||e.code==='Escape'){
    game.page=e.code==='KeyB'&&game.page===null?0:null;game.preview=null;game.newItem=false
  }else if(game.page!==null){
    if(e.code.startsWith('Arrow')){game.page=(game.page+(e.code==='ArrowLeft'?3:1))%4;game.preview=null}
  }else if(game.win){
    if(e.code==='Enter'||e.code==='Space')game.reset()
  }else if(/^[1-4]$/.test(e.key))game.react(toolMoves[game.shelf*4+Number(e.key)-1])
  else if(e.code.startsWith('Arrow'))game.shelf=(game.shelf+(e.code==='ArrowLeft'?3:1))%4
  else if(e.code==='Space')game.react('pout')
})
window.addEventListener('resize',resize)
window.addEventListener('blur',cancel)
document.addEventListener('visibilitychange',cancel)
canvas.addEventListener('contextmenu',e=>e.preventDefault())
resize()
let last=0
function frame(now){
  game.tick(Math.min(.05,(now-last)*.001));last=now
  draw(ctx,game);requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
