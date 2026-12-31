const fs=require('fs'),{createCanvas,GlobalFonts}=require('@napi-rs/canvas')
const fontFile=process.env.DOG_FONT||process.env.HOME+'/Library/Fonts/NotoSansCJKsc-Regular.otf'
if(fs.existsSync(fontFile))GlobalFonts.registerFromPath(fontFile,'PingFang SC')
const source=['physics','art','play','accessories','toy'].map(name=>fs.readFileSync('src/'+name+'.js','utf8')).join('\n')
const Toy=new Function(source+'\nreturn Toy')()
function render(w,h,id,action,name){
 const canvas=createCanvas(w*2,h*2),ctx=canvas.getContext('2d')
 ctx.scale(2,2)
 const a=new Toy()
 a.layout(w,h);a.select(id,false)
 const frames=n=>{for(let i=0;i<n;i++)a.tick(1/120)}
 frames(75)
 if(action==='treat')a.spawn()
 if(action==='pull'){
   const head=a.pet.nodes[0]
   a.down({...head})
   a.move({x:w*.24,y:h*.17})
   frames(65)
 }
 if(action==='belly'){
    a.down({x:w/2,y:a.cy}); a.move({x:w*.91,y:a.cy-40});frames(80)
 }
 a.draw(ctx)
 fs.writeFileSync('previews/'+name+'.png',canvas.toBuffer('image/png'))
}
for(let id=0;id<5;id++)render(390,844,id,id===3?'treat':'idle','dog-'+id)
render(390,844,0,'pull','pull')
render(390,844,0,'belly','belly')
render(360,640,0,'idle','short')
{
 const w=390,h=844,a=new Toy(),room=a.room
 const canvas=createCanvas(w*2,h*2),ctx=canvas.getContext('2d')
 ctx.scale(2,2);a.layout(w,h)
 const snap=name=>{a.draw(ctx);fs.writeFileSync('previews/'+name+'.png',canvas.toBuffer('image/png'))}
 const tick=n=>{for(let i=0;i<n;i++)a.tick(1/120)}
 for(let j=0;j<5;j++){
   a.select(j,false);room.choose(j);tick(50)
   if(j===3){a.down({...room.prop});tick(123)}
   snap('toy-'+j)
   a.up({},true)
 }
 for(let d=0;d<5;d++)for(let j=0;j<5;j++){
   a.select(d,false);room.choose(j)
   if(d<2||j===d){
     for(let n=0;n<6;n++)room.award({x:195,y:400})
   }
 }
 a.select(4,false);room.choose(-1)
 tick(30);snap('dressed')
 room.album=true
 snap('album')
}
