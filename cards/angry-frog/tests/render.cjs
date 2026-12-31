const fs=require('node:fs'),{createCanvas,GlobalFonts,Path2D}=require('@napi-rs/canvas')
global.Path2D=Path2D
GlobalFonts.registerFromPath(process.env.HOME+'/Library/Fonts/NotoSansCJKsc-Regular.otf','PingFang SC')
const {FrogGame,draw,stickers}=require('./source.cjs')
const g=new FrogGame()
function snap(name,h=844){
  g.resize(h)
  const canvas=createCanvas(780,h*2),ctx=canvas.getContext('2d')
  ctx.scale(2,2);draw(ctx,g)
  fs.writeFileSync('previews/'+name+'.png',canvas.toBuffer('image/png'))
}
snap('home');snap('short',644)
g.react('laugh');g.tick(.45);snap('laugh')
g.reset()
for(const id of ['tongue','sour','suck','sock','work','bomb','ufo','bolt','hole','rock','pepper','freeze','ring']){
  g.react(id);g.tick(.65)
}
if(!g.win)throw Error('Expected a full anger meter')
snap('angry')
g.seen=new Set(Object.keys(stickers))
for(let i=0;i<4;i++){g.page=i;snap('album'+i)}
for(let i=0;i<4;i++){g.reset();g.shelf=i;g.down({x:60,y:g.l.tools});g.up({x:60,y:g.l.tools});g.tick(.38);snap('shelf'+i)}
g.reset(true);snap('master')
if(!process.argv.includes('--grid'))process.exit(0)
const keys=Object.keys(stickers)
for(let j=0;j<2;j++){
 const grid=createCanvas(6*195,4*305),ct=grid.getContext('2d')
 for(let i=0;i<24;i++){
  g.reset();g.resize(610)
  g.pose=keys[i+24*j];g.t=1.6;g.since=.5;g.side=1;g.count=1
  g.msg='我怎么还没生气？';g.win=g.pose==='fire'
  ct.save();ct.translate(i%6*195,Math.floor(i/6)*305);ct.scale(.5,.5);ct.beginPath();ct.rect(0,0,390,610);ct.clip();draw(ct,g);ct.restore()
 }
 fs.writeFileSync('previews/grid'+j+'.png',grid.toBuffer('image/png'))
}
