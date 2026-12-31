// All lengths are in logical pixels. Time integration runs at 120 Hz.
const clamp = (x, a, b) => Math.max(a, Math.min(b, x))
const dist = (a,b) => Math.hypot(a.x-b.x,a.y-b.y)
const dogs = [
  // coat, muzzle, belly, ears, width, length, pull range, release frequency, damping
  ['腊肠犬','#51403a','#be926d','#c39872','#51403a',.91,3.08,1.42,15.4,4.9],
  ['巴哥犬','#f4ecd9','#f4ecd9',null,'#191715',1.12,1.07,.73,21,7.6],
  ['柯基犬','#ffce83','#ffce83','#fffefa','#ffce83',1.09,1.32,.95,18.7,4.05],
  ['哈士奇','#bcb9b7','#fffefa','#fffefa','#bcb9b7',1.02,1.89,1.15,20.4,4.55],
  ['拉布拉多','#fff5ce','#fff5ce',null,'#edca93',1.025,2.05,1.10,14.2,5.8]
].map(([name,coat,muzzle,belly,ear,width,length,range,freq,damp]) =>
  ({name,coat,muzzle,belly,ear,width,length,range,freq,damp}))
const N = 14
class Rubber {
  constructor(id,cx,cy,unit) {
    this.id=id
    this.d=dogs[id]
    this.cx=cx
    this.cy=cy
    this.unit=unit
    this.r=unit*this.d.width
    this.len=unit*this.d.length
    this.nodes=Array.from({length:N+1},(_,i)=>({
      x:cx,y:cy+this.len*(i/N-.5),u:0,v:0,du:0,dv:0,tx:0,ty:0
    }))
    this.time=0
    this.wobble=0
    this.dw=0
    this.love=0
    this.squish=0
    this.tongue=0
    this.stretch=1
  }
  nearest(p) {
    let at=-1, best=Infinity
    for(let i=0;i<=N;i++){
      const n=this.nodes[i], distance=dist(p,n)
      if(distance<best){ best=distance; at=i }
    }
    if(best>this.r*1.1){
      const h=this.nodes[0],t=this.nodes[N]
      if(dist(p,{x:h.x,y:h.y-this.r})<this.r*.72) return 0
      if(dist(p,{x:t.x,y:t.y+this.r})<this.r*.72) return N
      return -1
    }
    return at
  }
  grab(p,i) {
    const n=this.nodes[i]
    this.grip={i,x:p.x,y:p.y,u:n.u,v:n.v,travel:0}
    this.pull(p)
  }
  join(p){
    const i=this.nearest(p),g=this.grip
    if(!g||i<0||Math.abs(i-g.i)<3||this.other)return false
    const n=this.nodes[i]
    this.other={i,x:p.x,y:p.y,u:n.u,v:n.v,travel:0}
    g.travel=Math.max(7,g.travel)
    this.pull(p,true)
    return true
  }
  separate(second){
    if(!this.other)return
    if(!second)this.grip=this.other
    this.other=null
    const g=this.grip
    g.travel=Math.max(7,g.travel)
    this.pull(g.pointer)
  }
  pull(p,second=false) {
    const g=second?this.other:this.grip
    if(!g)return
    g.pointer={x:p.x,y:p.y}
    let dx=p.x-g.x,dy=p.y-g.y
    g.travel=Math.max(g.travel,Math.hypot(dx,dy))
    dx+=g.u; dy+=g.v
    const distance=Math.hypot(dx,dy)
    // Stay under the finger initially, then ease towards the elastic limit.
    const free=this.unit*this.d.range*1.35
    const excess=Math.max(0,distance-free)
    const resist=distance>free ? (free+excess/(1+excess/(free*.85)))/distance:1
    dx*=resist; dy*=resist
    // Slow down near the glass edges without a hard stop.
    if(this.limits){
      const L=this.limits, r=this.r
      const soft=(v,lo,hi)=>{
        const d=v-clamp(v,lo,hi)
        return v-d+d/(1+Math.abs(d)/(r*.46))
      }
      const ax=this.cx, ay=this.cy+this.len*(g.i/N-.5)
      dx=soft(ax+dx,L.left+r*1.07,L.right-r*1.07)-ax
      dy=soft(ay+dy,L.top+r*1.5,L.bottom-r*1.5)-ay
    }
    g.dx=dx;g.dy=dy
    if(this.other){
      const [a,b]=this.grip.i<this.other.i?[this.grip,this.other]:[this.other,this.grip]
      const span=b.i-a.i
      const squeeze=Math.max(0,a.dy-b.dy-this.len*span/N*.86)/2
      for(let i=0;i<=N;i++){
        const t=clamp((i-a.i)/span,0,1)
        const k=t*(.74+.26*t*(3-2*t))
        const n=this.nodes[i]
        n.tx=a.dx+(b.dx-a.dx)*k
        n.ty=a.dy-squeeze+(b.dy-a.dy+2*squeeze)*k
      }
      return
    }
    const mid=Math.sin(Math.PI*g.i/N)
    for(let i=0;i<=N;i++){
      const n=this.nodes[i]
      const t=Math.abs(i-g.i)/(i<g.i?g.i:Math.max(1,N-g.i))
      const w=1-t*t*(2.8-1.8*t)
      const tailCarry=mid*.15+(1-mid)*.045
      n.tx=dx*(w*(1-tailCarry)+tailCarry)
      // Move both ends a little if a sideways pinch shortens the body.
      const comp=(i-g.i)*dy>0
      const k=comp?Math.max(w,1-this.len*Math.abs(i-g.i)/N*.83/(Math.abs(dy)+.001)):w
      n.ty=dy*(k*(1-tailCarry)+tailCarry)
    }
  }
  release(cancel=false){
    const g=this.grip
    if(!g)return
    this.grip=null
    this.other=null
    for(const n of this.nodes){
      // Preserve a quick flick that starts and ends between two frames.
      if(!cancel && g.travel>=6){
        n.du+=(n.tx-n.u)*16
        n.dv+=(n.ty-n.v)*16
      }
      n.tx=0; n.ty=0
      n.du=clamp(n.du*.44,-this.unit*7,this.unit*7)
      n.dv=clamp(n.dv*.44,-this.unit*8,this.unit*8)
    }
    if(!cancel && g.travel<6){
      this.boop(g.i)
      return 'boop'
    }
    this.dw+=clamp(this.nodes[0].u/this.unit,-1,1)*10+4
    this.tongue=.9
    return 'spring'
  }
  boop(i=0){
    this.squish=.38
    this.love=1
    this.tongue=.95
    this.dw+=7
    for(let j=0;j<=N;j++){
      const n=this.nodes[j]
      n.dv+=this.unit*(i>N*.67?-1:1)*12*(1-2*j/N)
    }
  }
  tick(dt) {
    this.time+=dt
    for(const key of ['love','squish','tongue'])this[key]=Math.max(0,this[key]-dt)
    const g=this.grip,r=this.r
    let path=0
    for(let i=0;i<=N;i++){
      const n=this.nodes[i], near=Math.abs(i-(g?g.i:0))/N
      const freq=g?72-36*near:this.d.freq
      const damp=g?freq*.93:this.d.damp
      // Spring to the deformed rest position, couple adjacent pieces on release.
      const a=this.nodes[Math.max(0,i-1)], b=this.nodes[Math.min(N,i+1)]
      const c=g?0:740
      n.du+=dt*((n.tx-n.u)*freq*freq-n.du*2*damp+c*(a.u+b.u-2*n.u))
      n.dv+=dt*((n.ty-n.v)*freq*freq-n.dv*2*damp+c*(a.v+b.v-2*n.v))
    }
    // Integrate only after every neighbour force has sampled the same instant.
    for(let i=0;i<=N;i++){
      const n=this.nodes[i], a=this.nodes[i-1]
      n.u+=n.du*dt; n.v+=n.dv*dt
      n.x=this.cx+n.u+Math.sin(this.time*1.82+.65*i/N)*r*.026*(1-i/N)
      n.y=this.cy+this.len*(i/N-.5)+n.v+Math.sin(this.time*2.32)*r*.032*(1-i/N)
      if(i) path+=dist(n,a)
    }
    this.stretch=clamp((path+1.55*r)/(this.len+1.55*r),.47,2.8)
    this.dw+=dt*(-this.wobble*258-this.dw*9+clamp(this.nodes[0].du/r,-10,10)*4)
    this.wobble+=this.dw*dt
  }
}
