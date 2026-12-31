function floorChallenge(n) {
  const progress=Math.min(1,(n-1)/42)
  const altitude=1-Math.exp(-(n-1)/28)
  return {
    speed:1.55+2.25*progress,limit:66-40*progress,perfect:13-5*progress,
    windPower:12+29*altitude,birdBoost:.22+.38*altitude,
    windRate:1/(9-7.15*altitude),birdRate:1/(11-8.6*altitude)
  }
}

// Waiting time is measured in fractions of the current average interval.
// Climbing speeds up a wait already in progress without resetting either clock.
function skyEvents(random){
  const wait=()=>.45+random()*1.1
  const create=()=>({remaining:wait()*.78,progress:1,power:0,amount:0,direction:1})
  const wind=create(),bird=create()
  const smooth=u=>u*u*(3-2*u)
  function advance(event,dt,rate,level){
    if(event.progress===1){
      event.remaining-=dt*rate
      if(event.remaining>0)return
      dt=-event.remaining/rate
      event.progress=0
      event.direction=random()<.5?-1:1
      event.duration=event===wind?3.6+random()*1.6:2.35+random()*.95
      event.power=event===wind?level.windPower:level.birdBoost
      event.variant=random()
    }
    event.progress=Math.min(1,event.progress+dt/event.duration)
    const edge=Math.min(event.progress,1-event.progress)
    event.amount=smooth(Math.min(1,edge/(event===wind ? .38 : .46)))
    if(event.progress===1)event.remaining=wait()
  }
  return {wind,bird,tick(dt,level){
    advance(wind,dt,level.windRate,level)
    advance(bird,dt,level.birdRate,level)
  }}
}

