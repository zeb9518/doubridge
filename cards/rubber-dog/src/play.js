// Progress belongs to a (dog, toy) pair. The toy remains replayable after a stamp.
const toys=[
  ['弹力球','把球扔给狗狗，接住 3 次',3,'运动帽','#ffc4ae'],
  ['泡泡棒','划出泡泡，戳破 6 个',6,'小花花','#b9ebf3'],
  ['痒痒羽','拖着羽毛来回挠肚子',4,'蝴蝶结','#ffccd7'],
  ['打气筒','按住气筒，看看能鼓多大',1,'酷墨镜','#c5e5c4'],
  ['追星星','拉着鼻子去碰 3 颗星星',3,'小皇冠','#ffe18a']
]
const colors=['#ff8b80','#69c6df','#fbc83e','#85cb8e','#bd9fe4']
class Playroom{
  constructor(app,storage){
    this.a=app
    this.storage=storage
    this.open=false
    this.album=false
    this.tool=-1
    this.count=Array(25).fill(0)
    this.wear=Array(5).fill(-1)
    try{
      const v=JSON.parse(storage?.getItem('rubber-dog.album.1')||'null')
      if(v){
        this.count=this.count.map((_,i)=>Number.isInteger(v.count?.[i])?clamp(v.count[i],0,toys[i%5][2]):0)
        this.wear=this.wear.map((_,i)=>{
          const j=v.wear?.[i]
          return Number.isInteger(j)&&j>=0&&j<5&&this.has(i,j)?j:-1
        })
      }
    }catch{}
  }
  save(){
    try{this.storage?.setItem('rubber-dog.album.1',JSON.stringify({count:this.count,wear:this.wear}))}catch{}
  }
  has(d,j){return this.count[d*5+j]>=toys[j][2]}
  get complete(){
    for(let j=0;j<5;j++)if(!this.has(this.a.id,j))return false
    return true
  }
  get total(){return this.count.filter((v,i)=>v===toys[i%5][2]).length}
  reset(){
    const a=this.a
    this.fx=[]
    this.bubbles=[]
    this.timer=0
    this.reward=0
    this.chain=0
    this.rainbow=[]
    this.pulse=0
    this.delay=0
    this.travel=0
    this.air=0
    this.starStep=0
    this.starTrail=[]
    this.prop=null
    a.pet.air=0
    a.pet.wear=this.wear[a.id]
    if(this.tool<0)return
    a.treat=null
    const {mid,s,cy}=a
    const x=mid+132*s
    this.prop={x,y:cy-85*s,vx:0,vy:0,angle:0,rest:true,ready:true}
    if(this.tool===1){
      this.prop.y=cy+112*s
      for(let i=0;i<7;i++)this.bubble({x:mid+(i%2?1:-1)*(108+36*Math.random())*s,y:cy+(i*52-156)*s})
    }
    if(this.tool===2)this.prop.y=cy+45*s
    if(this.tool===3)this.prop.y=cy+106*s
    if(this.tool===4)this.nextStar()
  }
  choose(j){
    this.open=j>=0
    this.tool=j
    this.reset()
    this.a.nextTreat=this.a.elapsed+4.5
    this.a.play('swap')
  }
  award(p){
    const a=this.a,j=this.tool,i=a.id*5+j
    this.chain++
    this.pulse=.3
    if(this.has(a.id,j))return
    this.count[i]++
    if(this.has(a.id,j)){
      this.wear[a.id]=a.pet.wear=j
      this.reward=2.4
      this.burst(p,28,2)
      a.pet.love=1
      a.pet.tongue=1.3
      a.play('prize')
    }
    this.save()
  }
  burst(p,n,size=1){
    for(let i=0;i<n;i++){
      const angle=Math.PI*2*i/n,v=(65+Math.random()*116)*this.a.s*size
      this.fx.push({x:p.x,y:p.y,vx:Math.cos(angle)*v,vy:(Math.sin(angle)-.6)*v,life:.5+Math.random()*.27,c:colors[i%5]})
    }
    if(this.fx.length>110)this.fx.splice(0,this.fx.length-110)
  }
  nextStar(){
    const {mid,cy,pet,s}=this.a
    const i=this.starStep++%6
    const dx=[1,-1,.2,-1,1,-.3][i]*Math.min(124*s,pet.unit*1.82)
    const dy=[-.4,-.66,-1.48,.75,.88,-1.43][i]*pet.unit
    this.prop.x=mid+dx
    this.prop.y=cy-pet.len*.5+dy
  }
  bubble(p){
    const s=this.a.s
    if(this.bubbles.length>=26)this.bubbles.shift()
    this.bubbles.push({x:p.x,y:p.y,r:(15+Math.random()*12)*s,t:Math.random()*6,speed:(27+Math.random()*27)*s,shade:Math.floor(Math.random()*3)})
  }
  popAt(p){
    for(let i=this.bubbles.length-1;i>=0;i--){
      const b=this.bubbles[i]
      if(dist(p,b)<b.r+7*this.a.s){
        this.bubbles.splice(i,1)
        this.burst(b,7)
        this.a.play('pop')
        this.a.pet.dw+=3
        this.a.pet.tongue=.5
        this.award(b)
        return true
      }
    }
    return false
  }
  // All coordinates used here are shared with the illustrated controls.
  control(p){
    const a=this.a,{s,mid,foot,row,gap}=a
    if(this.album){
      if(Math.abs(p.y-(a.top+Math.max(a.H/2-365*s,54*s)))<36*s&&Math.abs(p.x-mid+151*s)<32*s)return 'back'
      if(Math.abs(p.y-(a.top+a.H/2+300*s))<29*s&&Math.abs(p.x-mid)<90*s)return 'back'
      const j=Math.round((p.x-mid)/(66*s))+2
      const d=Math.round((p.y-a.top-a.H/2-13*s)/(78*s))+2
      if(j>=0&&j<=4&&d>=0&&d<=4)return 'stamp'+(d*5+j)
      return 'page'
    }
    if(Math.abs(p.y-foot+31*s)<23*s){
      if(Math.abs(p.x-mid+125*s)<54*s)return 'album'
      if(Math.abs(p.x-mid-125*s)<54*s)return 'toggle'
    }
    if(this.open){
      for(let j=0;j<5;j++)if(dist(p,{x:mid+(j-2)*gap,y:row})<32.5*s)return 'tool'+j
    }
    return null
  }
  activate(key){
    const a=this.a
    if(key==='back'||key==='album'){
      this.album=key==='album'
      a.play('swap')
    }
    if(key==='toggle')this.choose(this.open?-1:0)
    if(key.startsWith('tool'))this.choose(+key.slice(4))
    if(key.startsWith('stamp')){
      const i=+key.slice(5),id=Math.floor(i/5),j=i%5
      this.album=false
      const owned=this.has(id,j)
      if(owned)this.wear[id]=this.wear[id]===j?-1:j
      this.save()
      this.tool=-1
      a.select(id,false)
      this.choose(owned?-1:j)
      if(owned)a.pet.boop()
    }
  }
  down(p){
    const a=this.a,s=a.s
    const key=this.control(p)
    if(key){a.touch={type:'control',key};return true}
    if(this.tool<0)return false
    const q=this.prop,near=dist(p,q)<38*s
    if(this.tool===0&&near){
      a.touch={type:'ball',start:p,last:p,time:a.elapsed,travel:0}
      q.rest=false;q.vx=0;q.vy=0
      return true
    }
    if(this.tool===1){
      if(!near&&this.popAt(p)){a.touch={type:'pop'};return true}
      if(near||(a.pet.nearest(p)<0&&p.y>a.top+143*s&&p.y<a.foot-52*s)){
        a.touch={type:'wand',last:p}
        q.x=p.x;q.y=p.y
        for(let i=-1;i<=1;i++)this.bubble({x:p.x+i*27*s,y:p.y-38*s})
        a.play('swap')
        return true
      }
    }
    if(this.tool===2&&near){
      a.touch={type:'feather',last:p}
      return true
    }
    if(this.tool===3&&near){
      a.touch={type:'pump'}
      this.air=Math.min(1,this.air+.18)
      a.play('pull')
      return true
    }
    return false
  }
  move(p){
    const a=this.a,g=a.touch,q=this.prop,s=a.s
    if(g.type==='pop'){this.popAt(p);return}
    if(!['ball','wand','feather'].includes(g.type))return
    const prev={x:q.x,y:q.y}
    q.x=clamp(p.x,Math.max(29*s,a.mid-176*s),Math.min(a.w-29*s,a.mid+176*s))
    q.y=clamp(p.y,a.top+154*s,a.foot-73*s)
    const moved=dist(prev,q)
    if(g.type==='ball'){
      g.travel=Math.max(g.travel,dist(p,g.start))
      if(moved>.5){
        const dt=Math.max(1/90,a.elapsed-g.time)
        q.vx=.48*q.vx+.52*(q.x-prev.x)/dt
        q.vy=.48*q.vy+.52*(q.y-prev.y)/dt
        g.time=a.elapsed
      }
    }else if(g.type==='wand'&&dist(g.last,q)>26*s){
      this.bubble({x:q.x,y:q.y-30*s})
      g.last={x:q.x,y:q.y}
    }else if(g.type==='feather'&&a.pet.nearest(q)>=0&&moved>0){
      this.travel+=moved
      a.pet.love=.5
      a.pet.tongue=.7
      a.pet.squish=.265
      a.pet.dw+=clamp((q.x-prev.x)/s,-6,6)*.2
      if(this.travel>72*s){
        this.travel%=72*s
        this.burst(q,5)
        this.award(q)
        a.play('tickle')
        for(const n of a.pet.nodes)n.du+=Math.sin(a.elapsed*16)*s*210
      }
    }
  }
  up(g,p,cancel){
    const a=this.a,q=this.prop
    if(g.type==='control'&&!cancel&&this.control(p)===g.key)this.activate(g.key)
    if(g.type==='ball'){
      if(cancel){q.rest=true;return}
      q.ready=true
      if(g.travel<9*a.s){
        const h=a.pet.nodes[0]
        q.vx=(h.x-q.x)*4.2
        q.vy=(h.y-q.y)*4.2-104*a.s
      }else{
        const speed=Math.hypot(q.vx,q.vy)||1
        const damp=Math.min(1,1000*a.s/speed)*clamp(1-(a.elapsed-g.time)*6,0,1)
        q.vx*=damp;q.vy*=damp
      }
      a.play('pull')
    }
    if(g.type==='wand'||g.type==='feather')q.returning=true
  }
  ball(dt){
    const a=this.a,{s,mid,top,foot,pet}=a,q=this.prop
    if(a.touch?.type==='ball')return
    const floor=foot-77*s,edge=Math.min(a.w/2-28*s,165*s),ceil=top+158*s
    if(!q.rest){
      q.vy+=854*s*dt
      q.x+=q.vx*dt;q.y+=q.vy*dt
      q.angle+=q.vx*dt/(s*27)
      // After a catch, let the returned ball settle beside the dog.
      if(!q.ready&&!pet.grip&&Math.abs(q.x-mid)<pet.r+26*s){
        q.x=mid+Math.sign(q.x-mid||1)*(pet.r+26*s)
        q.vx*=-.36
      }
      if(Math.abs(q.x-mid)>edge){
        q.x=mid+Math.sign(q.x-mid)*edge
        q.vx*=-.82
      }
      if(q.y>floor||q.y<ceil){
        q.y=clamp(q.y,ceil,floor)
        q.vy*=-.74
        q.vx*=.82
        if(Math.abs(q.vy)<46*s&&q.y===floor)q.rest=true
      }
    }
    const h=pet.nodes[0]
    let nearest=h
    for(const n of pet.nodes)if(dist(n,q)<dist(q,nearest))nearest=n
    const d=dist(nearest,q),bound=pet.r*.94+22*s
    if(!q.ready&&d>bound+12*s&&pet.grip)q.ready=true
    if(d<bound&&this.delay<=0&&(!q.rest||pet.grip)&&q.ready){
      q.ready=false
      const dir=q.x<nearest.x?-1:1
      q.rest=false
      q.vx=dir*(150+Math.min(150,Math.abs(nearest.du)/s*.47))*s
      q.vy=-(255+Math.min(190,Math.abs(nearest.dv)/s*.5))*s
      q.x=clamp(nearest.x+dir*(bound+2*s),mid-edge,mid+edge)
      pet.tongue=.69
      pet.dw+=dir*4
      nearest.du-=dir*580*s
      this.delay=.32
      this.burst(q,6)
      a.play('bounce')
      this.award(q)
    }
  }
  tick(dt){
    this.timer+=dt
    this.delay=Math.max(0,this.delay-dt)
    this.reward=Math.max(0,this.reward-dt)
    this.pulse=Math.max(0,this.pulse-dt)
    const a=this.a,s=a.s,q=this.prop,pet=a.pet,g=a.touch?.type
    for(let i=this.fx.length-1;i>=0;i--){
      const p=this.fx[i]
      p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=480*dt*s;p.life-=dt
      if(p.life<=0)this.fx.splice(i,1)
    }
    if(this.complete){
      const n=pet.grip?pet.nodes[pet.grip.i]:null
      if(n&&pet.grip.travel>8&&(!this.rainbow.length||dist(n,this.rainbow.at(-1))>3*s)){
        this.rainbow.push({x:n.x,y:n.y,t:.65})
      }
      for(const p of this.rainbow)p.t-=dt
      while(this.rainbow[0]?.t<=0)this.rainbow.shift()
    }
    if(this.tool===0)this.ball(dt)
    if(this.tool===1){
      for(let i=this.bubbles.length-1;i>=0;i--){
        const b=this.bubbles[i]
        b.t+=dt;b.y-=b.speed*dt;b.x+=Math.sin(b.t*2)*14*s*dt
        b.x=clamp(b.x,b.r,a.w-b.r)
        if(b.y<a.top+145*s)this.bubbles.splice(i,1)
        else if(pet.grip&&dist(pet.nodes[0],b)<pet.r*.63+b.r)this.popAt(b)
      }
      if(this.bubbles.length<7&&this.delay===0){
        this.bubble({x:a.mid+(Math.random()>.5?1:-1)*(105+Math.random()*46)*s,y:a.foot-84*s})
        this.delay=.52
      }
    }
    if((this.tool===1||this.tool===2)&&q.returning&&!['wand','feather'].includes(g)){
      q.x+=(a.mid+132*s-q.x)*dt*9
      q.y+=(a.cy+(this.tool===1?112:45)*s-q.y)*dt*9
    }
    if(this.tool===3){
      if(g==='pump'&&this.delay===0)this.air+=dt*.67
      else if(g!=='pump')this.air=Math.max(0,this.air-dt*.08)
      if(this.air>=1){
        this.air=0;this.delay=.6
        pet.boop()
        this.burst({x:a.mid,y:a.cy},30,1.65)
        this.award({x:a.mid,y:a.cy})
        a.play('puff')
        if(a.touch)a.touch.type='spent'
      }
      pet.air+=(this.air-pet.air)*dt*(this.delay?22:9)
    }
    if(this.tool===4){
      const h=pet.nodes[0]
      if(pet.grip){
        if(!this.starTrail.length||dist(h,this.starTrail.at(-1))>7*s)this.starTrail.push({x:h.x,y:h.y,t:.34})
        if(!this.delay&&dist(h,q)<pet.r*.53+19*s){
          this.burst(q,14)
          this.award(q)
          pet.love=.78;pet.tongue=.65
          a.play('pop')
          this.nextStar();this.delay=.27
        }
      }
      for(const p of this.starTrail)p.t-=dt
      while(this.starTrail.length&&this.starTrail[0].t<=0)this.starTrail.shift()
    }
  }
}
