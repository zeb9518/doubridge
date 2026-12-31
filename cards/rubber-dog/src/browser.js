const canvas=document.querySelector('canvas')
const context=canvas.getContext('2d',{alpha:false})
const sounds={}
function play(name){
  try{
    const sound=sounds[name]||(sounds[name]=new Audio(audioBank[name]))
    sound.volume=.49
    sound.currentTime=0
    sound.play().catch(()=>{})
  }catch{}
}
let storage
try{storage=window.localStorage}catch{}
const toy=new Toy(play,storage)
let active=null,secondary=null
function resize(){
  const rect=canvas.getBoundingClientRect()
  const w=rect.width,h=rect.height
  const dpr=Math.min(window.devicePixelRatio||1,Math.sqrt(3200000/(w*h)))
  canvas.width=Math.round(w*dpr)
  canvas.height=Math.round(h*dpr)
  context.setTransform(canvas.width/w,0,0,canvas.height/h,0,0)
  const style=getComputedStyle(document.documentElement)
  active=secondary=null
  toy.layout(w,h,parseFloat(style.paddingTop)||0,parseFloat(style.paddingBottom)||0)
  toy.draw(context)
}
function coords(e){
  const r=canvas.getBoundingClientRect()
  return {x:(e.clientX-r.left)*toy.w/r.width,y:(e.clientY-r.top)*toy.h/r.height}
}
canvas.addEventListener('pointerdown',e=>{
  if(e.button!==0)return
  const p=coords(e)
  if(active!==null){
    if(secondary===null&&toy.pet.join(p)){
      secondary=e.pointerId
      canvas.setPointerCapture(secondary)
    }
    return
  }
  toy.down(p)
  if(toy.touch){
    active=e.pointerId
    canvas.setPointerCapture(active)
    canvas.style.cursor='grabbing'
  }
})
canvas.addEventListener('pointermove',e=>{
  const p=coords(e)
  if(active===e.pointerId)toy.move(p)
  else if(secondary===e.pointerId)toy.pet.pull(p,true)
  else if(active===null){
    const over=toy.pet.nearest(p)>=0||(toy.treat&&dist(p,toy.treat)<32*toy.s)
    const room=toy.room
    const interactive=room.control(p)||(room.prop&&dist(p,room.prop)<38*toy.s)||room.bubbles.some(b=>dist(p,b)<b.r+5*toy.s)
    const button=interactive||(Math.abs(p.y-toy.row)<33*toy.s&&Math.abs(p.x-toy.mid)<165*toy.s)||dist(p,{x:toy.soundX,y:toy.soundY})<26*toy.s
    canvas.style.cursor=over?'grab':button?'pointer':'default'
  }
})
function finishPointer(e){
  if(secondary!==null&&(e.pointerId===active||e.pointerId===secondary)){
    const second=e.pointerId===secondary
    toy.pet.separate(second)
    if(!second)active=secondary
    secondary=null
    return
  }
  if(e.pointerId!==active)return
  const p=coords(e)
  if(e.type==='pointerup')toy.move(p)
  toy.up(p,e.type!=='pointerup')
  active=null
  canvas.style.cursor='default'
}
for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,finishPointer)
canvas.addEventListener('contextmenu',e=>e.preventDefault())
window.addEventListener('resize',resize)
function cancel(){
  active=secondary=null
  toy.up({},true)
  for(const audio of Object.values(sounds))audio.pause()
}
window.addEventListener('blur',cancel)
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()})
window.addEventListener('keydown',e=>{
  if(e.repeat||active!==null)return
  if(e.key==='Escape'){if(toy.room.album)toy.room.activate('back');else toy.room.choose(-1);return}
  if(toy.room.album)return
  if(e.key.toLowerCase()==='t')toy.room.activate('toggle')
  if(e.key.toLowerCase()==='b')toy.room.activate('album')
  if(/^[1-5]$/.test(e.key))toy.room.choose(+e.key-1)
  if(e.key==='ArrowLeft'||e.key==='ArrowRight')toy.select((toy.id+(e.key==='ArrowLeft'?4:1))%5)
  if(e.key===' '){e.preventDefault();toy.pet.boop();toy.play('boop')}
  if(e.key.toLowerCase()==='m'){toy.enabled=!toy.enabled;toy.play('swap')}
})
let last,acc=0
function frame(now){
  acc+=last===undefined?0:Math.min(.066,(now-last)*.001)
  last=now
  while(acc>=1/120){ toy.tick(1/120);acc-=1/120 }
  toy.draw(context)
  requestAnimationFrame(frame)
}
resize()
requestAnimationFrame(frame)
