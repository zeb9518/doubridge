// Run with node --test tests/round.cjs. No network or external dependencies.
const test = require('node:test')
const assert = require('node:assert/strict')
const {readFileSync} = require('node:fs')
const {join} = require('node:path')
const vm = require('node:vm')
const context = vm.createContext({})
for (const name of ['art', 'play']) {
  vm.runInContext(readFileSync(join(__dirname,'../src',name+'.js'),'utf8'), context)
}
function seeded(seed) {
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
}
function setup(h,random=seeded(739)) {
  const saved=[]
  const game=context.dogTower(null,{random,best:0,soundOn:true,sound(){},save(...args){saved.push(args)}})
  game.resize(h)
  const step=(seconds)=>{
    const frames=Math.ceil(seconds*120)
    for(let f=0;f<frames;f++)game.tick(seconds/frames)
  }
  const status=game.status
  function drop(perfect) {
    assert.equal(status().state,'aim')
    for(let f=0;f<480;f++){
      const {offset,limit}=status()
      if(perfect?Math.abs(offset)<=4:Math.abs(offset)>limit)break
      step(1/120)
    }
    game.action()
    game.action()
    assert.equal(status().state,'fall')
    for(let f=0;f<330&&!['aim','over'].includes(status().state);f++){
      assert.notEqual(status().state,'warning')
      step(1/120)
    }
  }
  return {game,step,status,drop,saved}
}
for(const h of [686,720,844,912]){
  test('Round at height '+h,()=>{
    const {game,status,drop,saved}=setup(h)
    game.action(50,92)
    assert.equal(status().state,'home')
    game.action(195,h-73)
    drop(false)
    assert.equal(status().lives,2)
    for(let i=1;i<=30;i++){
      drop(true)
      assert.equal(status().score,i)
      assert.equal(status().combo,i)
      assert.equal(status().lives,i<3?2:3)
    }
    for(let i=0;i<3;i++)drop(false)
    assert.equal(status().state,'over')
    assert.equal(status().lives,0)
    assert.deepEqual(saved.at(-1),[30,true])
    game.action()
    assert.equal(status().score,0)
    assert.equal(status().best,30)
    assert.equal(status().lives,3)
  })
}
test('Paused inputs, sound, ordinary landing',()=>{
  const {game,step,status,saved}=setup(800)
  game.action(350,42)
  assert.deepEqual(saved.at(-1),[0,false])
  game.action()
  game.action(299,42)
  step(1)
  assert.equal(status().paused,true)
  game.action()
  assert.equal(status().state,'aim')
  game.action()
  game.pause()
  step(2)
  assert.equal(status().state,'fall')
  game.action()
  step(.9)
  assert.equal(status().score,1)
  assert.equal(status().combo,0)
})
test('Baseline gets harder gradually and eventually levels out',()=>{
  const windowMs=n=>{
    const {limit,speed}=context.floorChallenge(n)
    return 2000*Math.asin(limit/91)/speed
  }
  for(let n=2;n<=100;n++){
    const ratio=windowMs(n)/windowMs(n-1)
    assert.ok(ratio>.94&&ratio<=1,'abrupt change at '+n)
    const {limit,speed,birdBoost,perfect}=context.floorChallenge(n)
    assert.ok(91*speed*(1+birdBoost)*.04<2*limit)
    assert.ok(perfect<=limit)
  }
  assert.ok(windowMs(10)>550&&windowMs(40)<200)
  assert.equal(windowMs(50),windowMs(100))
})
test('Events are independent of floor numbers and can both pass while aiming',()=>{
  const {game,status,step}=setup(720,()=>0)
  game.action()
  step(2.9)
  assert.equal(status().windy,false)
  step(1.4)
  assert.ok(status().windy&&status().flying)
  game.pause()
  const frozen=status()
  step(2)
  assert.deepEqual(status(),frozen)
  game.action()
  step(2.8)
  assert.equal(status().state,'aim')
  assert.equal(status().windy,false)
  assert.equal(status().flying,false)
  assert.equal(status().score,0)
  const other=setup(720,()=>.98)
  other.game.action()
  other.step(4.3)
  assert.equal(other.status().windy,false)
  assert.equal(other.status().flying,false)
})
test('Wind and bird remain continuous through landing and the next floor',()=>{
  const {game,status,step,drop}=setup(844,()=>0)
  game.action()
  step(4.19)
  assert.ok(status().windy&&status().flying)
  drop(true)
  assert.equal(status().score,1)
  assert.equal(status().state,'aim')
  assert.ok(status().windy&&status().flying)
  assert.ok(Math.abs(status().wind)>8&&status().boost>.1)
})
test('Random directions, smooth ramps, greater power and higher rates at altitude',()=>{
  function simulate(height){
    const events=context.skyEvents(seeded(1234))
    const level=context.floorChallenge(height)
    const counts=[0,0],dirs=[new Set(),new Set()]
    let peak=0
    for(let i=0;i<30000;i++){
      const pair=[events.wind,events.bird]
      const old=pair.map(e=>e.amount)
      events.tick(.02,level)
      pair.forEach((e,j)=>{
        assert.ok(Math.abs(e.amount-old[j])<.03)
        if(old[j]===0&&e.amount>0){
          counts[j]++
          dirs[j].add(e.direction)
        }
      })
      peak=Math.max(peak,events.wind.power*events.wind.amount)
    }
    assert.ok(dirs.every(d=>d.size===2))
    return [...counts,peak]
  }
  const low=simulate(1),middle=simulate(20),high=simulate(75)
  low.forEach((v,j)=>assert.ok(v<middle[j]&&middle[j]<high[j]))
})
test('Wind locks in the displayed landing point on release',()=>{
  const {game,status,step}=setup(844,()=>0)
  game.action()
  step(4.25)
  for(let i=0;i<180;i++){
    const {offset,drift,limit}=status()
    if(Math.abs(drift)>6&&Math.abs(offset)>13&&Math.abs(offset)<=limit)break
    step(1/120)
  }
  const {offset,drift}=status()
  assert.ok(drift < -6)
  assert.ok(Math.abs(offset)>13&&Math.abs(offset)<=status().limit)
  game.action()
  step(.12)
  assert.equal(status().offset,offset)
  assert.ok(Math.abs(status().drift)<Math.abs(drift))
  for(let frame=0;frame<40&&status().state==='fall';frame++)step(1/120)
  assert.equal(status().state,'land')
  assert.equal(status().score,1)
  assert.equal(status().drift,0)
})
for(const fps of [25,30,60]){
  test('Visible green target works for 50 floors at '+fps+' fps',()=>{
    const {game,status}=setup(844)
    game.action()
    for(let frame=0;frame<fps*160&&status().score<50;frame++){
      const {offset,state,limit}=status()
      if(state==='aim'&&Math.abs(offset)<=limit)game.action()
      game.tick(1/fps)
    }
    assert.equal(status().score,50)
    assert.equal(status().lives,3)
  })
}
