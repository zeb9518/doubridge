const {FrogGame,stickers}=require('./source.cjs')
const assert=require('node:assert/strict')
let save
const g=new FrogGame({},d=>save=d)
function tick(seconds){for(let n=0;n<seconds*60;n++)g.tick(1/60)}
function tap(p){g.down(p);g.up(p)}
function point(x,y){return {x:195+x*g.l.scale,y:g.l.floor+y*g.l.scale}}
function finger(x,y){tap(point(x,y))}
function select(i){
  tap({x:60+90*Math.floor(i/4),y:g.l.tabs})
  return {x:60+90*(i%4),y:g.l.tools}
}
function tool(i){tap(select(i))}
function check(key){assert.equal(g.pose,key)}
function run(sequence){for(const i of sequence){if(i==='mouth')finger(0,-140);else tool(i);tick(.35)}}
const pairs=[
  [[0,1],'chase'],[['mouth',3],'shock'],[[4,5],'stink'],[[2,6],'duet'],[[12,13],'alien'],[[14,15],'orbit'],
  [[11,9],'quit'],[[9,8],'bald'],[[7,10],'steam'],[[3,7],'chef'],[[10,8],'snow'],[[5,5,5,2],'wake']
]
for(const height of [610,696,844,940]){
  g.resize(height)
  for(const [x,y,id] of [[48,-197,'wink'],[0,-180,'squish'],[-95,-143,'pout'],[0,-136,'tongue'],[0,-50,'belly'],[165,-19,'shrug']]){
    g.reset();finger(x,y);check(id)
  }
  for(const [x,y,dx,dy,id] of [[0,-135,50,28,'long'],[83,-136,45,0,'stretch'],[0,-185,0,-68,'lift'],[0,-72,73,0,'slap']]){
    g.reset();g.down(point(x,y));g.up(point(x+dx,y+dy));check(id)
  }
  g.reset();g.down(point(0,-80));tick(.8);g.up(point(0,-80));check('balloon')
  g.down(point(0,-70));g.move(point(80,-70));g.move(point(-80,-70));g.up(point(80,-70));check('dizzy')
  g.down(select(0));g.up(point(50,-185));check('sneeze')
  g.reset();tick(10.2);check('tea');tick(3);check('smug')
  tool(2);tool(2);check('phones')
  g.reset();finger(85,-130);finger(85,-130);check('dodge')
  for(let n=0;n<20;n++)finger(85,-130)
  assert(g.rage<10);check('sleep')
  tool(2);check('wake')
  g.reset();g.down(select(0));g.up({x:-5,y:g.l.tools});assert.equal(g.shelf,1);assert.equal(g.count,0)
  for(let n=0;n<16;n++){g.reset();tool(n);assert.equal(g.count,1)}
  for(const [seq,id] of pairs){g.reset();run(seq);check(id)}
  g.reset()
  for(const [seq] of pairs){run(seq);if(g.win)break}
  assert.equal(g.rage,100);check('fire')
  const count=g.count;finger(0,-145);assert.equal(g.count,count)
  tick(.7);tap({x:280,y:g.l.tools+13});assert(g.master)
  run([0,1,0,1]);assert.equal(g.rage,12.5)
  for(const [seq] of pairs.slice(1,8))run(seq)
  assert.equal(g.rage,100);check('fire');tick(1)
  tap({x:90,y:g.l.tools+13});assert.equal(g.rage,0);assert(!g.master)
  tap({x:290,y:g.l.logo});assert.equal(g.page,0)
  for(let i=0;i<4;i++){
    tap({x:80,y:g.l.bookY+100});assert.equal(g.preview,Object.keys(stickers)[i*12])
    tap({x:315,y:g.l.bookY+430})
  }
  tap({x:325,y:g.l.bookY+30});assert.equal(g.page,null)
}
tap({x:345,y:g.l.logo});assert(g.muted)
const loaded=new FrogGame(save)
assert(loaded.muted)
assert.deepEqual([...Object.keys(stickers)].filter(key=>!loaded.seen.has(key)),[])
console.log('Passed: 48 reactions, 16 tools, 12 combos, sleep, drag, both endings, restart, album and save at four heights.')
