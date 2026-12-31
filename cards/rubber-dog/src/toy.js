class Toy {
  constructor(sound=()=>{},storage=null){
    this.room=new Playroom(this,storage)
    this.id=0
    this.sound=sound
    this.enabled=true
    this.elapsed=0
    this.particles=[]

  }
  layout(w,h,top=0,bottom=0){
    const H=h-top-bottom
    this.w=w; this.h=h
    this.s=Math.min(w/388,H/770)
    this.mid=w/2
    this.area=Math.min(w-12,H*.6)
    this.top=top
    this.H=H
    this.base=top+H
    this.cy=top+H*.488
    this.unit=Math.min(this.s*87,(H*.512-192*this.s)/2.99,(H*.488-147*this.s)/3.27)
    this.soundX=this.mid+Math.min(this.area/2-24*this.s,159*this.s)
    this.soundY=top+48*this.s
    this.row=this.base-62*this.s
    this.gap=66*this.s
    this.foot=this.base-120*this.s
    this.select(this.id,false)
  }
  play(name){
    if(this.enabled)this.sound(name)
  }
  select(id,animate=true){
    this.id=id
    this.pet=new Rubber(id,this.mid,this.cy,this.unit)
    this.focus=0
    this.hideTitle=0
    this.hideRow=0
    this.pet.limits={left:0,right:this.w,top:this.top,bottom:this.base}
    this.touch=null
    this.treat=null
    this.particles=[]
    this.nextTreat=this.elapsed+4.5
    this.side=1
    this.eaten=0
    this.room.reset()

    if(animate){
      this.pet.boop()
      this.pet.love=0
      this.play('swap')
    }
  }
  spawn(){
    const s=this.s
    this.treat={x:this.mid+this.side*136*s,y:this.cy-132*s,vx:0,vy:0,at:this.elapsed}
  }
  eat(){
    this.treat=null
    this.side*=-1
    this.nextTreat=this.elapsed+6
    this.pet.love=1
    this.pet.tongue=1.16
    this.eaten++
    this.play('eat')
    const head=this.pet.nodes[0]
    for(let i=0;i<10;i++){
      const a=Math.PI*2*i/10
      this.particles.push({x:head.x,y:head.y,vx:Math.cos(a)*130*this.s,vy:(Math.sin(a)*110-90)*this.s,t:.54})
    }
  }
  tick(dt){
    if(this.room.album)return
    this.elapsed+=dt
    this.room.tick(dt)
    this.pet.tick(dt)
    const target=this.pet.grip && this.pet.grip.travel>7 ? 1 : 0
    this.focus+=(target-this.focus)*(target?22:7)*dt
    if(!this.room.open&&!this.treat&&this.elapsed>this.nextTreat&&!this.touch)this.spawn()
    const above=this.pet.nodes.some(n=>n.y-this.pet.r*1.72<this.top+139*this.s)
    const below=this.pet.nodes.some(n=>n.y+this.pet.r*1.72>this.foot-50*this.s)
    this.hideTitle+=((above&&target?1:0)-this.hideTitle)*(above?24:10)*dt
    this.hideRow+=((below&&target?1:0)-this.hideRow)*(below?24:10)*dt
    const b=this.treat
    if(b){
      if(this.touch?.type==='food'||b.flying){
        const head=this.pet.nodes[0]
        if(b.flying){
          b.x+=(head.x-b.x)*dt*10
          b.y+=(head.y-b.y)*dt*10
        }
        if(dist(b,head)<this.pet.r*.85)this.eat()
      }else if(this.pet.grip&&dist(b,this.pet.nodes[0])<this.pet.r*1.04)this.eat()
    }
    for(let i=this.particles.length-1;i>=0;i--){
      const p=this.particles[i]
      p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=490*this.s*dt;p.t-=dt
      if(p.t<=0)this.particles.splice(i,1)
    }
  }
  down(p){
    if(this.touch||this.room.down(p))return
    const s=this.s
    const hit=(x,y,r)=>dist(p,{x,y})<=r*s
    if(hit(this.soundX,this.soundY,25)){
      this.touch={type:'sound'}
      return
    }
    for(let i=0;i<5;i++){
      if(hit(this.mid+this.gap*(i-2),this.row,32.5)){
        this.touch={type:'dog',i}
        return
      }
    }
    if(this.treat&&hit(this.treat.x,this.treat.y,32)){
      this.touch={type:'food',x:p.x,y:p.y,travel:0}
      this.treat.flying=false
      return
    }
    const at=this.pet.nearest(p)
    if(at<0)return
    this.touch={type:'grab'}
    this.pet.grab(p,at)
  }
  move(p){
    const g=this.touch
    if(!g)return
    this.room.move(p)
    if(g.type==='grab'){
      this.pet.pull(p)
      if(this.pet.grip.travel>this.unit*.57&&!g.sounded){
        g.sounded=true
        this.play('pull')
      }
    }
    if(g.type==='food'&&this.treat){
      g.travel=Math.max(g.travel,dist(g,p))
      this.treat.x=clamp(p.x,24*this.s,this.w-24*this.s)
      this.treat.y=clamp(p.y,this.top+100*this.s,this.foot-22*this.s)
    }
  }
  up(p,cancel=false){
    const g=this.touch
    this.touch=null
    if(!g)return
    this.room.up(g,p,cancel)
    if(g.type==='grab'){
      const action=this.pet.release(cancel)
      if(!cancel)this.play(action)
    }
    if(cancel)return
    if(g.type==='dog'&&dist(p,{x:this.mid+this.gap*(g.i-2),y:this.row})<36*this.s)this.select(g.i)
    if(g.type==='sound'&&dist(p,{x:this.soundX,y:this.soundY})<30*this.s){
      this.enabled=!this.enabled
      this.play('swap')
    }
    if(g.type==='food'&&this.treat&&g.travel<8*this.s)this.treat.flying=true
  }
  draw(context){
    ctx=context
    const {w,h,s,mid,top,row,pet,elapsed:t,cy,unit,foot}=this
    ctx.lineCap='round';ctx.lineJoin='round'
    backdrop(w,h,mid,s,foot)
    const room=this.room
    if(room.album){drawAlbum(room);return}
    const k=clamp(1-(w/s-388)/1000,.9,1)
    ctx.globalAlpha=1-this.hideTitle
    title(mid,top+63*s,s*k)
    speaker(this.soundX,this.soundY,s,this.enabled)
    const hint=room.reward>0?'获得「'+toys[room.tool][3]+'」贴纸！':room.open?toys[room.tool][1]:room.complete?'拉一拉，画出彩虹':'捏一捏，拉一拉'
    label(hint,mid,top+119*s,(room.reward?19:17)*s,room.reward?'#bf5539':'#775942',600)
    ctx.globalAlpha=1-this.focus
    const shadowY=cy+unit*3.08
    oval(mid,shadowY,88*s,9*s,'#f2e2c4')
    const f=Math.sin(t*1.8)
    heart(mid-127*s,cy-(84+4*f)*s,26*s,-.31,'#ff9286',2.25)
    star(mid+126*s,cy+(32+5*f)*s,27*s,.19)
    star(mid+147*s,cy+(7+3*f)*s,11*s,.12)
    star(mid-134*s,cy+(110-f*4)*s,17*s,-.22)
    if(!room.open&&!this.treat && t<this.nextTreat-2)rays(mid+105*s,cy-pet.len/2-20*s,s*.84,Math.PI-.3)
    ctx.globalAlpha=1
    drawRainbow(room)
    for(const [i,p] of room.starTrail.entries())oval(p.x,p.y,p.t*70*s,p.t*70*s,colors[i%5])
    drawDog(pet)
    drawProps(room)
    const b=this.treat
    if(b){
      const pop=clamp((t-b.at)*5,0,1)
      bone(b.x,b.y+Math.sin(t*3)*4*s,s*.79*pop,-.42+.09*f)
    }
    for(const p of this.particles)oval(p.x,p.y,4*s*p.t/.54,3*s*p.t/.54,'#e79c33',s)
    ctx.globalAlpha=1-this.hideRow
    drawPlayControls(this.room)
    ctx.globalAlpha=1
  }
}
