const fs=require('fs'),{createCanvas,GlobalFonts}=require('@napi-rs/canvas')
const {GIFEncoder,quantize,applyPalette}=require('gifenc')
const fontFile=process.env.DOG_FONT||process.env.HOME+'/Library/Fonts/NotoSansCJKsc-Regular.otf'
if(fs.existsSync(fontFile))GlobalFonts.registerFromPath(fontFile,'PingFang SC')
const source=['physics','art','play','accessories','toy'].map(name=>fs.readFileSync('src/'+name+'.js','utf8')).join('\n')
const Toy=new Function(source+'\nreturn Toy')()
const w=320,h=680,c=createCanvas(w,h),ctx=c.getContext('2d')
const a=new Toy()
a.layout(w,h)
const gif=GIFEncoder(),sheet=createCanvas(200*5,425*2),sc=sheet.getContext('2d')
const {room:r,s,mid,foot,row}=a
let cursor=null
const start=p=>{cursor={x:p.x,y:p.y};a.down(cursor)}
const move=p=>{cursor={x:p.x,y:p.y};a.move(cursor)}
const end=()=>{a.up(cursor);cursor=null}
const tap=p=>{start(p);end()}
const tool=j=>tap({x:mid+(j-2)*a.gap,y:row})
let count=0
function frames(n){
 for(let i=0;i<n;i++){
   for(let j=0;j<6;j++)a.tick(1/120)
   a.draw(ctx)
   if(cursor){
     ctx.beginPath();ctx.arc(cursor.x,cursor.y,12,0,Math.PI*2)
     ctx.fillStyle='#ffffffaa';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#00000050';ctx.stroke()
   }
   const data=ctx.getImageData(0,0,w,h).data
   const palette=quantize(data,112)
   gif.writeFrame(applyPalette(data,palette),w,h,{palette,delay:50})
 }
}
function mark(){
 sc.drawImage(c,count%5*200,Math.floor(count/5)*425,200,425)
 count++
}
frames(14);mark()
tap({x:mid+125*s,y:foot-31*s});frames(8)
for(let i=0;i<3;i++){tap(r.prop);frames(15)}
mark()
tool(1);frames(8)
start(r.prop)
for(let i=0;i<16;i++){
  move({x:mid+(132-i*16)*s,y:a.cy+90*s-Math.sin(i/5)*128*s})
  frames(1)
}
end();frames(4);mark()
for(let i=0;i<6;i++){const b=r.bubbles.find(b=>Math.hypot(b.x-r.prop.x,b.y-r.prop.y)>42*s);if(b)tap(b);frames(4)}
frames(6);mark()
tool(2);frames(8)
start(r.prop)
for(let i=0;i<25;i++){move({x:mid+Math.cos(i*.48)*51*s,y:a.cy+20*s+i*2});frames(1)}
mark();end();frames(14)
tool(3);frames(8);start(r.prop);frames(23);mark();frames(3);end();frames(10);mark()
tool(4);frames(12)
start(a.pet.nodes[0])
for(let i=0;i<3;i++){
 const from={...cursor},to={...r.prop}
 for(let k=1;k<=11;k++){
   move({x:from.x+(to.x-from.x)*k/11,y:from.y+(to.y-from.y)*k/11})
   frames(1)
 }
 if(i===1)mark()
}
end();frames(22)
console.log('collected',r.total)
tap({x:mid-125*s,y:foot-31*s});frames(31);mark()
tap({x:mid,y:h/2+300*s});tap({x:mid+125*s,y:foot-31*s});frames(9)
start(a.pet.nodes[7])
for(let i=0;i<34;i++){
 move({x:mid+Math.sin(i*.21)*113*s,y:a.cy+Math.sin(i*.34)*32*s});frames(1)
 if(i===24)mark()
}
end();frames(21)
gif.finish()
fs.writeFileSync('previews/toys.gif',gif.bytes())
fs.writeFileSync('previews/tour.png',sheet.toBuffer('image/png'))