function dogTower(c, host) {
  const {ink,paper,yellow,coral,local,path,oval,box,text,paw,spark,heart,bone,bird,breeze,floor,world,logo,sling}=dogArt(c)
  const clamp=(n,low,high)=>Math.max(low,Math.min(n,high))
  const ease=p=>1-Math.pow(1-clamp(p,0,1),3)
  let H=720,t=0,state='home',age=0,paused=false,soundOn=host.soundOn
  let best=host.best,record=false,combo=0,score=0,lives=3,perfect=0
  let tower=[],x=195,y=0,phase=0,id=0,notice='',noticeTime=0,delta=0
  const roof=()=>H-322
  const top=()=>tower[tower.length-1]
  const hookY=()=>H*.235+6*Math.sin(phase*2)
  let challenge=floorChallenge(1)
  let sky=null,releaseX=0,releaseY=0,landingX=0
  let tip=null
  const shownTips=new Set()
  const onTarget=offset=>Math.abs(offset)<=challenge.limit
  const launchPhase=()=>score===0?-.76:score%2?Math.PI-1.38:-1.38
  const buttons=()=>H-73
  function change(next){state=next;age=0}
  function sfx(name){if(soundOn)host.sound(name)}
  function aim(){
    const swing=Math.sin(phase)
    x=195+91*swing;y=hookY()
    const wind=sky.wind
    // Keep both edges reachable even during a strong crosswind.
    landingX=x+wind.direction*wind.power*wind.amount*(1-swing*swing)
  }
  function updateSky(dt){
    const {wind,bird}=sky
    const previous=bird.power*bird.amount
    sky.tick(dt,challenge)
    if(state==='aim'){
      const boost=(previous+bird.power*bird.amount)/2
      phase+=dt*challenge.speed*(1+boost)
    }
    if(tip){
      tip.age+=dt
      if(tip.age>=tip.duration)tip=null
    }
    if(tip)return
    if(wind.amount>.04&&!shownTips.has('wind')){
      shownTips.add('wind')
      tip={age:0,duration:2.65,label:'留意风向，箭头是落点'}
    }else if(bird.progress>.1&&bird.progress<.4&&!shownTips.has('bird')){
      shownTips.add('bird')
      tip={age:0,duration:2.1,label:'小鸟飞过，吊钩加速'}
    }else if(state==='aim'&&lives<3&&!shownTips.has('heal')){
      shownTips.add('heal')
      tip={age:0,duration:2,label:'连续完美 3 次补一颗心'}
    }
  }
  function nextFloor(){
    challenge=floorChallenge(score+1)
    id=[0,2,3,4,5,1][score%6]
    phase=launchPhase()
    aim()
    change('aim')
  }
  function start(){
    score=combo=perfect=0;lives=3;record=false;paused=false;noticeTime=0
    sky=skyEvents(host.random||Math.random)
    shownTips.clear()
    tip={age:0,duration:2.15,label:'对准绿条，点击放下'}
    tower=[{x:195,id:1}];nextFloor();sfx('start')
  }
  function action(px,py){
    if(px==null){px=195;py=buttons()}
    if(py<=73&&px>=324){
      soundOn=!soundOn;host.save(best,soundOn);sfx('start');return
    }
    if(state==='home'||state==='over'){
      if(Math.abs(px-195)<122&&Math.abs(py-buttons())<40)start()
      return
    }
    if((py<=73&&px>=268)||paused){paused=!paused;return}
    if(state==='aim'){
      releaseX=x;releaseY=y
      delta=landingX-top().x
      change('fall');sfx('release')
    }
  }
  function hit(){
    const aligned=Math.abs(delta)<=challenge.perfect
    if(aligned){landingX=x=top().x;combo++;perfect++}else combo=0
    tower.push({x,id})
    if(tower.length>10)tower.shift()
    score++
    if(score>best){record=true;best=score;host.save(best,soundOn)}
    const heal=combo>0&&combo%3===0&&lives<3
    if(heal)lives++
    notice=heal?'连击补心 +1':aligned?(combo>1?'完美 × '+combo:'完美对齐！'):'稳稳接住！'
    noticeTime=.56
    sfx(aligned?'perfect':'hit')
    change('land')
  }
  function tick(dt){
    if(paused)return
    t+=dt;age+=dt;noticeTime-=dt
    if(state!=='home'&&state!=='over')updateSky(dt)
    if(state==='aim'){
      aim()
    }else if(state==='fall'){
      const target=roof()-94
      y=Math.min(target,releaseY+115*age+1725*age*age)
      const fraction=clamp((y-releaseY)/Math.max(1,target-releaseY),0,1)
      x=releaseX+(landingX-releaseX)*fraction**1.4
      if(y>=target){
        x=landingX
        if(onTarget(delta))hit()
        else{combo=0;lives--;change('miss');sfx('miss')}
      }
    }else if(state==='miss'&&age>.83){
      if(lives===0){change('over');sfx('end')}
      else nextFloor()
    }else if(state==='land'&&age>.51)nextFloor()
  }
  function circle(x,y,r,fill=paper){oval(x,y+2,r,r,ink);oval(x,y,r,r,fill,3)}
  function soundIcon(){
    circle(350,42,20)
    local(350,42,0,()=>{
      path([[-10,-4],[-6,-4],[0,-9],[0,9],[-6,4],[-10,4],null],ink,2.4)
      if(soundOn){
        path([[5,-5],[10,0,5,5]],null,2.6)
        path([[9,-9],[17,0,9,9]],null,2.6)
      }else{
        path([[5,-4],[12,4]],null,2.7)
        path([[12,-4],[5,4]],null,2.7)
      }
    })
  }
  function crown(x,y){
    local(x,y,-.13,()=>{
      path([[-11,7],[-14,-8],[-6,-3],[0,-12],[6,-3],[14,-8],[11,7],null],yellow,2.8)
      path([[-9,11],[9,11]],null,2.6)
      oval(0,0,2.4,2.4,coral)
    })
  }
  function menuButton(label){
    const cy=buttons()
    local(195,cy,0,()=>{
      box(-111,-30,222,67,32,ink,4.5)
      box(-111,-32,222,63,31,'#ef9138',4.5)
      box(-109,-30,218,53,28,yellow,0)
      path([[-97,-10],[-91,-23,-76,-23]],null,4,paper)
      oval(-68,-23,2.5,2.5,paper)
      paw(-66,-1,1.13,-.28)
      text(label,21,-2,27,ink,900,1.15,ink)
      for(const i of [-1,1])local(i*129,0,0,()=>{
        path([[0,-8],[10,-17]],null,4)
        path([[2,3],[16,4]],null,4)
        path([[0,14],[9,21]],null,4)
      },i,1)
    })
  }
  function cover(){
    world(H,t,0)
    const cx=195+Math.sin(t*1.45)*28,cy=H*.331+Math.cos(t*2.9)*3
    floor(195,roof(),1,t)
    sling(cx,cy);floor(cx,cy,0,t)
    const mid=(cy+94+roof())/2
    text('小狗能住多高？',195,mid,17,ink,900,5)
    for(const i of [-1,1])local(195+92*i,mid+Math.sin(t*4)*3,0,()=>path([[-5,-3],[0,2],[5,-3]],null,3.4))
    bone(54,cy-32,.98,-.52)
    spark(82,cy-57,.65);spark(330,cy-21,1)
    bird(349,cy+23+Math.sin(t*3)*4,-1,t,.82)
    spark(75,roof()-21,.85)
    logo(109,t)
    box(19,23,125,36,19,paper,3)
    crown(42,40);text('最高 '+best+' 层',94,42,best>999?13:15,ink,800)
    menuButton('开始盖楼')
  }
  function weather(){
    const {wind,bird:flight}=sky
    const gap=roof()-(H*.235+94)
    const mid=roof()-gap*.55
    if(wind.amount>0){
      breeze(mid,wind.direction,wind.progress*wind.duration,wind.amount,gap,wind.power,wind.variant)
    }
    if(flight.progress<1){
      // Begin and end beyond the widest tail stroke, with a new arc each flight.
      const u=flight.progress
      const bx=195+flight.direction*(u-.5)*520
      const by=mid+Math.min(29,gap*.17)*Math.sin(u*2*Math.PI+flight.variant*6.28)
      bird(bx,by,flight.direction,t,Math.min(1,gap/132))
    }
  }
  function drawTip(){
    if(!tip||state==='over')return
    const p=clamp(Math.min(tip.age/.32,(tip.duration-tip.age)/.46),0,1)
    const opacity=p*p*(3-2*p)
    local(195,H-65+9*(1-opacity),0,()=>{
      c.globalAlpha=opacity
      box(-111,-23,222,46,23,paper,3.4)
      text(tip.label,0,1,18)
    })
  }
  function hud(){
    box(18,21,132,44,22,paper,3.5)
    paw(43,44,1,-.18)
    text(score+' 层',98,45,score>999?18:23,ink,900)
    for(let j=0;j<3;j++)heart(175+j*29,43,1.12,j<lives?coral:paper)
    circle(299,42,20)
    if(!paused){
      box(291,33,5,18,2,ink,0);box(302,33,5,18,2,ink,0)
    }else path([[294,33],[307,42],[294,51],null],ink,2)
  }
  function playfield(){
    const shift=state==='land'?94*(1-ease((age-.06)/.42)):0
    const scroll=94*score-shift
    world(H,t,scroll)
    const roofY=roof()-shift
    for(let n=0;n<tower.length;n++){
      const item=tower[n],sy=roofY+(tower.length-1-n)*94
      if(sy>H+20)continue
      let scale=1,pose=''
      if(state==='land'&&item===top()){
        scale=1-.12*Math.sin(Math.min(1,age/.26)*Math.PI)
        pose='happy'
      }
      floor(item.x,sy,item.id,t,pose,0,scale)
    }
    if(state==='aim')weather()
    if(state==='aim'||state==='fall'){
      const center=top().x,limit=challenge.limit
      // Target area and a projected center remain readable even after a crooked drop.
      box(center-limit,roof()-4,limit*2,9,4,'#9de558',2.4)
      const ok=onTarget(landingX-center)
      if(state==='aim'){
        const night=score>=13
        const length=roof()-y-113
        for(let d=8;d<length-8;d+=10){
          const px=x+(landingX-x)*(d/length)**1.4
          oval(px,y+94+d,2.2,2.2,night?paper:ink,.8,night?ink:paper)
        }
        path([[landingX-8,roof()-25],[landingX,roof()-14],[landingX+8,roof()-25],null],ok?'#8bd540':coral,2.6)
        sling(x,y,night)
      }
      floor(x,y,id,t)
    }
    if(state==='miss'){
      const d=Math.sign(delta)
      floor(x+d*age*238,y+age*age*1250,id,t,'oops',d*age*2.6)
      text('偏了一点！',195,roof()-147,25,ink,900,7)
    }
    if(state!=='aim')weather()
    drawTip()
    if(noticeTime>0){
      const p=1-noticeTime/.56
      c.save();c.globalAlpha=Math.min(1,noticeTime*9)
      local(top().x,roof()-131-25*p,0,()=>{
        if(combo>0)for(const i of [-1,1]){
          spark(i*(79+15*p),-4-12*p,1)
          spark(i*62,-28*p,.55,coral)
        }
        text(notice,0,0,24,ink,900,7)
      },.75+.25*ease(p*5))
      c.restore()
    }
    hud()
    if(paused||state==='over'){
      c.fillStyle='rgba(42,32,27,.4)';c.fillRect(0,0,390,H)
      const cy=H*.455
      local(195,cy,0,()=>{
        box(-140,-98,280,207,27,ink,4)
        box(-140,-103,280,206,27,paper,4)
        bone(0,-103,1.55,-.08,yellow)
        text(paused?'休息一下':record?'新纪录！':'本次盖楼',0,-56,25)
        text(score+' 层',0,0,44,ink,900)
        text(paused?'点击继续':'完美 '+perfect+' 次     最高 '+best+' 层',0,60,18)
      })
      if(!paused)menuButton('再盖一次')
    }
  }
  function draw(){
    c.lineCap='round';c.lineJoin='round'
    if(state==='home')cover()
    else playfield()
    soundIcon()
  }
  return {
    action,tick,draw,
    resize(h){H=h},
    pause(){if(state==='aim'||state==='fall')paused=true},
    status(){return {state,score,best,combo,lives,paused,soundOn,
      offset:landingX-(top()?.x??195),limit:challenge.limit,drift:landingX-x,
      windy:!!sky?.wind.amount,flying:!!sky?.bird.amount,
      wind:sky?sky.wind.direction*sky.wind.amount*sky.wind.power:0,
      boost:sky?sky.bird.amount*sky.bird.power:0}}
  }
}
