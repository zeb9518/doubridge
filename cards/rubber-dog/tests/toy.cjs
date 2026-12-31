const fs=require('fs'),assert=require('node:assert/strict')
const source=['physics','art','play','accessories','toy'].map(name=>fs.readFileSync('src/'+name+'.js','utf8')).join('\n')
const Toy=new Function(source+'\nreturn Toy')()
const noises=[]
const a=new Toy(x=>noises.push(x))
const frames=n=>{for(let i=0;i<n;i++)a.tick(1/120)}
const click=p=>{a.down(p);a.up(p)}
function select(id){
  click({x:a.mid+a.gap*(id-2),y:a.row})
  assert.equal(a.id,id)
  frames(230)
}
let checks=0
for(const [w,h,t,b] of [[320,568,0,0],[390,844,47,34],[430,932,59,34],[390,844,0,0],[1440,900,0,0],[844,390,0,0]]){
 a.layout(w,h,t,b)
 for(let id=0;id<5;id++){
  select(id)
  const pet=a.pet
  assert(a.unit>0&&a.soundX+18*a.s<w)
  assert(a.mid-2*a.gap-30*a.s>=0)
  assert(a.foot>pet.nodes[14].y+pet.r*1.8)
  click({...pet.nodes[0]})
  assert(pet.love>0)
  frames(240)
  a.spawn()
  const prev=a.eaten
  click({...a.treat})
  frames(60)
  assert.equal(a.eaten,prev+1)
  a.spawn()
  a.down({...a.treat}); a.move({...pet.nodes[0]}); frames(2); a.up({...pet.nodes[0]})
  assert.equal(a.eaten,prev+2)
  a.spawn()
  a.down({...pet.nodes[0]})
  a.move({...a.treat})
  frames(65)
  assert.equal(a.eaten,prev+3,'reach biscuit '+id+' '+w+'x'+h)
  a.up({...pet.nodes[0]})
  frames(240)
  for(const [index,fx,fy] of [[0,.43,-.5],[7,.43,-.02],[14,-.4,.45],[0,0,.47],[7,-.5,.5],[0,.1,-.9]]){
    a.treat=null
    a.nextTreat=a.elapsed+5
    const p={...pet.nodes[index]}
    a.down(p)
    assert.equal(a.touch.type,'grab')
    a.move({x:p.x+fx*w,y:p.y+fy*h})
    frames(index===14?6:60)
    const node=pet.nodes[index]
    const norm=Math.hypot(node.u,node.v)
    assert(norm>.18*a.unit)
    a.up(p,fy===.5)
    let overshoot=false
    const dx=node.u,dy=node.v
    for(let i=0;i<240;i++){
       a.tick(1/120)
       if(dx*node.u+dy*node.v<0)overshoot=true
       for(const n of pet.nodes)assert(Number.isFinite(n.x)&&Number.isFinite(n.y))
    }
    assert(overshoot,'release crosses rest position')
    assert(Math.hypot(node.u,node.v)<.15)
    checks++
  }
 }
}
const sound={x:a.soundX,y:a.soundY}
click(sound)
const count=noises.length
click({...a.pet.nodes[0]})
assert.equal(noises.length,count)
click(sound)
assert.equal(noises.length,count+1)
console.log(checks+' pulls/rebounds passed, all five dogs and all three feeding gestures, cancel, sound toggle OK')
a.layout(390,844)
for(let i=0;i<5;i++){
  select(i)
  for(const second of [true,false]){
    const pet=a.pet
    const h={...pet.nodes[0]},t={...pet.nodes[14]}
    a.down(h)
    assert(pet.join(t))
    a.move({x:h.x,y:h.y-160})
    pet.pull({x:t.x,y:t.y+160},true)
    frames(50)
    assert(pet.stretch>1.4)
    a.move({x:h.x,y:h.y+115})
    pet.pull({x:t.x,y:t.y-115},true)
    frames(50)
    assert(pet.stretch<.8)
    pet.separate(second)
    frames(10)
    a.up(second?h:t)
    frames(240)
    assert(!pet.grip&&!pet.other)
    for(const n of pet.nodes)assert(Math.hypot(n.u,n.v)<.15)
  }
}
console.log('Two-point stretch, pinch and both release orders passed')
