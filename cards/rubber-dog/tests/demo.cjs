const fs=require('fs'),{createCanvas,GlobalFonts}=require('@napi-rs/canvas')
const {GIFEncoder,quantize,applyPalette}=require('gifenc')
const fontFile=process.env.DOG_FONT||process.env.HOME+'/Library/Fonts/NotoSansCJKsc-Regular.otf'
if(fs.existsSync(fontFile))GlobalFonts.registerFromPath(fontFile,'PingFang SC')
const source=['physics','art','play','accessories','toy'].map(name=>fs.readFileSync('src/'+name+'.js','utf8')).join('\n')
const Toy=new Function(source+'\nreturn Toy')()
const w=320,h=680,c=createCanvas(w,h),ctx=c.getContext('2d')
const toy=new Toy()
toy.layout(w,h)
const gif=GIFEncoder(), sheet=createCanvas(180*6,383*2),sc=sheet.getContext('2d')
const stops=[0,24,33,42,46,54,84,103,111,136,159,193]
let cursor=null
function grab(i){
 const {x,y}=toy.pet.nodes[i]
 cursor={x,y,ox:x,oy:y}
 toy.down(cursor)
}
function move(dx,dy){
 cursor.x=cursor.ox+dx
 cursor.y=cursor.oy+dy
 toy.move(cursor)
}
function end(){
 toy.up(cursor);cursor=null
}
function tap(x,y){
 toy.down({x,y});toy.up({x,y})
}
for(let i=0;i<224;i++){
 if(i===14)grab(0)
 if(i>=14 && i<=36){
   const k=Math.sin((i-14)*Math.PI/44)
   move(-92*k,-151*k)
 }
 if(i===42)end()
 if(i===74)grab(7)
 if(i>=74&&i<=101)move(136*Math.sin((i-74)*Math.PI/45),-47*Math.sin((i-74)*Math.PI/26))
 if(i===102)end()
 if(i===127)tap(toy.mid+toy.gap,toy.row)
 if(i===153)grab(0)
 if(i>=153&&i<=169)move(0,(i-153)*7)
 if(i===171)end()
 if(i===202)tap(toy.mid-2*toy.gap,toy.row)
 for(let j=0;j<5;j++)toy.tick(1/120)
 toy.draw(ctx)
 if(cursor){
   ctx.beginPath();ctx.arc(cursor.x,cursor.y,11,0,Math.PI*2)
   ctx.fillStyle='#ffffff9f';ctx.fill()
   ctx.lineWidth=2;ctx.strokeStyle='#00000050';ctx.stroke()
 }
 const j=stops.indexOf(i)
 if(j>=0)sc.drawImage(c,(j%6)*180,Math.floor(j/6)*383,180,383)
 const data=ctx.getImageData(0,0,w,h).data
 const palette=quantize(data,128)
 gif.writeFrame(applyPalette(data,palette),w,h,{palette,delay:i%6===0?50:40})
}
gif.finish()
fs.writeFileSync('previews/demo.gif',gif.bytes())
fs.writeFileSync('previews/motion.png',sheet.toBuffer('image/png'))
