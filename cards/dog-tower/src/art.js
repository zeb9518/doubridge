// All illustration coordinates are in the game's 390-unit portrait space.
function dogArt(c) {
  const ink = '#201919', black = '#110f0e', paper = '#fffdf1', yellow = '#ffcf42', coral = '#ff795d'
  const tau = Math.PI*2
  function local(x,y,angle,fn,sx=1,sy=sx) {
    c.save(); c.translate(x,y); if(angle)c.rotate(angle); c.scale(sx,sy); fn(); c.restore()
  }
  function paint(fill,width=0,color=ink) {
    if(fill){c.fillStyle=fill;c.fill()}
    if(width){c.lineWidth=width;c.strokeStyle=color;c.stroke()}
  }
  // Quadratic and cubic brush strokes share the same rounded joins as the outlines.
  function path(points,fill=null,width=3,color=ink) {
    c.beginPath()
    c.moveTo(...points[0])
    for(let i=1;i<points.length;i++){
      const p=points[i]
      if(!p)c.closePath()
      else if(p.length===2)c.lineTo(...p)
      else if(p.length===4)c.quadraticCurveTo(...p)
      else c.bezierCurveTo(...p)
    }
    paint(fill,width,color)
  }
  function oval(x,y,rx,ry,fill=ink,w=0,line=ink,a=0){
    c.beginPath();c.ellipse(x,y,rx,ry,a,0,tau);paint(fill,w,line)
  }
  function box(x,y,w,h,r,f,b=3,line=ink){
    r=Math.min(r,w/2,h/2)
    path([[x+r,y],[x+w-r,y],[x+w,y,x+w,y+r],[x+w,y+h-r],[x+w,y+h,x+w-r,y+h],[x+r,y+h],[x,y+h,x,y+h-r],[x,y+r],[x,y,x+r,y],null],f,b,line)
  }
  function text(t,x,y,size,color=ink,weight='bold',outline=0,edge=paper) {
    c.font=weight+' '+size+'px "PingFang SC","Microsoft YaHei",sans-serif'
    c.textAlign='center';c.textBaseline='middle'
    if(outline){c.strokeStyle=edge;c.lineWidth=outline;c.strokeText(t,x,y)}
    c.fillStyle=color;c.fillText(t,x,y)
  }
  function paw(x,y,s=1,angle=0,f=ink){
    local(x,y,angle,()=>{
      path([[-10,6],[-10,2,-4,-5,0,-4],[5,-5,11,3,10,7],[8,13,3,9,0,9],[-4,9,-9,13,-10,6]],f,0)
      for(const i of [-1,1]){oval(i*4.5,-9,3.2,4.5,f,0,ink,i*.22);oval(i*11,-3,3,4,f,0,ink,i*.46)}
    },s)
  }
  function spark(x,y,s,f=yellow){
    local(x,y,0,()=>path([[0,-11],[2,-2,9,0],[2,2,0,11],[-2,2,-9,0],[-2,-2,0,-11],null],f,2.3),s)
  }
  function heart(x,y,s,f=coral){
    local(x,y,0,()=>path([[0,10],[-20,-3,-8,-15,0,-7],[10,-15,18,-2,0,10],null],f,2.6),s)
  }
  function bone(x,y,s,angle,fill=paper){
    local(x,y,angle,()=>path([[-11,-4],[-15,-15,-26,-6,-20,0],[-27,7,-14,14,-11,4],[11,4],[14,14,26,7,20,0],[26,-8,14,-14,11,-4],null],fill,3),s)
  }
  function bird(x,y,direction,t,size=1){
    const wing=Math.sin(t*19)
    local(x,y,.09*wing,()=>{
      path([[-16,-4],[-32,-11],[-28,-1],[-33,4],[-14,6],null],coral,3)
      path([[15,-4],[28,0],[15,6],null],coral,3)
      path([[-22,-1],[-18,-14,1,-21,13,-13],[23,-6,20,13,4,15],[-11,18,-20,9,-22,-1]],yellow,3.2)
      oval(5,8,10,5,paper)
      oval(10,-5,2.5,3)
      oval(9,1,4,2,coral)
      local(-5,0,wing*.88+.24,()=>{
        path([[1,0],[-4,-8,-23,-10,-19,-2],[-21,1,-19,6,-14,5],[-12,10,-3,7,1,0]],paper,2.8)
      })
      path([[-34,-5],[-46,-5]],null,2.6,paper)
      path([[-37,3],[-41,3]],null,2.4,paper)
    },direction*size,size)
  }
  function breeze(y,direction,time,strength,gap,power,variant){
    c.save()
    // The effect follows the same envelope as the physical gust, down to zero.
    c.globalAlpha=strength
    for(let i=0;i<5;i++){
      const drift=(time*(92+power*3.7+12*i)+i*188+variant*520)%520-65
      const sy=y+gap*((i-2)*.145)+6*Math.sin(time*3.5+i+variant*6)
      local(direction>0?drift:390-drift,sy,0,()=>{
        const streak=[[-42,1],[4,1],[15,1,17,-12,8,-12],[2,-12,1,-7,4,-6]]
        path(streak,null,5,'#5ca2af')
        path(streak,null,2.8,paper)
        path([[-24,8],[-4,8]],null,2.8,paper)
        if(i%2===0)local(29,1,.72*Math.sin(time*7+i),()=>{
          path([[-9,1],[-5,-8,4,-6,10,-3],[6,5,-2,8,-9,1]],'#b4dc65',2.2)
          path([[-11,3],[1,-1]],null,1.6)
        })
      },direction*.92,.92)
    }
    c.restore()
  }
  const furs=['#ffbd65','#aaa6a7','#62443b','#fffdf4','#f5a86b','#272329']
  function dog(id,t,pose){
    const fur=furs[id], isFluffy=id===3||id===4, dark=id===2||id===5
    const face=dark?'#c98958':id===4?'#ffd391':'#fffdf5'
    const ears=id===0||id===1
    const body=[[-57,2],[-56,-8,-50,-14,-44,-18]]
    if(ears)body.push([-39,-39,-28,-39,-20,-25],[-10,-27,8,-26,19,-25],[30,-41,41,-35,44,-17])
    else if(isFluffy)body.push([-55,-27,-42,-34,-34,-29],[-31,-38,-18,-33,-17,-29],[-6,-34,13,-33,19,-29],[31,-38,38,-30,37,-26],[50,-29,56,-19,46,-14])
    else body.push([-32,-30,-13,-31,1,-30],[21,-30,39,-24,45,-17])
    body.push([54,-13,58,-2,57,8],[57,27,37,33,1,33],[-38,33,-60,27,-57,2],null)
    path(body,fur,0);c.save();c.clip()
    if(!isFluffy||id===3)path([[-64,4],[-49,14,-44,-1,-26,-2],[-9,-5,11,-6,25,-2],[44,-2,49,15,64,3],[60,40],[-60,40],null],face,0)
    if(id===1){
      path([[-45,1],[-40,-18,-16,-23,-7,-12],[0,-4],[15,-24,32,-17,46,1]],face,0)
      oval(-4,-20,3,3,face);oval(3,-18,2.2,2.2,face)
    }
    if(ears)for(const i of [-1,1]){
      local(0,0,0,()=>path([[28,-24],[36,-35,38,-22,39,-20]],'#f28d76',0),i,1)
    }
    if(dark)for(const i of [-1,1])oval(i*9,-13,4,3,'#e4a26c')
    c.restore()
    path(body,null,5,black)
    if(dark)for(const i of [-1,1])local(0,0,0,()=>{
      path([[32,-24],[46,-25,69,-12,55,4],[47,13,36,5,35,-9]],fur,5.3,black)
    },i,1)
    if(id===0)for(const i of [-1,1])oval(6*i,-14,4,5,paper,0,ink,i*.6)
    if(id===4)path([[-8,-19],[-2,-15,6,-15,9,-19]],null,3.3)
    const blink=pose==='happy'||(t+id*.57)%3.45<.115
    for(const i of [-1,1]){
      const ex=i*6.2
      if(blink)path([[ex-3,-10],[ex,-15,ex+3,-10]],null,2.5,black)
      else oval(ex,-10.5,2.15,2.3,black)
      oval(i*42,10,6,3.7,dark?'#df815e':'#ffad94',0,ink,.13*i)
      if(ears||isFluffy){
        path([[i*52,-14],[i*55,-17]],null,3.3,black)
        path([[i*56,-9],[i*59,-10]],null,3.3,black)
      }
    }
    if(id===1||pose==='happy'||id===5){
      path([[6,16],[7,35,28,30,22,15]],'#ff806e',3.5,black)
      path([[13,15],[15,22]],null,2.6)
    }else if(pose==='oops')oval(1,23,4.5,4)
    else if(id===0||id===3)path([[0,18],[0,23,-3,24],[0,23,0,20],[0,23,3,24]],null,3,black)
    else oval(0,22,1.8,2)
    path([[-36,5],[-35,-6,-22,-7,0,-7],[23,-8,35,-3,36,5],[37,16,26,18,1,18],[-22,18,-37,16,-36,5]],black,1.6,black)
    for(const i of [-1,1])local(i*33,32,i*.1,()=>{
      path([[-10,1],[-10,-9,9,-9,10,0],[12,10,-10,11,-10,1]],id===2?face:fur,3.6)
      path([[-3,6],[-3,3]],null,1.65);path([[3,6],[3,3]],null,1.65)
    })
  }
  const walls=['#ffce50','#91d7ed','#ff997a','#a8d982','#f8a8ae','#c1b3ed']
  const trims=['#e99531','#4e98c2','#d15f47','#6ca85d','#d86e85','#8777ba']
  function windowPane(x){
    local(x,0,0,()=>{
      box(-12,24,24,44,6,paper,2.8)
      box(-8,28,16,33,3,'#80c9dd',2.1)
      path([[-5,38],[3,31]],null,2.5,paper)
      path([[-7,43],[8,43]],null,2.4)
      box(-14,63,28,6,3,paper,2.5)
    })
  }
  function floor(x,y,id,t,pose='',rotation=0,squash=1){
    local(x,y+94,rotation,()=>{
      c.translate(0,-94)
      box(-94,5,188,83,8,walls[id],4)
      path([[-91,11],[91,11],[91,19],[-91,18]],trims[id],0)
      box(-56,16,112,71,21,'#443436',3.8)
      for(const side of [-1,1]){
        windowPane(side*75)
        path([[side*88,75],[side*83,75]],null,2.8,trims[id])
        path([[side*67,20],[side*62,20]],null,2.5,trims[id])
      }
      box(-99,0,198,12,5,paper,4.1)
      path([[-88,6],[-65,6]],null,2.6,'#ecd6bb')
      box(-98,80,196,14,6,trims[id],4)
      path([[-92,84],[92,84]],null,2.8,walls[id])
      local(0,49+1.4*Math.sin(t*3.4+id),Math.sin(t*2+id)*.024,()=>dog(id,t,pose),1.04)
    },1/Math.sqrt(squash),squash)
  }
  function shop(y){
    local(195,y,0,()=>{
      box(-99,4,198,101,4,'#ffdf9a',4)
      for(const i of [-1,1]){
        box(66*i-21,39,42,45,5,paper,3)
        box(66*i-16,44,32,34,3,'#91d7e7',2.6)
        path([[66*i-12,60],[66*i,48]],null,4,paper)
        path([[66*i-6,65],[66*i+5,54]],null,2,paper)
        path([[66*i,45],[66*i,78]],null,2.6)
        box(66*i-24,81,48,7,3,'#e69c60',2.6)
      }
      box(-33,31,66,73,7,'#955439',4)
      box(-26,38,52,68,4,'#d98950',3)
      box(-18,44,36,31,5,'#ffecca',2.5)
      paw(0,60,.7,-.1)
      oval(17,86,4,4,yellow,2.5)
      for(let i=0;i<9;i++){
        const x=-108+i*24
        path([[x*.93,0],[(x+24)*.93,0],[x+24,22],[x+23,36,x+1,36,x,22],null],i%2?paper:coral,3.4)
      }
      box(-104,-3,208,8,4,coral,3.3)
      box(-40,99,80,9,4,'#e4b98c',3)
    })
  }
  function sling(x,y,night=false){
    local(x,y,0,()=>{
      if(night){
        path([[-79,2],[0,-44],[79,2]],null,6.8,'#ece4cb')
        path([[0,-64],[0,-1000]],null,7.4,'#ece4cb')
      }
      path([[-79,2],[0,-44],[79,2]],null,4.2)
      for(const i of [-1,1])box(i*79-7,-6,14,10,4,yellow,3)
      path([[0,-66],[0,-48],[-18,-36,7,-27,9,-44]],null,8)
      path([[0,-65],[0,-48],[-18,-36,7,-27,9,-44]],null,2.5,'#b49370')
      path([[0,-64],[0,-1000]],null,5)
      box(-21,-84,42,25,5,yellow,3.5)
      for(let i=-1;i<=1;i++)path([[i*12+4,-81],[i*12-4,-62]],null,5)
    })
  }
  function cloud(x,y,s){
    local(x,y,0,()=>{
      path([[-60,0],[-66,-12,-51,-21,-40,-17],[-44,-34,-18,-45,-6,-30],[4,-54,41,-46,38,-19],[55,-24,69,-10,59,0],[32,5,-27,3,-60,0]],'#fffef5',2.7,'#4e4642')
      path([[-34,10],[-11,10]],null,2.6,'#fffef5')
      path([[4,10],[10,10]],null,2.6,'#fffef5')
    },s)
  }
  function tree(x,y,s){
    local(x,y,0,()=>{
      box(-6,-80,12,80,5,'#b47945',3)
      path([[-7,-40],[-45,-28,-57,-65,-39,-80],[-50,-104,-26,-117,-20,-112],[-16,-148,32,-140,28,-108],[50,-109,54,-77,43,-68],[57,-38,13,-30,-7,-40]],'#97c960',3.6)
      path([[-32,-88],[-28,-102,-19,-101]],null,5,'#d1e989')
      path([[0,-23],[0,-85]],null,3.6)
      path([[-16,-71],[0,-58],[15,-75]],null,3.6)
    },s)
  }
  function world(H,t,scroll){
    const grad=c.createLinearGradient(0,0,0,H)
    grad.addColorStop(0,'#96dafa');grad.addColorStop(.66,'#d8f4f4');grad.addColorStop(1,'#fff8cb')
    c.fillStyle=grad;c.fillRect(0,0,390,H)
    const level=scroll/94
    function sky(from,colors){
      if(level<=from)return
      const wash=c.createLinearGradient(0,0,0,H)
      colors.forEach((color,i)=>wash.addColorStop(i/(colors.length-1),color))
      c.globalAlpha=Math.min(1,(level-from)/4)
      c.fillStyle=wash;c.fillRect(0,0,390,H)
      c.globalAlpha=1
    }
    sky(4,['#bfa6e5','#ffbc9f','#ffeaa8'])
    sky(11,['#404174','#776bb2','#f6acc4'])
    sky(19,['#19274d','#30427c','#6c8acd'])
    if(level>5){
      c.save()
      c.globalAlpha=Math.min(1,(level-5)*.5)
      const cy=H*.35+Math.min(7,level-5)*15
      if(level<12){
        oval(60,cy,32,32,'#fff2b0',3)
        for(let i=0;i<8;i++)local(60,cy,i*Math.PI/4+t*.08,()=>path([[40,0],[46,0]],null,3))
      }else{
        local(55,cy,0,()=>path([[12,-34],[-13,-12,2,19,34,14],[19,49,-40,40,-34,-4],[-30,-29,-3,-42,12,-34]],'#fff1ab',3.4))
        for(let i=0;i<32;i++){
          const x=(i*137+39)%390,y=(i*177.31+i*i*9.5+scroll*.37)%H
          const r=1.2+.45*Math.cos(i+t*3)
          if(i%5)oval(x,y,r,r,paper)
          else spark(x,y,r*.42,paper)
        }
      }
      c.restore()
    }
    for(let i=0;i<6;i++){
      const x=(i%2?346:35)+48*Math.sin(t*.12+i*2.2)
      const y=((i*(H+130)/6+scroll*.23+225)%(H+130))-65
      cloud(x,y,.45+i%3*.18)
    }
    const ground=H-124+scroll
    const city=H-125+scroll*.6
    if(city<H+240){
      for(let i=0;i<10;i++){
        const h=[169,120,195,95,117,137,196,140,192,135][i]
        local(i*45-20,city-h,0,()=>{
          box(9,-9,15,12,2,'#b3d3cf',2,'#759997')
          box(0,0,57,h,4,i%2?'#d6e9da':'#bddfde',2.2,'#789e9f')
          for(let y=11;y<h-10;y+=23)for(let x=9;x<44;x+=15)box(x,y,7,12,1,'#8bbaba',0)
        })
      }
    }
    if(ground>H+230)return
    box(-30,ground-23,460,220,0,'#add56d',3.2)
    for(const x of [0,67,339,398]){
      oval(x,ground-35,47,35,'#88bd5b',3.2)
    }
    tree(34,ground-8,1.06);tree(351,ground-7,1.25)
    for(let i=0;i<20;i++)box(i*21-12,ground-45,15,46,7,paper,2.4)
    box(-20,ground-30,430,9,3,'#ffeec9',2.4)
    for(let i=0;i<16;i++){
      const x=i*28-17
      oval(x,ground-6,23,16+i%3*3,'#a9da67',2.7)
      if(i%2){oval(x,ground-10,5,5,paper);oval(x,ground-10,2.4,2.4,yellow)}
    }
    box(-10,ground,410,290,0,'#ffebbc',3.5)
    for(let i=0;i<21;i++){
      const x=(i*73)%405,y=ground+12+(i*39)%135
      path([[x,y],[x+6+i%4*4,y]],null,3,'#eabe87')
    }
    oval(195,ground+4,128,11,'#deb27b')
    shop(ground-104)
  }
  // Hand-lettered title. Each character has an independent baseline and angle.
  const wang=[[[2,10],[10,16]],[[0,29],[8,34]],[[2,55],[12,43]],[[19,10],[53,8]],[[35,11],[34,53]],[[20,31],[50,29]],[[14,55],[56,53]]]
  const gai=[[[16,1],[21,8]],[[42,0],[36,8]],[[6,13],[51,11]],[[10,23],[49,21]],[[29,13],[29,31]],[[3,33],[55,31]],[[10,55],[10,42],[47,41],[48,55]],[[23,43],[23,54]],[[35,43],[36,54]],[[2,57],[56,56]]]
  const lou=[[[1,19],[20,17]],[[11,3],[10,57]],[[10,23],[0,41]],[[12,25],[19,34]],[[25,6],[29,10]],[[53,4],[48,10]],[[38,1],[38,27]],[[22,18],[55,16]],[[34,19],[23,29]],[[42,19],[55,26]],[[21,36],[57,34]],[[35,29],[28,44],[53,56]],[[49,36],[44,53,21,57]]]
  function logo(y,t){
    const glyphs=[wang,wang,gai,lou]
    function letters(w,color,dy){
      glyphs.forEach((g,i)=>local(195+(i-1.5)*71,y+dy+[3,-4,-4,3][i]+1.6*Math.sin(t*2.6+i),[-.13,.04,-.04,.12][i],()=>{
        c.translate(-28,-29)
        g.forEach(p=>path(p,null,w||(i<2?12:7.8),color))
        if(!w&&i<2)g.forEach(p=>path(p,null,6.4,yellow))
      }))
    }
    letters(21,ink,5);letters(20,ink,0);letters(16,paper,0);letters(0,ink,0)
    for(const i of [-1,1])local(195+i*164,y,0,()=>{
      path([[0,-6],[10,-19]],null,5)
      path([[4,5],[16,3]],null,5)
    },i,1)
  }
  return {ink,paper,yellow,coral,local,paint,path,oval,box,text,paw,spark,heart,bone,bird,breeze,floor,world,logo,sling,cloud}
}
