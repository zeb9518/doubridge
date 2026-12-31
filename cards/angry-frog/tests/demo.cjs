// Drive the same pointer handlers as the player. No scoring shortcuts.
const fs=require('node:fs'),{createCanvas,GlobalFonts,Path2D}=require('@napi-rs/canvas')
const {GIFEncoder,quantize,applyPalette}=require('gifenc')
global.Path2D=Path2D
GlobalFonts.registerFromPath(process.env.HOME+'/Library/Fonts/NotoSansCJKsc-Regular.otf','PingFang SC')
const {FrogGame,draw}=require('./source.cjs')
const g=new FrogGame(),w=320,h=676,canvas=createCanvas(w,h),c=canvas.getContext('2d')
g.resize(390*h/w);c.scale(w/390,w/390)
const gif=GIFEncoder()
function animate(frames,cursor){
  for(let i=0;i<frames;i++){
    for(let j=0;j<4;j++)g.tick(1/60)
    draw(c,g)
    if(cursor){
      c.beginPath();c.arc(cursor.x,cursor.y,13+i,0,Math.PI*2)
      c.fillStyle='#ffffffab';c.fill();c.lineWidth=2;c.strokeStyle='#2418148f';c.stroke()
    }
    const data=c.getImageData(0,0,w,h).data
    const palette=quantize(data,112)
    gif.writeFrame(applyPalette(data,palette),w,h,{palette,delay:i%3===0?60:70})
  }
}
function tap(x,y){
  const pt={x,y}
  g.down(pt);animate(3,pt);g.up(pt)
}
function use(i){
  const shelf=Math.floor(i/4)
  if(shelf!==g.shelf){
    tap(60+shelf*90,g.l.tabs);animate(4)
  }
  tap(60+i%4*90,g.l.tools)
  animate(13)
}
animate(14)
tap(195,g.l.floor-g.l.scale*140);animate(11)
for(const i of [3,4,5,11,9,12,13,14,15,7,10,2])use(i)
if(!g.win)throw Error('Demo did not reach the ending')
animate(15)
gif.finish()
fs.writeFileSync('previews/demo.gif',gif.bytes())
console.log('Demo complete after '+g.count+' moves')
