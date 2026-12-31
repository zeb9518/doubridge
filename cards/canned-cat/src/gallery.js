// The collection keeps its own actors. A single clock advances visible
// kittens and freezes their place in the action while a detail view is open.
const gallery=(()=>{
  const entries=[]
  let running=false,frame=0,last=0
  const title=$('albumTitle')
  deco(title,'star',0,23,21,-15)
  deco(title,'glint',24,8,13,0,'white')
  deco(title,'star',245,8,22,12)
  deco(title,'glint',231,38,15,0,'white')

  function addSlot(id){
    const slot=document.createElement('button')
    slot.className='slot'
    slot.onclick=()=>{
      fromAlbum=true
      setup(id,owned[id],false)
      petting()
      sound('cat',id)
    }
    $('collection').append(slot)
    return {slot}
  }
  function fill(entry,id,kind,rank){
    const {slot}=entry
    entry.kind=kind
    entry.gift=gifts[id]
    slot.disabled=kind===null
    if(slot.disabled){
      const label=id===8?'隐藏款':'未遇见'
      slot.setAttribute('aria-label',label)
      slot.innerHTML='<span class="mystery">'+tin(0,true)+'<b>?</b></span><span class="nickname">'+label+'</span>'
      return
    }
    const name=kitties[id][0]
    slot.setAttribute('aria-label','逗逗'+name)
    slot.innerHTML=kitten(id,kind)+'<span class="nickname">'+name+'</span>'
    slot.style.setProperty('--delay',-Math.random()*3+'s')
    const face=expressions.create('slot-'+id)
    const sprite=slot.querySelector('.cat')
    face.mount(sprite,id,art.cuts[id])
    if(gifts[id])sprite.insertAdjacentHTML('beforeend',pin(id))
    entry.actor=idle.actor(id,slot,face)
    // Interleave signature gestures with shorter blinks and ear twitches.
    const favorite=idle.habits[id]
    const long=['yawn','hide'].filter(name=>name!==favorite)
    if(Math.random()<.5)long.reverse()
    entry.actions=[favorite,'blink','ears','blink',long[0],
      'ears',favorite,'blink',long[1]||'ears','blink']
    entry.step=0
    entry.elapsed=0
    entry.delay=220+rank*390+Math.random()*360
    entry.active=false
  }
  function advance(entry,delta){
    const {actor}=entry
    if(!actor)return
    if(!entry.active){
      entry.delay-=delta
      if(entry.delay>0)return
      const action=entry.actions[entry.step++%entry.actions.length]
      entry.duration=idle.lengths[action]*(.9+Math.random()*.23)
      entry.direction=Math.random()<.5?-1:1
      actor.begin(action)
      entry.elapsed=0
      entry.active=true
    }
    entry.elapsed+=delta
    if(entry.elapsed>=entry.duration){
      actor.reset()
      entry.active=false
      entry.delay=1200+Math.random()*2350
    }else actor.draw(entry.elapsed/entry.duration,entry.direction)
  }
  function tick(now){
    if(!running)return
    // A smaller frame budget is enough for the miniature sprites.
    if(now-last>=32){
      const delta=now-last
      last=now
      for(const entry of entries)advance(entry,delta)
    }
    frame=requestAnimationFrame(tick)
  }
  function pause(){
    cancelAnimationFrame(frame)
    running=false
  }
  function updateMotion(){
    pause()
    if(reduced.matches){
      for(const entry of entries){
        entry.actor?.reset()
        entry.active=false
      }
    }else if(page==='album'&&!document.hidden&&entries.some(entry=>entry.actor)){
      running=true
      last=performance.now()
      frame=requestAnimationFrame(tick)
    }
  }
  function open(){
    let rank=0
    owned.forEach((kind,id)=>{
      const entry=entries[id]??=addSlot(id)
      if(entry.kind!==kind||entry.gift!==gifts[id])fill(entry,id,kind,rank)
      if(kind===null)return
      rank++
      if(bonds[id]===7&&!entry.slot.querySelector(':scope > .heart')){
        entry.slot.insertAdjacentHTML('beforeend',icon('heart'))
      }
    })
    $('albumTip').textContent=rank?'点点猫咪，陪它玩一会儿':'打开第一罐，认识新朋友'
    updateMotion()
  }
  document.addEventListener('visibilitychange',updateMotion)
  reduced.addEventListener('change',updateMotion)
  return {open,pause}
})()
